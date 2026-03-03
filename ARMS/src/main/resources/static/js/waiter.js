const ENDPOINT = "/menuItems";

async function loadWaiterMenu() {
  const response = await fetch(ENDPOINT);
  const data = await response.json();
  const menuItems = data._embedded.menuItems;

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
              onchange="toggleAvailability(${item.id}, this.checked)">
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

async function toggleAvailability(id, newStatus) {
  await fetch(`/menuItems/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      available: newStatus
    })
  });
}

loadWaiterMenu();