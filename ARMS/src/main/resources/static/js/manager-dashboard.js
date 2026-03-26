/**
 * @fileoverview Manager Operations Dashboard
 * Fetches live data from the /manager/* endpoints and renders four panels:
 * table status, service alerts, order pipeline, and staff roster.
 * Auto-refreshes every 30 seconds. Restricted to MANAGER and ADMIN users.
 * @module manager-dashboard
 */

(function() {
  var u = localStorage.getItem('current_user');
  if (!u || (JSON.parse(u).permissions !== 'MANAGER' && JSON.parse(u).permissions !== 'ADMIN')) {
    window.location.href = 'index.html';
  }
})();

/**
 * @constant {number} Interval in milliseconds between automatic dashboard refreshes.
 */
var REFRESH_INTERVAL = 30000;

// ── Notification ───────────────────────────────────────────────────

/**
 * Displays a temporary notification message at the bottom-right of the screen.
 *
 * @param {string} msg - The message to display.
 */
function showNotification(msg) {
  var n = document.getElementById('manager-notification');
  n.textContent = msg;
  n.classList.remove('hidden');
  setTimeout(function() { n.classList.add('hidden'); }, 3000);
}

// ── KPI Updates ────────────────────────────────────────────────────

/**
 * Updates a KPI card's displayed value by element ID.
 *
 * @param {string} id - The DOM element ID of the KPI number span.
 * @param {string|number} value - The value to display.
 */
function setKpi(id, value) {
  var el = document.getElementById(id);
  if (el) el.textContent = value;
}

// ── Tables Panel ───────────────────────────────────────────────────

/**
 * Renders the table status grid. Each table card is colour-coded by its current order status.
 * Also updates the "Active Tables" KPI counter.
 *
 * @param {Array<Object>} tables - Array of table summary objects from /manager/tables.
 * @param {number} tables[].id - The table number.
 * @param {string} tables[].orderStatus - The current order status, or "No Order" if idle.
 * @param {string} tables[].waiter - The name of the assigned waiter, or "Unassigned".
 */
function renderTables(tables) {
  var grid = document.getElementById('table-grid');
  if (!tables || tables.length === 0) {
    grid.innerHTML = '<p class="panel-loading">No tables found.</p>';
    setKpi('kpi-active-tables', 0);
    return;
  }

  var activeTables = 0;
  var html = '';

  tables.forEach(function(t) {
    var status = (t.orderStatus || 'No Order').toLowerCase().replace(/_/g, '-');
    var cssStatus = 'status-' + status.replace(/ /g, '-');
    if (t.orderStatus && t.orderStatus !== 'No Order') activeTables++;

    html +=
      '<div class="table-card ' + cssStatus + '">' +
        '<span class="table-number">' + t.id + '</span>' +
        '<span class="table-status-label">' + (t.orderStatus || 'Free') + '</span>' +
        '<span class="table-waiter">' + (t.waiter || 'Unassigned') + '</span>' +
      '</div>';
  });

  grid.innerHTML = html;
  setKpi('kpi-active-tables', activeTables);
}

// ── Alerts Panel ───────────────────────────────────────────────────

/**
 * Returns the appropriate Font Awesome icon HTML for a given alert type.
 *
 * @param {string|null} type - The alert type string (e.g. 'BILL_REQUEST').
 * @returns {string} An HTML string containing a Font Awesome icon element.
 */
function alertIcon(type) {
  if (!type) return '<i class="fas fa-info-circle alert-icon"></i>';
  var t = type.toUpperCase();
  if (t === 'BILL_REQUEST')    return '<i class="fas fa-file-invoice-dollar alert-icon"></i>';
  if (t === 'SERVICE_REQUEST') return '<i class="fas fa-concierge-bell alert-icon"></i>';
  if (t === 'HELP_REQUEST')    return '<i class="fas fa-exclamation-circle alert-icon"></i>';
  return '<i class="fas fa-bell alert-icon"></i>';
}

/**
 * Converts a snake_case alert type string into a human-readable title-case label.
 * e.g. "BILL_REQUEST" → "Bill Request"
 *
 * @param {string|null} type - The alert type string.
 * @returns {string} A formatted, human-readable label.
 */
function formatAlertType(type) {
  if (!type) return 'Alert';
  return type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, function(c) { return c.toUpperCase(); });
}

