/**
 * @fileOverview Menu functionality for the menu page.
 * @module menu
 */

/** @constant {string} ENDPOINT Endpoint to fetch all menuItems from the database.*/
const ENDPOINT = "/menuItems"
const accessDeniedText = "<h1>Access denied</h1><p>You do not have permission to view this page.</p>";
let allMenuItems = [];

/**
 * Event Listener to set up the menu, details, and filter when the DOM is ready.
 * @function eventListener
 * @type {HTMLElement}
 * @listens DOMContentLoaded
 */
document.addEventListener('DOMContentLoaded', () => {
  setupDetailsOuter();
  setupFilterPanel();
  menuInit();
});

/**
 * Hides all elements in the provided list by setting their `display` style to "none".
 * @param {NodeList|HTMLElement[]} elements A list of DOM elements to hide.
 * @returns {void}
 */
function hideAll(elements) {
  elements.forEach(function(element){
    element.style.display = 'none';
  });
}

/**
 * Checks the current user's role and adjusts UI visibility accordingly.
 * Always hides the menu management button (`menuBtn`) if present.
 * Hides all "Add to Cart" buttons for WAITER and ADMIN roles.
 * Reads the user from localStorage; if no user is found, no restrictions are applied.
 * @returns {Promise<void>}
 */
async function checkPermissions() {
  const savedUserString = localStorage.getItem("current_user");
  const menuBtn = document.getElementById("menuBtn");
  const addToCartBtns = document.querySelectorAll(".add-to-cart-btn");

  if (menuBtn) {
    menuBtn.style.display = "none";
  }

  if (savedUserString) {
    const user = JSON.parse(savedUserString);
    switch (user.permissions) {
      case "WAITER":
      case "ADMIN":
        hideAll(addToCartBtns);
        break;
      default:
        break;
    }
  }
}

/**
 * Fetches the ingredients for a menu item and returns only those marked as editable.
 * @param {string|number} itemId The ID of the menu item to fetch ingredients for.
 * @returns {Promise<Object[]>} Array of editable ingredient objects.
 * @throws {Error} If the fetch request fails.
 */
async function getFormattedIngredients(itemId) {
const res = await fetch(`/menuItems/${itemId}/ingredients`);
  if (!res.ok) throw new Error("Failed to fetch ingredients");

  const data = await res.json();

  return data._embedded.ingredients.filter(item => item.isEditable);
}

/**
 * Fetches all menu items from the server and enriches each with allergen data
 * parsed from its nutrition info endpoint.
 * Populates `allMenuItems` with the enriched list, then calls {@link renderMenu}.
 * @returns {Promise<void>}
 */
