/**
 * @fileoverview Manager Menu Control Panel
 * Handles menu item CRUD operations and profit margin enforcement for the manager panel.
 * All price changes are validated against a minimum 60% profit margin before saving.
 * @module manager
 */

(function() {
  var u = localStorage.getItem('current_user');
  if (!u || (JSON.parse(u).permissions !== 'MANAGER' && JSON.parse(u).permissions !== 'ADMIN')) {
    window.location.href = 'index.html';
  }
})();

/** @constant {string} Base URL for single menu item operations. */
const API_BASE   = '/menuItem';

/** @constant {string} URL to fetch all menu items. */
const LOAD_URL   = '/menuItem/all';

/** @constant {string} URL to create a new menu item. */
const CREATE_URL = '/menuItem/create';

/**
 * @constant {number} Minimum acceptable profit margin as a decimal.
 * 0.60 = 60%. Prices below this threshold are rejected.
 */
const MIN_MARGIN = 0.60;

// ── State ──────────────────────────────────────────────────────────

/** @type {Array<Object>} Cache of all menu items currently loaded from the server. */
let allItems = [];

/** @type {number|null} The ID of the menu item currently being edited, or null if adding a new item. */
let editingItemId = null;

// ── DOM References ─────────────────────────────────────────────────

/**
 * @type {Object.<string, HTMLElement>} Map of category names to their container elements.
 */
const containers = {
  Starter: document.getElementById('starters-container'),
  Main:    document.getElementById('mains-container'),
  Dessert: document.getElementById('desserts-container'),
  Drink:   document.getElementById('drinks-container'),
};

const itemModalOverlay  = document.getElementById('item-modal-overlay');
const auditModalOverlay = document.getElementById('audit-modal-overlay');
const modalTitle        = document.getElementById('modal-title');
const itemForm          = document.getElementById('item-form');
const modalError        = document.getElementById('modal-error');
const deleteBtn         = document.getElementById('deleteItemBtn');
const marginValueEl     = document.getElementById('margin-value');
const marginBanner      = document.getElementById('margin-warning-banner');
const marginBannerText  = document.getElementById('margin-warning-text');
const notification      = document.getElementById('manager-notification');

// ── Helpers ────────────────────────────────────────────────────────

/**
 * Calculates the profit margin for a given price and cost.
 * Formula: (price - cost) / price
 *
 * @param {number} price - The selling price of the item.
 * @param {number} cost - The production cost of the item.
 * @returns {number|null} The profit margin as a decimal (e.g. 0.6 = 60%), or null if price is invalid.
 */
function calcMargin(price, cost) {
  if (!price || price <= 0) return null;
  return (price - cost) / price;
}

/**
 * Calculates the markup percentage for a given price and cost.
 * Formula: (price - cost) / cost
 * Unlike margin, markup can exceed 100% (e.g. £1 cost sold at £10 = 900% markup).
 *
 * @param {number} price - The selling price of the item.
 * @param {number} cost - The production cost of the item.
 * @returns {number|null} The markup as a decimal (e.g. 1.5 = 150%), or null if cost is invalid.
 */
function calcMarkup(price, cost) {
  if (!cost || cost <= 0) return null;
  return (price - cost) / cost;
}

/**
 * Formats a margin and markup value into a human-readable string.
 *
 * @param {number|null} margin - The profit margin as a decimal.
 * @param {number|null} markup - The markup as a decimal.
 * @returns {string} Formatted string e.g. "150.0% markup / 60.0% margin", or "—" if null.
 */
function formatMargin(margin, markup) {
  if (margin === null) return '—';
  return (markup * 100).toFixed(1) + '% markup / ' + (margin * 100).toFixed(1) + '% margin';
}

/**
 * Returns the CSS class to apply to a margin badge based on the margin value.
 *
 * @param {number|null} m - The profit margin as a decimal.
 * @returns {string} One of 'good', 'warn', 'bad', or '' if null.
 */
function marginClass(m) {
  if (m === null) return '';
  if (m >= MIN_MARGIN) return m >= 1.0 ? 'good' : 'warn';
  return 'bad';
}

/**
 * Calculates the minimum selling price required to achieve the minimum profit margin.
 * Derived from: margin = (price - cost) / price → price = cost / (1 - margin)
 * Result is rounded up to the nearest penny.
 *
 * @param {number} cost - The production cost of the item.
 * @returns {number} The minimum price in pounds, rounded up to 2 decimal places.
 */
function minPrice(cost) {
  if (!cost || cost <= 0) return 0;
  return Math.ceil((cost / (1 - MIN_MARGIN)) * 100) / 100;
}

/**
 * Displays a temporary notification message at the bottom-right of the screen.
 *
 * @param {string} msg - The message to display.
 * @param {boolean} [isError=false] - If true, displays in red; otherwise displays in green.
 */
