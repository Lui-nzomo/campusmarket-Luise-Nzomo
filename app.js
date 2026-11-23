// app.js
// Catalog page. Order of operations on page load:
//   1. DOMContentLoaded -> loadCatalog() shows "Loading products..."
//   2. fetchProducts() (products.js) calls fetch("products.json") and awaits the response
//   3. response.ok is checked, then response.json() is awaited
//   4. the array comes back here, the cards are built with DOM methods
//   5. filter, sort, gallery, totals, wishlist and quick view all work from that array
// (createEl, fetchProducts, starString, discountPercent come from products.js;
//  formatKSh and addToCart come from cart.js. Both are loaded on this page.)

let products = [];          // THE array that came back from fetch (current display order)
let originalOrder = [];     // the order products.json gave us, used by "Featured" sort
const cardById = {};        // product id -> its card element
let currentCategory = "all";
let savedOnly = false;
let wishlist = [];          // product names saved with the heart
let quickViewProduct = null;

let galleryItems = [];
let galleryIndex = 0;

function byId(id) { return document.getElementById(id); }

// ---------- loading state, error state ----------

function showLoading() {
  byId("loadStatus").hidden = false;
  byId("loadError").hidden = true;
  byId("catalogContent").hidden = true;
}

function showLoadError(message) {
  byId("loadStatus").hidden = true;
  byId("catalogContent").hidden = true;
  byId("loadErrorText").textContent = message;
  byId("loadError").hidden = false;
}

function showCatalog() {
  byId("loadStatus").hidden = true;
  byId("loadError").hidden = true;
  byId("catalogContent").hidden = false;
}

// ---------- quantity validation (shared by the totals and Add to Cart) ----------

function validateQuantity(rawValue) {
  const raw = String(rawValue).trim();
  if (raw === "")              { return { valid: false, message: "Please enter a quantity." }; }
  const num = Number(raw);
  if (!isFinite(num))          { return { valid: false, message: "Quantity must be a number." }; }
  if (num < 1)                 { return { valid: false, message: "Quantity must be at least 1." }; }
  if (!Number.isInteger(num))  { return { valid: false, message: "Quantity must be a whole number." }; }
  return { valid: true, value: num };
}

// Updates one card's line total. Only a quantity that PASSED validation is used;
// otherwise the total is dashed out and the reason is shown.
// Returns the valid quantity, or null when it failed.
function updateLineTotal(product, input, card) {
  const errorBox = card.querySelector(".qty-error");
  const totalBox = card.querySelector(".line-total");
  const result = validateQuantity(input.value);

  if (!result.valid) {
    errorBox.textContent = result.message;
    errorBox.classList.add("show");
    input.classList.add("invalid-input");
    totalBox.textContent = "Total: KSh —";
    return null;
  }

  errorBox.textContent = "";
  errorBox.classList.remove("show");
  input.classList.remove("invalid-input");
  totalBox.textContent = "Total: " + formatKSh(product.price * result.value);
  return result.value;
}

// ---------- building the cards from the fetched data ----------

