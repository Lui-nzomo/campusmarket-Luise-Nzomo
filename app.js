// app.js
// Handles the search box, the category buttons, and the quantity x price total
// for the catalog page.


var currentCategory = "all";

// runs every time someone types in the search box
// or clicks a category button
function filterListings() {
  var searchBox = document.getElementById("searchInput");
  var searchValue = searchBox.value.toLowerCase();

  // get every product card on the page
  var listings = document.querySelectorAll(".listing");

  // loop through each product card and decide if it should show or hide
  for (var i = 0; i < listings.length; i++) {
    var listing = listings[i];
    var name = listing.getAttribute("data-name").toLowerCase();
    var category = listing.getAttribute("data-category");

    var matchesSearch = name.indexOf(searchValue) !== -1;
    var matchesCategory = (currentCategory === "all") || (category === currentCategory);

    if (matchesSearch && matchesCategory) {
      listing.style.display = "block";
    } else {
      listing.style.display = "none";
    }
  }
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

// called when someone changes the quantity number on a product
function updateTotal(inputElement) {
  var listing = inputElement.closest(".listing");
  var price = parseFloat(listing.getAttribute("data-price"));
  var quantity = parseInt(inputElement.value);

  var totalBox = listing.querySelector(".line-total");

  // if the box is empty or someone types something odd, don't crash - just show 0
  if (isNaN(quantity) || quantity < 1) {
    totalBox.textContent = "Total: KSh 0";
  } else {
    var total = price * quantity;
    totalBox.textContent = "Total: KSh " + total;
  }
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
