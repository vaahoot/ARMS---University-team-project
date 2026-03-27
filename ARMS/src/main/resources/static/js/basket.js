document.addEventListener('DOMContentLoaded', () => {

});
/*
* Data contained in basket from localStorage.
 * @type {Array<Object>}
*/
let basketData = [];

/**
 * @type {Object.<string, HTMLElement>} Map of basket icon element.
 */
let basketIcon;
/**
 * @type {Object.<string, HTMLElement>} Map of dropdown element.
 **/
let dropdown;

/**
 * Sets up the basket dropdown UI, including open/close behaviour,
 * click-outside detection, and repositioning on resize/scroll.
 * Also sets up the edit window close button.
 */
function setupBasketDropdown(){
  basketIcon = document.getElementById("basketIcon");
  dropdown = document.getElementById("dropdown");
  
  // safety check
  if (!basketIcon || !dropdown) {
      return;
  }

  //Listener to open the basket dropdown
  basketIcon.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdown.classList.toggle("show");
    positionDropdownRightScreen();
  });

  //Listener to remove the basket dropdown
  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target) && !basketIcon.contains(e.target)) {
      dropdown.classList.remove("show");
    }
  });

  dropdown.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  //scale window to fit screen constantly
  window.addEventListener("resize", () => {
    if (dropdown.classList.contains("show")) positionDropdownRightScreen();
  });

  //Scrolling support for basket dropdown
  window.addEventListener("scroll", () => {
    if (dropdown.classList.contains("show")) positionDropdownRightScreen();
  });

  //edit window close button
  document.getElementById("close-edit").addEventListener("click", async() => {
    document.getElementById("edit-outer").classList.add("hidden");
    
    if (window.onRecommendationEditClosed) {
        await window.onRecommendationEditClosed();
        window.onRecommendationEditClosed = null;
        window.onRecommendationEditSaved = null;
      }
  });
  document.getElementById("edit-box").addEventListener("click", (event) => {
    event.stopPropagation();
  });
  
  if (window.setupRecommendationPopup) {
    window.setupRecommendationPopup();
  }
}

/**
 * Loads basket data from localStorage into the {@link basketData} array.
 * Filters out any malformed or invalid items.
 * Resets to an empty array if data is missing or unparseable.
 */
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

<<<<<<< HEAD
/**
 * Redirects the user to the checkout page if they are logged in
 * and have items in their basket. Shows a login modal if not logged in,
 * or an alert if the basket is empty.
 */
