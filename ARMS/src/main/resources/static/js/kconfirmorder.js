const TIMER_REFRESH_MS = 30000;

let ordersCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  await loadOrders();
  setInterval(loadOrders, 30000);
  checkPermissions();
});

function checkPermissions() {
  const savedUserString = localStorage.getItem("current_user");
  const accessDeniedText = "<h2>Log in with a kitchen account to access this page. <a href='index.html'>Back to homepage</a></h2>";

  if (savedUserString) {
    const user = JSON.parse(savedUserString);
    switch(user.permissions) {
      case "KITCHEN":
        break;
      case "ADMIN":
        break;
      default:
        window.location.href = "index.html"
    }
  } else {
    window.location.href = "index.html"
  }
}

async function loadOrders() {
  const container = document.querySelector('.orders-container');
  container.innerHTML = '<p class="loading-msg">Loading orders…</p>';

  try {
    const res = await fetch('/order/preparing');
    if (!res.ok) throw new Error(`Server responded with ${res.status}`);
    const orders = await res.json();
    ordersCache = orders;
    renderOrders(orders);
  } catch (err) {
    console.error('Error loading orders:', err);
    container.innerHTML =
      '<p class="error-msg">Failed to load orders. Please refresh the page.</p>';
  }
}

function renderOrders(orders) {
  const container = document.querySelector('.orders-container');
  container.innerHTML = '';

  if (!orders.length) {
    container.innerHTML = '<p class="no-orders-msg">No pending orders at this time.</p>';
    return;
  }

  orders.forEach(order => container.appendChild(buildOrderCard(order)));
}

function buildOrderCard(order) {
  const placedTime = order.createdAt ?? order.orderTime;

  const itemList = (order.items ?? [])
    .map(i => `<li>${i.item?.name ?? 'Unknown item'} &times;${i.quantity}</li>`)
    .join('');

  const tableId = order.table?.id ?? order.tableId ?? 'N/A';

  const card = document.createElement('div');
  card.className = 'order-card';
  card.dataset.orderId   = order.id;
  card.dataset.orderTime = placedTime;

  card.innerHTML = `
    <div class="order-info">
      <div class="order-box">
        <div class="title">Order</div>
        <div class="content">#${order.id}</div>
      </div>
      <div class="order-box">
        <div class="title">Table</div>
        <div class="content">${tableId}</div>
      </div>
      <div class="order-box">
        <div class="title">Time Placed</div>
        <div class="content">${formatTime(placedTime)}</div>
      </div>
      <div class="order-box order-summary">
        <div class="title">Order Summary</div>
        <ul>${itemList || '<li>No items</li>'}</ul>
      </div>
    </div>
    <div class="order-buttons" id="buttons-${order.id}">
      <button class="confirm-btn" onclick="confirmOrder(${order.id})">Confirm Order</button>
      <button class="unavailable-btn" onclick="markUnavailable(${order.id})">Item(s) Unavailable</button>
      <button class="ready-btn" onclick="readyOrder(${order.id}, ${tableId})">Mark as Ready & Notify Waiters</button>
    </div>
  `;

  return card;
}

async function markOrderAsReady(orderId, tableId) {
    try {
      const response = await fetch(`/alert/${tableId}/orderReady/${orderId}`, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            }
        });
      console.log(response);
      console.log(orderId, tableId);
        
        if (response.ok) {
            console.log(`Order #${orderId} ready alert sent for Table ${tableId}`);
            return true;
        } else {
            console.error(`Failed to send alert, status: ${response.status}`);
            return false;
        }
    } catch (error) {
        console.error("Error sending alert:", error);
        return false;
    }
}

async function readyOrder(orderId, tableId) {
    try {
        const res = await fetch(`/order/${orderId}/status`, {
            method: "PUT",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: "READY" })
        });
        
        if (!res.ok) {
            throw new Error(`Server responded with ${res.status}`);
        }
        
        const alertSent = await markOrderAsReady(orderId, tableId);
        
        if (alertSent) {
            setButtonAreaStatus(orderId, 'ready', 'Ready! Waiters Notified');
            removeFromCache(orderId);
        } else {
            alert("Order status updated but failed to notify waiters. Please notify staff manually.");
            setButtonAreaStatus(orderId, 'ready', 'Order Ready (Notify Staff Manually)');
            removeFromCache(orderId);
        }
    } catch (err) {
        console.error('Failed to mark order ready:', err);
        alert('Failed to mark order as ready. Please try again.');
    }
}



async function confirmOrder(orderId) {
  try {
    const res = await fetch(`/order/${orderId}/confirm`, { method: 'PUT' });
    if (!res.ok) throw new Error(`Server responded with ${res.status}`);
    setButtonAreaStatus(orderId, 'confirmed', 'Order Confirmed');
    removeFromCache(orderId);
  } catch (err) {
    console.error('Failed to confirm order:', err);
    alert('Failed to confirm order. Please try again.');
  }
}

async function markUnavailable(orderId) {
  try {
    const res = await fetch(`/order/${orderId}/unavailable`, { method: 'PUT' });
    if (!res.ok) throw new Error(`Server responded with ${res.status}`);
    setButtonAreaStatus(orderId, 'unavailable', 'Item(s) Unavailable');
    removeFromCache(orderId);
  } catch (err) {
    console.error('Failed to mark order unavailable:', err);
    alert('Failed to update order. Please try again.');
  }
}

function formatTime(isoTimestamp) {
  if (!isoTimestamp) return 'Unknown';
  return new Date(isoTimestamp).toLocaleTimeString([], {
    hour: '2-digit', minute: '2-digit'
  });
}

function setButtonAreaStatus(orderId, cssClass, message) {
  const area = document.getElementById(`buttons-${orderId}`);
  if (!area) return;
  area.innerHTML = `<div class="order-status ${cssClass}">${message}</div>`;

  setTimeout(() => {
    const card = document.querySelector(`[data-order-id="${orderId}"]`);
    if (card) card.remove();

    const container = document.querySelector('.orders-container');
    if (!container.querySelector('.order-card')) {
      container.innerHTML = '<p class="no-orders-msg">No pending orders at this time.</p>';
    }
  }, 1500);
}

function removeFromCache(orderId) {
  ordersCache = ordersCache.filter(o => o.id !== orderId);
}
