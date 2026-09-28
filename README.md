Full Name: Luise King'oo Nzomo
Admission Number: CIT-223-071/2024
Live Site:https://campusmarket-luisenzomo.vercel.app/



**CampusMarket**
A simple campus marketplace website built with HTML, CSS, and JavaScript.

**What It Does**
CampusMarket lets students browse and search listings, filter by category, add items to a cart, and register an account.

**Files**     
index.html	   Homepage with hero banner, recommended products, and "How it works"
catalog.html	 Product listings with search, category filter, gallery, and cart buttons
register.html  Account registration form
styles.css	   All styling for the site
app.js	       Search, category filter, quantity totals, and the gallery
cart.js	       Shopping cart logic (shared across all pages)
register.js	   Registration form validation

**Features**
Live search filtering by product name

**Category filter buttons**

Filter-driven image gallery with previous/next and thumbnails

Quantity inputs with validation and live line totals

Shopping cart with badge count, dropdown panel, and remove buttons

Cart saved to localStorage so it persists across pages

Registration form with specific validation messages

Animated confirmation on successful signup

Responsive layout for mobile and desktop

**How to Run**
Download all files into one folder.

Make sure the image files are in the same folder (e.g. Textbook.png, lamp.png, campus market logo.png).

Open index.html in any modern browser.

No installation, build tools, or server required.

**URL Parameters**
The catalog page accepts:

catalog.html?category=Textbooks — filter by category

catalog.html?search=calculator — pre-fill the search box

**Tech**
HTML5

CSS3 (flexbox, transitions, keyframe animations)

Vanilla JavaScript (no frameworks)

Browser localStorage for the cart
