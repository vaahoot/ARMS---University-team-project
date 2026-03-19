async function deleteOrder(id) {
  const res = await fetch(`/orders/${id}`, {
    method: "DELETE",
    headers:{
      'accept': 'application/hal+json'
    },
  });
}

async function expireSession(sessionId) {
  if (sessionId) {
    const response = await fetch(`/checkout/expire/${sessionId}`);
    const data = await response.json();
  }
}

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