function showNotification(msg, isError) {
  notification.textContent = msg;
  notification.style.background = isError ? '#c0392b' : '#2c3e2f';
  notification.classList.remove('hidden');
  setTimeout(function() { notification.classList.add('hidden'); }, 3000);
}

// ── Render ─────────────────────────────────────────────────────────

/**
 * Clears all category container elements in preparation for re-rendering.
 */
function clearContainers() {
  Object.values(containers).forEach(function(c) { if (c) c.innerHTML = ''; });
}

/**
 * Renders all menu items grouped by category into their respective containers.
 * Also updates the margin warning banner.
 *
 * @param {Array<Object>} items - Array of menu item objects from the server.
 */
function renderItems(items) {
  clearContainers();
  allItems = items;

  var byCategory = { Starter: [], Main: [], Dessert: [], Drink: [] };
  items.forEach(function(item) {
    var cat = item.category || 'Main';
    if (byCategory[cat]) byCategory[cat].push(item);
    else byCategory['Main'].push(item);
  });

  Object.entries(byCategory).forEach(function(entry) {
    var cat = entry[0];
    var catItems = entry[1];
    var container = containers[cat];
    if (!container) return;
    if (catItems.length === 0) {
      container.innerHTML = '<p style="color:#95a5a6;font-size:0.9rem;padding:10px 0;">No items in this category.</p>';
      return;
    }
    catItems.forEach(function(item) {
      container.appendChild(buildItemCard(item));
    });
  });

  checkMarginWarnings(items);
}

/**
 * Builds a DOM element representing a single menu item card with margin badge and edit button.
 *
 * @param {Object} item - The menu item object.
 * @param {number} item.id - The item's unique ID.
 * @param {string} item.name - The item's display name.
 * @param {number} item.price - The item's selling price.
 * @param {number} item.cost - The item's production cost.
 * @param {number} item.calories - The item's calorie count.
 * @param {number} item.prepTime - The item's preparation time in minutes.
 * @param {boolean} item.available - Whether the item is currently available.
 * @returns {HTMLElement} The constructed menu item div element.
 */
function buildItemCard(item) {
  var margin = calcMargin(item.price, item.cost);
  var markup = calcMarkup(item.price, item.cost);
  var mClass = marginClass(margin);
  var available = item.available ? 'Available' : '<span style="color:#e74c3c">Unavailable</span>';
  var imageFilename = item.name.toLowerCase().replaceAll(' ', '-');

  var div = document.createElement('div');
  div.className = 'menu-item';
  div.innerHTML =
    '<img src="/assets/foodImages/' + imageFilename + '.png" class="item-image" onerror="this.src=\'/assets/foodImages/placeholder.png\'">' +
    '<div class="item-left">' +
      '<h4 class="item-name">' + item.name + '</h4>' +
      '<p class="item-description">' + item.calories + ' kcal &bull; Prep: ' + item.prepTime + ' min &bull; ' + available + '</p>' +
    '</div>' +
    '<div class="item-price">£' + Number(item.price).toFixed(2) + '</div>' +
    '<div class="item-manager-controls">' +
      '<span class="margin-badge ' + mClass + '" style="flex-direction:column;gap:1px;padding:4px 8px;">' +
        '<span>' + (markup !== null ? (markup * 100).toFixed(1) + '% markup' : '—') + '</span>' +
        '<span style="font-weight:400;opacity:0.8;">' + (margin !== null ? (margin * 100).toFixed(1) + '% margin' : '') + '</span>' +
      '</span>' +
      '<button class="manager-edit-btn" data-id="' + item.id + '">' +
        '<i class="fas fa-edit"></i> Edit' +
      '</button>' +
    '</div>';

  div.querySelector('.manager-edit-btn').addEventListener('click', function() {
    openEditModal(item);
  });
  return div;
}

/**
 * Checks all items for margin violations and shows or hides the warning banner accordingly.
 *
 * @param {Array<Object>} items - Array of menu item objects to audit.
 */
function checkMarginWarnings(items) {
  var below = items.filter(function(i) {
    var m = calcMargin(i.price, i.cost);
    return m !== null && m < MIN_MARGIN;
  });
  if (below.length > 0) {
    marginBannerText.textContent = below.length + ' item(s) below 60% margin: ' +
      below.map(function(i) { return i.name; }).join(', ');
    marginBanner.classList.remove('hidden');
  } else {
    marginBanner.classList.add('hidden');
  }
}

// ── Modal: Open / Close ────────────────────────────────────────────

/**
 * Opens the edit modal pre-populated with the given item's data.
 *
 * @param {Object} item - The menu item to edit.
 */
