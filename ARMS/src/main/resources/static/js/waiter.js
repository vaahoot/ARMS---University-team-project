async function checkWaiterPermissions() {
  const savedUserString = localStorage.getItem("current_user");
  const waiterPanel = document.getElementById("waiterPanel");
  const basketIcon = document.getElementById("basketIcon");
  const basketDropdown = document.getElementById("dropdown");
  basketIcon.style.display = "none";
  basketDropdown.style.display = "none";
  waiterPanel.style.display = "none";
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

document.addEventListener("DOMContentLoaded", async function() {
  const ENDPOINT = "/menuItems";
  let menuItemsCache = [];
  let originalMenuItems = [];

  // ── Menu availability ──────────────────────────────────────────────────────

  async function loadWaiterMenu() {
    const response = await fetch(ENDPOINT);
    const data = await response.json();
    const menuItems = data._embedded.menuItems;
    menuItemsCache = menuItems.map(item => ({ ...item }));
    originalMenuItems = menuItems.map(item => ({ ...item }));

    const starter = document.getElementById('starters-container');
    const main = document.getElementById('mains-container');
    const dessert = document.getElementById('desserts-container');
    const drink = document.getElementById('drinks-container');

    starter.innerHTML = '';
    main.innerHTML = '';
    dessert.innerHTML = '';
    drink.innerHTML = '';

    menuItems.forEach(item => {
      const itemHTML = `
        <div class="menu-item">
          <div class="item-left">
            <h4>${item.name}</h4>
            <p>${item.calories} Cal | Prep: ${item.prepTime}m</p>
            <label>
              <input type="checkbox"
                data-id="${item.id}"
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
        case 'main': main.innerHTML += itemHTML; break;
        case 'dessert': dessert.innerHTML += itemHTML; break;
        case 'drink': drink.innerHTML += itemHTML; break;
      }
    });
  }

  window.handleToggle = function(id, status) {
    const item = menuItemsCache.find(i => i.id === id);
    if (item) item.available = status;
  };
  
  function showRefreshToast(message) {
    const toast = document.getElementById("refreshToast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  async function syncChanges() {
    for (let item of menuItemsCache) {
      await fetch(`${ENDPOINT}/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available: item.available })
      });
    }
    alert("Menu synced!");
    await loadWaiterMenu();
  }
  
  function undoChanges() {
    menuItemsCache = originalMenuItems.map(item => ({ ...item }));

    const checkboxes = document.querySelectorAll('input[type="checkbox"][data-id]');
    checkboxes.forEach(checkbox => {
      const id = Number(checkbox.dataset.id);
      const originalItem = originalMenuItems.find(item => item.id === id);

      if (originalItem) {
        checkbox.checked = originalItem.available;
      }
    });

    showRefreshToast("Changes undone, click Sync changes to Customers to confirm");
  }
  
  function resetAllAvailable() {
    menuItemsCache.forEach(item => {
      item.available = true;
    });

    const checkboxes = document.querySelectorAll('input[type="checkbox"][data-id]');
    checkboxes.forEach(checkbox => {
      checkbox.checked = true;
    });

    showRefreshToast("All items reset to available, click Sync changes to Customers to confirm");
  }

  document.getElementById("syncBtn").addEventListener("click", syncChanges);
  document.getElementById("undoBtn").addEventListener("click", undoChanges);
  document.getElementById("resetBtn").addEventListener("click", resetAllAvailable);

  // ── Init ───────────────────────────────────────────────────────────────────

  await loadWaiterMenu();
  await checkWaiterPermissions();
});
