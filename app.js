// app.js
// Handles the search box, the category buttons, the quantity x price total,


var currentCategory = "all";


var galleryItems = [];
var galleryIndex = 0;

// runs every time someone types in the search box
// or clicks a category button
function filterListings() {
  var searchBox = document.getElementById("searchInput");
  var searchValue = searchBox.value.toLowerCase().trim();

  // get every product card on the page
  var listings = document.querySelectorAll(".listing");
  var visible = [];

  // loop through each product card and decide if it should show or hide
  for (var i = 0; i < listings.length; i++) {
    var listing = listings[i];
    var name = listing.getAttribute("data-name").toLowerCase();
    var category = listing.getAttribute("data-category");

    var matchesSearch = name.indexOf(searchValue) !== -1;
    var matchesCategory = (currentCategory === "all") || (category === currentCategory);

    if (matchesSearch && matchesCategory) {
      listing.style.display = "block";
      visible.push(listing);
    } else {
      listing.style.display = "none";
    }
  }

  // the gallery must reflect the filtered set, not the full catalog
  updateGallery(visible);
}

// called when a category button is clicked
function setCategory(category) {
  currentCategory = category;
  filterListings();

  // update which button looks "active"
  var buttons = document.querySelectorAll(".category-btn");
  for (var i = 0; i < buttons.length; i++) {
    if (buttons[i].getAttribute("data-category") === category) {
      buttons[i].classList.add("active");
    } else {
      buttons[i].classList.remove("active");
    }
  }
}

// gallery driven by the filter output 

function updateGallery(visibleListings) {
  galleryItems = [];

  for (var i = 0; i < visibleListings.length; i++) {
    var listing = visibleListings[i];
    var img = listing.querySelector(".listing-img");
    if (!img) { continue; }

    galleryItems.push({
      src: img.getAttribute("src"),
      alt: img.getAttribute("alt") || "",
      title: listing.getAttribute("data-name"),
      price: listing.getAttribute("data-price")
    });
  }

  // keep the index in range when the filter shrinks the set
  if (galleryIndex >= galleryItems.length) { galleryIndex = 0; }

  renderGalleryThumbs();
  renderGalleryImage();
}

function renderGalleryImage() {
  var imageEl = document.getElementById("galleryImage");
  var titleEl = document.getElementById("galleryTitle");
  var priceEl = document.getElementById("galleryPrice");
  var emptyEl = document.getElementById("galleryEmpty");
  if (!imageEl) { return; }

  if (galleryItems.length === 0) {
    imageEl.style.display = "none";
    if (titleEl) { titleEl.textContent = ""; }
    if (priceEl) { priceEl.textContent = ""; }
    if (emptyEl) { emptyEl.style.display = "block"; }
    return;
  }

  if (emptyEl) { emptyEl.style.display = "none"; }
  imageEl.style.display = "block";

  var item = galleryItems[galleryIndex];
  imageEl.setAttribute("src", item.src);
  imageEl.setAttribute("alt", item.alt);
  if (titleEl) { titleEl.textContent = item.title; }
  if (priceEl) { priceEl.textContent = "KSh " + Number(item.price).toLocaleString(); }

  // restart the swap animation each time the image changes
  imageEl.classList.remove("swap");
  void imageEl.offsetWidth; 
  imageEl.classList.add("swap");

  updateThumbActive();
}

function renderGalleryThumbs() {
  var thumbsBox = document.getElementById("galleryThumbs");
  if (!thumbsBox) { return; }
  thumbsBox.innerHTML = "";

  for (var i = 0; i < galleryItems.length; i++) {
    (function (index) {
      var item = galleryItems[index];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-thumb" + (index === galleryIndex ? " active" : "");
      btn.setAttribute("aria-label", "Show " + item.title);
      btn.innerHTML = '<img src="' + item.src + '" alt="' + item.alt + '">';
      btn.addEventListener("click", function () {
        galleryIndex = index;
        renderGalleryImage();
      });
      thumbsBox.appendChild(btn);
    })(i);
  }
}

function updateThumbActive() {
  var thumbs = document.querySelectorAll(".gallery-thumb");
  for (var i = 0; i < thumbs.length; i++) {
    if (i === galleryIndex) { thumbs[i].classList.add("active"); }
    else { thumbs[i].classList.remove("active"); }
  }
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

function updateTotal(inputElement) {
  var listing = inputElement.closest(".listing");
  var price = parseFloat(listing.getAttribute("data-price"));
  var totalBox = listing.querySelector(".line-total");
  var errorBox = listing.querySelector(".qty-error");
  var raw = String(inputElement.value).trim();

  function fail(message) {
    if (errorBox) {
      errorBox.textContent = message;
      errorBox.classList.add("show");
    }
    inputElement.classList.add("invalid-input");
    totalBox.textContent = "Total: KSh —";
  }

  function pass() {
    if (errorBox) {
      errorBox.textContent = "";
      errorBox.classList.remove("show");
    }
    inputElement.classList.remove("invalid-input");
  }

  if (raw === "")              { fail("Please enter a quantity.");         return; }
  var num = Number(raw);
  if (!isFinite(num))          { fail("Quantity must be a number.");       return; }
  if (num < 1)                 { fail("Quantity must be at least 1.");     return; }
  if (Math.floor(num) !== num) { fail("Quantity must be a whole number."); return; }

  pass();
  totalBox.textContent = "Total: KSh " + (price * num).toLocaleString();
}

// runs once the catalog page has finished loading
document.addEventListener("DOMContentLoaded", function () {
  var params = new URLSearchParams(window.location.search);
  var searchParam = params.get("search");
  var categoryParam = params.get("category");

  if (searchParam) {
    document.getElementById("searchInput").value = searchParam;
  }

  if (categoryParam) {
    setCategory(categoryParam); // this also runs filterListings for us
  } else {
    filterListings();
  }

  var headerSearchForm = document.getElementById("headerSearchForm");
  if (headerSearchForm) {
    headerSearchForm.addEventListener("submit", function (event) {
      event.preventDefault();
    });
  }
});