async function goToCheckout() {
  /*
=======
async function goToCheckout() {
  
>>>>>>> cf98af9 (#79 typosgit add . grrgit add .)
  const savedUserString = localStorage.getItem("current_user");
  if (!savedUserString || savedUserString === null) {
    const loginModal = document.getElementById("loginModal");
    loginModal.style.display = "block";
    return;
  }

  /*
  if (!basketData.length <= 0) {
    window.location.href = "checkout.html";
  } else {
    alert("There is nothing inside of your basket!");
  }
  */
<<<<<<< HEAD
  
  // 
  const savedUserString = localStorage.getItem("current_user");
    if (!savedUserString || savedUserString === null) {
      const loginModal = document.getElementById("loginModal");
      loginModal.style.display= "block";
      return;
    }
=======
>>>>>>> cf98af9 (#79 typosgit add . grrgit add .)

    if (basketData.length <= 0) { // slightly easier to read logic than above :)
      alert("There is nothing inside of your basket!");
      return;
    }

    // goes to recomendation window instead :P
    if (window.handleCheckoutRecommendations) {
      await window.handleCheckoutRecommendations();
    } else {
      window.location.href = "checkout.html";
    }
}

/**
 * Saves the current {@link basketData} array to localStorage as a JSON string.
 */
function saveBasket() {
  localStorage.setItem("basket", JSON.stringify(basketData));
}

/**
 * Renders all basket items into the basket UI container.
 * Fetches the price per item (including ingredient extras) and
 * attaches event listeners for quantity adjustment, removal, and editing.
 * @returns {Promise<void>}
 */
async function renderBasketItems() {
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

  const prices = await Promise.all(basketData.map(item => getItemTotalPrice(item)));

  const htmlItems = basketData.map((item, index) =>`
    <div class = "basket-item">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${prices[index].toFixed(2)} each</span>
      <p></p>
      <div class="basket-flexbox">
        <a class="quantityBtn plus-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-preptime="${item.prepTime}" data-category="${item.category || ''}">   +   </a>
         |
        <a class="quantityBtn minus-btn" data-index="${index}">   -   </a> 
         |
        <a class = "removeButton" data-name = "removeAll" data-index="${index}"> Remove</a>
        <a class = "editButton" data-index="${item.id}" data-name="${item.name}">Edit</a>
      </div>
    </div>`);
  basketContainer.innerHTML = htmlItems.join("");

  basketContainer.querySelectorAll('.plus-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart({
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: parseFloat(btn.dataset.price),
        quantity: 1,
        prepTime: btn.dataset.preptime,
        category: btn.dataset.category // for popup
        });
    });
  });

    //minus button logic
    document.querySelectorAll('.minus-btn').forEach(btn => {
      btn.addEventListener('click', () => {
      const item = basketData[btn.dataset.index];
      removeFromBasket(item, 1);
    });
  });

  basketContainer.querySelectorAll('.removeButton').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = basketData[btn.dataset.index];
      removeFromBasket(item, item.quantity);
    });
  });

  basketContainer.querySelectorAll('.editButton').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = parseInt(btn.dataset.index)
      const itemName = btn.dataset.name;
      editItem(itemId, itemName);
    });
  });
}

/**
 * Opens the ingredient edit popup for a given basket item.
 * Fetches editable ingredients from the server and renders quantity controls.
 * Tracks extra cost relative to saved state and updates the save button label.
 * @param {number} itemId - The ID of the menu item to edit.
 * @param {string} itemName - The current name of the basket item (may include edit suffix).
 * @returns {Promise<void>}
 */
