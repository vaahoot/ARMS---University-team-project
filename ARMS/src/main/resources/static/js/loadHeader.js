async function handleLogin(email, password) {}

async function handleRegistration(name, email, password, permissions) {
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
  } else {
    alert(response.text());
    return response.text().then(text => {throw new Error(text)})
  }
}

function initializeHeaderModals() {
  const loginModal = document.getElementById("loginModal");
  const registerModal = document.getElementById("registerModal");

  const loginBtn = document.getElementById("loginBtn");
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
}

async function loadHeader() {
  const response = await fetch('../header.html');
  const htmlString = await response.text();

  document.getElementById('header-placeholder').innerHTML = htmlString;

  initializeHeaderModals();
}

document.addEventListener('DOMContentLoaded', loadHeader);
