/* ============================================================
   SHOPNEST - MAIN JAVASCRIPT
   Handles: Cart, Products, Auth, Admin, Filters, Toast
   ============================================================ */

// ============================================================
// PRODUCT DATA - Sample products
// ============================================================
const DEFAULT_PRODUCTS = [
  { id: 1, name: "Premium Wireless Headphones", category: "Electronics", price: 2999, originalPrice: 4999, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop", rating: 4.5, reviews: 234, badge: "Best Seller", description: "Experience crystal-clear audio with 40 hours battery life, active noise cancellation, and premium comfort cushions perfect for work or play." },
  { id: 2, name: "Slim Fit Casual Shirt", category: "Fashion", price: 899, originalPrice: 1499, image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop", rating: 4.2, reviews: 189, badge: "New", description: "Premium cotton blend slim fit shirt. Available in multiple colors. Perfect for casual and semi-formal occasions." },
  { id: 3, name: "Ergonomic Office Chair", category: "Furniture", price: 12999, originalPrice: 18999, image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop", rating: 4.7, reviews: 421, badge: "Top Rated", description: "Lumbar support, adjustable armrests, breathable mesh back. Perfect for long work hours." },
  { id: 4, name: "Stainless Steel Water Bottle", category: "Kitchen", price: 499, originalPrice: 799, image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop", rating: 4.4, reviews: 567, badge: "Sale", description: "Double-wall insulated, keeps cold 24 hours, hot 12 hours. BPA-free, leak-proof design." },
  { id: 5, name: "Smart Running Shoes", category: "Sports", price: 3499, originalPrice: 5499, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop", rating: 4.6, reviews: 312, badge: "New", description: "Lightweight mesh upper, responsive cushioning, ideal for daily training and long runs." },
  { id: 6, name: "Mechanical Keyboard", category: "Electronics", price: 4999, originalPrice: 7499, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop", rating: 4.8, reviews: 198, badge: "Best Seller", description: "RGB backlit mechanical keyboard with Cherry MX switches. N-key rollover, full anti-ghosting." },
  { id: 7, name: "Leather Laptop Bag", category: "Fashion", price: 1799, originalPrice: 2999, image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop", rating: 4.3, reviews: 145, badge: null, description: "Genuine leather 15.6\" laptop bag with multiple compartments, padded shoulder strap." },
  { id: 8, name: "Non-Stick Cookware Set", category: "Kitchen", price: 2299, originalPrice: 3499, image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=400&fit=crop", rating: 4.5, reviews: 289, badge: "Sale", description: "5-piece non-stick cookware set. PFOA-free coating, induction-compatible, dishwasher safe." },
  { id: 9, name: "Wireless Charging Pad", category: "Electronics", price: 1299, originalPrice: 1999, image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop", rating: 4.1, reviews: 203, badge: null, description: "15W fast wireless charging compatible with Qi-enabled devices. Slim design with LED indicator." },
  { id: 10, name: "Yoga Mat Premium", category: "Sports", price: 999, originalPrice: 1599, image: "https://images.unsplash.com/photo-1588286840104-8957b019727f?w=400&h=400&fit=crop", rating: 4.4, reviews: 378, badge: "New", description: "Extra thick 6mm eco-friendly TPE yoga mat with carrying strap. Non-slip texture on both sides." },
  { id: 11, name: "Smart LED Desk Lamp", category: "Furniture", price: 1599, originalPrice: 2499, image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop", rating: 4.6, reviews: 167, badge: null, description: "Touch-sensitive LED lamp with 5 color temperatures, USB charging port, eye-care technology." },
  { id: 12, name: "Sunglasses Polarized", category: "Fashion", price: 1199, originalPrice: 1899, image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop", rating: 4.3, reviews: 256, badge: "Sale", description: "Polarized UV400 protection lenses, lightweight frame, scratch-resistant coating, unisex design." }
];

// ============================================================
// LOCAL STORAGE HELPERS
// ============================================================
const Storage = {
  get: (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
  remove: (key) => localStorage.removeItem(key)
};

// Initialize products in localStorage if not set
function initProducts() {
  if (!Storage.get('sn_products')) {
    Storage.set('sn_products', DEFAULT_PRODUCTS);
  }
}

// ============================================================
// TOAST NOTIFICATIONS
// ============================================================
function showToast(message, type = 'default', duration = 3000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  const icons = { default: '🛍️', success: '✅', error: '❌', info: 'ℹ️' };
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || icons.default}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

// ============================================================
// CART MANAGEMENT
// ============================================================
const Cart = {
  getItems() { return Storage.get('sn_cart') || []; },
  saveItems(items) { Storage.set('sn_cart', items); this.updateCount(); },
  getCount() { return this.getItems().reduce((sum, i) => sum + i.qty, 0); },
  
  add(productId, qty = 1) {
    const products = Storage.get('sn_products') || DEFAULT_PRODUCTS;
    const product = products.find(p => p.id == productId);
    if (!product) return;
    const items = this.getItems();
    const existing = items.find(i => i.id == productId);
    if (existing) { existing.qty += qty; } else { items.push({ ...product, qty }); }
    this.saveItems(items);
    showToast(`"${product.name}" added to cart!`, 'success');
  },
  
  remove(productId) {
    const items = this.getItems().filter(i => i.id != productId);
    this.saveItems(items);
    showToast('Item removed from cart', 'info');
  },
  
  updateQty(productId, qty) {
    const items = this.getItems();
    const item = items.find(i => i.id == productId);
    if (item) {
      if (qty <= 0) { return this.remove(productId); }
      item.qty = qty;
      this.saveItems(items);
    }
  },
  
  getTotal() {
    return this.getItems().reduce((sum, i) => sum + (i.price * i.qty), 0);
  },
  
  clear() { this.saveItems([]); },
  
  updateCount() {
    const count = this.getCount();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }
};

// ============================================================
// STAR RATING HELPER
// ============================================================
function getStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

function renderStars(rating) {
  return `<span class="stars-display">${getStars(rating)}</span>`;
}

// ============================================================
// PRODUCT CARD BUILDER
// ============================================================
function buildProductCard(product) {
  const discount = Math.round((1 - product.price / product.originalPrice) * 100);
  return `
    <div class="product-card" data-id="${product.id}" data-category="${product.category}">
      <div class="product-card-img">
        <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x400/f1f0ed/9e9c96?text=Product'">
        ${product.badge ? `<div class="product-card-badges"><span class="badge badge-accent">${product.badge}</span></div>` : ''}
        <button class="product-card-wishlist" title="Add to wishlist">♡</button>
      </div>
      <div class="product-card-body">
        <div class="product-card-category">${product.category}</div>
        <h3 class="product-card-title">${product.name}</h3>
        <div class="product-card-rating">
          ${renderStars(product.rating)}
          <span class="rating-count">(${product.reviews})</span>
        </div>
        <div class="product-card-footer">
          <div class="product-price">
            <span class="price-current">₹${product.price.toLocaleString('en-IN')}</span>
            <span class="price-original">₹${product.originalPrice.toLocaleString('en-IN')} <span style="color:var(--success);font-size:0.75rem;">${discount}% off</span></span>
          </div>
          <div class="product-card-actions">
            <button class="add-cart-btn" onclick="Cart.add(${product.id})" title="Add to cart">🛒</button>
            <button class="view-btn" onclick="viewProduct(${product.id})">Details</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function viewProduct(id) {
  window.location.href = `product-details.html?id=${id}`;
}

// ============================================================
// NAVBAR HAMBURGER MENU
// ============================================================
function initHamburger() {
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (!hamburger || !mobileMenu) return;
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      mobileMenu.classList.remove('open');
    }
  });
}

// ============================================================
// NAV ACTIVE LINK
// ============================================================
function setActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-links a, .mobile-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

// ============================================================
// WISHLIST TOGGLE
// ============================================================
function initWishlist() {
  document.addEventListener('click', e => {
    if (e.target.classList.contains('product-card-wishlist')) {
      const btn = e.target;
      btn.textContent = btn.textContent === '♡' ? '♥' : '♡';
      btn.style.color = btn.textContent === '♥' ? 'var(--danger)' : '';
      if (btn.textContent === '♥') showToast('Added to wishlist!', 'success');
    }
  });
}

// ============================================================
// HOME PAGE
// ============================================================
function initHomePage() {
  const featuredGrid = document.getElementById('featured-products');
  if (!featuredGrid) return;
  initProducts();
  const products = Storage.get('sn_products') || DEFAULT_PRODUCTS;
  const featured = products.slice(0, 8);
  featuredGrid.innerHTML = featured.map(buildProductCard).join('');
  
  // Newsletter
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', e => {
      e.preventDefault();
      const email = newsletterForm.querySelector('input').value;
      if (!email) return;
      showToast('Thank you for subscribing! 🎉', 'success');
      newsletterForm.querySelector('input').value = '';
    });
  }
}

// ============================================================
// PRODUCTS PAGE
// ============================================================
function initProductsPage() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;
  initProducts();
  
  let products = Storage.get('sn_products') || DEFAULT_PRODUCTS;
  let filtered = [...products];
  
  function renderGrid() {
    const count = document.getElementById('product-count');
    if (count) count.textContent = filtered.length;
    if (filtered.length === 0) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--gray-400);">No products found. Try changing filters.</div>';
      return;
    }
    grid.innerHTML = filtered.map(buildProductCard).join('');
  }
  renderGrid();
  
  // Search
  const searchInput = document.getElementById('product-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase();
      filtered = products.filter(p =>
        p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
      applyFilters();
    });
  }
  
  // Category filters
  function applyFilters() {
    const checked = [...document.querySelectorAll('.category-filter:checked')].map(c => c.value);
    const maxPrice = parseInt(document.getElementById('max-price')?.value || 99999);
    const q = document.getElementById('product-search')?.value.toLowerCase() || '';
    filtered = products.filter(p => {
      const matchCat = checked.length === 0 || checked.includes(p.category);
      const matchPrice = p.price <= maxPrice;
      const matchSearch = p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return matchCat && matchPrice && matchSearch;
    });
    // Sort
    const sort = document.getElementById('sort-select')?.value;
    if (sort === 'price-asc') filtered.sort((a,b) => a.price - b.price);
    else if (sort === 'price-desc') filtered.sort((a,b) => b.price - a.price);
    else if (sort === 'rating') filtered.sort((a,b) => b.rating - a.rating);
    renderGrid();
  }
  
  document.querySelectorAll('.category-filter').forEach(cb => cb.addEventListener('change', applyFilters));
  
  const maxPriceInput = document.getElementById('max-price');
  const maxPriceDisplay = document.getElementById('max-price-display');
  if (maxPriceInput) {
    maxPriceInput.addEventListener('input', () => {
      if (maxPriceDisplay) maxPriceDisplay.textContent = '₹' + parseInt(maxPriceInput.value).toLocaleString('en-IN');
      applyFilters();
    });
  }
  
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) sortSelect.addEventListener('change', applyFilters);
  
  // View toggle (grid/list)
  document.querySelectorAll('.view-btn-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-btn-toggle').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const view = btn.dataset.view;
      grid.classList.toggle('list-view', view === 'list');
    });
  });
}

// ============================================================
// PRODUCT DETAILS PAGE
// ============================================================
function initProductDetails() {
  const container = document.getElementById('product-details-container');
  if (!container) return;
  initProducts();
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id'));
  const products = Storage.get('sn_products') || DEFAULT_PRODUCTS;
  const product = products.find(p => p.id === id);
  
  if (!product) {
    container.innerHTML = '<div style="text-align:center;padding:80px 20px;"><h2>Product not found</h2><a href="products.html" class="btn btn-primary" style="margin-top:20px;">Back to Products</a></div>';
    return;
  }
  
  const discount = Math.round((1 - product.price / product.originalPrice) * 100);
  const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  
  container.innerHTML = `
    <div class="product-details-grid">
      <div class="product-gallery">
        <div class="gallery-main" id="gallery-main">
          <img src="${product.image}" alt="${product.name}" id="main-img">
        </div>
        <div class="gallery-thumbs">
          ${[product.image, product.image, product.image].map((img, i) => `
            <div class="gallery-thumb ${i===0?'active':''}" onclick="changeMainImg(this, '${img}')">
              <img src="${img}" alt="thumb" style="filter:${i>0?`hue-rotate(${i*40}deg)`:''}" loading="lazy">
            </div>`).join('')}
        </div>
      </div>
      <div class="product-info">
        <div class="category-tag">${product.category}</div>
        <h1>${product.name}</h1>
        <div class="product-rating-row">
          ${renderStars(product.rating)}
          <span class="rating-count">${product.rating} (${product.reviews} reviews)</span>
          <span class="in-stock">✓ In Stock</span>
        </div>
        <div class="product-price-row">
          <span class="detail-price">₹${product.price.toLocaleString('en-IN')}</span>
          <span class="detail-original">₹${product.originalPrice.toLocaleString('en-IN')}</span>
          <span class="detail-discount">${discount}% OFF</span>
        </div>
        <p class="product-description">${product.description}</p>
        <div class="product-options">
          <div>
            <div class="option-label">Color</div>
            <div class="color-options">
              <div class="color-swatch active" style="background:#1a2340;" title="Navy"></div>
              <div class="color-swatch" style="background:#e74c3c;" title="Red"></div>
              <div class="color-swatch" style="background:#2ecc71;" title="Green"></div>
              <div class="color-swatch" style="background:#f4a020;" title="Amber"></div>
            </div>
          </div>
          <div>
            <div class="option-label">Quantity</div>
            <div style="display:flex;align-items:center;gap:16px;">
              <div class="quantity-selector">
                <button class="qty-btn" onclick="changeQty(-1)">−</button>
                <div class="qty-display" id="qty-display">1</div>
                <button class="qty-btn" onclick="changeQty(1)">+</button>
              </div>
            </div>
          </div>
        </div>
        <div class="add-to-cart-detail">
          <button class="btn btn-primary" style="flex:1;" onclick="addToCartDetail(${product.id})">🛒 Add to Cart</button>
          <button class="btn btn-outline" onclick="Cart.add(${product.id}); window.location.href='cart.html'">Buy Now</button>
        </div>
        <div class="product-meta">
          <div class="meta-row"><span class="meta-label">Category</span><span class="meta-value">${product.category}</span></div>
          <div class="meta-row"><span class="meta-label">SKU</span><span class="meta-value">SN-${product.id.toString().padStart(5,'0')}</span></div>
          <div class="meta-row"><span class="meta-label">Shipping</span><span class="meta-value" style="color:var(--success);">Free Delivery</span></div>
          <div class="meta-row"><span class="meta-label">Returns</span><span class="meta-value">7-Day Returns</span></div>
        </div>
      </div>
    </div>
    ${related.length > 0 ? `
      <div style="margin-top:64px;">
        <h2 class="section-title">Related Products</h2>
        <p class="section-subtitle">You might also like these items</p>
        <div class="grid-4">${related.map(buildProductCard).join('')}</div>
      </div>` : ''}
  `;
  
  // Color swatches
  container.querySelectorAll('.color-swatch').forEach(s => {
    s.addEventListener('click', () => {
      container.querySelectorAll('.color-swatch').forEach(x => x.classList.remove('active'));
      s.classList.add('active');
    });
  });
}

window.changeMainImg = function(thumb, src) {
  document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
  document.getElementById('main-img').src = src;
};

let qty = 1;
window.changeQty = function(delta) {
  qty = Math.max(1, qty + delta);
  document.getElementById('qty-display').textContent = qty;
};

window.addToCartDetail = function(id) {
  Cart.add(id, qty);
};

// ============================================================
// CART PAGE
// ============================================================
function initCartPage() {
  const container = document.getElementById('cart-container');
  if (!container) return;
  
  function renderCart() {
    const items = Cart.getItems();
    if (items.length === 0) {
      container.innerHTML = `
        <div class="cart-layout">
          <div class="empty-cart">
            <div class="empty-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added anything to your cart yet.</p>
            <a href="products.html" class="btn btn-primary">Start Shopping</a>
          </div>
        </div>`;
      return;
    }
    
    const subtotal = Cart.getTotal();
    const shipping = subtotal >= 999 ? 0 : 99;
    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + shipping + tax;
    
    container.innerHTML = `
      <div class="cart-layout">
        <div class="cart-items-section">
          <h2 style="font-family:var(--font-display);font-size:1.4rem;color:var(--primary);margin-bottom:4px;">Shopping Cart</h2>
          <p style="color:var(--gray-400);font-size:0.9rem;margin-bottom:20px;">${items.length} item${items.length > 1 ? 's' : ''} in your cart</p>
          ${items.map(item => `
            <div class="cart-item" id="cart-item-${item.id}">
              <div class="cart-item-img">
                <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/100x100/f1f0ed/9e9c96?text=Product'">
              </div>
              <div class="cart-item-info">
                <div class="cart-item-category">${item.category}</div>
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</div>
                <div class="cart-item-controls">
                  <div class="quantity-selector">
                    <button class="qty-btn" onclick="updateCartQty(${item.id}, ${item.qty - 1})">−</button>
                    <div class="qty-display">${item.qty}</div>
                    <button class="qty-btn" onclick="updateCartQty(${item.id}, ${item.qty + 1})">+</button>
                  </div>
                  <span style="color:var(--gray-600);font-size:0.9rem;">= ₹${(item.price * item.qty).toLocaleString('en-IN')}</span>
                  <button class="cart-remove-btn" onclick="removeCartItem(${item.id})">🗑 Remove</button>
                </div>
              </div>
            </div>`).join('')}
        </div>
        <div class="cart-summary-box">
          <div class="cart-summary-title">Order Summary</div>
          <div class="summary-row"><span class="summary-label">Subtotal (${items.length} items)</span><span class="summary-value">₹${subtotal.toLocaleString('en-IN')}</span></div>
          <div class="summary-row"><span class="summary-label">Shipping</span><span class="summary-value" style="color:${shipping===0?'var(--success)':'inherit'}">${shipping === 0 ? 'FREE' : '₹' + shipping}</span></div>
          <div class="summary-row"><span class="summary-label">Tax (18% GST)</span><span class="summary-value">₹${tax.toLocaleString('en-IN')}</span></div>
          ${shipping > 0 ? `<div style="font-size:0.8rem;color:var(--accent);padding:8px 0;">Add ₹${(999-subtotal).toLocaleString('en-IN')} more for free shipping!</div>` : ''}
          <div class="promo-code-input">
            <input type="text" placeholder="Promo code" id="promo-input">
            <button class="btn btn-outline btn-sm" onclick="applyPromo()">Apply</button>
          </div>
          <div class="summary-row summary-total"><span class="summary-label">Total</span><span class="summary-value">₹${total.toLocaleString('en-IN')}</span></div>
          <button class="btn btn-primary btn-full" style="margin-top:16px;padding:14px;" onclick="checkout()">Proceed to Checkout</button>
          <a href="products.html" class="btn btn-outline btn-full" style="margin-top:10px;">Continue Shopping</a>
        </div>
      </div>`;
  }
  
  renderCart();
  
  window.updateCartQty = function(id, qty) { Cart.updateQty(id, qty); renderCart(); };
  window.removeCartItem = function(id) { Cart.remove(id); renderCart(); };
  window.applyPromo = function() {
    const val = document.getElementById('promo-input')?.value.toUpperCase();
    if (val === 'SAVE10') showToast('Promo code applied! 10% discount added.', 'success');
    else showToast('Invalid promo code.', 'error');
  };
  window.checkout = function() { showToast('Checkout coming soon! This is a demo.', 'info'); };
}

// ============================================================
// AUTH - LOGIN PAGE
// ============================================================
function initLoginPage() {
  const form = document.getElementById('login-form');
  if (!form) return;
  
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    let valid = true;
    
    // Validate email
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      showFieldError('email-error', 'Enter a valid email address.');
      valid = false;
    } else hideFieldError('email-error');
    
    // Validate password
    if (!password || password.length < 6) {
      showFieldError('password-error', 'Password must be at least 6 characters.');
      valid = false;
    } else hideFieldError('password-error');
    
    if (!valid) return;
    
    const users = Storage.get('sn_users') || [];
    const user = users.find(u => u.email === email && u.password === password);
    const isAdmin = email === 'admin@shopnest.com' && password === 'admin123';
    
    if (user || isAdmin) {
      const userData = isAdmin ? { name: 'Admin', email, role: 'admin' } : { ...user };
      Storage.set('sn_current_user', userData);
      showToast(`Welcome back, ${userData.name}! 👋`, 'success');
      setTimeout(() => {
        window.location.href = isAdmin || userData.role === 'admin' ? 'dashboard.html' : 'index.html';
      }, 1200);
    } else {
      showFieldError('password-error', 'Invalid email or password. Try admin@shopnest.com / admin123');
    }
  });
  
  // Toggle password visibility
  document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.textContent = isText ? '👁' : '🙈';
    });
  });
}

// ============================================================
// AUTH - REGISTER PAGE
// ============================================================
function initRegisterPage() {
  const form = document.getElementById('register-form');
  if (!form) return;
  
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    let valid = true;
    
    if (!name || name.length < 2) { showFieldError('name-error', 'Enter your full name.'); valid = false; } else hideFieldError('name-error');
    if (!email || !/\S+@\S+\.\S+/.test(email)) { showFieldError('email-error', 'Enter a valid email.'); valid = false; } else hideFieldError('email-error');
    if (!password || password.length < 6) { showFieldError('pass-error', 'Password must be at least 6 characters.'); valid = false; } else hideFieldError('pass-error');
    if (password !== confirm) { showFieldError('confirm-error', 'Passwords do not match.'); valid = false; } else hideFieldError('confirm-error');
    
    if (!valid) return;
    
    const users = Storage.get('sn_users') || [];
    if (users.find(u => u.email === email)) { showFieldError('email-error', 'Email already registered.'); return; }
    
    users.push({ name, email, password, role: 'user', createdAt: new Date().toISOString() });
    Storage.set('sn_users', users);
    showToast('Account created successfully! Please login.', 'success');
    setTimeout(() => window.location.href = 'login.html', 1500);
  });
}

function showFieldError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.classList.add('show'); }
}
function hideFieldError(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('show'); }
}

// ============================================================
// ADMIN DASHBOARD
// ============================================================
function initDashboard() {
  const addForm = document.getElementById('add-product-form');
  if (!addForm && !document.getElementById('admin-products-table')) return;
  initProducts();
  
  renderAdminTable();
  
  if (addForm) {
    addForm.addEventListener('submit', e => {
      e.preventDefault();
      const products = Storage.get('sn_products') || [];
      const newId = Math.max(...products.map(p => p.id), 0) + 1;
      const name = document.getElementById('ap-name').value.trim();
      const category = document.getElementById('ap-category').value;
      const price = parseInt(document.getElementById('ap-price').value);
      const originalPrice = parseInt(document.getElementById('ap-original-price').value);
      const image = document.getElementById('ap-image').value.trim();
      const description = document.getElementById('ap-description').value.trim();
      
      if (!name || !category || !price || !originalPrice) { showToast('Please fill all required fields.', 'error'); return; }
      
      products.push({ id: newId, name, category, price, originalPrice, image: image || 'https://via.placeholder.com/400x400/f1f0ed/9e9c96?text=' + encodeURIComponent(name), rating: 4.0, reviews: 0, badge: 'New', description: description || 'Product description.' });
      Storage.set('sn_products', products);
      showToast(`"${name}" added successfully!`, 'success');
      addForm.reset();
      renderAdminTable();
    });
  }
}

window.deleteProduct = function(id) {
  if (!confirm('Delete this product?')) return;
  const products = Storage.get('sn_products') || [];
  Storage.set('sn_products', products.filter(p => p.id !== id));
  showToast('Product deleted.', 'info');
  renderAdminTable();
};

function renderAdminTable() {
  const tbody = document.getElementById('admin-products-table');
  if (!tbody) return;
  const products = Storage.get('sn_products') || DEFAULT_PRODUCTS;
  tbody.innerHTML = products.map(p => `
    <tr>
      <td><div class="product-thumb"><img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/48x48'"></div></td>
      <td style="font-weight:600;">${p.name}</td>
      <td><span class="badge badge-accent" style="font-size:0.75rem;">${p.category}</span></td>
      <td>₹${p.price.toLocaleString('en-IN')}</td>
      <td>${renderStars(p.rating)} <small>(${p.reviews})</small></td>
      <td><span class="badge badge-success">Active</span></td>
      <td>
        <div class="table-actions">
          <button class="btn btn-sm btn-secondary" onclick="editProduct(${p.id})">✏️</button>
          <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.id})">🗑</button>
        </div>
      </td>
    </tr>`).join('');
  
  // Update stats
  const total = products.length;
  const el = document.getElementById('stat-products');
  if (el) el.textContent = total;
}

window.editProduct = function(id) {
  showToast('Edit mode: Update the form fields and re-add the product.', 'info');
  const products = Storage.get('sn_products') || DEFAULT_PRODUCTS;
  const p = products.find(x => x.id === id);
  if (!p) return;
  const f = (sel) => document.getElementById(sel);
  if (f('ap-name')) f('ap-name').value = p.name;
  if (f('ap-category')) f('ap-category').value = p.category;
  if (f('ap-price')) f('ap-price').value = p.price;
  if (f('ap-original-price')) f('ap-original-price').value = p.originalPrice;
  if (f('ap-image')) f('ap-image').value = p.image;
  if (f('ap-description')) f('ap-description').value = p.description;
  // Remove old product before re-add
  Storage.set('sn_products', products.filter(x => x.id !== id));
  document.querySelector('#add-product-form')?.scrollIntoView({ behavior: 'smooth' });
};

// ============================================================
// CONTACT PAGE
// ============================================================
function initContactPage() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('c-name').value.trim();
    const email = document.getElementById('c-email').value.trim();
    const message = document.getElementById('c-message').value.trim();
    let valid = true;
    if (!name) { showFieldError('cn-error', 'Name is required.'); valid = false; } else hideFieldError('cn-error');
    if (!email || !/\S+@\S+\.\S+/.test(email)) { showFieldError('ce-error', 'Enter a valid email.'); valid = false; } else hideFieldError('ce-error');
    if (!message || message.length < 10) { showFieldError('cm-error', 'Message must be at least 10 characters.'); valid = false; } else hideFieldError('cm-error');
    if (!valid) return;
    showToast('Message sent successfully! We\'ll get back to you soon. 📩', 'success');
    form.reset();
  });
}

// ============================================================
// USER AUTH STATUS - update navbar
// ============================================================
function updateAuthNav() {
  const user = Storage.get('sn_current_user');
  const authLinks = document.querySelector('.auth-nav-links');
  if (!authLinks) return;
  if (user) {
    authLinks.innerHTML = `
      <a href="${user.role === 'admin' ? 'dashboard.html' : '#'}" style="color:var(--accent);font-weight:600;">👤 ${user.name}</a>
      <a href="#" onclick="logout(); return false;">Logout</a>`;
  } else {
    authLinks.innerHTML = `
      <a href="login.html">Login</a>
      <a href="register.html" class="btn btn-primary btn-sm" style="padding:7px 14px;">Register</a>`;
  }
}

window.logout = function() {
  Storage.remove('sn_current_user');
  showToast('Logged out successfully.', 'info');
  setTimeout(() => window.location.href = 'index.html', 800);
};

// ============================================================
// DASHBOARD SIDEBAR NAVIGATION
// ============================================================
function initDashboardNav() {
  const links = document.querySelectorAll('[data-section]');
  const sections = document.querySelectorAll('.admin-section-wrapper');
  links.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      links.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const target = link.dataset.section;
      sections.forEach(s => {
        s.style.display = s.id === target ? 'block' : 'none';
      });
    });
  });
}

// ============================================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ============================================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
  });
}

// ============================================================
// HOME PAGE NAV SEARCH
// ============================================================
function initNavSearch() {
  const form = document.querySelector('.navbar-search');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = form.querySelector('input').value.trim();
    if (q) window.location.href = `products.html?search=${encodeURIComponent(q)}`;
  });
  // Pre-fill from URL on products page
  const params = new URLSearchParams(window.location.search);
  const search = params.get('search');
  if (search) {
    const input = document.getElementById('product-search');
    if (input) { input.value = search; input.dispatchEvent(new Event('input')); }
    form.querySelector('input').value = search;
  }
}

// ============================================================
// INITIALIZE EVERYTHING ON PAGE LOAD
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  Cart.updateCount();
  setActiveNav();
  initHamburger();
  initWishlist();
  updateAuthNav();
  initSmoothScroll();
  initNavSearch();
  
  // Page-specific init
  initHomePage();
  initProductsPage();
  initProductDetails();
  initCartPage();
  initLoginPage();
  initRegisterPage();
  initDashboard();
  initDashboardNav();
  initContactPage();
  
  // Animate cards on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });
  
  document.querySelectorAll('.product-card, .stat-card, .feature-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    observer.observe(el);
  });
});
