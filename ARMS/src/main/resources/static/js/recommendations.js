let recommendationItems = [];
let addedRecommendationCount = 0;
let originalBasketSnapshot = [];
let recommendationSessionActive = false;
let pendingCustomizeIndex = null;
let temporaryRecommendationItem = null;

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

function openRecommendationPopup(items) {
  recommendationItems = items;
  addedRecommendationCount = 0;
  originalBasketSnapshot = JSON.parse(JSON.stringify(window.getBasketData()));
  recommendationSessionActive = true;
  pendingCustomizeIndex = null;
  temporaryRecommendationItem = null;

  showRecommendationPopup();
}

function closeRecommendationPopup() {
  const recommendationOuter = document.getElementById("recommendation-outer"); 
  if (recommendationOuter) {
    recommendationOuter.classList.add("hidden");
  }
}

function continueToCheckout() {
  recommendationSessionActive = false;
  closeRecommendationPopup();
  window.goDirectToCheckout();
}

function updateRecommendationCheckoutButton() {
  const checkoutButton = document.getElementById("recommendation-checkout");
  if (!checkoutButton) {
    return;
  }

  checkoutButton.textContent = addedRecommendationCount > 0
    ? `(+${addedRecommendationCount}) Checkout`
    : "Checkout";
}

async function getEditableIngredients(itemId) {
  const response = await fetch(`/menuItems/${itemId}/ingredients`);

  if (!response.ok) {
    throw new Error("Failed to fetch ingredients");
  }

  const data = await response.json();
  return data._embedded.ingredients.filter(item => item.isEditable);
}

// working out what to recommend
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

  window.onRecommendationEditClosed = async function () {
    if (temporaryRecommendationItem) {
      await window.removeFromBasket(temporaryRecommendationItem, 1);
    }

    temporaryRecommendationItem = null;
    pendingCustomizeIndex = null;
    showRecommendationPopup();
  };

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

async function restoreRecommendationSnapshot() {
  if (!recommendationSessionActive) {
    return;
  }

  await window.restoreBasketFromSnapshot(originalBasketSnapshot);

  recommendationSessionActive = false;
  recommendationItems = [];
  addedRecommendationCount = 0;
}

async function cancelRecommendations() {
  await restoreRecommendationSnapshot();
  closeRecommendationPopup();
}

async function skipRecommendationsAndCheckout() {
  await restoreRecommendationSnapshot();
  closeRecommendationPopup();
  window.goDirectToCheckout();
}

function showRecommendationPopup() {
  renderRecommendationItems();
  updateRecommendationCheckoutButton();

  const recommendationOuter = document.getElementById("recommendation-outer");
  if (recommendationOuter) {
    recommendationOuter.classList.remove("hidden");
  }
}