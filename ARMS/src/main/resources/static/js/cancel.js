/**
 * @file Responsible for deleting the cancelled order and expire the cancelled session.
 * @module cancel
 */

/**
  * Function to delete and order.
  * @param id {number} id of the order to be deleted.
  */
async function deleteOrder(id) {
  const res = await fetch(`/orders/${id}`, {
    method: "DELETE",
    headers: {
      'accept': 'application/hal+json'
    },
  });
}

/**
  * Function to expire the session.
  * @param sessionId {string} id of the session to be expired.
  */
async function expireSession(sessionId) {
  if (sessionId) {
    const response = await fetch(`/checkout/expire/${sessionId}`);
    const data = await response.json();
  }
}

/**
  * Function to cancel the payment using deleteOrder and expireSession.
  */
async function cancelPayment() {
  const savedOrderString = localStorage.getItem("order");
  const order = JSON.parse(savedOrderString);

  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get('session_id');

  await deleteOrder(order.id);
  await expireSession(sessionId);

  localStorage.removeItem("order");
  window.location.href = "checkout.html";
}

cancelPayment();