/**
 * Formats an ISO date string into a short HH:MM time string.
 *
 * @param {string|null} isoString - An ISO 8601 date string.
 * @returns {string} A formatted time string (e.g. "14:32"), or empty string if null.
 */
function formatTime(isoString) {
  if (!isoString) return '';
  var d = new Date(isoString);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Renders the service alerts panel. Shows all unresolved alerts with type, table, and time.
 * Also updates the alert count badge and "Open Alerts" KPI counter.
 *
 * @param {Array<Object>} alerts - Array of alert objects from /manager/alerts.
 * @param {string} alerts[].type - The alert type (e.g. 'CALL_WAITER', 'EMERGENCY').
 * @param {number} alerts[].tableId - The ID of the table that raised the alert.
 * @param {string} alerts[].time - ISO timestamp of when the alert was created.
 * @param {string} alerts[].status - Current status of the alert (e.g. 'Pending').
 */
function renderAlerts(alerts) {
  var list  = document.getElementById('alerts-list');
  var badge = document.getElementById('alert-count-badge');

  if (!alerts || alerts.length === 0) {
    list.innerHTML =
      '<div class="no-alerts">' +
        '<i class="fas fa-check-circle"></i>' +
        'No outstanding alerts' +
      '</div>';
    badge.textContent = '0';
    setKpi('kpi-open-alerts', 0);
    return;
  }

  badge.textContent = alerts.length;
  setKpi('kpi-open-alerts', alerts.length);

  var html = '';
  alerts.forEach(function(a) {
    var typeClass = 'type-' + (a.type || 'UNKNOWN');
    html +=
      '<div class="alert-item ' + typeClass + '">' +
        alertIcon(a.type) +
        '<div class="alert-body">' +
          '<span class="alert-type-text">' + formatAlertType(a.type) + '</span>' +
          '<span class="alert-meta">Table ' + (a.tableId || '?') + ' &bull; ' + formatTime(a.time) + ' &bull; ' + (a.status || '') + '</span>' +
        '</div>' +
      '</div>';
  });

  list.innerHTML = html;
}

// ── Order Pipeline Panel ───────────────────────────────────────────

/**
 * @typedef {Object} PipelineStatus
 * @property {string} key - The OrderStatus enum value (e.g. 'PENDING').
 * @property {string} label - The human-readable label to display.
 * @property {string} dot - The CSS class for the coloured status dot.
 */

/**
 * @constant {Array<PipelineStatus>} Ordered list of order statuses to display in the pipeline.
 */
var PIPELINE_STATUSES = [
  { key: 'PENDING',   label: 'Pending',   dot: 'dot-pending' },
  { key: 'SENT',      label: 'Sent',      dot: 'dot-sent' },
  { key: 'PREPARING', label: 'Preparing', dot: 'dot-preparing' },
  { key: 'READY',     label: 'Ready',     dot: 'dot-ready' },
  { key: 'DELIVERED', label: 'Delivered', dot: 'dot-delivered' },
  { key: 'CANCELLED', label: 'Cancelled', dot: 'dot-cancelled' },
];

/**
 * Renders the order pipeline panel showing counts per order status and total revenue.
 * Also updates the "Pending Orders" and "Revenue Today" KPI counters.
 *
 * @param {Object} summary - Order summary object from /manager/orders/summary.
 * @param {Object.<string, number>} summary.statusCounts - Map of OrderStatus → count.
 * @param {number} summary.totalRevenue - Total revenue from all delivered orders.
 * @param {number} summary.deliveredCount - Number of delivered orders.
 */
function renderOrders(summary) {
  var pipeline = document.getElementById('order-pipeline');
  if (!summary) {
    pipeline.innerHTML = '<p class="panel-loading">No data.</p>';
    return;
  }

  var counts = summary.statusCounts || {};
  var pendingCount = (counts['PENDING'] || 0) + (counts['SENT'] || 0) + (counts['PREPARING'] || 0) + (counts['READY'] || 0);
  setKpi('kpi-pending-orders', pendingCount);
  setKpi('kpi-revenue-val', '£' + Number(summary.totalRevenue || 0).toFixed(2));

  var html = '';
  PIPELINE_STATUSES.forEach(function(s) {
    var count = counts[s.key] || 0;
    html +=
      '<div class="pipeline-row">' +
        '<span class="pipeline-label">' +
          '<span class="pipeline-dot ' + s.dot + '"></span>' +
          s.label +
        '</span>' +
        '<span class="pipeline-count">' + count + '</span>' +
      '</div>';
  });

  html +=
    '<div class="revenue-row">' +
      '<span class="revenue-label"><i class="fas fa-check-circle"></i> Total Revenue</span>' +
      '<span class="revenue-value">£' + Number(summary.totalRevenue || 0).toFixed(2) + '</span>' +
    '</div>';

  pipeline.innerHTML = html;
}

// ── Staff Panel ────────────────────────────────────────────────────

/**
 * Generates initials from a full name string.
 * Uses the first letter of the first and last word.
 *
 * @param {string|null} name - The full name of the staff member.
 * @returns {string} A 1–2 character initials string, or '?' if name is null.
 */
function initials(name) {
  if (!name) return '?';
  var parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Renders the staff roster panel showing all waiters and kitchen staff.
 * Each staff member is displayed with their initials avatar and role badge.
 *
 * @param {Array<Object>} staff - Array of staff summary objects from /manager/staff.
 * @param {number} staff[].id - The staff member's user ID.
 * @param {string} staff[].name - The staff member's full name.
 * @param {string} staff[].role - The staff member's role ('WAITER' or 'KITCHEN').
 */
function renderStaff(staff) {
  var list = document.getElementById('staff-list');
  if (!staff || staff.length === 0) {
    list.innerHTML = '<p class="panel-loading" style="color:#8a8278;">No staff found.</p>';
    return;
  }

  var html = '';
  staff.forEach(function(s) {
    var roleClass = 'role-' + (s.role || 'UNKNOWN');
    html +=
      '<div class="staff-item ' + roleClass + '">' +
        '<div class="staff-avatar">' + initials(s.name) + '</div>' +
        '<div>' +
          '<span class="staff-name">' + (s.name || 'Unknown') + '</span>' +
        '</div>' +
        '<span class="staff-role-badge">' + (s.role || '') + '</span>' +
      '</div>';
  });

  list.innerHTML = html;
}

// ── Load Dashboard ─────────────────────────────────────────────────

/**
 * Fetches all four dashboard data sources and renders each panel independently.
 * Endpoints used:
 *  - GET /manager/tables          → table status grid
 *  - GET /manager/alerts          → active service alerts
 *  - GET /manager/orders/summary  → order pipeline and revenue
 *  - GET /manager/staff           → staff roster
 * Each fetch fails independently so one panel error does not block the others.
 */
function loadDashboard() {
  fetch('/manager/tables')
  .then(function(r) { return r.ok ? r.json() : Promise.reject('tables failed'); })
  .then(function(data) { renderTables(data); })
  .catch(function(e) {
    console.error('Tables error:', e);
    document.getElementById('table-grid').innerHTML = '<p class="panel-loading">Could not load tables.</p>';
  });

  fetch('/manager/alerts')
  .then(function(r) { return r.ok ? r.json() : Promise.reject('alerts failed'); })
  .then(function(data) { renderAlerts(data); })
  .catch(function(e) {
    console.error('Alerts error:', e);
    document.getElementById('alerts-list').innerHTML = '<p class="panel-loading">Could not load alerts.</p>';
  });

  fetch('/manager/orders/summary')
  .then(function(r) { return r.ok ? r.json() : Promise.reject('orders failed'); })
  .then(function(data) { renderOrders(data); })
  .catch(function(e) {
    console.error('Orders error:', e);
    document.getElementById('order-pipeline').innerHTML = '<p class="panel-loading">Could not load orders.</p>';
  });

  fetch('/manager/staff')
  .then(function(r) { return r.ok ? r.json() : Promise.reject('staff failed'); })
  .then(function(data) { renderStaff(data); })
  .catch(function(e) {
    console.error('Staff error:', e);
    document.getElementById('staff-list').innerHTML = '<p class="panel-loading">Could not load staff.</p>';
  });
}

// ── Init ───────────────────────────────────────────────────────────

/**
 * Triggers a manual dashboard refresh and shows a confirmation notification.
 *
 * @listens refreshBtn#click
 */
document.getElementById('refreshBtn').addEventListener('click', function() {
  loadDashboard();
  showNotification('Dashboard refreshed.');
});

loadDashboard();
setInterval(loadDashboard, REFRESH_INTERVAL);