/* ============================================================
   app.js — NovaTone Audio Shared Logic
   ============================================================ */

// ---- Product Data ----
const PRODUCTS = [
  {
    id: 1,
    name: 'NovaTone Lite Buds',
    category: 'Wireless Earbuds',
    price: 49,
    oldPrice: null,
    rating: 4.5,
    reviews: 128,
    badge: 'New',
    badgeClass: 'badge-new',
    desc: 'Lightweight earbuds with impressive 20-hour battery and Bluetooth 5.3 connectivity.',
    features: ['20 Hour Battery', 'Bluetooth 5.3', 'Fast Charging', 'IPX4 Splash Resistant'],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a2e' },
      { name: 'Pearl White', hex: '#f0f0f0' }
    ],
    img: 'assets/lite-buds.png',
    imgGrad: 'linear-gradient(135deg, #1a1a2e 0%, #4F46E5 100%)',
    slug: 'lite-buds'
  },
  {
    id: 2,
    name: 'NovaTone Air Pro',
    category: 'Wireless Earbuds',
    price: 99,
    oldPrice: 129,
    rating: 4.7,
    reviews: 256,
    badge: 'Popular',
    badgeClass: 'badge-hot',
    desc: 'Active noise cancellation with 30-hour battery and transparency mode for ultimate focus.',
    features: ['Active Noise Cancellation', '30 Hour Battery', 'Transparency Mode', 'Hi-Res Wireless'],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a2e' },
      { name: 'Ocean Blue', hex: '#1D4ED8' },
      { name: 'Pearl White', hex: '#f0f0f0' }
    ],
    img: 'assets/air-pro.png',
    imgGrad: 'linear-gradient(135deg, #1D4ED8 0%, #4F46E5 100%)',
    slug: 'air-pro'
  },
  {
    id: 3,
    name: 'NovaTone Studio X',
    category: 'Over-Ear Headphones',
    price: 179,
    oldPrice: null,
    rating: 4.8,
    reviews: 94,
    badge: null,
    badgeClass: '',
    desc: 'Studio-grade audio quality with 40-hour battery and Hi-Res Audio certification.',
    features: ['Studio Quality Audio', '40 Hour Battery', 'Hi-Res Audio Certified', 'Foldable Design'],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a2e' },
      { name: 'Silver', hex: '#94A3B8' }
    ],
    img: 'assets/studio-x.png',
    imgGrad: 'linear-gradient(135deg, #374151 0%, #6B7280 100%)',
    slug: 'studio-x'
  },
  {
    id: 4,
    name: 'NovaTone Sport Beat',
    category: 'Sports Earbuds',
    price: 79,
    oldPrice: null,
    rating: 4.4,
    reviews: 183,
    badge: null,
    badgeClass: '',
    desc: 'Water-resistant sports earbuds with a secure fit and 25-hour battery for every workout.',
    features: ['IPX5 Water Resistant', 'Secure Fit Design', '25 Hour Battery', 'Heart Rate Ready'],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a2e' },
      { name: 'Sport Green', hex: '#22C55E' }
    ],
    img: 'assets/sport-beat.png',
    imgGrad: 'linear-gradient(135deg, #14532D 0%, #22C55E 100%)',
    slug: 'sport-beat'
  },
  {
    id: 5,
    name: 'NovaTone Max ANC',
    category: 'Premium Over-Ear',
    price: 299,
    oldPrice: 349,
    rating: 4.9,
    reviews: 62,
    badge: 'Premium',
    badgeClass: 'badge-new',
    desc: 'Adaptive ANC with spatial audio and premium leather finish. 50-hour battery life.',
    features: ['Adaptive ANC', 'Spatial Audio', '50 Hour Battery', 'Premium Leather Finish'],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a2e' },
      { name: 'Midnight Blue', hex: '#1E3A5F' }
    ],
    img: 'assets/max-anc.png',
    imgGrad: 'linear-gradient(135deg, #1E3A5F 0%, #4F46E5 100%)',
    slug: 'max-anc'
  },
  {
    id: 6,
    name: 'NovaTone Home Speaker',
    category: 'Smart Speakers',
    price: 149,
    oldPrice: null,
    rating: 4.6,
    reviews: 77,
    badge: null,
    badgeClass: '',
    desc: 'Immersive 360° sound with voice assistant and multi-room audio capabilities.',
    features: ['Voice Assistant', '360° Sound', 'Multi-Room Audio', 'Wi-Fi + Bluetooth'],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a2e' },
      { name: 'Warm Gray', hex: '#9CA3AF' }
    ],
    img: 'assets/home-speaker.png',
    imgGrad: 'linear-gradient(135deg, #1f2937 0%, #374151 100%)',
    slug: 'home-speaker'
  }
];

