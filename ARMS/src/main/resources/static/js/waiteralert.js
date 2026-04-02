/**
 * @file Responsible for showing alerts, resolving alerts, viewing details of alerts, and correctly updating the
 * order that an alert might be linked to.
 * @module waiteralert
 */


const container = document.getElementById("alerts");
/** @constant {string} ENDPOINT Endpoint to fetch all alerts from the database.*/
const ENDPOINT = "/alerts";

let alertCache = [];
let openDetails = new Set();
let showResolved = false;
let pendingConfirm = new Set();
let resolvedNeedsRender = false;
let isAnimating = false;
let currentUser = null;
let currentEditOrderId = null;
let currentEditAlertId = null;

/**
 * Function to get the wait time of the alert formatted in mm:ss.
 * @param time ISO timestamp of when the alert was created.
 * @returns {string} String version of the time in mm:ss (padded with 0 where necessary).
 */
function getWaitTime(time) {
  const seconds = Math.floor((Date.now() - new Date(time)) / 1000);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Function to get how many minutes ago an alert was resolved.
 * @param time ISO timestamp to measure from.
 * @returns {string} String of the minutes and "m ago" appended.
 */
function getMinutesAgo(time) {
  const mins = Math.floor((Date.now() - new Date(time)) / 60000);
  return `${mins}m ago`;
}

/**
 * Function to calculate how many minutes are remaining before an alert is deleted.
 * @param resolveTime ISO timestamp of when the alert was resolved.
 * @returns {string} String of the (current time - resolve time) minutes.
 */
function getMinutesUntilDelete(resolveTime) {
  const minsPassed = Math.floor((Date.now() - new Date(resolveTime)) / 60000);
  const remaining = Math.max(0, 15 - minsPassed);
  return `${remaining}m`;
}

/**
 * Resolves the table ID for an alert by following its HAL self-link.
 * Fetches the table resource from `_links.table.href` and extracts the
 * numeric ID from the resulting `_links.self.href`.
 * @param {Object} alert An alert object containing HAL `_links`.
 * @param {Object} alert._links HAL links object.
 * @param {Object} [alert._links.table] Link to the associated table resource.
 * @param {string} [alert._links.table.href] URL of the table resource.
 * @returns {Promise<string>} The table's numeric ID as a string, or "Unknown" on failure.
 */
async function getTableId(alert) {
  try {
    if (alert._links?.table?.href) {
      const res = await fetch(alert._links.table.href);
      if (res.ok) {
        const data = await res.json();
        const href = data._links?.self?.href;
        if (href) {
          return href.split("/").pop();
        }
      }
    }
  } catch (e) {
    console.log("Table fetch failed");
  }
  return "Unknown";
}

/**
 * Fetches the waiter associated with an alert, if one is assigned.
 * Only runs if both `_links.waiter.href` and `additionalWaiterId` are present.
 * Parses the waiter's numeric ID from the HAL self-link and merges it into the returned object.
 * @param {Object} alert An alert object containing HAL `_links`.
 * @param {Object} alert._links HAL links object.
 * @param {Object} [alert._links.waiter] Link to the assigned waiter resource.
 * @param {string} [alert._links.waiter.href] URL of the waiter resource.
 * @param {number|null} [alert.additionalWaiterId] ID of the additionally assigned waiter.
 * @returns {Promise<Object|null>} The waiter object with `id` merged in, or null if not applicable or on failure.
 */
async function getWaiter(alert) {
  try {
    if (alert._links?.waiter?.href && alert.additionalWaiterId != null) {
      const res = await fetch(alert._links.waiter.href);
      if (!res.ok) return null ;
      const data = await res.json();
      const id = parseInt(data._links.self.href.split("/").pop());
      return {...data, id};
    }
  } catch (e) {
    console.log("Waiter fetch failed", e);
  }
  return null;
}

/**
 * Marks an alert as resolved by POSTing to its resolve endpoint.
 * After a successful response, reloads the alerts list after a short delay.
 * The backend will automatically delete the alert 15 minutes after resolution.
 * @param {Object} alert The alert object to resolve.
 * @param {Object} alert._links HAL links object.
 * @param {Object} alert._links.self Self-link of the alert.
 * @param {string} alert._links.self.href URL used to extract the alert's ID.
 * @returns {Promise<void>}
 */
async function markResolved(alert) {
  try {

    const id = alert._links.self.href.split("/").pop();

    const res = await fetch(`/alert/${id}/resolve`, {
      method: "POST"
    });

    if (res.ok) {

      const updated = await res.json();
      setTimeout(loadAlerts,300);
    } else {
      console.log("Failed:", res.status);
    }

  } catch (e) {
    console.error("Error resolving alert", e);
  }
}

/**
 * Marks an order as delivered, then resolves its associated alert.
 * The alert is resolved regardless of whether the delivery request succeeds.
 * @param {Object} alert The alert object associated with the delivered order.
 * @param {number} alert.orderId The ID of the order to mark as delivered.
 * @returns {Promise<void>}
 */
async function markDelivered(alert) {
  try {
    const orderId = alert.orderId;
    const deliverRes = await fetch(`/order/${orderId}/deliver`, {
      method: "PUT"
    });

    if (!deliverRes.ok) {
      console.error("Failed to mark order as delivered:", deliverRes.status);
    }
  } catch (e) {
    console.error("Error marking order as delivered", e);
  }

  // try resolving the alert anyway
  await markResolved(alert);
}

/**
 * Two-click confirmation handler for marking an order as delivered.
 * On the first click, the button turns red and prompts for confirmation.
 * On the second click within 5 seconds, calls {@link markDelivered}.
 * If no second click occurs, the confirmation state resets automatically.
 * @param {HTMLButtonElement} button The button element that was clicked.
 * @param {string} alertId The string ID of the alert being acted upon.
 * @returns {void}
 */
function confirmDeliver(button, alertId) {
  const key = "deliver-" + alertId;

  if (pendingConfirm.has(key)) {
    pendingConfirm.delete(key);
    const alert = alertCache.find(a => a._links.self.href.split("/").pop() === alertId);
    if (alert) markDelivered(alert);
    return;
  }

  // first click = ask for confirmation
  pendingConfirm.add(key);

  button.dataset.confirm = "true";
  button.innerText = "Confirm Delivered";
  button.style.backgroundColor = "red";
  loadAlerts();

  // auto reset after 5 seconds
  setTimeout(() => {
    pendingConfirm.delete(key);
    loadAlerts();
  }, 5000);
}

/**
 * Two-click confirmation handler for marking an alert as resolved.
 * On the first click, the button turns red and prompts for confirmation.
 * On the second click within 5 seconds, calls {@link markResolved}.
 * If no second click occurs, the confirmation state resets automatically.
 * @param {HTMLButtonElement} button The button element that was clicked.
 * @param {string} alertId The string ID of the alert to resolve.
 * @returns {void}
 */
function confirmResolve(button, alertId) {
  if (pendingConfirm.has(alertId)) {
    pendingConfirm.delete(alertId);
    const alert = alertCache.find(a => a._links.self.href.split("/").pop() === alertId);
    if (alert) markResolved(alert);
    return;
  }

  // first click = ask for confirmation
  pendingConfirm.add(alertId);

  button.dataset.confirm = "true";
  button.innerText = "Confirm Resolved";
  button.style.backgroundColor = "red";
  loadAlerts();

  // auto reset after 5 seconds
  setTimeout(() => {
    pendingConfirm.delete(alertId);
    loadAlerts();
  }, 5000);
}

/**
 * Reopens a previously resolved alert by POSTing to its reopen endpoint.
 * Reloads the alerts list on success.
 * @param {number} index Index of the alert in {@link alertCache} to reopen.
 * @returns {Promise<void>}
 */
async function reopenAlert(index) {
  const alert = alertCache[index];

  const id = alert._links.self.href.split("/").pop();

  try {
    const res = await fetch(`/alert/${id}/reopen`, {
      method: "POST"
    });

    if (res.ok) {
      loadAlerts();
    }

  } catch (e) {
    console.error("Error reopening alert", e);
  }
}

/**
 * Two-click confirmation handler for reopening a resolved alert.
 * On the first click, sets `resolvedNeedsRender` and prompts for confirmation.
 * On the second click within 5 seconds, calls {@link reopenAlert}.
 * If no second click occurs, the confirmation state resets automatically.
 * @param {HTMLButtonElement} button The button element that was clicked.
 * @param {number} index Index of the alert in {@link alertCache}.
 * @returns {void}
 */
function confirmReopen(button, index) {
  const alertId = alertCache[index]._links.self.href.split("/").pop();
  const key = "reopen-" + alertId;

  if (pendingConfirm.has(key)) {
    pendingConfirm.delete(key);
    reopenAlert(index);
    return;
  }

  // first click = ask for confirmation
  pendingConfirm.add(key);

  resolvedNeedsRender = true;
  loadAlerts();

  // auto reset after 5 seconds
  setTimeout(() => {
    pendingConfirm.delete(key);
    resolvedNeedsRender = true;
    loadAlerts();
  }, 5000);
}

/**
 * Opens the assign-waiter modal populated with currently working waiters.
 * Excludes the currently logged-in user from the list.
 * @param {string} alertId The ID of the alert to assign a waiter to.
 * @returns {Promise<void>}
 */
async function openAssignWaiter(alertId) {
  let waiters = [];
  try {
    const res = await fetch("/waiter/working");
    if (res.ok) waiters = await res.json();
  } catch (e) {
    console.error("Failed to fetch working waiters", e);
    return;
  }

  waiters = waiters.filter(w => w.id != currentUser?.id);

  const modal = document.getElementById("assignWaiterModal");
  const select = document.getElementById("assignWaiterSelect");
  const confirmBtn = document.getElementById("assignWaiterConfirm");

  select.innerHTML = waiters.map(w => `<option value="${w.id}">${w.name}</option>`).join("");
  modal.dataset.alertId = alertId;
  modal.style.display = "block";
}

/**
 * Submits the waiter assignment from the assign-waiter modal.
 * Handles two flows depending on `modal.dataset.mode`:
 * - "callWaiter": sends a waiter assistance alert for a table via `/alert/{tableId}/waiterAssistance/{waiterId}`.
 * - Default: assigns a waiter to an existing alert via `/alert/{alertId}/assignWaiter/{waiterId}`.
 * Reloads alerts on success in the default flow.
 * @returns {Promise<void>}
 */
async function submitAssignWaiter() {
  const modal = document.getElementById("assignWaiterModal");
  const select = document.getElementById("assignWaiterSelect");
  const waiterId = select.value;

  // New flow: called from the call waiter modal
  if (modal.dataset.mode === "callWaiter") {
    const tableId = modal.dataset.tableId;
    modal.dataset.mode = "";
    try {
      const res = await fetch(`/alert/${tableId}/waiterAssistance/${waiterId}`, { method: "POST" });
      if (res.ok) {
        modal.style.display = "none";
      } else {
        console.error("Failed to send waiter assistance alert", res.status);
      }
    } catch (e) {
      console.error("Error sending waiter assistance alert", e);
    }
    return;
  }

  //original flow called from the alerts page
  const alertId = modal.dataset.alertId;
  try {
    const res = await fetch(`/alert/${alertId}/assignWaiter/${waiterId}`, { method: "PUT" });
    if (res.ok) {
      modal.style.display = "none";
      loadAlerts();
    } else {
      console.error("Failed to assign waiter", res.status);
    }
  } catch (e) {
    console.error("Error assigning waiter", e);
  }
}

/**
 * Filters an alerts array to only include alerts relevant to a given waiter.
 * - EMERGENCY alerts are always included for all users.
 * - WAITER_ASSISTANCE alerts are only included if `additionalWaiterId` matches the user.
 * - All other alert types are included if either `waiterId` or `additionalWaiterId` matches.
 * @param {Object[]} alerts The full array of alert objects.
 * @param {number} userId The ID of the current waiter to filter for.
 * @returns {Object[]} Filtered array of alerts visible to this waiter.
 */
function removeOtherAlerts(alerts, userId) {
  return alerts.filter(alert => {
    if (alert.type === "EMERGENCY") return true;
    if (alert.type === "WAITER_ASSISTANCE") {
      return alert.additionalWaiterId == userId;
    }
    return alert.waiterId == userId || alert.additionalWaiterId == userId;
  });
}

/**
 * Function to toggle the visibility of the resolved alerts column.
 */
function toggleResolved() {
  if (isAnimating) return;

  showResolved = !showResolved;
  if (showResolved) {
    resolvedNeedsRender = true;
    render();
  } else {
    isAnimating = true;
    const tab = container.querySelector(".resolvedTab");
    const list = container.querySelector(".resolved-list");
    if (tab) tab.classList.remove("open");
    if (list) list.classList.remove("open");
    setTimeout(() => {
      const inner = container.querySelector(".resolved-list-inner");
      if (inner) inner.innerHTML = "";
      isAnimating = false;
    }, 1000);
  }
}

/**
 * Toggles the details panel open/closed for a given alert box.
 * Tracks open state in the {@link openDetails} Set by alert ID,
 * so state can be preserved across re-renders.
 * @param {HTMLButtonElement} btn The "Details" button inside an alert box.
 */
function toggleDetails(btn) {
  const box = btn.closest(".alertBox");
  const panel = box.querySelector(".details-panel");
  const alertId = box.dataset.alertId;
  const isOpen = panel.classList.contains("open");
  panel.classList.toggle("open");
  btn.innerText = isOpen ? "Details" : "Hide Details";
  if (isOpen) {
    openDetails.delete(alertId);
  } else {
    openDetails.add(alertId);
  }
}

/**
 * Renders resolved alerts into the resolved list container using a DOM-diffing approach.
 * Creates new alert boxes only for alerts not already in the DOM,
 * removes boxes for alerts no longer in the resolved list,
 * and updates the reopen button state in place.
 * Re-sorts DOM nodes to match the current {@link alertCache} order.
 * @returns {Promise<void>}
 */
async function renderResolvedAlerts() {
  const resolvedAlerts = alertCache.filter(a => a.status === "RESOLVED");
  const inner = container.querySelector(".resolved-list-inner");
  if (!inner) return;

  if (resolvedAlerts.length === 0) {
    inner.innerHTML = `<p class="no-alerts">No resolved alerts in the last 15 minutes</p>`;
    return;
  }

  //remove placeholder if present
  const placeholder = inner.querySelector(".no-alerts");
  if (placeholder) placeholder.remove();

  //remove boxes for alerts that are no longer in the resolved list
  const resolvedIds = new Set(resolvedAlerts.map(a => a._links.self.href.split("/").pop()));
  inner.querySelectorAll(".alertBox[data-alert-id]").forEach(box => {
    if (!resolvedIds.has(box.dataset.alertId)) box.remove();
  });

  for (const resAlert of resolvedAlerts){
    const alertId = resAlert._links.self.href.split("/").pop();
    const isPending = pendingConfirm.has("reopen-" + alertId);
    const index = alertCache.findIndex(a =>
    a._links.self.href.split("/").pop() === alertId
    );

    let box = inner.querySelector(`.alertBox[data-alert-id="${alertId}"]`);

    if (!box) {
      const formattedTime = timeDetails(resAlert);
      const formattedItems = await getItems(resAlert);
      const formattedResolve = resolveTimeString(resAlert);
      const currentType = typeDetails(resAlert);
      const isManagerOrAdmin = currentUser?.permissions === "MANAGER" || currentUser?.permissions === "ADMIN";
      const isEmergency = resAlert.type === "EMERGENCY";
      const isAssistance = resAlert.type === "WAITER_ASSISTANCE";
      const isOrder = resAlert.type === "ORDER";

      box = document.createElement("div");
      box.className = "alertBox resolved";
      box.dataset.alertId = alertId;
      box.innerHTML = `
        <h1>Table ${resAlert.tableId}</h1>
        <h3>${currentType}</h3>
        <p class="resolvedTime">Resolved: ${getMinutesAgo(resAlert.resolveTime)}</p>
        <button class="reopen-btn" onclick="confirmReopen(this, ${index})">Reopen</button>
        <button class="details-btn" onclick="toggleDetails(this)">Details</button>
        <div class="details-panel">
          <p>Time of creation: ${formattedTime}</p>
          ${isOrder ?
            `<p class="alert-item-details">Items:</p>
            <p class="alert-item-details">${formattedItems}</p>`
            : ""
          }
          <p>Time of resolve: ${formattedResolve}</p>
          <p class="deleteTime">Deletes in: ${getMinutesUntilDelete(resAlert.resolveTime)}</p>
          ${isManagerOrAdmin && !isAssistance && !isEmergency
            ? `<p class="table-waiter-line">Assigned to: ${resAlert.tableWaiterName ?? "Unassigned"}</p>`
            : ""}
          ${resAlert.waiter && isManagerOrAdmin && !isEmergency
            ? `<p class="assigned-waiter-line">${isAssistance ? "Assigned to" : "Requested to"}: ${resAlert.waiter.name}</p>`
            : ""}
        </div>
      `;

      if (openDetails.has(alertId)) {
        const panel = box.querySelector(".details-panel");
        panel.classList.add("open");
        box.querySelector(".details-btn").innerText = "Hide Details";
      }

      inner.appendChild(box);
    }

    //update reopen button state (may change between renders)
    const btn = box.querySelector(".reopen-btn");
    if (isPending) {
      box.classList.add("resolving");
      btn.innerText = "Confirm Reopen";
      btn.style.backgroundColor = "red";
    } else {
      box.classList.remove("resolving");
      btn.innerText = "Reopen";
      btn.style.backgroundColor = "";
    }

    //update the onclick index in case alertCache order changed
    btn.setAttribute("onclick", `confirmReopen(this, ${index})`);
  };

  //re-sort DOM to match alertCache order
  resolvedAlerts.forEach(resAlert => {
    const alertId = resAlert._links.self.href.split("/").pop();
    const box = inner.querySelector(`.alertBox[data-alert-id="${alertId}"]`);
    if (box) inner.appendChild(box);
  });
}

/**
 * Fetches and formats the item list for an order associated with an alert.
 * @param {Object} alert The alert whose order items should be fetched.
 * @param {number} alert.orderId The ID of the order to fetch items for.
 * @returns {Promise<string|undefined>} An HTML string of items formatted as "Name x Quantity" separated by `<br>`, or undefined on failure.
 */
async function getItems(alert){
  const res = await fetch(`/order/${alert.orderId}/items`, {
      method: "GET",
  });

  if (res.ok){
    items = await res.json();
    const formatted = items.map(item => `${item.name} x ${item.quantity}`).join("<br>");
    return formatted;
  }
  else{
    console.error("Failed to fetch items.");
  }

}

/**
 * Fetches all alerts from the server, enriches them with table IDs and waiter data,
 * filters them by the current user's role, and triggers a re-render.
 *
 * Sorting behaviour:
 * - Unresolved alerts: oldest first (by `time`).
 * - Resolved alerts: newest first (by `resolveTime`).
 *
 * Role behaviour:
 * - WAITER: filtered to only their own alerts via {@link removeOtherAlerts}.
 * - MANAGER/ADMIN: all alerts shown.
 * - Any other role: redirected to index.html.
 *
 * Redirects to index.html if no user is found in localStorage.
 * @returns {Promise<void>}
 */
async function loadAlerts() {
  const response = await fetch(ENDPOINT);
  const data = await response.json();

  const savedUserString = localStorage.getItem("current_user");
  let user;

  let alerts = Array.isArray(data) ? data : data._embedded?.alerts || [];

  if (savedUserString) {
    user = JSON.parse(savedUserString);
    currentUser = user;
  } else {
    window.location.href = "index.html";
    return;
  }

  // sort oldest first
  alerts.sort((a, b) => {
    const aResolved = a.status === "RESOLVED";
    const bResolved = b.status === "RESOLVED";
    if (aResolved !== bResolved) return aResolved ? 1 : -1;
    if (!aResolved) return new Date(a.time) - new Date(b.time);
    return new Date(b.resolveTime) - new Date(a.resolveTime);
  });

  const tableIds = await Promise.all(alerts.map(getTableId));
  const waiters = await Promise.all(alerts.map(getWaiter));

  alerts = alerts.map((a, i) => ({...a, tableId: tableIds[i], waiter: waiters[i]}));

  if (user.permissions === "WAITER") {
    alerts = removeOtherAlerts(alerts, user.id);
  } else if (user.permissions === "MANAGER" || user.permissions === "ADMIN") {
    // show all
  } else {
    window.location.href = "index.html";
    return;
  }

  alertCache = alerts;
  resolvedNeedsRender = showResolved;
  render();
}

/**
 * Maps an alert's type enum to a human-readable description string.
 * @param {Object} alert The alert object.
 * @param {"EMERGENCY"|"ORDER"|"CALL_WAITER"|"WAITER_ASSISTANCE"|"ORDER_READY"|string} alert.type The alert type.
 * @returns {string} A display string such as "Emergency" or "New order placed".
 *   Falls back to the raw `alert.type` value if unrecognised.
 */
function typeDetails(alert) {
  const aEmergency = "Emergency";
  const aOrder = "New order placed";
  const aCall = "Customer requires assistance";
  const aAssist = "Waiter requests help";
  const aReady = "Order is ready";

  let currentType;
  switch (alert.type) {
    case "EMERGENCY":
      currentType = aEmergency;
      break;
    case "ORDER":
      currentType = aOrder;
      break;
    case "CALL_WAITER":
      currentType = aCall;
      break;
    case "WAITER_ASSISTANCE":
      currentType = aAssist;
      break;
    case "ORDER_READY":
      currentType = aReady;
      break;
    default:
      currentType = alert.type;
  }
  return currentType;
}

/**
 * Applies an alert-type-specific CSS class to an alert box element.
 * Used to colour-code alert cards by their type.
 * @param {HTMLElement} box The alert box DOM element to apply the class to.
 * @param {Object} alert The alert object.
 * @param {"EMERGENCY"|"ORDER"|"CALL_WAITER"|"WAITER_ASSISTANCE"|"ORDER_READY"|string} alert.type The alert type.
 * @returns {void}
 */
function cssType(box, alert) {
  switch (alert.type) {
    case "EMERGENCY":
      box.classList.add("alert-emergency");
      break;
    case "ORDER":
      box.classList.add("alert-order");
      break;
    case "CALL_WAITER":
      box.classList.add("alert-call");
      break;
    case "WAITER_ASSISTANCE":
      box.classList.add("alert-assistance");
      break;
    case "ORDER_READY":
      box.classList.add("alert-ready");
      break;
  }
}

/**
 * Function to get the string version of the creation time of an alert.
 * @param alert Alert object to get the time of.
 * @returns {string} The formatted time string.
 */
function timeDetails(alert) {
  const time = new Date(alert.time);
  return time.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

/**
 * Function to get the string version of the resolve time of an alert.
 * @param alert Alert object to get the time of.
 * @returns {string} The formatted time string.
 */
function resolveTimeString(alert) {
  const time = new Date(alert.resolveTime);
  return time.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

/**
 * Main render function for the active alerts list.
 * Uses a DOM-diffing approach — creates alert boxes for new alerts,
 * updates existing ones in place (button states, waiter assignment lines),
 * and removes boxes for alerts no longer in the cache.
 * Re-sorts DOM nodes to match the current {@link alertCache} order.
 * Also manages the resolved alerts section wrapper and tab label,
 * and triggers {@link renderResolvedAlerts} when `resolvedNeedsRender` is true.
 * @returns {void}
 */
async function render() {
  const activeAlerts = alertCache.filter(a => a.status !== "RESOLVED");
  const resolvedAlerts = alertCache.filter(a => a.status === "RESOLVED");

  let activeCol = container.querySelector(".active-column");
  if (!activeCol) {
    const wrapper = document.createElement("div");
    wrapper.className = "alerts-column-wrapper";

    const heading = document.createElement("div");
    heading.className = "column-heading";
    heading.innerText = "Active Alerts";

    activeCol = document.createElement("div");
    activeCol.className = "alerts-column active-column";

    wrapper.appendChild(heading);
    wrapper.appendChild(activeCol);
    container.appendChild(wrapper);
  }

  //remove active boxes that no longer exist OR have been resolved
  activeCol.querySelectorAll(".alertBox[data-alert-id]").forEach(box => {
    const id = box.dataset.alertId;
    const alert = alertCache.find(a => a._links.self.href.split("/").pop() === id);
    if (!alert || alert.status === "RESOLVED") box.remove();
  });

  let placeholder = activeCol.querySelector(".no-alerts");
  if (activeAlerts.length === 0) {
    if (!placeholder) {
      placeholder = document.createElement("p");
      placeholder.className = "no-alerts";
      placeholder.innerText = "No remaining active alerts";
      activeCol.appendChild(placeholder);
    }
  } else {
    if (placeholder) placeholder.remove();
  }
  //fields for active alerts
  for (const alert of activeAlerts){
    const alertId = alert._links.self.href.split("/").pop();
    const isPending = pendingConfirm.has(alertId);
    const formattedTime = timeDetails(alert);
    const currentType = typeDetails(alert);
    const isManagerOrAdmin = currentUser?.permissions === "MANAGER" || currentUser?.permissions === "ADMIN";
    const isEmergency = alert.type === "EMERGENCY";
    const isAssistance = alert.type === "WAITER_ASSISTANCE";
    const isOrder = alert.type === "ORDER";

    let box = activeCol.querySelector(`.alertBox[data-alert-id="${alertId}"]`);

    if (!box) {
      console.log(alert);
      // create new box
      box = document.createElement("div");
      box.className = "alertBox";
      cssType(box, alert);
      box.dataset.alertId = alertId;
      box.innerHTML = `
        <h1>Table ${alert.tableId}</h1>
        <h3>${currentType}</h3>
        <p class="waitTime">Time elapsed: ${getWaitTime(alert.time)}</p>
        ${alert.type === "ORDER"
          ? `<button class="view-order-btn" onclick="viewOrder('${alertId}', ${alert.orderId})">View Order</button>`
          : alert.type === "ORDER_READY"
            ? `<button class="resolve-btn deliver-btn" onclick="confirmDeliver(this, '${alertId}')">Delivered?</button>`
            : `<button class="resolve-btn" onclick="confirmResolve(this, '${alertId}')">Resolved?</button>`
        }
        <button class="details-btn" onclick="toggleDetails(this)">Details</button>
        ${(alert.type !== "WAITER_ASSISTANCE" && alert.type !== "EMERGENCY") ? `<button class="assign-btn" onclick="openAssignWaiter('${alertId}')">Request Waiter</button>` : ""}
        <div class="details-panel">
          <p>Time of creation: ${formattedTime}</p>
            ${isManagerOrAdmin && !isAssistance && !isEmergency
              ? `<p class="table-waiter-line">Assigned to: ${alert.tableWaiterName ?? "Unassigned"}</p>`
              : ""}
            ${alert.waiter && isManagerOrAdmin && !isEmergency
              ? `<p class="assigned-waiter-line">${isAssistance ? "Assigned to" : "Requested to"}: ${alert.waiter.name}</p>`
              : ""}
        </div>
      `;
      activeCol.appendChild(box);
    }
    // if alert is an emergency, add details to link to a waiter
    const detailsPanel = box.querySelector(".details-panel");
    if (detailsPanel) {
      const existingWaiterLine = detailsPanel.querySelector(".assigned-waiter-line");
      const existingTableWaiterLine = detailsPanel.querySelector(".table-waiter-line");
      if (alert.type !== "EMERGENCY") {
        if (alert.waiter && (currentUser?.permissions === "MANAGER" || currentUser?.permissions === "ADMIN")) {
          const label = alert.type === "WAITER_ASSISTANCE" ? "Assigned to" : "Requested to";
          if (!existingWaiterLine) {
            const p = document.createElement("p");
            p.className = "assigned-waiter-line";
            p.textContent = `${label}: ${alert.waiter.name}`;
            detailsPanel.appendChild(p);
          } else {
            existingWaiterLine.textContent = `${label}: ${alert.waiter.name}`;
          }
        } else if (existingWaiterLine) {
          existingWaiterLine.remove();
        }
        //add extra fields if user is an administrator
        if (currentUser?.permissions === "MANAGER" || currentUser?.permissions === "ADMIN") {
          if (alert.type !== "WAITER_ASSISTANCE") {
            if (!existingTableWaiterLine) {
              const p = document.createElement("p");
              p.className = "table-waiter-line";
              p.textContent = `Assigned to: ${alert.tableWaiterName ?? "Unassigned"}`;
              detailsPanel.appendChild(p);
            } else {
              existingTableWaiterLine.textContent = `Assigned to: ${alert.tableWaiterName ?? "Unassigned"}`;
            }
          } else if (existingTableWaiterLine) {
            existingTableWaiterLine.remove();
          }
        } else if (existingTableWaiterLine) {
          existingTableWaiterLine.remove();
        }
      } else {
        // EMERGENCY — remove both lines if they exist
        if (existingWaiterLine) existingWaiterLine.remove();
        if (existingTableWaiterLine) existingTableWaiterLine.remove();
      }
    }

    const isOrderReady = alert.type === "ORDER_READY";
    const deliverKey = "deliver-" + alertId;
    const isPendingDeliver = pendingConfirm.has(deliverKey);

    if (isOrderReady) {
      const btn = box.querySelector(".deliver-btn");
      if (btn) {
        if (isPendingDeliver) {
          box.classList.add("resolving");
          btn.innerText = "Confirm Delivered";
          btn.style.backgroundColor = "red";
        } else {
          box.classList.remove("resolving");
          btn.innerText = "Delivered?";
          btn.style.backgroundColor = "";
        }
      }
    } else if (!isOrder) {
      const btn = box.querySelector(".resolve-btn");
      if (btn) {
        if (isPending) {
          box.classList.add("resolving");
          btn.innerText = "Confirm Resolved";
          btn.style.backgroundColor = "red";
        } else {
          box.classList.remove("resolving");
          btn.innerText = "Resolved?";
          btn.style.backgroundColor = "";
        }
      }
    }
  };

  // Re-sort DOM to match alertCache order
  activeAlerts.forEach(alert => {
    const alertId = alert._links.self.href.split("/").pop();
    const box = activeCol.querySelector(`.alertBox[data-alert-id="${alertId}"]`);
    if (box) activeCol.appendChild(box);
  });

  let divider = container.querySelector(".divider");
  let resolvedWrapper = container.querySelector(".resolved-column-wrapper");

  if (!resolvedWrapper) {
    resolvedWrapper = document.createElement("div");
    resolvedWrapper.className = "resolved-column-wrapper";
    resolvedWrapper.innerHTML = `
      <div class="resolvedTab" onclick="toggleResolved()">
        <span class="arrow"></span>
        <span class="tab-label">Resolved Alerts (0)</span>
      </div>
      <div class="resolved-list">
        <div class="resolved-list-inner"></div>
      </div>
    `;
  }

  if (!divider) {
    divider = document.createElement("div");
    divider.className = "divider";
    container.appendChild(divider);
    container.appendChild(resolvedWrapper);
  }

  resolvedWrapper.querySelector(".tab-label").innerText = `Resolved Alerts (${resolvedAlerts.length})`;

  const tab = resolvedWrapper.querySelector(".resolvedTab");
  const list = resolvedWrapper.querySelector(".resolved-list");

  if (showResolved && !tab.classList.contains("open")) {
    tab.classList.add("open");
    list.classList.add("open");
  }

  if (resolvedNeedsRender) {
    renderResolvedAlerts();
    resolvedNeedsRender = false;
  }
}

/**
 * Confirms the current order by setting its status to "SENT",
 * then resolves its associated alert and reloads the alerts list.
 * Uses `currentEditOrderId` and `currentEditAlertId` from module-level state.
 * @returns {Promise<void>}
 */
async function confirmOrderFromModal() {
  const orderId = currentEditOrderId;
  try {
    const res = await fetch(`/order/${orderId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "SENT" })
    });

    if (res.ok) {
      const alert = alertCache.find(a => a._links.self.href.split("/").pop() === String(currentEditAlertId));
      closeEditOrder();
      if (alert) await markResolved(alert);
      loadAlerts();
    } else {
      console.error("Failed to confirm order:", res.status);
      window.alert("Failed to confirm order.");
    }
  } catch (e) {
    console.error("Error confirming order", e);
    window.alert("Something went wrong confirming the order.");
  }
}

/**
 * Cancels the current order by delegating to {@link cancelOrder}
 * using `currentEditOrderId` and `currentEditAlertId` from module-level state.
 * @returns {Promise<void>}
 */
async function cancelOrderFromModal() {
  const orderId = currentEditOrderId;
  const alertId = currentEditAlertId;
  cancelOrder(alertId, orderId);
}

/**
 * Opens the order modal in view-only mode, displaying the items for the given order.
 * Sets the modal footer buttons to "Edit Order" (calls {@link editOrder}) and "Close".
 * Updates module-level `currentEditOrderId` and `currentEditAlertId`.
 * @param {string} alertId The ID of the alert associated with this order.
 * @param {number} orderId The ID of the order to view.
 * @returns {Promise<void>}
 */
async function viewOrder(alertId, orderId) {
  currentEditOrderId = orderId;
  currentEditAlertId = alertId;

  const itemsContainer = document.getElementById("edit-order-items");
  itemsContainer.innerHTML = "<p>Loading...</p>";
  document.getElementById("edit-order-title").innerText = "Order Details";
  document.getElementById("edit-order-outer").classList.remove("hidden");

  try {
    const res = await fetch(`/order/${orderId}/items`);
    if (!res.ok) throw new Error("Failed to fetch items");
    const items = await res.json();

    if (items.length === 0) {
      itemsContainer.innerHTML = "<p>No items in this order.</p>";
    } else {
      itemsContainer.innerHTML = items.map(item => `
        <div class="view-order-item">
          <span>${item.name} x${item.quantity}</span>
        </div>
      `).join("");
    }

  } catch (e) {
    itemsContainer.innerHTML = "<p>Failed to load items.</p>";
    console.error(e);
  }

  // set footer buttons for view mode
  const saveBtn = document.querySelector(".save-order-btn");
  const closeBtn = document.querySelector(".cancel-order-btn");
  saveBtn.innerText = "Edit Order";
  saveBtn.onclick = () => editOrder(alertId, orderId);
  saveBtn.className = "save-order-btn";
  closeBtn.innerText = "Close";
  closeBtn.onclick = closeEditOrder;

  document.getElementById("confirm-order-btn").style.display = "inline-block";
  document.getElementById("cancel-order-modal-btn").style.display = "inline-block";
}

/**
 * Opens the order modal in edit mode, rendering items with remove buttons.
 * Sets the modal footer buttons to "Save Changes" (calls {@link saveOrderChanges}) and "Back" (returns to view mode).
 * Updates module-level `currentEditOrderId` and `currentEditAlertId`.
 * @param {string} alertId The ID of the alert associated with this order.
 * @param {number} orderId The ID of the order to edit.
 * @returns {Promise<void>}
 */
async function editOrder(alertId, orderId) {
  currentEditOrderId = orderId;
  currentEditAlertId = alertId;

  const itemsContainer = document.getElementById("edit-order-items");
  itemsContainer.innerHTML = "<p>Loading...</p>";
  document.getElementById("edit-order-title").innerText = "Edit Order";
  document.getElementById("edit-order-outer").classList.remove("hidden");

  try {
    const res = await fetch(`/order/${orderId}/items`);
    if (!res.ok) throw new Error("Failed to fetch items");
    const items = await res.json();

    if (items.length === 0) {
      itemsContainer.innerHTML = "<p>No items in this order.</p>";
      return;
    }

    itemsContainer.innerHTML = items.map(item => `
      <div class="edit-order-item" data-item-id="${item.id}" data-item-name="${item.name}">
        <span>${item.name} x${item.quantity}</span>
        <button class="remove-item-btn" onclick="toggleRemoveItem(this)" title="Mark for removal">X</button>
      </div>
    `).join("");

  } catch (e) {
    itemsContainer.innerHTML = "<p>Failed to load items.</p>";
    console.error(e);
  }

  // set footer buttons for edit mode
  const saveBtn = document.querySelector(".save-order-btn");
  const closeBtn = document.querySelector(".cancel-order-btn");
  saveBtn.innerText = "Save Changes";
  saveBtn.onclick = saveOrderChanges;
  closeBtn.innerText = "Back";
  closeBtn.onclick = () => viewOrder(alertId, orderId);

  document.getElementById("confirm-order-btn").style.display = "none";
  document.getElementById("cancel-order-modal-btn").style.display = "none";
}

/**
 * Toggles the "marked for removal" state on an order item row.
 * Adds/removes the `marked` class on the row and `ticked` class on the button.
 * @param {HTMLButtonElement} btn The remove button inside an order item row.
 * @returns {void}
 */
function toggleRemoveItem(btn) {
  const row = btn.closest(".edit-order-item");
  row.classList.toggle("marked");
  btn.classList.toggle("ticked");
}

/**
 * Closes the order edit/view modal and clears the current order and alert ID state.
 * @returns {void}
 */
function closeEditOrder() {
  document.getElementById("edit-order-outer").classList.add("hidden");
  currentEditOrderId = null;
  currentEditAlertId = null;
}

/**
 * Saves changes to the current order by removing all items marked for removal.
 * For each marked item:
 * 1. Fetches the order's Stripe `sessionId` from `/orders/{orderId}`.
 * 2. Sends a refund request to `/checkout/refund` for all marked items.
 * 3. If the refund succeeds, resolves the associated alert and resets the order status to "PREPARING".
 * 4. Removes each item via `/order/{orderId}/removeItem/{itemId}/...`.
 * Disables the save button during execution to prevent double-submission.
 * @returns {Promise<void>}
 */
async function saveOrderChanges() {
  const buttonAvailability = document.querySelector(".save-order-btn");
  buttonAvailability.style.pointerEvents = "none";
  const markedItems = document.querySelectorAll(".edit-order-item.marked");
  const user = JSON.parse(localStorage.getItem("current_user"));
  let sessionId = null;

  if (markedItems.length === 0) {
    buttonAvailability.style.pointerEvents = "auto";
    closeEditOrder();
    return;
  }

  if (!confirm(`Remove ${markedItems.length} item(s) from this order?`)){
    buttonAvailability.style.pointerEvents = "auto";
    return;}

  try {
    for (const row of markedItems) {
      const orderId = currentEditOrderId;

      const sessionIdRes = await fetch (`/orders/${orderId}`,{
      method: "GET"
      });

      if (sessionIdRes.ok){
        const data = await sessionIdRes.json();
        sessionId = data.sessionId;
      }

    const itemsToRefund = Array.from(markedItems).map(row => ({
    itemId: parseInt(row.dataset.itemId),
    itemName: row.dataset.itemName
  }));

      const refundReq = await fetch(`/checkout/refund`,{
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionId,
          userId: user.id,
          orderId: orderId,
          items: itemsToRefund
      })
    });

      if (refundReq.ok) {
        const alert = alertCache.find(alert => alert._links.self.href.split("/").pop() === currentEditAlertId);
        if (alert) markResolved(alert);
        console.log("ummm?")
        const statusReq = await fetch(`/order/${orderId}/status`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "PREPARING" })
        });
        console.log(statusReq)
        window.alert("Order refunded.");
      }

      const itemId = row.dataset.itemId;
      const itemName = row.dataset.itemName;
      const res = await fetch(`/order/${orderId}/removeItem/${itemId}/999/${itemName}`, {
        method: "PUT"
      });
      if (!res.ok) {
        console.error(`Failed to remove item ${itemId}`);
        buttonAvailability.style.pointerEvents = "auto";
      }
    }

    window.alert("Order updated successfully.");
    buttonAvailability.style.pointerEvents = "auto";
    render();
    closeEditOrder();
    loadAlerts();

  } catch (e) {
    buttonAvailability.style.pointerEvents = "auto";
    console.error("Error saving order changes:", e);
    window.alert("Something went wrong saving changes.");
  }
}

/**
 * Cancels an entire order after user confirmation.
 * 1. Fetches the order's Stripe `sessionId`.
 * 2. Sends a full refund request to `/checkout/refund`.
 * 3. If successful, resolves the alert, deletes it, and closes the modal.
 * Disables the cancel button during execution to prevent double-submission.
 * @param {string} alertId The ID of the alert associated with the order.
 * @param {number} orderId The ID of the order to cancel.
 * @returns {Promise<void>}
 */
async function cancelOrder(alertId, orderId) {
  if (!confirm("Are you sure you want to cancel this order?")){
     return;}
    
  const buttonAvailability = document.querySelector(".cancel-order-btn");
  buttonAvailability.style.pointerEvents = "none";
  const user = JSON.parse(localStorage.getItem("current_user"));
  let sessionId = null;
  let totalPrice = 0;

  try {

    const sessionIdRes = await fetch (`/orders/${orderId}`,{
      method: "GET"
    });

    if (sessionIdRes.ok){
      const data = await sessionIdRes.json();
      sessionId = data.sessionId;
    }

    const res = await fetch(`/checkout/refund`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: sessionId,
        userId: user.id,
        orderId: orderId,
      })
    });

    if (res.ok) {
      const alert = alertCache.find(alert => alert._links.self.href.split("/").pop() === alertId);
      if (alert) markResolved(alert);
      window.alert("Order refunded.");

      const deleteRes = await fetch(`/alerts/${alertId}`,{
        method: "DELETE"
      });
      if (deleteRes.ok){
        console.log("deleted alert");
        closeEditOrder();
        render();
        buttonAvailability.style.pointerEvents = "auto";
      }
    } else {
      const error = await res.json();
      window.alert(error.message || "Failed to cancel order");
      buttonAvailability.style.pointerEvents = "auto";
    }
  } catch (e) {
    console.error("Error cancelling order", e);
    buttonAvailability.style.pointerEvents = "auto";
  }
}

/**
 * Interval to continuously update the time elapsed, resolved, deletes in fields in each of the alerts.
 * Once every 1000ms, or 1 second.
 */
setInterval(() => {

  document.querySelectorAll(".alertBox").forEach((box, i) => {

    const alertId = box.dataset.alertId;
    const alert = alertCache.find(a => a._links.self.href.split("/").pop() === alertId);
    if (!alert) return;

    if (alert.status !== "RESOLVED") {
      const waitEl = box.querySelector(".waitTime");
      if (waitEl) {
        waitEl.innerText = "Time elapsed: " + getWaitTime(alert.time);
      }
    } else {
      const resolvedEl = box.querySelector(".resolvedTime");
      const deleteEl = box.querySelector(".deleteTime");

      if (resolvedEl) {
        resolvedEl.innerText = "Resolved: " + getMinutesAgo(alert.resolveTime);
      }

      if (deleteEl) {
        deleteEl.innerText = "Deletes in: " + getMinutesUntilDelete(alert.resolveTime);
      }
    }

  });

}, 1000);

/** Initial loadAlerts() call */
loadAlerts();

/** Interval to continuously call loadAlerts() */
setInterval(loadAlerts,5000);
