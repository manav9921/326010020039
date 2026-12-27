/* =========================================================
   FOODIE HUB – script.js
   Features:
   1. Menu data
   2. Showing food cards and category filter
   3. Shopping cart (saved in localStorage)
   4. Page switching using the URL hash
   5. Contact form validation
   6. Checkout and order confirmation
   ========================================================= */


// ---------- 1. MENU DATA ----------
// Each food item is one object. You can add or change items here.
const menuItems = [
  // ---- Pizza ----
  { id: 1, name: "Margherita Pizza", category: "pizza", price: 249, emoji: "🍕", image: "images/margherita.jpg", description: "Classic tomato sauce, fresh mozzarella and basil leaves.", featured: true },
  { id: 2, name: "Farmhouse Pizza", category: "pizza", price: 299, emoji: "🍕", image: "images/farmhouse.jpg", description: "Loaded with onion, capsicum, tomato and sweet corn." },
  { id: 3, name: "Paneer Tikka Pizza", category: "pizza", price: 329, emoji: "🍕", image: "images/paneer-tikka-pizza.jpg", description: "Smoky paneer tikka with a spicy Indian masala topping." },
  { id: 4, name: "Pepperoni Pizza", category: "pizza", price: 349, emoji: "🍕", image: "images/pepperoni.jpg", description: "Crispy pepperoni slices with extra melted cheese." },

  // ---- Burger ----
  { id: 5, name: "Classic Veg Burger", category: "burger", price: 129, emoji: "🍔", image: "images/veg-burger.jpg", description: "Crispy veg patty with lettuce, tomato and mayo.", featured: true },
  { id: 6, name: "Chicken Burger", category: "burger", price: 179, emoji: "🍔", image: "images/chicken-burger.jpg", description: "Juicy grilled chicken patty with cheese and onions." },
  { id: 7, name: "Cheese Burger", category: "burger", price: 199, emoji: "🍔", image: "images/cheese-burger.jpg", description: "Extra cheese slice melted over a golden patty." },
  { id: 8, name: "Double Patty Burger", category: "burger", price: 249, emoji: "🍔", image: "images/double-burger.jpg", description: "Two patties, double cheese, for a big appetite." },

  // ---- Indian Food ----
  { id: 9, name: "Masala Dosa", category: "indian", price: 99, emoji: "🥞", image: "images/masala-dosa.jpg", description: "Crispy rice crepe filled with spiced potato masala.", featured: true },
  { id: 10, name: "Paneer Butter Masala", category: "indian", price: 229, emoji: "🍛", image: "images/paneer-butter-masala.jpg", description: "Soft paneer cubes in a rich, creamy tomato gravy." },
  { id: 11, name: "Chole Bhature", category: "indian", price: 149, emoji: "🍛", image: "images/chole-bhature.jpg", description: "Spicy chickpea curry served with fluffy fried bread." },
  { id: 12, name: "Veg Biryani", category: "indian", price: 199, emoji: "🍚", image: "images/veg-biryani.jpg", description: "Fragrant basmati rice cooked with vegetables and spices." },

  // ---- Chinese ----
  { id: 13, name: "Veg Hakka Noodles", category: "chinese", price: 149, emoji: "🍜", image: "images/hakka-noodles.jpg", description: "Stir-fried noodles with fresh vegetables and soy sauce." },
  { id: 14, name: "Chicken Fried Rice", category: "chinese", price: 179, emoji: "🍚", image: "images/chicken-fried-rice.jpg", description: "Wok-tossed rice with chicken, egg and spring onions." },
  { id: 15, name: "Veg Manchurian", category: "chinese", price: 169, emoji: "🥟", image: "images/veg-manchurian.jpg", description: "Crispy vegetable balls in a tangy garlic sauce." },
  { id: 16, name: "Schezwan Chicken", category: "chinese", price: 219, emoji: "🍗", image: "images/schezwan-chicken.jpg", description: "Chicken tossed in a hot and spicy Schezwan sauce." },

  // ---- Drinks ----
  { id: 17, name: "Cold Coffee", category: "drinks", price: 119, emoji: "🥤", image: "images/cold-coffee.jpg", description: "Chilled creamy coffee blended with ice cream." },
  { id: 18, name: "Mango Lassi", category: "drinks", price: 99, emoji: "🥭", image: "images/mango-lassi.jpg", description: "Thick yogurt drink made with fresh mango pulp.", featured: true },
  { id: 19, name: "Fresh Lime Soda", category: "drinks", price: 79, emoji: "🍋", image: "images/lime-soda.jpg", description: "Refreshing lime soda, sweet or salted." },
  { id: 20, name: "Masala Chaas", category: "drinks", price: 59, emoji: "🥛", image: "images/masala-chaas.jpg", description: "Cool spiced buttermilk with roasted cumin." }
];

