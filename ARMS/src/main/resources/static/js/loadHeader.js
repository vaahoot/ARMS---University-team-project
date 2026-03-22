const currentPage = window.location.pathname.split('/').pop();

function checkAuthStatus() {
    const loginBtn = document.getElementById("loginBtn");
    const greeting = document.getElementById("greeting");
    const userNameDisplay = document.getElementById("userNameDisplay");
    const controlPanel = document.getElementById("controlPanel");
    const adminPanel = document.getElementById("adminPanel");
    const kitchenPanel = document.getElementById("kitchenPanel");
    const basketIcon = document.getElementById("basketIcon");
    const basketDropdown = document.getElementById("dropdown");
    const alertBell = document.getElementById("alertBell");
    const waiterOverview = document.getElementById("waiterOverview");
    const callWaiterBtn   = document.getElementById("callWaiterBtn");
    const savedUserString = localStorage.getItem("current_user");
    let user;

    loginBtn.style.display = "none";
    greeting.style.display = "none";
    controlPanel.style.display = "none";
    adminPanel.style.display = "none";
    kitchenPanel.style.display = "none";
    alertBell.style.display = "none";
    basketIcon.style.display = "none";
    basketDropdown.style.display = "none";
    waiterOverview.style.display = "none";
    callWaiterBtn.style.display = "none";

    if (savedUserString) {
        const user = JSON.parse(savedUserString);

        greeting.style.display = "flex";

        firstName = user.name.split(' ')[0];
        userNameDisplay.textContent = `Hello, ${firstName}`;

        switch(user.permissions) {
          case "CUSTOMER":
            basketIcon.style.display = "flex";
            basketDropdown.style.display = "block";
            callWaiterBtn.style.display = "flex";
            break;
          case "KITCHEN":
            kitchenPanel.style.display = "flex";
            alertBell.style.display = "flex";
            break;
          case "WAITER":
            controlPanel.style.display = "flex";
            alertBell.style.display = "flex";
            waiterOverview.style.display = "flex";
            break;
          case "MANAGER":
            controlPanel.style.display = "flex";
            controlPanel.textContent = "Manager Panel";
            controlPanel.parentElement.href = "manager-dashboard.html";
            break;
          case "ADMIN":
            adminPanel.style.display = "flex";
            kitchenPanel.style.display = "flex";
            alertBell.style.display = "flex";
            waiterOverview.style.display = "flex";
            break;
        }

    } else {
        loginBtn.style.display = "flex";
        basketIcon.style.display = "flex";
        basketDropdown.style.display = "block";
    }
}


async function removeRedundancies(){
  if (window.location.host != "success.html"){
    const savedUserString = localStorage.getItem("current_user");
    if (!savedUserString) {
      return;
    }
    const user = JSON.parse(savedUserString);
    const userId = user.id;

    try{
      const orderResponse = await fetch(`/order/${userId}/getorders`);
      const data = await orderResponse.json();

      if(orderResponse.ok && orderResponse){
        for (let order of data){
          const removeResponse = await fetch(`/order/${order}/cancel`, {
          method: "PUT",
          headers: {
          "Content-Type": "application/json"
        }
      });
          removeData = await removeResponse.json();
        }
      }
    } catch (err){
      console.log("Error removing redundancies: " +err);
    }
  }
return;
}

