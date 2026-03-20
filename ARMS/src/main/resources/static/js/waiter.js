async function checkWaiterPermissions() {
  const savedUserString = localStorage.getItem("current_user");
  const controlPanel   = document.getElementById("controlPanel");
  const basketIcon     = document.getElementById("basketIcon");
  const basketDropdown = document.getElementById("dropdown");
  basketIcon.style.display     = "none";
  basketDropdown.style.display = "none";
  controlPanel.style.display   = "none";
  const accessDeniedText = "<h2>Log in with a staff account to access this page. <a href='index.html'>Back to homepage</a></h2>";

  if (savedUserString) {
    const user = JSON.parse(savedUserString);
    switch (user.permissions) {
      case "WAITER":
      case "MANAGER":
      case "ADMIN":
        break;
      default:
        document.body.innerHTML = accessDeniedText;
    }
  } else {
    document.body.innerHTML = accessDeniedText;
  }
}

document.addEventListener("DOMContentLoaded", async function () {
  const ENDPOINT = "/menuItems";
  let menuItemsCache = [];

  // ── Menu availability ──────────────────────────────────────────────────────

  async function loadWaiterMenu() {
    const response = await fetch(ENDPOINT);
    const data     = await response.json();
    const menuItems = data._embedded.menuItems;
    menuItemsCache = menuItems;

    const starter = document.getElementById('starters-container');
    const main    = document.getElementById('mains-container');
    const dessert = document.getElementById('desserts-container');
    const drink   = document.getElementById('drinks-container');

    starter.innerHTML = '';
    main.innerHTML    = '';
    dessert.innerHTML = '';
    drink.innerHTML   = '';

    menuItems.forEach(item => {
      const itemHTML = `
        <div class="menu-item">
          <div class="item-left">
            <h4>${item.name}</h4>
            <p>${item.calories} Cal | Prep: ${item.prepTime}m</p>
            <label>
              <input type="checkbox"
                ${item.available ? "checked" : ""}
                onchange="handleToggle(${item.id}, this.checked)">
              Available
            </label>
          </div>
          <div class="item-price">
            £${item.price.toFixed(2)}
          </div>
        </div>
      `;
      switch (item.category.toLowerCase()) {
        case 'starter': starter.innerHTML += itemHTML; break;
        case 'main':    main.innerHTML    += itemHTML; break;
        case 'dessert': dessert.innerHTML += itemHTML; break;
        case 'drink':   drink.innerHTML   += itemHTML; break;
      }
    });
  }

  window.handleToggle = function (id, status) {
    const item = menuItemsCache.find(i => i.id === id);
    if (item) item.available = status;
  };

  async function syncChanges() {
    for (let item of menuItemsCache) {
      await fetch(`${ENDPOINT}/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available: item.available })
      });
    }
    alert("Menu synced!");
    loadWaiterMenu();
  }

  document.getElementById("syncBtn").addEventListener("click", syncChanges);

  // ── Alerts ─────────────────────────────────────────────────────────────────

  const alertsContainer  = document.getElementById("alerts-container");
  const alertCountBadge  = document.getElementById("alert-count-badge");

  function alertLabel(type) {
    switch (type) {
      case "CALL_WAITER": return "🔔 Customer requesting assistance";
      case "ORDER":       return "🍽️ New order placed";
      case "EMERGENCY":   return "🚨 Emergency";
      default:            return type;
    }
  }

  async function loadAlerts() {
    if (!alertsContainer) return;
    try {
      const res = await fetch("/alert/pending");
      if (!res.ok) throw new Error("Failed to fetch alerts");
      const alerts = await res.json();

      // Update badge count
      if (alertCountBadge) {
        if (alerts.length > 0) {
          alertCountBadge.textContent = alerts.length;
          alertCountBadge.classList.remove("hidden");
        } else {
          alertCountBadge.classList.add("hidden");
        }
      }

      if (alerts.length === 0) {
        alertsContainer.innerHTML = "<p class='no-alerts'>No pending alerts.</p>";
        return;
      }

      alertsContainer.innerHTML = alerts.map(alert => `
        <div class="alert-card alert-type-${alert.type.toLowerCase()}" id="alert-${alert.id}">
          <div class="alert-info">
            <span class="alert-label">${alertLabel(alert.type)}</span>
            <span class="alert-table">Table ${alert.table?.id ?? '?'}</span>
            <span class="alert-time">${new Date(alert.time).toLocaleTimeString()}</span>
          </div>
          <button class="alert-resolve-btn" onclick="resolveAlert(${alert.id})">
            ✓ Resolve
          </button>
        </div>
      `).join("");

    } catch (err) {
      console.error("Alert load error:", err);
      alertsContainer.innerHTML = "<p class='no-alerts'>Could not load alerts.</p>";
    }
  }

  window.resolveAlert = async function (alertId) {
    try {
      const res = await fetch(`/alert/${alertId}/resolve`, { method: "PUT" });
      if (res.ok) {
        document.getElementById(`alert-${alertId}`)?.remove();
        const remaining = alertsContainer.querySelectorAll(".alert-card").length;
        if (remaining === 0) {
          alertsContainer.innerHTML = "<p class='no-alerts'>No pending alerts.</p>";
          if (alertCountBadge) alertCountBadge.classList.add("hidden");
        } else if (alertCountBadge) {
          alertCountBadge.textContent = remaining;
        }
      } else {
        alert("Could not resolve alert.");
      }
    } catch (err) {
      console.error("Resolve error:", err);
    }
  };

  // Poll for new alerts every 15 seconds
  await loadAlerts();
  setInterval(loadAlerts, 15000);

  // ── Init ───────────────────────────────────────────────────────────────────

  await loadWaiterMenu();
  checkWaiterPermissions();
});