// Short names for the category tags on each card
const categoryNames = {
  pizza: "Pizza",
  burger: "Burger",
  indian: "Indian Food",
  chinese: "Chinese",
  drinks: "Drinks"
};

const DELIVERY_FEE = 30;      // flat delivery fee in rupees
const CART_KEY = "foodieHubCart"; // key used in localStorage

let cart = [];                // cart items: [{ id: 1, qty: 2 }, ...]
let toastTimer;               // used to hide the popup message


// ---------- 2. HELPER FUNCTIONS ----------

// Find a menu item by its id
function findItem(id) {
  return menuItems.find(item => item.id === id);
}

// Load the cart from localStorage (if nothing is saved, start empty)
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    // Remove any item that no longer exists in the menu
    return saved.filter(entry => findItem(entry.id));
  } catch (error) {
    return [];
  }
}

// Save the cart to localStorage
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Calculate item count, subtotal, delivery and total
function getTotals() {
  let items = 0;
  let subtotal = 0;

  cart.forEach(entry => {
    const item = findItem(entry.id);
    items += entry.qty;
    subtotal += item.price * entry.qty;
  });

  const delivery = cart.length > 0 ? DELIVERY_FEE : 0;
  return { items, subtotal, delivery, total: subtotal + delivery };
}

// Show a small popup message at the bottom of the screen
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// Validation helpers (return true or false)
function isValidName(value) {
  return /^[A-Za-z][A-Za-z .]{2,}$/.test(value);
}

function isValidPhone(value) {
  // Indian mobile numbers: 10 digits, starting with 6, 7, 8 or 9
  return /^[6-9]\d{9}$/.test(value);
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// Show or clear an error message under a form field.
// Returns true if the field is valid (message is empty).
function setError(inputId, errorId, message) {
  document.getElementById(errorId).textContent = message;
  document.getElementById(inputId).classList.toggle("invalid", message !== "");
  return message === "";
}


// ---------- 3. SHOWING FOOD CARDS ----------

// Build one food card (HTML element)
function createFoodCard(item) {
  const card = document.createElement("div");
  card.className = "food-card";

  // The emoji shows first. If the image loads, it covers the emoji.
  // If the image is missing, onerror removes it and the emoji stays.
  card.innerHTML = `
    <div class="food-img">
      <span class="food-emoji">${item.emoji}</span>
      <img src="${item.image}" alt="${item.name}" onerror="this.remove()">
    </div>
    <div class="food-body">
      <span class="food-tag">${categoryNames[item.category]}</span>
      <h3>${item.name}</h3>
      <p class="food-desc">${item.description}</p>
      <div class="food-footer">
        <span class="price">₹${item.price}</span>
        <button class="btn btn-add" data-id="${item.id}">Add to Cart</button>
      </div>
    </div>
  `;
  return card;
}

// Show the featured items on the Home page
function renderFeatured() {
  const grid = document.getElementById("featuredGrid");
  grid.innerHTML = "";
  menuItems
    .filter(item => item.featured)
    .forEach(item => grid.appendChild(createFoodCard(item)));
}

// Show menu items on the Menu page (all, or one category)
function renderMenu(category) {
  const grid = document.getElementById("menuGrid");
  grid.innerHTML = "";

  const items = category === "all"
    ? menuItems
    : menuItems.filter(item => item.category === category);

  items.forEach(item => grid.appendChild(createFoodCard(item)));
}


// ---------- 4. CART FUNCTIONS ----------

function addToCart(id) {
  const existing = cart.find(entry => entry.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: id, qty: 1 });
  }

  saveCart();
  refreshCartUI();
  showToast(findItem(id).name + " added to cart");
}

