// cart.js
// A simple shopping cart shared across all pages.

function getCart() {
  var cartText = localStorage.getItem("cart");
  if (cartText === null) {
    return []; 
  }
  return JSON.parse(cartText);
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// adding and removing items

function addToCart(name, price, quantity) {
  var cart = getCart();
  var alreadyInCart = null;

  // loop through the cart to see if this item is already there
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].name === name) {
      alreadyInCart = cart[i];
    }
  }

  if (alreadyInCart) {
    alreadyInCart.quantity = alreadyInCart.quantity + quantity;
  } else {
    cart.push({ name: name, price: price, quantity: quantity });
  }

  saveCart(cart);
  updateCartDisplay();
}

function removeFromCart(name) {
  var cart = getCart();
  var newCart = [];

  for (var i = 0; i < cart.length; i++) {
    if (cart[i].name !== name) {
      newCart.push(cart[i]);
    }
  }

  saveCart(newCart);
  updateCartDisplay();
}

// drawing the cart badge and dropdown

function updateCartDisplay() {
  var badge = document.getElementById("cartCount");
  var itemsBox = document.getElementById("cartItems");
  var totalBox = document.getElementById("cartTotal");

  // if this page doesn't have a cart icon, stop here
  if (!badge) {
    return;
  }

  var cart = getCart();
  var totalItems = 0;
  var totalPrice = 0;

  itemsBox.innerHTML = "";

  if (cart.length === 0) {
    itemsBox.innerHTML = "<p class='empty-cart'>Your cart is empty.</p>";
  }

  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    totalItems = totalItems + item.quantity;
    totalPrice = totalPrice + (item.price * item.quantity);

    var row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML =
      "<span>" + item.name + " x" + item.quantity + "</span>" +
      "<span>KSh " + (item.price * item.quantity) + "</span>" +
      "<button class='remove-btn' data-name='" + item.name + "'>&times;</button>";
    itemsBox.appendChild(row);
  }

  badge.textContent = totalItems;
  totalBox.textContent = "Total: KSh " + totalPrice;

  // the remove buttons are brand new every time, so give them
  // a click listener right after drawing them
  var removeButtons = document.querySelectorAll(".remove-btn");
  for (var j = 0; j < removeButtons.length; j++) {
    removeButtons[j].addEventListener("click", function () {
      removeFromCart(this.getAttribute("data-name"));
    });
  }
}

// set everything up once the page has loaded

document.addEventListener("DOMContentLoaded", function () {

  // show whatever is already saved in the cart
  updateCartDisplay();

  // clicking the cart icon opens and closes the dropdown
  var cartIcon = document.getElementById("cartIcon");
  var cartPanel = document.getElementById("cartPanel");
  if (cartIcon) {
    cartIcon.addEventListener("click", function () {
      cartPanel.classList.toggle("open");
    });
  }

  // wire up every "Add to Cart" button on the page (catalog page only)
  var addButtons = document.querySelectorAll(".add-to-cart-btn");
  for (var i = 0; i < addButtons.length; i++) {
    addButtons[i].addEventListener("click", function () {
      var listing = this.closest(".listing");
      var qtyInput = listing.querySelector(".qty-input");
      var name = listing.getAttribute("data-name");
      var price = parseFloat(listing.getAttribute("data-price"));
      var raw = String(qtyInput.value).trim();
      var quantity = Number(raw);

      var isValid =
        raw !== "" &&
        isFinite(quantity) &&
        quantity >= 1 &&
        Math.floor(quantity) === quantity;

      if (!isValid) {
        // let app.js show the specific message — do NOT add to cart
        if (typeof updateTotal === "function") {
          updateTotal(qtyInput);
        }
        return;
      }

      addToCart(name, price, quantity);
    });
  }

});
