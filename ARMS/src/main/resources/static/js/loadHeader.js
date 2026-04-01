/**
 * @file Resposible for loading the header and all buttons on the header/dropdown depending on permissions.
 * @module loadHeader
 */


/** @constant {string} currentPage the name of the current page */
const currentPage = window.location.pathname.split('/').pop();
/** @constant {number} minWidthForButtons minimum width of the browser window to show buttons instead of the dropdown */
const minWidthForButtons = 700;

/**
 * Function to check permissions of the current user.
 */
function checkAuthStatus() {
  // Get the browser window width.
  const screenWidth = document.body.offsetWidth;

  // Login.
  const loginBtn = document.getElementById("loginBtn");
  const loginDropdown = document.getElementById("loginDropdown");
  const logoutBtn = document.getElementById("logoutBtn");

  // Customer.
  const greeting = document.getElementById("greeting");
  const menuBtn = document.getElementById("menuBtn");
  const callWaiterBtn = document.getElementById("callWaiterBtn");

  // Staff panels.
  const adminPanel = document.getElementById("adminPanel");
  const managerPanel = document.getElementById("managerPanel");
  const waiterPanel = document.getElementById("waiterPanel");
  const waiterOverview = document.getElementById("waiterOverview");
  const kitchenPanel = document.getElementById("kitchenPanel");

  // Basket.
  const basketIcon = document.getElementById("basketIcon");
  const basketDropdown = document.getElementById("dropdown");

  // Waiter & Kitchen.
  const alertBell = document.getElementById("alertBell");

  // Fetch user from localStorage.
  const savedUserString = localStorage.getItem("current_user");

  // Dropdowns.
  const adminDropdown = document.getElementById("adminDropdown");
  const managerDropdown = document.getElementById("managerDropdown");
  const waiterDropdown = document.getElementById("waiterDropdown");
  const overviewDropdown = document.getElementById("overviewDropdown");
  const kitchenDropdown = document.getElementById("kitchenDropdown");

  const menuDropdown = document.getElementById("menuDropdown");
  const orderProgressDropdown = document.getElementById("orderProgressDropdown");

  // Hide buttons by default.

  // Customers.
  loginBtn.style.display = "none";
  greeting.style.display = "none";
  menuBtn.style.display = "none";

  // Staff.
  adminPanel.style.display = "none";
  managerPanel.style.display = "none";
  waiterPanel.style.display = "none";
  waiterOverview.style.display = "none";
  kitchenPanel.style.display = "none";
  alertBell.style.display = "none";

  // Basket.
  basketIcon.style.display = "none";
  basketDropdown.style.display = "none";
  callWaiterBtn.style.display = "none";

  // Hide dropdowns by default.
  loginDropdown.style.display = "none";

  adminDropdown.style.display = "none";
  managerDropdown.style.display = "none";
  waiterDropdown.style.display = "none";
  overviewDropdown.style.display = "none";
  kitchenDropdown.style.display = "none";

  menuDropdown.style.display = "none";
  orderProgressDropdown.style.display = "none";

  if (savedUserString) {
    const user = JSON.parse(savedUserString);

    greeting.style.display = "flex";

    const userNameDisplay = document.getElementById("userNameDisplay");
    firstName = user.name.split(' ')[0];
    userNameDisplay.textContent = `Hello, ${firstName}`;

    switch (user.permissions) {
      case "CUSTOMER":
        // Basket.
        basketIcon.style.display = "flex";
        basketDropdown.style.display = "block";

        // Buttons
        callWaiterBtn.style.display = "flex";
        menuBtn.style.display = "flex";

        // Dropdowns.
        orderProgressDropdown.style.display = "flex";
        break;
      case "KITCHEN":
        // Buttons.
        if (screenWidth >= minWidthForButtons) {
          kitchenPanel.style.display = "flex";
        } else {
          kitchenDropdown.style.display = "flex";
        }

        // Dropdowns.
        menuDropdown.style.display = "flex";
        break;
      case "WAITER":
        // Buttons.
        callWaiterBtn.style.display = "flex";
        if (screenWidth >= minWidthForButtons) {
          waiterPanel.style.display = "flex";
          waiterOverview.style.display = "flex";
        } else {
          waiterDropdown.style.display = "flex";
          overviewDropdown.style.display = "flex";
        }
        alertBell.style.display = "flex";

        // Dropdowns.
        menuDropdown.style.display = "flex";
        break;
      case "MANAGER":
        // Buttons.
        callWaiterBtn.style.display = "flex";
        if (screenWidth >= minWidthForButtons) {
          managerPanel.style.display = "flex";
        } else {
          managerDropdown.style.display = "flex";
        }
        alertBell.style.display = "flex";

        // Dropdowns.
        overviewDropdown.style.display = "flex";
        kitchenDropdown.style.display = "flex";
        break;
      case "ADMIN":
        // Buttons.
        callWaiterBtn.style.display = "flex";
        if (screenWidth >= minWidthForButtons) {
          adminPanel.style.display = "flex";
        } else {
          adminDropdown.style.display = "flex";
        }
        alertBell.style.display = "flex";

        // Dropdowns.
        managerDropdown.style.display = "flex";
        overviewDropdown.style.display = "flex";
        kitchenDropdown.style.display = "flex";
        break;
    }
  } else {
    if (screenWidth >= minWidthForButtons) {
      loginBtn.style.display = "flex";
      menuBtn.style.display = "flex";
    } else {
      greeting.style.display = "flex";
      userNameDisplay.textContent = "Hello, Guest";

      menuDropdown.style.display = "flex";
      loginDropdown.style.display = "flex";
      logoutBtn.style.display = "none";
    }
    basketIcon.style.display = "flex";
    basketDropdown.style.display = "block";
  }
}