function buildCard(product) {
  const card = createEl("article", "listing");
  card.dataset.id = product.id;

  const heart = createEl("button", "wish-btn");
  heart.type = "button";
  heart.dataset.name = product.name;
  heart.addEventListener("click", function () { toggleWish(product.name); });
  card.appendChild(heart);

  const img = createEl("img", "listing-img");
  img.src = product.image;
  img.alt = product.alt || product.name;
  card.appendChild(img);

  const quickBtn = createEl("button", "qv-btn", "Quick view");
  quickBtn.type = "button";
  quickBtn.addEventListener("click", function () { openQuickView(product); });
  card.appendChild(quickBtn);

  card.appendChild(createEl("p", "category", product.category));
  card.appendChild(createEl("h3", null, product.name));
  card.appendChild(createEl("p", "rating", starString(product.rating, product.reviews)));
  card.appendChild(createEl("p", null, product.description || ""));
  card.appendChild(createEl("p", "meta", product.seller || ""));

  const priceRow = createEl("p", "price-row");
  priceRow.appendChild(createEl("span", "price", formatKSh(product.price)));
  const percent = discountPercent(product);
  if (percent > 0) {
    priceRow.appendChild(createEl("span", "old-price", formatKSh(product.oldPrice)));
    priceRow.appendChild(createEl("span", "discount-badge", "-" + percent + "%"));
  }
  card.appendChild(priceRow);

  const label = createEl("label");
  label.appendChild(document.createTextNode("Qty:"));
  const input = createEl("input", "qty-input");
  input.type = "number";
  input.min = "1";
  input.step = "1";
  input.value = "1";
  input.setAttribute("aria-label", "Quantity for " + product.name);
  label.appendChild(input);
  card.appendChild(label);

  const errorBox = createEl("p", "qty-error");
  errorBox.setAttribute("aria-live", "polite");
  card.appendChild(errorBox);

  card.appendChild(createEl("p", "line-total", "Total: " + formatKSh(product.price)));

  const addBtn = createEl("button", "add-to-cart-btn", "Add to Cart");
  addBtn.type = "button";
  card.appendChild(addBtn);

  input.addEventListener("input", function () { updateLineTotal(product, input, card); });

  addBtn.addEventListener("click", function () {
    const qty = updateLineTotal(product, input, card);
    if (qty === null) { return; }          // invalid: message shown, nothing added
    addToCart(product.name, product.price, qty);
    addBtn.textContent = "Added ✓";
    setTimeout(function () { addBtn.textContent = "Add to Cart"; }, 1000);
  });

  return card;
}

function renderCatalog() {
  const grid = byId("listingGrid");
  grid.replaceChildren();
  for (const product of products) {
    const card = buildCard(product);
    cardById[product.id] = card;
    grid.appendChild(card);
  }
}

// ---------- filtering: works on the fetched array, not on the HTML ----------

function matchesPriceRange(product) {
  const range = byId("priceSelect").value;
  if (range === "lt2")  { return product.price < 2000; }
  if (range === "mid")  { return product.price >= 2000 && product.price <= 5000; }
  if (range === "gt5")  { return product.price > 5000; }
  return true;
}

function filterListings() {
  const searchBox = byId("searchInput");
  const term = searchBox ? searchBox.value.toLowerCase().trim() : "";
  const visible = [];

  for (const product of products) {
    // the placeholder says "products, categories", so match both
    const matchesSearch =
      product.name.toLowerCase().includes(term) ||
      product.category.toLowerCase().includes(term);
    const matchesCategory = currentCategory === "all" || product.category === currentCategory;
    const matchesSaved = !savedOnly || wishlist.includes(product.name);
    const card = cardById[product.id];

    if (matchesSearch && matchesCategory && matchesPriceRange(product) && matchesSaved) {
      card.style.display = "";
      visible.push(product);
    } else {
      card.style.display = "none";
    }
  }

  byId("noResults").style.display = visible.length === 0 ? "block" : "none";
  byId("resultCount").textContent = visible.length + (visible.length === 1 ? " listing" : " listings");

  // the gallery is rebuilt from the same filtered array
  galleryIndex = 0;
  updateGallery(visible);
}

function setCategory(category) {
  const buttons = document.querySelectorAll(".category-btn");

  // match case-insensitively; unknown names fall back to "all"
  let matched = "all";
  for (const btn of buttons) {
    const value = btn.getAttribute("data-category");
    if (value.toLowerCase() === String(category).toLowerCase()) { matched = value; }
  }

  currentCategory = matched;
  filterListings();

  for (const btn of buttons) {
    btn.classList.toggle("active", btn.getAttribute("data-category") === matched);
  }
}

function sortProducts() {
  const mode = byId("sortSelect").value;
  const sorted = originalOrder.slice();
  sorted.sort(function (a, b) {
    if (mode === "low")    { return a.price - b.price; }
    if (mode === "high")   { return b.price - a.price; }
    if (mode === "rating") { return b.rating - a.rating; }
    if (mode === "az")     { return a.name.localeCompare(b.name); }
    return 0;                               // "Featured": keep products.json order
  });
  products = sorted;

  const grid = byId("listingGrid");
  for (const product of products) { grid.appendChild(cardById[product.id]); }
  filterListings();                         // re-run so the gallery follows the new order
}

