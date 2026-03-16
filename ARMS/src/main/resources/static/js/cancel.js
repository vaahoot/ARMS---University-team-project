async function deleteOrder(id) {
  const res = await fetch(`/orders/${id}`, {
    method: "DELETE",
    headers:{
      'accept': 'application/hal+json'
    },
  });
}

async function cancelPayment() {
  const savedOrderString = localStorage.getItem("order");
  const order = JSON.parse(savedOrderString);

  await deleteOrder(order.id);
  localStorage.removeItem("order");
  window.location.href = "checkout.html";
}

cancelPayment();

