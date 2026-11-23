Full Name: Luise King'oo Nzomo
Admission Number: CIT-223-071/2024
Live Site:https://campusmarket-luisenzomo.vercel.app/



**CampusMarket**
A simple campus marketplace website built with HTML, CSS, and JavaScript.

**What It Does**
CampusMarket lets students browse and search listings, filter by category, add items to a cart, and register an account.

**Files**     
index.html	   Homepage with hero banner, recommended products (from products.json), and "How it works"
catalog.html	 Catalog shell: search, category filter, gallery and cart. Cards are built from products.json
register.html  Account registration form
styles.css	   All styling for the site
app.js	       Builds the catalog from fetched data; search, filters, sort, quantity totals, gallery, wishlist, quick view
cart.js	       Shopping cart logic (shared across all pages) plus theme, toasts, newsletter, back-to-top
products.json  All product data (name, category, price, rating, image, alt text, ...)
products.js    The single fetch() of products.json, with loading/error handling, and the home page cards
register.js	   Registration form validation

**Features**
Live search filtering by product name or category

**Category filter buttons**

Filter-driven image gallery with previous/next and thumbnails

Quantity inputs with validation and live line totals

Shopping cart with badge count, dropdown panel, and remove buttons

Cart saved to localStorage so it persists across pages

Registration form with specific validation messages

Animated confirmation on successful signup

Responsive layout for mobile and desktop

**How to Run**
The products are loaded with fetch(), and browsers block fetch() on file:// pages, so use the live site above or a tiny local server:

Download all files into one folder (keep products.json and the images beside the HTML files).

In that folder run: python3 -m http.server 8000

Open http://localhost:8000 in any modern browser.

No installation or build tools are needed beyond Python (or any static server, e.g. VS Code Live Server).

**How the catalog loads (fetch)**
1. DOMContentLoaded fires and the page shows "Loading products..."
2. fetchProducts() (products.js) calls fetch("products.json") and awaits the response
3. response.ok is checked; a 404/500 throws an error
4. response.json() is awaited and the result must be an array
5. The array goes to app.js, which builds every card with DOM methods, hides the loading message and shows the catalog
6. Search, category, price, saved and sort all filter/sort that fetched array, and the gallery is rebuilt from the filtered result
If any step fails (file missing, offline, broken JSON) a clear message and a "Try again" button appear; the header, navigation, cart, theme toggle and styling keep working.

**URL Parameters**
The catalog page accepts:

catalog.html?category=Textbooks — filter by category

catalog.html?search=calculator — pre-fill the search box

**Tech**
HTML5

CSS3 (flexbox, transitions, keyframe animations)

Vanilla JavaScript (no frameworks)

fetch() with async/await for the product data

Browser localStorage for the cart


**Web 2.0 Features (static, no backend)**
Dark / light theme toggle (remembers your choice)

Wishlist hearts saved in localStorage, plus a "Saved" filter

Quick-view popup with Share (native share sheet or copy link)

Sort (price, rating, name) and price-range filter with live result count

Toast notifications, scroll-reveal animations, back-to-top button

Home page: testimonials (sample text), FAQ accordion, newsletter form (demo only)

These live in styles.css (styling), cart.js (theme, toasts, newsletter, scroll reveal) and app.js (wishlist, quick view, sort and price filter).
