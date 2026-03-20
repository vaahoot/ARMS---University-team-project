const ENDPOINT = "/menuItems"
const accessDeniedText = "<h1>Access denied</h1><p>You do not have permission to view this page.</p>";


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

function checkPermissions() {
  const savedUserString = localStorage.getItem("current_user");
  const menuBtn = document.getElementById("menuBtn");
  const addToCartBtns = document.querySelectorAll(".add-to-cart-btn");

    if(menuBtn){
    menuBtn.style.display = "none";
  }

  if(savedUserString) {
    const user = JSON.parse(savedUserString);
    switch(user.permissions) {
      case "WAITER":
        hideAll(addToCartBtns);
        break;
      case "CUSTOMER":
      case "ADMIN":
        break;
      default:
        hideAll(addToCartBtns)
        break;
  }
}

// Load menu
async function loadMenu() {
  const response = await fetch(ENDPOINT);
  const data = await response.json();
  
  allMenuItems = data._embedded.menuItems;

  allMenuItems = data._embedded.menuItems;

  allMenuItems = await Promise.all(
      allMenuItems.map(async (item) => {
        const nutritionResponse = await fetch(`/menuItem/${item.id}/nutrition`);

        let allergens = [];

        if (nutritionResponse.ok) {
          const nutritionText = await nutritionResponse.text();
          allergens = extractAllergensFromText(nutritionText);
        }

        return {
          ...item,
          allergens: allergens
        };
      })
    );
  await renderMenu(allMenuItems);
}

async function renderMenu(menuItems) {
  const starter = document.getElementById('starters-container')
  const main = document.getElementById('mains-container')
  const dessert = document.getElementById('desserts-container')
  const drink = document.getElementById('drinks-container')

        let allergens = [];

        if (nutritionResponse.ok) {
          const nutritionText = await nutritionResponse.text();
          allergens = extractAllergensFromText(nutritionText);
        }

        return {
          ...item,
          allergens: allergens
        };
      })
    );
  renderMenu(allMenuItems);
}


// rendeer menu
function renderMenu(menuItems) {
  const starter = document.getElementById('starters-container');
  const main = document.getElementById('mains-container');
  const dessert = document.getElementById('desserts-container');
  const drink = document.getElementById('drinks-container');

  starter.innerHTML = '';
  main.innerHTML = '';
  dessert.innerHTML = '';
  drink.innerHTML = '';

  menuItems.forEach(item => {
    const checkAvailability = item.available ? "" : "unavailable";
    const imageFilename = item.name.toLowerCase().replaceAll(" ", '-');

    const addToCartButton = `
      <div class="item-hover-details">
        <button class="add-to-cart-btn" data-id="${item.id}">
          <i class="fas fa-shopping-basket">Add to Cart</i>
        </button>
      </div>
    `;

    const detailsButton = `
      <div class="item-hover-details">
        <button class="details-btn" data-id="${item.id}" data-name="${item.name}">
          <i class="details-query"> Details </i>
        </button>
      </div>
    `;

    const itemHTML = `
      <div class="menu-item">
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
    `;

    const category = item.category.toLowerCase();

    switch (category) {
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

    /** Details Button logic **/ 
  document.querySelectorAll(".details-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;

      const response = await fetch(`/menuItem/${id}/nutrition`);
      if (!response.ok) {
        alert("Could not fetch item details");
        return;
      }

      const info = await response.text();

      document.getElementById("details-title").textContent = name;
      document.getElementById("details-content").textContent = info;
      document.getElementById("details-outer").classList.remove("hidden");
    });
  });

  //Add To Cart Button logic
  document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const itemId = btn.dataset.id;
      addToCart(itemId);
    });
  });

  toggleSectionVisibility('starters-container');
  toggleSectionVisibility('mains-container');
  toggleSectionVisibility('desserts-container');
  toggleSectionVisibility('drinks-container');
  toggleNoResultsMessage();
  
  checkPermissions(); 

}

// when the filter removes things, toggle visibility
function toggleSectionVisibility(containerId) {
  const container = document.getElementById(containerId);
  const section = container.closest('.category-section');

  if (container.innerHTML.trim() === '') {
    section.style.display = 'none';
  } else {
    section.style.display = 'block';
  }
}

// when theres no results
function toggleNoResultsMessage() {
  const startersVisible = document.getElementById('starters-container').innerHTML.trim() !== '';
  const mainsVisible = document.getElementById('mains-container').innerHTML.trim() !== '';
  const dessertsVisible = document.getElementById('desserts-container').innerHTML.trim() !== '';
  const drinksVisible = document.getElementById('drinks-container').innerHTML.trim() !== '';

  const noResultsMessage = document.getElementById('no-results-message');

  if (!startersVisible && !mainsVisible && !dessertsVisible && !drinksVisible) {
    noResultsMessage.classList.remove('hidden-message');
  } else {
    noResultsMessage.classList.add('hidden-message');
  }
}

// when the filter removes things, toggle visibility
function toggleSectionVisibility(containerId) {
  const container = document.getElementById(containerId);
  const section = container.closest('.category-section');

  if (container.innerHTML.trim() === '') {
    section.style.display = 'none';
  } else {
    section.style.display = 'block';
  }
}

// when theres no results
function toggleNoResultsMessage() {
  const startersVisible = document.getElementById('starters-container').innerHTML.trim() !== '';
  const mainsVisible = document.getElementById('mains-container').innerHTML.trim() !== '';
  const dessertsVisible = document.getElementById('desserts-container').innerHTML.trim() !== '';
  const drinksVisible = document.getElementById('drinks-container').innerHTML.trim() !== '';

  const noResultsMessage = document.getElementById('no-results-message');

  if (!startersVisible && !mainsVisible && !dessertsVisible && !drinksVisible) {
    noResultsMessage.classList.remove('hidden-message');
  } else {
    noResultsMessage.classList.add('hidden-message');
  }
}


//STARTUP
async function menuInit() {
  try {
    await loadMenu();
  } catch(err) {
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

    renderMenu(allMenuItems);
    filterPanel.classList.add("hidden");
  });

  confirmBtn.addEventListener("click", () => {
    const selectedCategories = Array.from(
      document.querySelectorAll(".category-filter:checked")
    ).map(box => box.value.toLowerCase());
    
    const excludedAllergens = Array.from(
      document.querySelectorAll(".allergen-filter:checked")
      ).map(box => box.value.toLowerCase());
      
      let filteredItems = allMenuItems.filter(item => {
          const categoryMatches =
            selectedCategories.length === 0 ||
            selectedCategories.includes(item.category.toLowerCase());

          const itemAllergens = item.allergens || [];

          const allergenMatches =
            excludedAllergens.length === 0 ||
            !excludedAllergens.some(allergen => itemAllergens.includes(allergen));

          return categoryMatches && allergenMatches;
        });

    renderMenu(filteredItems);
    filterPanel.classList.add("hidden");
  });
}

// Extracting allergens from nutrition
function extractAllergensFromText(nutritionText) {
  const lines = nutritionText.split("\n");
  const allergenLine = lines.find(line => line.startsWith("Allergens:"));

  if (!allergenLine) {
    return [];
  }

  return allergenLine
    .replace("Allergens:", "")
    .split(",")
    .map(allergen => allergen.trim().toLowerCase())
    .filter(allergen => allergen !== "");
}



