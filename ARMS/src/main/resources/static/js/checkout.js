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
  totalPrice = 0;
  const priceTag = document.getElementById("priceTag");

  for(let item of items) {
    let extraCost = 0;
    const response = await fetch(`/menuItems/${item.id}`);
    const data = await response.json();

    if (item.ingredients &&  item.ingredients.length > 0){
      const ingredientResponse = await fetch (`/menuItems/${data.id}/ingredients`)
      const ingredientData = await ingredientResponse.json();
      const ingredientEmbed = ingredientData._embedded.ingredients;

      for (let ingredient of item.ingredients){
        const foundIngredient = ingredientEmbed.find(currentIngredient => currentIngredient.id === ingredient.id);
        if (foundIngredient && ingredient.quantity > foundIngredient.quantity){
          const extraIngredientQuantity = ingredient.quantity - foundIngredient.quantity;
          extraCost += extraIngredientQuantity * foundIngredient.pricePerUnit;
        }
      }
    }

    totalPrice += (data.price + extraCost) * item.quantity;
  }

  priceTag.textContent = totalPrice.toFixed(2);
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

async function renderCheckoutItems(){
  const checkoutContainer = document.getElementById("checkoutBasketItems");
  checkoutContainer.innerHTML = "";

  if (!checkoutBasketData || checkoutBasketData.length === 0) {
    checkoutContainer.innerHTML = "<p>Your basket is empty.</p>";
    return;
  }

  const prices = await Promise.all(checkoutBasketData.map(item => getItemTotalPrice(item)));

  const htmlItems = checkoutBasketData.map((item, index) =>`
    <div class = "basket-item" id="item-${item.id}-${index}">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${prices[index].toFixed(2)} each</span>
      <p></p> 
      <div class = "basket-flexbox">
        <a class = "optionButton" data-id ="${item.id}" data-name="${item.name}">Edit</a>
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

  //edit window close button
  document.getElementById("close-edit").addEventListener("click", () => {
    document.getElementById("edit-outer").classList.add("hidden");
  });
  document.getElementById("edit-box").addEventListener("click", (event) => {
    event.stopPropagation();
  });

  document.querySelectorAll('.optionButton').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = parseInt(btn.dataset.id)
      const itemName = btn.dataset.name
      
      editItem(itemId,itemName);
    });
  });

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
  checkoutBasketData.forEach(async (item, index) => {
    const prepTime = await getMenuItemPrepTime(item.id);
    const timeToUpdate = document.querySelector(`#item-${item.id}-${index} .time`);
    
    if (timeToUpdate) {
      timeToUpdate.innerHTML = prepTime;
    }
  });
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
        order.items = checkoutBasketData;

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
    let totalCount = 0;

    for(const item of itemData){
        const res = await fetch (`/menuItems/${item.id}`);
        if (!res.ok) throw new Error("Failed to fetch MenuItem.");
        data = await res.json();

        const prepTime = Number(data.prepTime);
        const quantity = item.quantity || 1;
        if (prepTime && !isNaN(prepTime)){
            totalPrepTime += prepTime * quantity;
            totalCount += quantity;
        }
    }
    if (totalCount === 0){
      return 0;}

    if (totalCount < 2){
      totalCount = 2;
    }

    const meanPrepTime = Math.trunc(totalPrepTime / Math.trunc(totalCount));
    return meanPrepTime;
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

async function editItem(itemId, itemName){
  const edittedItem = itemId;
  document.getElementById("edit-outer").classList.remove("hidden");
  const contentHTML = document.getElementById("edit-content");
  const itemNameHTML = document.getElementById("edit-name");
  contentHTML.innerHTML = ``;
  itemNameHTML.innerHTML = ``;
  const originalName = itemName;
  document.querySelector('.save-changes').innerHTML = `Save Changes +£0.00`;

  //find current checkoutData to see if ingredients are already saved
  const currentBasketItem = checkoutBasketData.find(currentItem => currentItem.id == itemId && currentItem.name == itemName);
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
        <a class="editQuantityBtn plus-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.pricePerUnit.toFixed(2)}"> + </a>   
        |
        <a class="editQuantityBtn minus-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.pricePerUnit.toFixed(2)}"> - </a> 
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
    const originalItem = checkoutBasketData.find(item=> item.id == itemId && item.name == itemName);
    if (!originalItem){
      console.error("Item is not in Checkout");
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

    removeFromCheckout(originalItem,1);
    await addToCheckout(editedItem);

    document.getElementById("edit-outer").classList.add("hidden");

    console.log("Edited item saved to checkout!");
    await setPrepTimes();
    await calculateETA();

  } catch (err) {
    console.error("Error saving edited item:", err);
  }
}

async function addToCheckout(item){
  const existing = checkoutBasketData.find(foundItem => foundItem.id == item.id && foundItem.name == item.name);

  if (existing) {
    existing.quantity++;
  } else {
    checkoutBasketData.push({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      prepTime: item.prepTime,
      ingredients: item.ingredients
    });
  }

  localStorage.setItem("basket", JSON.stringify(checkoutBasketData));
  await renderCheckoutItems();
}

function removeFromCheckout(item, quantity){
  const itemToFind = checkoutBasketData.find(foundItem => foundItem.id == item.id && foundItem.name == item.name);
  if (!itemToFind) return;

  itemToFind.quantity -= quantity;

  if(itemToFind.quantity <= 0){
    checkoutBasketData = checkoutBasketData.filter(items => !(items.id == itemToFind.id && items.name == itemToFind.name));
  }

  localStorage.setItem("basket", JSON.stringify(checkoutBasketData));
}