async function loadMenu() {
  const response = await fetch(ENDPOINT)
  const data = await response.json()
  const menuItems = data._embedded.menuItems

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

/**
 * Renders a list of menu items into their respective category containers.
 * For each item, builds an HTML card with an image, name, calorie/prep info,
 * a details button, and (if available) an "Add to Cart" button.
 * Attaches click listeners to all details and add-to-cart buttons after rendering.
 * Calls {@link toggleSectionVisibility} and {@link toggleNoResultsMessage} after render.
 * Also calls {@link checkPermissions} to apply role-based UI restrictions.
 * @param {Object[]} menuItems The array of menu item objects to render.
 * @returns {Promise<void>}
 */
async function renderMenu(menuItems) {
  const starter = document.getElementById('starters-container')
  const main    = document.getElementById('mains-container')
  const dessert = document.getElementById('desserts-container')
  const drink   = document.getElementById('drinks-container')

  starter.innerHTML = ''
  main.innerHTML    = ''
  dessert.innerHTML = ''
  drink.innerHTML   = ''

  menuItems.forEach(item => {
    const checkAvailability = item.available ? "" : "unavailable"
    const imageFilename = item.name.toLowerCase().replaceAll(" ", '-')

    const addToCartButton = `
      <div class="item-hover-details">
        <button class="add-to-cart-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-preptime="${item.prepTime}" data-category="${item.category}">
          <i class="fas fa-shopping-basket">Add to Cart</i>
        </button>
      </div>
    `

    const detailsButton = `
      <div class="item-hover-details">
        <button class="details-btn" data-id="${item.id}" data-name="${item.name}">
          <i class="details-query"> Details </i>
        </button>
      </div>
    `

    const itemHTML = `
      <div class="menu-item">
        <img src="/assets/foodImages/${imageFilename}.png" class="item-image" onerror="this.src='/assets/foodImages/placeholder.png'">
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

    switch (item.category.toLowerCase()) {
      case 'starter': starter.innerHTML += itemHTML; break;
      case 'main':    main.innerHTML    += itemHTML; break;
      case 'dessert': dessert.innerHTML += itemHTML; break;
      case 'drink':   drink.innerHTML   += itemHTML; break;
    }
  })

  document.querySelectorAll(".details-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id   = btn.dataset.id;
      const name = btn.dataset.name;

      const response = await fetch(`/menuItem/${id}/nutrition`);
      if (!response.ok) {
        alert("Could not fetch item details");
        return;
      }
      const info = await response.text();

      const ingredientResponse = await fetch(`menuItems/${id}/ingredients`)
      let ingredientText = "";
      if (ingredientResponse.ok){
        const ingredientData = await ingredientResponse.json();
        const ingredients = ingredientData._embedded.ingredients;
        if (ingredients.length === 0){
          ingredientText = "\n\nIngredients:\nNone";
        } else{
          ingredientText = "\n\nIngredients:\n" + ingredients.map(ingredient => `${ingredient.name}: ${ingredient.quantity}`).join("\n");
          }
        }
      
      document.getElementById("details-title").textContent = name;
      document.getElementById("details-content").textContent = info + ingredientText;
      document.getElementById("details-outer").classList.remove("hidden");
    })
  })

  document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      try{
        const ingredients = await getFormattedIngredients(btn.dataset.id);

        addToCart({
          id: btn.dataset.id,
          name: btn.dataset.name,
          price: parseFloat(btn.dataset.price),
          quantity: 1,
          prepTime: btn.dataset.preptime,
          ingredients: ingredients,
          category: btn.dataset.category
        });
        
      }catch (error){
        console.error("Failed to add item with ingredients: ");//, error);
      }
    })
  })

  toggleSectionVisibility('starters-container');
  toggleSectionVisibility('mains-container');
  toggleSectionVisibility('desserts-container');
  toggleSectionVisibility('drinks-container');
  toggleNoResultsMessage();

  checkPermissions();
}

/**
 * Shows or hides a category section based on whether its container has any content.
 * If the container is empty, the closest `.category-section` ancestor is hidden.
 * @param {string} containerId The ID of the category container element to check.
 * @returns {void}
 */
function toggleSectionVisibility(containerId) {
  const container = document.getElementById(containerId);
  const section = container.closest('.category-section');
  if (container.innerHTML.trim() === '') {
    section.style.display = 'none';
  } else {
    section.style.display = 'block';
  }
}

/**
 * Shows a "no results" message if all four category containers are empty,
 * and hides it otherwise. Used to give feedback when filters produce no matches.
 * @returns {void}
 */
function toggleNoResultsMessage() {
  const startersVisible  = document.getElementById('starters-container').innerHTML.trim() !== '';
  const mainsVisible     = document.getElementById('mains-container').innerHTML.trim() !== '';
  const dessertsVisible  = document.getElementById('desserts-container').innerHTML.trim() !== '';
  const drinksVisible    = document.getElementById('drinks-container').innerHTML.trim() !== '';
  const noResultsMessage = document.getElementById('no-results-message');

  if (!startersVisible && !mainsVisible && !dessertsVisible && !drinksVisible) {
    noResultsMessage.classList.remove('hidden-message');
  } else {
    noResultsMessage.classList.add('hidden-message');
  }
}

/**
 * Entry point for menu initialisation. Loads the menu and applies permission checks.
 * Logs an error to the console if initialisation fails.
 * @returns {Promise<void>}
 */
async function menuInit() {
  try {
    await loadMenu();
    checkPermissions();
  } catch(err) {
    console.error("Initialisation failed");//, err);
  }
}

/**
 * Attaches event listeners to the item details modal.
 * Clicking the close button or the outer overlay hides the modal.
 * Clicking inside the details box stops propagation to prevent accidental dismissal.
 * @returns {void}
 */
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

/**
 * Initialises the filter panel toggle, clear, and confirm behaviours.
 * - Toggle button: opens/closes the filter panel.
 * - Clicking outside the filter wrapper closes the panel.
 * - Clear button: unchecks all filters and re-renders the full menu.
 * - Confirm button: filters `allMenuItems` by selected categories and excluded allergens,
 *   then calls {@link renderMenu} with the filtered results.
 * @returns {void}
 */
function setupFilterPanel() {
  const filterToggleBtn = document.getElementById("filter-toggle-btn");
  const filterPanel     = document.getElementById("filter-panel");
  const filterWrapper   = document.querySelector(".filter-wrapper");
  const clearBtn        = document.getElementById("filter-clear-btn");
  const confirmBtn      = document.getElementById("filter-confirm-btn");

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

/**
 * Parses allergen information from a plain-text nutrition string.
 * Looks for a line beginning with "Allergens:" and splits its value by comma.
 * @param {string} nutritionText The raw nutrition text returned by the nutrition endpoint.
 * @returns {string[]} An array of lowercase allergen strings, or an empty array if none found.
 */
function extractAllergensFromText(nutritionText) {
  const lines = nutritionText.split("\n");
  const allergenLine = lines.find(line => line.startsWith("Allergens:"));
  if (!allergenLine) return [];
  return allergenLine
    .replace("Allergens:", "")
    .split(",")
    .map(allergen => allergen.trim().toLowerCase())
    .filter(allergen => allergen !== "");
}