"use strict";

/**
 * RUANG SEDUH — E-Commerce Specialty Coffee Roastery
 * Seluruh data produk, filter, modal variasi, keranjang belanja, dan checkout WhatsApp.
 */

const WHATSAPP_ADMIN_NUMBER = "6285157575768";
const CART_STORAGE_KEY = "ruang_seduh_cart_v1";

const WEIGHT_OPTIONS = [
  { key: "200gr", label: "200gr", note: "Pas untuk 10–13 cangkir" },
  { key: "500gr", label: "500gr", note: "Hemat untuk stok harian" },
  { key: "1kg", label: "1kg", note: "Ideal untuk rumah & kantor" }
];

const GRIND_OPTIONS = [
  { value: "Biji Utuh (Whole Bean)", title: "Biji Utuh", sub: "Whole Bean" },
  { value: "Giling Halus (Espresso)", title: "Giling Halus", sub: "Espresso" },
  { value: "Giling Sedang (V60 / Pour Over)", title: "Giling Sedang", sub: "V60 / Pour Over" },
  { value: "Giling Kasar (French Press / Cold Brew)", title: "Giling Kasar", sub: "French Press / Cold Brew" }
];

const COFFEE_PRODUCTS = [
  {
    id: "aceh-gayo-wine",
    name: "Aceh Gayo Wine",
    origin: "Aceh Tengah · 1.500–1.700 mdpl",
    process: "Natural",
    roast: "Medium",
    tastingNotes: ["Red Wine", "Ripe Berry", "Dark Cacao"],
    description:
      "Fermentasi alami ceri kopi matang di dataran tinggi Gayo menghasilkan aroma buah merah yang eksotis, manis menyerupai anggur merah, dan sentuhan cokelat pekat di akhir tegukan.",
    image: "assets/coffee-gayo.svg",
    prices: {
      "200gr": 115000,
      "500gr": 265000,
      "1kg": 495000
    }
  },
  {
    id: "toraja-sapan",
    name: "Toraja Sapan",
    origin: "Tana Toraja, Sulawesi Selatan · 1.400–1.800 mdpl",
    process: "Washed",
    roast: "Medium",
    tastingNotes: ["Dark Chocolate", "Warm Spices", "Brown Sugar"],
    description:
      "Diproses basah dengan air pegunungan Sapan yang jernih. Menyuguhkan tekstur lembut, rasa cokelat hitam yang mantap, serta kehangatan rempah kayu manis dan gula aren.",
    image: "assets/coffee-toraja.svg",
    prices: {
      "200gr": 98000,
      "500gr": 225000,
      "1kg": 420000
    }
  },
  {
    id: "flores-bajawa",
    name: "Flores Bajawa",
    origin: "Ngada, Nusa Tenggara Timur · 1.300–1.600 mdpl",
    process: "Washed",
    roast: "Dark",
    tastingNotes: ["Roasted Hazelnut", "Caramel", "Sweet Tobacco"],
    description:
      "Tumbuh di tanah vulkanik lereng Gunung Inerie. Profil sangrai gelapnya menonjolkan body tebal, aroma kacang panggang gurih, karamel manis, dan keasaman rendah yang ramah di lambung.",
    image: "assets/coffee-flores.svg",
    prices: {
      "200gr": 92000,
      "500gr": 215000,
      "1kg": 395000
    }
  },
  {
    id: "kintamani-bali",
    name: "Kintamani Bali",
    origin: "Bangli, Bali · 1.200–1.500 mdpl",
    process: "Natural",
    roast: "Light",
    tastingNotes: ["Mandarin Orange", "Jasmine", "Cane Sugar"],
    description:
      "Ditanam berdampingan dengan kebun jeruk di lereng Gunung Batur. Sangrai ringan memunculkan kesegaran jeruk mandarin, wangi bunga melati, dan kemanisan tebu yang bersih.",
    image: "assets/coffee-kintamani.svg",
    prices: {
      "200gr": 95000,
      "500gr": 220000,
      "1kg": 410000
    }
  },
  {
    id: "ciwidey-honey",
    name: "Ciwidey Honey",
    origin: "Bandung Selatan, Jawa Barat · 1.400–1.600 mdpl",
    process: "Honey",
    roast: "Light",
    tastingNotes: ["Wild Honey", "Peach", "Milk Chocolate"],
    description:
      "Penjemuran dengan sebagian lapisan lendir buah (mucilage) memberikan kemanisan madu hutan yang lembut, ditemani kesegaran buah persik matang dan cokelat susu.",
    image: "assets/coffee-ciwidey.svg",
    prices: {
      "200gr": 105000,
      "500gr": 245000,
      "1kg": 455000
    }
  },
  {
    id: "mandheling",
    name: "Mandheling",
    origin: "Mandailing Natal, Sumatera Utara · 1.200–1.500 mdpl",
    process: "Honey",
    roast: "Dark",
    tastingNotes: ["Dark Cacao", "Molasses", "Warm Cedar"],
    description:
      "Kopi legendaris Sumatra dengan karakter penuh dan berwibawa. Proses honey dan sangrai dark melahirkan rasa kakao gelap, manis molases, serta sensasi creamy untuk espresso maupun tubruk.",
    image: "assets/coffee-mandheling.svg",
    prices: {
      "200gr": 96000,
      "500gr": 225000,
      "1kg": 415000
    }
  }
];