async function handleLogin(email, password) {
  if(localStorage.getItem("current_user")) {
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

    switch(userData.permissions) {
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
    console.log(error);
  }
  return false;
}

async function handleRegistration(name, email, password, permissions) {
  if(localStorage.getItem("current_user")) {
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
  const logoutBtn = document.getElementById("logoutBtn");
  const switchToLoginBtn = document.getElementById("switchToLogin");
  const registerBtn = document.getElementById("registerBtn");

  const closeLogin = document.getElementById("closeLogin");
  const closeRegister = document.getElementById("closeRegister");

  loginBtn.onclick = function() {
    loginModal.style.display = "block";
  };

  switchToLogin.onclick = function() {
    loginModal.style.display = "block";
    registerModal.style.display = "none";
  }

  logoutBtn.onclick = function() {
    localStorage.clear();
    window.location.href = "index.html";
  }

  registerBtn.onclick = function() {
    loginModal.style.display = "none";
    registerModal.style.display = "block";
  };

  closeLogin.onclick = function() {
    loginModal.style.display = "none";
  };

  closeRegister.onclick = function() {
    registerModal.style.display = "none";
  };

  window.onclick = function(event) {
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
    userDropdownBtn.onclick = function(event) {
      event.stopPropagation();
      userDropdownMenu.classList.toggle("show-dropdown");
    };
  }

  window.addEventListener('click', function(event) {
    if (userDropdownMenu && userDropdownMenu.classList.contains("show-dropdown")) {
      if (!event.target.closest('#loggedInState')) {
        userDropdownMenu.classList.remove("show-dropdown");
      }
    }
  });

  const registerForm = document.getElementById("register-form")
  registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const fullName = formData.get('fullname');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirm_password');
    const permissions = "CUSTOMER";

    if(password !== confirmPassword) {
      alert("Passwords don't match");
      return;
    }

    handleRegistration(fullName, email, password, "CUSTOMER");
  });

  // ── Call Waiter modal ─────────────────────────────────────────────────────
  const callWaiterModal  = document.getElementById("callWaiterModal");
  const callWaiterBtn2   = document.getElementById("callWaiterBtn");
  const closeCallWaiter  = document.getElementById("closeCallWaiter");
  const callWaiterInput  = document.getElementById("callWaiterTableInput");
  const callWaiterSubmit = document.getElementById("callWaiterSubmit");
  const callWaiterError  = document.getElementById("callWaiterError");

  if (callWaiterBtn2 && callWaiterModal) {
    callWaiterBtn2.onclick = function () {
      let tableId = "";

      // First try checkoutData (table number entered on checkout page)
      try {
        const checkoutData = JSON.parse(localStorage.getItem("checkoutData"));
        if (checkoutData && checkoutData.tableId) {
          tableId = checkoutData.tableId;
        }
      } catch (e) {}

      // Then try the placed order (stored after placeOrder() succeeds)
      if (!tableId) {
        try {
          const order = JSON.parse(localStorage.getItem("order"));
          if (order && order.table && order.table.id) {
            tableId = order.table.id;
          }
        } catch (e) {}
      }

      callWaiterInput.value = tableId;
      callWaiterError.style.display = "none";
      callWaiterModal.style.display = "block";
    };

    closeCallWaiter.onclick = function () {
      callWaiterModal.style.display = "none";
    };

    callWaiterSubmit.onclick = async function () {
      const tableId = parseInt(callWaiterInput.value, 10);
      if (!tableId || tableId <= 0) {
        callWaiterError.textContent   = "Please enter a valid table number.";
        callWaiterError.style.display = "block";
        return;
      }

      callWaiterSubmit.disabled     = true;
      callWaiterSubmit.textContent  = "Calling...";
      callWaiterError.style.display = "none";

      try {
        const res = await fetch(`/alert/${tableId}/callWaiter`, { method: "POST" });
        if (res.ok) {
          callWaiterModal.style.display = "none";
          callWaiterBtn2.textContent    = "✓ Waiter Called";
          callWaiterBtn2.disabled       = true;
          setTimeout(() => {
            callWaiterBtn2.textContent = "Call Waiter";
            callWaiterBtn2.disabled    = false;
          }, 30000);
        } else if (res.status === 404) {
          callWaiterError.textContent   = "Table not found. Please check your number.";
          callWaiterError.style.display = "block";
        } else {
          callWaiterError.textContent   = "Could not send alert. Please ask a member of staff.";
          callWaiterError.style.display = "block";
        }
      } catch (err) {
        callWaiterError.textContent   = "Something went wrong. Please try again.";
        callWaiterError.style.display = "block";
      } finally {
        callWaiterSubmit.disabled    = false;
        callWaiterSubmit.textContent = "Call Waiter";
      }
    };

    window.addEventListener("click", function (event) {
      if (event.target === callWaiterModal) {
        callWaiterModal.style.display = "none";
      }
    });
  }

  const loginForm = document.getElementById("login-form");
  loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const email = formData.get("email");
    const password = formData.get("password");

    handleLogin(email, password);
  });
}

async function loadHeader() {
  const response = await fetch('../header.html');
  const htmlString = await response.text();

  document.getElementById('header-placeholder').innerHTML = htmlString;

  initializeHeaderModals();

  if (typeof basketInit === "function"){
    basketInit();
  }

  if (currentPage === 'checkout.html' && typeof checkoutInit === "function") {
    checkoutInit();
  }

  await removeRedundancies();
}

document.addEventListener('DOMContentLoaded', loadHeader);
