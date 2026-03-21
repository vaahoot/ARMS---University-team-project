const container = document.getElementById("alerts");
//const sound = document.getElementById("ding");
const ENDPOINT = "/alerts";

let alertCache = [];
let showResolved = false;
let pendingConfirm = new Set(); // track alert indices awaiting confirmation

let currentType;

// format waiting time
function getWaitTime(time) {
  const seconds = Math.floor((Date.now() - new Date(time)) / 1000);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function getMinutesAgo(time) {
  const mins = Math.floor((Date.now() - new Date(time)) / 60000);
  return `${mins}m ago`;
}

function getMinutesUntilDelete(resolveTime) {
  const minsPassed = Math.floor((Date.now() - new Date(resolveTime)) / 60000);
  const remaining = Math.max(0, 5 - minsPassed);
  return `${remaining}m`;
}

// extract table id from link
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

// mark alert as resolved in database
// now, after 5 minutes of the alert being marked as resolved, the alert will be deleted from the database to stop the alerts from clogging the database.
async function markResolved(alert) {
  try {

    const id = alert._links.self.href.split("/").pop();

    const res = await fetch(`/alert/${id}/resolve`, {
      method: "POST"
    });

    if (res.ok) {

      const updated = await res.json();
      console.log("UPDATED ALERT:", updated);
      setTimeout(loadAlerts,300);
    } else {
      console.log("Failed:", res.status);
    }

  } catch (e) {
    console.error("Error resolving alert", e);
  }
}

// confirm with the user if they did want to delete the alert.
function confirmResolve(button, index) {

  if (button.dataset.confirm === "true") {
    // second click = mark resolved
    console.log(alertCache[index]);
    markResolved(alertCache[index]);
    return;
  }

  // first click = ask for confirmation
  pendingConfirm.add(index);
  button.dataset.confirm = "true";
  button.innerText = "Confirm Resolved";
  button.style.backgroundColor = "red";

  // auto reset after 5 seconds
  setTimeout(() => {
    pendingConfirm.delete(index);
    render();
  }, 5000);
}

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

function removeOtherAlerts(alerts, userId) {
  return alerts.filter(alert => alert.waiterId === userId);
}

function toggleResolved() {
  showResolved = !showResolved;
  loadAlerts();
}

async function loadAlerts() {

  const response = await fetch(ENDPOINT);
  const data = await response.json();

  const savedUserString = localStorage.getItem("current_user");
  let user;

  let alerts = Array.isArray(data) ? data : data._embedded?.alerts || [];

  if (savedUserString) {
    user = JSON.parse(savedUserString);
    if (user.permissions == "WAITER") {
      alerts = removeOtherAlerts(alerts, user.id);
    } else if (user.permissions == "MANAGER" || user.permissions == "ADMIN") {
      alerts = alerts;
    } else {
      window.location.href = "index.html";
    }
  } else {
    window.location.href = "index.html";
  }

  // sort oldest first
  alerts.sort((a, b) => {

    const aResolved = a.status === "RESOLVED";
    const bResolved = b.status === "RESOLVED";

    // active alerts first
    if (aResolved !== bResolved) {
      return aResolved ? 1 : -1;
    }

    // ACTIVE → longest waiting first
    if (!aResolved) {
      return new Date(a.time) - new Date(b.time);
    }

    // RESOLVED → oldest resolved first (closest to deletion LAST)
    return new Date(a.resolveTime) - new Date(b.resolveTime);
  });

  const tableIds = await Promise.all(alerts.map(getTableId));

  alerts = alerts.map((a, i) => ({...a, tableId: tableIds[i]}));

  alertCache = alerts;

  render();
};

function typeDetails(alert) {
  const aEmergency = "Emergency";
  const aOrder = "Order";
  const aCall = "Call Waiter";

  let currentType;
  if (alert.type === "EMERGENCY") {
    currentType = aEmergency;
  } else if (alert.type === "ORDER") {
    currentType = aOrder;
  } else if (alert.type === "CALL_WAITER") {
    currentType = aCall;
  } else {
    currentType = alert.type;
  }
  return currentType;
}

function timeDetails(alert) {
  const time = new Date(alert.time);
  return time.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

function resolveTimeString(alert) {
  const time = new Date(alert.resolveTime);
  return time.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

function render() {
  const activeAlerts = alertCache.filter(a => a.status !== "RESOLVED");
  const resolvedAlerts = alertCache.filter(a => a.status === "RESOLVED");

  const aEmergency = "Emergency";
  const aOrder = "Order";
  const aCall = "Call Waiter";

  let html = "<h2>Active Alerts</h2>";

  // ACTIVE
  activeAlerts.forEach(alert => {

    const index = alertCache.indexOf(alert);
    const formattedTime = timeDetails(alert);
    const currentType = typeDetails(alert);
    const isPending = pendingConfirm.has(index);

    html += `
      <div class = "alertBox">
        <h1>Table ${alert.tableId}</h1>
        <h3>Alert type: ${currentType}</h3>
        <p>Time of creation: ${formattedTime}</p>
        <p class="waitTime">Time elapsed: ${getWaitTime(alert.time)}</p>
        <button onclick="confirmResolve(this, ${index})"
          ${isPending ? 'data-confirm="true" style="background-color: red;"' : ''}
        >
          ${isPending ? "Confirm Resolved" : "Resolved?"}
        </button>
      </div>
      `;
  });
  
  // TAB
  html += `
    <div class="resolvedTab" onclick="toggleResolved()">
      Resolved Alerts (${resolvedAlerts.length})
    </div>
  `;

  // RESOLVED
  if (showResolved) {
    resolvedAlerts.forEach((alert) => {

      const index = alertCache.indexOf(alert);
      const formattedTime = timeDetails(alert);
      const currentType = typeDetails(alert);

      html += `
        <div class="alertBox resolved">

          <h1>Table ${alert.tableId}</h1>
          <h3>Alert type: ${currentType}</h3>
          <p>Time of creation: ${formattedTime}</p>
          <p>Time of resolve: ${resolveTimeString(alert)}</p>
          <p class="resolvedTime">Resolved: ${getMinutesAgo(alert.resolveTime)}</p>
          <p class="deleteTime">Deletes in: ${getMinutesUntilDelete(alert.resolveTime)}</p>

          <button onclick="reopenAlert(${index})">
            Reopen
          </button>

        </div>
      `;
    });
  }
  container.innerHTML = html;
}

setInterval(() => {

  document.querySelectorAll(".alertBox").forEach((box, i) => {

    const alert = alertCache[i];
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

loadAlerts();
setInterval(loadAlerts,5000);