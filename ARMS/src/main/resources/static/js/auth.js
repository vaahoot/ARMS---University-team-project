document.getElementById('register-form').addEventListener('submit', function(event) {
  event.preventDefault();

  const formData = new FormData(this)
  const fullName = formData.get('fullname')
  const email = formData.get('email')
  const password = formData.get('password')
  const confirmPassword = formData.get('confirm_password')

  if (password !== confirmPassword) {
    alert("Passwords do not match!");
    return;
  }

  const requestBody = {
    name: fullName,
    email: email,
    password: password,
    permissions: "CUSTOMER"
  }

  console.log("Sending this to Java:", requestBody);

  fetch('/user/register', {
    method: 'POST',
    headers: {
      'accept': 'application/hal+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  })
  .then(response => {
    if (response.ok) {
      alert("Registered Successfully")
    } else {
      return response.text().then(text => {throw new Error(text)})
    }
  })
})
