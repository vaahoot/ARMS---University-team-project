/**
 * @file Responsible for the admin panel.
 * @module admin
 */


/**
  * Function to check that the user attempting to log in is an admin.
  */
async function checkPermissions() {
  const savedUserString = localStorage.getItem("current_user");
  const waiterPanel = document.getElementById("waiterPanel");
  const basketIcon = document.getElementById("basketIcon");
  const basketDropdown = document.getElementById("dropdown");

  basketIcon.style.display = "none";
  basketDropdown.style.display = "none";

  waiterPanel.style.display = "none";

  if (savedUserString) {
    const user = JSON.parse(savedUserString);
    switch (user.permissions) {
      case "WAITER":
        break;
      case "ADMIN":
        break;
      default:
        window.location.href = "index.html";
    }
  } else {
    window.location.href = "index.html";
  }
}

/**
  * Function to get initials from a name.
  * @param {string} name Name to get initials from.
  */
function getInitials(name) {
  if (!name) return "U";
  const parts = name.split(" ");
  return parts.length > 1
    ? parts[0][0].toUpperCase() + parts[1][0].toUpperCase()
    : parts[0][0].toUpperCase();
}

/**
  * Function to choose the badge color.
  * @param {string} role Role of the user.
  */
function getBadgeStyle(role) {
  const roles = {
    'ADMIN': 'background: var(--role-admin-bg); color: var(--role-admin-text);',
    'WAITER': 'background: var(--role-waiter-bg); color: var(--role-waiter-text);',
    'KITCHEN': 'background: var(--role-kitchen-bg); color: var(--role-kitchen-text);',
    'MANAGER': 'background: var(--role-manager-bg); color: var(--role-manager-text);'
  };
  return roles[role] || roles['ADMIN'];
}

/**
  * Fucntion to load all staff from the database.
  */
async function loadUsers() {
  const currentUser = JSON.parse(localStorage.getItem('current_user'));
  const currentUserId = String(currentUser?.id);

  const response = await fetch('/users');
  const data = await response.json();

  const tbody = document.getElementById('usersTableBody');
  tbody.innerHTML = '';

  if (data._embedded) {
    const allUsers = [
      ...(data._embedded.waiters || []),
      ...(data._embedded.kitchenStaffs || []),
      ...(data._embedded.managers || []),
      ...(data._embedded.staffs || []),
      ...(data._embedded.users || [])
    ];

    allUsers.forEach(user => {
      const updateUrl = user._links.self.href;
      const urlParts = updateUrl.split('/');
      const userId = urlParts[urlParts.length - 1];

      const isOtherAdmin = user.permissions === 'ADMIN' && userId !== currentUserId;
      const disabled = isOtherAdmin ? 'disabled' : '';

      const initials = getInitials(user.name);
      const badgeStyle = getBadgeStyle(user.permissions);

      const row = `
                <tr>
                    <td style="color: var(--text-muted); font-size: 0.85rem;">#${userId}</td>
                    <td>
                        <div class="user-info">
                            <div class="avatar-circle">${initials}</div>
                            <span>${user.name}</span>
                        </div>
                    </td>
                    <td>
                        <span id="role-text-${userId}" class="role-badge" style="${badgeStyle}">
                            ${user.permissions}
                        </span>
                    </td>
                    <td>
                        <div class="controls-cell">
                            <select id="role-select-${userId}" ${disabled}>
                                <option value="WAITER" ${user.permissions === 'WAITER' ? 'selected' : ''}>Waiter</option>
                                <option value="KITCHEN" ${user.permissions === 'KITCHEN' ? 'selected' : ''}>Kitchen</option>
                                <option value="MANAGER" ${user.permissions === 'MANAGER' ? 'selected' : ''}>Manager</option>
                                <option value="ADMIN" ${user.permissions === 'ADMIN' ? 'selected' : ''}>Admin</option>
                            </select>
                            <button onclick="updateRole('${userId}', '${updateUrl}')" ${disabled}>Save</button>
                            <button class="remove-btn" onclick="removeUser('${userId}', '${user.name}')" ${disabled}>Remove</button>
                        </div>
                    </td>
                </tr>
            `;
      tbody.innerHTML += row;
    });
  } else {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No users found in the system.</td></tr>';
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  checkPermissions();
  await loadUsers();
});


/**
  * Function to open the staff registration modal.
  */
function openRegisterModal() {
  document.getElementById('staffRegisterModal').classList.add('active');
}

/**
  * Function to close the staff registration modal.
  */
function closeRegisterModal() {
  document.getElementById('staffRegisterModal').classList.remove('active');
  document.getElementById('registerForm').reset();
  const msg = document.getElementById('register-msg');
  msg.textContent = '';
  msg.className = 'register-msg';
}

/**
  * Function to close the registration modal if the user presses outside of it.
  */
function closeOnOverlay(event) {
  if (event.target === document.getElementById('staffRegisterModal')) {
    closeRegisterModal();
  }
}

/**
  * Function to register a new staff.
  * @param {event} event The event sent by the form.
  */
async function registerStaff(event) {
  event.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const permissions = document.getElementById('reg-role').value;
  const msg = document.getElementById('register-msg');

  try {
    const response = await fetch('/user/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, permissions })
    });

    if (response.ok) {
      closeRegisterModal();
      location.reload();
    } else {
      const text = await response.text();
      msg.textContent = text || 'Registration failed.';
      msg.className = 'register-msg error';
    }
  } catch (error) {
    msg.textContent = 'Network error. Could not reach the server.';
    msg.className = 'register-msg error';
  }
}

/**
  * Function to remove the staff from the database.
  * @param {number} userId ID of the user to be removed.
  * @param {string} name Name of the user to be removed.
  */
async function removeUser(userId, name) {
  if (!confirm(`Are you sure you want to remove ${name}? This cannot be undone.`)) return;

  try {
    const response = await fetch(`/users/${userId}`, { method: 'DELETE' });
    if (response.ok) {
      await loadUsers();
    } else {
      alert('Failed to remove user. Check server logs.');
    }
  } catch (error) {
    console.error('Error removing user:', error);
    alert('Network error. Could not reach the server.');
  }
}

/**
  * Function to update permissions of a staff member.
  * @param {number} userId ID of the user to be updated.
  * @param updateUrl API endpoint url to use.
  */
async function updateRole(userId, updateUrl) {
  const newRole = document.getElementById(`role-select-${userId}`).value;

  try {
    const response = await fetch(`/user/changeRole/${userId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ permissions: newRole })
    });

    if (response.ok) {
      const badgeElement = document.getElementById(`role-text-${userId}`);
      badgeElement.textContent = newRole;

      badgeElement.style = getBadgeStyle(newRole);
    } else {
      alert("Failed to update role. Check server logs.");
    }
  } catch (error) {
    console.error("Error updating role:", error);
    alert("Critical network error. Could not reach the server.");
  }
}
