document.addEventListener('DOMContentLoaded', () => {

});

let basketData = [];
let basketIcon;
let dropdown;

function setupBasketDropdown(){
  basketIcon = document.getElementById("basketIcon");
  dropdown = document.getElementById("dropdown");

  basketIcon.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdown.classList.toggle("show");
    positionDropdownRightScreen();
  });

  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target) && !basketIcon.contains(e.target)) {
      dropdown.classList.remove("show");
    }
  });

  dropdown.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  window.addEventListener("resize", () => {
    if (dropdown.classList.contains("show")) positionDropdownRightScreen();
  });

  window.addEventListener("scroll", () => {
    if (dropdown.classList.contains("show")) positionDropdownRightScreen();
  });
}

function loadBasket() {
  const stored = localStorage.getItem("basket");

  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        basketData = parsed.filter(item =>
          item && item.id && item.name && typeof item.price === "number" && item.quantity > 0
        );
      } else {
        basketData = [];
      }
    } catch (err) {
      console.warn("Malformed basket data in localStorage, resetting.", err);
      basketData = [];
    }
  } else {
    basketData = [];
  }
}

function goToCheckout() {
  const savedUserString = localStorage.getItem("current_user");
  if (!savedUserString || savedUserString === null) {
    const loginModal = document.getElementById("loginModal");
    loginModal.style.display = "block";
    return;
  }

  if (!basketData.length <= 0) {
    window.location.href = "checkout.html";
  } else {
    alert("There is nothing inside of your basket!");
  }
}

function saveBasket() {
  localStorage.setItem("basket", JSON.stringify(basketData));
}

function renderBasketItems() {
  const basketContainer = document.getElementById("basketItems");
  basketContainer.innerHTML = "";

  if (!basketData || basketData.length === 0) {
    basketContainer.innerHTML = `
    <div class="basket-item">
      <p>There is currently nothing in your basket...</p>
      <br><br>
      <p>Add an item to begin your order!</p>
    </div>`;
    return;
  }

  const htmlItems = basketData.map(item => `
    <div class="basket-item">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${item.price.toFixed(2)} each</span>
      <p></p>
      <div class="basket-flexbox">
        <a class="quantityBtn plus-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-prepTime="${item.prepTime}">   +   </a>
         |
        <a class="quantityBtn minus-btn" onclick="removeFromBasket(${item.id},1)">   -   </a>
         |
        <a class="optionButton" onclick="removeFromBasket(${item.id},${item.quantity})">Remove</a>
        <a class="optionButton" onclick="editItem(${item.id})">Edit</a>
      </div>
    </div>`);
  basketContainer.innerHTML = htmlItems.join("");

  document.querySelectorAll('.plus-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart({
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: parseFloat(btn.dataset.price),
        quantity: 1,
        prepTime: btn.dataset.prepTime
      });
    });
  });
}

function addToCart(item) {
  const existing = basketData.find(foundItem => foundItem.id == item.id);

  if (existing) {
    existing.quantity++;
  } else {
    basketData.push({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      prepTime: item.prepTime
    });
  }

  saveBasket();
  loadBasket();
  renderBasketItems();
  updateBasketCount();
  updateTotalPrice();
}

function removeFromBasket(itemId, quantity) {
  const item = basketData.find(foundItem => foundItem.id == itemId);
  if (!item) { return; }
  item.quantity -= quantity;

  if (item.quantity <= 0) {
    basketData = basketData.filter(items => items.id !== itemId);
  }

  saveBasket();
  loadBasket();
  renderBasketItems();
  updateBasketCount();
  updateTotalPrice();
}

function updateBasketCount() {
  let total = 0;
  basketData.forEach(item => {
    total += item.quantity;
  });

  const countVal = document.querySelector('.basket-count');
  countVal.textContent = total;
}

function updateTotalPrice() {
  let total = 0;

  basketData.forEach(item => {
    total += item.price * item.quantity;
  });

  const totalVal = document.querySelector('.total-price');
  if (totalVal) {
    totalVal.textContent = total.toFixed(2);
  }
}

function removeAllFromBasket() {
  basketData = [];
  saveBasket();
  loadBasket();
  renderBasketItems();
  updateBasketCount();
  updateTotalPrice();
}

function positionDropdownRightScreen() {
  const dropdownWidth = dropdown.offsetWidth;
  dropdown.style.top = basketIcon.getBoundingClientRect().bottom + window.scrollY + 5 + "px";
  dropdown.style.left = window.innerWidth - dropdownWidth - 15 + "px";
}

async function basketInit() {
  try {
    loadBasket();
    renderBasketItems();
    updateBasketCount();
    updateTotalPrice();
    setupBasketDropdown();
  } catch (err) {
    console.error("Initialisation failed: ", err);
  }
}

function createOrder(basketItems) {
  const order = {
    id: Date.now(),
    items: basketItems,
    timePlaced: new Date().toISOString(),
    status: "received"
  };
  localStorage.setItem("currentOrder", JSON.stringify(order));
}