/* Application State */
const state = {
  filters: {
    process: "all",
    roast: "all"
  },
  activeProduct: null,
  modalSelection: {
    weight: "200gr",
    grind: GRIND_OPTIONS[0].value,
    qty: 1
  },
  cart: loadCartFromStorage()
};

/* DOM Elements */
const navbar = document.getElementById("navbar");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const mobileNav = document.getElementById("mobile-nav");
const productGrid = document.getElementById("product-grid");
const catalogCount = document.getElementById("catalog-count");
const resetFiltersBtn = document.getElementById("reset-filters");
const emptyResetBtn = document.getElementById("empty-reset-btn");
const catalogEmpty = document.getElementById("catalog-empty");
const filterPills = document.querySelectorAll(".filter-pill");

const modalBackdrop = document.getElementById("product-modal-backdrop");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalImg = document.getElementById("modal-product-img");
const modalBadges = document.getElementById("modal-product-badges");
const modalOrigin = document.getElementById("modal-product-origin");
const modalTitle = document.getElementById("modal-product-title");
const modalDesc = document.getElementById("modal-product-desc");
const modalNotes = document.getElementById("modal-product-notes");
const weightOptionsEl = document.getElementById("weight-options");
const grindOptionsEl = document.getElementById("grind-options");
const modalQtyMinus = document.getElementById("modal-qty-minus");
const modalQtyPlus = document.getElementById("modal-qty-plus");
const modalQtyValue = document.getElementById("modal-qty-value");
const modalTotalPrice = document.getElementById("modal-total-price");
const variantForm = document.getElementById("product-variant-form");

const cartToggleBtn = document.getElementById("cart-toggle");
const cartBadge = document.getElementById("cart-badge");
const cartDrawer = document.getElementById("cart-drawer");
const cartDrawerBackdrop = document.getElementById("cart-drawer-backdrop");
const cartCloseBtn = document.getElementById("cart-close-btn");
const cartBrowseBtn = document.getElementById("cart-browse-btn");
const cartDrawerCount = document.getElementById("cart-drawer-count");
const cartEmptyEl = document.getElementById("cart-empty");
const cartItemsEl = document.getElementById("cart-items");
const checkoutForm = document.getElementById("checkout-form");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartTotalEl = document.getElementById("cart-total");
const customerNameInput = document.getElementById("customer-name");
const customerAddressInput = document.getElementById("customer-address");
const customerNotesInput = document.getElementById("customer-notes");
const checkoutErrorEl = document.getElementById("checkout-error");
const whatsappPreview = document.getElementById("whatsapp-preview");
const whatsappPreviewText = document.getElementById("whatsapp-preview-text");
const whatsappDirectLink = document.getElementById("whatsapp-direct-link");
const copyWaMsgBtn = document.getElementById("copy-wa-msg");

