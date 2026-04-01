/**
 * @file Responsible for showing tables, orders on those tables, updating order statuses, checking if tables are
 * paid for, and if there are pending alerts for those tables.
 * @module waiteroverview
 */

/** @constant {string} ENDPOINT Endpoint used to fetch tables. */
const ENDPOINT = "/restaurantTables";
const savedUserString = localStorage.getItem("current_user");
const currentUser = savedUserString ? JSON.parse(savedUserString) : null;
let pendingStatusOrderId = null;

// close on backdrop click
document.getElementById("statusModal").addEventListener("click", function(e) {
  if (e.target === this) closeStatusModal();
});

/**
 * Opens the order status override modal, pre-selecting the current status.
 * On confirmation, PUTs the new status to the appropriate endpoint:
 * - DELIVERED: calls `/order/{id}/deliver` with no body.
 * - Any other status: calls `/order/{id}/status` with `{ status }` as the body.
 * Stores the order ID in `pendingStatusOrderId` for use by the confirm handler.
 * @param {number} orderId The ID of the order whose status is being changed.
 * @param {string} currentStatus The order's current status, used to pre-fill the select.
 * @returns {void}
 */
function openStatusModal(orderId, currentStatus) {
  pendingStatusOrderId = orderId;
  document.getElementById("statusSelect").value = currentStatus;
  document.getElementById("statusModal").classList.add("active");

  document.getElementById("confirmStatusBtn").onclick = async () => {
    const newStatus = document.getElementById("statusSelect").value;
    try {
      const endpoint = newStatus === "DELIVERED"
        ? `/order/${pendingStatusOrderId}/deliver`
        : `/order/${pendingStatusOrderId}/status`;

      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: newStatus === "DELIVERED" ? null : JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        closeStatusModal();
        loadTables();
      } else {
        alert("Failed to update status.");
      }
    } catch (e) {
      alert("Something went wrong.");
    }
  };
}

/**
 * Closes the status override modal and clears `pendingStatusOrderId`.
 * @returns {void}
 */
function closeStatusModal() {
  document.getElementById("statusModal").classList.remove("active");
  pendingStatusOrderId = null;
}


/**
 * Extracts the table number from a table object using a fallback chain:
 * 1. `table.tableNumber` field.
 * 2. `table.id` field.
 * 3. Trailing numeric segment of `table._links.self.href` (e.g. `.../restaurantTables/3` → `"3"`).
 * @param {Object} table A table resource object, possibly in HAL format.
 * @returns {string|number} The table number, or `"?"` if it cannot be determined.
 */
function getTableNumber(table) {
  if (table.tableNumber != null) return table.tableNumber;
  if (table.id != null) return table.id;
  // Extract from HAL self link e.g. ".../restaurantTables/3"
  const href = table._links?.self?.href ?? "";
  const match = href.match(/\/(\d+)$/);
  return match ? match[1] : "?";
}

/**
 * Determines whether the current user is assigned to a given table.
 * Managers and admins always return true (they see all tables).
 * For waiters, follows `_links.waiter.href`, parses the waiter ID from the
 * HAL self-link, and compares it against `currentUser.id`.
 * @param {Object} table A table resource object in HAL format.
 * @returns {Promise<boolean>} True if the table belongs to this user, false otherwise.
 */
async function isAssignedToCurrentWaiter(table) {
  if (!currentUser || currentUser.permissions === "MANAGER" || currentUser.permissions === "ADMIN") {
    return true;
  }

  const waiterHref = table._links?.waiter?.href;
  if (!waiterHref) return false;

  try {
    const response = await fetch(waiterHref);
    if (!response.ok) return false;
    const waiter = await response.json();

    // ID isn't exposed as a field, extract from self href
    const selfHref = waiter._links?.self?.href ?? "";
    const match = selfHref.match(/\/(\d+)$/);
    const waiterId = match ? parseInt(match[1]) : null;

    return waiterId === currentUser.id;
  } catch (e) {
    console.error("isAssignedToCurrentWaiter error:", e);
    return false;
  }
}

/**
 * Determines the overall payment status of a table based on its active orders.
 * @param {string|number} tableId The ID of the table to check.
 * @returns {Promise<{label: string, cls: string}>} An object with a display label and a CSS class:
 *   - `{ label: "No Orders", cls: "no-orders" }` — no non-cancelled orders exist.
 *   - `{ label: "All Orders Paid", cls: "available" }` — every active order is paid.
 *   - `{ label: "Payment Pending", cls: "needs-attention" }` — at least one unpaid order exists.
 */
async function getPaymentStatus(tableId) {
  const response = await fetch(`/order/table/${tableId}`);
  const orders = await response.json();

  const active = orders.filter(o => o.status !== "CANCELLED");

  if (active.length === 0) return { label: "No Orders", cls: "no-orders" };

  const allPaid = active.every(o => o.isPaid);
  if (allPaid) return { label: "All Orders Paid", cls: "available" };

  return { label: "Payment Pending", cls: "needs-attention" };
}

