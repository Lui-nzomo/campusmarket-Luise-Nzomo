// cart.js
// A simple shopping cart shared across all pages.

// fallback used only if localStorage is blocked (e.g. private mode)
var memoryCart = [];

// one shared price formatter: 1400 -> "KSh 1,400"
function formatKSh(amount) {
  return "KSh " + Number(amount).toLocaleString("en-US");
}

function getCart() {
  try {
    var parsed = JSON.parse(localStorage.getItem("cart") || "[]");
    if (!Array.isArray(parsed)) { return []; }

    // drop anything malformed so one bad entry can't break the page
    var clean = [];
    for (var i = 0; i < parsed.length; i++) {
      var it = parsed[i];
      if (it && typeof it.name === "string" &&
          isFinite(it.price) && isFinite(it.quantity) && it.quantity >= 1) {
        clean.push({
          name: it.name,
          price: Number(it.price),
          quantity: Math.floor(Number(it.quantity))
        });
      }
    }
    return clean;
  } catch (e) {
    return memoryCart.slice();
  }
}

function saveCart(cart) {
  memoryCart = cart.slice();
  try {
    localStorage.setItem("cart", JSON.stringify(cart));
  } catch (e) {
    // storage unavailable: the in-memory copy keeps the cart working
  }
}

// adding and removing items

function addToCart(name, price, quantity) {
  var cart = getCart();
  var alreadyInCart = null;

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

  itemsBox.replaceChildren();

  if (cart.length === 0) {
    var empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Your cart is empty.";
    itemsBox.appendChild(empty);
  }

  cart.forEach(function (item) {
    totalItems += item.quantity;
    totalPrice += item.price * item.quantity;

    // built with textContent, so names can safely contain ' " < >
    var row = document.createElement("div");
    row.className = "cart-item";

    var label = document.createElement("span");
    label.textContent = item.name + " x" + item.quantity;

    var cost = document.createElement("span");
    cost.textContent = formatKSh(item.price * item.quantity);

    var removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-btn";
    removeBtn.setAttribute("aria-label", "Remove " + item.name);
    removeBtn.textContent = "\u00D7";
    removeBtn.addEventListener("click", function () {
      removeFromCart(item.name);
    });

    row.appendChild(label);
    row.appendChild(cost);
    row.appendChild(removeBtn);
    itemsBox.appendChild(row);
  });

  badge.textContent = totalItems;
  totalBox.textContent = "Total: " + formatKSh(totalPrice);
}

// set everything up once the page has loaded

document.addEventListener("DOMContentLoaded", function () {

  // show whatever is already saved in the cart
  updateCartDisplay();

  var cartIcon = document.getElementById("cartIcon");
  var cartPanel = document.getElementById("cartPanel");

  if (cartIcon && cartPanel) {
    // clicking the cart icon opens and closes the dropdown
    cartIcon.addEventListener("click", function () {
      cartPanel.classList.toggle("open");
    });

    // clicking anywhere else, or pressing Escape, closes it.
    // composedPath() is used because clicking a remove button re-draws
    // the panel, so event.target is already detached from the page.
    document.addEventListener("click", function (event) {
      if (!cartPanel.classList.contains("open")) { return; }
      var path = event.composedPath ? event.composedPath() : [event.target];
      if (path.indexOf(cartPanel) === -1 && path.indexOf(cartIcon) === -1) {
        cartPanel.classList.remove("open");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") { cartPanel.classList.remove("open"); }
    });
  }

  // keep the badge in sync if the cart changes in another tab
  window.addEventListener("storage", function (event) {
    if (event.key === "cart") { updateCartDisplay(); }
  });

});

// ============================================================
// Static "Web 2.0" features (no backend): dark mode, toasts,
// back-to-top, scroll reveal and the newsletter form.
// (Wishlist, quick view, sort and price filter now live in app.js.)
// Runs after the cart code above.
// ============================================================
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }

  /* ---------- toast notifications ---------- */
  var toastBox = null;
  window.toast = function (msg) {
    if (!toastBox) {
      toastBox = doc.createElement("div");
      toastBox.className = "toasts";
      toastBox.setAttribute("role", "status");
      toastBox.setAttribute("aria-live", "polite");
      doc.body.appendChild(toastBox);
    }
    var t = doc.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    toastBox.appendChild(t);
    setTimeout(function () { t.classList.add("out"); }, 2400);
    setTimeout(function () { if (t.parentNode) { t.parentNode.removeChild(t); } }, 2800);
  };

  /* ---------- dark / light theme ---------- */
  var themeBtn = doc.createElement("button");
  themeBtn.type = "button";
  themeBtn.className = "theme-btn";
  function setTheme(t, persist) {
    root.setAttribute("data-theme", t);
    themeBtn.textContent = t === "dark" ? "\u2600\uFE0F" : "\uD83C\uDF19";
    themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    if (persist) { save("theme", t); }
  }
  var icons = $(".header-icons");
  if (icons) { icons.insertBefore(themeBtn, icons.firstChild); }
  setTheme(load("theme", null) ||
    (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  themeBtn.addEventListener("click", function () {
    setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
  });

  /* ---------- toast when adding to cart ---------- */
  if (typeof window.addToCart === "function") {
    var originalAdd = window.addToCart;
    window.addToCart = function (name, price, qty) {
      originalAdd(name, price, qty);
      window.toast("Added " + qty + " \u00D7 " + name + " to cart");
    };
  }

  /* ---------- back to top ---------- */
  var toTop = doc.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.textContent = "\u2191";
  doc.body.appendChild(toTop);
  window.addEventListener("scroll", function () {
    toTop.classList.toggle("show", window.scrollY > 600);
  }, { passive: true });
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- newsletter (home page) ---------- */
  var nlForm = $("#newsletterForm");
  if (nlForm) {
    nlForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("#newsletterEmail"), msg = $("#newsletterMsg");
      var value = input.value.trim();
      var problem = "";
      if (value === "") {
        problem = "Please enter your email address.";
      } else if (value.indexOf("@") === -1) {
        problem = "Email must contain an @ symbol.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        problem = "Email must look like name@example.com.";
      }
      msg.classList.remove("ok", "bad");
      if (problem) {
        msg.textContent = problem;
        msg.classList.add("bad", "show");
        input.focus();
        return;
      }
      msg.textContent = "You're on the list! (Demo only: nothing is stored.)";
      msg.classList.add("ok", "show");
      window.toast("Thanks for subscribing \uD83C\uDF89");
      nlForm.reset();
    });
  }

  /* ---------- scroll reveal ---------- */
  var targets = $$(".promo-banner, .recommended, .how-it-works, .step-card, .product-card, " +
                   ".listing, .gallery, .testimonial, .faq, .newsletter-card, form#registerForm");
  if (typeof window.IntersectionObserver === "function") {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        var t = en.target;
        t.classList.add("in");
        io.unobserve(t);
        // drop the helper classes afterwards so hover effects work normally
        setTimeout(function () { t.classList.remove("reveal", "in"); t.style.transitionDelay = ""; }, 900);
      });
    }, { threshold: 0.12 });
    targets.forEach(function (t, i) {
      t.classList.add("reveal");
      t.style.transitionDelay = (i % 6) * 60 + "ms";
      io.observe(t);
    });
  }
})();
