const ENDPOINT = "/menuItems"
let currentOrderId = null;
let basketData = [];

document.addEventListener('DOMContentLoaded', () => {

  init();

  const wrapper = document.querySelector('.wrapper');
  const loginButton = document.querySelector('.loginbutton');
  const closeButton = document.querySelector('.login-close');
  const registerLink = document.querySelector('.register-link');
  const loginLink = document.querySelector('.login-link');
  const registrationForm = document.querySelector('.registration-form');
  const regCloseButton = document.querySelector('.reg-close');

  if (loginButton && wrapper) {
    loginButton.addEventListener('click', () => {
      wrapper.classList.add('active');
      document.querySelectorAll('.menu-item').forEach(item => item.style.pointerEvents = 'none');
    });
  }

  if (closeButton && wrapper) {
    closeButton.addEventListener('click', () => {
      wrapper.classList.remove('active');
      if (!wrapper.classList.contains('active-registration') && !wrapper.classList.contains('active')) {
        document.querySelectorAll('.menu-item').forEach(item => item.style.pointerEvents = 'auto');}
    });
  }

  if (registerLink && registrationForm){
    registerLink.addEventListener('click', () => {
    registrationForm.classList.add('active-registration');
    document.querySelectorAll('.menu-item').forEach(item => item.style.pointerEvents = 'none');
    });
  }

  if (registrationForm && loginLink){
    loginLink.addEventListener('click', () => {
    registrationForm.classList.remove('active-registration');
    if (!wrapper.classList.contains('active-registration') && !wrapper.classList.contains('active')) {
      document.querySelectorAll('.menu-item').forEach(item => item.style.pointerEvents = 'auto');}
  });
  }

  if (regCloseButton && registrationForm) {
    regCloseButton.addEventListener('click', () => {
    registrationForm.classList.remove('active-registration');
    if (!wrapper.classList.contains('active-registration') && !wrapper.classList.contains('active')) {
        document.querySelectorAll('.menu-item').forEach(item => item.style.pointerEvents = 'auto');}
  });
}

});

const form = document.querySelector('.registration-form');
const formOffset = form.offsetTop;

window.addEventListener('scroll',() =>{
    if (!form.classList.contains('active-registration')) return;

    const scrollTrigger = 30;
    if (window.scrollY > scrollTrigger){
      form.style.position = 'fixed';
      form.style.top = '-30px';

    }
      else{
        form.style.position = 'absolute';
        form.style.top = '10%';
  
    }
});