function openEditModal(item) {
  editingItemId = item.id;
  modalTitle.textContent = 'Edit Item';
  deleteBtn.classList.remove('hidden');
  modalError.classList.add('hidden');

  document.getElementById('field-id').value          = item.id;
  document.getElementById('field-name').value        = item.name;
  document.getElementById('field-category').value    = item.category;
  document.getElementById('field-price').value       = item.price;
  document.getElementById('field-cost').value        = item.cost;
  document.getElementById('field-calories').value    = item.calories;
  document.getElementById('field-preptime').value    = item.prepTime;
  document.getElementById('field-available').checked = item.available;

  updateMarginIndicator();
  itemModalOverlay.classList.remove('hidden');
}

/**
 * Opens the edit modal in "add new item" mode with a blank form.
 */
function openAddModal() {
  editingItemId = null;
  modalTitle.textContent = 'Add New Item';
  deleteBtn.classList.add('hidden');
  modalError.classList.add('hidden');
  itemForm.reset();
  updateMarginIndicator();
  itemModalOverlay.classList.remove('hidden');
}

/**
 * Closes the edit/add item modal and clears any error messages.
 */
function closeItemModal() {
  itemModalOverlay.classList.add('hidden');
  modalError.classList.add('hidden');
}

// ── Live Margin Indicator ──────────────────────────────────────────

/**
 * Reads the current price and cost fields and updates the live margin indicator.
 * The indicator changes colour based on whether the margin meets the minimum threshold.
 */
function updateMarginIndicator() {
  var price  = parseFloat(document.getElementById('field-price').value);
  var cost   = parseFloat(document.getElementById('field-cost').value);
  var margin = calcMargin(price, cost);
  var markup = calcMarkup(price, cost);
  var cls    = marginClass(margin);

  if (margin === null) {
    marginValueEl.textContent = '—';
  } else {
    marginValueEl.textContent =
      (markup * 100).toFixed(1) + '% markup / ' + (margin * 100).toFixed(1) + '% margin';
  }
  marginValueEl.className = 'margin-value ' + cls;
}

document.getElementById('field-price').addEventListener('input', updateMarginIndicator);
document.getElementById('field-cost').addEventListener('input', updateMarginIndicator);

// ── Save Item ──────────────────────────────────────────────────────

/**
 * Handles form submission for both creating and updating menu items.
 * Validates that the price meets the minimum profit margin before sending to the server.
 * Uses PUT /menuItem/{id}/update for edits and POST /menuItem/create for new items.
 *
 * @listens itemForm#submit
 */
itemForm.addEventListener('submit', function(e) {
  e.preventDefault();
  modalError.classList.add('hidden');

  var price  = parseFloat(document.getElementById('field-price').value);
  var cost   = parseFloat(document.getElementById('field-cost').value);
  var margin = calcMargin(price, cost);
  var markup = calcMarkup(price, cost);

  if (margin !== null && margin < MIN_MARGIN) {
    var min = minPrice(cost);
    modalError.textContent = 'Price £' + price.toFixed(2) + ' gives only ' +
      formatMargin(margin, markup) +
      '. Minimum price for this cost is £' + min.toFixed(2) + '.';
    modalError.classList.remove('hidden');
    return;
  }

  var payload = {
    name:      document.getElementById('field-name').value.trim(),
    category:  document.getElementById('field-category').value,
    price:     price,
    cost:      cost,
    calories:  parseInt(document.getElementById('field-calories').value),
    prepTime:  parseInt(document.getElementById('field-preptime').value),
    available: document.getElementById('field-available').checked,
  };

  var url       = editingItemId ? (API_BASE + '/' + editingItemId + '/update') : CREATE_URL;
  var method    = editingItemId ? 'PUT' : 'POST';
  var itemName  = payload.name;
  var wasEditing = !!editingItemId;

  fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  .then(function(response) {
    if (!response.ok) {
      return response.text().then(function(t) { throw new Error(t || 'Server error'); });
    }
    return response.json();
  })
  .then(function() {
    closeItemModal();
    showNotification(wasEditing ? ('"' + itemName + '" updated.') : ('"' + itemName + '" added to menu.'));
    loadMenu();
  })
  .catch(function(err) {
    modalError.textContent = err.message || 'Failed to save item.';
    modalError.classList.remove('hidden');
  });
});

// ── Delete Item ────────────────────────────────────────────────────

/**
 * Handles deletion of the currently edited menu item after user confirmation.
 * Calls DELETE /menuItem/{id}/delete on the server.
 *
 * @listens deleteBtn#click
 */
deleteBtn.addEventListener('click', function() {
  if (!editingItemId) return;
  var item = allItems.find(function(i) { return i.id === editingItemId; });
  if (!confirm('Delete "' + (item ? item.name : 'this item') + '"? This cannot be undone.')) return;

  fetch(API_BASE + '/' + editingItemId + '/delete', { method: 'DELETE' })
  .then(function(response) {
    if (!response.ok) throw new Error('Delete failed');
    closeItemModal();
    showNotification('"' + (item ? item.name : 'Item') + '" removed from menu.');
    loadMenu();
  })
  .catch(function() {
    modalError.textContent = 'Failed to delete item.';
    modalError.classList.remove('hidden');
  });
});

