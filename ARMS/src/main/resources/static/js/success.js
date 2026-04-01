/**
 * @file Responsible for the page shown after a successful payment.
 * @module success
 */


const body = document.getElementById("pageBody");

/** @constant {string} accessDeniedText Page shown when order has not been created. */
const accessDeniedText = `
  <h2>You need to place an order to access this page.</h2>
  <div class="success-page-body-item flexbox-centered full-width">
    <a href="index.html" class="success-page-button flexbox-centered">Homepage</a>
  </div>
`

/** @constant {string} accessDeniedText Page shown when order has not been paid. */
const verificationFailText = `
  <h2>Please complete the payment to access this page.</h2>
  <div class="success-page-body-item flexbox-centered full-width">
    <a href="index.html" class="success-page-button flexbox-centered">Homepage</a>
  </div>
`

/**
  * Fucntion to clear the basket in localStorage.
  */
function clearBasket() {
  localStorage.removeItem("basket");
}

/**
  * Fucntion to show order details on the page.
  * @param {Object} order The order whos details will be shown.
  */
function showOrderDetails(order) {
  const orderNumberBox = document.getElementById("orderNumber");
  const waiterNameBox = document.getElementById("waiterName");

  orderNumberBox.textContent = order.id;
  waiterNameBox.textContent = " " + order.table.waiter.name;
}

/**
  * Function to send the alert about order to the waiter.
  */
async function sendOrderAlert() {
  const savedOrderString = localStorage.getItem("order");
  const order = JSON.parse(savedOrderString);

  const alertKey = `alert_sent_${order.id}`;
  if (localStorage.getItem(alertKey)) {
    console.log("Alert already sent, skipping.");
    return;
  }

  if (order) {
    const orderId = order.id;
    const tableId = order.table.id;
    try {
      const res = await fetch(`/alert/${tableId}/makeOrderAlert/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
      });

      if (!res.ok) {
        const error = await res.text();
        alert("Unable to create your order alert: " + error);
        console.log(error);
        return;
      }
      localStorage.setItem(alertKey, "true");
      console.log("Order alert sent!");
    } catch (err) {
      console.log("Error sending waiter alert: " + err);
    }
  }
}

/**
  * Function to check that order was paid with StripeAPI.
  */
async function securePaymentCheck() {
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get('session_id');

  if (sessionId) {
    try {
      const response = await fetch(`/checkout/verify/${sessionId}`);

      if (response.ok) {
        const order = JSON.parse(localStorage.getItem("order"));
        order.isPaid = true;

        localStorage.setItem("order", JSON.stringify(order));

        await sendOrderAlert();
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
