/**
 * waiteralert.js
 * Handles all alert display and resolution logic.
 * Polls /alert/pending every 15 seconds.
 * Managers see all alerts; waiters see only their own.
 */

const sound = document.getElementById('ding');

let alertCache = [];
let previousAlertIds = new Set();

// ── Helpers ────────────────────────────────────────────────────────

function getWaitTime(time) {
  const seconds = Math.floor((Date.now() - new Date(time)) / 1000);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins + ':' + String(secs).padStart(2, '0');
}

function alertLabel(type) {
  switch (type) {
    case 'CALL_WAITER': return '<i class="fas fa-bell"></i> Customer requesting assistance';
    case 'ORDER':       return '<i class="fas fa-utensils"></i> New order placed';
    case 'EMERGENCY':   return '<i class="fas fa-exclamation-circle"></i> Emergency';
    default:            return type;
  }
}

function alertTypeClass(type) {
  switch (type) {
    case 'EMERGENCY':   return 'alert-emergency';
    case 'ORDER':       return 'alert-order';
    case 'CALL_WAITER': return 'alert-call';
    default:            return '';
  }
}

function formatTime(isoString) {
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
}

// ── Resolve ────────────────────────────────────────────────────────

window.resolveAlert = function(alertId) {
  fetch('/alert/' + alertId + '/resolve', { method: 'PUT' })
  .then(function(res) {
    if (res.ok) {
      alertCache = alertCache.filter(function(a) { return a.id !== alertId; });
      renderAlerts(alertCache);
    } else {
      alert('Could not resolve alert.');
    }
  })
  .catch(function(err) {
    console.error('Resolve error:', err);
  });
};

// ── Render ─────────────────────────────────────────────────────────

function renderAlerts(alerts) {
  const container = document.getElementById('alerts');
  const badge     = document.getElementById('alert-count-badge');

  if (badge) {
    if (alerts.length > 0) {
      badge.textContent = alerts.length;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  if (alerts.length === 0) {
    container.innerHTML = '<div class="alertBox"><p>No pending alerts.</p></div>';
    return;
  }

  var html = '';
  alerts.forEach(function(alert) {
    const isLate    = (Date.now() - new Date(alert.time)) > 120000;
    const tableId   = alert.table ? alert.table.id : '?';
    const waitTime  = getWaitTime(alert.time);
    const typeClass = alertTypeClass(alert.type);

    html +=
      '<div class="alertBox ' + (isLate ? 'late ' : '') + typeClass + '" id="alert-' + alert.id + '">' +
        '<h1>Table ' + tableId + '</h1>' +
        '<h3>' + alertLabel(alert.type) + '</h3>' +
        '<p>Status: ' + (alert.status || 'Pending') + '</p>' +
        '<p>Time: ' + formatTime(alert.time) + '</p>' +
        '<p class="waitTime">Elapsed: ' + waitTime + '</p>' +
        '<button onclick="resolveAlert(' + alert.id + ')"><i class="fas fa-check"></i> Resolve</button>' +
      '</div>';
  });

  container.innerHTML = html;
}

// ── Load ───────────────────────────────────────────────────────────

function loadAlerts() {
  const savedUserString = localStorage.getItem('current_user');
  if (!savedUserString) {
    window.location.href = 'index.html';
    return;
  }
  const user = JSON.parse(savedUserString);
  if (user.permissions !== 'WAITER' && user.permissions !== 'ADMIN' && user.permissions !== 'MANAGER') {
    window.location.href = 'index.html';
    return;
  }

  fetch('/alert/pending')
  .then(function(res) {
    if (!res.ok) throw new Error('Failed to fetch alerts');
    return res.json();
  })
  .then(function(alerts) {
    // Play sound if new alerts have appeared
    const currentIds = new Set(alerts.map(function(a) { return a.id; }));
    if (currentIds.size > previousAlertIds.size) {
      if (sound) {
        sound.currentTime = 0;
        sound.play();
      }
    }
    previousAlertIds = currentIds;

    // Waiters only see alerts assigned to their table's waiter
    if (user.permissions === 'WAITER') {
      alerts = alerts.filter(function(a) {
        return !a.waiter || a.waiter.id === user.id;
      });
    }

    // Sort oldest first
    alerts.sort(function(a, b) { return new Date(a.time) - new Date(b.time); });
    alertCache = alerts;
    renderAlerts(alerts);
  })
  .catch(function(err) {
    console.error('Alert load error:', err);
    const container = document.getElementById('alerts');
    if (container) container.innerHTML = '<div class="alertBox"><p>Could not load alerts.</p></div>';
  });
}

// ── Tick: update elapsed times every second ────────────────────────

setInterval(function() {
  document.querySelectorAll('.waitTime').forEach(function(el, i) {
    const alert = alertCache[i];
    if (!alert) return;
    el.textContent = 'Elapsed: ' + getWaitTime(alert.time);
  });
}, 1000);

// ── Init ───────────────────────────────────────────────────────────

loadAlerts();
setInterval(loadAlerts, 15000);