// ---------- gallery: driven by the filtered products ----------

function updateGallery(visibleProducts) {
  galleryItems = visibleProducts.map(function (p) {
    return { src: p.image, alt: p.alt || p.name, title: p.name, price: p.price };
  });
  if (galleryIndex >= galleryItems.length) { galleryIndex = 0; }
  renderGalleryThumbs();
  renderGalleryImage();
}

function renderGalleryImage() {
  const imageEl = byId("galleryImage");
  const titleEl = byId("galleryTitle");
  const priceEl = byId("galleryPrice");
  const emptyEl = byId("galleryEmpty");

  if (galleryItems.length === 0) {
    imageEl.style.display = "none";
    titleEl.textContent = "";
    priceEl.textContent = "";
    emptyEl.style.display = "block";
    return;
  }

  emptyEl.style.display = "none";
  imageEl.style.display = "block";

  const item = galleryItems[galleryIndex];
  imageEl.setAttribute("src", item.src);
  imageEl.setAttribute("alt", item.alt);
  titleEl.textContent = item.title;
  priceEl.textContent = formatKSh(item.price);

  // restart the swap animation each time the image changes
  imageEl.classList.remove("swap");
  void imageEl.offsetWidth;
  imageEl.classList.add("swap");

  updateThumbActive();
}

function renderGalleryThumbs() {
  const thumbsBox = byId("galleryThumbs");
  thumbsBox.replaceChildren();

  galleryItems.forEach(function (item, index) {
    const btn = createEl("button", "gallery-thumb" + (index === galleryIndex ? " active" : ""));
    btn.type = "button";
    btn.setAttribute("aria-label", "Show " + item.title);

    const thumb = createEl("img");
    thumb.src = item.src;
    thumb.alt = item.alt;
    btn.appendChild(thumb);

    btn.addEventListener("click", function () {
      galleryIndex = index;
      renderGalleryImage();
    });
    thumbsBox.appendChild(btn);
  });
}

function updateThumbActive() {
  document.querySelectorAll(".gallery-thumb").forEach(function (thumb, i) {
    thumb.classList.toggle("active", i === galleryIndex);
  });
}

function galleryPrev() {
  if (galleryItems.length === 0) { return; }
  galleryIndex = (galleryIndex - 1 + galleryItems.length) % galleryItems.length;
  renderGalleryImage();
}

function galleryNext() {
  if (galleryItems.length === 0) { return; }
  galleryIndex = (galleryIndex + 1) % galleryItems.length;
  renderGalleryImage();
}

// ---------- wishlist ----------

function loadWishlist() {
  try {
    const saved = JSON.parse(localStorage.getItem("wishlist"));
    return Array.isArray(saved) ? saved : [];
  } catch (e) { return []; }
}

function saveWishlist() {
  try { localStorage.setItem("wishlist", JSON.stringify(wishlist)); } catch (e) { /* storage blocked */ }
}

function syncWish() {
  document.querySelectorAll(".wish-btn").forEach(function (b) {
    const on = wishlist.includes(b.dataset.name);
    b.classList.toggle("on", on);
    b.textContent = on ? "♥" : "♡";
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", (on ? "Remove from wishlist: " : "Save to wishlist: ") + b.dataset.name);
  });
  byId("savedToggle").textContent = "♥ Saved (" + wishlist.length + ")";
  if (quickViewProduct) {
    byId("qvWish").textContent = wishlist.includes(quickViewProduct.name) ? "♥ Saved" : "♡ Save";
  }
}

function toggleWish(name) {
  const i = wishlist.indexOf(name);
  if (i === -1) { wishlist.push(name); window.toast("Saved to your wishlist ♥"); }
  else          { wishlist.splice(i, 1); window.toast("Removed from wishlist"); }
  saveWishlist();
  syncWish();
  if (savedOnly) { filterListings(); }
}

// ---------- quick view (native <dialog> that lives in catalog.html) ----------

