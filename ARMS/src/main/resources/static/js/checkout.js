let checkoutBasketData = [];
let totalPrice = 0;

async function checkoutInit(){
  try{
    await loadCheckout();
    await renderCheckoutItems();
    await setPrepTimes();
    await calculateETA();
    await paramCheck();
    await setupDetailsOuter();
  } catch(err){
    console.error("Initialisation failed: ", err);
  }
}

function saveCheckoutData() {
    const tableId = Number(document.getElementById("tableId")?.value) || null;
    const customerId = Number(document.getElementById("customerId")?.value) || null;

    const checkoutData = {
        basket: checkoutBasketData,
        tableId,
        customerId
    };

    localStorage.setItem("checkoutData", JSON.stringify(checkoutData));
}

function loadCheckoutData() {
    const storedData = localStorage.getItem("checkoutData");
    if (!storedData) return;

    try {
        const data = JSON.parse(storedData);

        checkoutBasketData = Array.isArray(data.basket) ? data.basket : [];
        document.getElementById("tableId").value = data.tableId ?? "";
        document.getElementById("customerId").value = data.customerId ?? "";
    } catch (err) {
        console.warn("Malformed checkoutData in localStorage, resetting.", err);
        checkoutBasketData = [];
    }
}

async function paramCheck(){
    if (checkoutBasketData <= 0){
        window.location.href = "menu.html";
        alert("Nothing had been found in your basket, redirecting!!");
        return;
    }
    savedUserString = localStorage.getItem("current_user");
    if (!savedUserString || savedUserString == null){
        window.location.href = "menu.html";
        alert("You are not Logged in, please log in to continue to this page.");
        return;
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
  console.log(checkoutBasketData);  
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
      <div class = "basket-flexbox">
        <a class = "optionButton" onclick ="editItem(${item.id})">Edit</a>
         |
        <a class = "details-button" data-id ="${item.id}" data-name="${item.name}"> Details </a>
         |
        <a class="prep-time"> Prep Time: <span class = "time"> 0</span>mins </a>
      </div>
    </div>`);
  checkoutContainer.innerHTML = htmlItems.join("");

  //insert edit and details stuff here

  document.querySelectorAll(".details-button").forEach(btn => {
  btn.addEventListener("click", async () => {
    const id = btn.dataset.id;
    const name = btn.dataset.name;

    const response = await fetch(`/menuItem/${id}/nutrition`);
    if (!response.ok) {
      alert("Could not fetch item details");
      return;
    }
    const info = await response.text();

    document.getElementById("details-title").textContent = name;
    document.getElementById("details-content").textContent = info;
    document.getElementById("details-outer").classList.remove("hidden");
  })
})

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

async function placeOrder(){

    const tableId = Number(document.getElementById("tableId")?.value);
    savedUserString = localStorage.getItem("current_user");
    const user = JSON.parse(savedUserString);
    let customerId = user.id;
    if (!customerId){
        customerId = null;
    }
    if (tableId <= 0 || !tableId){
        alert("Table number out or range or unspecified!");
        return;
    }

        //make proceed button unclickable
        const proceedButton = document.getElementById("goToPayment");
        proceedButton.onclick = function(){
        proceedButton.style.pointerEvents = "none";
    };

    try{
        const res = await fetch("/order/createOrder", {
            method: "POST",
            headers:{
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                table_id: tableId,
                customer_id: customerId
            })
        });

        if (!res.ok){
            const error = await res.text();
            alert("Unable to create your order: " + error);
            console.log (error);
            return;
        }

        const order = await res.json();
        localStorage.setItem("order", JSON.stringify(order));
        localStorage.removeItem(`alert_sent_${order.id}`);
        const orderId = order.id;
        for (item of checkoutBasketData){   
          const itemName = item.name;
          await addToOrderServer(orderId,itemName,item.id,item.quantity);
          }
        console.log("Order created: ", order);
        const redirectUrl = await generateCheckoutURL(orderId);
        console.log(redirectUrl);
        window.location.href = redirectUrl;
        proceedButton.style.pointerEvents = "pointer";
    
    } catch (err){
        console.error("Order error: ", err);
        alert("Something went wrong.");
        proceedButton.style.pointerEvents = "pointer";
    }
}

async function generateCheckoutURL(orderId){
    try{
        const res = await fetch(`/checkout/createSession/${orderId}`,{

        method: "POST",
                headers:{
                    "Content-Type": "application/json"
                },
            });

        if (!res.ok){
            const error = await res.text();
            alert("Unable to generate URL: " + error);
            console.log (error);
            return;
        }

        const URL = await res.json();

        return URL.url; 
        } catch (err){
        console.error("URL error: ", err);
        alert("Something went wrong.");
        }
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

async function addToOrderServer(orderId,itemName,itemId,quantity){
  if (!orderId || !itemId){
    console.error("No order ID available.");
    return;
  }

  await fetch(`/order/${orderId}/${itemName}/addItem/${itemId}/${quantity}`, {
      method: "PUT"
  })
  .then(response => {
      if (response.ok) {
        console.log("populating items");
      } else {
          console.error("Failed to add item");
      }
  });

}

function setupDetailsOuter() {
  document.getElementById("close-details").addEventListener("click", () => {
    document.getElementById("details-outer").classList.add("hidden");
  });
  document.getElementById("details-outer").addEventListener("click", () => {
    document.getElementById("details-outer").classList.add("hidden");
  });
  document.getElementById("details-box").addEventListener("click", (event) => {
    event.stopPropagation();
  });
}

