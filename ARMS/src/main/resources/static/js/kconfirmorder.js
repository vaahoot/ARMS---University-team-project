
const DELAY_THRESHOLD_MIN = 15;
const TIMER_REFRESH_MS = 30000;

let ordersCache = [];

document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
    setInterval(updateAllTimers, 1000   );
    setInterval(loadOrders, 30000);
});

async function loadOrders() {
  const container = document.querySelector('.orders-container');
  container.innerHTML = '<p class="loading-msg">Loading orders…</p>';

  try {
    const res = await fetch('/order/pending');
    console.log('Response status:', res.status);
    if (!res.ok) throw new Error(`Server responded with ${res.status}`);
    const orders = await res.json();
    console.log('Orders received:', orders); // ✅ ADDED - shows what the server returned
    ordersCache = orders;
    renderOrders(orders);
  } catch (err) {
    console.error('Error loading orders:', err);
    container.innerHTML =
      '<p class="error-msg">Failed to load orders. Please refresh the page.</p>';
  }
}
    
function renderOrders(orders){
    const container = document.querySelector('.orders-container');
    container.innerHTML = '';
    
    if (!orders.length){
        container.innerHTML = '<p class="no-orders-msg">No pending orders at this time.</p>';
        return;
    }
    
    orders.forEach(order => container.appendChild(buildOrderCard(order)));
} 

function buildOrderCard(order) {
  const placedTime = order.createdAt ?? order.orderTime;
  const elapsedTime    = getElapsedTime(placedTime);
  const elapsedMins = Math.floor((Date.now() - new Date(placedTime).getTime()) / 60000);
  const isDelayed  = elapsedMins >= DELAY_THRESHOLD_MIN;

  const itemList = (order.items ?? [])
    .map(i => `<li>${i.item?.name ?? 'Unknown item'} &times;${i.quantity}</li>`)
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
      <div class="order-box">
        <div class="title">Waiting</div>
        <div class="content elapsed-time ${isDelayed ? 'delayed' : ''}"
             id="elapsed-${order.id}">
          ${elapsedTime} time${isDelayed ? '  Delayed' : ''}
        </div>
      </div>
      <div class="order-box order-summary">
        <div class="title">Order Summary</div>
        <ul>${itemList || '<li>No items</li>'}</ul>
      </div>
    </div>
    <div class="order-buttons" id="buttons-${order.id}">
      <button class="confirm-btn"     onclick="confirmOrder(${order.id})">Confirm Order</button>
      <button class="unavailable-btn" onclick="markUnavailable(${order.id})">Item(s) Unavailable</button>
    </div>
  `;

  return card;
}

function updateAllTimers() {
  ordersCache.forEach(order => {
    const el = document.getElementById(`elapsed-${order.id}`);
    if (!el) return;

    const placedTime  = order.createdAt ?? order.orderTime;
    const elapsedTime = getElapsedTime(placedTime);  // ✅ formatted MM:SS string
    const elapsedMins = Math.floor((Date.now() - new Date(placedTime).getTime()) / 60000); // ✅ number for delay check
    const isDelayed   = elapsedMins >= DELAY_THRESHOLD_MIN;

    el.textContent = `${elapsedTime}${isDelayed ? '  Delayed' : ''}`;
    el.className   = `content elapsed-time ${isDelayed ? 'delayed' : ''}`;
  });
}

async function confirmOrder(orderId){
    try{
        const res = await fetch(`/order/${orderId}/confirm`, { method: 'PUT' });
        if (!res.ok) throw new Error(`Server responded with ${res.status}`);
        setButtonAreaStatus(orderId, 'confirmed', 'Order Confirmed');
        removeFromCache(orderId);
        }catch (err){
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
    
function getElapsedTime(isoTimestamp) {
  if (!isoTimestamp) return '0:00';
  const totalSeconds = Math.floor((Date.now() - new Date(isoTimestamp).getTime()) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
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





