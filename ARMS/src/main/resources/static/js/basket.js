document.addEventListener('DOMContentLoaded', () => {

});

let basketData = [];
let basketIcon;
let dropdown;

function setupBasketDropdown(){
basketIcon = document.getElementById("basketIcon");
dropdown = document.getElementById("dropdown");
basketItems = document.getElementById("basketItems");

 // toggle dropdown when basket icon is clicked
  basketIcon.addEventListener("click", (e) => {
    e.stopPropagation(); 
    dropdown.classList.toggle("show");
    positionDropdownRightScreen();
  });

  // close dropdown when clicking outside
  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target) && !basketIcon.contains(e.target)) {
      dropdown.classList.remove("show");
    }
  });

  // prevent clicks inside dropdown from bubbling
  dropdown.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  // resize / scroll handlers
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

            //only keep valid items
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

    console.log(basketData);

}

function goToCheckout(){
  const savedUserString = localStorage.getItem("current_user");
  const user = JSON.parse(savedUserString);
  if (!savedUserString || savedUserString === null){  
    const loginModal = document.getElementById("loginModal");
    loginModal.style.display = "block";
    return;
  }

  if (!basketData.length <= 0){
    window.location.href = "checkout.html";
  }
  else{
    alert("There is nothing inside of your basket!");
  }
}

function saveBasket(){
    localStorage.setItem("basket", JSON.stringify(basketData));
}

function renderBasketItems(){
  const basketContainer = document.getElementById("basketItems");
  basketContainer.innerHTML = "";

  if (!basketData || basketData.length === 0 ){
    basketContainer.innerHTML = `
    <div class = "basket-item">
      <p>There is currently nothing in your basket...</p>
      <br>
      <br>
      <p> Add an item to begin your order!</p>
    </div>`
    ;
    return;
  }

  const htmlItems = basketData.map((item, index) =>`
    <div class = "basket-item">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${item.price.toFixed(2)} each</span>
      <p></p> 
      <div class = "basket-flexbox" >
        <a class = "quantityBtn plus-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-prepTime="${item.prepTime}">   +   </a>   
         |
        <a class="quantityBtn minus-btn" data-index="${index}">   -   </a> 
         |
        <a class = "removeButton" data-name = "removeAll" data-index="${index}"> Remove</a>
        <a class = "editButton" data-index="${item.id}">Edit</a>
      </div>
    </div>`);
    basketContainer.innerHTML = htmlItems.join("");

    //alternative to large inline html js for + icon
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
      
      removeFromBasket(item, quantity);
    });
  });

  document.querySelectorAll('.editButton').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = parseInt(btn.dataset.index)
      
      editItem(itemId);
    });
  });

}

async function editItem(itemId){
  const edittedItem = itemId;
  document.getElementById("edit-outer").classList.remove("hidden");
  const contentHTML = document.getElementById("edit-content");
  const itemNameHTML = document.getElementById("edit-name");
  contentHTML.innerHTML = ``;
  itemNameHTML.innerHTML = ``;

  count = 0;

  try{
    const res = await fetch (`/menuItems/${itemId}/ingredients`);
    if (!res.ok) throw new Error("Failed to fetch ingredients.");
    const data = await res.json();
    const items = data._embedded.ingredients;

    for (const item of items){
      count ++;
      const editHTML = 
      `<div class="edit-flexbox" data-id="${item.id}"> 
        <span class="ingredient-name">
          ${item.name} : <span class="ingredient-quantity">${item.quantity}</span>
        </span>
        <a class="editQuantityBtn plus-btn" data-id="${item.id}" data-name="${item.name}"> + </a>   
        |
        <a class="editQuantityBtn minus-btn" data-id="${item.id}" data-name="${item.name}"> - </a> 
      </div>`;

      contentHTML.innerHTML += editHTML;
    }

    //set listeners for the + and - buttons
    document.querySelectorAll('.editQuantityBtn').forEach(btn => {
      btn.addEventListener('click', () => {
        const parent = btn.closest('.edit-flexbox');
        const qtySpan = parent.querySelector('.ingredient-quantity');
        let qty = parseInt(qtySpan.textContent);

        if (btn.classList.contains('plus-btn')) qty++;
        if (btn.classList.contains('minus-btn') && qty > 0) qty--;

        qtySpan.textContent = qty;
      });
    });

    document.querySelectorAll('.save-changes').forEach(a => {
      a.onclick = () => {
      saveChanges(edittedItem);
      };
    });
    console.log("ingredients shown!");
  } catch (err){
    console.log("Failed to retrive ingredients: " + err);
  }
}

async function saveChanges(itemId){
  try{
    const originalItem = basketData.find(item=> item.id == itemId && item.name == item.name);
    if (!originalItem){
      console.error("Item is not in basket");
      return;
    }

    const ingredientQuantities = [];
    document.querySelectorAll('.edit-flexbox').forEach(element => {
      const id = parseInt(element.dataset.id);
      
      const quantity = parseInt(element.querySelector('.ingredient-quantity').textContent);
      if (quantity > 0){
        ingredientQuantities.push(`${quantity} x ${element.querySelector('.ingredient-name').textContent.split(':')[0]}`);
      }
    });

    const editedName = `${originalItem.name} (Edited: ${ingredientQuantities.join(', ')})`;
    const editedItem ={
      id: originalItem.id,
      name: editedName,
      price: originalItem.price,
      quantity: 1,
      prepTime: originalItem.prepTime,
      ingredients: ingredientQuantities
    };

    removeFromBasket(originalItem,1);
    addToCart(editedItem);
    document.getElementById("edit-outer").classList.add("hidden");

    console.log("Edited item saved to basket!");

  } catch (err) {
    console.error("Error saving edited item:", err);
  }
}

