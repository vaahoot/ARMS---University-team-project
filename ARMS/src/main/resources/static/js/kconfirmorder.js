/**
 * @fileoverview This script handles the logic for displaying and managing pending orders.
 * @module kconfirmorder
 */

/** @constant {number} TIMER_REFRESH_MS - Time in milliseconds between polling for new orders. */
const TIMER_REFRESH_MS = 30000;

/**
 * In-memory cache of the last fetched pending orders.
 * @type {Array<Object>}
 */
let ordersCache = [];

document.addEventListener('DOMContentLoaded', async () => {
  //injectClearButton();
  await loadOrders();
  setInterval(loadOrders, 30000);
  checkPermissions();
});

 
/**
 * Checks localStorage for a logged-in user and redirects to the homepage
 * if the user does not have KITCHEN or ADMIN permissions.
 */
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

/**
 * Fetches all pending orders from the server and renders them.
 * Only shows the loading message if no order cards are currently displayed.
 * On failure, displays an error message in the container.
 */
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
/**
 * Renders a list of orders into the orders container.
 * Only appends cards for orders not already present in the DOM.
 * New pending cards are inserted before any actioned cards to maintain priority ordering.
 * Shows a "no pending orders" message if the container is empty after rendering.
 *
 * @param {Array<Object>} orders - Array of order objects returned from the server.
 */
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

 
/**
 * Builds and returns a DOM element for a single order card.
 * Displays order ID, table number, time placed, and a summary of items.
 * Edited items show their ingredient customisations as a nested list.
 *
 * @param {Object} order - The order object from the server.
 * @param {number} order.id - Unique order ID.
 * @param {string} [order.createdAt] - ISO timestamp when the order was created.
 * @param {string} [order.orderTime] - Fallback ISO timestamp.
 * @param {Object} [order.table] - The table associated with the order.
 * @param {Array<Object>} [order.items] - Array of order item objects.
 * @returns {HTMLDivElement} The constructed order card element.
 */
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

  const tableId = order.table?.id ?? order.tableId ?? 'N/A';

  const card = document.createElement('div');
  card.className = 'order-card';
  card.dataset.orderId   = order.id;
  card.dataset.orderTime = placedTime;
  card.dataset.tableId   = tableId;
  console.log(`Order #${order.id} status: "${order.status}"`);

  const actionButtons = (order.status === 'READY' || order.status === 'PREPARING')
    ? ''
    : `<button class="confirm-btn" onclick="confirmOrder(${order.id})">Confirm Order</button>
     <button class="unavailable-btn" onclick="markUnavailable(${order.id})">Item(s) Unavailable</button>`;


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
      ${actionButtons}
      <button class="ready-btn" onclick="readyOrder(${order.id}, ${tableId})">Mark as Ready &amp; Notify Waiters</button>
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
        const card = document.querySelector(`[data-order-id="${orderId}"]`);
        if (card) card.classList.add('actioned');
        removeFromCache(orderId);
    } catch (err) {
        console.error('Failed to mark order ready:', err);
        alert('Failed to mark order as ready. Please try again.');
    }
}

/**
 * Sends a PUT request to confirm an order, then updates the card UI
 * to show the confirmed status and moves it to the bottom of the list.
 *
 * @param {number} orderId - The ID of the order to confirm.
 */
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

/**
 * Sends a PUT request to mark an order as unavailable, then updates the card UI
 * to show the unavailable status and moves it to the bottom of the list.
 *
 * @param {number} orderId - The ID of the order to mark as unavailable.
 */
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

/**
 * Formats an ISO timestamp string into a human-readable HH:MM time string.
 *
 * @param {string} isoTimestamp - An ISO 8601 timestamp string.
 * @returns {string} Formatted time string, or 'Unknown' if the input is falsy.
 */
function formatTime(isoTimestamp) {
  if (!isoTimestamp) return 'Unknown';
  return new Date(isoTimestamp).toLocaleTimeString([], {
    hour: '2-digit', minute: '2-digit'
  });
}