/**
 * Builds and returns the order dropdown DOM element for a given table.
 * Fetches all orders for the table, then filters out:
 * - Cancelled orders.
 * - Orders that are paid, delivered, and were delivered 10+ minutes ago.
 * For each remaining order, fetches its items and total price in parallel.
 * Renders time info as either the delivery time (if delivered) or minutes since placement.
 * @param {string|number} tableId The ID of the table to build the dropdown for.
 * @returns {Promise<HTMLElement>} A `div.order-dropdown` element containing order blocks, or a no-orders message.
 */
async function buildOrderDropdown(tableId) {
  const response = await fetch(`/order/table/${tableId}`);
  const orders = await response.json();

  const now = new Date();

  const active = orders.filter(o => {
    if (o.status === "CANCELLED") return false;

    // hide if paid, delivered, and delivered more than 10 minutes ago
    if (o.isPaid && o.status === "DELIVERED" && o.deliveredAt) {
      const deliveredAt = new Date(o.deliveredAt);
      const minutesSince = (now - deliveredAt) / 1000 / 60;
      if (minutesSince >= 10) return false;
    }

    return true;
  });

  const dropdown = document.createElement("div");
  dropdown.className = "order-dropdown";

  if (active.length === 0) {
    dropdown.innerHTML = `<p class="tables-empty" style="padding: 10px 0;">No active orders for this table.</p>`;
    return dropdown;
  }

  for (const order of active) {
    const [items, total] = await Promise.all([
      fetch(`/order/${order.id}/items`).then(r => r.json()),
      fetch(`/order/${order.id}/getTotalPrice`).then(r => r.json())
    ]);

    const block = document.createElement("div");
    block.className = `order-block ${order.isPaid ? "paid" : "unpaid"}`;

    const placedDate = order.orderTime ? new Date(order.orderTime) : null;
    const deliveredDate = order.deliveredAt ? new Date(order.deliveredAt) : null;

    const placedTimeStr = placedDate
      ? placedDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "Unknown";

    const deliveredTimeStr = deliveredDate
      ? deliveredDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : null;

    const minutesSincePlaced = placedDate
      ? Math.floor((now - placedDate) / 1000 / 60)
      : null;

    const minutesToDeliver = placedDate && deliveredDate
      ? Math.floor((deliveredDate - placedDate) / 1000 / 60)
      : null;

    const counterText = deliveredDate
      ? `Delivered at: ${deliveredTimeStr}`
      : minutesSincePlaced !== null
        ? `${minutesSincePlaced}m ago`
        : "Unknown";

    const tooltipText = deliveredDate
      ? `Placed at: ${placedTimeStr} · Took ${minutesToDeliver}m`
      : `Placed at: ${placedTimeStr}`;

    const itemsHtml = items.map(item => `
      <div class="order-block-item">
        <span>${item.quantity}x ${item.name}</span>
        <span>£${(item.price * item.quantity).toFixed(2)}</span>
      </div>
    `).join("");

    block.innerHTML = `
      <div class="order-block-header">
        <div class="order-block-left">
          <span class="order-id">Order #${order.id}</span>
          <button class="status-change-btn" onclick="openStatusModal(${order.id}, '${order.status}')">
            Override Status
          </button>
          <span class="order-status-badge ${order.status}">${order.status.replace("_", " ")}</span>
        </div>
        <span class="order-block-time" title="${tooltipText}">${counterText}</span>
      </div>
      <div class="order-block-items">
        ${itemsHtml}
      </div>
      <div class="order-block-total">
        <span>Total</span>
        <span>£${parseFloat(total).toFixed(2)}</span>
      </div>
    `;

    dropdown.appendChild(block);
  }

  return dropdown;
}

/**
 * Fetches pending alerts for a given table.
 * @param {string|number} tableId The ID of the table to fetch alerts for.
 * @returns {Promise<Object[]>} Array of alert objects, or an empty array on failure.
 */
async function getTableAlerts(tableId) {
  try {
    const response = await fetch(`/alert/table/${tableId}`);
    if (!response.ok) return [];
    return await response.json();
  } catch {
    return [];
  }
}

/**
 * Builds and returns the full table card DOM element for a given table.
 * Fetches payment status, alerts, and active orders in parallel.
 * The card shows the table number, active order count, alert status, payment badge,
 * and a "View Details" button that toggles the order dropdown.
 * @param {Object} table A table resource object in HAL format.
 * @returns {Promise<HTMLElement>} A fully constructed `div.table-card` DOM element.
 */
