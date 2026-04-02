/**
 * @fileOverview Recommendations functionality for the checkout page.
 * @module recommendations
 */

/**
 * Stores the current recommendation items shown in the checkout popup.
 *
 * @type {Array<Object>}
 */
let recommendationItems = [];

/**
 * Tracks how many recommended items have been added during the current session.
 *
 * @type {number}
 */
let addedRecommendationCount = 0;

/**
 * Snapshot of the basket before the recommendation popup was opened.
 * Used to restore the basket if the recommendation session is cancelled.
 *
 * @type {Array<Object>}
 */
let originalBasketSnapshot = [];

/**
 * Indicates whether a recommendation session is currently active.
 *
 * @type {boolean}
 */
let recommendationSessionActive = false;

/**
 * Stores the index of the recommendation item currently being customised.
 *
 * @type {?number}
 */
let pendingCustomizeIndex = null;

/**
 * Temporarily stores the recommendation item being edited so it can be
 * removed from the basket if the user closes the editor without saving.
 *
 * @type {?Object}
 */
let temporaryRecommendationItem = null;

/**
 * Sets up the recommendation popup by attaching event listeners for closing,
 * skipping recommendations, continuing to checkout, and preventing clicks
 * inside the popup from closing it.
 *
 * @returns {void}
 */
window.setupRecommendationPopup = function () {
  const recommendationOuter = document.getElementById("recommendation-outer");
  const recommendationBox = document.getElementById("recommendation-box");
  const closeRecommendations = document.getElementById("close-recommendations");
  const noThanksButton = document.getElementById("recommendation-no-thanks");
  const checkoutButton = document.getElementById("recommendation-checkout");

  if (!recommendationOuter || !recommendationBox || !closeRecommendations
    || !noThanksButton || !checkoutButton) {
    return;
  }

  closeRecommendations.addEventListener("click", cancelRecommendations);
  noThanksButton.addEventListener("click", skipRecommendationsAndCheckout);
  checkoutButton.addEventListener("click", continueToCheckout);

  recommendationOuter.addEventListener("click", () => {
    cancelRecommendations();
  });

  recommendationBox.addEventListener("click", (event) => {
    event.stopPropagation();
  });
};

/**
 * Handles the recommendation flow when the user attempts to checkout.
 * If no recommendations are needed, the user is sent straight to checkout.
 * Otherwise, the recommendation popup is opened.
 *
 * @async
 * @returns {Promise<void>}
 */
window.handleCheckoutRecommendations = async function () {
  try {
    const recommendations = await getCheckoutRecommendations();

    if (recommendations.length === 0) {
      window.goDirectToCheckout();
      return;
    }

    openRecommendationPopup(recommendations);
  } catch (error) {
    console.error("Failed to build checkout recommendations:", error);
    window.goDirectToCheckout();
  }
};

/**
 * Opens the recommendation popup and initialises recommendation session state.
 *
 * @param {Array<Object>} items - The list of recommended menu items to display.
 * @returns {void}
 */
function openRecommendationPopup(items) {
  recommendationItems = items;
  addedRecommendationCount = 0;
  originalBasketSnapshot = JSON.parse(JSON.stringify(window.getBasketData()));
  recommendationSessionActive = true;
  pendingCustomizeIndex = null;
  temporaryRecommendationItem = null;

  showRecommendationPopup();
}

/**
 * Hides the recommendation popup.
 *
 * @returns {void}
 */
function closeRecommendationPopup() {
  const recommendationOuter = document.getElementById("recommendation-outer"); 
  if (recommendationOuter) {
    recommendationOuter.classList.add("hidden");
  }
}

/**
 * Continues to checkout while keeping any added recommendation items.
 *
 * @returns {void}
 */
function continueToCheckout() {
  recommendationSessionActive = false;
  closeRecommendationPopup();
  window.goDirectToCheckout();
}

/**
 * Updates the checkout button text to show how many recommendation items
 * have been added during the current session.
 *
 * @returns {void}
 */
function updateRecommendationCheckoutButton() {
  const checkoutButton = document.getElementById("recommendation-checkout");
  if (!checkoutButton) {
    return;
  }

  checkoutButton.textContent = addedRecommendationCount > 0
    ? `(+${addedRecommendationCount}) Checkout`
    : "Checkout";
}