/**
 * Function to remove incomlete orders.
 */
async function removeRedundancies() {
  if (window.location.host != "success.html") {
    const savedUserString = localStorage.getItem("current_user");
    if (!savedUserString) {
      return;
    }
    const user = JSON.parse(savedUserString);
    const userId = user.id;

    try {
      const orderResponse = await fetch(`/order/${userId}/getorders`);
      const data = await orderResponse.json();

      if (orderResponse.ok && orderResponse) {
        for (let order of data) {
          const removeResponse = await fetch(`/order/${order}/cancel`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json"
            }
          });
          removeData = await removeResponse.json();
        }
      }
    } catch (err) {
      console.log("Error removing redundancies: " + err);
    }
  }
  return;
}

/**
 * Function to check user credentials and store the logged in user in localStorage.
 * @param email {string} user email.
 * @param password {string} user password.
 */
async function handleLogin(email, password) {
  if (localStorage.getItem("current_user")) {
    alert("Already logged in!");
    document.getElementById("loginModal").style.display = "none";
    document.getElementById("registerModal").style.display = "none";
    return;
  }

  const response = await fetch("/user/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email, password: password })
  });

  if (response.ok) {
    const userData = await response.json();

    localStorage.setItem("current_user", JSON.stringify(userData));
    document.getElementById("loginModal").style.display = "none";
    alert(`Welcome, ${userData.name}`);

    switch (userData.permissions) {
      case "MANAGER":
        window.location.href = "manager-dashboard.html";
        break;
      case "WAITER":
        window.location.href = "waiteroverview.html";
        break;
      case "KITCHEN":
        window.location.href = "kconfirmorder.html";
        break;
      case "ADMIN":
        window.location.href = "admin.html";
        break;
      default:
        checkAuthStatus();
        break;
    }

  } else {
    const serverMessage = await response.text();
    alert(serverMessage);
  }
}

/**
  * Function to check if the user currently logged in exists in the database.
  * @param {Object} user the user that needs to be checked.
  */
async function checkUserWithBackend(user) {
  try {
    const response = await fetch(`/users/${user.id}`, {
      method: "GET"
    });

    if (response.ok) {
      const userData = await response.json();
      if (userData.name === user.name && userData.email === user.email && userData.permissions == user.permissions) {
        return true;
      }
    }

  } catch (error) {
    //console.log(error);
  }
  return false;
}

