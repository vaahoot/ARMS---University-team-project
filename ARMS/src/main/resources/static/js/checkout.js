let checkoutBasketData = [];
let totalPrice = 0;

function checkoutInit(){
  try{

    loadCheckout();
    renderCheckoutItems();

  } catch(err){
    console.error("Initialisation failed: ", err);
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
    <div class = "basket-item">
      <span>${item.name} x ${item.quantity} | </span>
      <span>£${item.price.toFixed(2)} each</span>
      <p></p> 
      <div class = "basket-flexbox" id="basketFlex">
        <a class = "quantityBtn plus-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}">   +   </a>   
         |
        <a class="quantityBtn minus-btn" onclick="removeFromBasket(${item.id},1)">   -   </a> 
         |
        <a class = "optionButton" onclick ="removeFromBasket(${item.id},${item.quantity})"> Remove</a>
        <a class = "optionButton" onclick ="editItem(${item.id})">Edit</a>
      </div>
    </div>`);
  checkoutContainer.innerHTML = htmlItems.join("");

  //alternative to large inline html js for + icon
  document.querySelectorAll('.plus-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart({
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: parseFloat(btn.dataset.price),
        quantity: 1
      });
    });
  });

}
