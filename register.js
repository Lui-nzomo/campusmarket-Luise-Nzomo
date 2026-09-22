// register.js
// Handles validation for the registration form and the show/hide
// password checkbox.

// wait until the page has fully loaded before grabbing elements
document.addEventListener("DOMContentLoaded", function () {

  var form = document.getElementById("registerForm");
  var fullName = document.getElementById("fullName");
  var email = document.getElementById("email");
  var password = document.getElementById("password");
  var confirmPassword = document.getElementById("confirmPassword");
  var showPassword = document.getElementById("showPassword");
  var formMessage = document.getElementById("formMessage");

  // ---- interactive element: show/hide password ----
  showPassword.addEventListener("change", function () {
    if (showPassword.checked) {
      password.type = "text";
      confirmPassword.type = "text";
    } else {
      password.type = "password";
      confirmPassword.type = "password";
    }
  });

  // ---- live message while typing the confirm password box ----
  // this message appears and disappears as the user types,
  // before they even try to submit the form
  confirmPassword.addEventListener("input", function () {
    var errorBox = document.getElementById("confirmPasswordError");

    if (confirmPassword.value.length === 0) {
      errorBox.textContent = "";
    } else if (confirmPassword.value !== password.value) {
      errorBox.textContent = "Passwords do not match yet.";
    } else {
      errorBox.textContent = "";
    }
  });

  // ---- form submit: the real validation ----
  form.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the page from reloading

    var isValid = true;

    // check 1: required field
    var fullNameError = document.getElementById("fullNameError");
    if (fullName.value.trim() === "") {
      fullNameError.textContent = "Please enter your full name.";
      isValid = false;
    } else {
      fullNameError.textContent = "";
    }

    // check 2: email format
    var emailError = document.getElementById("emailError");
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.value)) {
      emailError.textContent = "Please enter a valid email address.";
      isValid = false;
    } else {
      emailError.textContent = "";
    }

    // check 3: custom rule - passwords must match and be long enough
    var confirmPasswordError = document.getElementById("confirmPasswordError");
    if (password.value.length < 6) {
      confirmPasswordError.textContent = "Password must be at least 6 characters.";
      isValid = false;
    } else if (password.value !== confirmPassword.value) {
      confirmPasswordError.textContent = "Passwords do not match.";
      isValid = false;
    } else {
      confirmPasswordError.textContent = "";
    }

    // show a final message and only "submit" if everything passed
    if (isValid) {
      formMessage.textContent = "Account created! (this is a demo, nothing was actually saved)";
      formMessage.style.color = "green";
      form.reset();
    } else {
      formMessage.textContent = "Please fix the errors above before submitting.";
      formMessage.style.color = "#c0392b";
    }
  });

});
