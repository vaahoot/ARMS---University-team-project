const savedOrderString = localStorage.getItem("order");

const body = document.getElementById("pageBody");
const accessDeniedText = `
  <h2>You need to place an order to access this page.</h2>
  <div class="success-page-body-item flexbox-centered full-width">
    <a href="index.html" class="success-page-button flexbox-centered">Homepage</a>
  </div>
`

function clearBasket() {
  localStorage.removeItem("basket");
}

function showOrderDetails(order) {
  const orderNumberBox = document.getElementById("orderNumber");
  const waiterNameBox = document.getElementById("waiterName");

  orderNumberBox.textContent = " " + order.id;
  waiterNameBox.textContent = " " + order.table.waiter.name;
}

async function markOrderPaid(orderId) {
  const response = await fetch(`/order/pay/${orderId}`, {
    method: "PUT"
  });
}

async function initSuccessScreen() {
  if (savedOrderString) {
    const order = JSON.parse(savedOrderString);

    showOrderDetails(order);
    localStorage.removeItem("basket");
    markOrderPaid(order.id);
  } else {
    body.innerHTML = accessDeniedText;
  }
}

initSuccessScreen();
