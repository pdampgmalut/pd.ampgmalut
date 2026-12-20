/* PAPAN ASPIRASI — form, daftar, filter, pencarian real-time, lacak, live */
(function () {
  'use strict';
  const A = window.App, W = A.Widgets, $ = A.$, $$ = A.$$;
  const PAGE_SIZE = 12, POLL_MS = 30000;
  const state = { sort: 'populer', q: '', kota: '', kategori: '', status: '', page: 1, pages: 1, total: 0, items: [] };
  let reqId = 0, newestSeen = '', formStart = Date.now();

  /* ---------- Daftar ---------- */
  function syncUrl() {
    const p = new URLSearchParams();
    if (state.sort !== 'populer') p.set('sort', state.sort);
    ['q', 'kota', 'kategori', 'status'].forEach(function (k) { if (state[k]) p.set(k, state[k]); });
    const s = p.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }
  function hasFilter() { return !!(state.q || state.kota || state.kategori || state.status); }

  async function load(append) {
    const el = $('[data-board]'), more = $('[data-more]'), info = $('[data-result-info]');
    const my = ++reqId;
    if (!append) { state.page = 1; el.innerHTML = A.skeletons(6); el.setAttribute('aria-busy', 'true'); }
    else more.classList.add('is-loading');
    try {
      const r = await API.call('aspirasi.list', { sort: state.sort, q: state.q, kota: state.kota, kategori: state.kategori, status: state.status, page: state.page, size: PAGE_SIZE });
      if (my !== reqId) return;
      const d = r.data;
      state.pages = d.pages; state.total = d.total;
      state.items = append ? state.items.concat(d.items) : d.items;
      el.setAttribute('aria-busy', 'false');
      if (!state.items.length) {
        el.innerHTML = hasFilter()
          ? A.stateBox('search', 'Tidak ada yang cocok', 'Coba kata kunci lain atau longgarkan filter.', '<button class="btn btn-sm" type="button" data-reset-inline>Reset filter</button>')
          : A.stateBox('empty', 'Papan masih kosong', 'Belum ada aspirasi terbit. Tuliskan aspirasimu lewat formulir!');
        const ri = $('[data-reset-inline]', el); ri && ri.addEventListener('click', resetFilters);
      } else {
        const start = append ? el.children.length : 0;
        const html = d.items.map(function (a, i) { return A.card(a, start + i); }).join('');
        if (append) el.insertAdjacentHTML('beforeend', html); else el.innerHTML = html;
        Array.prototype.slice.call(el.children, start).forEach(function (c, i) { c.style.setProperty('--i', Math.min(i, 8)); c.classList.add('reveal'); });
        A.observe(el);
      }
      info.textContent = state.total ? 'Menampilkan ' + A.fmt(state.items.length) + ' dari ' + A.fmt(state.total) + ' aspirasi' + (state.q ? ' untuk “' + state.q + '”' : '') : '';
      more.hidden = state.page >= state.pages;
      $('[data-reset]').hidden = !hasFilter();
    } catch (err) {
      if (my !== reqId) return;
      if (!append) {
        el.innerHTML = A.stateBox('error', 'Daftar aspirasi gagal dimuat', err.message, '<button class="btn btn-sm" type="button" data-retry>Coba lagi</button>');
        $('[data-retry]', el).addEventListener('click', function () { load(false); });
      } else A.toast(err.message, 'error');
    } finally { more.classList.remove('is-loading'); }
  }

  function setPressed(selector, attr, value) {
    $$(selector).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset[attr] === value)); });
  }
  function resetFilters() {
    state.q = state.kota = state.kategori = state.status = '';
    $('#q').value = ''; $('.search').classList.remove('has-value');
    $('#filter-kota').value = ''; $('#filter-kategori').value = '';
    setPressed('[data-status]', 'status', '');
    syncUrl(); load(false);
  }

  function initFilters() {
    const p = new URLSearchParams(location.search);
    if (p.get('sort') === 'terbaru') state.sort = 'terbaru';
    ['q', 'kota', 'kategori', 'status'].forEach(function (k) { state[k] = p.get(k) || ''; });

    A.fillSelect($('#filter-kota'), A.WILAYAH, '📍 Semua kota');
    const q = $('#q'); q.value = state.q; $('.search').classList.toggle('has-value', !!state.q);
    setPressed('[data-sort]', 'sort', state.sort);
    setPressed('[data-status]', 'status', state.status);

    const run = A.debounce(function () { state.q = q.value.trim(); syncUrl(); load(false); }, 320);
    q.addEventListener('input', function () { $('.search').classList.toggle('has-value', !!q.value); run(); });
    $('.search .clear').addEventListener('click', function () { q.value = ''; $('.search').classList.remove('has-value'); state.q = ''; syncUrl(); load(false); q.focus(); });

    $$('[data-sort]').forEach(function (b) { b.addEventListener('click', function () { state.sort = b.dataset.sort; setPressed('[data-sort]', 'sort', state.sort); syncUrl(); load(false); }); });
    $$('[data-status]').forEach(function (b) { b.addEventListener('click', function () { state.status = b.dataset.status; setPressed('[data-status]', 'status', state.status); syncUrl(); load(false); }); });
    $('#filter-kota').value = state.kota;
    $('#filter-kota').addEventListener('change', function (e) { state.kota = e.target.value; syncUrl(); load(false); });
    $('#filter-kategori').addEventListener('change', function (e) { state.kategori = e.target.value; syncUrl(); load(false); });
    $('[data-reset]').addEventListener('click', resetFilters);
    $('[data-more]').addEventListener('click', function () { state.page++; load(true); });
  }

  function fillCategoryControls(cats) {
    const names = cats.map(function (c) { return c.nama; });
    A.fillSelect($('#filter-kategori'), names, 'Semua kategori');
    $('#filter-kategori').value = state.kategori;
    const box = $('[data-kategori-choices]');
    const checked = (box.querySelector('input:checked') || {}).value;
    box.innerHTML = names.map(function (n) { return '<label class="choice"><input type="radio" name="kategori" value="' + A.esc(n) + '" required' + (n === checked ? ' checked' : '') + '><span>' + A.esc(n) + '</span></label>'; }).join('');
  }

  /* ---------- Form aspirasi ---------- */
  function initForm() {
    const form = $('#form-aspirasi');
    const isi = form.isi, count = $('#f-isi-count');
    let maks = 500;
    A.fillSelect(form.kota, A.WILAYAH, 'Pilih kota/kabupaten');
    function upd() { const n = isi.value.length; count.textContent = n + '/' + maks; count.classList.toggle('is-over', n > maks); }
    isi.addEventListener('input', function () { upd(); if (isi.value.trim().length >= 20) isi.closest('.field').classList.remove('has-error'); });
    A.boot().then(function (d) {
      maks = Number(d.settings && d.settings.MAKS_KARAKTER) || 500; isi.maxLength = maks; upd();
      $('#f-isi-err').textContent = 'Isi aspirasi 20–' + maks + ' karakter.';
    }).catch(function () {});
    form.anonim.addEventListener('change', function () {
      form.nama.disabled = form.usia.disabled = form.anonim.checked;
      if (form.anonim.checked) { form.nama.value = ''; form.usia.value = ''; $('[data-name-field]').classList.remove('has-error'); }
      form.nama.placeholder = form.anonim.checked ? 'Disembunyikan' : 'Nama/alias';
    });
    form.addEventListener('focusin', function () { API.prepForm('asp').catch(function () {}); }, { once: true });
    form.addEventListener('change', function (e) { const f = e.target.closest('.field'); if (f) f.classList.remove('has-error'); });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const v = {
        isi: isi.value.trim(), nama: form.nama.value.trim(), usia: form.usia.value ? Number(form.usia.value) : '',
        kota: form.kota.value, kategori: (form.querySelector('input[name="kategori"]:checked') || {}).value || '',
        anonim: form.anonim.checked, setuju: form.setuju.checked, website: form.website.value, durasi: Date.now() - formStart
      };
      const errs = [];
      const mark = function (el, bad) { const f = el.closest('.field'); f.classList.toggle('has-error', bad); if (bad) errs.push(el); };
      mark(isi, v.isi.length < 20 || v.isi.length > maks);
      mark(form.nama, !v.anonim && !v.nama);
      mark(form.usia, !v.anonim && v.usia !== '' && (v.usia < 13 || v.usia > 45));
      mark(form.kota, !v.kota);
      mark($('[data-kategori-choices]'), !v.kategori);
      mark(form.setuju, !v.setuju);
      if (errs.length) { errs[0].focus ? errs[0].focus() : null; if (errs[0].matches('[data-kategori-choices]')) errs[0].querySelector('input').focus(); A.toast('Lengkapi isian yang ditandai merah.', 'error'); return; }

      const btn = form.querySelector('button[type="submit"]');
      btn.classList.add('is-loading');
      try {
        const r = await API.formCall('asp', 'aspirasi.submit', v);
        form.reset(); upd(); form.nama.disabled = form.usia.disabled = false; formStart = Date.now();
        rememberCode(r.data.kode);
        showSuccess(r);
        if (r.data.terbit && r.data.item) {
          const el = $('[data-board]'); const empty = $('.state', el); empty && empty.remove();
          el.insertAdjacentHTML('afterbegin', A.card(r.data.item, 0, { isNew: true }));
          A.boot(true).then(function (d) { W.applyStats(d.stats, { instant: true }); });
        }
      } catch (err) { A.toast(err.message, 'error'); }
      finally { btn.classList.remove('is-loading'); }
    });
  }
  function rememberCode(kode) {
    if (!kode) return;
    const list = A.store('ampg_kode') || [];
    if (list.indexOf(kode) < 0) list.unshift(kode);
    A.store('ampg_kode', list.slice(0, 10));
  }
  function showSuccess(r) {
    const m = A.Modal.create('modal-success', { title: 'Aspirasi Terkirim', size: 'sm' });
    $('.modal-body', m).innerHTML =
      '<div class="success-box" style="padding:6px">' +
      A.stk('megafon', '', '').replace('class="stk ', 'style="width:120px;height:auto" class="stk ') +
      '<h3 style="font-size:1.5rem;font-weight:800">Suaramu sudah kami terima!</h3>' +
      '<p class="muted">' + A.esc(r.message) + '</p>' +
      '<p style="font-weight:700;font-size:.9rem;margin-top:6px">Kode pelacakan kamu:</p>' +
      '<div class="code-box" data-code>' + A.esc(r.data.kode) + '</div>' +
      '<p class="muted" style="font-size:.8rem">Simpan kode ini untuk memantau status aspirasimu di bagian “Lacak Aspirasimu”.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' +
      '<button class="btn btn-sm" type="button" data-copy>' + A.icon('copy') + ' Salin kode</button>' +
      '<a class="btn btn-sm btn-primary" href="ecard.html?tab=aspirasi">' + A.icon('id-card') + ' Buat E-Card</a></div></div>';
    $('[data-copy]', m).addEventListener('click', function () {
      navigator.clipboard && navigator.clipboard.writeText(r.data.kode).then(function () { A.toast('Kode disalin.', 'success'); });
    });
    A.Modal.open(m);
  }

  /* ---------- Lacak ---------- */
  function initTrack() {
    const form = $('[data-track-form]');
    const saved = A.store('ampg_kode') || [];
    if (saved.length) form.kode.placeholder = 'Kode terakhir: ' + saved[0];
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const kode = (form.kode.value.trim() || '').toUpperCase();
      if (kode.length < 4) { A.toast('Masukkan kode pelacakan.', 'error'); form.kode.focus(); return; }
      const btn = form.querySelector('button'); btn.classList.add('is-loading');
      try {
        const r = await API.call('aspirasi.lacak', { kode: kode });
        const d = r.data;
        const m = A.Modal.create('modal-track', { title: 'Lacak Aspirasi' });
        const mod = d.moderasi === 'Terbit' ? '' : '<p style="margin-top:8px">' + A.statusBadge(d.moderasi) + '</p>' + (d.alasan ? '<p class="muted" style="font-size:.88rem;margin-top:6px">Alasan: ' + A.esc(d.alasan) + '</p>' : '');
        $('.modal-body', m).innerHTML =
          '<div class="detail-card" style="--card-bg:' + A.catColor(d.kategori) + '"><div class="detail-meta"><span class="tag">' + A.esc(A.hashtag(d.kategori)) + '</span><span class="tag">' + A.icon('target') + ' ' + A.esc(kode) + '</span></div><p class="text" style="font-size:1rem">' + A.esc(d.isi) + '</p>' + mod + '</div>' +
          '<section><h3 class="block-title">' + A.icon('flag') + ' Status Tindak Lanjut</h3>' + A.stepper(d.status) + '</section>' +
          '<section><h3 class="block-title">' + A.icon('history') + ' Riwayat</h3>' + A.historyList(d.riwayat) + '</section>' +
          (d.moderasi === 'Terbit' ? '<a class="btn btn-sm" href="aspirasi.html?id=' + encodeURIComponent(d.id) + '" style="justify-self:start" data-open-public="' + A.esc(d.id) + '">Lihat di papan ' + A.icon('arrow-right') + '</a>' : '');
        const op = $('[data-open-public]', m);
        op && op.addEventListener('click', function (ev) { ev.preventDefault(); A.Modal.close(m); A.openDetail(d.id); });
        A.Modal.open(m);
        rememberCode(kode);
      } catch (err) { A.toast(err.message, 'error'); }
      finally { btn.classList.remove('is-loading'); }
    });
  }

  /* ---------- Live ---------- */
  function applyBoot(d, fresh) {
    W.applyStats(d.stats, { instant: fresh });
    fillCategoryControls(d.categories || A.categories());
    const ago = $('[data-latest-ago]');
    if (ago) ago.textContent = d.stats && d.stats.terakhir ? A.timeAgo(d.stats.terakhir) : '–';
    const latest = d.latest && d.latest[0];
    if (latest) {
      if (newestSeen && latest.tanggal > newestSeen) $('[data-new-pill]').hidden = false;
      if (!newestSeen || latest.tanggal > newestSeen) newestSeen = newestSeen || latest.tanggal;
    }
    $$('[data-live-dot]').forEach(function (x) { x.classList.remove('is-off'); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    A.bindCardEvents($('[data-board]'));
    initFilters(); initForm(); initTrack();
    A.boot().then(function (d) { applyBoot(d, false); }).catch(function () { $$('[data-live-dot]').forEach(function (x) { x.classList.add('is-off'); }); });
    load(false);
    if (A.qs('id')) A.openDetail(A.qs('id'));
    $('[data-new-pill]').addEventListener('click', function () {
      this.hidden = true; state.sort = 'terbaru'; setPressed('[data-sort]', 'sort', 'terbaru');
      A.boot().then(function (d) { newestSeen = d.latest && d.latest[0] ? d.latest[0].tanggal : newestSeen; });
      syncUrl(); load(false); $('[data-board]').scrollIntoView({ behavior: A.reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
    setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      A.boot(true).then(function (d) { applyBoot(d, true); }).catch(function () { $$('[data-live-dot]').forEach(function (x) { x.classList.add('is-off'); }); });
    }, POLL_MS);
    if (location.hash === '#form-aspirasi') setTimeout(function () { $('#f-isi').focus({ preventScroll: true }); }, 400);
  });

  /* Lebar judul papan dipas ke baris terpanjang agar megafon menempel tepat di sebelahnya */
  (function () {
    const h = document.querySelector('.board-title h1');
    if (!h) return;
    function fit() {
      h.style.width = '';
      if (window.matchMedia('(max-width: 760px)').matches) return;
      const r = document.createRange(); r.selectNodeContents(h);
      let mx = 0; const left = h.getBoundingClientRect().left;
      Array.prototype.forEach.call(r.getClientRects(), function (x) { mx = Math.max(mx, x.right); });
      if (mx > left) h.style.width = Math.ceil(mx - left + 2) + 'px';
    }
    let t = 0;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 120); });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fit);
    fit();
  })();
})();
