/**
 * BayarKita - Aplikasi Utama SPA Client-Side
 * ------------------------------------------------------------
 * Berjalan 100% di sisi klien tanpa ES module agar bebas CORS
 * saat dibuka langsung via file://index.html.
 */

(function () {
  'use strict';

  var DATA = window.BayarKitaData;

  // Kunci penyimpanan localStorage
  var STORAGE_KEYS = {
    THEME: 'bayarkita_theme',
    SALDO: 'bayarkita_saldo',
    TRANSACTIONS: 'bayarkita_transactions',
    PAID_BILLS: 'bayarkita_paid_bills',
    PAID_INSTALLMENTS: 'bayarkita_paid_installments',
    PAID_TUITION_CODES: 'bayarkita_paid_tuition_codes',
    PROFILE: 'bayarkita_profile'
  };

  // State reaktif SPA
  var state = {
    currentView: 'dashboard',
    theme: 'light',
    saldo: 2500000,
    transactions: [],
    paidBills: {},
    paidInstallments: {},
    paidTuitionCodes: {},
    profile: {
      name: 'Suhendra Pratama',
      nim: '231011400983',
      email: 'suhendra.pratama@kampus.ac.id'
    },

    // State per fitur
    promoIndex: 0,
    billCategory: 'PLN',
    activeBill: null,

    sppMode: 'nim', // 'nim' | 'kode'
    activeStudent: null,
    selectedInstallmentIds: [],
    activeTuitionCode: null,

    pulsaMode: 'pulsa', // 'pulsa' | 'data'
    phoneNumber: '',
    detectedProvider: null,
    selectedPulsa: null, // { label, amount, price, adminFee }
    selectedDataPkg: null,

    // Metode pembayaran per view checkout (null = belum dipilih)
    checkoutMethods: {
      tagihan: null, // 'VA' | 'QRIS' | 'TELLER' | 'SALDO'
      spp: null,
      pulsa: null
    },
    selectedVaBank: {
      tagihan: 'BCA',
      spp: 'BCA',
      pulsa: 'BCA'
    },

    historyFilters: {
      search: '',
      category: 'ALL',
      status: 'ALL'
    },

    pendingPayment: null,
    activeReceipt: null,
    isProcessing: false
  };

  // Referensi timer & chart agar tidak bocor / duplikat instance
  var qrisTimerInterval = null;
  var expenseChartInstance = null;
  var confirmCallback = null;

  /* ========================================================================
     UTILITAS UMUM, STORAGE & KEAMANAN RENDER
     ======================================================================== */

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRupiah(num) {
    var val = Number(num) || 0;
    return 'Rp' + val.toLocaleString('id-ID');
  }

  function formatDateTime(isoString) {
    try {
      var d = new Date(isoString);
      return d.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  }

  function storageGet(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function storageHas(key) {
    try {
      return window.localStorage.getItem(key) !== null;
    } catch (e) {
      return false;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Abaikan secara aman jika localStorage diblokir kuota/mode privat
    }
  }

  function generateId(prefix) {
    var now = new Date();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var datePart = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate());
    var randPart = Math.floor(1000 + Math.random() * 9000);
    return prefix + '-' + datePart + '-' + randPart;
  }

  function $(id) {
    return document.getElementById(id);
  }

  function loadPersistedState() {
    var savedTheme = storageGet(STORAGE_KEYS.THEME, null);
    if (savedTheme === 'dark' || savedTheme === 'light') {
      state.theme = savedTheme;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      state.theme = 'dark';
    }

    var savedSaldo = storageGet(STORAGE_KEYS.SALDO, null);
    if (typeof savedSaldo === 'number' && !isNaN(savedSaldo)) {
      state.saldo = savedSaldo;
    } else {
      storageSet(STORAGE_KEYS.SALDO, state.saldo);
    }

    if (storageHas(STORAGE_KEYS.TRANSACTIONS)) {
      var trx = storageGet(STORAGE_KEYS.TRANSACTIONS, []);
      state.transactions = Array.isArray(trx) ? trx : [];
    } else {
      state.transactions = DATA.initialTransactions.slice();
      storageSet(STORAGE_KEYS.TRANSACTIONS, state.transactions);
    }

    state.paidBills = storageGet(STORAGE_KEYS.PAID_BILLS, {}) || {};
    state.paidInstallments = storageGet(STORAGE_KEYS.PAID_INSTALLMENTS, {}) || {};
    state.paidTuitionCodes = storageGet(STORAGE_KEYS.PAID_TUITION_CODES, {}) || {};

    var savedProfile = storageGet(STORAGE_KEYS.PROFILE, null);
    if (savedProfile && savedProfile.name) {
      state.profile = savedProfile;
    }
  }

  function saveTransactionsAndPaidStates() {
    storageSet(STORAGE_KEYS.SALDO, state.saldo);
    storageSet(STORAGE_KEYS.TRANSACTIONS, state.transactions);
    storageSet(STORAGE_KEYS.PAID_BILLS, state.paidBills);
    storageSet(STORAGE_KEYS.PAID_INSTALLMENTS, state.paidInstallments);
    storageSet(STORAGE_KEYS.PAID_TUITION_CODES, state.paidTuitionCodes);
  }

  /* ========================================================================
     FALLBACK FONT AWESOME & SVG INLINE PROVIDER
     ======================================================================== */

  function checkFontAwesomeFallback() {
    try {
      var probe = document.createElement('i');
      probe.className = 'fa-solid fa-house';
      probe.style.position = 'absolute';
      probe.style.left = '-9999px';
      document.body.appendChild(probe);
      var fontFamily = window.getComputedStyle(probe).fontFamily || '';
      document.body.removeChild(probe);

      if (fontFamily.toLowerCase().indexOf('font awesome') === -1) {
        var map = {
          'fa-house': '⌂',
          'fa-file-invoice-dollar': '🧾',
          'fa-graduation-cap': '🎓',
          'fa-mobile-screen-button': '📱',
          'fa-clock-rotate-left': '↺',
          'fa-moon': '☾',
          'fa-sun': '☀',
          'fa-plus': '+',
          'fa-circle-plus': '+',
          'fa-bars': '☰',
          'fa-xmark': '✕',
          'fa-bolt': '⚡',
          'fa-droplet': '💧',
          'fa-wifi': '📶',
          'fa-ticket': '🎫',
          'fa-sim-card': '📶',
          'fa-magnifying-glass': '🔍',
          'fa-print': '🖨',
          'fa-file-pdf': '📄',
          'fa-trash-can': '🗑',
          'fa-check': '✓',
          'fa-circle-check': '✓',
          'fa-triangle-exclamation': '⚠',
          'fa-circle-info': 'ℹ',
          'fa-wallet': '💳',
          'fa-building-columns': '🏦',
          'fa-qrcode': '▦',
          'fa-store': '🏪',
          'fa-copy': '📋',
          'fa-arrow-right': '→',
          'fa-chevron-left': '‹',
          'fa-chevron-right': '›',
          'fa-star': '★',
          'fa-flask': '⚗',
          'fa-user-gear': '👤',
          'fa-rotate': '↻',
          'fa-id-card': '🪪',
          'fa-barcode': '▮▯',
          'fa-list-check': '☑',
          'fa-coins': '🪙',
          'fa-globe': '🌐',
          'fa-receipt': '🧾',
          'fa-chart-pie': '◔',
          'fa-folder-open': '📂'
        };
        var icons = document.querySelectorAll('i.fa-solid');
        for (var i = 0; i < icons.length; i++) {
          var el = icons[i];
          var clsList = el.className.split(/\s+/);
          for (var j = 0; j < clsList.length; j++) {
            if (map[clsList[j]]) {
              el.textContent = map[clsList[j]];
              el.style.fontStyle = 'normal';
              break;
            }
          }
        }
      }
    } catch (e) {
      // Aman diabaikan
    }
  }

  function renderProviderSvgLogo(provider) {
    return (
      '<svg class="w-8 h-8 shrink-0" viewBox="0 0 40 40" aria-hidden="true">' +
      '<rect x="2" y="2" width="36" height="36" rx="10" fill="' + escapeHtml(provider.color) + '"></rect>' +
      '<text x="20" y="24" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-weight="800" font-size="11">' +
      escapeHtml(provider.short) +
      '</text></svg>'
    );
  }

  /* ========================================================================
     TOAST, LOADING OVERLAY & MODAL HELPERS
     ======================================================================== */

  function showToast(message, type) {
    var container = $('toast-container');
    if (!container) return;

    var tone = type || 'info';
    var styles = {
      success: 'bg-emerald-600 text-white border-emerald-500',
      error: 'bg-rose-600 text-white border-rose-500',
      info: 'bg-slate-900 dark:bg-slate-800 text-white border-slate-700'
    };
    var icons = {
      success: '✓',
      error: '✕',
      info: 'ℹ'
    };

    var toast = document.createElement('div');
    toast.className = 'bk-toast pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ' + (styles[tone] || styles.info);
    toast.setAttribute('role', 'status');

    toast.innerHTML =
      '<span class="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5" aria-hidden="true">' +
      icons[tone] +
      '</span>' +
      '<p class="flex-1 leading-snug">' + escapeHtml(message) + '</p>' +
      '<button type="button" class="text-white/80 hover:text-white text-xs font-bold px-1" aria-label="Tutup notifikasi">✕</button>';

    var closeBtn = toast.querySelector('button');
    var removed = false;
    var removeToast = function () {
      if (removed) return;
      removed = true;
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    };

    closeBtn.addEventListener('click', removeToast);
    container.appendChild(toast);
    setTimeout(removeToast, 4000);
  }

  function showLoading(text, durationMs, callback) {
    if (state.isProcessing) return;
    state.isProcessing = true;
    var overlay = $('loading-overlay');
    var label = $('loading-overlay-text');
    if (label) label.textContent = text || 'Memproses permintaan...';
    if (overlay) {
      overlay.classList.remove('hidden');
      overlay.classList.add('flex');
    }

    setTimeout(function () {
      if (overlay) {
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
      }
      state.isProcessing = false;
      if (typeof callback === 'function') callback();
    }, durationMs || 1000);
  }

  function openModal(modalId) {
    var modal = $(modalId);
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function closeModal(modalId) {
    if (modalId === 'modal-payment') {
      clearQrisTimer();
    }
    var modal = $(modalId);
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function openConfirmDialog(title, message, onConfirm) {
    $('modal-confirm-title').textContent = title;
    $('modal-confirm-message').textContent = message;
    confirmCallback = onConfirm;
    openModal('modal-confirm');
  }

  /* ========================================================================
     TEMA DARK / LIGHT & NAVIGASI SPA
     ======================================================================== */

  function applyTheme(theme) {
    state.theme = theme;
    storageSet(STORAGE_KEYS.THEME, theme);

    var root = document.documentElement;
    var icon = $('theme-toggle-icon');
    var btn = $('btn-theme-toggle');

    if (theme === 'dark') {
      root.classList.add('dark');
      if (icon) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
      }
      if (btn) btn.setAttribute('aria-label', 'Aktifkan mode terang');
    } else {
      root.classList.remove('dark');
      if (icon) {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
      }
      if (btn) btn.setAttribute('aria-label', 'Aktifkan mode gelap');
    }

    if (state.currentView === 'riwayat') {
      renderExpenseChart();
    }
  }

  function toggleMobileSidebar(open) {
    var sidebar = $('sidebar');
    var backdrop = $('sidebar-backdrop');
    var btnOpen = $('btn-open-sidebar');
    if (!sidebar || !backdrop) return;

    if (open) {
      sidebar.classList.remove('-translate-x-full');
      backdrop.classList.remove('hidden');
      if (btnOpen) btnOpen.setAttribute('aria-expanded', 'true');
    } else {
      sidebar.classList.add('-translate-x-full');
      backdrop.classList.add('hidden');
      if (btnOpen) btnOpen.setAttribute('aria-expanded', 'false');
    }
  }

  var VIEW_META = {
    dashboard: {
      title: 'Dashboard / Beranda',
      subtitle: 'Ringkasan saldo, akses cepat layanan, dan aktivitas pembayaran Anda'
    },
    tagihan: {
      title: 'Bayar Tagihan Multi-Layanan',
      subtitle: 'Listrik PLN, Air PDAM, Internet Fiber, dan Tiket Seminar/Event'
    },
    spp: {
      title: 'Biaya Kuliah / SPP & Kode Tagihan',
      subtitle: 'Pantau cicilan semester via NIM atau cek kode tagihan UTS/UAS'
    },
    pulsa: {
      title: 'Isi Pulsa & Paket Data',
      subtitle: 'Deteksi otomatis 6 operator seluler dengan preview instan'
    },
    riwayat: {
      title: 'Riwayat Transaksi & Statistik',
      subtitle: 'Pantau seluruh bukti transaksi tersimpan dan grafik pengeluaran Anda'
    }
  };

  function navigateTo(viewName) {
    if (!VIEW_META[viewName]) viewName = 'dashboard';
    state.currentView = viewName;

    var views = document.querySelectorAll('.spa-view');
    for (var i = 0; i < views.length; i++) {
      var v = views[i];
      var match = v.id === 'view-' + viewName;
      v.classList.toggle('hidden', !match);
      v.setAttribute('aria-hidden', match ? 'false' : 'true');
    }

    var navItems = document.querySelectorAll('.nav-item');
    for (var j = 0; j < navItems.length; j++) {
      var item = navItems[j];
      var active = item.getAttribute('data-nav') === viewName;
      item.classList.toggle('is-active', active);
      if (active) {
        item.setAttribute('aria-current', 'page');
      } else {
        item.removeAttribute('aria-current');
      }
    }

    $('header-page-title').textContent = VIEW_META[viewName].title;
    $('header-page-subtitle').textContent = VIEW_META[viewName].subtitle;

    toggleMobileSidebar(false);

    if (viewName === 'dashboard') renderDashboard();
    if (viewName === 'tagihan') renderCheckoutPanel('tagihan');
    if (viewName === 'spp') renderCheckoutPanel('spp');
    if (viewName === 'pulsa') renderCheckoutPanel('pulsa');
    if (viewName === 'riwayat') renderRiwayatView();
  }

  /* ========================================================================
     SINKRONISASI HEADER, SALDO & PROFIL
     ======================================================================== */

  function syncGlobalWidgets() {
    var formattedSaldo = formatRupiah(state.saldo);
    if ($('header-saldo-amount')) $('header-saldo-amount').textContent = formattedSaldo;
    if ($('dashboard-saldo-amount')) $('dashboard-saldo-amount').textContent = formattedSaldo;
    if ($('sidebar-trx-count')) $('sidebar-trx-count').textContent = String(state.transactions.length);

    // Profil sidebar
    var name = state.profile.name || 'Pengguna BayarKita';
    var initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map(function (w) { return w.charAt(0).toUpperCase(); })
      .join('') || 'BK';

    if ($('sidebar-avatar')) $('sidebar-avatar').textContent = initials;
    if ($('sidebar-user-name')) $('sidebar-user-name').textContent = name;
    if ($('sidebar-user-meta')) {
      $('sidebar-user-meta').textContent = state.profile.nim ? 'NIM: ' + state.profile.nim : state.profile.email;
    }
  }

  /* ========================================================================
     VIEW 1: DASHBOARD / BERANDA
     ======================================================================== */

  function renderPromoCarousel() {
    var promo = DATA.promos[state.promoIndex] || DATA.promos[0];
    $('promo-badge').textContent = promo.badge;
    $('promo-title').textContent = promo.title;
    $('promo-desc').textContent = promo.desc;

    var ctaBtn = $('btn-promo-cta');
    ctaBtn.innerHTML = escapeHtml(promo.cta) + ' <span aria-hidden="true">→</span>';
    ctaBtn.setAttribute('data-target-view', promo.targetView);

    var dotsEl = $('promo-dots');
    dotsEl.innerHTML = '';
    for (var i = 0; i < DATA.promos.length; i++) {
      (function (idx) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Pilih promo ' + (idx + 1));
        dot.className = idx === state.promoIndex
          ? 'w-6 h-2 rounded-full bg-teal-600 transition-all'
          : 'w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700 hover:bg-teal-400 transition-all';
        dot.addEventListener('click', function () {
          state.promoIndex = idx;
          renderPromoCarousel();
        });
        dotsEl.appendChild(dot);
      })(i);
    }
  }

  function renderDashboard() {
    syncGlobalWidgets();
    renderPromoCarousel();

    var totalSpent = state.transactions.reduce(function (acc, t) {
      return t.category === 'Top-Up Saldo' ? acc : acc + (Number(t.total) || 0);
    }, 0);
    $('dashboard-total-spent').textContent = formatRupiah(totalSpent);

    var listEl = $('dashboard-recent-list');
    var recent = state.transactions.slice(0, 5);
    if (recent.length === 0) {
      listEl.innerHTML =
        '<div class="py-8 text-center text-sm text-slate-500 dark:text-slate-400">' +
        'Belum ada transaksi tersimpan. Mulai pembayaran melalui kategori layanan di atas.' +
        '</div>';
      return;
    }

    listEl.innerHTML = recent.map(function (trx) {
      var isTopup = trx.category === 'Top-Up Saldo';
      return (
        '<button type="button" data-open-receipt="' + escapeHtml(trx.id) + '" ' +
        'class="w-full py-3.5 px-2 -mx-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between gap-3 text-left transition-colors">' +
        '<div class="min-w-0 flex-1">' +
        '<div class="flex items-center gap-2">' +
        '<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-teal-50 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300">' +
        escapeHtml(trx.category) +
        '</span>' +
        '<span class="text-xs text-slate-400 font-mono truncate">' + escapeHtml(trx.id) + '</span>' +
        '</div>' +
        '<p class="mt-1 text-sm font-bold text-slate-900 dark:text-white truncate">' + escapeHtml(trx.title) + '</p>' +
        '<p class="text-xs text-slate-500 dark:text-slate-400 truncate">' +
        escapeHtml(formatDateTime(trx.timestamp)) + ' • ' + escapeHtml(trx.method) +
        '</p>' +
        '</div>' +
        '<div class="text-right shrink-0">' +
        '<p class="text-sm font-extrabold tabular-nums ' + (isTopup ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white') + '">' +
        (isTopup ? '+' : '-') + formatRupiah(trx.total) +
        '</p>' +
        '<span class="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">' +
        escapeHtml(trx.status) +
        '</span>' +
        '</div>' +
        '</button>'
      );
    }).join('');
  }

  /* ========================================================================
     STATUS LUNAS PERSISTENT CHECKERS
     ======================================================================== */

  function isBillPaid(category, billObj) {
    if (!billObj) return false;
    var key = category + ':' + billObj.id;
    return billObj.status === 'Lunas' || Boolean(state.paidBills[key]);
  }

  function isInstallmentPaid(instObj) {
    if (!instObj) return false;
    return instObj.status === 'Lunas' || Boolean(state.paidInstallments[instObj.id]);
  }

  function isTuitionCodePaid(codeObj) {
    if (!codeObj) return false;
    return codeObj.status === 'Lunas' || Boolean(state.paidTuitionCodes[codeObj.kode]);
  }

  /* ========================================================================
     VIEW 2: BAYAR TAGIHAN MULTI-LAYANAN
     ======================================================================== */

  function setBillCategory(cat) {
    state.billCategory = cat;
    state.activeBill = null;
    state.checkoutMethods.tagihan = null;

    var tabs = document.querySelectorAll('.bill-cat-tab');
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i].getAttribute('data-bill-cat') === cat;
      tabs[i].classList.toggle('bill-cat-active', active);
      tabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
    }

    $('bill-cat-label').textContent = cat === 'Seminar' ? 'Seminar / Event' : cat;
    var input = $('input-bill-id');
    input.value = '';
    input.placeholder = cat === 'Seminar'
      ? 'Contoh: SEM2026A01 (8-12 karakter alfanumerik)'
      : 'Contoh: ' + DATA.bills[cat][0].id + ' (8-12 digit angka)';

    // Render sample chips
    var chipsEl = $('bill-sample-chips');
    var list = DATA.bills[cat] || [];
    chipsEl.innerHTML = list.slice(0, 3).map(function (b) {
      var suffix = isBillPaid(cat, b) ? ' (Lunas)' : '';
      return '<button type="button" data-fill-bill="' + escapeHtml(b.id) + '" class="sample-chip">' +
        escapeHtml(b.id + suffix) + '</button>';
    }).join('');

    $('bill-error-msg').classList.add('hidden');
    $('bill-result-container').classList.add('hidden');
    $('bill-result-container').innerHTML = '';
    renderCheckoutPanel('tagihan');
  }

  function checkBillById(rawId) {
    var cat = state.billCategory;
    var val = String(rawId || '').trim();
    var errEl = $('bill-error-msg');
    errEl.classList.add('hidden');

    if (!val) {
      errEl.textContent = 'ID / Nomor Pelanggan wajib diisi.';
      errEl.classList.remove('hidden');
      showToast('Masukkan ID / Nomor Pelanggan terlebih dahulu.', 'error');
      return;
    }

    var isValidFormat = cat === 'Seminar'
      ? /^[A-Za-z0-9]{8,12}$/.test(val)
      : /^\d{8,12}$/.test(val);

    if (!isValidFormat) {
      errEl.textContent = cat === 'Seminar'
        ? 'Format kode Seminar/Event harus 8–12 karakter huruf/angka tanpa spasi.'
        : 'Format ID pelanggan ' + cat + ' harus berupa 8–12 digit angka saja.';
      errEl.classList.remove('hidden');
      showToast(errEl.textContent, 'error');
      return;
    }

    var dataset = DATA.bills[cat] || [];
    var found = null;
    for (var i = 0; i < dataset.length; i++) {
      if (dataset[i].id.toUpperCase() === val.toUpperCase()) {
        found = dataset[i];
        break;
      }
    }

    if (!found) {
      state.activeBill = null;
      $('bill-result-container').classList.add('hidden');
      renderCheckoutPanel('tagihan');
      errEl.textContent = 'ID pelanggan "' + val + '" tidak terdaftar pada layanan ' + cat + '.';
      errEl.classList.remove('hidden');
      showToast(errEl.textContent, 'error');
      return;
    }

    state.activeBill = found;
    state.checkoutMethods.tagihan = null;
    renderBillResult();
    renderCheckoutPanel('tagihan');
  }

  function renderBillResult() {
    var bill = state.activeBill;
    var container = $('bill-result-container');
    if (!bill) {
      container.classList.add('hidden');
      return;
    }

    var paid = isBillPaid(bill.category, bill);
    var total = bill.pokok + bill.denda + bill.adminFee;

    container.classList.remove('hidden');
    container.innerHTML =
      '<div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">' +
      '<div>' +
      '<span class="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">' + escapeHtml(bill.provider) + '</span>' +
      '<h3 class="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">' + escapeHtml(bill.nama) + '</h3>' +
      '<p class="text-xs text-slate-500 dark:text-slate-400 font-mono">ID: ' + escapeHtml(bill.id) + '</p>' +
      '</div>' +
      '<span class="px-3 py-1 rounded-full text-xs font-bold ' +
      (paid
        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
        : 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300') + '">' +
      (paid ? 'Lunas' : 'Belum Lunas') +
      '</span>' +
      '</div>' +
      (paid
        ? '<div class="mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-200">' +
          'Tagihan ini sudah berstatus LUNAS dan tidak dapat dibayar ulang.' +
          '</div>'
        : '') +
      '<dl class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">' +
      '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">' +
      '<dt class="text-xs text-slate-500 dark:text-slate-400">Alamat / Lokasi</dt>' +
      '<dd class="font-semibold text-slate-800 dark:text-slate-100 mt-0.5">' + escapeHtml(bill.alamat) + '</dd>' +
      '</div>' +
      '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">' +
      '<dt class="text-xs text-slate-500 dark:text-slate-400">Periode / Jadwal</dt>' +
      '<dd class="font-semibold text-slate-800 dark:text-slate-100 mt-0.5">' + escapeHtml(bill.periode) + '</dd>' +
      '</div>' +
      '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">' +
      '<dt class="text-xs text-slate-500 dark:text-slate-400">Keterangan Layanan</dt>' +
      '<dd class="font-semibold text-slate-800 dark:text-slate-100 mt-0.5">' + escapeHtml(bill.detail) + '</dd>' +
      '</div>' +
      '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">' +
      '<dt class="text-xs text-slate-500 dark:text-slate-400">Jatuh Tempo</dt>' +
      '<dd class="font-semibold text-slate-800 dark:text-slate-100 mt-0.5">' + escapeHtml(bill.jatuhTempo) + '</dd>' +
      '</div>' +
      '</dl>' +
      '<div class="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-sm">' +
      '<div class="flex justify-between"><span class="text-slate-500 dark:text-slate-400">Tagihan Pokok</span><span class="font-semibold tabular-nums">' + formatRupiah(bill.pokok) + '</span></div>' +
      '<div class="flex justify-between"><span class="text-slate-500 dark:text-slate-400">Denda Keterlambatan</span><span class="font-semibold tabular-nums ' + (bill.denda > 0 ? 'text-rose-600 dark:text-rose-400' : '') + '">' + formatRupiah(bill.denda) + '</span></div>' +
      '<div class="flex justify-between"><span class="text-slate-500 dark:text-slate-400">Biaya Admin</span><span class="font-semibold tabular-nums">' + formatRupiah(bill.adminFee) + '</span></div>' +
      '<div class="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-base font-extrabold text-slate-900 dark:text-white">' +
      '<span>Total Tagihan</span><span class="text-teal-700 dark:text-teal-400 tabular-nums">' + formatRupiah(total) + '</span></div>' +
      '</div>';
  }

  /* ========================================================================
     VIEW 3: BIAYA KULIAH / SPP & KODE TAGIHAN
     ======================================================================== */

  function setSppMode(mode) {
    state.sppMode = mode;
    state.checkoutMethods.spp = null;

    var tabs = document.querySelectorAll('.spp-mode-tab');
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i].getAttribute('data-spp-tab') === mode;
      tabs[i].classList.toggle('tab-pill-active', active);
      tabs[i].classList.toggle('tab-pill-inactive', !active);
      tabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
    }

    $('form-check-nim').classList.toggle('hidden', mode !== 'nim');
    $('form-check-kode').classList.toggle('hidden', mode !== 'kode');
    $('nim-error-msg').classList.add('hidden');
    $('kode-error-msg').classList.add('hidden');

    renderSppResult();
    renderCheckoutPanel('spp');
  }

  function checkStudentByNim(rawNim) {
    var nim = String(rawNim || '').trim();
    var errEl = $('nim-error-msg');
    errEl.classList.add('hidden');

    if (!/^\d{12}$/.test(nim)) {
      errEl.textContent = 'Format NIM tidak valid. NIM harus terdiri dari tepat 12 digit angka.';
      errEl.classList.remove('hidden');
      showToast(errEl.textContent, 'error');
      return;
    }

    var student = DATA.students[nim];
    if (!student) {
      state.activeStudent = null;
      state.selectedInstallmentIds = [];
      renderSppResult();
      renderCheckoutPanel('spp');
      errEl.textContent = 'NIM ' + nim + ' tidak terdaftar pada data mahasiswa simulasi.';
      errEl.classList.remove('hidden');
      showToast(errEl.textContent, 'error');
      return;
    }

    state.activeStudent = student;
    state.selectedInstallmentIds = [];
    state.checkoutMethods.spp = null;
    renderSppResult();
    renderCheckoutPanel('spp');
  }

  function checkTuitionByCode(rawCode) {
    var kode = String(rawCode || '').trim();
    var errEl = $('kode-error-msg');
    errEl.classList.add('hidden');

    if (!kode || !/^[A-Za-z0-9]{6,20}$/.test(kode)) {
      errEl.textContent = 'Format Kode Tagihan tidak valid (minimal 6 karakter angka/huruf).';
      errEl.classList.remove('hidden');
      showToast(errEl.textContent, 'error');
      return;
    }

    var found = DATA.tuitionCodes[kode];
    if (!found) {
      state.activeTuitionCode = null;
      renderSppResult();
      renderCheckoutPanel('spp');
      errEl.textContent = 'Kode Tagihan "' + kode + '" tidak terdaftar di sistem.';
      errEl.classList.remove('hidden');
      showToast(errEl.textContent, 'error');
      return;
    }

    state.activeTuitionCode = found;
    state.checkoutMethods.spp = null;
    renderSppResult();
    renderCheckoutPanel('spp');
  }

  function renderSppResult() {
    var container = $('spp-result-container');

    if (state.sppMode === 'nim') {
      var student = state.activeStudent;
      if (!student) {
        container.classList.add('hidden');
        container.innerHTML = '';
        return;
      }

      var unpaidIds = student.installments
        .filter(function (inst) { return !isInstallmentPaid(inst); })
        .map(function (inst) { return inst.id; });

      // Bersihkan seleksi jika ada item yang baru saja lunas
      state.selectedInstallmentIds = state.selectedInstallmentIds.filter(function (id) {
        return unpaidIds.indexOf(id) !== -1;
      });

      var rowsHtml = student.installments.map(function (inst) {
        var paid = isInstallmentPaid(inst);
        var checked = !paid && state.selectedInstallmentIds.indexOf(inst.id) !== -1;
        return (
          '<tr class="' + (paid ? 'bg-slate-50/70 dark:bg-slate-800/30 opacity-75' : 'hover:bg-teal-50/40 dark:hover:bg-teal-950/20') + '">' +
          '<td class="py-3 pl-3 pr-2">' +
          '<input type="checkbox" class="spp-inst-checkbox w-4 h-4 accent-teal-600 rounded cursor-pointer disabled:cursor-not-allowed" ' +
          'data-inst-id="' + escapeHtml(inst.id) + '" ' +
          (checked ? 'checked ' : '') +
          (paid ? 'disabled aria-label="Cicilan sudah lunas"' : 'aria-label="Pilih ' + escapeHtml(inst.deskripsi) + '"') + ' />' +
          '</td>' +
          '<td class="py-3 px-2 font-mono text-xs font-bold text-slate-500">' + inst.no + '</td>' +
          '<td class="py-3 px-3">' +
          '<p class="font-bold text-slate-900 dark:text-white text-sm">' + escapeHtml(inst.deskripsi) + '</p>' +
          '<p class="text-xs text-slate-500 dark:text-slate-400">Jatuh tempo: ' + escapeHtml(inst.jatuhTempo) + '</p>' +
          '</td>' +
          '<td class="py-3 px-3 font-bold tabular-nums text-right text-slate-900 dark:text-white">' + formatRupiah(inst.jumlah) + '</td>' +
          '<td class="py-3 pl-3 pr-3 text-right">' +
          '<span class="px-2.5 py-1 rounded-full text-[11px] font-bold ' +
          (paid
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300') + '">' +
          (paid ? 'Lunas' : 'Belum Lunas') +
          '</span></td></tr>'
        );
      }).join('');

      container.classList.remove('hidden');
      container.innerHTML =
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">' +
        '<div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">' +
        '<div>' +
        '<span class="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase">' + escapeHtml(student.fakultas) + '</span>' +
        '<h3 class="text-lg font-extrabold text-slate-900 dark:text-white">' + escapeHtml(student.nama) + '</h3>' +
        '<p class="text-xs text-slate-500 dark:text-slate-400">NIM: <span class="font-mono font-bold">' + escapeHtml(student.nim) + '</span> • ' + escapeHtml(student.prodi) + ' • ' + escapeHtml(student.semesterAktif) + '</p>' +
        '</div>' +
        '<button type="button" id="btn-spp-select-all" ' + (unpaidIds.length === 0 ? 'disabled ' : '') +
        'class="px-3.5 py-2 rounded-xl border border-teal-600 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed">' +
        (unpaidIds.length === 0 ? 'Semua Cicilan Lunas' : 'Pilih Semua Belum Lunas (' + unpaidIds.length + ')') +
        '</button>' +
        '</div>' +
        (unpaidIds.length === 0
          ? '<div class="mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-200">' +
            'Seluruh cicilan semester untuk NIM ini telah berstatus LUNAS.' +
            '</div>'
          : '') +
        '<div class="mt-4 overflow-x-auto">' +
        '<table class="w-full text-left border-collapse text-sm">' +
        '<thead><tr class="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400">' +
        '<th class="py-2.5 pl-3 pr-2 w-10">Pilih</th>' +
        '<th class="py-2.5 px-2 w-10">No</th>' +
        '<th class="py-2.5 px-3">Deskripsi Tagihan</th>' +
        '<th class="py-2.5 px-3 text-right">Jumlah</th>' +
        '<th class="py-2.5 px-3 text-right">Status</th>' +
        '</tr></thead>' +
        '<tbody class="divide-y divide-slate-100 dark:divide-slate-800">' + rowsHtml + '</tbody>' +
        '</table></div></div>';
    } else {
      var codeObj = state.activeTuitionCode;
      if (!codeObj) {
        container.classList.add('hidden');
        container.innerHTML = '';
        return;
      }

      var codePaid = isTuitionCodePaid(codeObj);
      var codeTotal = codeObj.pokok + codeObj.denda + codeObj.adminFee;

      container.classList.remove('hidden');
      container.innerHTML =
        '<div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">' +
        '<div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">' +
        '<div>' +
        '<span class="text-xs font-bold uppercase text-teal-600 dark:text-teal-400">' + escapeHtml(codeObj.jenis) + ' • Semester ' + escapeHtml(codeObj.semester) + '</span>' +
        '<h3 class="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">' + escapeHtml(codeObj.deskripsi) + '</h3>' +
        '<p class="text-xs text-slate-500 dark:text-slate-400 font-mono">Kode Tagihan: ' + escapeHtml(codeObj.kode) + '</p>' +
        '</div>' +
        '<span class="px-3 py-1 rounded-full text-xs font-bold ' +
        (codePaid
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
          : 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300') + '">' +
        (codePaid ? 'Lunas' : 'Belum Lunas') +
        '</span>' +
        '</div>' +
        (codePaid
          ? '<div class="mt-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-200">' +
            'Kode tagihan ini sudah berstatus LUNAS dan tidak dapat dibayar ulang.' +
            '</div>'
          : '') +
        '<dl class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">' +
        '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"><dt class="text-xs text-slate-500">Nama Mahasiswa</dt><dd class="font-bold mt-0.5">' + escapeHtml(codeObj.nama) + '</dd></div>' +
        '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"><dt class="text-xs text-slate-500">NIM / Prodi</dt><dd class="font-bold mt-0.5 font-mono">' + escapeHtml(codeObj.nim) + ' (' + escapeHtml(codeObj.prodi) + ')</dd></div>' +
        '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"><dt class="text-xs text-slate-500">Semester Akademik</dt><dd class="font-bold mt-0.5">' + escapeHtml(codeObj.semester) + '</dd></div>' +
        '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"><dt class="text-xs text-slate-500">Total Tagihan</dt><dd class="font-extrabold text-teal-700 dark:text-teal-400 mt-0.5 tabular-nums">' + formatRupiah(codeTotal) + '</dd></div>' +
        '</dl></div>';
    }
  }

  /* ========================================================================
     VIEW 4: ISI PULSA & PAKET DATA
     ======================================================================== */

  function detectProviderFromPhone(phone) {
    var clean = String(phone || '').replace(/\D/g, '');
    if (clean.length < 4) return null;
    var prefix = clean.slice(0, 4);
    for (var i = 0; i < DATA.providers.length; i++) {
      if (DATA.providers[i].prefixes.indexOf(prefix) !== -1) {
        return DATA.providers[i];
      }
    }
    return null;
  }

  function validatePhoneNumber(phone) {
    var clean = String(phone || '').trim();
    if (!clean) {
      return { valid: false, message: 'Nomor HP wajib diisi sebelum melakukan pembelian.' };
    }
    if (!/^08\d{8,11}$/.test(clean)) {
      return { valid: false, message: 'Format nomor HP harus diawali 08 dan berisi 10–13 digit angka.' };
    }
    var prov = detectProviderFromPhone(clean);
    if (!prov) {
      return { valid: false, message: 'Prefix nomor HP "' + clean.slice(0, 4) + '" tidak cocok dengan 6 operator yang didukung.' };
    }
    return { valid: true, provider: prov };
  }

  function renderProviderGrid() {
    var grid = $('provider-grid');
    if (!grid) return;
    grid.innerHTML = DATA.providers.map(function (prov) {
      var selected = state.detectedProvider && state.detectedProvider.id === prov.id;
      return (
        '<button type="button" data-provider-id="' + escapeHtml(prov.id) + '" ' +
        'class="selectable-card p-2.5 rounded-xl flex flex-col items-center justify-center gap-1.5 text-center ' +
        (selected ? 'is-selected' : 'bg-white dark:bg-slate-950') + '">' +
        renderProviderSvgLogo(prov) +
        '<span class="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">' + escapeHtml(prov.name) + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function renderPulsaOptions() {
    var grid = $('pulsa-nominal-grid');
    if (!grid) return;
    grid.innerHTML = DATA.pulsaNominals.map(function (item) {
      var active = state.selectedPulsa && state.selectedPulsa.amount === item.amount && !state.selectedPulsa.isCustom;
      return (
        '<button type="button" data-pulsa-amount="' + item.amount + '" ' +
        'class="selectable-card p-3.5 rounded-xl text-left relative ' + (active ? 'is-selected' : 'bg-white dark:bg-slate-950') + '">' +
        (item.tag ? '<span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300 mb-1">' + escapeHtml(item.tag) + '</span>' : '') +
        '<p class="text-base font-extrabold text-slate-900 dark:text-white tabular-nums">' + formatRupiah(item.amount) + '</p>' +
        '<p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">Bayar: <span class="font-bold text-teal-700 dark:text-teal-400">' + formatRupiah(item.price) + '</span></p>' +
        '</button>'
      );
    }).join('');
  }

  function renderDataPackages() {
    var grid = $('data-package-grid');
    if (!grid) return;

    var detectedId = state.detectedProvider ? state.detectedProvider.id : null;
    var sorted = DATA.dataPackages.slice().sort(function (a, b) {
      if (detectedId) {
        if (a.providerId === detectedId && b.providerId !== detectedId) return -1;
        if (b.providerId === detectedId && a.providerId !== detectedId) return 1;
      }
      return 0;
    });

    grid.innerHTML = sorted.map(function (pkg) {
      var prov = DATA.providers.filter(function (p) { return p.id === pkg.providerId; })[0];
      var active = state.selectedDataPkg && state.selectedDataPkg.id === pkg.id;
      var matched = detectedId && pkg.providerId === detectedId;
      return (
        '<button type="button" data-data-pkg="' + escapeHtml(pkg.id) + '" ' +
        'class="selectable-card p-4 rounded-xl text-left flex flex-col justify-between gap-2 ' + (active ? 'is-selected' : 'bg-white dark:bg-slate-950') + '">' +
        '<div>' +
        '<div class="flex items-center justify-between gap-2">' +
        '<span class="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">' + escapeHtml(prov ? prov.name : pkg.providerId) + '</span>' +
        '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ' + (matched ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300') + '">' +
        escapeHtml(matched ? 'Sesuai Nomor' : pkg.badge) +
        '</span>' +
        '</div>' +
        '<p class="text-sm font-extrabold text-slate-900 dark:text-white mt-1">' + escapeHtml(pkg.nama) + '</p>' +
        '<p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">' + escapeHtml(pkg.kuota) + ' • ' + escapeHtml(pkg.masaAktif) + '</p>' +
        '</div>' +
        '<p class="text-sm font-extrabold text-teal-700 dark:text-teal-400 tabular-nums">' + formatRupiah(pkg.harga) + '</p>' +
        '</button>'
      );
    }).join('');
  }

  function handlePhoneInput(value) {
    var clean = String(value || '').replace(/\D/g, '').slice(0, 13);
    $('input-phone-number').value = clean;
    state.phoneNumber = clean;
    state.detectedProvider = detectProviderFromPhone(clean);

    var badge = $('detected-provider-badge');
    var errEl = $('phone-error-msg');
    errEl.classList.add('hidden');

    if (state.detectedProvider) {
      badge.textContent = state.detectedProvider.name;
      badge.style.backgroundColor = state.detectedProvider.color;
      badge.style.color = '#ffffff';
    } else if (clean.length >= 4) {
      badge.textContent = 'Prefix tidak dikenal';
      badge.style.backgroundColor = '#ffe4e6';
      badge.style.color = '#be123c';
    } else {
      badge.textContent = 'Belum terdeteksi';
      badge.style.backgroundColor = '';
      badge.style.color = '';
    }

    renderProviderGrid();
    renderDataPackages();
    renderCheckoutPanel('pulsa');
  }

  function setPulsaMode(mode) {
    state.pulsaMode = mode;
    var tabs = document.querySelectorAll('.pulsa-mode-tab');
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i].getAttribute('data-pulsa-tab') === mode;
      tabs[i].classList.toggle('tab-pill-active', active);
      tabs[i].classList.toggle('tab-pill-inactive', !active);
      tabs[i].setAttribute('aria-selected', active ? 'true' : 'false');
    }
    $('panel-pulsa-nominals').classList.toggle('hidden', mode !== 'pulsa');
    $('panel-data-packages').classList.toggle('hidden', mode !== 'data');
    renderCheckoutPanel('pulsa');
  }

  /* ========================================================================
     SHARED STICKY CHECKOUT PANEL & PAYMENT BUILDER
     ======================================================================== */

  function buildCheckoutPayload(scope) {
    if (scope === 'tagihan') {
      var b = state.activeBill;
      if (!b) return null;
      var billPaid = isBillPaid(b.category, b);
      var billSubtotal = b.pokok + b.denda;
      return {
        scope: 'tagihan',
        ready: !billPaid,
        alreadyPaid: billPaid,
        category: 'Tagihan',
        subCategory: b.category,
        title: 'Tagihan ' + b.provider + ' (' + b.periode + ')',
        customerRef: b.id,
        customerName: b.nama,
        subtotal: billSubtotal,
        adminFee: b.adminFee,
        total: billSubtotal + b.adminFee,
        metaLines: [
          { label: 'Layanan', value: b.provider },
          { label: 'Pelanggan', value: b.nama + ' (' + b.id + ')' },
          { label: 'Pokok + Denda', value: formatRupiah(billSubtotal) },
          { label: 'Biaya Admin', value: formatRupiah(b.adminFee) }
        ],
        onSuccessMarkPaid: function () {
          state.paidBills[b.category + ':' + b.id] = true;
        }
      };
    }

    if (scope === 'spp') {
      if (state.sppMode === 'nim') {
        var student = state.activeStudent;
        if (!student) return null;
        var chosen = student.installments.filter(function (inst) {
          return !isInstallmentPaid(inst) && state.selectedInstallmentIds.indexOf(inst.id) !== -1;
        });
        if (chosen.length === 0) {
          return {
            scope: 'spp',
            ready: false,
            alreadyPaid: false,
            emptySelection: true,
            title: 'Pembayaran Cicilan SPP',
            customerName: student.nama,
            customerRef: student.nim,
            subtotal: 0,
            adminFee: 0,
            total: 0,
            metaLines: [
              { label: 'Mahasiswa', value: student.nama },
              { label: 'NIM', value: student.nim },
              { label: 'Cicilan Dipilih', value: '0 item (centang tabel di kiri)' }
            ]
          };
        }

        var sppSubtotal = chosen.reduce(function (sum, item) { return sum + item.jumlah; }, 0);
        return {
          scope: 'spp',
          ready: true,
          alreadyPaid: false,
          category: 'Biaya Kuliah / SPP',
          subCategory: 'SPP Cicilan',
          title: chosen.length === 1
            ? chosen[0].deskripsi
            : 'Pelunasan ' + chosen.length + ' Cicilan SPP (' + student.semesterAktif + ')',
          itemsList: chosen.map(function (c) { return c.deskripsi + ' (' + formatRupiah(c.jumlah) + ')'; }),
          customerRef: student.nim,
          customerName: student.nama,
          subtotal: sppSubtotal,
          adminFee: 0,
          total: sppSubtotal,
          metaLines: [
            { label: 'Mahasiswa', value: student.nama },
            { label: 'NIM', value: student.nim },
            { label: 'Item Dipilih', value: chosen.length + ' cicilan' },
            { label: 'Biaya Admin', value: 'Rp0 (Gratis)' }
          ],
          onSuccessMarkPaid: function () {
            for (var i = 0; i < chosen.length; i++) {
              state.paidInstallments[chosen[i].id] = true;
            }
            state.selectedInstallmentIds = [];
          }
        };
      } else {
        var cObj = state.activeTuitionCode;
        if (!cObj) return null;
        var cPaid = isTuitionCodePaid(cObj);
        return {
          scope: 'spp',
          ready: !cPaid,
          alreadyPaid: cPaid,
          category: 'Biaya Kuliah / SPP',
          subCategory: cObj.jenis,
          title: cObj.jenis + ' - Semester ' + cObj.semester,
          customerRef: cObj.kode,
          customerName: cObj.nama + ' (NIM: ' + cObj.nim + ')',
          subtotal: cObj.pokok + cObj.denda,
          adminFee: cObj.adminFee,
          total: cObj.pokok + cObj.denda + cObj.adminFee,
          metaLines: [
            { label: 'Jenis Tagihan', value: cObj.jenis },
            { label: 'Kode Tagihan', value: cObj.kode },
            { label: 'Mahasiswa', value: cObj.nama },
            { label: 'Semester', value: cObj.semester }
          ],
          onSuccessMarkPaid: function () {
            state.paidTuitionCodes[cObj.kode] = true;
          }
        };
      }
    }

    if (scope === 'pulsa') {
      var prod = state.pulsaMode === 'pulsa' ? state.selectedPulsa : state.selectedDataPkg;
      if (!prod) return null;
      var provName = state.detectedProvider ? state.detectedProvider.name : 'Operator Belum Terdeteksi';
      var prodTitle = state.pulsaMode === 'pulsa'
        ? provName + ' - ' + prod.label
        : provName + ' - ' + prod.nama;
      var price = state.pulsaMode === 'pulsa' ? prod.price : prod.harga;
      var admin = state.pulsaMode === 'pulsa' ? (prod.adminFee || 0) : 0;

      return {
        scope: 'pulsa',
        ready: true,
        alreadyPaid: false,
        category: 'Pulsa & Data',
        subCategory: state.pulsaMode === 'pulsa' ? 'Pulsa' : 'Paket Data',
        title: prodTitle,
        customerRef: state.phoneNumber || '-',
        customerName: (state.phoneNumber || 'Belum isi nomor') + ' (' + provName + ')',
        subtotal: price,
        adminFee: admin,
        total: price + admin,
        metaLines: [
          { label: 'Nomor Tujuan', value: state.phoneNumber || 'Belum diisi' },
          { label: 'Operator', value: provName },
          { label: 'Produk', value: state.pulsaMode === 'pulsa' ? prod.label : prod.nama },
          { label: 'Harga', value: formatRupiah(price + admin) }
        ],
        onSuccessMarkPaid: function () {}
      };
    }

    return null;
  }

  function renderCheckoutPanel(scope) {
    var container = $('checkout-panel-' + scope);
    if (!container) return;

    var payload = buildCheckoutPayload(scope);
    var selectedMethod = state.checkoutMethods[scope];
    var vaBank = state.selectedVaBank[scope] || 'BCA';

    if (!payload) {
      container.innerHTML =
        '<h3 class="text-base font-extrabold text-slate-900 dark:text-white mb-2">Ringkasan Pembayaran</h3>' +
        '<div class="py-8 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">' +
        'Lakukan pengecekan tagihan atau pilih produk di sebelah kiri untuk melihat ringkasan checkout.' +
        '</div>';
      return;
    }

    var metaHtml = payload.metaLines.map(function (m) {
      return '<div class="flex items-start justify-between gap-2 text-xs">' +
        '<span class="text-slate-500 dark:text-slate-400 shrink-0">' + escapeHtml(m.label) + '</span>' +
        '<span class="font-semibold text-slate-800 dark:text-slate-100 text-right">' + escapeHtml(m.value) + '</span>' +
        '</div>';
    }).join('');

    var methods = [
      { id: 'VA', title: 'Virtual Account', desc: 'BCA, BNI, Mandiri (Kode VA Unik)', icon: '🏦' },
      { id: 'QRIS', title: 'QRIS Dinamis', desc: 'Scan QR • Batas waktu 5 menit', icon: '▦' },
      { id: 'TELLER', title: 'Bayar di Teller / Kasir', desc: 'Kode bayar & loket partner', icon: '🏪' },
      { id: 'SALDO', title: 'Saldo BayarKita', desc: 'Saldo Anda: ' + formatRupiah(state.saldo), icon: '💳' }
    ];

    var methodsHtml = methods.map(function (m) {
      var active = selectedMethod === m.id;
      var disabled = payload.alreadyPaid;
      return (
        '<button type="button" data-select-method="' + m.id + '" data-scope="' + scope + '" ' +
        (disabled ? 'disabled ' : '') +
        'class="selectable-card w-full p-3 rounded-xl flex items-center gap-3 text-left disabled:opacity-50 disabled:cursor-not-allowed ' +
        (active ? 'is-selected' : 'bg-white dark:bg-slate-950') + '">' +
        '<span class="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-base shrink-0" aria-hidden="true">' + m.icon + '</span>' +
        '<span class="flex-1 min-w-0">' +
        '<span class="block text-xs font-bold text-slate-900 dark:text-white">' + escapeHtml(m.title) + '</span>' +
        '<span class="block text-[11px] text-slate-500 dark:text-slate-400 truncate">' + escapeHtml(m.desc) + '</span>' +
        '</span>' +
        '<span class="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ' +
        (active ? 'border-teal-600 bg-teal-600' : 'border-slate-300 dark:border-slate-600') + '">' +
        (active ? '<span class="w-1.5 h-1.5 rounded-full bg-white"></span>' : '') +
        '</span>' +
        '</button>'
      );
    }).join('');

    var vaBankSelectorHtml = '';
    if (selectedMethod === 'VA' && !payload.alreadyPaid) {
      vaBankSelectorHtml =
        '<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">' +
        '<p class="text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-2">Pilih Bank Virtual Account:</p>' +
        '<div class="grid grid-cols-3 gap-2">' +
        ['BCA', 'BNI', 'Mandiri'].map(function (bk) {
          var isBk = vaBank === bk;
          return '<button type="button" data-select-va-bank="' + bk + '" data-scope="' + scope + '" ' +
            'class="py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors ' +
            (isBk
              ? 'border-teal-600 bg-teal-600 text-white'
              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200') + '">' +
            bk + '</button>';
        }).join('') +
        '</div></div>';
    }

    var buttonDisabled = payload.alreadyPaid || payload.emptySelection;
    var buttonLabel = payload.alreadyPaid
      ? 'Sudah Lunas (Tidak Dapat Dibayar Ulang)'
      : payload.emptySelection
        ? 'Pilih Minimal 1 Cicilan Dahulu'
        : 'Bayar Sekarang';

    container.innerHTML =
      '<h3 class="text-base font-extrabold text-slate-900 dark:text-white mb-3">Ringkasan Checkout</h3>' +
      '<div class="space-y-2 pb-4 border-b border-slate-100 dark:border-slate-800">' + metaHtml + '</div>' +
      '<div class="py-3.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">' +
      '<span class="text-sm font-bold text-slate-700 dark:text-slate-200">Total Pembayaran</span>' +
      '<span class="text-xl font-extrabold text-teal-700 dark:text-teal-400 tabular-nums">' + formatRupiah(payload.total) + '</span>' +
      '</div>' +
      '<div class="pt-4 space-y-2.5">' +
      '<p class="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Pilih Metode Pembayaran</p>' +
      methodsHtml +
      vaBankSelectorHtml +
      '</div>' +
      '<p id="checkout-error-' + scope + '" class="hidden mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400" role="alert"></p>' +
      '<button type="button" data-pay-now="' + scope + '" ' + (buttonDisabled ? 'disabled ' : '') +
      'class="mt-4 w-full py-3.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm shadow-md shadow-teal-600/20 transition-colors disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 disabled:shadow-none disabled:cursor-not-allowed">' +
      escapeHtml(buttonLabel) +
      '</button>';
  }

  /* ========================================================================
     PROSES PEMBAYARAN: VALIDASI -> LOADING (1000ms) -> MODAL BAYAR -> STRUK
     ======================================================================== */

  function initiateCheckout(scope) {
    var errEl = $('checkout-error-' + scope);
    if (errEl) errEl.classList.add('hidden');

    // Validasi khusus Pulsa & Paket Data
    if (scope === 'pulsa') {
      var phoneCheck = validatePhoneNumber(state.phoneNumber);
      if (!phoneCheck.valid) {
        $('phone-error-msg').textContent = phoneCheck.message;
        $('phone-error-msg').classList.remove('hidden');
        if (errEl) {
          errEl.textContent = phoneCheck.message;
          errEl.classList.remove('hidden');
        }
        showToast(phoneCheck.message, 'error');
        $('input-phone-number').focus();
        return;
      }
    }

    var payload = buildCheckoutPayload(scope);
    if (!payload || !payload.ready) {
      var msgNotReady = payload && payload.alreadyPaid
        ? 'Tagihan ini sudah Lunas dan tidak bisa dibayar ulang.'
        : 'Silakan lengkapi pilihan tagihan atau produk terlebih dahulu.';
      showToast(msgNotReady, 'error');
      return;
    }

    var method = state.checkoutMethods[scope];
    if (!method) {
      var msgNoMethod = 'Pilih metode pembayaran terlebih dahulu (Virtual Account, QRIS, Teller, atau Saldo).';
      if (errEl) {
        errEl.textContent = msgNoMethod;
        errEl.classList.remove('hidden');
      }
      showToast(msgNoMethod, 'error');
      return;
    }

    if (method === 'SALDO' && state.saldo < payload.total) {
      var msgLowSaldo = 'Saldo BayarKita tidak mencukupi (' + formatRupiah(state.saldo) + '). Silakan Top-Up atau pilih VA/QRIS/Teller.';
      if (errEl) {
        errEl.textContent = msgLowSaldo;
        errEl.classList.remove('hidden');
      }
      showToast(msgLowSaldo, 'error');
      return;
    }

    var vaBank = state.selectedVaBank[scope] || 'BCA';

    // Simulasikan proses loading 1000ms (rentang 800-1500ms)
    showLoading('Menyiapkan sesi pembayaran ' + method + '...', 1000, function () {
      if (method === 'SALDO') {
        finalizeTransaction(payload, 'Saldo BayarKita', 'WALLET-' + Math.floor(100000 + Math.random() * 900000), true);
      } else {
        openPaymentInstructionModal(payload, method, vaBank);
      }
    });
  }

  function clearQrisTimer() {
    if (qrisTimerInterval !== null) {
      clearInterval(qrisTimerInterval);
      qrisTimerInterval = null;
    }
  }

  function renderFallbackQrSvg(container, payloadText) {
    // Menghasilkan matriks QR deterministik 21x21 berbasis SVG (anti-broken offline)
    var size = 21;
    var hash = 0;
    for (var i = 0; i < payloadText.length; i++) {
      hash = ((hash << 5) - hash + payloadText.charCodeAt(i)) | 0;
    }

    var isFinder = function (r, c) {
      var inTopLeft = r < 7 && c < 7;
      var inTopRight = r < 7 && c >= size - 7;
      var inBottomLeft = r >= size - 7 && c < 7;
      if (!inTopLeft && !inTopRight && !inBottomLeft) return null;
      var lr = r >= size - 7 ? r - (size - 7) : r;
      var lc = c >= size - 7 ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };

    var rects = '';
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        var f = isFinder(r, c);
        var filled = f !== null ? f : (((hash ^ (r * 31 + c * 17)) & 3) === 0 || (r + c) % 5 === 0);
        if (filled) {
          rects += '<rect x="' + (c + 1) + '" y="' + (r + 1) + '" width="1" height="1" fill="#0f172a"/>';
        }
      }
    }

    container.innerHTML =
      '<svg width="180" height="180" viewBox="0 0 ' + (size + 2) + ' ' + (size + 2) + '" role="img" aria-label="QR Code Pembayaran QRIS">' +
      '<rect width="100%" height="100%" fill="#ffffff"/>' +
      rects +
      '</svg>';
  }

  function renderQrisQrCode(qrPayload) {
    var box = $('qris-qr-box');
    if (!box) return;
    box.innerHTML = '';

    if (typeof window.QRCode !== 'undefined') {
      try {
        new window.QRCode(box, {
          text: qrPayload,
          width: 180,
          height: 180,
          colorDark: '#0f172a',
          colorLight: '#ffffff'
        });
        return;
      } catch (e) {
        // Gunakan SVG cadangan bila library melempar error
      }
    }
    renderFallbackQrSvg(box, qrPayload);
  }

  function startQrisCountdown(qrPayload) {
    clearQrisTimer();
    var secondsLeft = 300; // 5 menit

    var updateTimerDisplay = function () {
      var timerEl = $('qris-countdown-timer');
      var confirmBtn = $('btn-confirm-gateway-pay');
      var expiredNotice = $('qris-expired-notice');
      if (!timerEl) {
        clearQrisTimer();
        return;
      }
      var mins = Math.floor(secondsLeft / 60);
      var secs = secondsLeft % 60;
      timerEl.textContent = String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');

      if (secondsLeft <= 0) {
        clearQrisTimer();
        if (confirmBtn) confirmBtn.disabled = true;
        if (expiredNotice) expiredNotice.classList.remove('hidden');
      }
    };

    updateTimerDisplay();
    qrisTimerInterval = setInterval(function () {
      secondsLeft -= 1;
      updateTimerDisplay();
    }, 1000);
  }

  function openPaymentInstructionModal(payload, method, vaBank) {
    clearQrisTimer();

    var badge = $('modal-payment-badge');
    var title = $('modal-payment-title');
    var body = $('modal-payment-body');
    var footer = $('modal-payment-footer');

    var randomDigits = String(Math.floor(10000000 + Math.random() * 90000000));
    var paymentCode = '';
    var methodDisplayName = '';

    if (method === 'VA') {
      var bankInfo = DATA.vaBanks[vaBank] || DATA.vaBanks.BCA;
      paymentCode = bankInfo.prefix + String(payload.customerRef).replace(/\D/g, '').slice(-8).padStart(8, '0');
      methodDisplayName = 'Virtual Account (' + bankInfo.code + ')';
      badge.textContent = 'VIRTUAL ACCOUNT';
      title.textContent = bankInfo.name;

      body.innerHTML =
        '<div class="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-center">' +
        '<p class="text-xs font-semibold text-teal-700 dark:text-teal-300">Nomor Virtual Account</p>' +
        '<p class="mt-1 text-2xl font-extrabold font-mono tracking-wider text-slate-900 dark:text-white select-all">' + escapeHtml(paymentCode) + '</p>' +
        '<button type="button" data-copy-text="' + escapeHtml(paymentCode) + '" class="mt-2 px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-teal-300 dark:border-teal-700 text-xs font-bold text-teal-700 dark:text-teal-300 hover:bg-teal-100">' +
        '📋 Salin Nomor VA</button>' +
        '</div>' +
        '<div class="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm">' +
        '<span class="text-slate-500 dark:text-slate-400">Total Transfer</span>' +
        '<span class="font-extrabold text-teal-700 dark:text-teal-400 tabular-nums">' + formatRupiah(payload.total) + '</span>' +
        '</div>' +
        '<div>' +
        '<p class="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-2">Instruksi Transfer ' + escapeHtml(bankInfo.code) + '</p>' +
        '<ol class="list-decimal list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">' +
        bankInfo.steps.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('') +
        '</ol></div>';
    } else if (method === 'QRIS') {
      paymentCode = 'QRIS-BK-' + randomDigits;
      methodDisplayName = 'QRIS';
      badge.textContent = 'QRIS DINAMIS';
      title.textContent = 'Scan QRIS untuk Membayar';

      var qrPayload = '00020101021226610014ID.BAYARKITA.WWW01189360091400000983112520454995303360540' +
        payload.total + '5802ID5909BayarKita6007Jakarta62120708' + randomDigits;

      body.innerHTML =
        '<div class="flex items-center justify-between p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs">' +
        '<span class="font-semibold text-amber-800 dark:text-amber-200">Selesaikan pembayaran dalam:</span>' +
        '<span id="qris-countdown-timer" class="font-mono text-base font-extrabold text-rose-600 dark:text-rose-400 tabular-nums">05:00</span>' +
        '</div>' +
        '<div class="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col items-center justify-center">' +
        '<div id="qris-qr-box" class="p-2 bg-white rounded-xl"></div>' +
        '<p class="mt-2 text-[11px] font-bold text-slate-700">BayarKita Payment Gateway • NMID: ID1026000983112</p>' +
        '<p class="text-sm font-extrabold text-teal-700 tabular-nums mt-0.5">' + formatRupiah(payload.total) + '</p>' +
        '</div>' +
        '<div id="qris-expired-notice" class="hidden p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">' +
        '<span>Waktu QRIS telah habis (kedaluwarsa).</span>' +
        '<button type="button" id="btn-refresh-qris" class="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold">Buat Ulang QR</button>' +
        '</div>';

      renderQrisQrCode(qrPayload);
      startQrisCountdown(qrPayload);

      var refreshBtn = $('btn-refresh-qris');
      if (refreshBtn) {
        refreshBtn.addEventListener('click', function () {
          openPaymentInstructionModal(payload, 'QRIS', vaBank);
        });
      }
    } else {
      paymentCode = 'BKTLR-' + randomDigits;
      methodDisplayName = 'Bayar di Teller / Kasir';
      badge.textContent = 'TELLER / KASIR PARTNER';
      title.textContent = 'Kode Pembayaran Loket Kasir';

      body.innerHTML =
        '<div class="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-center">' +
        '<p class="text-xs font-semibold text-teal-700 dark:text-teal-300">Tunjukkan Kode Bayar Ini ke Kasir / Teller</p>' +
        '<p class="mt-1 text-2xl font-extrabold font-mono tracking-wider text-slate-900 dark:text-white select-all">' + escapeHtml(paymentCode) + '</p>' +
        '<button type="button" data-copy-text="' + escapeHtml(paymentCode) + '" class="mt-2 px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-teal-300 dark:border-teal-700 text-xs font-bold text-teal-700 dark:text-teal-300 hover:bg-teal-100">' +
        '📋 Salin Kode Pembayaran</button>' +
        '</div>' +
        '<div class="flex justify-between items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm">' +
        '<span class="text-slate-500 dark:text-slate-400">Nominal Tunai / Debit di Loket</span>' +
        '<span class="font-extrabold text-teal-700 dark:text-teal-400 tabular-nums">' + formatRupiah(payload.total) + '</span>' +
        '</div>' +
        '<div>' +
        '<p class="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-2">Daftar Lokasi Kantor / Mitra Kasir Simulasi</p>' +
        '<ul class="space-y-2">' +
        DATA.tellerLocations.map(function (loc) {
          return '<li class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs">' +
            '<p class="font-bold text-slate-800 dark:text-slate-100">' + escapeHtml(loc.nama) + '</p>' +
            '<p class="text-slate-500 dark:text-slate-400">' + escapeHtml(loc.alamat) + '</p>' +
            '<p class="text-teal-700 dark:text-teal-400 font-semibold mt-0.5">' + escapeHtml(loc.jam) + '</p>' +
            '</li>';
        }).join('') +
        '</ul></div>';
    }

    footer.innerHTML =
      '<button type="button" id="btn-cancel-gateway-pay" class="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold">Tutup</button>' +
      '<button type="button" id="btn-confirm-gateway-pay" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed">' +
      'Konfirmasi Pembayaran Selesai</button>';

    $('btn-cancel-gateway-pay').addEventListener('click', function () {
      closeModal('modal-payment');
    });

    $('btn-confirm-gateway-pay').addEventListener('click', function () {
      clearQrisTimer();
      closeModal('modal-payment');
      showLoading('Memverifikasi pelunasan transaksi...', 900, function () {
        finalizeTransaction(payload, methodDisplayName, paymentCode, false);
      });
    });

    openModal('modal-payment');
  }

  function finalizeTransaction(payload, methodLabel, paymentCode, deductSaldo) {
    if (deductSaldo) {
      state.saldo = Math.max(0, state.saldo - payload.total);
    }

    if (typeof payload.onSuccessMarkPaid === 'function') {
      payload.onSuccessMarkPaid();
    }

    var trx = {
      id: generateId('TRX'),
      timestamp: new Date().toISOString(),
      category: payload.category,
      subCategory: payload.subCategory,
      title: payload.title,
      itemsList: payload.itemsList || null,
      customerRef: payload.customerRef,
      customerName: payload.customerName,
      method: methodLabel,
      paymentCode: paymentCode,
      subtotal: payload.subtotal,
      adminFee: payload.adminFee,
      total: payload.total,
      status: 'Lunas'
    };

    state.transactions.unshift(trx);
    state.checkoutMethods[payload.scope] = null;
    saveTransactionsAndPaidStates();
    syncGlobalWidgets();

    // Refresh tampilan aktif agar status tagihan langsung terkunci "Lunas"
    if (payload.scope === 'tagihan') renderBillResult();
    if (payload.scope === 'spp') renderSppResult();
    renderCheckoutPanel(payload.scope);

    if (state.currentView === 'dashboard') renderDashboard();
    if (state.currentView === 'riwayat') renderRiwayatView();

    showToast('Pembayaran berhasil! Bukti transaksi tersimpan di localStorage.', 'success');
    openReceiptModal(trx);
  }

  /* ========================================================================
     MODAL STRUK, PRINT & UNDUH PDF (DENGAN FALLBACK)
     ======================================================================== */

  function openReceiptModal(trx) {
    if (!trx) return;
    state.activeReceipt = trx;

    var itemsHtml = '';
    if (Array.isArray(trx.itemsList) && trx.itemsList.length > 0) {
      itemsHtml =
        '<div class="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">' +
        '<p class="text-[11px] font-bold uppercase text-slate-500 mb-1.5">Rincian Item Dibayar:</p>' +
        '<ul class="list-disc list-inside space-y-1 text-xs">' +
        trx.itemsList.map(function (it) { return '<li>' + escapeHtml(it) + '</li>'; }).join('') +
        '</ul></div>';
    }

    $('printable-receipt').innerHTML =
      '<div class="text-center pb-4">' +
      '<p class="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Bayar<span class="text-teal-600">Kita</span></p>' +
      '<p class="text-xs text-slate-500 dark:text-slate-400">Bukti Transaksi Pembayaran Digital</p>' +
      '<span class="receipt-stamp-print inline-block mt-2.5 px-3.5 py-1 rounded-full border-2 border-emerald-600 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold uppercase tracking-wider">' +
      escapeHtml(trx.status) +
      '</span>' +
      '</div>' +
      '<div class="receipt-dashed my-2"></div>' +
      '<dl class="space-y-2.5 py-2 text-xs sm:text-sm">' +
      '<div class="flex justify-between gap-3"><dt class="text-slate-500">No. Referensi</dt><dd class="font-mono font-bold text-right">' + escapeHtml(trx.id) + '</dd></div>' +
      '<div class="flex justify-between gap-3"><dt class="text-slate-500">Waktu Transaksi</dt><dd class="font-semibold text-right">' + escapeHtml(formatDateTime(trx.timestamp)) + '</dd></div>' +
      '<div class="flex justify-between gap-3"><dt class="text-slate-500">Kategori</dt><dd class="font-semibold text-right">' + escapeHtml(trx.category) + '</dd></div>' +
      '<div class="flex justify-between gap-3"><dt class="text-slate-500">Deskripsi</dt><dd class="font-bold text-right">' + escapeHtml(trx.title) + '</dd></div>' +
      '<div class="flex justify-between gap-3"><dt class="text-slate-500">Pelanggan / ID</dt><dd class="font-semibold text-right">' + escapeHtml(trx.customerName) + '</dd></div>' +
      '<div class="flex justify-between gap-3"><dt class="text-slate-500">Metode Bayar</dt><dd class="font-semibold text-right">' + escapeHtml(trx.method) + '</dd></div>' +
      '<div class="flex justify-between gap-3"><dt class="text-slate-500">Kode Pembayaran</dt><dd class="font-mono text-right">' + escapeHtml(trx.paymentCode || '-') + '</dd></div>' +
      '</dl>' +
      itemsHtml +
      '<div class="receipt-dashed my-3"></div>' +
      '<div class="space-y-1.5 text-sm">' +
      '<div class="flex justify-between"><span class="text-slate-500">Subtotal</span><span class="font-semibold tabular-nums">' + formatRupiah(trx.subtotal) + '</span></div>' +
      '<div class="flex justify-between"><span class="text-slate-500">Biaya Admin</span><span class="font-semibold tabular-nums">' + formatRupiah(trx.adminFee) + '</span></div>' +
      '<div class="flex justify-between pt-2 text-base font-extrabold text-slate-900 dark:text-white">' +
      '<span>TOTAL DIBAYAR</span><span class="text-teal-700 dark:text-teal-400 tabular-nums">' + formatRupiah(trx.total) + '</span>' +
      '</div></div>' +
      '<p class="mt-5 text-center text-[11px] text-slate-400">Simpan struk ini sebagai bukti pembayaran simulasi yang sah di BayarKita.</p>';

    openModal('modal-receipt');
  }

  function downloadReceiptPdfOrFallback() {
    var trx = state.activeReceipt;
    if (!trx) return;

    if (window.jspdf && typeof window.jspdf.jsPDF === 'function') {
      try {
        var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
        var y = 20;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor(13, 148, 136);
        doc.text('BayarKita - Bukti Pembayaran Resmi', 20, y);

        y += 8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text('Status: ' + trx.status + ' | Dicetak pada: ' + formatDateTime(new Date().toISOString()), 20, y);

        y += 8;
        doc.setDrawColor(203, 213, 225);
        doc.line(20, y, 190, y);
        y += 10;

        var rows = [
          ['No. Referensi', trx.id],
          ['Tanggal Transaksi', formatDateTime(trx.timestamp)],
          ['Kategori', trx.category],
          ['Deskripsi', trx.title],
          ['Pelanggan / ID', trx.customerName],
          ['Metode Pembayaran', trx.method],
          ['Kode Pembayaran', trx.paymentCode || '-'],
          ['Subtotal', formatRupiah(trx.subtotal)],
          ['Biaya Admin', formatRupiah(trx.adminFee)],
          ['Total Dibayar', formatRupiah(trx.total)]
        ];

        doc.setTextColor(15, 23, 42);
        for (var i = 0; i < rows.length; i++) {
          doc.setFont('helvetica', 'bold');
          doc.text(rows[i][0] + ':', 20, y);
          doc.setFont('helvetica', 'normal');
          var splitVal = doc.splitTextToSize(String(rows[i][1]), 115);
          doc.text(splitVal, 72, y);
          y += Math.max(8, splitVal.length * 6);
        }

        if (Array.isArray(trx.itemsList) && trx.itemsList.length > 0) {
          y += 4;
          doc.setFont('helvetica', 'bold');
          doc.text('Rincian Item:', 20, y);
          y += 6;
          doc.setFont('helvetica', 'normal');
          for (var j = 0; j < trx.itemsList.length; j++) {
            doc.text('- ' + trx.itemsList[j], 24, y);
            y += 6;
          }
        }

        doc.save('Struk-BayarKita-' + trx.id + '.pdf');
        showToast('Struk PDF berhasil diunduh.', 'success');
        return;
      } catch (err) {
        // Lanjut ke fallback TXT jika jsPDF gagal
      }
    }

    // Fallback aman bila jsPDF CDN gagal dimuat
    var textLines = [
      '========================================',
      '       BAYARKITA - BUKTI PEMBAYARAN     ',
      '========================================',
      'No. Referensi  : ' + trx.id,
      'Tanggal        : ' + formatDateTime(trx.timestamp),
      'Status         : ' + trx.status,
      'Kategori       : ' + trx.category,
      'Deskripsi      : ' + trx.title,
      'Pelanggan / ID : ' + trx.customerName,
      'Metode         : ' + trx.method,
      'Kode Bayar     : ' + (trx.paymentCode || '-'),
      'Subtotal       : ' + formatRupiah(trx.subtotal),
      'Biaya Admin    : ' + formatRupiah(trx.adminFee),
      'TOTAL DIBAYAR  : ' + formatRupiah(trx.total),
      '========================================'
    ];
    if (Array.isArray(trx.itemsList) && trx.itemsList.length > 0) {
      textLines.push('Rincian Item:');
      trx.itemsList.forEach(function (it) { textLines.push(' * ' + it); });
    }

    var blob = new Blob([textLines.join('\n')], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Struk-BayarKita-' + trx.id + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Library PDF offline — struk diunduh sebagai file .txt cadangan.', 'info');
  }

  /* ========================================================================
     VIEW 5: RIWAYAT TRANSAKSI & CHART.JS (+ FALLBACK CANVAS/HTML)
     ======================================================================== */

  function renderExpenseChart() {
    var canvas = $('expense-chart-canvas');
    var fallbackEl = $('expense-chart-fallback');
    if (!canvas || !fallbackEl) return;

    var totals = {
      'Tagihan': 0,
      'Biaya Kuliah / SPP': 0,
      'Pulsa & Data': 0
    };

    state.transactions.forEach(function (t) {
      if (totals.hasOwnProperty(t.category)) {
        totals[t.category] += Number(t.total) || 0;
      }
    });

    var labels = Object.keys(totals);
    var values = labels.map(function (k) { return totals[k]; });
    var grandTotal = values.reduce(function (a, b) { return a + b; }, 0);
    var colors = ['#0d9488', '#059669', '#0284c7'];

    // Selalu destroy instance Chart.js sebelumnya agar tidak duplikat/error
    if (expenseChartInstance) {
      expenseChartInstance.destroy();
      expenseChartInstance = null;
    }

    if (typeof window.Chart !== 'undefined') {
      try {
        canvas.classList.remove('hidden');
        fallbackEl.classList.add('hidden');
        var isDark = state.theme === 'dark';

        expenseChartInstance = new window.Chart(canvas.getContext('2d'), {
          type: 'doughnut',
          data: {
            labels: labels,
            datasets: [{
              data: grandTotal > 0 ? values : [1, 0, 0],
              backgroundColor: grandTotal > 0 ? colors : ['#cbd5e1', '#e2e8f0', '#f1f5f9'],
              borderWidth: 2,
              borderColor: isDark ? '#0f172a' : '#ffffff'
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '64%',
            plugins: {
              legend: {
                position: 'right',
                labels: {
                  color: isDark ? '#e2e8f0' : '#334155',
                  font: { size: 12, weight: 'bold' },
                  padding: 14
                }
              },
              tooltip: {
                callbacks: {
                  label: function (ctx) {
                    if (grandTotal === 0) return ' Belum ada pengeluaran';
                    return ' ' + ctx.label + ': ' + formatRupiah(ctx.raw);
                  }
                }
              }
            }
          }
        });
        return;
      } catch (e) {
        // Fallback jika Chart.js gagal merender
      }
    }

    // Fallback progress bar jika Chart.js CDN tidak tersedia
    canvas.classList.add('hidden');
    fallbackEl.classList.remove('hidden');
    fallbackEl.innerHTML = labels.map(function (lbl, idx) {
      var val = values[idx];
      var pct = grandTotal > 0 ? Math.round((val / grandTotal) * 100) : 0;
      return (
        '<div>' +
        '<div class="flex justify-between text-xs font-bold mb-1">' +
        '<span>' + escapeHtml(lbl) + '</span>' +
        '<span class="tabular-nums">' + formatRupiah(val) + ' (' + pct + '%)</span>' +
        '</div>' +
        '<div class="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">' +
        '<div class="h-full rounded-full" style="width:' + pct + '%;background:' + colors[idx] + '"></div>' +
        '</div></div>'
      );
    }).join('');
  }

  function renderRiwayatView() {
    var search = state.historyFilters.search.toLowerCase();
    var cat = state.historyFilters.category;
    var status = state.historyFilters.status;

    var spendingTotal = state.transactions.reduce(function (acc, t) {
      return t.category === 'Top-Up Saldo' ? acc : acc + (Number(t.total) || 0);
    }, 0);

    $('riwayat-kpi-count').textContent = String(state.transactions.length);
    $('riwayat-kpi-total').textContent = formatRupiah(spendingTotal);

    var filtered = state.transactions.filter(function (t) {
      var matchCat = cat === 'ALL' || t.category === cat;
      var matchStatus = status === 'ALL' || t.status === status;
      var haystack = (t.id + ' ' + t.title + ' ' + t.customerName + ' ' + t.customerRef + ' ' + t.method).toLowerCase();
      var matchSearch = !search || haystack.indexOf(search) !== -1;
      return matchCat && matchStatus && matchSearch;
    });

    var tbody = $('riwayat-table-body');
    var emptyEl = $('riwayat-empty-state');

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.classList.remove('hidden');
    } else {
      emptyEl.classList.add('hidden');
      tbody.innerHTML = filtered.map(function (trx) {
        return (
          '<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">' +
          '<td class="py-3.5 pr-4">' +
          '<p class="font-mono text-xs font-bold text-slate-900 dark:text-white">' + escapeHtml(trx.id) + '</p>' +
          '<p class="text-[11px] text-slate-500 dark:text-slate-400">' + escapeHtml(formatDateTime(trx.timestamp)) + '</p>' +
          '</td>' +
          '<td class="py-3.5 px-3">' +
          '<span class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-teal-50 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300 whitespace-nowrap">' +
          escapeHtml(trx.category) +
          '</span></td>' +
          '<td class="py-3.5 px-3">' +
          '<p class="font-semibold text-slate-900 dark:text-white">' + escapeHtml(trx.title) + '</p>' +
          '<p class="text-xs text-slate-500 dark:text-slate-400">' + escapeHtml(trx.customerName) + '</p>' +
          '</td>' +
          '<td class="py-3.5 px-3 text-xs font-medium text-slate-600 dark:text-slate-300">' + escapeHtml(trx.method) + '</td>' +
          '<td class="py-3.5 px-3 text-right font-extrabold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">' + formatRupiah(trx.total) + '</td>' +
          '<td class="py-3.5 px-3">' +
          '<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 whitespace-nowrap">' +
          escapeHtml(trx.status) +
          '</span></td>' +
          '<td class="py-3.5 pl-3 text-right">' +
          '<button type="button" data-open-receipt="' + escapeHtml(trx.id) + '" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-teal-500 text-xs font-bold text-teal-700 dark:text-teal-300">' +
          'Struk</button></td>' +
          '</tr>'
        );
      }).join('');
    }

    renderExpenseChart();
  }

  /* ========================================================================
     EVENT WIRING & INISIALISASI
     ======================================================================== */

  function bindEvents() {
    // Navigasi via sidebar, header logo, atau quick-service
    document.addEventListener('click', function (e) {
      var target = e.target;

      var navBtn = target.closest('[data-nav]');
      if (navBtn) {
        navigateTo(navBtn.getAttribute('data-nav'));
        return;
      }

      var quickBtn = target.closest('[data-quick-service]');
      if (quickBtn) {
        var val = quickBtn.getAttribute('data-quick-service');
        var parts = val.split(':');
        navigateTo(parts[0]);
        if (parts[0] === 'tagihan' && parts[1]) {
          setBillCategory(parts[1]);
        }
        return;
      }

      var demoBtn = target.closest('[data-demo-jump]');
      if (demoBtn) {
        var jumpParts = demoBtn.getAttribute('data-demo-jump').split(':');
        if (jumpParts[0] === 'spp') {
          navigateTo('spp');
          setSppMode(jumpParts[1]);
          if (jumpParts[1] === 'nim') {
            $('input-spp-nim').value = jumpParts[2];
            checkStudentByNim(jumpParts[2]);
          } else {
            $('input-spp-kode').value = jumpParts[2];
            checkTuitionByCode(jumpParts[2]);
          }
        } else if (jumpParts[0] === 'tagihan') {
          navigateTo('tagihan');
          setBillCategory(jumpParts[1]);
          $('input-bill-id').value = jumpParts[2];
          checkBillById(jumpParts[2]);
        } else if (jumpParts[0] === 'pulsa') {
          navigateTo('pulsa');
          handlePhoneInput(jumpParts[1]);
        }
        return;
      }

      // Open receipt from transaction id
      var receiptBtn = target.closest('[data-open-receipt]');
      if (receiptBtn) {
        var trxId = receiptBtn.getAttribute('data-open-receipt');
        var found = state.transactions.filter(function (t) { return t.id === trxId; })[0];
        if (found) openReceiptModal(found);
        return;
      }

      // Bill Category Tabs
      var billCatBtn = target.closest('[data-bill-cat]');
      if (billCatBtn) {
        setBillCategory(billCatBtn.getAttribute('data-bill-cat'));
        return;
      }

      // Sample Fill Chips
      var fillBill = target.closest('[data-fill-bill]');
      if (fillBill) {
        var bid = fillBill.getAttribute('data-fill-bill');
        $('input-bill-id').value = bid;
        checkBillById(bid);
        return;
      }

      var fillNim = target.closest('[data-fill-nim]');
      if (fillNim) {
        var nim = fillNim.getAttribute('data-fill-nim');
        $('input-spp-nim').value = nim;
        checkStudentByNim(nim);
        return;
      }

      var fillKode = target.closest('[data-fill-kode]');
      if (fillKode) {
        var kode = fillKode.getAttribute('data-fill-kode');
        $('input-spp-kode').value = kode;
        checkTuitionByCode(kode);
        return;
      }

      var fillPhone = target.closest('[data-fill-phone]');
      if (fillPhone) {
        handlePhoneInput(fillPhone.getAttribute('data-fill-phone'));
        return;
      }

      // SPP Tabs & Select All
      var sppTab = target.closest('[data-spp-tab]');
      if (sppTab) {
        setSppMode(sppTab.getAttribute('data-spp-tab'));
        return;
      }

      if (target.id === 'btn-spp-select-all') {
        if (!state.activeStudent) return;
        state.selectedInstallmentIds = state.activeStudent.installments
          .filter(function (inst) { return !isInstallmentPaid(inst); })
          .map(function (inst) { return inst.id; });
        renderSppResult();
        renderCheckoutPanel('spp');
        return;
      }

      // Pulsa Mode Tabs, Nominals, Data Packages, Provider Info
      var pulsaTab = target.closest('[data-pulsa-tab]');
      if (pulsaTab) {
        setPulsaMode(pulsaTab.getAttribute('data-pulsa-tab'));
        return;
      }

      var provCard = target.closest('[data-provider-id]');
      if (provCard) {
        var pid = provCard.getAttribute('data-provider-id');
        var provObj = DATA.providers.filter(function (p) { return p.id === pid; })[0];
        if (provObj) {
          showToast(provObj.name + ' mendukung prefix: ' + provObj.prefixes.join(', '), 'info');
        }
        return;
      }

      var pulsaNominalBtn = target.closest('[data-pulsa-amount]');
      if (pulsaNominalBtn) {
        var amt = Number(pulsaNominalBtn.getAttribute('data-pulsa-amount'));
        var foundNom = DATA.pulsaNominals.filter(function (n) { return n.amount === amt; })[0];
        if (foundNom) {
          state.selectedPulsa = {
            amount: foundNom.amount,
            price: foundNom.price,
            label: foundNom.label,
            adminFee: 0,
            isCustom: false
          };
          $('custom-pulsa-error').classList.add('hidden');
          renderPulsaOptions();
          renderCheckoutPanel('pulsa');
        }
        return;
      }

      var pkgBtn = target.closest('[data-data-pkg]');
      if (pkgBtn) {
        var pkgId = pkgBtn.getAttribute('data-data-pkg');
        var foundPkg = DATA.dataPackages.filter(function (p) { return p.id === pkgId; })[0];
        if (foundPkg) {
          state.selectedDataPkg = foundPkg;
          renderDataPackages();
          renderCheckoutPanel('pulsa');
        }
        return;
      }

      // Checkout Method & VA Bank Selector
      var methodBtn = target.closest('[data-select-method]');
      if (methodBtn) {
        var sc = methodBtn.getAttribute('data-scope');
        state.checkoutMethods[sc] = methodBtn.getAttribute('data-select-method');
        renderCheckoutPanel(sc);
        return;
      }

      var vaBtn = target.closest('[data-select-va-bank]');
      if (vaBtn) {
        var scBank = vaBtn.getAttribute('data-scope');
        state.selectedVaBank[scBank] = vaBtn.getAttribute('data-select-va-bank');
        renderCheckoutPanel(scBank);
        return;
      }

      var payBtn = target.closest('[data-pay-now]');
      if (payBtn) {
        initiateCheckout(payBtn.getAttribute('data-pay-now'));
        return;
      }

      // Copy Code in Payment Modal
      var copyBtn = target.closest('[data-copy-text]');
      if (copyBtn) {
        var textToCopy = copyBtn.getAttribute('data-copy-text');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).then(function () {
            showToast('Kode "' + textToCopy + '" berhasil disalin!', 'success');
          }).catch(function () {
            showToast('Silakan salin kode secara manual: ' + textToCopy, 'info');
          });
        } else {
          showToast('Kode: ' + textToCopy, 'info');
        }
        return;
      }

      // Top-Up Trigger & Presets
      if (target.closest('.btn-trigger-topup')) {
        $('topup-error-msg').classList.add('hidden');
        openModal('modal-topup');
        return;
      }

      var topupPreset = target.closest('[data-topup-preset]');
      if (topupPreset) {
        $('input-topup-amount').value = topupPreset.getAttribute('data-topup-preset');
        return;
      }

      // Preset Profile Switcher
      var presetProf = target.closest('[data-preset-profile]');
      if (presetProf) {
        var st = DATA.students[presetProf.getAttribute('data-preset-profile')];
        if (st) {
          $('input-profile-name').value = st.nama;
          $('input-profile-nim').value = st.nim;
          $('input-profile-email').value = st.nama.toLowerCase().replace(/\s+/g, '.') + '@kampus.ac.id';
        }
      }
    });

    // Checkbox change delegation untuk cicilan SPP
    document.addEventListener('change', function (e) {
      if (e.target && e.target.classList.contains('spp-inst-checkbox')) {
        var id = e.target.getAttribute('data-inst-id');
        if (e.target.checked) {
          if (state.selectedInstallmentIds.indexOf(id) === -1) {
            state.selectedInstallmentIds.push(id);
          }
        } else {
          state.selectedInstallmentIds = state.selectedInstallmentIds.filter(function (x) { return x !== id; });
        }
        renderCheckoutPanel('spp');
      }
    });

    // Sidebar Mobile Controls
    $('btn-open-sidebar').addEventListener('click', function () { toggleMobileSidebar(true); });
    $('btn-close-sidebar').addEventListener('click', function () { toggleMobileSidebar(false); });
    $('sidebar-backdrop').addEventListener('click', function () { toggleMobileSidebar(false); });

    // Theme Toggle
    $('btn-theme-toggle').addEventListener('click', function () {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    // Promo Carousel Controls
    $('btn-promo-prev').addEventListener('click', function () {
      state.promoIndex = (state.promoIndex - 1 + DATA.promos.length) % DATA.promos.length;
      renderPromoCarousel();
    });
    $('btn-promo-next').addEventListener('click', function () {
      state.promoIndex = (state.promoIndex + 1) % DATA.promos.length;
      renderPromoCarousel();
    });
    $('btn-promo-cta').addEventListener('click', function () {
      navigateTo(this.getAttribute('data-target-view') || 'spp');
    });

    // Form Cek Tagihan
    $('form-check-bill').addEventListener('submit', function (e) {
      e.preventDefault();
      checkBillById($('input-bill-id').value);
    });

    // Form Cek NIM & Kode Tagihan SPP
    $('form-check-nim').addEventListener('submit', function (e) {
      e.preventDefault();
      checkStudentByNim($('input-spp-nim').value);
    });

    $('form-check-kode').addEventListener('submit', function (e) {
      e.preventDefault();
      checkTuitionByCode($('input-spp-kode').value);
    });

    // Input Nomor HP & Custom Pulsa
    $('input-phone-number').addEventListener('input', function () {
      handlePhoneInput(this.value);
    });

    $('btn-apply-custom-pulsa').addEventListener('click', function () {
      var raw = Number($('input-custom-pulsa').value);
      var errEl = $('custom-pulsa-error');
      errEl.classList.add('hidden');

      if (!raw || isNaN(raw) || raw < 5000 || raw > 1000000 || raw % 1000 !== 0) {
        errEl.textContent = 'Nominal custom harus antara Rp5.000 – Rp1.000.000 (kelipatan Rp1.000).';
        errEl.classList.remove('hidden');
        showToast(errEl.textContent, 'error');
        return;
      }

      state.selectedPulsa = {
        amount: raw,
        price: raw,
        label: 'Pulsa Custom ' + formatRupiah(raw),
        adminFee: 1500,
        isCustom: true
      };
      renderPulsaOptions();
      renderCheckoutPanel('pulsa');
      showToast('Nominal custom ' + formatRupiah(raw) + ' dipilih.', 'success');
    });

    // Riwayat Filters & Clear History
    $('filter-history-search').addEventListener('input', function () {
      state.historyFilters.search = this.value;
      renderRiwayatView();
    });
    $('filter-history-category').addEventListener('change', function () {
      state.historyFilters.category = this.value;
      renderRiwayatView();
    });
    $('filter-history-status').addEventListener('change', function () {
      state.historyFilters.status = this.value;
      renderRiwayatView();
    });

    $('btn-clear-history').addEventListener('click', function () {
      if (state.transactions.length === 0) {
        showToast('Riwayat transaksi sudah kosong.', 'info');
        return;
      }
      openConfirmDialog(
        'Hapus Semua Riwayat Transaksi?',
        'Seluruh catatan transaksi di Riwayat Transaksi akan dihapus permanen dari localStorage browser ini.',
        function () {
          state.transactions = [];
          storageSet(STORAGE_KEYS.TRANSACTIONS, []);
          syncGlobalWidgets();
          renderRiwayatView();
          renderDashboard();
          showToast('Riwayat transaksi berhasil dibersihkan.', 'success');
        }
      );
    });

    // Reset Data Demo (mengembalikan status tagihan Lunas/Belum Lunas ke awal)
    $('btn-reset-demo').addEventListener('click', function () {
      openConfirmDialog(
        'Reset Data Simulasi?',
        'Status pelunasan tagihan, cicilan SPP, kode tagihan UTS, dan saldo akan dikembalikan ke data demo awal.',
        function () {
          state.saldo = 2500000;
          state.paidBills = {};
          state.paidInstallments = {};
          state.paidTuitionCodes = {};
          state.transactions = DATA.initialTransactions.slice();
          state.activeBill = null;
          state.activeStudent = null;
          state.activeTuitionCode = null;
          state.selectedInstallmentIds = [];
          saveTransactionsAndPaidStates();
          syncGlobalWidgets();
          setBillCategory(state.billCategory);
          renderSppResult();
          renderCheckoutPanel('spp');
          if (state.currentView === 'dashboard') renderDashboard();
          if (state.currentView === 'riwayat') renderRiwayatView();
          showToast('Data simulasi berhasil direset ke kondisi awal.', 'success');
        }
      );
    });

    // Modal Top-Up Saldo
    $('btn-close-topup').addEventListener('click', function () { closeModal('modal-topup'); });
    $('btn-cancel-topup').addEventListener('click', function () { closeModal('modal-topup'); });
    $('form-topup').addEventListener('submit', function (e) {
      e.preventDefault();
      var amt = Number($('input-topup-amount').value);
      var errEl = $('topup-error-msg');
      errEl.classList.add('hidden');
      if (!amt || isNaN(amt) || amt < 10000 || amt > 20000000) {
        errEl.textContent = 'Nominal Top-Up harus antara Rp10.000 hingga Rp20.000.000.';
        errEl.classList.remove('hidden');
        return;
      }

      closeModal('modal-topup');
      showLoading('Menambahkan Saldo Simulasi...', 900, function () {
        state.saldo += amt;
        var trx = {
          id: generateId('TOP'),
          timestamp: new Date().toISOString(),
          category: 'Top-Up Saldo',
          subCategory: 'Top-Up',
          title: 'Top-Up Saldo Simulasi BayarKita',
          customerRef: state.profile.nim || 'WALLET',
          customerName: state.profile.name,
          method: 'Simulasi Instan',
          paymentCode: 'TOPUP-' + Math.floor(10000 + Math.random() * 90000),
          subtotal: amt,
          adminFee: 0,
          total: amt,
          status: 'Top-Up Berhasil'
        };
        state.transactions.unshift(trx);
        saveTransactionsAndPaidStates();
        syncGlobalWidgets();
        if (state.currentView === 'dashboard') renderDashboard();
        if (state.currentView === 'riwayat') renderRiwayatView();
        renderCheckoutPanel(state.currentView === 'tagihan' || state.currentView === 'spp' || state.currentView === 'pulsa' ? state.currentView : 'tagihan');
        showToast('Saldo bertambah ' + formatRupiah(amt) + '!', 'success');
      });
    });

    // Modal Profil
    $('btn-open-profile').addEventListener('click', function () {
      $('input-profile-name').value = state.profile.name || '';
      $('input-profile-nim').value = state.profile.nim || '';
      $('input-profile-email').value = state.profile.email || '';
      openModal('modal-profile');
    });
    $('btn-close-profile').addEventListener('click', function () { closeModal('modal-profile'); });
    $('btn-cancel-profile').addEventListener('click', function () { closeModal('modal-profile'); });
    $('form-profile').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('input-profile-name').value.trim();
      if (!name) {
        showToast('Nama lengkap tidak boleh kosong.', 'error');
        return;
      }
      state.profile = {
        name: name,
        nim: $('input-profile-nim').value.trim(),
        email: $('input-profile-email').value.trim()
      };
      storageSet(STORAGE_KEYS.PROFILE, state.profile);
      syncGlobalWidgets();
      closeModal('modal-profile');
      showToast('Profil simulasi diperbarui.', 'success');
    });

    // Modal Payment Close
    $('btn-close-payment-modal').addEventListener('click', function () {
      closeModal('modal-payment');
    });

    // Modal Receipt Controls
    $('btn-close-receipt-modal').addEventListener('click', function () { closeModal('modal-receipt'); });
    $('btn-done-receipt').addEventListener('click', function () { closeModal('modal-receipt'); });
    $('btn-print-receipt').addEventListener('click', function () { window.print(); });
    $('btn-download-pdf').addEventListener('click', downloadReceiptPdfOrFallback);

    // Modal Confirm Controls
    $('btn-confirm-cancel').addEventListener('click', function () {
      confirmCallback = null;
      closeModal('modal-confirm');
    });
    $('btn-confirm-ok').addEventListener('click', function () {
      var cb = confirmCallback;
      confirmCallback = null;
      closeModal('modal-confirm');
      if (typeof cb === 'function') cb();
    });

    // Keyboard Escape closes open modals & mobile sidebar
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeModal('modal-payment');
        closeModal('modal-receipt');
        closeModal('modal-topup');
        closeModal('modal-profile');
        closeModal('modal-confirm');
        toggleMobileSidebar(false);
      }
    });
  }

  function init() {
    if (!DATA) {
      return;
    }

    loadPersistedState();
    applyTheme(state.theme);
    syncGlobalWidgets();

    setBillCategory('PLN');
    setSppMode('nim');
    renderProviderGrid();
    renderPulsaOptions();
    renderDataPackages();
    setPulsaMode('pulsa');

    bindEvents();
    navigateTo('dashboard');
    checkFontAwesomeFallback();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