/**
 * Fetches editable ingredients for a menu item from the backend.
 *
 * @async
 * @param {number|string} itemId - The ID of the menu item.
 * @returns {Promise<Array<Object>>} A list of editable ingredient objects.
 * @throws {Error} Throws an error if the ingredient request fails.
 */
async function getEditableIngredients(itemId) {
  const response = await fetch(`/menuItems/${itemId}/ingredients`);

  if (!response.ok) {
    throw new Error("Failed to fetch ingredients");
  }

  const data = await response.json();
  return data._embedded.ingredients.filter(item => item.isEditable);
}

/**
 * Builds a list of recommended items based on missing basket categories.
 * The system checks whether the basket contains a drink, starter, and main,
 * then recommends one random available item from each missing category.
 *
 * @async
 * @returns {Promise<Array<Object>>} A list of recommended menu items.
 * @throws {Error} Throws an error if menu items cannot be loaded.
 */
async function getCheckoutRecommendations() {
  const response = await fetch("/menuItems");

  if (!response.ok) {
    throw new Error("Could not load menu items for recommendations.");
  }

  const data = await response.json();
  const menuItems = data?._embedded?.menuItems || [];
  const availableItems = menuItems.filter(item => item.available);

  const basketData = window.getBasketData();
  const basketCategories = new Set();

  basketData.forEach(item => {
    if (item.category) {
      basketCategories.add(item.category.toLowerCase());
    }
  });

  const missingCategories = ["drink", "starter", "main"].filter(category =>
    !basketCategories.has(category)
  );

  const recommendations = missingCategories.map(category => {
    const matchingItems = availableItems.filter(item =>
      item.category && item.category.toLowerCase() === category
    );

    if (matchingItems.length === 0) {
      return null;
    }

    const randomIndex = Math.floor(Math.random() * matchingItems.length);
    const randomItem = matchingItems[randomIndex];

    return {
      ...randomItem,
      added: false
    };
  });

  return recommendations.filter(Boolean);
}

/**
 * Renders all recommendation items into the popup and attaches event listeners
 * to the add and customise buttons for each item.
 *
 * @returns {void}
 */
function renderRecommendationItems() {
  const recommendationContent = document.getElementById("recommendation-content");

  if (!recommendationContent) {
    return;
  }
  

  recommendationContent.innerHTML = recommendationItems.map((item, index) => {
    const imageFilename = item.name.toLowerCase().replaceAll(" ", "-");
    
    return `
    <div class="recommendation-item">
    <img
      src="/assets/foodImages/${imageFilename}.png"
      alt="${item.name}"
      class="recommendation-image"
      onerror="this.src='/assets/foodImages/placeholder.png'"
    >
    
    <div class="recommendation-info">
      <h3>${item.name}</h3>
    
      <div class="recommendation-meta">
        <span class = "recommendation-tag">${item.category}</span>
        <span>£${item.price.toFixed(2)}</span>
      </div>
      
      <div class="recommendation-buttons">
        <button
          type="button"
          class="recommendation-btn ${item.added ? "added-btn" : "add-btn"}"
          data-index="${index}"
          data-action="add"
          ${item.added ? "disabled" : ""}
        >
          ${item.added ? "Added to basket" : "Add to basket"}
        </button>

        ${!item.added ? `
          <button
            type="button"
            class="recommendation-btn edit-btn"
            data-index="${index}"
            data-action="customize"
          >
            Customize
          </button>
        ` : ""}
        </div>
      </div>
    </div>
    `;
  }).join("");

  recommendationContent.querySelectorAll(".recommendation-btn").forEach(button => {
    button.addEventListener("click", async () => {
      const index = parseInt(button.dataset.index);
      const action = button.dataset.action;

      if (action === "add") {
        await addRecommendationToBasket(index);
      }

      if (action === "customize") {
        await customizeRecommendation(index);
      }
    });
  });
}

/**
 * Adds a recommended item directly to the basket with its editable ingredients.
 * Marks the item as added and updates the checkout button count.
 *
 * @async
 * @param {number} index - The index of the recommendation item in the array.
 * @returns {Promise<void>}
 */