// ── Margin Audit ───────────────────────────────────────────────────

document.getElementById('auditBtn').addEventListener('click', function() {
  openAuditModal();
});

document.getElementById('auditCloseBtn').addEventListener('click', function() {
  auditModalOverlay.classList.add('hidden');
});

auditModalOverlay.addEventListener('click', function(e) {
  if (e.target === auditModalOverlay) auditModalOverlay.classList.add('hidden');
});

/**
 * Opens the margin audit modal and renders a full table of all items
 * showing their markup, margin, and minimum required price.
 * Items below the minimum margin are highlighted in the table.
 */
function openAuditModal() {
  var auditContent = document.getElementById('audit-content');
  auditContent.innerHTML = '<p class="audit-loading"><i class="fas fa-spinner fa-spin"></i> Loading audit...</p>';
  auditModalOverlay.classList.remove('hidden');

  var items = allItems;
  var below = items.filter(function(i) {
    var m = calcMargin(i.price, i.cost);
    return m !== null && m < MIN_MARGIN;
  });
  var ok = items.filter(function(i) {
    var m = calcMargin(i.price, i.cost);
    return m !== null && m >= MIN_MARGIN;
  });

  var html =
    '<div class="audit-summary">' +
      '<div class="audit-stat"><span class="audit-stat-number">' + items.length + '</span><span class="audit-stat-label">Total Items</span></div>' +
      '<div class="audit-stat"><span class="audit-stat-number good">' + ok.length + '</span><span class="audit-stat-label">Above Margin</span></div>' +
      '<div class="audit-stat"><span class="audit-stat-number ' + (below.length > 0 ? 'bad' : 'good') + '">' + below.length + '</span><span class="audit-stat-label">Below Margin</span></div>' +
    '</div>';

  if (below.length === 0) {
    html += '<div class="audit-all-good"><i class="fas fa-check-circle"></i> All items meet the 60% minimum profit margin.</div>';
  } else {
    html += '<table class="audit-table"><thead><tr><th>Item</th><th>Price</th><th>Cost</th><th>Markup</th><th>Margin</th><th>Min Price</th></tr></thead><tbody>';
    items.forEach(function(item) {
      var margin = calcMargin(item.price, item.cost);
      var markup = calcMarkup(item.price, item.cost);
      var isBad  = margin !== null && margin < MIN_MARGIN;
      html +=
        '<tr class="' + (isBad ? 'below-margin' : '') + '">' +
          '<td>' + item.name + '</td>' +
          '<td>£' + Number(item.price).toFixed(2) + '</td>' +
          '<td>£' + Number(item.cost).toFixed(2) + '</td>' +
          '<td>' + (markup !== null ? (markup * 100).toFixed(1) + '%' : '—') + '</td>' +
          '<td><span class="margin-badge ' + marginClass(margin) + '">' + (margin !== null ? (margin * 100).toFixed(1) + '%' : '—') + '</span></td>' +
          '<td>' + (isBad ? '£' + minPrice(item.cost).toFixed(2) : '—') + '</td>' +
        '</tr>';
    });
    html += '</tbody></table>';
  }

  auditContent.innerHTML = html;
}

// ── Load Menu ──────────────────────────────────────────────────────

/**
 * Fetches all menu items from the server and renders them into the page.
 * Called on page load and after any create, update, or delete operation.
 */
function loadMenu() {
  fetch(LOAD_URL)
  .then(function(res) {
    if (!res.ok) throw new Error('Failed to load menu');
    return res.json();
  })
  .then(function(items) {
    renderItems(items);
  })
  .catch(function(err) {
    console.error('Menu load error:', err);
    showNotification('Could not load menu items.', true);
  });
}

// ── Button Listeners ───────────────────────────────────────────────

document.getElementById('addItemBtn').addEventListener('click', openAddModal);
document.getElementById('modalCloseBtn').addEventListener('click', closeItemModal);

/**
 * Sets the price field to the minimum price required for the 60% profit margin
 * based on the currently entered cost value.
 *
 * @listens setMinPriceBtn#click
 */
document.getElementById('setMinPriceBtn').addEventListener('click', function() {
  var cost = parseFloat(document.getElementById('field-cost').value);
  if (!cost || cost <= 0) {
    alert('Enter a cost first.');
    return;
  }
  var min = minPrice(cost);
  document.getElementById('field-price').value = min.toFixed(2);
  updateMarginIndicator();
});

itemModalOverlay.addEventListener('click', function(e) {
  if (e.target === itemModalOverlay) closeItemModal();
});

// ── Init ───────────────────────────────────────────────────────────

loadMenu();