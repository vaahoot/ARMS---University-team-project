let checkoutBasketData = [];
let totalPrice = 0;

async function checkoutInit(){
  try{
    await loadCheckout();
    await renderCheckoutItems();
    await setPrepTimes();
    await calculateETA();
    await paramCheck();
  } catch(err){
    console.error("Initialisation failed: ", err);
  }
}

async function paramCheck(){
    if (checkoutBasketData <= 0){
        window.location.href = "menu.html";
        alert("Nothing had been found in your basket, redirecting!!");
    }
}

async function updateTotalPrice(items) {
  const priceTag = document.getElementById("priceTag");

  for(let item of items) {
    const response = await fetch(`/menuItems/${item.id}`);
    const data = await response.json();

    totalPrice += data.price * item.quantity;
  }

  priceTag.textContent = totalPrice.toFixed(2);
}

async function sendOrderToServer(order) {
  
}

function loadCheckout() {
  const basketIcon = document.getElementById("basketIcon"); //REMOVE BASKETICON
  basketIcon.style.display = "none";
  const storedItems = localStorage.getItem("basket");

  if (storedItems) {
    try {
      const items = JSON.parse(storedItems);

      //only keep valid items
      if (Array.isArray(items)) {
        updateTotalPrice(items);

        checkoutBasketData = items.filter(item => 
          item && item.id != null && item.name && typeof item.price === "number" && item.quantity > 0
        );
      } else {
        checkoutBasketData = [];
      }
    } catch (err) {
      console.warn("Malformed basket data in localStorage, resetting.", err);
      checkoutBasketData = [];
    }
  } else {
    checkoutBasketData = [];
  }

}

function renderCheckoutItems(){
  const checkoutContainer = document.getElementById("checkoutBasketItems");
  checkoutContainer.innerHTML = "";

  if (!checkoutBasketData || checkoutBasketData.length === 0) {
    checkoutContainer.innerHTML = "<p>Your basket is empty.</p>";
    return;
  }

  const htmlItems = checkoutBasketData.map(item =>`
    <div class = "basket-item" id="item-${item.id}">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${item.price.toFixed(2)} each</span>
      <p></p> 
      <div class = "basket-flexbox" id="basketFlex">
        <a class = "optionButton" onclick ="editItem(${item.id})">Edit</a>
         |
        <a class = "details-button" onclick =console.log("this gives items")> Details </a>
         |
        <a class="prep-time"> Prep Time: <span class = "time"> 0</span>mins </a>
      </div>
    </div>`);
  checkoutContainer.innerHTML = htmlItems.join("");

}

async function calculateETA(){
    const time = await getOverallMenuItemPrepTime(checkoutBasketData);
    const ETAtime = document.getElementById("ETA")
        if (!ETAtime){
            console.log("No ETA found!");
        }
        ETAtime.innerHTML = time;
    }

async function setPrepTimes(){
    for(const item of checkoutBasketData){
        const prepTime = await getMenuItemPrepTime(item.id);
        const timeToUpdate = document.querySelector(`#item-${item.id} .time`);
        timeToUpdate.innerHTML=prepTime;
    }

}

function placeOrder(){
    return; //TODO
}

async function getMenuItemPrepTime(itemId){
    const res = await fetch (`/menuItems/${itemId}`);
    if (!res.ok) throw new Error("Failed to fetch MenuItem.");
    const data = await res.json();

    let prepTime = data.prepTime;
    return prepTime;
}

async function getOverallMenuItemPrepTime(itemData){
    let totalPrepTime = 0;
    for(const item of itemData){
        const res = await fetch (`/menuItems/${item.id}`);
        if (!res.ok) throw new Error("Failed to fetch MenuItem.");
        data = await res.json();
        let prepTime = data.prepTime;
        if (prepTime && typeof prepTime === "number"){
            totalPrepTime += prepTime;
        }
    }
    return totalPrepTime;
    
}

