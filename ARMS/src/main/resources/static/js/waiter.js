async function checkPermissions() {
  const savedUserString = localStorage.getItem("current_user");
  const controlPanel = document.getElementById("controlPanel");
  const basketIcon = document.getElementById("basketIcon");
  const basketDropdown = document.getElementById("dropdown");

  basketIcon.style.display = "none";
  basketDropdown.style.display = "none";

  controlPanel.style.display = "none";

  const accessDeniedText = "<h2>Log in with a staff account to access this page. <a href='index.html'>Back to homepage</a> </h2>"

  if(savedUserString) {
    const user = JSON.parse(savedUserString);
    switch(user.permissions) {
      case "WAITER":
        break;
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
  
    async function loadWaiterMenu() {
      const response = await fetch(ENDPOINT);
      const data = await response.json();
      const menuItems = data._embedded.menuItems;
  
      menuItemsCache = menuItems;
  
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
          case 'starter':
            starter.innerHTML += itemHTML;
            break;
          case 'main':
            main.innerHTML += itemHTML;
            break;
          case 'dessert':
            dessert.innerHTML += itemHTML;
            break;
          case 'drink':
            drink.innerHTML += itemHTML;
            break;
        }
      });
    }
  
    window.handleToggle = function (id, status) {
      const item = menuItemsCache.find(i => i.id === id);
      if (item) {
        item.available = status;
      }
    };
  
    async function syncChanges() {
      for (let item of menuItemsCache) {
        await fetch(`${ENDPOINT}/${item.id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            available: item.available
          })
        });
      }
  
      alert("Menu synced!");
      loadWaiterMenu();
    }
  
    document.getElementById("syncBtn")
      .addEventListener("click", syncChanges);
  
    await loadWaiterMenu();
    checkPermissions();
  
  });
