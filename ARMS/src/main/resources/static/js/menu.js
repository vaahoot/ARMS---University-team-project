const ENDPOINT = "/menuItems"

document.addEventListener('DOMContentLoaded', () => {
  setupDetailsOuter();
  setupFilterPanel();
  menuInit();

});

function hideAll(elements) {
  elements.forEach(function(element){
    element.style.display = 'none';
  });
}

async function checkPermissions() {
  const savedUserString = localStorage.getItem("current_user");
  const menuBtn = document.getElementById("menuBtn");
  const addToCartBtns = document.querySelectorAll(".add-to-cart-btn");

  menuBtn.style.display = "none";

  if(savedUserString) {
    const user = JSON.parse(savedUserString);
    switch(user.permissions) {
      case "WAITER":
        hideAll(addToCartBtns);
        break;
      case "ADMIN":
        hideAll(addToCartBtns);
        break;
      default:
        document.body.innerHTML = accessDeniedText;
    }
  } else {
    document.body.innerHTML = accessDeniedText;
  }
}

async function loadMenu() {
  const response = await fetch(ENDPOINT)
  const data = await response.json()
  const menuItems = data._embedded.menuItems

  const starter = document.getElementById('starters-container')
  const main = document.getElementById('mains-container')
  const dessert = document.getElementById('desserts-container')
  const drink = document.getElementById('drinks-container')

  starter.innerHTML = ''
  main.innerHTML = ''
  dessert.innerHTML = ''
  drink.innerHTML = ''

  menuItems.forEach(item => {
    const checkAvailability = item.available ? "" : "unavailable"
    const imageFilename = item.name.toLowerCase().replaceAll(" ", '-')

    const addToCartButton = `
          <div class="item-hover-details">
                  <button class="add-to-cart-btn" data-id="${item.id}">
                      <i class="fas fa-shopping-basket">Add to Cart</i>
                  </button>
          </div>
    `

    const detailsButton = `
            <div class="item-hover-details">
                <button class = "details-btn" data-id= "${item.id}" data-name="${item.name}">
                  <i class="details-query"> Details </i>
                </button>
            </div>
            `
            
    const itemHTML = `
          <div class="menu-item ">
            <img src="/assets/foodImages/${imageFilename}.png" class="item-image"/ onerror="this.src='/assets/foodImages/placeholder.png'">
            <div class="item-left ${checkAvailability}">
              <h4 class="item-name">${item.name}</h4>
              <p class="item-description">${item.calories} Cal | Prep Time: ${item.prepTime}m</p>
                 <div class="item-bottom-row">
                  ${detailsButton}
                  ${item.available ? addToCartButton : ""}
                </div>
            </div>
            <div class="item-price ${checkAvailability}">
              ${item.available ? `£${item.price.toFixed(2)}` : `<span>SOLD OUT</span>`}
            </div>
          </div>
        `
    const category = item.category.toLowerCase()

    switch (category) {
      case 'starter':
        starter.innerHTML += itemHTML
        break
      case 'main':
        main.innerHTML += itemHTML
        break
      case 'dessert':
        dessert.innerHTML += itemHTML
        break
      case 'drink':
        drink.innerHTML += itemHTML
        break
    }
  })

       /** Details Button logic **/ 
  document.querySelectorAll(".details-btn").forEach(btn => {
    btn.addEventListener("click",async () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;

      const response = await fetch(`/menuItem/${id}/nutrition`);
      if (!response.ok){
        alert("Could not fetch item details");
        return;
      }
      const info = await response.text();
      
      document.getElementById("details-title").textContent = name;
      document.getElementById("details-content").textContent = info;
      document.getElementById("details-outer").classList.remove("hidden");
    })
  })
 
  //Add To Cart Button logic
  document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
  btn.addEventListener("click", () => {
      const itemId = btn.dataset.id
      addToCart(itemId)
  })
})

}

//STARTUP
async function menuInit(){
  try{
    await loadMenu();
    checkPermissions();
  } catch(err){
    console.error("Initialisation failed", err);
  }
}

// Details Button setup
function setupDetailsOuter() {
  document.getElementById("close-details").addEventListener("click", () => {
    document.getElementById("details-outer").classList.add("hidden");
  });

  document.getElementById("details-outer").addEventListener("click", () => {
    document.getElementById("details-outer").classList.add("hidden");
  });

  document.getElementById("details-box").addEventListener("click", (event) => {
    event.stopPropagation();
  });
}


// Filter button
function setupFilterPanel() {
  const filterToggleBtn = document.getElementById("filter-toggle-btn");
  const filterPanel = document.getElementById("filter-panel");
  const filterWrapper = document.querySelector(".filter-wrapper");
  const clearBtn = document.getElementById("filter-clear-btn");
  const confirmBtn = document.getElementById("filter-confirm-btn");

  filterToggleBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    filterPanel.classList.toggle("hidden");
  });

  filterPanel.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  document.addEventListener("click", (event) => {
    if (!filterWrapper.contains(event.target)) {
      filterPanel.classList.add("hidden");
    }
  });

  clearBtn.addEventListener("click", () => {
    document.querySelectorAll("#filter-panel input[type='checkbox']").forEach(box => {
      box.checked = false;
    });
  });

  confirmBtn.addEventListener("click", () => {
    filterPanel.classList.add("hidden");
  });
}