function openQuickView(product) {
  quickViewProduct = product;
  const dlg = byId("quickView");
  byId("qvImg").src = product.image;
  byId("qvImg").alt = product.alt || product.name;
  byId("qvCat").textContent = product.category;
  byId("qvTitle").textContent = product.name;
  byId("qvDesc").textContent = product.description || "";
  byId("qvPrice").textContent = formatKSh(product.price);
  byId("qvError").textContent = "";
  byId("qvError").classList.remove("show");
  syncWish();
  if (dlg.showModal) { dlg.showModal(); } else { dlg.setAttribute("open", ""); }
}

function closeQuickView() {
  const dlg = byId("quickView");
  if (dlg.close) { dlg.close(); } else { dlg.removeAttribute("open"); }
}

// ---------- loading the catalog ----------

async function loadCatalog() {
  showLoading();                                  // loading state, visible BEFORE the fetch

  const result = await fetchProducts();           // fetch, response, ok check, JSON: see products.js

  if (result.error) { showLoadError(result.error); return; }
  if (result.products.length === 0) { showLoadError("There are no products to show yet."); return; }

  products = result.products;
  originalOrder = products.slice();
  renderCatalog();                                // DOM built from the fetched array
  showCatalog();                                  // loading message replaced by the catalog
  syncWish();

  // ?search= and ?category= from the URL
  const params = new URLSearchParams(window.location.search);
  const searchParam = params.get("search");
  const categoryParam = params.get("category");
  if (searchParam) { byId("searchInput").value = searchParam; }

  if (categoryParam) { setCategory(categoryParam); }   // also runs filterListings
  else               { filterListings(); }
}

// ---------- every interaction is attached here with addEventListener ----------

document.addEventListener("DOMContentLoaded", function () {
  wishlist = loadWishlist();

  // live search while typing (does nothing harmful if no products loaded)
  byId("searchInput").addEventListener("input", function () { filterListings(); });

  // the header search is live on this page, so don't reload on submit
  byId("headerSearchForm").addEventListener("submit", function (event) { event.preventDefault(); });

  // category buttons read their category from data-category
  document.querySelectorAll(".category-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { setCategory(btn.getAttribute("data-category")); });
  });

  byId("galleryPrev").addEventListener("click", galleryPrev);
  byId("galleryNext").addEventListener("click", galleryNext);

  byId("sortSelect").addEventListener("change", sortProducts);
  byId("priceSelect").addEventListener("change", filterListings);
  byId("savedToggle").addEventListener("click", function () {
    savedOnly = !savedOnly;
    byId("savedToggle").setAttribute("aria-pressed", savedOnly ? "true" : "false");
    filterListings();
  });

  // quick view dialog
  const dlg = byId("quickView");
  dlg.querySelector(".qv-close").addEventListener("click", closeQuickView);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) { closeQuickView(); } });

  byId("qvAdd").addEventListener("click", function () {
    // uses the quantity typed on the card, and only if it passed validation
    const card = cardById[quickViewProduct.id];
    const input = card.querySelector(".qty-input");
    const qty = updateLineTotal(quickViewProduct, input, card);
    const errorBox = byId("qvError");
    if (qty === null) {
      errorBox.textContent = card.querySelector(".qty-error").textContent;
      errorBox.classList.add("show");
      return;
    }
    addToCart(quickViewProduct.name, quickViewProduct.price, qty);
    closeQuickView();                            // so the "added" toast is visible
  });

  byId("qvWish").addEventListener("click", function () { toggleWish(quickViewProduct.name); });

  byId("qvShare").addEventListener("click", function () {
    const name = quickViewProduct.name;
    const url = location.href.split("#")[0].split("?")[0] + "?search=" + encodeURIComponent(name);
    if (navigator.share) {
      navigator.share({ title: name, text: "Check this out on CampusMarket", url: url }).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        function () { window.toast("Link copied to clipboard"); },
        function () { window.toast(url); });
    } else {
      window.toast(url);
    }
  });

  // "Try again" after a failed load
  byId("retryBtn").addEventListener("click", loadCatalog);

  loadCatalog();
});