async function loadMenu() {
  const response = await fetch(ENDPOINT)
  const data = await response.json()
  const menuItems = data._embedded.menuItems

  const starter = document.getElementById('starters-container')
  const main = document.getElementById('mains-container')
  const dessert = document.getElementById('desserts-container')
  const drink = document.getElementById('drinks-container')

  starter.innerHTML = ''
  main.innerHTML = ''
  dessert.innerHTML = ''
  drink.innerHTML = ''

  menuItems.forEach(item => {
    const checkAvailability = item.available ? "" : "unavailable"
    const imageFilename = item.name.toLowerCase().replaceAll(" ", '-')

    const addToCartButton = `
          <div class="item-hover-details">
                  <button class="add-to-cart-btn" data-id="${item.id}">
                      <i class="fas fa-shopping-basket">Add to Cart</i>
                  </button>
          </div>
    `

    const detailsButton = `
            <div class="item-hover-details">
                <button class = "details-btn" data-id= "${item.id}">
                  <i class="details-query"> Details </i>
                </button>
            </div>
            `
            
    const itemHTML = `
          <div class="menu-item ">
            <img src="/assets/foodImages/${imageFilename}.png" class="item-image"/ onerror="this.src='/assets/foodImages/placeholder.png'">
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
    const category = item.category.toLowerCase()

    switch (category) {
      case 'starter':
        starter.innerHTML += itemHTML
        break
      case 'main':
        main.innerHTML += itemHTML
        break
      case 'dessert':
        dessert.innerHTML += itemHTML
        break
      case 'drink':
        drink.innerHTML += itemHTML
        break
    }
  })

       /** Details Button logic **/ 
  document.querySelectorAll(".details-btn").forEach(btn => {
    btn.addEventListener("click",async () => {
      const id = btn.dataset.id;

      const response = await fetch(`/menuItem/${id}/nutrition`);
      if (!response.ok){
        alert("Could not fetch item details");
        return;
      }
      const info = await response.text();
      alert(info);
    })
  })

  //Add To Cart Button logic
  document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
  btn.addEventListener("click", () => {
      const itemId = btn.dataset.id
      addToCart(itemId)
  })
})

}

function addToCart(itemId){
  if (!currentOrderId){
    console.error("No order ID available.");
    return;
  }

  const item = document.querySelector(`.add-to-cart-btn[data-id="${itemId}"]`).closest('.menu-item');
  const itemName = item.querySelector('.item-name').textContent;
  const itemPriceText = item.querySelector('.item-price').textContent;
  const itemPrice = parseFloat(itemPriceText.replace('£','')) || 0;


  fetch(`/order/${currentOrderId}/addItem/${itemId}/1`, {
      method: "PUT"
  })
  .then(response => {
      if (response.ok) {
          console.log("Added to basket");
            const existingItem = basketData.find(i => i.id == itemId);
            if (existingItem){
              existingItem.quantity += 1;
            } else{
            basketData.push({id: itemId, name: itemName, price: itemPrice});
            }
            updateBasketFromServer();
            renderBasketItems();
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
  total = 0;
  try{
    const res = await fetch (`/order/${currentOrderId}/items`);
    if (!res.ok) throw new Error("Failed to fetch basket item.");
    const items = await res.json();

    for (const item of items){
      total += item.quantity;
    }

    const countVal = document.querySelector('.basket-count');
    let value = parseInt(countVal.textContent) || 0;
    value += total;
    if (value < 0){
      value = 0;
    }
    countVal.textContent = value;
    
  } catch (err){
    console.error("Error updating basket cus: ",err);
    return;
  }
}

function removeFromBasket(itemId){
  if (!currentOrderId){
    console.error("No order ID available.");
    return;
  }

  fetch(`/order/${currentOrderId}/removeItem/${itemId}/1`, {
      method: "PUT"
  })
  .then(response => {
      if (response.ok) {
          console.log("Successfully removed from basket!");
          updateBasketCountFromServer();
          updateBasketFromServer();
          renderBasketItems();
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
      renderBasketItems();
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

  total = 0.00;
  try{
    const res = await fetch (`/order/${currentOrderId}/getTotalPrice`);
    if (!res.ok) throw new Error("Failed to fetch total.");
    const items = await res.json();

    const totalVal = document.querySelector('.total-price');
    let value = parseFloat(totalVal.textContent) || 0;
    value = total;
    totalVal.textContent = value;
    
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
      <span>£${item.price.toFixed(2)}</span>
      <p></p> 
      <div class = "basket-flexbox" id="basketFlex">
        <a class = "quantityBtn" onclick = addToCart(${item.id})>   +   </a>   
         |
        <a class="quantityBtn" onclick="removeFromBasket(${item.id})">   -   </a> 
         |
        <a class = "optionButton" onclick ="removeFromBasket(${item.id},${item.quantity})"> Remove</a>
        <a class = "optionButton" onclick ="editItem(${item.id})">Edit</a>
      </div>
    </div>`);
    basketContainer.innerHTML = htmlItems.join("");
}

//basket dropdown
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

function positionDropdownRightScreen() {
  const dropdownWidth = dropdown.offsetWidth;

  dropdown.style.top = basketIcon.getBoundingClientRect().bottom + window.scrollY + 5 + "px";
  dropdown.style.left = window.innerWidth - dropdownWidth - 15 + "px"; 
}
//STARTUP
async function init(){
  try{
    await fetchCurrentOrder();
    await loadMenu();
    await updateBasketFromServer();
    await updateBasketCountFromServer();
    await updateTotalPrice();
  } catch(err){
    console.error("Initialisation failed");
  }
}





