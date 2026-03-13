
document.addEventListener('DOMContentLoaded', () => {

  basketInit();

});

let currentOrderId = null;
let basketData = [];

function setupBasketDropdown(){
const basketIcon = document.getElementById("basketIcon");
const dropdown = document.getElementById("dropdown");

basketIcon.addEventListener("click", (e) => {
  e.stopPropagation();

  dropdown.classList.toggle("show");
  positionDropdownRightScreen();
  console.log("dropdown clicked");
});

window.addEventListener("resize", () =>{
  if (dropdown.classList.contains("show")){
    positionDropdownRightScreen();
  }
})

window.addEventListener("scroll", () =>{
  if (dropdown.classList.contains("show")){
    positionDropdownRightScreen();
  }
})
}

function addToCart(itemId){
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

//fetch currentOrderid
async function fetchCurrentOrder(){
  const res = await fetch('/order/current');
  const order = await res.json();
  currentOrderId = order.id;
}

//BASKET LOGIC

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

function removeFromBasket(itemId,quantity){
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

function removeAllFromBasket(){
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

async function updateTotalPrice(){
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

function renderBasketItems(){
  const basketContainer = document.getElementById("basketItems");
  basketContainer.innerHTML = "";

  if (!basketData.length || !basketData){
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

  const htmlItems = basketData.map(item =>`
    <div class = "basket-item">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${item.price.toFixed(2)} each</span>
      <p></p> 
      <div class = "basket-flexbox" id="basketFlex">
        <a class = "quantityBtn" onclick = addToCart(${item.id})>   +   </a>   
         |
        <a class="quantityBtn" onclick="removeFromBasket(${item.id},1)">   -   </a> 
         |
        <a class = "optionButton" onclick ="removeFromBasket(${item.id},${item.quantity})"> Remove</a>
        <a class = "optionButton" onclick ="editItem(${item.id})">Edit</a>
      </div>
    </div>`);
    basketContainer.innerHTML = htmlItems.join("");
}


function positionDropdownRightScreen() {
  const dropdownWidth = dropdown.offsetWidth;

  dropdown.style.top = basketIcon.getBoundingClientRect().bottom + window.scrollY + 5 + "px";
  dropdown.style.left = window.innerWidth - dropdownWidth - 15 + "px"; 
}
//statrup
async function basketInit(){
  try{
    await fetchCurrentOrder();
    await updateBasketFromServer();
    await updateBasketCountFromServer();
    await updateTotalPrice();

    setupBasketDropdown();

  } catch(err){
    console.error("Initialisation failed");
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
=======
document.addEventListener('DOMContentLoaded', () => {

  basketInit();

});

let currentOrderId = null;
let basketData = [];

function setupBasketDropdown(){
const basketIcon = document.getElementById("basketIcon");
const dropdown = document.getElementById("dropdown");

basketIcon.addEventListener("click", (e) => {
  e.stopPropagation();

  dropdown.classList.toggle("show");
  positionDropdownRightScreen();
  console.log("dropdown clicked");
});

window.addEventListener("resize", () =>{
  if (dropdown.classList.contains("show")){
    positionDropdownRightScreen();
  }
})

window.addEventListener("scroll", () =>{
  if (dropdown.classList.contains("show")){
    positionDropdownRightScreen();
  }
})
}

function addToCart(itemId){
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

//fetch currentOrderid
async function fetchCurrentOrder(){
  const res = await fetch('/order/current');
  const order = await res.json();
  currentOrderId = order.id;
}

//BASKET LOGIC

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

function removeFromBasket(itemId,quantity){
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

function removeAllFromBasket(){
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

async function updateTotalPrice(){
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

function renderBasketItems(){
  const basketContainer = document.getElementById("basketItems");
  basketContainer.innerHTML = "";

  if (!basketData.length || !basketData){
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

  const htmlItems = basketData.map(item =>`
    <div class = "basket-item">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${item.price.toFixed(2)} each</span>
      <p></p> 
      <div class = "basket-flexbox" id="basketFlex">
        <a class = "quantityBtn" onclick = addToCart(${item.id})>   +   </a>   
         |
        <a class="quantityBtn" onclick="removeFromBasket(${item.id},1)">   -   </a> 
         |
        <a class = "optionButton" onclick ="removeFromBasket(${item.id},${item.quantity})"> Remove</a>
        <a class = "optionButton" onclick ="editItem(${item.id})">Edit</a>
      </div>
    </div>`);
    basketContainer.innerHTML = htmlItems.join("");
}


function positionDropdownRightScreen() {
  const dropdownWidth = dropdown.offsetWidth;

  dropdown.style.top = basketIcon.getBoundingClientRect().bottom + window.scrollY + 5 + "px";
  dropdown.style.left = window.innerWidth - dropdownWidth - 15 + "px"; 
}
//statrup
async function basketInit(){
  try{
    await fetchCurrentOrder();
    await updateBasketFromServer();
    await updateBasketCountFromServer();
    await updateTotalPrice();

    setupBasketDropdown();

  } catch(err){
    console.error("Initialisation failed");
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
>>>>>>> main
=======
document.addEventListener('DOMContentLoaded', () => {

  basketInit();

});

let currentOrderId = null;
let basketData = [];

function setupBasketDropdown(){
const basketIcon = document.getElementById("basketIcon");
const dropdown = document.getElementById("dropdown");

basketIcon.addEventListener("click", (e) => {
  e.stopPropagation();

  dropdown.classList.toggle("show");
  positionDropdownRightScreen();
  console.log("dropdown clicked");
});

window.addEventListener("resize", () =>{
  if (dropdown.classList.contains("show")){
    positionDropdownRightScreen();
  }
})

window.addEventListener("scroll", () =>{
  if (dropdown.classList.contains("show")){
    positionDropdownRightScreen();
  }
})
}

function addToCart(itemId){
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

//fetch currentOrderid
async function fetchCurrentOrder(){
  const res = await fetch('/order/current');
  const order = await res.json();
  currentOrderId = order.id;
}

//BASKET LOGIC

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

function removeFromBasket(itemId,quantity){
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

function removeAllFromBasket(){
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

async function updateTotalPrice(){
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

function renderBasketItems(){
  const basketContainer = document.getElementById("basketItems");
  basketContainer.innerHTML = "";

  if (!basketData.length || !basketData){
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

  const htmlItems = basketData.map(item =>`
    <div class = "basket-item">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${item.price.toFixed(2)} each</span>
      <p></p> 
      <div class = "basket-flexbox" id="basketFlex">
        <a class = "quantityBtn" onclick = addToCart(${item.id})>   +   </a>   
         |
        <a class="quantityBtn" onclick="removeFromBasket(${item.id},1)">   -   </a> 
         |
        <a class = "optionButton" onclick ="removeFromBasket(${item.id},${item.quantity})"> Remove</a>
        <a class = "optionButton" onclick ="editItem(${item.id})">Edit</a>
      </div>
    </div>`);
    basketContainer.innerHTML = htmlItems.join("");
}


function positionDropdownRightScreen() {
  const dropdownWidth = dropdown.offsetWidth;

  dropdown.style.top = basketIcon.getBoundingClientRect().bottom + window.scrollY + 5 + "px";
  dropdown.style.left = window.innerWidth - dropdownWidth - 15 + "px"; 
}
//statrup
async function basketInit(){
  try{
    await fetchCurrentOrder();
    await updateBasketFromServer();
    await updateBasketCountFromServer();
    await updateTotalPrice();

    setupBasketDropdown();

  } catch(err){
    console.error("Initialisation failed");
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