const toastEl = document.getElementById("toast");
const toastTextEl = document.getElementById("toast-text");
let toastTimer = null;

/* =========================================================
   Utilities
   ========================================================= */
function formatRupiah(amount) {
  return "Rp " + Number(amount).toLocaleString("id-ID");
}

function loadCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

function showToast(message) {
  toastTextEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3000);
}

/* =========================================================
   Navbar & Scroll Reveal
   ========================================================= */
function initNavbarAndScroll() {
  const onScroll = () => {
    navbar.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  mobileMenuBtn.addEventListener("click", () => {
    const isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
    mobileMenuBtn.setAttribute("aria-expanded", String(!isExpanded));
    mobileNav.hidden = isExpanded;
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenuBtn.setAttribute("aria-expanded", "false");
      mobileNav.hidden = true;
    });
  });

  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
}

/* =========================================================
   Katalog Produk & Filter
   ========================================================= */
function getFilteredProducts() {
  return COFFEE_PRODUCTS.filter((coffee) => {
    const matchProcess =
      state.filters.process === "all" || coffee.process === state.filters.process;
    const matchRoast =
      state.filters.roast === "all" || coffee.roast === state.filters.roast;
    return matchProcess && matchRoast;
  });
}

function renderCatalog() {
  const filtered = getFilteredProducts();
  const hasActiveFilter =
    state.filters.process !== "all" || state.filters.roast !== "all";

  resetFiltersBtn.hidden = !hasActiveFilter;

  if (filtered.length === 0) {
    productGrid.innerHTML = "";
    catalogEmpty.hidden = false;
    catalogCount.textContent = "0 biji kopi cocok dengan filter";
    return;
  }

  catalogEmpty.hidden = true;
  catalogCount.textContent = hasActiveFilter
    ? `Menampilkan ${filtered.length} dari ${COFFEE_PRODUCTS.length} biji kopi pilihan`
    : `Menampilkan ${filtered.length} biji kopi pilihan`;

  productGrid.innerHTML = filtered
    .map((coffee) => {
      const startPrice = formatRupiah(coffee.prices["200gr"]);
      const notesHtml = coffee.tastingNotes
        .map((note) => `<span class="tasting-note">${note}</span>`)
        .join("");

      return `
        <article class="product-card">
          <div class="product-card__media">
            <img
              src="${coffee.image}"
              alt="${coffee.name} — ${coffee.origin}"
              class="product-card__img"
              loading="lazy"
            />
            <div class="product-card__badges">
              <span class="badge badge--espresso">${coffee.process}</span>
              <span class="badge badge--cream">${coffee.roast} Roast</span>
            </div>
          </div>

          <div class="product-card__body">
            <span class="product-card__origin">${coffee.origin}</span>
            <h3 class="product-card__title">${coffee.name}</h3>
            <p class="product-card__desc">${coffee.description}</p>

            <div class="tasting-notes" aria-label="Tasting notes">
              ${notesHtml}
            </div>

            <div class="product-card__footer">
              <div>
                <span class="product-card__price-label">Mulai dari (200gr)</span>
                <strong class="product-card__price">${startPrice}</strong>
              </div>
              <button
                type="button"
                class="btn btn--primary"
                data-select-product="${coffee.id}"
              >
                Pilih Opsi
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function resetAllFilters() {
  state.filters.process = "all";
  state.filters.roast = "all";

  filterPills.forEach((pill) => {
    const isAll = pill.dataset.filterValue === "all";
    pill.classList.toggle("is-active", isAll);
  });

  renderCatalog();
}

function initFilters() {
  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const type = pill.dataset.filterType;
      const value = pill.dataset.filterValue;
      state.filters[type] = value;

      filterPills.forEach((btn) => {
        if (btn.dataset.filterType === type) {
          btn.classList.toggle("is-active", btn.dataset.filterValue === value);
        }
      });

      renderCatalog();
    });
  });

  resetFiltersBtn.addEventListener("click", resetAllFilters);
  emptyResetBtn.addEventListener("click", resetAllFilters);

  productGrid.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-select-product]");
    if (!trigger) return;
    const product = COFFEE_PRODUCTS.find((c) => c.id === trigger.dataset.selectProduct);
    if (product) openProductModal(product);
  });
}

/* =========================================================
   Modal Pilihan Variasi Produk
   ========================================================= */
function updateModalPriceDisplay() {
  if (!state.activeProduct) return;
  const unitPrice = state.activeProduct.prices[state.modalSelection.weight];
  const total = unitPrice * state.modalSelection.qty;
  modalQtyValue.textContent = String(state.modalSelection.qty);
  modalTotalPrice.textContent = formatRupiah(total);
}

function openProductModal(product) {
  state.activeProduct = product;
  state.modalSelection = {
    weight: "200gr",
    grind: GRIND_OPTIONS[0].value,
    qty: 1
  };

  modalImg.src = product.image;
  modalImg.alt = `${product.name} — ${product.origin}`;
  modalOrigin.textContent = product.origin;
  modalTitle.textContent = product.name;
  modalDesc.textContent = product.description;

  modalBadges.innerHTML = `
    <span class="badge badge--espresso">${product.process}</span>
    <span class="badge badge--cream">${product.roast} Roast</span>
  `;

  modalNotes.innerHTML = product.tastingNotes
    .map((note) => `<span class="tasting-note">${note}</span>`)
    .join("");

  weightOptionsEl.innerHTML = WEIGHT_OPTIONS.map((w, idx) => {
    const priceText = formatRupiah(product.prices[w.key]);
    return `
      <div class="option-card">
        <input
          type="radio"
          name="weight"
          id="weight-${w.key}"
          value="${w.key}"
          ${idx === 0 ? "checked" : ""}
        />
        <label for="weight-${w.key}">
          <strong>${w.label}</strong>
          <span>${priceText}</span>
        </label>
      </div>
    `;
  }).join("");

  grindOptionsEl.innerHTML = GRIND_OPTIONS.map((g, idx) => {
    return `
      <div class="option-card">
        <input
          type="radio"
          name="grind"
          id="grind-${idx}"
          value="${g.value}"
          ${idx === 0 ? "checked" : ""}
        />
        <label for="grind-${idx}">
          <strong>${g.title}</strong>
          <span>${g.sub}</span>
        </label>
      </div>
    `;
  }).join("");

  updateModalPriceDisplay();
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  modalCloseBtn.focus();
}

function closeProductModal() {
  modalBackdrop.hidden = true;
  state.activeProduct = null;
  if (!cartDrawer.classList.contains("is-open")) {
    document.body.style.overflow = "";
  }
}

function initModal() {
  weightOptionsEl.addEventListener("change", (event) => {
    if (event.target.name === "weight") {
      state.modalSelection.weight = event.target.value;
      updateModalPriceDisplay();
    }
  });

  grindOptionsEl.addEventListener("change", (event) => {
    if (event.target.name === "grind") {
      state.modalSelection.grind = event.target.value;
    }
  });

  modalQtyMinus.addEventListener("click", () => {
    if (state.modalSelection.qty > 1) {
      state.modalSelection.qty -= 1;
      updateModalPriceDisplay();
    }
  });

  modalQtyPlus.addEventListener("click", () => {
    if (state.modalSelection.qty < 99) {
      state.modalSelection.qty += 1;
      updateModalPriceDisplay();
    }
  });

  variantForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!state.activeProduct) return;

    const product = state.activeProduct;
    const { weight, grind, qty } = state.modalSelection;
    const unitPrice = product.prices[weight];

    addToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      weight,
      grind,
      unitPrice,
      qty
    });

    closeProductModal();
    showToast(`${product.name} (${weight}) ditambahkan ke keranjang`);
  });

  modalCloseBtn.addEventListener("click", closeProductModal);

  modalBackdrop.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) {
      closeProductModal();
    }
  });
}

/* =========================================================
   Keranjang Belanja & Checkout WhatsApp
   ========================================================= */
function addToCart(newItem) {
  const existing = state.cart.find(
    (item) =>
      item.productId === newItem.productId &&
      item.weight === newItem.weight &&
      item.grind === newItem.grind
  );

  if (existing) {
    existing.qty += newItem.qty;
  } else {
    state.cart.push({
      key: `${newItem.productId}__${newItem.weight}__${newItem.grind}`,
      ...newItem
    });
  }

  saveCartToStorage();
  renderCart();
  bumpCartBadge();
}

function updateCartItemQty(itemKey, delta) {
  const target = state.cart.find((item) => item.key === itemKey);
  if (!target) return;

  target.qty += delta;
  if (target.qty <= 0) {
    state.cart = state.cart.filter((item) => item.key !== itemKey);
  }

  saveCartToStorage();
  renderCart();
}

function removeCartItem(itemKey) {
  state.cart = state.cart.filter((item) => item.key !== itemKey);
  saveCartToStorage();
  renderCart();
}

function getCartTotals() {
  return state.cart.reduce(
    (acc, item) => {
      acc.totalItems += item.qty;
      acc.totalPrice += item.unitPrice * item.qty;
      return acc;
    },
    { totalItems: 0, totalPrice: 0 }
  );
}

function bumpCartBadge() {
  cartBadge.classList.remove("is-bumped");
  void cartBadge.offsetWidth;
  cartBadge.classList.add("is-bumped");
  setTimeout(() => cartBadge.classList.remove("is-bumped"), 260);
}

function renderCart() {
  const { totalItems, totalPrice } = getCartTotals();

  cartBadge.textContent = String(totalItems);
  cartDrawerCount.textContent = `${totalItems} item dipilih`;
  cartSubtotalEl.textContent = formatRupiah(totalPrice);
  cartTotalEl.textContent = formatRupiah(totalPrice);

  if (state.cart.length === 0) {
    cartEmptyEl.hidden = false;
    cartItemsEl.innerHTML = "";
    checkoutForm.hidden = true;
    whatsappPreview.hidden = true;
    return;
  }

  cartEmptyEl.hidden = true;
  checkoutForm.hidden = false;

  cartItemsEl.innerHTML = state.cart
    .map((item) => {
      const lineTotal = formatRupiah(item.unitPrice * item.qty);
      return `
        <li class="cart-item" data-cart-key="${item.key}">
          <img src="${item.image}" alt="${item.name}" class="cart-item__img" />
          <div>
            <div class="cart-item__top">
              <h3 class="cart-item__title">${item.name}</h3>
              <button
                type="button"
                class="cart-item__remove"
                data-remove-item="${item.key}"
                aria-label="Hapus ${item.name} dari keranjang"
              >
                Hapus
              </button>
            </div>
            <p class="cart-item__meta">${item.weight} · ${item.grind}</p>
            <div class="cart-item__bottom">
              <div class="qty-stepper" aria-label="Ubah jumlah ${item.name}">
                <button
                  type="button"
                  class="qty-stepper__btn"
                  data-qty-minus="${item.key}"
                  aria-label="Kurangi jumlah ${item.name}"
                >−</button>
                <span class="qty-stepper__value">${item.qty}</span>
                <button
                  type="button"
                  class="qty-stepper__btn"
                  data-qty-plus="${item.key}"
                  aria-label="Tambah jumlah ${item.name}"
                >+</button>
              </div>
              <strong class="cart-item__price">${lineTotal}</strong>
            </div>
          </div>
        </li>
      `;
    })
    .join("");
}

function openCartDrawer() {
  cartDrawerBackdrop.hidden = false;
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartToggleBtn.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  cartCloseBtn.focus();
}

function closeCartDrawer() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartToggleBtn.setAttribute("aria-expanded", "false");
  cartDrawerBackdrop.hidden = true;
  if (modalBackdrop.hidden) {
    document.body.style.overflow = "";
  }
}

function buildWhatsAppMessage(customerName, customerAddress, customerNotes) {
  const { totalPrice } = getCartTotals();

  const itemLines = state.cart
    .map((item, idx) => {
      const subtotal = formatRupiah(item.unitPrice * item.qty);
      return (
        `${idx + 1}. *${item.name}*\n` +
        `   • Kemasan: ${item.weight}\n` +
        `   • Gilingan: ${item.grind}\n` +
        `   • Jumlah: ${item.qty} x ${formatRupiah(item.unitPrice)} = ${subtotal}`
      );
    })
    .join("\n\n");

  const notesLine = customerNotes
    ? customerNotes
    : "Tidak ada catatan tambahan";

  return (
    `Halo Admin *RUANG SEDUH*, saya ingin memesan biji kopi specialty berikut:\n\n` +
    `*Daftar Pesanan:*\n${itemLines}\n\n` +
    `*Total Pembayaran:* ${formatRupiah(totalPrice)}\n\n` +
    `*Detail Pemesan:*\n` +
    `• Nama: ${customerName}\n` +
    `• Alamat: ${customerAddress}\n` +
    `• Catatan: ${notesLine}\n\n` +
    `Mohon konfirmasi ketersediaan & estimasi pengiriman. Terima kasih!`
  );
}

function initCart() {
  renderCart();

  cartToggleBtn.addEventListener("click", openCartDrawer);
  cartCloseBtn.addEventListener("click", closeCartDrawer);
  cartDrawerBackdrop.addEventListener("click", closeCartDrawer);

  cartBrowseBtn.addEventListener("click", () => {
    closeCartDrawer();
    document.getElementById("katalog").scrollIntoView({ behavior: "smooth" });
  });

  cartItemsEl.addEventListener("click", (event) => {
    const minusBtn = event.target.closest("[data-qty-minus]");
    if (minusBtn) {
      updateCartItemQty(minusBtn.dataset.qtyMinus, -1);
      return;
    }

    const plusBtn = event.target.closest("[data-qty-plus]");
    if (plusBtn) {
      updateCartItemQty(plusBtn.dataset.qtyPlus, 1);
      return;
    }

    const removeBtn = event.target.closest("[data-remove-item]");
    if (removeBtn) {
      removeCartItem(removeBtn.dataset.removeItem);
    }
  });

  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    checkoutErrorEl.hidden = true;

    if (state.cart.length === 0) {
      checkoutErrorEl.textContent = "Keranjang belanja Anda masih kosong.";
      checkoutErrorEl.hidden = false;
      return;
    }

    const name = customerNameInput.value.trim();
    const address = customerAddressInput.value.trim();
    const notes = customerNotesInput.value.trim();

    if (!name) {
      checkoutErrorEl.textContent = "Mohon isi Nama Pemesan terlebih dahulu.";
      checkoutErrorEl.hidden = false;
      customerNameInput.focus();
      return;
    }

    if (!address) {
      checkoutErrorEl.textContent = "Mohon isi Alamat Lengkap pengiriman.";
      checkoutErrorEl.hidden = false;
      customerAddressInput.focus();
      return;
    }

    const message = buildWhatsAppMessage(name, address, notes);
    const waUrl = `https://wa.me/${WHATSAPP_ADMIN_NUMBER}?text=${encodeURIComponent(message)}`;

    whatsappPreviewText.textContent = message;
    whatsappDirectLink.href = waUrl;
    whatsappPreview.hidden = false;

    window.open(waUrl, "_blank", "noopener,noreferrer");
    showToast("Format pesanan WhatsApp berhasil disiapkan!");
  });

  copyWaMsgBtn.addEventListener("click", async () => {
    const text = whatsappPreviewText.textContent;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Pesan orderan berhasil disalin");
    } catch {
      showToast("Silakan salin teks pesanan secara manual");
    }
  });
}

/* Global Keyboard Handling */
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!modalBackdrop.hidden) {
    closeProductModal();
  } else if (cartDrawer.classList.contains("is-open")) {
    closeCartDrawer();
  }
});

/* Bootstrap App */
document.addEventListener("DOMContentLoaded", () => {
  initNavbarAndScroll();
  renderCatalog();
  initFilters();
  initModal();
  initCart();
});
