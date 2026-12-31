/* =========================================================
   APP — helper UI bersama untuk semua halaman publik
   Navbar, drawer, toast, modal, reveal, counter, parallax,
   kartu aspirasi, detail aspirasi, dukungan & komentar.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Konstanta domain ---------- */
  const STATUSES = ['Diterima', 'Dalam Kajian', 'Ditindaklanjuti', 'Selesai'];
  const STATUS_META = {
    'Diterima':        { cls: 'status-diterima', icon: 'inbox',  short: 'Diterima' },
    'Dalam Kajian':    { cls: 'status-kajian',   icon: 'search', short: 'Kajian' },
    'Ditindaklanjuti': { cls: 'status-tindak',   icon: 'zap',    short: 'Tindak Lanjut' },
    'Selesai':         { cls: 'status-selesai',  icon: 'check',  short: 'Selesai' },
    'Menunggu':        { cls: 'status-menunggu', icon: 'clock',  short: 'Menunggu Moderasi' },
    'Ditolak':         { cls: 'status-ditolak',  icon: 'x',      short: 'Tidak Diterbitkan' }
  };
  const STATUS_COLOR = { 'Diterima': '#FFFFFF', 'Dalam Kajian': '#FFE98A', 'Ditindaklanjuti': '#A8DDE8', 'Selesai': '#B7DF9B' };
  const WILAYAH = ['Kota Ternate', 'Kota Tidore Kepulauan', 'Halmahera Barat', 'Halmahera Tengah', 'Halmahera Utara', 'Halmahera Selatan', 'Halmahera Timur', 'Kepulauan Sula', 'Pulau Morotai', 'Pulau Taliabu', 'Luar Maluku Utara'];
  const WARNA = { kuning: '#FFD928', krem: '#FFE98A', putih: '#FFFFFF', biru: '#A8DDE8', 'biru-muda': '#D7F0F5', koral: '#FF9C83', 'koral-muda': '#FFD3C7', hijau: '#B7DF9B', 'hijau-muda': '#DDF0CF' };
  const DEFAULT_CATS = [
    { nama: 'Pendidikan', warna: 'putih' }, { nama: 'Lapangan Kerja', warna: 'kuning' },
    { nama: 'Ekonomi Kreatif', warna: 'koral' }, { nama: 'Teknologi', warna: 'biru' },
    { nama: 'Lingkungan', warna: 'hijau' }, { nama: 'Kesehatan', warna: 'koral-muda' },
    { nama: 'Kepemudaan', warna: 'krem' }, { nama: 'Infrastruktur', warna: 'biru-muda' }
  ];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Util ---------- */
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function icon(name, cls) { return '<svg class="ico ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>'; }
  function fmt(n) { return Number(n || 0).toLocaleString('id-ID'); }
  function toDate(v) { const d = v instanceof Date ? v : new Date(v); return isNaN(d) ? null : d; }
  function fmtDate(v, withTime) {
    const d = toDate(v); if (!d) return '-';
    const o = { day: 'numeric', month: 'short', year: 'numeric' };
    if (withTime) { o.hour = '2-digit'; o.minute = '2-digit'; }
    return d.toLocaleDateString('id-ID', o);
  }
  function timeAgo(v) {
    const d = toDate(v); if (!d) return '';
    const s = Math.max(0, Math.round((Date.now() - d.getTime()) / 1000));
    if (s < 10) return 'baru saja';
    if (s < 60) return s + ' detik lalu';
    const m = Math.round(s / 60); if (m < 60) return m + ' menit lalu';
    const h = Math.round(m / 60); if (h < 24) return h + ' jam lalu';
    const dd = Math.round(h / 24); if (dd === 1) return 'kemarin';
    if (dd < 7) return dd + ' hari lalu';
    return fmtDate(d);
  }
  function debounce(fn, ms) { let t; return function () { const a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); }; }
  function qs(name) { return new URLSearchParams(location.search).get(name); }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }

  /* ---------- Kategori & status ---------- */
  let categories = DEFAULT_CATS.slice();
  function setCategories(list) { if (Array.isArray(list) && list.length) categories = list; }
  function catColor(nama) {
    const c = categories.find(function (x) { return x.nama === nama; });
    return WARNA[(c && c.warna) || 'putih'] || '#FFFFFF';
  }
  function statusBadge(status) {
    const m = STATUS_META[status] || STATUS_META['Diterima'];
    return '<span class="status ' + m.cls + '">' + icon(m.icon) + esc(status) + '</span>';
  }
  function hashtag(k) { return '#' + String(k || '').replace(/\s+/g, ''); }

  /* ---------- Toast ---------- */
  function toast(msg, type) {
    let wrap = $('.toasts');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toasts'; wrap.setAttribute('role', 'status'); wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
    const el = document.createElement('div');
    el.className = 'toast is-' + (type || 'info');
    const ic = type === 'success' ? 'check' : type === 'error' ? 'alert' : 'info';
    el.innerHTML = icon(ic) + '<span>' + esc(msg) + '</span>';
    wrap.appendChild(el);
    setTimeout(function () { el.classList.add('is-leaving'); setTimeout(function () { el.remove(); }, 320); }, type === 'error' ? 5200 : 3600);
  }

  /* ---------- Body lock & focus trap ---------- */
  let lockCount = 0;
  function lock(on) { lockCount = Math.max(0, lockCount + (on ? 1 : -1)); document.body.classList.toggle('is-locked', lockCount > 0); }
  function trapFocus(container, e) {
    if (e.key !== 'Tab') return;
    const f = $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])', container).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- Modal ---------- */
  const Modal = {
    stack: [],
    create(id, opts) {
      opts = opts || {};
      let m = document.getElementById(id);
      if (m) return m;
      m = document.createElement('div');
      m.className = 'modal'; m.id = id;
      m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', id + '-title');
      m.innerHTML = '<div class="modal-backdrop" data-close></div>' +
        '<div class="modal-dialog ' + (opts.size || '') + '">' +
        '<div class="modal-head"><h2 id="' + id + '-title">' + esc(opts.title || '') + '</h2>' +
        '<button class="btn btn-sm btn-icon" type="button" data-close aria-label="Tutup">' + icon('x') + '</button></div>' +
        '<div class="modal-body"></div>' + (opts.foot ? '<div class="modal-foot"></div>' : '') + '</div>';
      document.body.appendChild(m);
      m.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) Modal.close(m); });
      m.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); Modal.close(m); } else trapFocus(m, e); });
      return m;
    },
    open(m, onClose) {
      if (typeof m === 'string') m = document.getElementById(m);
      if (!m || m.classList.contains('is-open')) return m;
      m._prevFocus = document.activeElement;
      m._onClose = onClose || null;
      m.classList.add('is-open'); lock(true); Modal.stack.push(m);
      requestAnimationFrame(function () { const f = $('.modal-dialog [data-close]', m); f && f.focus({ preventScroll: true }); });
      return m;
    },
    close(m) {
      if (typeof m === 'string') m = document.getElementById(m);
      m = m || Modal.stack[Modal.stack.length - 1];
      if (!m || !m.classList.contains('is-open')) return;
      m.classList.remove('is-open'); lock(false);
      Modal.stack = Modal.stack.filter(function (x) { return x !== m; });
      if (m._prevFocus && m._prevFocus.focus) m._prevFocus.focus({ preventScroll: true });
      if (m._onClose) m._onClose();
    }
  };

  /* ---------- Navbar & drawer ---------- */
  function initNav() {
    const nav = $('.nav');
    if (nav) {
      const onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
    const toggle = $('.nav-toggle'), drawer = $('#drawer'), back = $('.drawer-backdrop');
    if (!toggle || !drawer) return;
    function setOpen(open) {
      drawer.classList.toggle('is-open', open);
      back && back.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      if (open) drawer.removeAttribute('inert'); else drawer.setAttribute('inert', '');
      lock(open);
      if (open) setTimeout(function () { const l = $('.nav-link', drawer); l && l.focus(); }, 120);
      else toggle.focus({ preventScroll: true });
    }
    drawer.setAttribute('inert', '');
    toggle.addEventListener('click', function () { setOpen(!drawer.classList.contains('is-open')); });
    back && back.addEventListener('click', function () { setOpen(false); });
    $$('[data-drawer-close]', drawer).forEach(function (b) { b.addEventListener('click', function () { setOpen(false); }); });
    drawer.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); else trapFocus(drawer, e); });
    window.addEventListener('resize', debounce(function () { if (window.innerWidth > 1024 && drawer.classList.contains('is-open')) setOpen(false); }, 150));
  }

  /* ---------- Scroll reveal + stagger ---------- */
  let io = null;
  function observe(root) {
    const els = $$('.reveal:not(.is-visible), .reveal-scale:not(.is-visible)', root || document);
    if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-visible'); }); return; }
    if (!io) io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }
  function stagger(container, selector) {
    $$(selector || ':scope > *', container).forEach(function (el, i) { el.style.setProperty('--i', Math.min(i, 8)); el.classList.add('reveal'); });
    observe(container);
  }

  /* ---------- Animated counter ---------- */
  function countUp(el, to, dur) {
    to = Number(to) || 0; dur = dur || 1400;
    if (reduceMotion) { el.textContent = fmt(to); return; }
    const from = Number(String(el.dataset.current || 0)) || 0;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(tick); else el.dataset.current = to;
    }
    requestAnimationFrame(tick);
  }
  function countWhenVisible(el, to) {
    if (!('IntersectionObserver' in window)) return countUp(el, to);
    const o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { countUp(el, to); o.disconnect(); } }, { threshold: 0.4 });
    o.observe(el);
  }

  /* ---------- Parallax ringan ---------- */
  function initParallax() {
    const els = $$('[data-parallax]');
    if (!els.length || reduceMotion) return;
    let ticking = false;
    function update() {
      const y = window.scrollY;
      if (window.innerWidth >= 760) els.forEach(function (el) { el.style.transform = 'translate3d(0,' + (y * Number(el.dataset.parallax)).toFixed(1) + 'px,0)'; });
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  }

  /* ---------- Banner mode demo ---------- */
  function demoBanner() {
    if (!window.API || !API.isDemo || $('.demo-banner')) return;
    const b = document.createElement('div');
    b.className = 'demo-banner'; b.setAttribute('role', 'note');
    b.innerHTML = 'MODE DEMO — data contoh tersimpan di browser ini saja. Isi <code>GAS_URL</code> di <code>js/config.js</code> untuk menghubungkan ke database.';
    document.body.insertBefore(b, document.body.firstChild.nextSibling);
    const setH = function () { document.documentElement.style.setProperty('--demo-h', b.offsetHeight + 'px'); };
    setH(); window.addEventListener('resize', setH);
  }

  /* ---------- Data boot (dipakai bersama) ---------- */
  let bootPromise = null;
  function boot(force) {
    if (bootPromise && !force) return bootPromise;
    bootPromise = API.call('public.boot').then(function (r) {
      setCategories(r.data.categories);
      if (window.App) window.App.settings = r.data.settings || {};
      return r.data;
    });
    bootPromise.catch(function () { bootPromise = null; });
    return bootPromise;
  }

  /* ---------- Dukungan (vote) ---------- */
  function votedSet() { return new Set(store('ampg_votes') || []); }
  function isVoted(id) { return votedSet().has(id); }
  async function toggleVote(btn) {
    const id = btn.dataset.vote;
    if (!id || btn.dataset.busy) return;
    btn.dataset.busy = '1';
    const wasOn = btn.getAttribute('aria-pressed') === 'true';
    const countEl = $('.n', btn);
    const before = Number(String(countEl.textContent).replace(/\D/g, '')) || 0;
    // Optimistic UI
    setVoteUI(id, !wasOn, before + (wasOn ? -1 : 1));
    try {
      const r = await API.call('aspirasi.dukung', { id: id });
      setVoteUI(id, r.data.didukung, r.data.dukungan);
      const s = votedSet(); r.data.didukung ? s.add(id) : s.delete(id); store('ampg_votes', Array.from(s));
      if (r.data.didukung) toast('Terima kasih! Dukunganmu tercatat.', 'success');
    } catch (err) {
      setVoteUI(id, wasOn, before);
      toast(err.message, 'error');
    } finally { delete btn.dataset.busy; }
  }
  function setVoteUI(id, on, n) {
    $$('[data-vote="' + CSS.escape(id) + '"]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(!!on));
      b.setAttribute('aria-label', (on ? 'Batalkan dukungan' : 'Dukung aspirasi ini') + ' (' + fmt(n) + ' dukungan)');
      const c = $('.n', b); if (c) c.textContent = fmt(Math.max(0, n));
      if (on) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    });
  }
  function voteButton(a, big) {
    const on = isVoted(a.id);
    return '<button type="button" class="vote' + (big ? ' btn-lg' : '') + '" data-vote="' + esc(a.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Batalkan dukungan' : 'Dukung aspirasi ini') + ' (' + fmt(a.dukungan) + ' dukungan)">' +
      icon('thumbs-up') + '<span class="n">' + fmt(a.dukungan) + '</span></button>';
  }

  /* ---------- Kartu aspirasi ---------- */
  /* Stiker (gambar buatan sendiri di assets/img/stiker) */
  const STK_BASE = (document.querySelector('script[src*="js/app.js"]') || {}).src ? document.querySelector('script[src*="js/app.js"]').src.replace(/js\/app\.js.*$/, 'assets/img/stiker/') : 'assets/img/stiker/';
  function stk(name, cls, alt) { return '<img class="stk ' + (cls || '') + '" src="' + STK_BASE + name + '.webp" alt="' + esc(alt || '') + '"' + (alt ? '' : ' aria-hidden="true"') + ' loading="lazy" decoding="async">'; }
  const DECOS = ['pin', 'selotip', '', 'selotip', 'pin', '', 'selotip', 'pin'];
  function who(a) {
    const umur = !a.anonim && a.usia ? a.usia + ', ' : '';
    return esc(a.nama || 'Anonim') + ' <small>(' + esc(umur) + esc(a.kota || '-') + ')</small>';
  }
  function card(a, i, opts) {
    opts = opts || {};
    const deco = a.sorot || Number(a.dukungan) >= 400 ? 'medali' : a.kategori === 'Lingkungan' ? 'daun' : DECOS[(i || 0) % DECOS.length];
    const decoHtml = deco ? stk(deco, 'a-deco a-deco-' + deco) : '';
    return '<article class="a-card' + (opts.isNew ? ' is-new' : '') + '" style="--card-bg:' + catColor(a.kategori) + '" data-open="' + esc(a.id) + '" tabindex="0" role="button" aria-label="Lihat detail aspirasi dari ' + esc(a.nama || 'Anonim') + '">' +
      decoHtml +
      '<div class="who">' + who(a) + '</div>' +
      '<div class="cat">' + esc(hashtag(a.kategori)) + '</div>' +
      '<p class="text clamp">' + esc(a.isi) + '</p>' +
      '<div class="meta">' + statusBadge(a.status) + '</div>' +
      '<div class="foot"><div class="meta">' + voteButton(a) +
      '<span class="comment-count">' + icon('message') + '<span>' + fmt(a.komentar) + '<span class="sr-only"> komentar</span></span></span></div>' +
      '<time class="date" datetime="' + esc(a.tanggal) + '">' + esc(timeAgo(a.tanggal)) + '</time></div>' +
      '</article>';
  }
  function skeletons(n) {
    let h = '';
    for (let i = 0; i < (n || 6); i++) h += '<div class="skeleton" aria-hidden="true"><div class="sk w60"></div><div class="sk w40"></div><div class="sk"></div><div class="sk w80"></div><div class="sk h30"></div></div>';
    return h;
  }
  function stateBox(type, title, text, actionHtml) {
    const art = type === 'error' ? '<div class="state-ico">' + icon('alert') + '</div>' : stk(type === 'search' ? 'target' : 'chat', 'state-stk');
    return '<div class="state' + (type === 'error' ? ' is-error' : '') + '" role="' + (type === 'error' ? 'alert' : 'status') + '">' + art + '<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' + (actionHtml || '') + '</div>';
  }

  /* Delegasi klik kartu & vote — cukup sekali */
  function bindCardEvents(root) {
    root = root || document;
    if (root._cardsBound) return; root._cardsBound = true;
    root.addEventListener('click', function (e) {
      const v = e.target.closest('[data-vote]');
      if (v) { e.stopPropagation(); toggleVote(v); return; }
      const c = e.target.closest('[data-open]');
      if (c) openDetail(c.dataset.open);
    });
    root.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-open]')) { e.preventDefault(); openDetail(e.target.dataset.open); }
    });
  }

  /* ---------- Detail aspirasi (modal) ---------- */
  function stepper(status) {
    const idx = STATUSES.indexOf(status);
    return '<ol class="steps" aria-label="Tahap tindak lanjut">' + STATUSES.map(function (s, i) {
      const m = STATUS_META[s];
      const cls = i < idx ? 'is-done' : i === idx ? 'is-done is-current' : '';
      return '<li class="step ' + cls + '"' + (i === idx ? ' aria-current="step"' : '') + '><span class="node">' + icon(i < idx ? 'check' : m.icon) + '</span><span>' + esc(s) + '</span></li>';
    }).join('') + '</ol>';
  }
  function historyList(riwayat) {
    if (!riwayat || !riwayat.length) return '<p class="muted">Belum ada catatan perkembangan.</p>';
    return '<ol class="history">' + riwayat.map(function (h) {
      return '<li><div class="h-top">' + statusBadge(h.status) + '<time datetime="' + esc(h.tanggal) + '">' + esc(fmtDate(h.tanggal, true)) + '</time></div>' +
        (h.catatan ? '<p>' + esc(h.catatan) + '</p>' : '') + (h.oleh ? '<p><small>— ' + esc(h.oleh) + '</small></p>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  function commentsHtml(list) {
    if (!list || !list.length) return '<p class="muted" data-empty>Belum ada komentar. Jadilah yang pertama!</p>';
    return list.map(function (c) {
      return '<div class="comment"><b>' + esc(c.nama || 'Anonim') + '</b><time datetime="' + esc(c.tanggal) + '">' + esc(timeAgo(c.tanggal)) + '</time><p>' + esc(c.isi) + '</p></div>';
    }).join('');
  }

  async function openDetail(id) {
    const m = Modal.create('modal-detail', { title: 'Detail Aspirasi' });
    const body = $('.modal-body', m);
    body.innerHTML = '<div class="skeleton"><div class="sk w60"></div><div class="sk"></div><div class="sk w80"></div><div class="sk w40"></div></div><div class="skeleton"><div class="sk w40"></div><div class="sk"></div></div>';
    Modal.open(m, function () { if (qs('id')) history.replaceState(null, '', location.pathname); });
    if (qs('id') !== id) history.replaceState(null, '', location.pathname + '?id=' + encodeURIComponent(id));
    try {
      const r = await API.call('aspirasi.detail', { id: id });
      const a = r.data.item;
      body.innerHTML =
        '<article class="detail-card" style="--card-bg:' + catColor(a.kategori) + '">' +
          '<div class="detail-meta"><span class="tag">' + esc(hashtag(a.kategori)) + '</span>' + statusBadge(a.status) + '</div>' +
          '<div class="who" style="font-weight:800;font-size:1.1rem">' + who(a) + '</div>' +
          '<p class="text">' + esc(a.isi) + '</p>' +
          '<div class="detail-meta muted" style="font-size:.85rem;font-weight:600">' + icon('calendar') + ' Dipublikasikan ' + esc(fmtDate(a.tanggal, true)) + '</div>' +
          '<div class="detail-actions">' + voteButton(a) +
            '<button type="button" class="btn btn-sm" data-share>' + icon('share') + ' Bagikan</button></div>' +
        '</article>' +
        '<section><h3 class="block-title">' + icon('flag') + ' Status Tindak Lanjut</h3>' + stepper(a.status) + '</section>' +
        '<section><h3 class="block-title">' + icon('history') + ' Riwayat Perkembangan</h3>' + historyList(r.data.riwayat) + '</section>' +
        '<section><h3 class="block-title">' + icon('message') + ' Komentar (' + fmt(a.komentar) + ')</h3>' +
          '<div class="comments" data-comments>' + commentsHtml(r.data.komentar) + '</div>' +
          '<form class="comment-form" novalidate data-comment-form>' +
            '<div class="hp-field" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
            '<div class="field"><label for="c-nama">Nama (opsional)</label><input class="input" id="c-nama" name="nama" maxlength="40" placeholder="Anonim" autocomplete="nickname"></div>' +
            '<div class="field"><label for="c-isi">Komentar</label><textarea class="textarea" id="c-isi" name="isi" maxlength="300" rows="3" required placeholder="Tulis tanggapan yang membangun…" style="min-height:90px"></textarea><span class="err">Komentar minimal 3 karakter.</span></div>' +
            '<button class="btn btn-primary" type="submit"><span class="spinner"></span>' + icon('send') + ' Kirim Komentar</button>' +
            '<p class="hint muted" style="font-size:.75rem">Komentar ditinjau tim moderator sebelum tampil.</p>' +
          '</form></section>';
      $('[data-share]', body).addEventListener('click', function () { share(a); });
      bindCommentForm($('[data-comment-form]', body), a.id);
      body.scrollTop = 0;
    } catch (err) {
      body.innerHTML = stateBox('error', 'Aspirasi tidak dapat dimuat', err.message, '<button class="btn btn-sm" type="button" data-retry>Coba lagi</button>');
      $('[data-retry]', body).addEventListener('click', function () { openDetail(id); });
    }
  }
  if (!document._detailVoteBound) {
    document._detailVoteBound = true;
    document.addEventListener('click', function (e) {
      const v = e.target.closest('#modal-detail [data-vote]');
      if (v) toggleVote(v);
    });
  }

  function bindCommentForm(form, id) {
    if (form) form.addEventListener('focusin', function () { API.prepForm('kom').catch(function () {}); }, { once: true });
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const isi = form.isi.value.trim();
      const f = form.isi.closest('.field');
      f.classList.toggle('has-error', isi.length < 3);
      if (isi.length < 3) { form.isi.focus(); return; }
      const btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading');
      try {
        const r = await API.formCall('kom', 'komentar.kirim', { id: id, nama: form.nama.value.trim(), isi: isi, website: form.website.value });
        toast(r.message || 'Komentar terkirim.', 'success');
        if (r.data && r.data.tampil) {
          const box = $('[data-comments]');
          const empty = $('[data-empty]', box); empty && empty.remove();
          box.insertAdjacentHTML('beforeend', commentsHtml([r.data.komentar]));
        }
        form.reset();
      } catch (err) { toast(err.message, 'error'); }
      finally { btn.classList.remove('is-loading'); }
    });
  }

  async function share(a) {
    const url = location.origin + location.pathname.replace(/[^/]*$/, '') + 'aspirasi.html?id=' + encodeURIComponent(a.id);
    const text = '“' + String(a.isi).slice(0, 120) + (a.isi.length > 120 ? '…' : '') + '” — dukung aspirasi ini di Papan Aspirasi Muda';
    if (navigator.share) { try { await navigator.share({ title: 'Papan Aspirasi Muda', text: text, url: url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); toast('Tautan aspirasi disalin.', 'success'); }
    catch (e) { prompt('Salin tautan ini:', url); }
  }

  /* ---------- Opsi select wilayah/kategori ---------- */
  function fillSelect(sel, items, placeholder) {
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = (placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '') + items.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('');
    if (cur) sel.value = cur;
  }

  /* ---------- Footer dinamis (kontak dari pengaturan) ---------- */
  function applySettings(s) {
    if (!s) return;
    $$('[data-setting]').forEach(function (el) {
      const v = s[el.dataset.setting];
      if (!v) return;
      if (el.tagName === 'A') {
        if (el.dataset.setting === 'KONTAK_WA') el.href = 'https://wa.me/' + String(v).replace(/\D/g, '');
        else if (el.dataset.setting === 'KONTAK_EMAIL') el.href = 'mailto:' + v;
        else el.href = v;
        el.hidden = false;
      } else el.textContent = v;
    });
    $$('[data-setting-text]').forEach(function (el) {
      const k = el.dataset.settingText, v = s[k]; if (!v) return;
      el.textContent = (k === 'KONTAK_WA' ? 'WhatsApp: +' + String(v).replace(/\D/g, '') : 'Email: ' + v); el.hidden = false;
    });
    $$('[data-misi]').forEach(function (el) {
      const items = String(s.MISI || '').split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean);
      el.innerHTML = items.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('');
    });
  }

  /* ---------- Domain organisasi ---------- */
  const PKAT = {
    'Kaderisasi & Pengembangan SDM': { icon: 'users', warna: '#FFD629' },
    'Pendidikan & Kepemudaan': { icon: 'cap', warna: '#A8DDE8' },
    'Ekonomi Kreatif & Kewirausahaan': { icon: 'rocket', warna: '#FF9C83' },
    'Sosial & Lingkungan': { icon: 'leaf', warna: '#B7DF9B' },
    'Inovasi & Teknologi': { icon: 'cpu', warna: '#FFE98A' },
    'Kolaborasi & Kemitraan': { icon: 'handshake', warna: '#D7F0F5' }
  };
  const PSTK = { 'Kaderisasi & Pengembangan SDM': 'orang', 'Pendidikan & Kepemudaan': 'toga', 'Ekonomi Kreatif & Kewirausahaan': 'roket', 'Sosial & Lingkungan': 'tumbuh', 'Inovasi & Teknologi': 'laptop', 'Kolaborasi & Kemitraan': 'salaman' };
  const KSTK = { 'Organisasi': 'megafon-kecil', 'Kaderisasi': 'orang', 'Pendidikan': 'toga', 'Sosial': 'tumbuh', 'Ekonomi': 'roket', 'Olahraga & Budaya': 'medali-kecil', 'Kemitraan': 'salaman' };
  const KKAT = { 'Organisasi': 'flag', 'Kaderisasi': 'users', 'Pendidikan': 'cap', 'Sosial': 'heart', 'Ekonomi': 'rocket', 'Olahraga & Budaya': 'star', 'Kemitraan': 'handshake' };
  const BULAN = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  function ymdParts(v) { const m = String(v || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? { y: m[1], m: Number(m[2]), d: Number(m[3]) } : null; }
  function fmtYmd(v) { const p = ymdParts(v); return p ? p.d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][p.m - 1] + ' ' + p.y : fmtDate(v); }
  function todayYmd() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function badge(kind, st) {
    const M = {
      program: { 'Direncanakan': ['status-rencana', 'clock'], 'Berlangsung': ['status-tindak', 'zap'], 'Selesai': ['status-selesai', 'check'] },
      kegiatan: { 'Mendatang': ['status-mendatang', 'calendar'], 'Terlaksana': ['status-selesai', 'check'], 'Dibatalkan': ['status-batal', 'x'] },
      anggota: { 'Menunggu': ['status-kajian', 'clock'], 'Aktif': ['status-selesai', 'check'], 'Ditolak': ['status-ditolak', 'x'], 'Nonaktif': ['status-menunggu', 'lock'] }
    };
    const m = (M[kind] || {})[st] || ['status-diterima', 'info'];
    return '<span class="status ' + m[0] + '">' + icon(m[1]) + esc(st || '-') + '</span>';
  }
  function imgUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^data:image\//.test(u)) return u;
    const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
    if (m) return 'https://lh3.googleusercontent.com/d/' + m[1] + '=w1600';
    return /^https:\/\//.test(u) || /^assets\//.test(u) ? u : '';
  }

  /* ---------- Teks agenda untuk WhatsApp ---------- */
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function siteBase(siteUrl) {
    if (siteUrl) return String(siteUrl).replace(/\/+$/, '') + '/';
    return location.href.split('#')[0].split('?')[0].replace(/admin\/(index\.html)?$/, '').replace(/[^/]*$/, '');
  }
  function agendaText(k, siteUrl) {
    const p = ymdParts(k.tanggal);
    const tgl = p ? HARI[new Date(Number(p.y), p.m - 1, p.d).getDay()] + ', ' + p.d + ' ' + BLN[p.m - 1] + ' ' + p.y : k.tanggal;
    const lokasi = [k.lokasi, k.kota].filter(Boolean).join(', ');
    const judul = k.status === 'Terlaksana' ? '✅ *KEGIATAN AMPG MALUKU UTARA*' : '📢 *AGENDA AMPG MALUKU UTARA*';
    return judul + '\n\n*' + k.judul + '*\n🗓️ ' + tgl + (k.waktu ? '\n⏰ ' + k.waktu : '') + (lokasi ? '\n📍 ' + lokasi : '') +
      (k.ringkas ? '\n\n' + k.ringkas : '') + '\n\nInfo lengkap: ' + siteBase(siteUrl) + 'kegiatan.html?id=' + encodeURIComponent(k.id) +
      (k.status === 'Terlaksana' ? '' : '\n\nMohon kehadiran seluruh anggota. Terima kasih 🙏');
  }
  function waUrl(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast('Teks disalin. Tempel di grup WhatsApp.', 'success'); }
    catch (e) { toast('Tidak dapat menyalin otomatis. Blok teksnya lalu salin manual.', 'error'); }
  }

  /* ---------- Lightbox galeri ---------- */
  function lightbox(urls, start) {
    const m = Modal.create('modal-lightbox', { title: 'Dokumentasi' });
    m.classList.add('lightbox');
    m._urls = urls; m._i = start || 0;
    const draw = function () {
      const u = m._urls, i = m._i;
      $('.modal-body', m).innerHTML = '<img class="lb-img" src="' + esc(u[i]) + '" alt="Dokumentasi ' + (i + 1) + ' dari ' + u.length + '">' +
        (u.length > 1 ? '<button class="btn btn-icon btn-sm lb-nav lb-prev" type="button" data-lb="-1" aria-label="Sebelumnya">' + icon('chevron-left') + '</button><button class="btn btn-icon btn-sm lb-nav lb-next" type="button" data-lb="1" aria-label="Berikutnya">' + icon('chevron-right') + '</button>' : '') +
        '<span class="lb-count">' + (i + 1) + ' / ' + u.length + '</span>';
    };
    const step = function (n) { m._i = (m._i + n + m._urls.length) % m._urls.length; draw(); };
    if (!m._lb) {
      m._lb = true;
      m.addEventListener('click', function (e) { const b = e.target.closest('[data-lb]'); if (b) step(Number(b.dataset.lb)); });
      m.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); });
    }
    draw(); Modal.open(m);
  }


  /* ---------- Init umum ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    demoBanner();
    observe();
    initParallax();
    const y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
    boot().then(function (d) { applySettings(d.settings); }).catch(function () {});
  });

  /* ---------- Dropdown bergaya (menggantikan daftar bawaan Windows/Android) ----------
     <select> asli tetap ada (tersembunyi) sehingga nilai, event change, dan formulir tetap bekerja. */
  let fsOpen = null;
  function fsClose(w, focusBtn) {
    if (!w) return;
    w.classList.remove('is-open'); w._btn.setAttribute('aria-expanded', 'false');
    w._list.removeAttribute('aria-activedescendant');
    if (fsOpen === w) fsOpen = null;
    if (focusBtn) w._btn.focus({ preventScroll: true });
  }
  function fancySelect(sel) {
    if (!sel || sel.dataset.fs || sel.multiple || sel.size > 1) return;
    sel.dataset.fs = '1';
    const uid = 'fs' + Math.random().toString(36).slice(2, 8);
    const w = document.createElement('div'); w.className = 'fs';
    sel.parentNode.insertBefore(w, sel); w.appendChild(sel);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = sel.className.replace(/\bselect\b/, '') + ' select fs-btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', uid);
    const lab = sel.getAttribute('aria-label') || (sel.id && document.querySelector('label[for="' + sel.id + '"]') ? document.querySelector('label[for="' + sel.id + '"]').textContent.trim() : '');
    if (lab) btn.setAttribute('aria-label', lab);
    const list = document.createElement('ul'); list.className = 'fs-list'; list.id = uid; list.setAttribute('role', 'listbox'); list.tabIndex = -1;
    if (lab) list.setAttribute('aria-label', lab);
    w.appendChild(btn); w.appendChild(list);
    w._btn = btn; w._list = list; w._sel = sel;
    sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true'); sel.classList.add('fs-native');
    let active = -1, typed = '', typedT = 0;
    function opts() { return Array.prototype.slice.call(sel.options); }
    function render() {
      list.innerHTML = opts().map(function (o, i) {
        return '<li role="option" id="' + uid + '-' + i + '" data-i="' + i + '" aria-selected="' + (o.selected ? 'true' : 'false') + '"' + (o.disabled ? ' aria-disabled="true"' : '') + (o.value === '' ? ' class="is-ph"' : '') + '>' + esc(o.textContent) + '</li>';
      }).join('');
      sync();
    }
    function sync() {
      const o = sel.options[sel.selectedIndex];
      btn.textContent = o ? o.textContent : '';
      btn.classList.toggle('is-ph', !o || o.value === '');
      btn.disabled = sel.disabled;
      $$('[role="option"]', list).forEach(function (li, i) { li.setAttribute('aria-selected', String(i === sel.selectedIndex)); });
    }
    function setActive(i, scroll) {
      const items = $$('[role="option"]', list); if (!items.length) return;
      i = Math.max(0, Math.min(items.length - 1, i)); active = i;
      items.forEach(function (li, j) { li.classList.toggle('is-active', j === i); });
      list.setAttribute('aria-activedescendant', items[i].id);
      if (scroll !== false) items[i].scrollIntoView({ block: 'nearest' });
    }
    function choose(i) {
      const o = sel.options[i]; if (!o || o.disabled) return;
      if (sel.selectedIndex !== i) { sel.selectedIndex = i; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
      sync(); fsClose(w, true);
    }
    function place() {
      const r = btn.getBoundingClientRect(), vh = window.innerHeight, below = vh - r.bottom - 12, above = r.top - 12;
      const up = below < 220 && above > below;
      const maxH = Math.max(140, Math.min(320, up ? above : below));
      list.style.minWidth = r.width + 'px';
      // daftar boleh lebih lebar dari tombol (nama panjang tidak terlipat); tombol di sisi kanan → daftar rata kanan dengan tombol
      const lw = list.offsetWidth || Math.max(r.width, 200), vw = document.documentElement.clientWidth;
      const left = r.left + lw > vw - 8 ? r.right - lw : r.left;
      list.style.left = Math.max(8, Math.min(left, vw - lw - 8)) + 'px';
      list.style.maxHeight = maxH + 'px';
      if (up) { list.style.top = ''; list.style.bottom = (vh - r.top + 6) + 'px'; } else { list.style.bottom = ''; list.style.top = (r.bottom + 6) + 'px'; }
      w.classList.toggle('fs-up', up);
    }
    function open() {
      if (btn.disabled) return;
      if (fsOpen && fsOpen !== w) fsClose(fsOpen);
      if (dpOpen) dpClose(dpOpen);
      render();
      w.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); fsOpen = w;
      place();
      setActive(Math.max(0, sel.selectedIndex)); list.focus({ preventScroll: true });
    }
    btn.addEventListener('click', function () { w.classList.contains('is-open') ? fsClose(w, true) : open(); });
    btn.addEventListener('keydown', function (e) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) > -1) { e.preventDefault(); open(); }
    });
    list.addEventListener('click', function (e) { const li = e.target.closest('[role="option"]'); if (li) choose(Number(li.dataset.i)); });
    list.addEventListener('mousemove', function (e) { const li = e.target.closest('[role="option"]'); if (li && Number(li.dataset.i) !== active) setActive(Number(li.dataset.i), false); });
    list.addEventListener('keydown', function (e) {
      const n = sel.options.length;
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(n - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); fsClose(w, true); }
      else if (e.key === 'Tab') { fsClose(w); }
      else if (e.key.length === 1) {
        clearTimeout(typedT); typed += e.key.toLowerCase(); typedT = setTimeout(function () { typed = ''; }, 600);
        const i = opts().findIndex(function (o) { return o.textContent.toLowerCase().indexOf(typed) === 0; });
        if (i > -1) setActive(i);
      }
    });
    sel.addEventListener('change', sync);
    sel.addEventListener('focus', function () { btn.focus(); });
    new MutationObserver(function () { w.classList.contains('is-open') ? render() : sync(); }).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    if (sel.form) sel.form.addEventListener('reset', function () { setTimeout(sync, 0); });
    // nilai yang diubah lewat kode (sel.value = ...) tanpa event change
    const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    Object.defineProperty(sel, 'value', { configurable: true, get: function () { return desc.get.call(sel); }, set: function (v) { desc.set.call(sel, v); sync(); } });
    const descI = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex');
    Object.defineProperty(sel, 'selectedIndex', { configurable: true, get: function () { return descI.get.call(sel); }, set: function (v) { descI.set.call(sel, v); sync(); } });
    render();
  }
  /* ---------- Pemilih tanggal bergaya (menggantikan kalender bawaan Windows/Android) ----------
     <input type="date"> asli tetap ada (tersembunyi): nilai tetap format YYYY-MM-DD, validasi & formulir tetap bekerja. */
  const DP_BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const DP_HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const DP_SVG = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  let dpOpen = null;
  function dpYmd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dpParse(s) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function dpClose(w, focusBtn) {
    if (!w) return;
    w.classList.remove('is-open'); w._btn.setAttribute('aria-expanded', 'false');
    if (dpOpen === w) dpOpen = null;
    if (focusBtn) w._btn.focus({ preventScroll: true });
  }
  function datePicker(inp) {
    if (!inp || inp.dataset.dp) return;
    inp.dataset.dp = '1';
    const w = document.createElement('div'); w.className = 'dp';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = inp.className.replace(/\binput\b/, '') + ' input dp-btn';
    btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
    const labEl = inp.id && document.querySelector('label[for="' + inp.id + '"]');
    const lab = inp.getAttribute('aria-label') || (labEl ? labEl.textContent.replace(/\*/g, '').trim() : '');
    if (labEl) labEl.addEventListener('click', function (e) { e.preventDefault(); btn.focus(); });
    const pop = document.createElement('div'); pop.className = 'dp-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', (lab || 'Tanggal') + ': pilih tanggal'); pop.tabIndex = -1;
    w.appendChild(btn); w.appendChild(pop); w._btn = btn; w._pop = pop;
    inp.tabIndex = -1; inp.setAttribute('aria-hidden', 'true'); inp.classList.add('dp-native');
    const ph = inp.getAttribute('placeholder') || 'Pilih tanggal';
    const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    let view = 'day', cur = new Date(), focusD = null, yBase = 0;
    function lim() { return { min: dpParse(inp.min), max: dpParse(inp.max) }; }
    function out(a, b) { const L = lim(); return (L.min && b < L.min) || (L.max && a > L.max); }   // rentang [a,b] di luar min/max?
    function today() { const t = new Date(); t.setHours(0, 0, 0, 0); return t; }
    function sync() {
      const d = dpParse(desc.get.call(inp));
      btn.textContent = d ? d.getDate() + ' ' + DP_BLN[d.getMonth()] + ' ' + d.getFullYear() : ph;
      btn.classList.toggle('is-ph', !d); btn.disabled = inp.disabled;
      if (lab) btn.setAttribute('aria-label', lab + ': ' + (d ? btn.textContent : 'belum dipilih') + '. Buka kalender');
    }
    function setVal(v) {
      if (desc.get.call(inp) !== v) { desc.set.call(inp, v); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
      sync();
    }
    function render(fokus) {
      const y = cur.getFullYear(), m = cur.getMonth(), sel = dpParse(desc.get.call(inp)), t = today();
      let title, body, prevOk = true, nextOk = true;
      if (view === 'day') {
        title = '<button type="button" class="dp-title" data-dp-view="month" aria-label="Pilih bulan dan tahun">' + DP_BLN[m] + ' ' + y + '</button>';
        const off = (new Date(y, m, 1).getDay() + 6) % 7;
        let h = DP_HARI.map(function (x) { return '<span class="dp-dow" aria-hidden="true">' + x + '</span>'; }).join('');
        for (let i = 0; i < 42; i++) {
          const d = new Date(y, m, 1 - off + i), c = ['dp-cell', 'dp-day'];
          if (d.getMonth() !== m) c.push('is-other');
          if (+d === +t) c.push('is-today');
          const isSel = sel && +d === +sel; if (isSel) c.push('is-sel');
          const isF = focusD && +d === +focusD; if (isF) c.push('is-focus');
          h += '<button type="button" class="' + c.join(' ') + '" data-d="' + dpYmd(d) + '" tabindex="' + (isF ? 0 : -1) + '"' + (out(d, d) ? ' disabled' : '') +
            ' aria-label="' + d.getDate() + ' ' + DP_BLN[d.getMonth()] + ' ' + d.getFullYear() + '"' + (isSel ? ' aria-current="date"' : '') + '>' + d.getDate() + '</button>';
        }
        body = '<div class="dp-grid dp-days">' + h + '</div>';
        prevOk = !out(new Date(y, m - 1, 1), new Date(y, m, 0)); nextOk = !out(new Date(y, m + 1, 1), new Date(y, m + 2, 0));
      } else if (view === 'month') {
        title = '<button type="button" class="dp-title" data-dp-view="year" aria-label="Pilih tahun">' + y + '</button>';
        body = '<div class="dp-grid dp-months">' + DP_BLN.map(function (b, i) {
          const c = ['dp-cell']; if (sel && sel.getFullYear() === y && sel.getMonth() === i) c.push('is-sel'); if (t.getFullYear() === y && t.getMonth() === i) c.push('is-today');
          return '<button type="button" class="' + c.join(' ') + '" data-m="' + i + '"' + (out(new Date(y, i, 1), new Date(y, i + 1, 0)) ? ' disabled' : '') + ' aria-label="' + b + ' ' + y + '">' + b.slice(0, 3) + '</button>';
        }).join('') + '</div>';
        prevOk = !out(new Date(y - 1, 0, 1), new Date(y - 1, 11, 31)); nextOk = !out(new Date(y + 1, 0, 1), new Date(y + 1, 11, 31));
      } else {
        title = '<span class="dp-title is-static">' + yBase + ' – ' + (yBase + 11) + '</span>';
        let h = '';
        for (let Y = yBase; Y < yBase + 12; Y++) {
          const c = ['dp-cell']; if (sel && sel.getFullYear() === Y) c.push('is-sel'); if (t.getFullYear() === Y) c.push('is-today'); if (Y === y) c.push('is-focus');
          h += '<button type="button" class="' + c.join(' ') + '" data-y="' + Y + '"' + (out(new Date(Y, 0, 1), new Date(Y, 11, 31)) ? ' disabled' : '') + '>' + Y + '</button>';
        }
        body = '<div class="dp-grid dp-years">' + h + '</div>';
        prevOk = !out(new Date(yBase - 12, 0, 1), new Date(yBase - 1, 11, 31)); nextOk = !out(new Date(yBase + 12, 0, 1), new Date(yBase + 23, 11, 31));
      }
      pop.innerHTML = '<div class="dp-head"><button type="button" class="dp-nav" data-dp-step="-1" aria-label="Sebelumnya"' + (prevOk ? '' : ' disabled') + '>' + DP_SVG('m15 18-6-6 6-6') + '</button>' + title +
        '<button type="button" class="dp-nav" data-dp-step="1" aria-label="Berikutnya"' + (nextOk ? '' : ' disabled') + '>' + DP_SVG('m9 18 6-6-6-6') + '</button></div>' + body +
        '<div class="dp-foot"><button type="button" class="dp-link" data-dp-clear' + (desc.get.call(inp) && !inp.required ? '' : ' hidden') + '>Hapus</button>' +
        '<button type="button" class="dp-link" data-dp-today' + (out(t, t) ? ' hidden' : '') + '>Hari ini</button></div>';
      const f = (fokus && pop.querySelector(fokus + ':not([disabled])')) || pop.querySelector('.dp-cell.is-focus:not([disabled])') || pop.querySelector('.dp-cell.is-sel:not([disabled])') || pop.querySelector('.dp-cell:not([disabled])');
      (f || pop).focus({ preventScroll: true });
    }
    function place() {
      const r = btn.getBoundingClientRect(), vh = window.innerHeight, ph2 = pop.offsetHeight || 380;
      const up = vh - r.bottom - 12 < ph2 && r.top - 12 > vh - r.bottom;
      pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 8)) + 'px';
      if (up) { pop.style.top = ''; pop.style.bottom = (vh - r.top + 6) + 'px'; } else { pop.style.bottom = ''; pop.style.top = (r.bottom + 6) + 'px'; }
      w.classList.toggle('dp-up', up);
    }
    function open() {
      if (btn.disabled) return;
      if (dpOpen && dpOpen !== w) dpClose(dpOpen);
      if (fsOpen) fsClose(fsOpen);
      const sel = dpParse(desc.get.call(inp)), L = lim(), t = today();
      const base = sel || (L.max && t > L.max ? L.max : (L.min && t < L.min ? L.min : t));
      cur = new Date(base.getFullYear(), base.getMonth(), 1); focusD = new Date(base);
      yBase = base.getFullYear() - 8;
      view = (!sel && /lahir/i.test(inp.name || inp.id)) ? 'year' : 'day';      // tanggal lahir kosong: mulai dari pilihan tahun
      w.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); dpOpen = w;
      render(); place();
    }
    function moveFocus(days, months) {
      const d = new Date(focusD || cur);
      if (months) d.setMonth(d.getMonth() + months); else d.setDate(d.getDate() + days);
      if (out(d, d)) return;
      focusD = d; cur = new Date(d.getFullYear(), d.getMonth(), 1); render();
    }
    btn.addEventListener('click', function () { w.classList.contains('is-open') ? dpClose(w, true) : open(); });
    btn.addEventListener('keydown', function (e) { if (['ArrowDown', 'ArrowUp'].indexOf(e.key) > -1) { e.preventDefault(); open(); } });
    pop.addEventListener('click', function (e) {
      e.stopPropagation();
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.d) { setVal(b.dataset.d); dpClose(w, true); return; }
      if (b.dataset.dpStep) {
        const k = Number(b.dataset.dpStep);
        if (view === 'day') cur = new Date(cur.getFullYear(), cur.getMonth() + k, 1);
        else if (view === 'month') cur = new Date(cur.getFullYear() + k, cur.getMonth(), 1);
        else yBase += 12 * k;
        render('[data-dp-step="' + k + '"]'); return;
      }
      if (b.dataset.dpView) { view = b.dataset.dpView; if (view === 'year') yBase = cur.getFullYear() - 8; render(); return; }
      if (b.dataset.m) { cur = new Date(cur.getFullYear(), Number(b.dataset.m), 1); focusD = new Date(cur); view = 'day'; render(); place(); return; }
      if (b.dataset.y) { cur = new Date(Number(b.dataset.y), cur.getMonth(), 1); view = 'month'; render(); return; }
      if (b.hasAttribute('data-dp-clear')) { setVal(''); dpClose(w, true); return; }
      if (b.hasAttribute('data-dp-today')) { setVal(dpYmd(today())); dpClose(w, true); }
    });
    pop.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); dpClose(w, true); return; }
      if (view !== 'day' || !e.target.classList.contains('dp-day')) return;
      const map = { ArrowLeft: [-1], ArrowRight: [1], ArrowUp: [-7], ArrowDown: [7], PageUp: [0, -1], PageDown: [0, 1] };
      if (map[e.key]) { e.preventDefault(); focusD = dpParse(e.target.dataset.d); moveFocus(map[e.key][0], map[e.key][1]); }
    });
    pop.addEventListener('focusout', function (e) { if (e.relatedTarget && !w.contains(e.relatedTarget)) dpClose(w); });
    Object.defineProperty(inp, 'value', { configurable: true, get: function () { return desc.get.call(inp); }, set: function (v) { desc.set.call(inp, v); sync(); } });
    inp.addEventListener('change', sync);
    inp.addEventListener('focus', function () { btn.focus(); });
    if (inp.form) inp.form.addEventListener('reset', function () { setTimeout(sync, 0); });
    new MutationObserver(sync).observe(inp, { attributes: true, attributeFilter: ['disabled', 'value'] });
    sync();
  }
  document.addEventListener('click', function (e) { if (dpOpen && !dpOpen.contains(e.target)) dpClose(dpOpen); });
  window.addEventListener('resize', function () { if (dpOpen) dpClose(dpOpen); });
  window.addEventListener('scroll', function (e) { if (dpOpen && !(e.target && e.target.nodeType === 1 && dpOpen.contains(e.target))) dpClose(dpOpen); }, true);

  function enhanceSelects(root) {
    $$('select.select:not([data-fs])', root || document).forEach(fancySelect);
    $$('input[type="date"]:not([data-dp])', root || document).forEach(datePicker);
  }
  document.addEventListener('click', function (e) { if (fsOpen && !fsOpen.contains(e.target)) fsClose(fsOpen); });
  window.addEventListener('resize', function () { if (fsOpen) fsClose(fsOpen); });
  window.addEventListener('scroll', function (e) { if (fsOpen && !(e.target && e.target.nodeType === 1 && fsOpen._list.contains(e.target))) fsClose(fsOpen); }, true);
  function startSelects() {
    enhanceSelects(document);
    new MutationObserver(function (ms) {
      for (let i = 0; i < ms.length; i++) { if (ms[i].addedNodes.length) { enhanceSelects(document); break; } }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startSelects); else startSelects();

  /* ---------- Foto: potong & perkecil otomatis di browser (JPEG) ---------- */
  function muatGambar(url) { return new Promise(function (res, rej) { const im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('Foto tidak dapat dibaca. Gunakan JPG atau PNG.')); }; im.src = url; }); }
  async function prosesFoto(file, opt) {
    opt = opt || {};
    if (!file) throw new Error('Pilih foto terlebih dahulu.');
    if (/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name || '')) throw new Error('Format HEIC belum didukung. Ubah ke JPG (di iPhone: Pengaturan → Kamera → Format → Paling Kompatibel) lalu pilih lagi.');
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) throw new Error('Format foto harus JPG, PNG, atau WEBP.');
    if (file.size > 15 * 1024 * 1024) throw new Error('Ukuran file maksimal 15 MB.');
    const url = URL.createObjectURL(file);
    try {
      const img = await muatGambar(url);
      const W = opt.w || 600, H = opt.h || 800;
      if (img.naturalWidth < (opt.minW || 200) || img.naturalHeight < (opt.minH || 200)) throw new Error('Resolusi foto terlalu kecil. Gunakan foto yang lebih jelas.');
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
      const r = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * r, dh = img.naturalHeight * r;
      const dx = (W - dw) / 2, dy = (H - dh) * (opt.atas == null ? 0.5 : opt.atas);   // atas: 0 = ambil bagian paling atas
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, dw, dh);
      let q = opt.kualitas || 0.86, data = cv.toDataURL('image/jpeg', q);
      while (data.length > 540000 && q > 0.5) { q -= 0.08; data = cv.toDataURL('image/jpeg', q); }
      return { dataUrl: data, canvas: cv, latar: warnaLatar(ctx, W, H), kb: Math.round(data.length * 0.75 / 1024) };
    } finally { URL.revokeObjectURL(url); }
  }
  /* Perkiraan warna latar dari tepi atas & samping foto */
  function warnaLatar(ctx, W, H) {
    const pts = [], add = function (x, y, w, h) { const d = ctx.getImageData(x, y, w, h).data; for (let i = 0; i < d.length; i += 16) pts.push([d[i], d[i + 1], d[i + 2]]); };
    add(0, 0, W, Math.round(H * 0.06)); add(0, 0, Math.round(W * 0.07), Math.round(H * 0.5)); add(W - Math.round(W * 0.07), 0, Math.round(W * 0.07), Math.round(H * 0.5));
    let kuning = 0; pts.forEach(function (p) { if (p[0] > 175 && p[1] > 135 && p[2] < 130 && p[0] - p[2] > 80 && p[1] - p[2] > 50) kuning++; });
    return { kuning: kuning / pts.length > 0.55, rasio: kuning / pts.length };
  }

  /* Foto dari Google Drive: bila tautan lh3 gagal dimuat, coba tautan thumbnail Drive; bila tetap gagal tampilkan inisial */
  document.addEventListener('error', function (e) {
    const t = e.target; if (!t || t.tagName !== 'IMG') return;
    const src = t.getAttribute('src') || '';
    const m = src.match(/lh3\.googleusercontent\.com\/d\/([\w-]{20,})/);
    if (m && !t.dataset.fb) { t.dataset.fb = '1'; t.src = 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w800'; return; }
    const av = t.closest('.p-avatar');
    if (av) { av.textContent = av.dataset.ini || '?'; return; }
    const tb = t.closest('.tbl-ava'); if (tb) { tb.innerHTML = icon('alert'); tb.title = 'Foto tidak dapat dimuat — periksa berbagi file di Google Drive'; }
  }, true);

  window.App = {
    prosesFoto: prosesFoto,
    fancySelect: fancySelect, enhanceSelects: enhanceSelects, datePicker: datePicker,
    PSTK: PSTK, KSTK: KSTK, stk: stk, agendaText: agendaText, waUrl: waUrl, copyText: copyText, siteBase: siteBase,
    PKAT: PKAT, KKAT: KKAT, BULAN: BULAN, ymdParts: ymdParts, fmtYmd: fmtYmd, todayYmd: todayYmd, badge: badge, imgUrl: imgUrl, lightbox: lightbox, applySettings: applySettings,
    $: $, $$: $$, esc: esc, icon: icon, fmt: fmt, fmtDate: fmtDate, timeAgo: timeAgo, debounce: debounce, qs: qs, store: store,
    STATUSES: STATUSES, STATUS_META: STATUS_META, STATUS_COLOR: STATUS_COLOR, WILAYAH: WILAYAH, WARNA: WARNA,
    toast: toast, Modal: Modal, observe: observe, stagger: stagger, countUp: countUp, countWhenVisible: countWhenVisible,
    boot: boot, catColor: catColor, statusBadge: statusBadge, hashtag: hashtag, card: card, skeletons: skeletons, stateBox: stateBox,
    bindCardEvents: bindCardEvents, openDetail: openDetail, stepper: stepper, historyList: historyList, fillSelect: fillSelect,
    categories: function () { return categories; }, reduceMotion: reduceMotion, lock: lock, trapFocus: trapFocus
  };
})();
