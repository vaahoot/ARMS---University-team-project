document.addEventListener('DOMContentLoaded', () => {
  const wrapper = document.querySelector('.wrapper');
  const loginButton = document.querySelector('.loginbutton');
  const closeButton = document.querySelector('.icon-close');
  const registerLink = document.querySelector('.register-link');
  const loginLink = document.querySelector('.login-link');
  const registrationForm = document.querySelector('.registration-form');

  loginButton.addEventListener('click', () => {
    wrapper.classList.add('active'); 
  });

  closeButton.addEventListener('click', () => {
    wrapper.classList.remove('active'); 
  });

  registerLink.addEventListener('click', () => {
    registrationForm.classList.add('active-registration');
  });


  loginLink.addEventListener('click', () => {
    registrationForm.classList.remove('active-registration');
  });

  
  const homereload = document.getElementById("homereload");
  homereload.addEventListener("click", function(event) {
    event.preventDefault();     
    window.location.reload(); 
  });

 
  const dropdownToggle = document.querySelector(".dropdown-toggle");
  const dropdown = document.querySelector(".dropdown");

  dropdownToggle.addEventListener("click", (e) => {
    e.stopPropagation(); 
    dropdown.classList.toggle("active"); 
  });

  window.addEventListener("click", (event) => {
    if (!dropdown.contains(event.target)) {
      dropdown.classList.remove("active"); 
    }
  });
});