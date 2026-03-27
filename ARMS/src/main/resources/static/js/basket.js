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

  //edit window close button
  document.getElementById("close-edit").addEventListener("click", () => {
    document.getElementById("edit-outer").classList.add("hidden");
  });
  document.getElementById("edit-box").addEventListener("click", (event) => {
    event.stopPropagation();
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
        <a class="quantityBtn plus-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-prepTime="${item.prepTime}">   +   </a>
         |
        <a class="quantityBtn minus-btn" data-index="${index}">   -   </a> 
         |
        <a class = "removeButton" data-name = "removeAll" data-index="${index}"> Remove</a>
        <a class = "editButton" data-index="${item.id}" data-name="${item.name}">Edit</a>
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

    //minus button logic
    document.querySelectorAll('.minus-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = basketData[btn.dataset.index];
      removeFromBasket(item, 1);
    });
  });

  document.querySelectorAll('.removeButton').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = basketData[btn.dataset.index];
      const quantity = parseInt(basketData[btn.dataset.quantity])
      
      removeFromBasket(item, item.quantity);
    });
  });

  document.querySelectorAll('.editButton').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = parseInt(btn.dataset.index)
      const itemName = btn.dataset.name;
      
      editItem(itemId, itemName);
    });
  });

}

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

  count = 0;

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

    document.querySelectorAll('.save-changes').forEach(a => {
      a.onclick = () => {
      saveChanges(edittedItem, originalName,allOriginalItems);
      };
    });
    console.log("ingredients shown!");
  } catch (err){
    console.log("Failed to retrive ingredients: " + err);
  }
}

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
      ingredients: ingredientQuantities
    };

    await removeFromBasket(originalItem,1);
    await addToCart(editedItem);

    document.getElementById("edit-outer").classList.add("hidden");

    console.log("Edited item saved to basket!");

  } catch (err) {
    console.error("Error saving edited item:", err);
  }
}

async function addToCart(item){
  const existing = basketData.find(foundItem => foundItem.id == item.id && foundItem.name == item.name);

  if (existing) {
    existing.quantity++;
  } else {
    basketData.push({
      id: item.id,
      ingredients: item.ingredients,
      name: item.name,
      price: item.price,
      quantity: 1,
      prepTime: item.prepTime
    });
  }

  saveBasket();
  await renderBasketItems();
  updateBasketCount();
  updateTotalPrice();
  console.log("Added item to basket ", item);
}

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

function updateBasketCount() {
  let total = 0;
  basketData.forEach(item => {
    total += item.quantity;
  });

  const countVal = document.querySelector('.basket-count');
  countVal.textContent = total;
}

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