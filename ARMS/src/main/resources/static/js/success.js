const body = document.getElementById("pageBody");
const accessDeniedText = `
  <h2>You need to place an order to access this page.</h2>
  <div class="success-page-body-item flexbox-centered full-width">
    <a href="index.html" class="success-page-button flexbox-centered">Homepage</a>
  </div>
`
const verificationFailText = `
  <h2>Please complete the payment to access this page.</h2>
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

  orderNumberBox.textContent = order.id;
  waiterNameBox.textContent = " " + order.table.waiter.name;
}

async function securePaymentCheck() {
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get('session_id');

  if (sessionId) {
    try {
      const response = await fetch(`/checkout/verify/${sessionId}`);
      const data = await response.json();

      if (response.ok) {
        clearBasket();
      } else {
        console.error("Payment verification failed.");

        body.innerHTML = verificationFailText;
        document.title = "Payment not complete";
      }
    } catch (error) {
      console.error("Server error: ", error);
    }
  } else {
    body.innerHTML = accessDeniedText;
    document.title = "Access Denied";
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  const savedOrderString = localStorage.getItem("order");
  if (savedOrderString) {
    const order = JSON.parse(savedOrderString);
    await showOrderDetails(order);
  }

  await securePaymentCheck();
});
