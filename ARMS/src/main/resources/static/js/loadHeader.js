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
}

async function loadHeader() {
  const response = await fetch('../header.html');
  const htmlString = await response.text();

  document.getElementById('header-placeholder').innerHTML = htmlString;

  initializeHeaderModals();
}

document.addEventListener('DOMContentLoaded', loadHeader);
