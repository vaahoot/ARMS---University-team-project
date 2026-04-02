/**
 * @fileOverview Waiter functionality for the waiter control panel regarding item availability.
 * @module waiter
 */

/**
 * Checks whether the current user has staff-level permissions (WAITER, MANAGER, or ADMIN).
 * Hides the basket icon, basket dropdown, and waiter panel by default.
 * If no user is found in localStorage or their role is not recognised,
 * replaces the page body with an access-denied message.
 * @returns {Promise<void>}
 */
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

/**
 * @function eventListener async function
 * @description Event listener for the DOMContentLoaded event.
 * @listens DOMContentLoaded
 * @type {HTMLElement}
 */
document.addEventListener("DOMContentLoaded", async function() {
  /** @constant {string} ENDPOINT Endpoint to fetch all menuItems from the database.*/
  const ENDPOINT = "/menuItems";
  let menuItemsCache = [];
  let originalMenuItems = [];

  /**
   * Fetches all menu items from the server and renders them into their
   * respective category containers (starters, mains, desserts, drinks).
   * Each item is rendered with a name, calorie/prep time info, price,
   * and an availability toggle checkbox.
   * Populates both `menuItemsCache` (mutable) and `originalMenuItems` (snapshot for undo).
   * @returns {Promise<void>}
   * @function loadWaiterMenu
   */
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

  /**
   * Updates the availability of a menu item in `menuItemsCache` when its checkbox is toggled.
   * Changes are local only until {@link syncChanges} is called.
   * Exposed on `window` so it can be called from inline `onchange` handlers in the DOM.
   * @param {number} id The ID of the menu item to update.
   * @param {boolean} status The new availability status (true = available).
   * @returns {void}
   * @function handleToggle
   */
  window.handleToggle = function(id, status) {
    const item = menuItemsCache.find(i => i.id === id);
    if (item) item.available = status;
  };

  /**
   * Displays a toast notification with the given message for 3 seconds.
   * @param {string} message The message to display in the toast.
   * @returns {void}
   * @function showRefreshToast
   */
  function showRefreshToast(message) {
    const toast = document.getElementById("refreshToast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  /**
   * Persists all pending availability changes in `menuItemsCache` to the server.
   * Sends a PATCH request for every menu item, then alerts the user and reloads the menu.
   * @returns {Promise<void>}
   * @function syncChanges
   */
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

  /**
   * Reverts all unsaved availability changes by restoring `menuItemsCache`
   * from the `originalMenuItems` snapshot and resetting all checkboxes in the DOM.
   * Shows a toast prompting the user to sync if they want to confirm the revert.
   * @returns {void}
   * @function undoChanges
   */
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

  /**
   * Marks every item in `menuItemsCache` as available and checks all availability
   * checkboxes in the DOM. Changes are local only until {@link syncChanges} is called.
   * Shows a toast prompting the user to sync to confirm.
   * @returns {void}
   * @function resetAllAvailable
   */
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

  // Initial await function call.
  await loadWaiterMenu();
  await checkWaiterPermissions();
});