async function addRecommendationToBasket(index) {
  const recommendation = recommendationItems[index];

  if (!recommendation || recommendation.added) {
    return;
  }

  const ingredients = await getEditableIngredients(recommendation.id);

  await window.addToCart({
    id: recommendation.id,
    name: recommendation.name,
    price: recommendation.price,
    quantity: 1,
    prepTime: recommendation.prepTime,
    ingredients: ingredients,
    category: recommendation.category
  });

  recommendation.added = true;
  addedRecommendationCount++;
  renderRecommendationItems();
  updateRecommendationCheckoutButton();
}

/**
 * Starts the customisation flow for a recommended item.
 * The item is temporarily added to the basket, the recommendation popup is
 * hidden, and the edit popup is opened. If the edit is cancelled, the item is
 * removed; if it is saved, the recommendation is marked as added.
 *
 * @async
 * @param {number} index - The index of the recommendation item in the array.
 * @returns {Promise<void>}
 */
async function customizeRecommendation(index) {
  const recommendation = recommendationItems[index];

  if (!recommendation || recommendation.added) {
    return;
  }

  const ingredients = await getEditableIngredients(recommendation.id);

  temporaryRecommendationItem = {
    id: recommendation.id,
    name: recommendation.name
  };

  pendingCustomizeIndex = index;

  await window.addToCart({
    id: recommendation.id,
    name: recommendation.name,
    price: recommendation.price,
    quantity: 1,
    prepTime: recommendation.prepTime,
    ingredients: ingredients,
    category: recommendation.category
  });

  closeRecommendationPopup();

  /**
    * Handles closing the edit popup without saving changes.
    * Removes the temporary recommendation item from the basket and reopens
    * the recommendation popup.
    *
    * @async
    * @returns {Promise<void>}
    */
  window.onRecommendationEditClosed = async function () {
    if (temporaryRecommendationItem) {
      await window.removeFromBasket(temporaryRecommendationItem, 1);
    }

    temporaryRecommendationItem = null;
    pendingCustomizeIndex = null;
    showRecommendationPopup();
  };

  /**
     * Handles saving changes in the edit popup.
     * Marks the recommendation as added, updates the count, and reopens
     * the recommendation popup.
     *
     * @async
     * @returns {Promise<void>}
     */
  window.onRecommendationEditSaved = async function () {
    if (pendingCustomizeIndex !== null && !recommendationItems[pendingCustomizeIndex].added) {
      recommendationItems[pendingCustomizeIndex].added = true;
      addedRecommendationCount++;
    }

    temporaryRecommendationItem = null;
    pendingCustomizeIndex = null;
    showRecommendationPopup();
  };

  await window.editItem(parseInt(recommendation.id), recommendation.name);
}

/**
 * Restores the basket to its original state from before the recommendation
 * popup was opened, then resets all recommendation session data.
 *
 * @async
 * @returns {Promise<void>}
 */
async function restoreRecommendationSnapshot() {
  if (!recommendationSessionActive) {
    return;
  }

  await window.restoreBasketFromSnapshot(originalBasketSnapshot);

  recommendationSessionActive = false;
  recommendationItems = [];
  addedRecommendationCount = 0;
}

/**
 * Cancels the recommendation session and restores the original basket.
 *
 * @async
 * @returns {Promise<void>}
 */
async function cancelRecommendations() {
  await restoreRecommendationSnapshot();
  closeRecommendationPopup();
}

/**
 * Skips recommendations, restores the original basket state, and continues
 * directly to checkout.
 *
 * @async
 * @returns {Promise<void>}
 */
async function skipRecommendationsAndCheckout() {
  await restoreRecommendationSnapshot();
  closeRecommendationPopup();
  window.goDirectToCheckout();
}

/**
 * Displays the recommendation popup after rendering its items and updating
 * the checkout button.
 *
 * @returns {void}
 */
function showRecommendationPopup() {
  renderRecommendationItems();
  updateRecommendationCheckoutButton();

  const recommendationOuter = document.getElementById("recommendation-outer");
  if (recommendationOuter) {
    recommendationOuter.classList.remove("hidden");
  }
}