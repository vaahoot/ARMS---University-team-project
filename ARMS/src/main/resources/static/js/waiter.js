const ENDPOINT = "/menuItems";

async function loadWaiterMenu() {
    const response = await fetch(ENDPOINT);
    const data = await response.json();
    const menuItems = data._embedded.menuItems;

    const starters = document.getElementById("waiter-starters");
    const mains = document.getElementById("waiter-mains");
    const desserts = doucment.getElementById("waiter-desserts");
    const drinks = document.getElementById("waiter-drinks");

    starters.innerHTML = "";
    mains.innerHTML = "";
    desserts.innerHTML = "";
    drinks.innerHTML = "";

    menuItems.forEach(item => {

        const itemHTML = `
          <div class="menu-item" data-id="${item.id}">
            <div class="item-left">
              <h4 class="item-name">${item.name}</h4>
              <p class="item-description">
                ${item.calories} Cal | Prep Time: ${item.prepTime}m
              </p>
    
              <div class="item-waiter-controls">
                <label class="availability-toggle">
                  <input type="checkbox" class="item-toggle"
                    ${item.available ? "checked" : ""}>
                  <span class="toggle-label">Available</span>
                </label>
              </div>
            </div>
    
            <div class="item-price">
              £${item.price.toFixed(2)}
            </div>
          </div>
        `;
    
        switch (item.category.toLowerCase()) {
          case "starter":
            starters.innerHTML += itemHTML;
            break;
          case "main":
            mains.innerHTML += itemHTML;
            break;
          case "dessert":
            desserts.innerHTML += itemHTML;
            break;
          case "drink":
            drinks.innerHTML += itemHTML;
            break;
        }
      });
    }
    
    loadWaiterMenu();
    