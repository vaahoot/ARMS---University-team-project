const TIMER_REFRESH_MS = 30000;

let ordersCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  injectClearButton();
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
  if (!container.querySelector('.order-card')) {
    container.innerHTML = '<p class="loading-msg">Loading orders…</p>';
  }

  try {
    const res = await fetch('/order/pending');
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
  const noMsg = container.querySelector('.no-orders-msg');
  if (noMsg) noMsg.remove();
  const loadingMsg = container.querySelector('.loading-msg');
  if (loadingMsg) loadingMsg.remove();
  
  orders.forEach(order => {
    if (!document.querySelector(`[data-order-id="${order.id}"]`)) {
        const firstActioned = container.querySelector('.order-card.actioned');
        if (firstActioned) {
          container.insertBefore(buildOrderCard(order), firstActioned);
        } else {
          container.appendChild(buildOrderCard(order));
        }
    }
  });
  if (!container.querySelector('.order-card')) {
    container.innerHTML = '<p class="no-orders-msg">No pending orders at this time.</p>';
  }
}

function buildOrderCard(order) {
  const placedTime = order.createdAt ?? order.orderTime;

  const itemList = (order.items ?? [])
      .map(i => {
        const raw = i.id?.itemName ?? i.item?.name;
        const { base, edits } = parseItemName(raw);
        const editLine = edits
          ? `<ul class="item-edits">${edits.split(',').map(e =>
              `<li>${e.trim()}</li>`).join('')}</ul>`
          : '';
        return `<li>${base} ×${i.quantity}${editLine}</li>`;
      })
      .join('');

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
        <div class="content">${order.table?.id ?? 'N/A'}</div>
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
    </div>
  `;

  return card;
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

  const card = document.querySelector(`[data-order-id="${orderId}"]`);
  if (card) card.classList.add('actioned');
  if (card) document.querySelector('.orders-container').appendChild(card);
  area.innerHTML = `<div class="order-status ${cssClass}">${message}</div>`;
}

function injectClearButton() {
  const btn = document.createElement('button');
  btn.id = 'clear-actioned-btn';
  btn.textContent = 'Clear Non-Pending Orders';
  btn.addEventListener('click', clearActionedOrders);
  document.querySelector('.page-header').appendChild(btn);
}

function clearActionedOrders() {
  document.querySelectorAll('.order-card.actioned')
    .forEach(card => card.remove());
  const container = document.querySelector('.orders-container');
  if (!container.querySelector('.order-card')) {
    container.innerHTML = '<p class="no-orders-msg">No pending orders at this time.</p>';
  }
 }
 
function parseItemName(rawName) {
  if (!rawName) return { base: 'Unknown item', edits: null };
  const match = rawName.match(/^(.*?)\s*\(Edited:\s*(.*)\)$/);
  if (!match) return { base: rawName, edits: null };
  return { base: match[1], edits: match[2] };
}function parseItemName(rawName) {
    if (!rawName) return { base: 'Unknown item', edits: null };
    const match = rawName.match(/^(.*?)\s*\(Edited:\s*(.*)\)$/);
    if (!match) return { base: rawName, edits: null };
    return { base: match[1], edits: match[2] };
}
   
function removeFromCache(orderId) {
  ordersCache = ordersCache.filter(o => o.id !== orderId);
}