/**
  * Function to register a new user with provided credentials.
  *
  * @param {string} name user name.
  * @param {string} email user email.
  * @param {string} password user password.
  * @param {string} permissions one of: ADMIN, MANAGER, WAITER, KITCHEN, CUSTOMER.
  */
async function handleRegistration(name, email, password, permissions) {
  if (localStorage.getItem("current_user")) {
    alert("Log out to create a new user!");
    document.getElementById("registerModal").style.display = "none";
    document.getElementById("loginModal").style.display = "none";
    return;
  }
  const requestBody = {
    name: name,
    email: email,
    password: password,
    permissions: permissions
  }

  let response = await fetch('/user/register', {
    method: 'POST',
    headers: {
      'accept': 'application/hal+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  })

  if (response.ok) {
    alert("Registered Successfully");
    document.getElementById("registerModal").style.display = "none";

    const userData = await response.json();
    localStorage.setItem("current_user", JSON.stringify(userData));
    window.location.reload();
  } else {
    const responseText = await response.text();
    alert(responseText);
  }
}

/**
  * Initialise the login and register modals.
  */
async function initializeHeaderModals() {
  const savedUserString = localStorage.getItem("current_user");
  let user;
  if (savedUserString) {
    user = JSON.parse(savedUserString);
    userExists = await checkUserWithBackend(user);
    if (!userExists) {
      localStorage.removeItem("current_user");
      window.location.href = "index.html";
    }
  }

  checkAuthStatus();

  const loginModal = document.getElementById("loginModal");
  const registerModal = document.getElementById("registerModal");

  const loginBtn = document.getElementById("loginBtn");
  const loginDropdown = document.getElementById("loginDropdown");
  const logoutBtn = document.getElementById("logoutBtn");
  const switchToLoginBtn = document.getElementById("switchToLogin");
  const registerBtn = document.getElementById("registerBtn");

  const closeLogin = document.getElementById("closeLogin");
  const closeRegister = document.getElementById("closeRegister");

  loginBtn.onclick = function () {
    loginModal.style.display = "block";
  };

  loginDropdown.onclick = function () {
    loginModal.style.display = "block";
  };

  switchToLoginBtn.onclick = function () {
    loginModal.style.display = "block";
    registerModal.style.display = "none";
  }

  logoutBtn.onclick = function () {
    localStorage.clear();
    window.location.href = "index.html";
  }

  registerBtn.onclick = function () {
    loginModal.style.display = "none";
    registerModal.style.display = "block";
  };

  closeLogin.onclick = function () {
    loginModal.style.display = "none";
  };

  closeRegister.onclick = function () {
    registerModal.style.display = "none";
  };

  window.onclick = function (event) {
    if (event.target === loginModal) {
      loginModal.style.display = "none";
    }
    if (event.target === registerModal) {
      registerModal.style.display = "none";
    }
  };

  const userDropdownBtn = document.getElementById("userDropdownBtn");
  const userDropdownMenu = document.getElementById("userDropdownMenu");

  if (userDropdownBtn && userDropdownMenu) {
    userDropdownBtn.onclick = function (event) {
      event.stopPropagation();
      userDropdownMenu.classList.toggle("show-dropdown");
    };
  }

  window.addEventListener('click', function (event) {
    if (userDropdownMenu && userDropdownMenu.classList.contains("show-dropdown")) {
      if (!event.target.closest('#loggedInState')) {
        userDropdownMenu.classList.remove("show-dropdown");
      }
    }
  });

  const registerForm = document.getElementById("register-form")
  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const fullName = formData.get('fullname');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirm_password');
    const permissions = "CUSTOMER";

    if (password !== confirmPassword) {
      alert("Passwords don't match");
      return;
    }

    handleRegistration(fullName, email, password, permissions);
  });

  // call waiter modal
  const callWaiterModal = document.getElementById("callWaiterModal");
  const callWaiterBtn2 = document.getElementById("callWaiterBtn");
  const closeCallWaiter = document.getElementById("closeCallWaiter");
  const callWaiterInput = document.getElementById("callWaiterTableInput");
  const callWaiterSubmit = document.getElementById("callWaiterSubmit");
  const callWaiterError = document.getElementById("callWaiterError");
  const alertTypeSelector = document.getElementById("alertTypeSelector");
  const alertTypeCall = document.getElementById("alertTypeCall");
  const alertTypeEmergency = document.getElementById("alertTypeEmergency");
  const closeAssignWaiter = document.getElementById("closeAssignWaiter");
  const assignWaiterModal = document.getElementById("assignWaiterModal");
  const alertTypeAssistance = document.getElementById("alertTypeAssistance");

  if (closeAssignWaiter && assignWaiterModal) {
    closeAssignWaiter.onclick = function () {
      assignWaiterModal.style.display = "none";
    };
    window.addEventListener("click", function (event) {
      if (event.target === assignWaiterModal) {
        assignWaiterModal.style.display = "none";
      }
    });
  }

  let selectedAlertType = "callWaiter"; // default

  function setAlertType(type) {
    selectedAlertType = type;
    alertTypeCall.style.outline = type === "callWaiter" ? "3px solid white" : "none";
    alertTypeEmergency.style.outline = type === "emergency" ? "3px solid white" : "none";
    alertTypeAssistance.style.outline = type === "waiterAssistance" ? "3px solid white" : "none";
    callWaiterSubmit.textContent =
      type === "emergency" ? "Send Emergency" :
        type === "waiterAssistance" ? "Request Waiter" : "Call Waiter";
  }

  if (callWaiterBtn2 && callWaiterModal) {
    callWaiterBtn2.onclick = function () {
      const savedUserString = localStorage.getItem("current_user");
      const user = savedUserString ? JSON.parse(savedUserString) : null;
      const isWaiter = user && (user.permissions === "WAITER" || user.permissions === "MANAGER" || user.permissions === "ADMIN");

      let tableId = "";

      if (!isWaiter) {
        // Customer — get table from checkout/order as before
        try {
          const checkoutData = JSON.parse(localStorage.getItem("checkoutData"));
          if (checkoutData && checkoutData.tableId) tableId = checkoutData.tableId;
        } catch (e) {
        }
        if (!tableId) {
          try {
            const order = JSON.parse(localStorage.getItem("order"));
            if (order && order.table && order.table.id) tableId = order.table.id;
          } catch (e) {
          }
        }
        alertTypeSelector.style.display = "none";
      } else {
        // Waiter — show alert type selector, reset to default
        alertTypeSelector.style.display = "block";
        setAlertType("callWaiter");
      }

      callWaiterInput.value = tableId;
      callWaiterError.style.display = "none";
      callWaiterModal.style.display = "block";

      const customerText = document.getElementById("customerText");

      if (!isWaiter) {
        alertTypeSelector.style.display = "none";
        customerText.style.display = "block";
      } else {
        alertTypeSelector.style.display = "block";
        customerText.style.display = "none";
        setAlertType("callWaiter");
      }
    };


    alertTypeAssistance.onclick = function () {
      setAlertType("waiterAssistance");
    };
    alertTypeCall.onclick = function () {
      setAlertType("callWaiter");
    };
    alertTypeEmergency.onclick = function () {
      setAlertType("emergency");
    };

    closeCallWaiter.onclick = function () {
      callWaiterModal.style.display = "none";
    };

    callWaiterSubmit.onclick = async function () {
      const tableId = parseInt(callWaiterInput.value, 10);
      if (!tableId || tableId <= 0) {
        callWaiterError.textContent = "Please enter a valid table number.";
        callWaiterError.style.display = "block";
        return;
      }

      callWaiterError.style.display = "none";

      // If waiter assistance, open the waiter picker first
      if (selectedAlertType === "waiterAssistance") {
        let waiters = [];
        try {
          const res = await fetch("/waiter/working");
          if (res.ok) waiters = await res.json();
          waiters = waiters.filter(w => w.id != user?.id);
        } catch (e) {
          callWaiterError.textContent = "Could not load waiters. Please try again.";
          callWaiterError.style.display = "block";
          return;
        }

        const select = document.getElementById("assignWaiterSelect");
        select.innerHTML = waiters.map(w => `<option value="${w.id}">${w.name}</option>`).join("");

        // Store tableId for use when confirmed
        assignWaiterModal.dataset.tableId = tableId;
        assignWaiterModal.dataset.mode = "callWaiter"; // distinguish from alert-assign flow
        callWaiterModal.style.display = "none";
        assignWaiterModal.style.display = "block";
        return;
      }

      callWaiterSubmit.disabled = true;
      callWaiterSubmit.textContent = "Sending...";

      const userId = user?.id;
      const endpoint =
        selectedAlertType === "emergency" ? `/alert/${tableId}/emergency` :
          `/alert/${tableId}/callWaiter`;

      try {
        const res = await fetch(endpoint, { method: "POST" });
        if (res.ok) {
          callWaiterModal.style.display = "none";
          const label = selectedAlertType === "emergency" ? "\u2713 Emergency Alert Sent" : "\u2713 Waiter Called";
          callWaiterBtn2.textContent = label;
          callWaiterBtn2.disabled = true;
          setTimeout(() => {
            callWaiterBtn2.textContent = "Call Waiter";
            callWaiterBtn2.disabled = false;
          }, 5000);
        } else if (res.status === 404) {
          callWaiterError.textContent = "Table not found. Please check your number.";
          callWaiterError.style.display = "block";
        } else {
          callWaiterError.textContent = "Could not send alert. Please ask a member of staff.";
          callWaiterError.style.display = "block";
        }
      } catch (err) {
        callWaiterError.textContent = "Something went wrong. Please try again.";
        callWaiterError.style.display = "block";
      } finally {
        callWaiterSubmit.disabled = false;
        callWaiterSubmit.textContent = selectedAlertType === "emergency" ? "Send Emergency" : "Call Waiter";
      }
    };

    window.addEventListener("click", function (event) {
      if (event.target === callWaiterModal) {
        callWaiterModal.style.display = "none";
      }
    });
  }

  const loginForm = document.getElementById("login-form");
  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const email = formData.get("email");
    const password = formData.get("password");

    handleLogin(email, password);
  });
}