// ---- State Management ----
const State = {
  cart: JSON.parse(localStorage.getItem('nt_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('nt_wishlist') || '[]'),
  recentlyViewed: JSON.parse(localStorage.getItem('nt_recent') || '[]'),

  save() {
    localStorage.setItem('nt_cart', JSON.stringify(this.cart));
    localStorage.setItem('nt_wishlist', JSON.stringify(this.wishlist));
    localStorage.setItem('nt_recent', JSON.stringify(this.recentlyViewed));
    this.updateCartCount();
  },

  addToCart(productId, qty = 1, color = null, variant = null) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    const colorObj = color ? product.colors.find(c => c.name === color) : product.colors[0];
    const existing = this.cart.find(i => i.productId === productId && i.color === (colorObj?.name || ''));
    if (existing) {
      existing.qty += qty;
    } else {
      this.cart.push({
        productId,
        qty,
        color: colorObj?.name || product.colors[0]?.name || '',
        colorHex: colorObj?.hex || product.colors[0]?.hex || '#000',
        name: product.name,
        price: product.price,
        img: product.img,
        imgGrad: product.imgGrad,
        category: product.category
      });
    }
    this.save();
    Toast.show(`${product.name} added to cart`, 'success', '🛒');
  },

  removeFromCart(productId, color) {
    this.cart = this.cart.filter(i => !(i.productId === productId && i.color === color));
    this.save();
    Toast.show('Item removed from cart', '', '🗑️');
  },

  updateQty(productId, color, delta) {
    const item = this.cart.find(i => i.productId === productId && i.color === color);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    this.save();
  },

  toggleWishlist(productId) {
    const idx = this.wishlist.indexOf(productId);
    const product = PRODUCTS.find(p => p.id === productId);
    if (idx === -1) {
      this.wishlist.push(productId);
      Toast.show(`${product?.name} added to wishlist`, 'success', '❤️');
    } else {
      this.wishlist.splice(idx, 1);
      Toast.show(`${product?.name} removed from wishlist`, '', '💔');
    }
    this.save();
    return idx === -1; // true if added
  },

  isWishlisted(productId) {
    return this.wishlist.includes(productId);
  },

  getCartTotal() {
    return this.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  getCartCount() {
    return this.cart.reduce((sum, i) => sum + i.qty, 0);
  },

  updateCartCount() {
    document.querySelectorAll('.cart-count').forEach(el => {
      const count = this.getCartCount();
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  },

  addRecentlyViewed(productId) {
    this.recentlyViewed = [productId, ...this.recentlyViewed.filter(id => id !== productId)].slice(0, 6);
    this.save();
  }
};

// ---- Toast Notifications ----
const Toast = {
  container: null,

  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },

  show(message, type = '', icon = '✓') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
    this.container.appendChild(toast);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('show'));
    });
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  }
};

// ---- Navbar Logic ----
const Nav = {
  init() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    // Scroll effect
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }, { passive: true });

    // Mobile menu
    const toggle = document.querySelector('.nav-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    if (toggle && mobileMenu) {
      toggle.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
      });
      // Close on outside click
      document.addEventListener('click', (e) => {
        if (!toggle.contains(e.target) && !mobileMenu.contains(e.target)) {
          mobileMenu.classList.remove('open');
        }
      });
    }
  }
};

// ---- Button Ripple Effect ----
function addRipple(e) {
  const btn = e.currentTarget;
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
}

function initRipple() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.removeEventListener('click', addRipple);
    btn.addEventListener('click', addRipple);
  });
}

// ---- FAQ / Accordion ----
function initFaq() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(el => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

// ---- Accordion ----
function initAccordion() {
  document.querySelectorAll('.accordion-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      item.classList.toggle('open');
    });
  });
}

// ---- Animated Counters ----
function animateCounter(el, target, duration = 1500) {
  const start = performance.now();
  const isDecimal = target % 1 !== 0;
  const update = (time) => {
    const elapsed = time - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;
    el.textContent = isDecimal ? current.toFixed(1) : Math.round(current).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

function initCounters() {
  const els = document.querySelectorAll('.counter[data-target]');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        animateCounter(el, parseFloat(el.dataset.target));
        obs.unobserve(el);
      }
    });
  }, { threshold: .5 });
  els.forEach(el => obs.observe(el));
}