async function editItem(itemId, itemName){
  const edittedItem = itemId;
  document.getElementById("edit-outer").classList.remove("hidden");
  const contentHTML = document.getElementById("edit-content");
  const itemNameHTML = document.getElementById("edit-name");
  contentHTML.innerHTML = ``;
  itemNameHTML.innerHTML = ``;
  const originalName = itemName;
  document.querySelector('.save-changes').innerHTML = `Save Changes +£0.00`;

  //find current basketitems to see if ingredients are already saved
  const currentBasketItem = basketData.find(currentItem => currentItem.id == itemId && currentItem.name == itemName);
  const savedIngredients = currentBasketItem?.ingredients || [];

  let count = 0;

  try{
    const res = await fetch (`/menuItems/${itemId}/ingredients`);
    if (!res.ok) throw new Error("Failed to fetch ingredients.");
    const data = await res.json();
    const allOriginalItems = data._embedded.ingredients;
    const items = allOriginalItems.filter(item => item.isEditable === true);

    for (const item of items){
      count ++;

      //fetch the current ingredient count to use as a placeholder for the popup
      const savedIngredient = savedIngredients.find(saved => saved.id === item.id);
      const startingQuantity = savedIngredient ? savedIngredient.quantity : item.quantity;

      const editHTML = 
      `<div class="edit-flexbox" data-id="${item.id}" data-default-quantity="${item.quantity}" data-price-per-unit="${item.pricePerUnit}">
        <span class="ingredient-name">
          ${item.name} : <span class="ingredient-quantity">${startingQuantity}</span>
        </span>
        <a class="editQuantityBtn plus-btn" data-id="${item.id}" data-name="${item.name}"> + </a>   
        |
        <a class="editQuantityBtn minus-btn" data-id="${item.id}" data-name="${item.name}"> - </a> 
        <a class="pricePerUnit"> (Price per: £${item.pricePerUnit.toFixed(2)})</a>
      </div>`;

      contentHTML.innerHTML += editHTML;
    }

    //set listeners for the + and - buttons
    // calculate initial extra cost from saved ingredients
    let initialExtraCost = 0;
    document.querySelectorAll('.edit-flexbox').forEach(element => {
      const currentQty = parseInt(element.querySelector('.ingredient-quantity').textContent);
      const defaultQty = parseInt(element.dataset.defaultQuantity);
      const pricePerUnit = parseFloat(element.dataset.pricePerUnit);
      if (currentQty > defaultQty) {
        initialExtraCost += (currentQty - defaultQty) * pricePerUnit;
      }
    });

    document.querySelectorAll('.editQuantityBtn').forEach(btn => {
      const saveButton = document.querySelector('.save-changes');

      btn.addEventListener('click', () => {
        const parent = btn.closest('.edit-flexbox');
        const qtySpan = parent.querySelector('.ingredient-quantity');
        let qty = parseInt(qtySpan.textContent);

        if (btn.classList.contains('plus-btn')) qty++;
        if (btn.classList.contains('minus-btn') && qty > 0) qty--;

        qtySpan.textContent = qty;

        // recalculate current extra cost from scratch
        let newExtraCost = 0;
        document.querySelectorAll('.edit-flexbox').forEach(element => {
          const currentQty = parseInt(element.querySelector('.ingredient-quantity').textContent);
          const defaultQty = parseInt(element.dataset.defaultQuantity);
          const pricePerUnit = parseFloat(element.dataset.pricePerUnit);
          if (currentQty > defaultQty) {
            newExtraCost += (currentQty - defaultQty) * pricePerUnit;
          }
        });

        // delta relative to what was already saved, capped at -initialExtraCost
        const delta = Math.max(-initialExtraCost, newExtraCost - initialExtraCost);

        if (delta >= 0) {
          saveButton.innerHTML = `Save Changes <span class='edit-price'>+£${delta.toFixed(2)}</span>`;
        } else {
          saveButton.innerHTML = `Save Changes <span class='edit-price'>-£${Math.abs(delta).toFixed(2)}</span>`;
        }
      });
    });

    document.querySelectorAll('.save-changes').forEach(button => {
      button.onclick = () => {
      saveChanges(edittedItem, originalName,allOriginalItems);
      };
    });
    console.log("ingredients shown!");
  } catch (err){
    console.log("Failed to retrive ingredients: " + err);
  }
}

/**
 * Saves the edited ingredient quantities for a basket item.
 * Compares current quantities against defaults to determine if changes were made.
 * Updates the item name with an edit suffix if changes exist, then replaces
 * the item in the basket with the updated version.
 * @param {number} itemId - The ID of the menu item being edited.
 * @param {string} itemName - The current basket item name.
 * @param {Array<Object>} allOriginalItems - Full list of ingredients from the server.
 * @returns {Promise<void>}
 */