/**
  * Function to check if the user has any alerts, if they do, render a dot on the alert bell.
  */
async function checkAlertDot() {
  const savedUserString = localStorage.getItem("current_user");
  if (!savedUserString) return;

  const user = JSON.parse(savedUserString);
  const role = user.permissions;
  if (role !== "WAITER" && role !== "MANAGER" && role !== "ADMIN") return;

  try {
    const response = await fetch("/alerts");
    const data = await response.json();
    let alerts = Array.isArray(data) ? data : data._embedded?.alerts || [];

    alerts = alerts.filter(a => a.status === "PENDING");

    if (role === "WAITER") {
      alerts = alerts.filter(a => {
        if (a.type === "EMERGENCY") return true;
        if (a.type === "WAITER_ASSISTANCE") return a.additionalWaiterId == user.id;
        return a.waiterId == user.id || a.additionalWaiterId == user.id;
      });
    }

    const dot = document.getElementById("alertDot");
    if (dot) {
      dot.style.display = alerts.length > 0 ? "block" : "none";
    }
  } catch (err) {
    console.log("Error checking alerts: " + err);
  }
}

/**
  * Function to load the header.
  */
async function loadHeader() {
  const response = await fetch('../header.html');
  const htmlString = await response.text();

  document.getElementById('header-placeholder').innerHTML = htmlString;

  await initializeHeaderModals();

  if (typeof basketInit === "function") {
    basketInit();
  }

  if (currentPage === 'checkout.html' && typeof checkoutInit === "function") {
    checkoutInit();
  }

  if (currentPage === 'manager.html' || currentPage === 'manager-dashboard.html') {
    document.getElementById("managerPanel").style.display = "none";
    document.getElementById("managerDropdown").style.display = "none";
  }

  await removeRedundancies();

  await checkAlertDot();
  setInterval(checkAlertDot, 30000);
}

document.addEventListener('DOMContentLoaded', loadHeader);
