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
}

<<<<<<< HEAD
function addToCart(itemId) {
  if (!currentOrderId) {
=======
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

  const htmlItems = basketData.map(item =>`
    <div class = "basket-item">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${item.price.toFixed(2)} each</span>
      <p></p> 
      <div class = "basket-flexbox" >
        <a class = "quantityBtn plus-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-prepTime="${item.prepTime}">   +   </a>   
         |
        <a class="quantityBtn minus-btn" onclick="removeFromBasket(${item.id},1)">   -   </a> 
         |
        <a class = "optionButton" onclick ="removeFromBasket(${item.id},${item.quantity})"> Remove</a>
        <a class = "optionButton" onclick ="editItem(${item.id})">Edit</a>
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
}


function addToCart(item){
  const existing = basketData.find(foundItem => foundItem.id == item.id);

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
}

function removeFromBasket(itemId,quantity){
    const item = basketData.find(foundItem => foundItem.id == itemId);
    if (!item){
        return;
    }
    item.quantity -= quantity;

    if(item.quantity <= 0){
        basketData = basketData.filter(items => items.id !== itemId);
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
>>>>>>> main
    console.error("No order ID available.");
    return;
  }

  fetch(`/order/${currentOrderId}/addItem/${itemId}/1`, {
    method: "PUT"
  })
  .then(async response => {
      console.log("Added to basket");
      updateBasketFromServer();
      updateBasketCountFromServer();
      updateTotalPrice();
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
<<<<<<< HEAD
}

function renderBasketItems(){
  const basketContainer = document.getElementById("basketItems");
  basketContainer.innerHTML = "";

  if (!basketData || !basketData.length){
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
        <div class="basket-flexbox" id="basketFlex">
          <a class="quantityBtn" onclick="addToCart(${item.id})">   +   </a>
           |
          <a class="quantityBtn" onclick="removeFromBasket(${item.id},1)">   -   </a>
           |
          <a class="optionButton" onclick="removeFromBasket(${item.id},${item.quantity})">Remove</a>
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
>>>>>>> main
}