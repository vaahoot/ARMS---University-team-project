async function checkPermissions() {
  const savedUserString = localStorage.getItem("current_user");
  const controlPanel = document.getElementById("controlPanel");
  const basketIcon = document.getElementById("basketIcon");
  const basketDropdown = document.getElementById("dropdown");

  basketIcon.style.display = "none";
  basketDropdown.style.display = "none";

  controlPanel.style.display = "none";

  if(savedUserString) {
    const user = JSON.parse(savedUserString);
    switch(user.permissions) {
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

function getInitials(name) {
    if (!name) return "U";
    const parts = name.split(" ");
    return parts.length > 1
        ? parts[0][0].toUpperCase() + parts[1][0].toUpperCase() 
        : parts[0][0].toUpperCase();
}

function getBadgeStyle(role) {
    const roles = {
        'ADMIN': 'background: var(--role-admin-bg); color: var(--role-admin-text);',
        'WAITER': 'background: var(--role-waiter-bg); color: var(--role-waiter-text);',
        'KITCHEN': 'background: var(--role-kitchen-bg); color: var(--role-kitchen-text);',
        'MANAGER': 'background: var(--role-manager-bg); color: var(--role-manager-text);'
    };
    return roles[role] || roles['ADMIN'];
}

window.addEventListener('DOMContentLoaded', async () => {
    const response = await fetch('/users');
    const data = await response.json();

    checkPermissions();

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
                            <select id="role-select-${userId}">
                                <option value="WAITER" ${user.permissions === 'WAITER' ? 'selected' : ''}>Waiter</option>
                                <option value="KITCHEN" ${user.permissions === 'KITCHEN' ? 'selected' : ''}>Kitchen</option>
                                <option value="MANAGER" ${user.permissions === 'MANAGER' ? 'selected' : ''}>Manager</option>
                                <option value="ADMIN" ${user.permissions === 'ADMIN' ? 'selected' : ''}>Admin</option>
                            </select>
                            <button onclick="updateRole('${userId}', '${updateUrl}')">Save</button>
                        </div>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    } else {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No users found in the system.</td></tr>';
    }
});


function openRegisterModal() {
    document.getElementById('staffRegisterModal').classList.add('active');
}

function closeRegisterModal() {
    document.getElementById('staffRegisterModal').classList.remove('active');
    document.getElementById('registerForm').reset();
    const msg = document.getElementById('register-msg');
    msg.textContent = '';
    msg.className = 'register-msg';
}

function closeOnOverlay(event) {
    if (event.target === document.getElementById('staffRegisterModal')) {
        closeRegisterModal();
    }
}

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