async function saveChanges(itemId, itemName,allOriginalItems){
  try{
    const originalItem = basketData.find(item=> item.id == itemId && item.name == itemName);
    if (!originalItem){
      console.error("Item is not in basket");
      return;
    }

    const ingredientQuantities = [];
    document.querySelectorAll('.edit-flexbox').forEach(element => {
      const id = parseInt(element.dataset.id);
      const quantity = parseInt(element.querySelector(`.ingredient-quantity`).textContent);
      const name = element.querySelector(`.ingredient-name`).textContent.split(':')[0].trim();
      
      if (quantity >= 0){
        ingredientQuantities.push({id, name, quantity});
      }
    });

    const originalFormatted = allOriginalItems
    .filter(item => item.isEditable)
    .map(item => ({id: item.id, name: item.name, quantity: item.quantity}));

    const noChanges = ingredientQuantities.every((ingredient, i) =>
    ingredient.id === originalFormatted[i]?.id && ingredient.quantity === originalFormatted[i]?.quantity
    );

    let editedName = "None";
    if (noChanges){
      console.log("No changes detetced.");
      editedName = originalItem.name.split(" (Edited:")[0];
    } else{
      const baseName = originalItem.name.split (" (Edited:")[0];
      const newData = ingredientQuantities.map(item => `${item.quantity} ${item.name}`).join(', ');
      editedName = `${baseName} (Edited: ${newData})`;
    }
    const editedItem ={
      id: originalItem.id,
      name: editedName,
      price: originalItem.price,
      quantity: 1,
      prepTime: originalItem.prepTime,
      ingredients: ingredientQuantities,
      category: originalItem.category
    };

    await removeFromBasket(originalItem,1);
    await addToCart(editedItem);

    document.getElementById("edit-outer").classList.add("hidden");
    
    if (window.onRecommendationEditSaved) {
      await window.onRecommendationEditSaved({
        id: editedItem.id,
        name: editedItem.name
      });
      window.onRecommendationEditSaved = null;
      window.onRecommendationEditClosed = null;
    }

    console.log("Edited item saved to basket!");

  } catch (err) {
    console.error("Error saving edited item:", err);
  }
}

/**
 * Adds an item to the basket. If an identical item (same id and name) already
 * exists, increments its quantity. Otherwise pushes a new entry.
 * Saves, re-renders, and updates the count and total price.
 * @param {Object} item - The item to add.
 * @param {string|number} item.id - Menu item ID.
 * @param {string} item.name - Item name (may include edit suffix).
 * @param {number} item.price - Base price of the item.
 * @param {number} item.quantity - Quantity to add.
 * @param {number} item.prepTime - Preparation time in seconds.
 * @param {Array<Object>} [item.ingredients] - Saved ingredient quantities.
 * @returns {Promise<void>}
 */
async function addToCart(item){
  const existing = basketData.find(foundItem => foundItem.id == item.id && foundItem.name == item.name);

  if (existing) {
    existing.quantity++;
    // when an item already exists, preserve category
    if (!existing.category && item.category) {
        existing.category = item.category;
      }
  } else {
    basketData.push({
      id: item.id,
      ingredients: item.ingredients,
      name: item.name,
      price: item.price,
      quantity: 1,
      prepTime: item.prepTime,
      category: item.category
    });
  }

  saveBasket();
  await renderBasketItems();
  updateBasketCount();
  updateTotalPrice();
  console.log("Added item to basket ", item);
}

/**
 * Removes a given quantity of an item from the basket.
 * If the resulting quantity is zero or below, the item is removed entirely.
 * Saves, re-renders, and updates the count and total price.
 * @param {Object} item - The item to remove.
 * @param {number} quantity - How many to remove.
 * @returns {Promise<void>}
 */
async function removeFromBasket(item, quantity){
    const itemToFind = basketData.find(foundItem => foundItem.id == item.id && foundItem.name == item.name);
    if (!itemToFind){
        return;
    }
    itemToFind.quantity -= quantity;

    if(itemToFind.quantity <= 0){
        basketData = basketData.filter(items => !(items.id == itemToFind.id && items.name == itemToFind.name));
    }

    saveBasket();
    await renderBasketItems();
    updateBasketCount();
    updateTotalPrice();
}

/**
 * Updates the basket item count displayed in the UI
 * by summing the quantity of all items in {@link basketData}.
 */
function updateBasketCount() {
  let total = 0;
  basketData.forEach(item => {
    total += item.quantity;
  });

  const countVal = document.querySelector('.basket-count');
  countVal.textContent = total;
}

/**
 * Calculates and displays the total basket price including ingredient extras.
 * For each item, fetches default ingredient data from the server to determine
 * the surcharge for any quantities above the default.
 * @returns {Promise<void>}
 */
