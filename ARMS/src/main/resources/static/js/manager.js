(function() {
  var u = localStorage.getItem('current_user');
  if (!u || JSON.parse(u).permissions !== 'ADMIN') {
    window.location.href = 'index.html';
  }
})();

/**
 * manager.js — Manager Menu Control Panel
 */

const API_BASE   = '/menuItem';
const LOAD_URL   = '/menuItem/all';
const CREATE_URL = '/menuItem/create';
const MIN_MARGIN = 0.60;

// ── State
let allItems = [];
let editingItemId = null;

// ── DOM References 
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

// ── Helpers

// Returns profit margin as a decimal: (price - cost) / price
// e.g. price=10, cost=4 → margin = 0.60 (60%)
function calcMargin(price, cost) {
  if (!price || price <= 0) return null;
  return (price - cost) / price;
}

// Returns markup as a decimal: (price - cost) / cost
// e.g. price=10, cost=4 → markup = 1.50 (150%)
function calcMarkup(price, cost) {
  if (!cost || cost <= 0) return null;
  return (price - cost) / cost;
}

function formatMargin(margin, markup) {
  if (margin === null) return '—';
  return (markup * 100).toFixed(1) + '% markup / ' + (margin * 100).toFixed(1) + '% margin';
}

function marginClass(m) {
  if (m === null) return '';
  if (m >= MIN_MARGIN) return m >= 1.0 ? 'good' : 'warn';
  return 'bad';
}

// Minimum price to achieve MIN_MARGIN (60%) given a cost
// margin = (price - cost) / price  →  price = cost / (1 - margin)
function minPrice(cost) {
  if (!cost || cost <= 0) return 0;
  return Math.ceil((cost / (1 - MIN_MARGIN)) * 100) / 100;
}

function showNotification(msg, isError) {
  notification.textContent = msg;
  notification.style.background = isError ? '#c0392b' : '#2c3e2f';
  notification.classList.remove('hidden');
  setTimeout(function() { notification.classList.add('hidden'); }, 3000);
}

// ── Render
function clearContainers() {
  Object.values(containers).forEach(function(c) { if (c) c.innerHTML = ''; });
}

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

// ── Modal: Open / Close 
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

function openAddModal() {
  editingItemId = null;
  modalTitle.textContent = 'Add New Item';
  deleteBtn.classList.add('hidden');
  modalError.classList.add('hidden');
  itemForm.reset();
  updateMarginIndicator();
  itemModalOverlay.classList.remove('hidden');
}

function closeItemModal() {
  itemModalOverlay.classList.add('hidden');
  modalError.classList.add('hidden');
}

// ── Live Margin Indicator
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

// ── Save Item 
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

  var url    = editingItemId ? (API_BASE + '/' + editingItemId + '/update') : CREATE_URL;
  var method = editingItemId ? 'PUT' : 'POST';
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

// ── Delete Item 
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

// ── Margin Audit
document.getElementById('auditBtn').addEventListener('click', function() {
  openAuditModal();
});

document.getElementById('auditCloseBtn').addEventListener('click', function() {
  auditModalOverlay.classList.add('hidden');
});

auditModalOverlay.addEventListener('click', function(e) {
  if (e.target === auditModalOverlay) auditModalOverlay.classList.add('hidden');
});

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
      var isBad = margin !== null && margin < MIN_MARGIN;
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

// ── Load Menu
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

// ── Button Listeners
document.getElementById('addItemBtn').addEventListener('click', openAddModal);
document.getElementById('modalCloseBtn').addEventListener('click', closeItemModal);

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

// ── Init
loadMenu();