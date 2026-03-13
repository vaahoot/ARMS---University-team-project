//basketIcon.style.display = "none"; //REMOVE BASKETICON

let checkoutBasketData = [];

async function checkoutInit(){
  try{

    await loadCheckout();
    await renderCheckoutItems();
    await setPrepTimes();
    await calculateETA();
    

  } catch(err){
    console.error("Initialisation failed: ", err);
  }
}

function loadCheckout() {
    const stored = localStorage.getItem("basket");

    if (stored) {
        try {
            const parsed = JSON.parse(stored);

            //only keep valid items
            if (Array.isArray(parsed)) {
                checkoutBasketData = parsed.filter(item => 
                    item && item.id != null && item.name && typeof item.price === "number" && item.quantity > 0
                );
            } else {
                checkoutBasketData = [];
            }
        } catch (err) {
            console.warn("Malformed basket data in localStorage, resetting.", err);
            checkoutBasketData= [];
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