async function updateTotalPrice() {
  let total = 0;

  for (let item of basketData) {
    let extraCost = 0;

    total += item.price * item.quantity;

    if (item.ingredients && item.ingredients.length > 0) {
      const ingredientResponse = await fetch(`/menuItems/${item.id}/ingredients`);
      const ingredientData = await ingredientResponse.json();
      const defaultIngredients = ingredientData._embedded.ingredients;

      for (let ingredient of item.ingredients) {
        const foundIngredient = defaultIngredients.find(d => d.id === ingredient.id);
        if (foundIngredient && ingredient.quantity > foundIngredient.quantity) {
          const extra = ingredient.quantity - foundIngredient.quantity;
          extraCost += extra * foundIngredient.pricePerUnit;
        }
      }

      total += extraCost * item.quantity;
    }
  }

  const totalVal = document.querySelector('.total-price');
  if (totalVal) {
    totalVal.textContent = total.toFixed(2);
  }
}

/**
 * Calculates the total price for a single basket item,
 * including any additional charges for ingredient quantities above the default.
 * @param {Object} item - The basket item to price.
 * @returns {Promise<number>} The total price per unit including extras.
 */
async function getItemTotalPrice(item) {
  if (!item.ingredients || item.ingredients.length === 0) return item.price;

  const ingredientResponse = await fetch(`/menuItems/${item.id}/ingredients`);
  const ingredientData = await ingredientResponse.json();
  const defaultIngredients = ingredientData._embedded.ingredients;

  let extraCost = 0;
  for (let ingredient of item.ingredients) {
    const foundIngredient = defaultIngredients.find(defaultIng => defaultIng.id === ingredient.id);
    if (foundIngredient && ingredient.quantity > foundIngredient.quantity) {
      const extra = ingredient.quantity - foundIngredient.quantity;
      extraCost += extra * foundIngredient.pricePerUnit;
    }
  }

  return item.price + extraCost;
}

/**
 * Clears all items from the basket, resets state, and re-renders the UI.
 */
function removeAllFromBasket() {
  basketData = [];
  saveBasket();
  loadBasket();
  renderBasketItems();
  updateBasketCount();
  updateTotalPrice();
}

/**
 * Positions the basket dropdown flush to the right edge of the screen,
 * directly below the basket icon.
 */
function positionDropdownRightScreen() {
  const dropdownWidth = dropdown.offsetWidth;
  dropdown.style.top = basketIcon.getBoundingClientRect().bottom + window.scrollY + 5 + "px";
  dropdown.style.left = window.innerWidth - dropdownWidth - 15 + "px";
}

/**
 * Initialises the basket on page load.
 * Loads data from localStorage, renders items, updates count and price,
 * and sets up the dropdown UI.
 * @returns {Promise<void>}
 */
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

/**
 * Creates a local order object from the current basket items and saves it
 * to localStorage under the key "currentOrder".
 * @param {Array<Object>} basketItems - The items to include in the order.
 */
function createOrder(basketItems) {
  const order = {
    id: Date.now(),
    items: basketItems,
    timePlaced: new Date().toISOString(),
    status: "received"
  };
  localStorage.setItem("currentOrder", JSON.stringify(order));
}

// for recommendations.js to allow it to use some functions in here
window.getBasketData = () => basketData;
window.addToCart = addToCart;
window.editItem = editItem;
window.removeFromBasket = removeFromBasket;
window.goDirectToCheckout = () => {
  window.location.href = "checkout.html";
};
// restores how he basket was before the popup
window.restoreBasketFromSnapshot = async (snapshot) => {
  basketData = JSON.parse(JSON.stringify(snapshot));
  saveBasket();
  await renderBasketItems();
  updateBasketCount();
  updateTotalPrice();
};

// hooks
window.onRecommendationEditClosed = null;
window.onRecommendationEditSaved = null;