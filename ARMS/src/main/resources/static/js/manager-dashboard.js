(function() {
  var u = localStorage.getItem('current_user');
  if (!u || JSON.parse(u).permissions !== 'ADMIN') {
    window.location.href = 'index.html';
  }
})();

/**
 * manager-dashboard.js
 * Fetches live data from /manager/* endpoints and renders the dashboard.
 * Auto-refreshes every 30 seconds.
 */

var REFRESH_INTERVAL = 30000;

// ── Notification ───────────────────────────────────────────────────
function showNotification(msg) {
  var n = document.getElementById('manager-notification');
  n.textContent = msg;
  n.classList.remove('hidden');
  setTimeout(function() { n.classList.add('hidden'); }, 3000);
}

// ── KPI Updates ────────────────────────────────────────────────────
function setKpi(id, value) {
  var el = document.getElementById(id);
  if (el) el.textContent = value;
}

// ── Tables Panel ───────────────────────────────────────────────────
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
function alertIcon(type) {
  if (!type) return '<i class="fas fa-info-circle alert-icon"></i>';
  var t = type.toUpperCase();
  if (t === 'BILL_REQUEST')    return '<i class="fas fa-file-invoice-dollar alert-icon"></i>';
  if (t === 'SERVICE_REQUEST') return '<i class="fas fa-concierge-bell alert-icon"></i>';
  if (t === 'HELP_REQUEST')    return '<i class="fas fa-exclamation-circle alert-icon"></i>';
  return '<i class="fas fa-bell alert-icon"></i>';
}

function formatAlertType(type) {
  if (!type) return 'Alert';
  return type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, function(c) { return c.toUpperCase(); });
}

function formatTime(isoString) {
  if (!isoString) return '';
  var d = new Date(isoString);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function renderAlerts(alerts) {
  var list = document.getElementById('alerts-list');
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

// ── Orders Pipeline Panel ──────────────────────────────────────────
var PIPELINE_STATUSES = [
  { key: 'PENDING',   label: 'Pending',   dot: 'dot-pending' },
  { key: 'SENT',      label: 'Sent',      dot: 'dot-sent' },
  { key: 'PREPARING', label: 'Preparing', dot: 'dot-preparing' },
  { key: 'READY',     label: 'Ready',     dot: 'dot-ready' },
  { key: 'DELIVERED', label: 'Delivered', dot: 'dot-delivered' },
  { key: 'CANCELLED', label: 'Cancelled', dot: 'dot-cancelled' },
];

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
function initials(name) {
  if (!name) return '?';
  var parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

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

// ── Fetch All Dashboard Data ───────────────────────────────────────
function loadDashboard() {
  // Tables
  fetch('/manager/tables')
  .then(function(r) { return r.ok ? r.json() : Promise.reject('tables failed'); })
  .then(function(data) { renderTables(data); })
  .catch(function(e) { 
    console.error('Tables error:', e);
    document.getElementById('table-grid').innerHTML = '<p class="panel-loading">Could not load tables.</p>';
  });

  // Alerts
  fetch('/manager/alerts')
  .then(function(r) { return r.ok ? r.json() : Promise.reject('alerts failed'); })
  .then(function(data) { renderAlerts(data); })
  .catch(function(e) {
    console.error('Alerts error:', e);
    document.getElementById('alerts-list').innerHTML = '<p class="panel-loading">Could not load alerts.</p>';
  });

  // Orders summary
  fetch('/manager/orders/summary')
  .then(function(r) { return r.ok ? r.json() : Promise.reject('orders failed'); })
  .then(function(data) { renderOrders(data); })
  .catch(function(e) {
    console.error('Orders error:', e);
    document.getElementById('order-pipeline').innerHTML = '<p class="panel-loading">Could not load orders.</p>';
  });

  // Staff
  fetch('/manager/staff')
  .then(function(r) { return r.ok ? r.json() : Promise.reject('staff failed'); })
  .then(function(data) { renderStaff(data); })
  .catch(function(e) {
    console.error('Staff error:', e);
    document.getElementById('staff-list').innerHTML = '<p class="panel-loading">Could not load staff.</p>';
  });
}

// ── Init ───────────────────────────────────────────────────────────
document.getElementById('refreshBtn').addEventListener('click', function() {
  loadDashboard();
  showNotification('Dashboard refreshed.');
});



loadDashboard();
setInterval(loadDashboard, REFRESH_INTERVAL);