/**
 * Replaces an order card's action buttons with a status label,
 * moves it to the bottom of the container. Confirmed cards are not marked as
 * actioned until readyOrder() is called, so they cannot be cleared prematurely.
 *
 * @param {number} orderId - The ID of the order being actioned.
 * @param {string} cssClass - CSS class ('confirmed', 'unavailable', or 'ready').
 * @param {string} message - Text to display in the status label.
 */
function setButtonAreaStatus(orderId, cssClass, message) {
  const area = document.getElementById(`buttons-${orderId}`);
  if (!area) return;

  const card = document.querySelector(`[data-order-id="${orderId}"]`);
  if (card && cssClass !== 'confirmed') card.classList.add('actioned');
  if (card) document.querySelector('.orders-container').appendChild(card);
  saveActionedId(orderId);

  const tableId = card?.dataset?.tableId ?? 'N/A';
  const readyBtn = cssClass === 'confirmed'
    ? `<button class="ready-btn" onclick="readyOrder(${orderId}, ${tableId})">Mark as Ready &amp; Notify Waiters</button>`
    : '';
  area.innerHTML = `<div class="order-status ${cssClass}">${message}</div>${readyBtn}`;

  // ← Add this: fade out the "Order Confirmed" label after 3 seconds
  if (cssClass === 'confirmed') {
    setTimeout(() => {
      const status = area.querySelector('.order-status.confirmed');
      if (status) status.remove();
    }, 3000);
  }
}

/**
 * Creates a "Clear Non-Pending Orders" button and appends it to the
 * .page-header element next to the page title.
 */
function injectClearButton() {
  const btn = document.createElement('button');
  btn.id = 'clear-actioned-btn';
  btn.textContent = 'Clear Non-Pending Orders';
  btn.addEventListener('click', clearActionedOrders);
  document.querySelector('.page-header').appendChild(btn);
}

/**
 * Removes all actioned order cards (unavailable or ready) from the container.
 * Confirmed-but-not-ready cards are not affected as they lack the actioned class.
 * Displays the "no pending orders" message if no cards remain.
 */
function clearActionedOrders() {
  document.querySelectorAll('.order-card.actioned')
    .forEach(card => card.remove());
  const container = document.querySelector('.orders-container');
  if (!container.querySelector('.order-card')) {
    container.innerHTML = '<p class="no-orders-msg">No pending orders at this time.</p>';
  }
 }
 
/**
 * Parses a raw item name that may contain an edit suffix in the format:
 * "Item Name (Edited: 2 Ingredient A, 0 Ingredient B)"
 *
 * @param {string} rawName - The raw item name string from the order.
 * @returns {{ base: string, edits: string|null }} Object with the base name
 *   and a comma-separated edits string, or null if no edits are present.
 */
function parseItemName(rawName) {
  if (!rawName) return { base: 'Unknown item', edits: null };
  const match = rawName.match(/^(.*?)\s*\(Edited:\s*(.*)\)$/);
  if (!match) return { base: rawName, edits: null };
  return { base: match[1], edits: match[2] };
}

/**
 * Removes an order from the in-memory cache by its ID.
 *
 * @param {number} orderId - The ID of the order to remove from the cache.
 */   
function removeFromCache(orderId) {
  ordersCache = ordersCache.filter(o => o.id !== orderId);
}

/**
 * Retrieves the list of actioned order IDs from sessionStorage.
 * Used to prevent actioned orders reappearing after a page refresh.
 *
 * @returns {Array<number>} Array of order IDs that have been actioned this session.
 */
function getActionedIds() {
  return JSON.parse(sessionStorage.getItem('actionedOrders') ?? '[]');
}

/**
 * Persists an actioned order ID to sessionStorage so it is not
 * re-rendered as a pending order on subsequent poll cycles or page refreshes.
 * Clears automatically when the browser tab is closed.
 *
 * @param {number} orderId - The ID of the order to persist as actioned.
 */
function saveActionedId(orderId) {
  const ids = getActionedIds();
  if (!ids.includes(orderId)) ids.push(orderId);
  sessionStorage.setItem('actionedOrders', JSON.stringify(ids));
}