function addToCart(item){
  const existing = basketData.find(foundItem => foundItem.id == item.id && foundItem.name == item.name);

  if (existing){
    existing.quantity++;
  } else{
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
  console.log("Added item to basket ", item);
}

function removeFromBasket(item, quantity){
    const itemToFind = basketData.find(foundItem => foundItem.id == item.id && foundItem.name == item.name);
    if (!itemToFind){
        return;
    }
    itemToFind.quantity -= quantity;

    if(itemToFind.quantity <= 0){
        basketData = basketData.filter(items => items.id !== item.id && items.name == item.name);
    }

    saveBasket();
    loadBasket();
    renderBasketItems();
    updateBasketCount();
    updateTotalPrice();
}

function updateBasketCount(){
  let total = 0;
  basketData.forEach(item =>{
    total += item.quantity;
  });

  const countVal = document.querySelector('.basket-count');
  countVal.textContent = total;
}

function updateTotalPrice(){
  let total = 0;

  basketData.forEach(item =>{
    total += item.price * item.quantity;
  });

  const totalVal = document.querySelector('.total-price');

  if (totalVal){
    totalVal.textContent = total.toFixed(2);
  }
}


function removeAllFromBasket(){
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
//startup
async function basketInit(){
  try{

    loadBasket();
    renderBasketItems();
    updateBasketCount();
    updateTotalPrice();

    setupBasketDropdown();

  } catch(err){
    console.error("Initialisation failed: ", err);
  }
}

//SERVER BASED UPDATES
function createOrder(basketItems) {
   const order = {
    id: Date.now(),
    items: basketItems,
    timePlaced: new Date().toISOString(),
    status: "received"
   };

   localStorage.setItem("currentOrder", JSON.stringify(order));
}

//OLD SERVER BASED

function addToCartServer(itemId){
  if (!currentOrderId){
    console.error("No order ID available.");
    return;
  }

  fetch(`/order/${currentOrderId}/addItem/${itemId}/1`, {
      method: "PUT"
  })
  .then(response => {
      if (response.ok) {
          console.log("Added to basket");
            updateBasketFromServer();
            updateBasketCountFromServer();
            updateTotalPrice();
      } else {
          console.error("Failed to add item");
      }
  });

}

async function fetchCurrentOrder(){
  const res = await fetch('/order/current');
  const order = await res.json();
  currentOrderId = order.id;
}


function incrementBasketCount(count){
  const countVal = document.querySelector('.basket-count');
  let value = parseInt(countVal.textContent) || 0;
  value += count;
  if (value < 0){
    value = 0;
  }
  countVal.textContent = value;
}

async function updateBasketFromServer(){
  if (!currentOrderId){
    return;
  }
  try{
    const res = await fetch (`/order/${currentOrderId}/items`);
    if (!res.ok) throw new Error("Failed to fetch basket item.");
    const items = await res.json();

    basketData = items;
    renderBasketItems();
  } catch (err){
    console.error("Error updating basket cus: ",err);
  }
}

async function updateBasketCountFromServer(){
  if (!currentOrderId){
    return;
  }
  try{
    const res = await fetch (`/order/${currentOrderId}/items`);
    if (!res.ok) throw new Error("Failed to fetch basket item.");
    const items = await res.json();

    let total = 0;
    for (const item of items){
      total += item.quantity;
    }

    const countVal = document.querySelector('.basket-count');
    countVal.textContent = total;
    
  } catch (err){
    console.error("Error updating basket cus: ",err);
    return;
  }
}

function removeFromBasketServer(itemId,quantity){
  if (!currentOrderId){
    console.error("No order ID available.");
    return;
  }

  fetch(`/order/${currentOrderId}/removeItem/${itemId}/${quantity}`, {
      method: "PUT"
  })
  .then(response => {
      if (response.ok) {
          console.log("Successfully removed from basket!");
          updateBasketCountFromServer();
          updateBasketFromServer();
          updateTotalPrice();
      } else{
        console.error("Failed to remove item!");
      }
    });
  }

function removeAllFromBasketServer(){
  if (!currentOrderId){
    console.error("No order ID available.");
    return;
  }

  fetch(`/order/${currentOrderId}/removeAll`, {
      method: "PUT"
  })
  .then(response =>{
    if (response.ok){
      console.log("Basket Successfully cleared!");
      updateBasketCountFromServer();
      updateBasketFromServer();
      updateTotalPrice();
    } else{
      console.error("Failed to clear basket!");
    }
  })
}

async function updateTotalPriceServer(){
  if (!currentOrderId){
    console.error("No order ID available.");
    return;
  }

  try{
    const res = await fetch (`/order/${currentOrderId}/getTotalPrice`);
    if (!res.ok) throw new Error("Failed to fetch total.");
    
    const total = await res.json();
    const totalVal = document.querySelector('.total-price');
    
    if (totalVal){
      totalVal.textContent = total.toFixed(2);
    }
    
  } catch (err){
    console.error("Error updating basket cus: ",err);
    return;
  }
}