async function renderTable(table) {
  const tableNum = getTableNumber(table);
  const [status, alerts, orders] = await Promise.all([
    getPaymentStatus(tableNum),
    getTableAlerts(tableNum),
    fetch(`/order/table/${tableNum}`).then(r => r.json())
  ]);

  const now = new Date();
  const activeOrders = orders.filter(o => {
    if (o.status === "CANCELLED") return false;
    if (o.isPaid && o.status === "DELIVERED" && o.deliveredAt) {
      const minutesSince = (now - new Date(o.deliveredAt)) / 1000 / 60;
      if (minutesSince >= 10) return false;
    }
    return true;
  });

  const orderCount = activeOrders.length;
  const hasPendingAlerts = alerts.length > 0;

  const card = document.createElement("div");
  card.className = "table-card";

  card.innerHTML = `
  <div class="table-card-main">
    <div class="table-card-content">
      <div class="table-title-row">
        <span class="table-number">Table ${tableNum}</span>
        <span class="order-count">${orderCount} order${orderCount !== 1 ? "s" : ""}</span>
      </div>
      ${hasPendingAlerts ? `
        <a href="waiteralert.html" class="alert-banner">
          <i class="fa-solid fa-bell"></i>
          ${alerts.length} pending alert${alerts.length > 1 ? "s" : ""} for this table
        </a>` : `
        <span class="alerts-cleared">
          <i class="fa-solid fa-circle-check"></i>
          Alerts cleared
        </span>`}
    </div>
    <div class="table-card-header">
      <span class="status-badge ${status.cls}">${status.label}</span>
    </div>
    <div class="table-card-footer">
      <button onclick="handleTableAction('${tableNum}', this)">
        View Details
      </button>
    </div>
  </div>
  `;

  const dropdown = await buildOrderDropdown(tableNum);
  card.appendChild(dropdown);

  return card;
}

/**
 * Toggles the order dropdown open or closed for a table card.
 * Updates the button label between "View Details" and "Hide Details".
 * @param {string|number} tableId The ID of the table (used to identify the card).
 * @param {HTMLButtonElement} btn The button element that was clicked.
 * @returns {void}
 */
function handleTableAction(tableId, btn) {
  const card = btn.closest(".table-card");
  let dropdown = card.querySelector(".order-dropdown");

  if (dropdown.classList.contains("open")) {
    dropdown.classList.remove("open");
    btn.textContent = "View Details";
    return;
  }

  dropdown.classList.add("open");
  btn.textContent = "Hide Details";
}

/**
 * Fetches all restaurant tables and renders cards for those assigned to the current user.
 * Accepts HAL `_embedded.restaurantTables`, plain arrays, or `{ tables: [...] }` shaped responses.
 *
 * First load: clears the grid and appends all cards fresh.
 * Subsequent loads: snapshots which tables currently have their dropdown open,
 * rebuilds all cards, re-opens any that were previously open, replaces existing
 * DOM nodes in place, and removes any extras if the table count decreased.
 *
 * Runs on page load and repeats every 15 seconds via `setInterval`.
 * @returns {Promise<void>}
 */
async function loadTables() {
  const grid = document.getElementById("tablesGrid");

  try {
    const response = await fetch(ENDPOINT);

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const data = await response.json();
    // testing only
    //console.log(data);

    // Accept HAL _embedded format, plain array, or { tables: [...] }
    const tables = Array.isArray(data)
      ? data
      : (data._embedded?.restaurantTables ?? data.tables ?? []);

    const isFirstLoad = grid.querySelector(".table-card") === null;
    if (isFirstLoad) grid.innerHTML = "";

    if (tables.length === 0) {
      grid.innerHTML = `<p class="tables-empty">No tables found.</p>`;
      return;
    }

    const assigned = await Promise.all(
      tables.map(async table => ({ table, mine: await isAssignedToCurrentWaiter(table) }))
    );
    const myTables = assigned.filter(t => t.mine).map(t => t.table);
    const cards = await Promise.all(myTables.map(table => renderTable(table)));
    if (isFirstLoad) {
      cards.forEach(card => grid.appendChild(card));
    } else {
      // snapshot which tables are currently open
      const openTables = new Set(
        [...grid.querySelectorAll(".table-card")]
          .filter(card => card.querySelector(".order-dropdown.open"))
          .map(card => card.querySelector(".table-number").textContent.replace("Table ", "").trim())
      );

      const assigned = await Promise.all(
        tables.map(async table => ({ table, mine: await isAssignedToCurrentWaiter(table) }))
      );
      const myTables = assigned.filter(t => t.mine).map(t => t.table);
      const cards = await Promise.all(myTables.map(table => renderTable(table)));

      const existing = [...grid.querySelectorAll(".table-card")];
      cards.forEach((card, i) => {
        const tableNum = card.querySelector(".table-number").textContent.replace("Table ", "").trim();
        if (openTables.has(tableNum)) {
          card.querySelector(".order-dropdown").classList.add("open");
          card.querySelector(".table-card-footer button").textContent = "Hide Details";
        }
        if (existing[i]) grid.replaceChild(card, existing[i]);
        else grid.appendChild(card);
      });

      [...grid.querySelectorAll(".table-card")].slice(cards.length).forEach(c => c.remove());
    }

  } catch (err) {
    console.error("Failed to load tables:", err);
    grid.innerHTML = `
      <div class="tables-error">
        <strong>Could not load tables.</strong> ${err.message}
      </div>`;
  }
}

/** Inital call of loadTables() */
loadTables();
/** Repeated call of loadTables() every 15 seconds to keep the data up to date */
setInterval(loadTables, 15000);