// ---- Quick View Modal ----
const QuickView = {
  modal: null,

  init() {
    this.modal = document.getElementById('quickViewModal');
    if (!this.modal) return;
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });
    const closeBtn = this.modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.addEventListener('click', () => this.close());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
    });
  },

  open(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product || !this.modal) return;

    const imgEl = this.modal.querySelector('.modal-product-img');
    const nameEl = this.modal.querySelector('.modal-product-name');
    const priceEl = this.modal.querySelector('.modal-product-price');
    const descEl = this.modal.querySelector('.modal-product-desc');
    const featuresEl = this.modal.querySelector('.modal-product-features');
    const ratingEl = this.modal.querySelector('.modal-product-rating');

    if (imgEl) {
      if (product.img) {
        imgEl.innerHTML = `<img src="${product.img}" alt="${product.name}" onerror="this.parentElement.style.background='${product.imgGrad}'">`;
      } else {
        imgEl.style.background = product.imgGrad;
        imgEl.innerHTML = '<span style="font-size:64px">🎧</span>';
      }
    }
    if (nameEl) nameEl.textContent = product.name;
    if (priceEl) priceEl.textContent = `$${product.price}`;
    if (descEl) descEl.textContent = product.desc;
    if (ratingEl) ratingEl.innerHTML = `<span class="stars">${'★'.repeat(Math.floor(product.rating))}${product.rating % 1 ? '½' : ''}</span> <span style="font-size:13px;color:var(--muted)">(${product.reviews} reviews)</span>`;
    if (featuresEl) {
      featuresEl.innerHTML = product.features.map(f => `<li style="padding:4px 0;font-size:14px;color:var(--muted)">✓ ${f}</li>`).join('');
    }

    const addBtn = this.modal.querySelector('.modal-add-btn');
    if (addBtn) {
      addBtn.onclick = () => {
        State.addToCart(product.id);
        this.close();
      };
    }

    this.modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  },

  close() {
    if (!this.modal) return;
    this.modal.classList.remove('open');
    document.body.style.overflow = '';
  }
};

// ---- Image Lazy Loading ----
function initLazyLoad() {
  const images = document.querySelectorAll('img[data-src]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        obs.unobserve(img);
      }
    });
  });
  images.forEach(img => obs.observe(img));
}

// ---- Product Card HTML Generator ----
function generateProductCard(product, extraClass = '') {
  const wishlisted = State.isWishlisted(product.id);
  const imgContent = product.img
    ? `<img src="${product.img}" alt="${product.name}" loading="lazy" onerror="this.style.display='none';this.parentElement.style.background='${product.imgGrad}'">`
    : '';

  return `
    <article class="product-card ${extraClass}" role="article">
      <div class="card-image-wrap" style="${!product.img ? `background:${product.imgGrad}` : ''}">
        ${imgContent}
        ${product.badge ? `<span class="card-badge ${product.badgeClass}">${product.badge}</span>` : ''}
        <div class="card-actions">
          <button class="card-action-btn wishlist-btn ${wishlisted ? 'wishlisted' : ''}"
            aria-label="Add to wishlist"
            onclick="toggleWishlist(${product.id}, this)">
            ${wishlisted ? '❤️' : '🤍'}
          </button>
          <button class="card-action-btn"
            aria-label="Quick view"
            onclick="QuickView.open(${product.id})">
            👁️
          </button>
        </div>
      </div>
      <div class="card-body">
        <p class="card-category">${product.category}</p>
        <h3 class="card-title">
          <a href="product-detail.html?id=${product.id}">${product.name}</a>
        </h3>
        <p class="card-desc">${product.desc}</p>
        <div class="color-dots">
          ${product.colors.map(c => `<span class="color-dot" style="background:${c.hex}" title="${c.name}"></span>`).join('')}
        </div>
        <div class="card-rating">
          <span class="stars">${'★'.repeat(Math.floor(product.rating))}${product.rating % 1 >= 0.5 ? '½' : '☆'}</span>
          <span class="rating-count">(${product.reviews})</span>
        </div>
        <div class="card-footer">
          <div>
            <div class="card-price">$${product.price}</div>
            ${product.oldPrice ? `<div class="card-price-old">$${product.oldPrice}</div>` : ''}
          </div>
          <button class="btn-add-cart btn" onclick="State.addToCart(${product.id}); initRipple();" aria-label="Add ${product.name} to cart">
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  `;
}

// ---- Toggle Wishlist (global handler) ----
function toggleWishlist(productId, btn) {
  const added = State.toggleWishlist(productId);
  if (btn) {
    btn.textContent = added ? '❤️' : '🤍';
    btn.classList.toggle('wishlisted', added);
  }
}

// ---- Newsletter ----
function initNewsletter() {
  const forms = document.querySelectorAll('.newsletter-form');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('.newsletter-input');
      if (input?.value) {
        Toast.show('You\'re subscribed! Welcome to NovaTone.', 'success', '🎉');
        input.value = '';
      }
    });
  });
}

// ---- Search Bar ----
function initSearch() {
  const searchBtn = document.getElementById('searchBtn');
  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      Toast.show('Search coming soon', '', '🔍');
    });
  }
}

// ---- Init All ----
document.addEventListener('DOMContentLoaded', () => {
  Toast.init();
  Nav.init();
  QuickView.init();
  initRipple();
  initFaq();
  initAccordion();
  initCounters();
  initLazyLoad();
  initNewsletter();
  initSearch();
  State.updateCartCount();

  // Page fade
  document.body.classList.add('page-fade');
});
