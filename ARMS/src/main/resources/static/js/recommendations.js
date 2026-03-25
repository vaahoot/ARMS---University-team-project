let recommendationItems = [];
let addedRecommendationCount = 0;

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

  closeRecommendations.addEventListener("click", closeRecommendationPopup);
  noThanksButton.addEventListener("click", continueToCheckout);
  checkoutButton.addEventListener("click", continueToCheckout);

  recommendationOuter.addEventListener("click", () => {
    closeRecommendationPopup();
  });

  recommendationBox.addEventListener("click", (event) => {
    event.stopPropagation();
  });
};

window.handleCheckoutRecommendations = async function () {
  const recommendations = await getCheckoutRecommendations();

  if (recommendations.length === 0) {
    window.goDirectToCheckout();
    return;
  }

  openRecommendationPopup(recommendations);
};

function openRecommendationPopup(items) {
  recommendationItems = items;
  addedRecommendationCount = 0;
  renderRecommendationItems();
  updateRecommendationCheckoutButton();

  const recommendationOuter = document.getElementById("recommendation-outer");
  if (recommendationOuter) {
    recommendationOuter.classList.remove("hidden");
  }
}

function closeRecommendationPopup() {
  const recommendationOuter = document.getElementById("recommendation-outer");
  if (recommendationOuter) {
    recommendationOuter.classList.add("hidden");
  }
}

function continueToCheckout() {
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