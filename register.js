// register.js
// Handles validation for the registration form, the show/hide
// password checkbox, and the animated success confirmation.

// wait until the page has fully loaded before grabbing elements
document.addEventListener("DOMContentLoaded", function () {

  var form = document.getElementById("registerForm");
  var fullName = document.getElementById("fullName");
  var email = document.getElementById("email");
  var password = document.getElementById("password");
  var confirmPassword = document.getElementById("confirmPassword");
  var showPassword = document.getElementById("showPassword");
  var formMessage = document.getElementById("formMessage");

  // toggles the .show class so the CSS transition actually runs
  function setFieldError(el, message) {
    if (!el) { return; }
    el.textContent = message;
    if (message) { el.classList.add("show"); }
    else         { el.classList.remove("show"); }
  }

  // interactive element: show/hide password
  showPassword.addEventListener("change", function () {
    var type = showPassword.checked ? "text" : "password";
    password.type = type;
    confirmPassword.type = type;
  });

  // live message while typing the confirm password box
  confirmPassword.addEventListener("input", function () {
    var errorBox = document.getElementById("confirmPasswordError");

    if (confirmPassword.value.length === 0) {
      setFieldError(errorBox, "");
    } else if (confirmPassword.value !== password.value) {
      setFieldError(errorBox, "Passwords do not match yet.");
    } else {
      setFieldError(errorBox, "");
    }
  });

  // form submit: the real validation 
  form.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the page from reloading

    var isValid = true;

    // check 1: required field
    var fullNameError = document.getElementById("fullNameError");
    if (fullName.value.trim() === "") {
      setFieldError(fullNameError, "Please enter your full name.");
      isValid = false;
    } else {
      setFieldError(fullNameError, "");
    }

    // check 2: email format — specific messages for specific problems
    var emailError = document.getElementById("emailError");
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.value.indexOf("@") === -1) {
      setFieldError(emailError, "Email must contain an @ symbol.");
      isValid = false;
    } else if (!emailPattern.test(email.value)) {
      setFieldError(emailError, "Email must look like name@example.com.");
      isValid = false;
    } else {
      setFieldError(emailError, "");
    }

    // check 3: custom rule - passwords must match and be long enough
    var confirmPasswordError = document.getElementById("confirmPasswordError");
    if (password.value.length < 6) {
      setFieldError(confirmPasswordError, "Password must be at least 6 characters.");
      isValid = false;
    } else if (password.value !== confirmPassword.value) {
      setFieldError(confirmPasswordError, "Passwords do not match.");
      isValid = false;
    } else {
      setFieldError(confirmPasswordError, "");
    }

    // success vs failure
    if (isValid) {
      formMessage.classList.remove("form-error");
      formMessage.classList.remove("form-success");
      formMessage.textContent = "Account created successfully. Welcome to CampusMarket!";

      // retrigger the keyframes animation even on repeat successes
      void formMessage.offsetWidth;
      formMessage.classList.add("form-success");

      form.reset();
      // form.reset() does not undo the type change from "show password"
      password.type = "password";
      confirmPassword.type = "password";
    } else {
      formMessage.classList.remove("form-success");
      formMessage.classList.add("form-error");
      formMessage.textContent = "Please fix the errors above before submitting.";
    }
  });

});