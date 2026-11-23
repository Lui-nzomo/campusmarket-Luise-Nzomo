// products.js
// Shared by the home page and the catalog page (loaded BEFORE app.js / cart.js).
// It owns the one fetch of products.json and a few small helpers.

var PRODUCTS_URL = "products.json";

// tiny helper: create an element, optionally with a class and text
// (textContent is used, so product text can never inject HTML)
function createEl(tag, className, text) {
  var node = document.createElement(tag);
  if (className) { node.className = className; }
  if (text !== undefined) { node.textContent = text; }
  return node;
}

// a product must have the fields the pages rely on, otherwise it is skipped
function isValidProduct(p) {
  return p && typeof p.id === "string" && typeof p.name === "string" &&
         typeof p.category === "string" && typeof p.image === "string" &&
         typeof p.price === "number" && isFinite(p.price);
}

// Step 1 of page load: ask the server for products.json.
// Always resolves to { products, error } so callers never get an
// unhandled rejection and the rest of the page keeps working.
async function fetchProducts() {
  try {
    var response = await fetch(PRODUCTS_URL);               // 1. fetch called, await the response

    if (!response.ok) {                                      // 2. check the status BEFORE parsing
      throw new Error("Server answered " + response.status + " " + response.statusText);
    }

    var data = await response.json();                        // 3. await the JSON parsing

    if (!Array.isArray(data)) {
      throw new Error("products.json is not a list of products");
    }
    return { products: data.filter(isValidProduct), error: null };   // 4. hand the array to the page
  } catch (err) {
    // network down, file missing (404), or broken JSON all land here
    console.error("Could not load " + PRODUCTS_URL + ":", err);
    return {
      products: [],
      error: "We couldn't load the products right now. Check your connection and try again."
    };
  }
}

// "★★★★☆ (24)"
function starString(rating, reviews) {
  var full = Math.max(0, Math.min(5, Math.round(rating || 0)));
  return "★".repeat(full) + "☆".repeat(5 - full) + " (" + (reviews || 0) + ")";
}

// percentage off, rounded: 1400 vs 2200 -> 36
function discountPercent(product) {
  if (typeof product.oldPrice !== "number" || product.oldPrice <= product.price) { return 0; }
  return Math.round((1 - product.price / product.oldPrice) * 100);
}

// ---------- home page: "Recommended for you" ----------

function buildHomeCard(product) {
  var card = createEl("a", "product-card");
  card.href = "catalog.html";

  var img = createEl("img");
  img.src = product.image;
  img.alt = product.alt || product.name;
  card.appendChild(img);

  card.appendChild(createEl("p", "product-title", product.name));
  card.appendChild(createEl("p", "rating", starString(product.rating, product.reviews)));

  var priceRow = createEl("p", "price-row");
  priceRow.appendChild(createEl("span", "price", formatKSh(product.price)));
  card.appendChild(priceRow);

  var percent = discountPercent(product);
  if (percent > 0) {
    var oldRow = createEl("p", "price-row");
    oldRow.appendChild(createEl("span", "old-price", formatKSh(product.oldPrice)));
    oldRow.appendChild(createEl("span", "discount-badge", "-" + percent + "%"));
    card.appendChild(oldRow);
  }
  return card;
}

async function loadHomeProducts() {
  var row = document.getElementById("productRow");
  var status = document.getElementById("homeStatus");
  var errorBox = document.getElementById("homeError");
  var errorText = document.getElementById("homeErrorText");
  if (!row) { return; }                                      // not the home page

  // loading state: shown now, hidden as soon as the fetch settles
  status.hidden = false;
  errorBox.hidden = true;
  row.replaceChildren();

  var result = await fetchProducts();
  status.hidden = true;

  if (result.error || result.products.length === 0) {
    errorText.textContent = result.error || "There are no products to show yet.";
    errorBox.hidden = false;
    return;
  }

  result.products.forEach(function (product) {
    row.appendChild(buildHomeCard(product));
  });
}

document.addEventListener("DOMContentLoaded", function () {
  var retry = document.getElementById("homeRetry");
  if (retry) { retry.addEventListener("click", loadHomeProducts); }
  loadHomeProducts();
});