function changeQuantity(id, change) {
  const entry = cart.find(item => item.id === id);
  if (!entry) return;

  entry.qty += change;

  // If quantity becomes 0, remove the item completely
  if (entry.qty <= 0) {
    removeFromCart(id);
    return;
  }

  saveCart();
  refreshCartUI();
}

function removeFromCart(id) {
  cart = cart.filter(entry => entry.id !== id);
  saveCart();
  refreshCartUI();
  showToast("Item removed from cart");
}

// Draw the cart items on the Cart page
function renderCart() {
  const container = document.getElementById("cartItems");

  // If the cart is empty, show a message instead
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <p>🛒 Your cart is empty.</p>
        <a href="#menu" class="btn btn-primary">Browse Menu</a>
      </div>
    `;
    return;
  }

  container.innerHTML = "";

  cart.forEach(entry => {
    const item = findItem(entry.id);
    const row = document.createElement("div");
    row.className = "cart-row";

    row.innerHTML = `
      <div class="cart-info">
        <h4>${item.name}</h4>
        <p>₹${item.price} each</p>
      </div>
      <div class="qty-control">
        <button class="qty-btn" data-action="decrease" data-id="${item.id}">−</button>
        <span>${entry.qty}</span>
        <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
      </div>
      <strong class="cart-subtotal">₹${item.price * entry.qty}</strong>
      <button class="remove-btn" data-action="remove" data-id="${item.id}">🗑 Remove</button>
    `;

    container.appendChild(row);
  });
}

// Update everything that shows cart information
function refreshCartUI() {
  const totals = getTotals();

  document.getElementById("cartCount").textContent = totals.items;
  document.getElementById("summaryItems").textContent = totals.items;
  document.getElementById("summarySubtotal").textContent = "₹" + totals.subtotal;
  document.getElementById("summaryDelivery").textContent = "₹" + totals.delivery;
  document.getElementById("summaryTotal").textContent = "₹" + totals.total;
  document.getElementById("payTotal").textContent = "₹" + totals.total;

  renderCart();
}


// ---------- 5. PAGE NAVIGATION ----------

// Show only one page and highlight the matching nav link
function showPage(pageId) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === pageId);
    page.classList.toggle("hidden", page.id !== pageId);
  });

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.page === pageId);
  });

  // Close the mobile menu after choosing a page
  document.getElementById("navLinks").classList.remove("open");

  window.scrollTo(0, 0);
}

// Read the URL hash (for example #menu) and show that page
function handleRoute() {
  let page = location.hash.replace("#", "") || "home";
  const validPages = ["home", "menu", "cart", "checkout", "about", "contact"];

  if (!validPages.includes(page)) {
    page = "home";
  }

  // Checkout needs items in the cart
  if (page === "checkout" && cart.length === 0) {
    showToast("Add some items before checkout.");
    location.hash = "cart";
    return;
  }

  showPage(page);
}


// ---------- 6. CHECKOUT ----------

function placeOrder(event) {
  event.preventDefault();

  if (cart.length === 0) {
    showToast("Your cart is empty!");
    return;
  }

  const name = document.getElementById("custName").value.trim();
  const mobile = document.getElementById("custMobile").value.trim();
  const address = document.getElementById("custAddress").value.trim();

  // Validate every field. The && makes sure all checks run and all errors show.
  const nameOk = setError("custName", "custNameError",
    isValidName(name) ? "" : "Enter a valid name (letters only, at least 3).");
  const mobileOk = setError("custMobile", "custMobileError",
    isValidPhone(mobile) ? "" : "Enter a valid 10-digit mobile number.");
  const addressOk = setError("custAddress", "custAddressError",
    address.length >= 10 ? "" : "Address must be at least 10 characters.");

  if (!(nameOk && mobileOk && addressOk)) {
    return; // stop if anything is invalid
  }

  // Save the order details for the confirmation box
  const totals = getTotals();
  const orderId = "FH" + Date.now().toString().slice(-6);

  document.getElementById("orderId").textContent = orderId;
  document.getElementById("confirmName").textContent = name;
  document.getElementById("confirmItems").textContent = totals.items;
  document.getElementById("confirmTotal").textContent = "₹" + totals.total;
  document.getElementById("confirmAddress").textContent = address;

  // Clear the cart and show confirmation
  cart = [];
  saveCart();
  refreshCartUI();

  document.getElementById("checkoutForm").reset();
  document.getElementById("checkoutForm").classList.add("hidden");
  document.getElementById("confirmBox").classList.remove("hidden");

  showToast("Order placed successfully!");
}


// ---------- 7. CONTACT FORM ----------

function sendContactMessage(event) {
  event.preventDefault();

  const name = document.getElementById("contactName").value.trim();
  const email = document.getElementById("contactEmail").value.trim();
  const phone = document.getElementById("contactPhone").value.trim();
  const message = document.getElementById("contactMessage").value.trim();
  const successBox = document.getElementById("contactSuccess");

  const nameOk = setError("contactName", "contactNameError",
    isValidName(name) ? "" : "Enter a valid name (letters only, at least 3).");
  const emailOk = setError("contactEmail", "contactEmailError",
    isValidEmail(email) ? "" : "Enter a valid email address.");
  const phoneOk = setError("contactPhone", "contactPhoneError",
    isValidPhone(phone) ? "" : "Enter a valid 10-digit phone number.");
  const messageOk = setError("contactMessage", "contactMessageError",
    message.length >= 10 ? "" : "Message must be at least 10 characters.");

  if (!(nameOk && emailOk && phoneOk && messageOk)) {
    successBox.classList.add("hidden");
    return;
  }

  successBox.textContent = `Thank you, ${name}! Your message has been sent. We will contact you soon.`;
  successBox.classList.remove("hidden");
  document.getElementById("contactForm").reset();
  showToast("Message sent!");
}


// ---------- 8. SET UP EVENTS AND START THE WEBSITE ----------

function init() {
  // Load saved cart
  cart = loadCart();

  // Show the content
  renderFeatured();
  renderMenu("all");
  refreshCartUI();
  handleRoute();

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();

  // Hamburger menu button (mobile)
  document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("open");
  });

  // Page change when the link or hash changes
  window.addEventListener("hashchange", handleRoute);

  // Category filter buttons on the Menu page
  document.getElementById("filterBar").addEventListener("click", event => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;

    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    renderMenu(button.dataset.category);
  });

  // "Add to Cart" buttons (on the menu and featured cards)
  document.addEventListener("click", event => {
    const addButton = event.target.closest(".btn-add");
    if (addButton) {
      addToCart(Number(addButton.dataset.id));
    }
  });

  // +, −, and Remove buttons on the Cart page
  document.getElementById("cartItems").addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "increase") changeQuantity(id, 1);
    if (action === "decrease") changeQuantity(id, -1);
    if (action === "remove") removeFromCart(id);
  });

  // Proceed to Checkout button
  document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) {
      showToast("Your cart is empty!");
      return;
    }
    location.hash = "checkout";
  });

  // Checkout form submit
  document.getElementById("checkoutForm").addEventListener("submit", placeOrder);

  // Back to Menu button after an order is placed
  document.getElementById("backToMenuBtn").addEventListener("click", () => {
    document.getElementById("confirmBox").classList.add("hidden");
    document.getElementById("checkoutForm").classList.remove("hidden");
    location.hash = "menu";
  });

  // Contact form submit
  document.getElementById("contactForm").addEventListener("submit", sendContactMessage);
}

// Start the website once the HTML is ready
document.addEventListener("DOMContentLoaded", init);