/* =========================================================
   PANEL ADMIN — Papan Aspirasi Muda (PD AMPG Maluku Utara)
   Peran: admin (semua menu) • petugas (aspirasi, komentar, laporan)
   ========================================================= */
(function () {
  'use strict';
  const A = window.App, $ = A.$, $$ = A.$$, esc = A.esc, icon = A.icon, fmt = A.fmt;
  const TOKEN_KEY = 'ampg_admin_token';
  const S = { token: '', me: null, counts: {}, cache: {} };

  const MENU = [
    { grp: 'Utama' },
    { id: 'dashboard', label: 'Dashboard', icon: 'bar-chart', roles: ['admin', 'petugas'] },
    { id: 'aspirasi', label: 'Aspirasi', icon: 'sticky', roles: ['admin', 'petugas'], badge: 'menunggu' },
    { id: 'komentar', label: 'Moderasi Komentar', icon: 'message', roles: ['admin', 'petugas'], badge: 'komentarMenunggu' },
    { id: 'laporan', label: 'Laporan', icon: 'file', roles: ['admin', 'petugas'] },
    { grp: 'Organisasi', roles: ['admin'] },
    { id: 'anggota', label: 'Pendaftaran Anggota', icon: 'id-card', roles: ['admin'], badge: 'anggotaMenunggu' },
    { id: 'program', label: 'Program', icon: 'clipboard', roles: ['admin'] },
    { id: 'kegiatan', label: 'Kegiatan & Agenda', icon: 'calendar', roles: ['admin'] },
    { id: 'struktur', label: 'Struktur Organisasi', icon: 'sitemap', roles: ['admin'] },
    { id: 'kategori', label: 'Kategori Aspirasi', icon: 'grid', roles: ['admin'] },
    { grp: 'Sistem', roles: ['admin'] },
    { id: 'pengguna', label: 'Pengguna & Peran', icon: 'shield', roles: ['admin'] },
    { id: 'audit', label: 'Audit Log', icon: 'history', roles: ['admin'] },
    { id: 'pengaturan', label: 'Pengaturan', icon: 'settings', roles: ['admin'] },
    { id: 'akun', label: 'Akun Saya', icon: 'user', roles: ['admin', 'petugas'] }
  ];

  /* ---------- API dengan token ---------- */
  async function call(action, data) {
    try { return await API.call(action, data || {}, { token: S.token }); }
    catch (err) {
      if (err.code === 'AUTH') { logout(true); throw new Error('Sesi berakhir. Silakan masuk kembali.'); }
      if (err.code === 'WAJIB_GANTI') { show('ganti'); }
      throw err;
    }
  }
  function show(view) {
    $('[data-view-login]').hidden = view !== 'login';
    $('[data-view-ganti]').hidden = view !== 'ganti';
    $('[data-view-app]').hidden = view !== 'app';
  }
  function logout(silent) {
    if (S.token && !silent) API.call('auth.logout', {}, { token: S.token, throwOnError: false }).catch(function () {});
    S.token = ''; S.me = null;
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
    show('login');
    if (!silent) A.toast('Anda telah keluar.', 'info');
  }
  function can(id) { const m = MENU.find(function (x) { return x.id === id; }); return m && m.roles.indexOf(S.me.role) > -1; }

  /* ---------- Login & ganti sandi ---------- */
  function initAuth() {
    if (API.isDemo) $('[data-demo-hint]').hidden = false;
    $('[data-login-form]').addEventListener('submit', async function (e) {
      e.preventDefault();
      const f = e.target, btn = f.querySelector('button[type="submit"]');
      if (!f.username.value.trim() || !f.password.value) { A.toast('Isi nama pengguna dan kata sandi.', 'error'); return; }
      btn.classList.add('is-loading');
      try {
        const r = await API.call('auth.login', { username: f.username.value.trim(), password: f.password.value });
        f.password.value = '';
        startSession(r.data.token, r.data.me, r.data.wajibGanti);
      } catch (err) { A.toast(err.message, 'error'); f.password.select(); }
      finally { btn.classList.remove('is-loading'); }
    });
    $('[data-ganti-form]').addEventListener('submit', async function (e) {
      e.preventDefault();
      const f = e.target;
      if (f.baru.value !== f.ulang.value) { A.toast('Ulangi kata sandi baru dengan benar.', 'error'); return; }
      const btn = f.querySelector('button[type="submit"]'); btn.classList.add('is-loading');
      try {
        const r = await call('auth.gantiSandi', { lama: f.lama.value, baru: f.baru.value });
        if (r.data && r.data.token) setToken(r.data.token);
        f.reset(); A.toast(r.message, 'success'); enterApp();
      } catch (err) { A.toast(err.message, 'error'); }
      finally { btn.classList.remove('is-loading'); }
    });
    $$('[data-logout]').forEach(function (b) { b.addEventListener('click', function () { logout(false); }); });
  }
  function setToken(t) { S.token = t; try { sessionStorage.setItem(TOKEN_KEY, t); } catch (e) {} }
  function startSession(token, me, wajibGanti) {
    setToken(token); S.me = me;
    if (wajibGanti) { show('ganti'); setTimeout(function () { $('#g-lama').focus(); }, 50); return; }
    enterApp();
  }
  function enterApp() {
    show('app');
    $('[data-me-nama]').textContent = S.me.nama;
    $('[data-me-role]').textContent = S.me.role === 'admin' ? 'Administrator' : 'Petugas Aspirasi';
    const ava = $('[data-me-ava]'); if (ava) ava.textContent = String(S.me.nama || S.me.username || 'A').trim().charAt(0).toUpperCase() || 'A';
    renderNav();
    if (!location.hash) location.hash = '#/dashboard'; else route();
    refreshCounts();
  }

  /* ---------- Navigasi ---------- */
  function renderNav() {
    $('[data-side-nav]').innerHTML = MENU.filter(function (m) { return !m.roles || m.roles.indexOf(S.me.role) > -1; }).map(function (m) {
      if (m.grp) return '<div class="grp">' + esc(m.grp) + '</div>';
      return '<a class="side-link" href="#/' + m.id + '" data-nav="' + m.id + '">' + icon(m.icon) + esc(m.label) + (m.badge ? '<span class="badge" data-badge="' + m.badge + '" hidden>0</span>' : '') + '</a>';
    }).join('');
  }
  async function refreshCounts() {
    try {
      const r = await call('admin.dashboard');
      S.counts = r.data;
      $$('[data-badge]').forEach(function (b) { const n = r.data[b.dataset.badge] || 0; b.textContent = n; b.hidden = !n; });
      return r.data;
    } catch (e) { return null; }
  }
  function setSide(open) {
    $('#side').classList.toggle('is-open', open); $('[data-side-backdrop]').classList.toggle('is-open', open);
    $('[data-side-toggle]').setAttribute('aria-expanded', String(open));
  }
  function route() {
    if (!S.me) return;
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    let id = parts[0] || 'dashboard';
    if (!can(id)) id = 'dashboard';
    const m = MENU.find(function (x) { return x.id === id; });
    $$('[data-nav]').forEach(function (a) { if (a.dataset.nav === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('[data-title]').textContent = m.label;
    document.title = m.label + ' · Panel Aspirasi';
    setSide(false);
    // ganti elemen konten agar listener & proses async view sebelumnya tidak bocor
    const old = $('[data-content]'), c = old.cloneNode(false);
    old.replaceWith(c);
    c.innerHTML = '<div class="card"><div class="skeleton" style="border:0;padding:0"><div class="sk w40"></div><div class="sk"></div><div class="sk w80"></div><div class="sk w60"></div></div></div>';
    (VIEWS[id] || VIEWS.dashboard)(c, parts.slice(1)).catch(function (err) {
      c.innerHTML = A.stateBox('error', 'Gagal memuat', err.message, '<button class="btn btn-sm" type="button" data-retry>Coba lagi</button>');
      const b = $('[data-retry]', c); b && b.addEventListener('click', route);
    });
    window.scrollTo(0, 0);
  }

  /* ---------- Helper UI ---------- */
  function seg(name, options, value) {
    return '<div class="seg" role="group" aria-label="' + esc(name) + '">' + options.map(function (o) {
      return '<button type="button" data-seg="' + esc(o.v) + '" aria-pressed="' + (o.v === value) + '">' + esc(o.l) + (o.n != null ? ' <span class="count' + (Number(o.n) ? '' : ' is-zero') + '">' + fmt(o.n) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function opts(list, value, placeholder) {
    return (placeholder !== undefined ? '<option value="">' + esc(placeholder) + '</option>' : '') + list.map(function (x) {
      const v = typeof x === 'object' ? x.v : x, l = typeof x === 'object' ? x.l : x;
      return '<option value="' + esc(v) + '"' + (String(v) === String(value) ? ' selected' : '') + '>' + esc(l) + '</option>';
    }).join('');
  }
  function pager(d, onGo) {
    if (d.pages <= 1) return '';
    return '<div class="pager"><span>Hal. ' + d.page + ' / ' + d.pages + ' · ' + fmt(d.total) + ' data</span>' +
      '<button class="btn btn-sm" type="button" data-pg="' + (d.page - 1) + '"' + (d.page <= 1 ? ' disabled' : '') + '>' + icon('chevron-left') + '</button>' +
      '<button class="btn btn-sm" type="button" data-pg="' + (d.page + 1) + '"' + (d.page >= d.pages ? ' disabled' : '') + '>' + icon('chevron-right') + '</button></div>';
  }
  function modBadge(m) { return A.statusBadge(m === 'Terbit' ? 'Selesai' : m).replace('>Selesai<', '>Terbit<'); }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(function (resolve) {
      const m = A.Modal.create('modal-confirm', { title: 'Konfirmasi', size: 'sm', foot: true });
      $('.modal-body', m).innerHTML = '<h3 style="font-size:1.2rem;font-weight:800">' + esc(title) + '</h3><p class="muted">' + esc(text) + '</p>';
      $('.modal-foot', m).innerHTML = '<button class="btn" type="button" data-no>Batal</button><button class="btn ' + (danger ? 'btn-dark' : 'btn-primary') + '" type="button" data-yes>' + esc(okLabel || 'Ya') + '</button>';
      let done = false;
      $('[data-yes]', m).onclick = function () { done = true; A.Modal.close(m); resolve(true); };
      $('[data-no]', m).onclick = function () { A.Modal.close(m); };
      A.Modal.open(m, function () { if (!done) resolve(false); });
    });
  }
  function download(name, text, type) {
    const blob = new Blob([text], { type: type || 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function csv(rows, cols) {
    const q = function (v) { v = v == null ? '' : String(v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return '\ufeff' + cols.map(function (c) { return q(c.l); }).join(',') + '\n' + rows.map(function (r) { return cols.map(function (c) { return q(typeof c.k === 'function' ? c.k(r) : r[c.k]); }).join(','); }).join('\n');
  }
  async function cats() { if (!S.cache.cats) { const r = await call('admin.kategori.list'); S.cache.cats = r.data; } return S.cache.cats; }
  function formData(form) {
    const o = {};
    $$('[name]', form).forEach(function (el) {
      if (el.type === 'checkbox') o[el.name] = el.checked;
      else if (el.type === 'number') o[el.name] = el.value === '' ? '' : Number(el.value);
      else o[el.name] = el.value;
    });
    return o;
  }

  /* =========================================================
     VIEWS
     ========================================================= */
  const VIEWS = {};

  /* ---------- Dashboard ---------- */
  VIEWS.dashboard = async function (c) {
    const d = await refreshCounts();
    if (!d) throw new Error('Tidak dapat memuat ringkasan.');
    const s = d.stats, max = Math.max.apply(null, d.tren.map(function (t) { return t.jumlah; }).concat([1]));
    const today = d.tren[d.tren.length - 1].tanggal;
    c.innerHTML =
      '<div class="kpis">' +
        '<a class="box kpi' + (d.menunggu ? ' is-alert' : '') + '" href="#/aspirasi">' + icon('clock') + '<b>' + fmt(d.menunggu) + '</b><span>Menunggu moderasi</span></a>' +
        '<a class="box kpi' + (d.komentarMenunggu ? ' is-alert' : '') + '" href="#/komentar">' + icon('message') + '<b>' + fmt(d.komentarMenunggu) + '</b><span>Komentar menunggu</span></a>' +
        '<div class="box kpi">' + icon('sticky') + '<b>' + fmt(s.total) + '</b><span>Aspirasi terbit</span></div>' +
        '<div class="box kpi">' + icon('inbox') + '<b>' + fmt(s.hariIni) + '</b><span>Masuk hari ini</span></div>' +
        '<div class="box kpi" style="background:var(--blue)">' + icon('zap') + '<b>' + fmt(s.ditindaklanjuti) + '</b><span>Ditindaklanjuti</span></div>' +
        '<div class="box kpi" style="background:var(--green)">' + icon('check') + '<b>' + fmt(s.selesai) + '</b><span>Selesai</span></div>' +
        (S.me.role === 'admin' ? '<a class="box kpi' + (d.anggotaMenunggu ? ' is-alert' : '') + '" href="#/anggota">' + icon('id-card') + '<b>' + fmt(d.anggotaMenunggu) + '</b><span>Pendaftar menunggu</span></a>' : '') +
        (d.org ? '<div class="box kpi" style="background:var(--yellow-2)">' + icon('users') + '<b>' + fmt(d.org.anggota) + '</b><span>Anggota aktif</span></div><div class="box kpi">' + icon('calendar') + '<b>' + fmt(d.org.kegiatan) + '</b><span>Kegiatan</span></div>' : '') +
      '</div>' +
      '<div class="grid-2">' +
        '<section class="card"><div class="card-head"><h2>Aspirasi masuk 14 hari</h2><span class="muted-sm">Termasuk yang menunggu moderasi</span></div>' +
          '<div class="vbars" role="img" aria-label="Grafik jumlah aspirasi masuk per hari">' + d.tren.map(function (t) {
            return '<div class="vbar' + (t.tanggal === today ? ' is-today' : '') + '" title="' + esc(A.fmtDate(t.tanggal)) + ': ' + t.jumlah + ' aspirasi"><em>' + (t.jumlah || '') + '</em><i style="height:' + (t.jumlah / max * 100) + '%"></i></div>';
          }).join('') + '</div>' +
          '<div class="vlabels">' + d.tren.map(function (t, i) { return '<span>' + (i % 2 === 1 || i === d.tren.length - 1 ? esc(t.tanggal.slice(8) + '/' + t.tanggal.slice(5, 7)) : '') + '</span>'; }).join('') + '</div></section>' +
        '<section class="card"><div class="card-head"><h2>Status tindak lanjut</h2></div><div class="stack-bar" data-stack></div><ul class="legend" data-legend></ul></section>' +
      '</div>' +
      '<div class="grid-2"><section class="card"><div class="card-head"><h2>Sebaran wilayah</h2></div><div class="hbars" data-chart-wilayah></div></section>' +
      '<section class="card"><div class="card-head"><h2>Kategori</h2></div><div class="hbars" data-chart-kategori></div></section></div>' +
      '<section><div class="card-head"><h2 style="font-size:var(--fs-lg);font-weight:800;text-transform:uppercase">Aspirasi terbaru</h2><a class="btn btn-sm" href="#/aspirasi/semua">Lihat semua ' + icon('arrow-right') + '</a></div>' + aspTable(d.terbaru) + '</section>';
    A.Widgets.renderCharts(Object.assign({}, s, { perKategori: s.perKategori }));
    bindAspRows(c);
  };

  /* ---------- Aspirasi ---------- */
  function aspTable(items) {
    if (!items || !items.length) return '<div class="card admin-empty">Tidak ada aspirasi.</div>';
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Pengirim</th><th>Aspirasi</th><th>Moderasi</th><th>Status</th><th>Dukungan</th></tr></thead><tbody>' +
      items.map(function (a) {
        return '<tr class="is-click" data-asp="' + esc(a.id) + '" tabindex="0"><td class="nowrap"><b>' + esc(A.fmtDate(a.tanggal)) + '</b><div class="muted-sm">' + esc(a.id) + '</div></td>' +
          '<td><b>' + esc(a.anonim ? 'Anonim' : a.nama) + '</b><div class="muted-sm">' + esc(a.kota) + (a.usia ? ' · ' + esc(a.usia) + ' th' : '') + '</div></td>' +
          '<td><span class="tag" style="background:' + A.catColor(a.kategori) + ';margin-bottom:4px">' + esc(a.kategori) + '</span>' + (a.flag && !/^terbit:/.test(a.flag) ? ' <span class="flag">' + icon('alert') + esc(String(a.flag).replace(/,?\s*terbit:[\d-]+/, '')) + '</span>' : '') + (a.sorot ? ' <span class="tag">★ Sorot</span>' : '') +
          '<div class="clip">' + esc(a.isi) + '</div></td>' +
          '<td>' + modBadge(a.moderasi) + '</td><td>' + A.statusBadge(a.status) + '</td><td class="nowrap">' + icon('thumbs-up') + ' ' + fmt(a.dukungan) + ' · ' + icon('message') + ' ' + fmt(a.komentar) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function bindAspRows(root, onChange) {
    root.addEventListener('click', function (e) { const tr = e.target.closest('[data-asp]'); if (tr) openAsp(tr.dataset.asp, onChange); });
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter') { const tr = e.target.closest('[data-asp]'); if (tr) openAsp(tr.dataset.asp, onChange); } });
  }

  VIEWS.aspirasi = async function (c, args) {
    const st = { moderasi: args[0] === 'semua' ? '' : 'Menunggu', status: '', kategori: '', kota: '', q: '', sort: 'terbaru', page: 1 };
    const categories = await cats();
    c.innerHTML = '<div class="toolbar" data-segwrap></div>' +
      '<div class="toolbar">' +
        '<div class="search">' + icon('search') + '<input class="input" type="search" placeholder="Cari isi, nama, ID…" data-f="q" aria-label="Cari"></div>' +
        '<select class="select" data-f="status" aria-label="Status">' + opts(A.STATUSES, '', 'Semua status') + '</select>' +
        '<select class="select" data-f="kategori" aria-label="Kategori">' + opts(categories.map(function (k) { return k.nama; }), '', 'Semua kategori') + '</select>' +
        '<select class="select" data-f="kota" aria-label="Kota">' + opts(A.WILAYAH, '', 'Semua kota') + '</select>' +
        '<select class="select" data-f="sort" aria-label="Urutan">' + opts([{ v: 'terbaru', l: 'Terbaru' }, { v: 'populer', l: 'Terpopuler' }], 'terbaru') + '</select>' +
      '</div><div data-list></div>';
    const list = $('[data-list]', c);
    function segs() {
      $('[data-segwrap]', c).innerHTML = seg('Moderasi', [{ v: 'Menunggu', l: 'Menunggu', n: S.counts.menunggu }, { v: 'Terbit', l: 'Terbit' }, { v: 'Ditolak', l: 'Ditolak' }, { v: '', l: 'Semua' }], st.moderasi);
    }
    async function load() {
      list.innerHTML = '<div class="card"><div class="sk w60"></div></div>';
      const r = await call('admin.aspirasi.list', st);
      list.innerHTML = aspTable(r.data.items) + pager(r.data);
    }
    segs();
    c.addEventListener('click', function (e) {
      const sb = e.target.closest('[data-seg]'); if (sb) { st.moderasi = sb.dataset.seg; st.page = 1; segs(); load().catch(function (er) { A.toast(er.message, 'error'); }); }
      const pb = e.target.closest('[data-pg]'); if (pb) { st.page = Number(pb.dataset.pg); load(); }
    });
    const run = A.debounce(function () { st.page = 1; load().catch(function (er) { A.toast(er.message, 'error'); }); }, 300);
    $$('[data-f]', c).forEach(function (el) { el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', function () { st[el.dataset.f] = el.value.trim(); run(); }); });
    bindAspRows(c, function () { refreshCounts().then(segs); load(); });
    await load();
  };

  async function openAsp(id, onChange) {
    const m = A.Modal.create('modal-asp', { title: 'Kelola Aspirasi' });
    const body = $('.modal-body', m);
    body.innerHTML = '<div class="skeleton"><div class="sk w60"></div><div class="sk"></div><div class="sk w80"></div></div>';
    A.Modal.open(m);
    const [r, categories] = await Promise.all([call('admin.aspirasi.detail', { id: id }), cats()]).catch(function (err) { body.innerHTML = A.stateBox('error', 'Gagal memuat', err.message); return []; });
    if (!r) return;
    const a = r.data.item, isAdmin = S.me.role === 'admin';
    body.innerHTML =
      '<div class="detail-card" style="--card-bg:' + A.catColor(a.kategori) + '"><div class="detail-meta"><span class="tag">' + esc(a.id) + '</span>' + modBadge(a.moderasi) + A.statusBadge(a.status) + (a.flag && !/^terbit:/.test(a.flag) ? '<span class="flag">' + icon('alert') + esc(String(a.flag).replace(/,?\s*terbit:[\d-]+/, '')) + '</span>' : '') + '</div>' +
        '<p class="text" style="font-size:1.05rem">' + esc(a.isi) + '</p>' +
        '<dl class="info-list"><dt>Pengirim</dt><dd>' + esc(a.anonim ? 'Anonim (identitas tidak disimpan)' : a.nama) + '</dd><dt>Usia</dt><dd>' + esc(a.usia || '-') + '</dd><dt>Wilayah</dt><dd>' + esc(a.kota) + '</dd><dt>Masuk</dt><dd>' + esc(A.fmtDate(a.tanggal, true)) + '</dd><dt>Kode lacak</dt><dd>' + esc(a.kode) + '</dd><dt>Dukungan</dt><dd>' + fmt(a.dukungan) + ' · ' + fmt(a.komentar) + ' komentar</dd>' + (a.alasan ? '<dt>Alasan tolak</dt><dd>' + esc(a.alasan) + '</dd>' : '') + '</dl></div>' +

      '<div class="action-box"><h3>' + icon('shield') + ' Moderasi publikasi</h3><div class="panel-actions">' +
        (a.moderasi !== 'Terbit' ? '<button class="btn btn-primary btn-sm" type="button" data-mod="Terbit">' + icon('check') + ' Terbitkan</button>' : '') +
        (a.moderasi !== 'Ditolak' ? '<button class="btn btn-sm" type="button" data-mod="Ditolak">' + icon('x') + ' Tolak</button>' : '') +
        (a.moderasi !== 'Menunggu' ? '<button class="btn btn-sm btn-ghost" type="button" data-mod="Menunggu">Kembalikan ke antrean</button>' : '') +
      '</div><div class="field" data-alasan hidden><label for="m-alasan">Alasan tidak diterbitkan (terlihat oleh pengirim saat melacak)</label><input class="input" id="m-alasan" maxlength="200" placeholder="mis. Memuat data pribadi / di luar konteks"><button class="btn btn-dark btn-sm" type="button" data-tolak-ok style="justify-self:start;margin-top:6px">Simpan penolakan</button></div></div>' +

      '<form class="action-box" data-status-form><h3>' + icon('flag') + ' Perbarui status tindak lanjut</h3>' +
        '<div class="form-grid"><div class="field"><label for="m-status">Status</label><select class="select" id="m-status" name="status">' + opts(A.STATUSES, a.status) + '</select></div>' +
        '<div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" name="tampilkanNama"><span>Tampilkan nama saya di riwayat publik</span></label></div>' +
        '<div class="field full"><label for="m-catatan">Catatan perkembangan (publik) *</label><textarea class="textarea" id="m-catatan" name="catatan" maxlength="500" required placeholder="Jelaskan apa yang sudah/akan dilakukan…" style="min-height:90px"></textarea></div></div>' +
        '<button class="btn btn-primary btn-sm" type="submit" style="justify-self:start"><span class="spinner"></span>Simpan status</button></form>' +

      '<form class="action-box" data-edit-form><h3>' + icon('edit') + ' Klasifikasi</h3><div class="form-grid">' +
        '<div class="field"><label for="m-kat">Kategori</label><select class="select" id="m-kat" name="kategori">' + opts(categories.map(function (k) { return k.nama; }), a.kategori) + '</select></div>' +
        '<div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" name="sorot"' + (a.sorot ? ' checked' : '') + '><span>Jadikan aspirasi sorotan (tampil di Suara Muda)</span></label></div></div>' +
        '<div class="panel-actions"><button class="btn btn-sm" type="submit"><span class="spinner"></span>Simpan</button>' + (isAdmin ? '<button class="btn btn-sm btn-ghost" type="button" data-hapus style="margin-left:auto;color:#B4232A">' + icon('trash') + ' Hapus permanen</button>' : '') + '</div></form>' +

      '<section><h3 class="block-title">' + icon('history') + ' Riwayat</h3>' + A.historyList(r.data.riwayat) + '</section>' +
      '<section><h3 class="block-title">' + icon('message') + ' Komentar (' + r.data.komentar.length + ')</h3>' + (r.data.komentar.length ? '<div class="comments">' + r.data.komentar.map(function (k) { return '<div class="comment"><b>' + esc(k.nama) + '</b><time>' + esc(A.timeAgo(k.tanggal)) + '</time> ' + modBadge(k.moderasi) + '<p>' + esc(k.isi) + '</p></div>'; }).join('') + '</div>' : '<p class="muted">Belum ada komentar.</p>') + '</section>';

    const done = function (res) { A.toast(res.message, 'success'); onChange && onChange(); openAsp(id, onChange); };
    const fail = function (err) { A.toast(err.message, 'error'); };
    $$('[data-mod]', body).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.mod === 'Ditolak') { $('[data-alasan]', body).hidden = false; $('#m-alasan').focus(); return; }
        b.disabled = true;
        call('admin.aspirasi.moderasi', { id: id, moderasi: b.dataset.mod }).then(done, fail).finally(function () { b.disabled = false; });
      });
    });
    $('[data-tolak-ok]', body).addEventListener('click', function () {
      call('admin.aspirasi.moderasi', { id: id, moderasi: 'Ditolak', alasan: $('#m-alasan').value.trim() }).then(done, fail);
    });
    $('[data-status-form]', body).addEventListener('submit', function (e) {
      e.preventDefault(); const f = e.target, btn = f.querySelector('button'); btn.classList.add('is-loading');
      call('admin.aspirasi.status', { id: id, status: f.status.value, catatan: f.catatan.value.trim(), tampilkanNama: f.tampilkanNama.checked }).then(done, fail).finally(function () { btn.classList.remove('is-loading'); });
    });
    $('[data-edit-form]', body).addEventListener('submit', function (e) {
      e.preventDefault(); const f = e.target;
      call('admin.aspirasi.update', { id: id, kategori: f.kategori.value, sorot: f.sorot.checked }).then(done, fail);
    });
    const h = $('[data-hapus]', body);
    h && h.addEventListener('click', async function () {
      if (!(await confirmBox('Hapus aspirasi ini?', 'Aspirasi akan dihapus permanen dari database dan tidak dapat dikembalikan. Pertimbangkan “Tolak” bila hanya ingin menyembunyikannya.', 'Hapus permanen', true))) return;
      call('admin.aspirasi.hapus', { id: id }).then(function (res) { A.toast(res.message, 'success'); A.Modal.close('modal-asp'); onChange && onChange(); }, fail);
    });
  }

  /* ---------- Komentar ---------- */
  VIEWS.komentar = async function (c) {
    const st = { moderasi: 'Menunggu', page: 1 };
    c.innerHTML = '<div class="toolbar" data-segwrap></div><div data-list></div>';
    async function load() {
      $('[data-segwrap]', c).innerHTML = seg('Moderasi komentar', [{ v: 'Menunggu', l: 'Menunggu', n: S.counts.komentarMenunggu }, { v: 'Terbit', l: 'Terbit' }, { v: 'Ditolak', l: 'Ditolak' }, { v: '', l: 'Semua' }], st.moderasi);
      const r = await call('admin.komentar.list', st);
      const items = r.data.items;
      $('[data-list]', c).innerHTML = !items.length ? '<div class="card admin-empty">Tidak ada komentar di sini.</div>' :
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Komentar</th><th>Pada aspirasi</th><th>Status</th><th class="col-aksi">Aksi</th></tr></thead><tbody>' + items.map(function (k) {
          return '<tr><td class="nowrap">' + esc(A.fmtDate(k.tanggal, true)) + '</td><td><b>' + esc(k.nama) + '</b><div>' + esc(k.isi) + '</div></td><td><div class="clip muted-sm">' + esc(k.aspirasiIsi) + '</div></td><td>' + modBadge(k.moderasi) + '</td>' +
            '<td class="col-aksi"><div class="acts">' + (k.moderasi !== 'Terbit' ? '<button class="btn btn-sm btn-primary" data-k="' + esc(k.id) + '" data-km="Terbit" title="Terbitkan">' + icon('check') + '</button>' : '') +
            (k.moderasi !== 'Ditolak' ? '<button class="btn btn-sm" data-k="' + esc(k.id) + '" data-km="Ditolak" title="Tolak">' + icon('x') + '</button>' : '') +
            '<button class="btn btn-sm btn-ghost" data-k="' + esc(k.id) + '" data-km="hapus" title="Hapus">' + icon('trash') + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div>' + pager(r.data);
    }
    c.addEventListener('click', async function (e) {
      const sb = e.target.closest('[data-seg]'); if (sb) { st.moderasi = sb.dataset.seg; st.page = 1; return load(); }
      const pb = e.target.closest('[data-pg]'); if (pb) { st.page = Number(pb.dataset.pg); return load(); }
      const b = e.target.closest('[data-k]'); if (!b) return;
      if (b.dataset.km === 'hapus' && !(await confirmBox('Hapus komentar?', 'Komentar akan dihapus permanen.', 'Hapus', true))) return;
      try {
        const r = await call(b.dataset.km === 'hapus' ? 'admin.komentar.hapus' : 'admin.komentar.moderasi', { id: b.dataset.k, moderasi: b.dataset.km });
        A.toast(r.message, 'success'); await refreshCounts(); load();
      } catch (err) { A.toast(err.message, 'error'); }
    });
    await load();
  };

  /* ---------- Laporan ---------- */
  VIEWS.laporan = async function (c) {
    const now = new Date(), first = new Date(now.getFullYear(), now.getMonth(), 1);
    const iso = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    c.innerHTML = '<div class="card no-print"><form class="toolbar" data-lap>' +
      '<div class="field"><label for="dari">Dari</label><input class="input" type="date" id="dari" name="dari" value="' + iso(first) + '"></div>' +
      '<div class="field"><label for="sampai">Sampai</label><input class="input" type="date" id="sampai" name="sampai" value="' + iso(now) + '"></div>' +
      '<div class="field"><label>&nbsp;</label><button class="btn btn-primary" type="submit"><span class="spinner"></span>Tampilkan</button></div>' +
      '<div class="field" style="margin-left:auto"><label>&nbsp;</label><div class="panel-actions"><button class="btn" type="button" data-csv>' + icon('download') + ' Unduh CSV</button><button class="btn" type="button" onclick="window.print()">' + icon('file') + ' Cetak</button></div></div></form></div><div data-out></div>';
    let last = null;
    async function load() {
      const f = $('[data-lap]', c), btn = f.querySelector('button[type="submit"]'); btn.classList.add('is-loading');
      try {
        const r = await call('admin.laporan', { dari: f.dari.value, sampai: f.sampai.value }); last = r.data;
        const d = r.data, total = Number(d.total) || 0;
        const val = function (list, nama) { const x = (list || []).filter(function (y) { return y.nama === nama; })[0]; return x ? Number(x.jumlah) || 0 : 0; };
        const pct = function (n) { return total ? Math.round(n / total * 100) : 0; };
        const tile = function (label, n, ic, note, alert) { return '<div class="card kpi lap-kpi' + (alert ? ' is-alert' : '') + '"><span class="lap-kpi-ico">' + icon(ic) + '</span><b>' + fmt(n) + '</b><span>' + label + '</span>' + (note ? '<small>' + note + '</small>' : '') + '</div>'; };
        const bars = function (t, ic, list, hint) {
          list = (list || []).slice().sort(function (a, b) { return b.jumlah - a.jumlah; });
          const max = Math.max.apply(null, list.map(function (x) { return Number(x.jumlah) || 0; }).concat([1]));
          return '<section class="card lap-box"><div class="card-head"><h2>' + icon(ic) + ' ' + t + '</h2>' + (hint ? '<span class="muted">' + hint + '</span>' : '') + '</div>' +
            (list.length ? '<ul class="lap-rows">' + list.map(function (x) { const n = Number(x.jumlah) || 0; return '<li title="' + esc(x.nama) + ': ' + fmt(n) + ' (' + pct(n) + '%)"><span class="lr-name">' + esc(x.nama || '-') + '</span><span class="lr-track" aria-hidden="true"><i style="width:' + Math.max(n ? 3 : 0, Math.round(n / max * 100)) + '%"></i></span><b class="lr-num">' + fmt(n) + '</b><span class="lr-pct">' + pct(n) + '%</span></li>'; }).join('') + '</ul>'
              : '<p class="muted lap-empty">Tidak ada data pada periode ini.</p>') + '</section>';
        };
        const menunggu = val(d.perModerasi, 'Menunggu');
        $('[data-out]', c).innerHTML =
          '<div class="card lap-head"><div><h2>Laporan Aspirasi</h2><p class="muted">Periode ' + esc(A.fmtDate(f.dari.value)) + ' – ' + esc(A.fmtDate(f.sampai.value)) + '</p></div></div>' +
          '<div class="lap-kpis">' +
            tile('Aspirasi masuk', total, 'inbox', '') +
            tile('Terbit di papan', val(d.perModerasi, 'Terbit'), 'eye', pct(val(d.perModerasi, 'Terbit')) + '% dari total') +
            tile('Menunggu moderasi', menunggu, 'clock', menunggu ? 'Perlu ditinjau' : 'Semua sudah ditinjau', menunggu > 0) +
            tile('Selesai ditindaklanjuti', val(d.perStatus, 'Selesai'), 'check', pct(val(d.perStatus, 'Selesai')) + '% dari total') +
          '</div>' +
          '<div class="grid-2 lap-grid">' + bars('Per status tindak lanjut', 'zap', d.perStatus) + bars('Per moderasi', 'shield', d.perModerasi) + '</div>' +
          '<div class="grid-2 lap-grid">' + bars('Per wilayah', 'map-pin', d.perWilayah) + bars('Per kategori', 'grid', d.perKategori) + '</div>';
      } catch (err) { A.toast(err.message, 'error'); }
      finally { btn.classList.remove('is-loading'); }
    }
    $('[data-lap]', c).addEventListener('submit', function (e) { e.preventDefault(); load(); });
    $('[data-csv]', c).addEventListener('click', function () {
      if (!last) return;
      download('laporan-aspirasi-' + iso(new Date()) + '.csv', csv(last.rows, [{ l: 'ID', k: 'id' }, { l: 'Tanggal', k: function (r) { return A.fmtDate(r.tanggal, true); } }, { l: 'Nama', k: 'nama' }, { l: 'Usia', k: 'usia' }, { l: 'Kota/Kabupaten', k: 'kota' }, { l: 'Kategori', k: 'kategori' }, { l: 'Isi', k: 'isi' }, { l: 'Moderasi', k: 'moderasi' }, { l: 'Status', k: 'status' }, { l: 'Dukungan', k: 'dukungan' }, { l: 'Komentar', k: 'komentar' }]));
    });
    await load();
  };

  /* ---------- CRUD generik (Program, Konten, Kategori) ---------- */
  function crudView(cfg) {
    return async function (c) {
      async function load() {
        const r = await call('admin.' + cfg.type + '.list');
        const items = r.data.slice().sort(cfg.sort || function () { return 0; });
        c.innerHTML = '<div class="card-head"><p class="muted">' + esc(cfg.hint) + '</p><button class="btn btn-primary" type="button" data-add>' + icon('plus') + ' Tambah ' + esc(cfg.noun) + '</button></div>' +
          (items.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + cfg.cols.map(function (k) { return '<th>' + esc(k.l) + '</th>'; }).join('') + '<th class="col-aksi">Aksi</th></tr></thead><tbody>' +
            items.map(function (it) { return '<tr>' + cfg.cols.map(function (k) { return '<td>' + k.r(it) + '</td>'; }).join('') + '<td class="col-aksi"><div class="acts">' + (cfg.extraAct ? cfg.extraAct(it) : '') + '<button class="btn btn-sm" data-edit="' + esc(it.id) + '" aria-label="Ubah">' + icon('edit') + '</button><button class="btn btn-sm btn-ghost" data-del="' + esc(it.id) + '" aria-label="Hapus">' + icon('trash') + '</button></div></td></tr>'; }).join('') +
            '</tbody></table></div>' : '<div class="card admin-empty">Belum ada data.</div>');
        $('[data-add]', c).onclick = function () { edit(null); };
        $$('[data-edit]', c).forEach(function (b) { b.onclick = function () { edit(items.find(function (x) { return x.id === b.dataset.edit; })); }; });
        if (cfg.bind) cfg.bind(c, items);
        if (cfg.toolbar) { const head = $('.card-head', c); head && head.insertAdjacentHTML('beforeend', cfg.toolbar()); cfg.toolbarBind && cfg.toolbarBind(c, load); }
        $$('[data-del]', c).forEach(function (b) {
          b.onclick = async function () {
            const it = items.find(function (x) { return x.id === b.dataset.del; });
            if (!(await confirmBox('Hapus ' + cfg.noun + '?', '“' + (it.judul || it.nama) + '” akan dihapus permanen.', 'Hapus', true))) return;
            try { const res = await call('admin.' + cfg.type + '.hapus', { id: it.id }); A.toast(res.message, 'success'); S.cache.cats = null; load(); } catch (err) { A.toast(err.message, 'error'); }
          };
        });
      }
      async function edit(it) {
        const m = A.Modal.create('modal-crud', { title: '', foot: true });
        $('#modal-crud-title').textContent = (it ? 'Ubah ' : 'Tambah ') + cfg.noun;
        const extra = cfg.needCats ? await cats() : null;
        $('.modal-body', m).innerHTML = '<form class="form-grid" data-crud novalidate>' + cfg.form(it || cfg.defaults, extra) + '</form>';
        if (cfg.onForm) cfg.onForm($('[data-crud]', m), it, load);
        $('.modal-foot', m).innerHTML = '<button class="btn" type="button" data-close>Batal</button><button class="btn btn-primary" type="button" data-save><span class="spinner"></span>Simpan</button>';
        $('[data-save]', m).onclick = async function () {
          const btn = this; btn.classList.add('is-loading');
          try {
            const d = formData($('[data-crud]', m)); if (it) d.id = it.id;
            const res = await call('admin.' + cfg.type + '.simpan', d);
            A.toast(res.message, 'success'); A.Modal.close(m); S.cache.cats = null; load();
            if (cfg.afterSave) cfg.afterSave(res.data, !it);
          } catch (err) { A.toast(err.message, 'error'); }
          finally { btn.classList.remove('is-loading'); }
        };
        A.Modal.open(m);
      }
      await load();
    };
  }
  const WARNA_OPTS = Object.keys(A.WARNA).map(function (k) { return { v: k, l: k }; });
  function f(label, html, full) { return '<div class="field' + (full ? ' full' : '') + '"><label>' + label + '</label>' + html + '</div>'; }
  function inp(name, v, attrs) { return '<input class="input" name="' + name + '" value="' + esc(v == null ? '' : v) + '" ' + (attrs || '') + '>'; }
  function chk(name, v, label) { return '<label class="check"><input type="checkbox" name="' + name + '"' + (v ? ' checked' : '') + '><span>' + label + '</span></label>'; }

  const PKAT_LIST = Object.keys(A.PKAT), KKAT_LIST = Object.keys(A.KKAT);
  function ta(name, v, attrs) { return '<textarea class="textarea" name="' + name + '" ' + (attrs || '') + '>' + esc(v || '') + '</textarea>'; }
  VIEWS.program = crudView({
    type: 'program', noun: 'program', hint: 'Program tampil di halaman Program bila dicentang “Tampilkan”. Centang “Unggulan” agar muncul di bagian Program Unggulan.',
    sort: function (a, b) { return (Number(a.urut) || 0) - (Number(b.urut) || 0); },
    defaults: { kategori: PKAT_LIST[0], status: 'Direncanakan', aktif: true, unggulan: false, urut: 1 },
    cols: [
      { l: 'Program', r: function (p) { return '<b>' + esc(p.judul) + '</b><div class="muted-sm">' + esc(p.pelaksanaan || '') + (p.lokasi ? ' · ' + esc(p.lokasi) : '') + '</div>'; } },
      { l: 'Kategori', r: function (p) { const k = A.PKAT[p.kategori] || {}; return '<span class="tag" style="background:' + (k.warna || '#fff') + '">' + esc(p.kategori) + '</span>'; } },
      { l: 'Status', r: function (p) { return A.badge('program', p.status); } },
      { l: 'Unggulan', r: function (p) { return p.unggulan ? '<span class="yn yn-ya">Ya</span>' : '<span class="yn">Tidak</span>'; } },
      { l: 'Tampil', r: function (p) { return p.aktif ? '<span class="yn yn-ya">Ya</span>' : '<span class="yn">Tidak</span>'; } }
    ],
    form: function (p) {
      return f('Nama program *', inp('judul', p.judul, 'maxlength="100" required'), true) +
        f('Kategori *', '<select class="select" name="kategori">' + opts(PKAT_LIST, p.kategori) + '</select>') +
        f('Status', '<select class="select" name="status">' + opts(['Direncanakan', 'Berlangsung', 'Selesai'], p.status) + '</select>') +
        f('Ringkasan (tampil di kartu)', ta('ringkas', p.ringkas, 'maxlength="240" style="min-height:70px"'), true) +
        f('Deskripsi lengkap', ta('deskripsi', p.deskripsi, 'maxlength="6000" style="min-height:160px"'), true) +
        f('Tujuan (satu baris per poin)', ta('tujuan', p.tujuan, 'maxlength="2000" style="min-height:90px"'), true) +
        f('Sasaran', inp('sasaran', p.sasaran, 'maxlength="200" placeholder="mis. Pemuda usia 17–30 tahun"')) +
        f('Waktu pelaksanaan', inp('pelaksanaan', p.pelaksanaan, 'maxlength="100" placeholder="mis. Feb – Apr 2027"')) +
        f('Lokasi', inp('lokasi', p.lokasi, 'maxlength="100"')) + f('Urutan', inp('urut', p.urut, 'type="number" min="0"')) +
        f('URL foto utama (https://, boleh link Google Drive publik)', inp('gambar', p.gambar, 'maxlength="400" placeholder="https://…"'), true) +
        f('Dokumentasi (satu URL foto per baris)', ta('dokumentasi', p.dokumentasi, 'maxlength="4000" style="min-height:80px" placeholder="https://drive.google.com/file/d/…"'), true) +
        '<div class="full" style="display:flex;gap:18px;flex-wrap:wrap">' + chk('unggulan', p.unggulan, 'Program unggulan') + chk('aktif', p.aktif, 'Tampilkan di situs') + '</div>';
    }
  });
  /* ---------- Bagikan agenda ke grup WhatsApp ---------- */
  async function waStatus(force) {
    if (S.cache.wa && !force) return S.cache.wa;
    try { S.cache.wa = (await call('admin.wa.status')).data; } catch (e) { S.cache.wa = { tokenAda: false }; }
    return S.cache.wa;
  }
  async function shareAgenda(k) {
    const st = await waStatus();
    const m = A.Modal.create('modal-share', { title: 'Bagikan Agenda ke WhatsApp', foot: true });
    const auto = st.tokenAda && st.grupId;
    $('.modal-body', m).innerHTML =
      '<p class="muted" style="margin-bottom:10px">Periksa dan ubah teksnya bila perlu, lalu kirim ke grup WhatsApp anggota.</p>' +
      '<label class="sr-only" for="share-teks">Isi pesan</label><textarea class="textarea share-preview" id="share-teks" maxlength="4000">' + esc(A.agendaText(k, st.siteUrl)) + '</textarea>' +
      '<div class="share-actions">' +
        (auto ? '<button class="btn btn-wa" type="button" data-auto><span class="spinner"></span>' + icon('send') + ' Kirim ke grup ' + esc(st.grupNama || '') + '</button>' : '') +
        '<a class="btn' + (auto ? '' : ' btn-wa') + '" data-wa target="_blank" rel="noopener" href="#">' + icon('whatsapp') + ' Buka WhatsApp & pilih grup</a>' +
        '<button class="btn btn-ghost" type="button" data-copy>' + icon('copy') + ' Salin teks</button>' +
      '</div>' +
      '<p class="wa-note">' + (auto ? 'Tombol hijau mengirim langsung ke grup lewat gateway Fonnte. Tombol lain membuka WhatsApp Anda sendiri.'
        : 'Tombol “Buka WhatsApp” membuka aplikasi WhatsApp Anda; pilih grup anggota lalu tekan kirim. Ingin terkirim otomatis tanpa memilih grup? Atur di <b>Pengaturan → Integrasi WhatsApp</b>.') + '</p>';
    $('.modal-foot', m).innerHTML = '<button class="btn" type="button" data-close>Tutup</button>';
    const ta = $('#share-teks', m), wa = $('[data-wa]', m);
    const sync = function () { wa.href = A.waUrl(ta.value); };
    sync(); ta.addEventListener('input', sync); wa.addEventListener('click', sync);
    $('[data-copy]', m).onclick = function () { A.copyText(ta.value); };
    const b = $('[data-auto]', m);
    if (b) b.onclick = async function () {
      if (!(await confirmBox('Kirim ke grup WhatsApp?', 'Pesan akan langsung terkirim ke grup “' + (st.grupNama || st.grupId) + '” dan dibaca seluruh anggotanya.', 'Kirim'))) return;
      b.classList.add('is-loading');
      try { const res = await call('admin.kegiatan.kirimWa', { id: k.id, pesan: ta.value }); A.toast(res.message, 'success'); A.Modal.close(m); }
      catch (err) { A.toast(err.message, 'error'); } finally { b.classList.remove('is-loading'); }
    };
    A.Modal.open(m);
  }

  VIEWS.kegiatan = crudView({
    extraAct: function (k) { return k.status === 'Dibatalkan' ? '' : '<button class="btn btn-sm btn-wa" type="button" data-share="' + esc(k.id) + '" aria-label="Bagikan ke WhatsApp" title="Bagikan ke grup WhatsApp">' + icon('whatsapp') + '</button>'; },
    bind: function (c, items) { $$('[data-share]', c).forEach(function (b) { b.onclick = function () { shareAgenda(items.find(function (x) { return x.id === b.dataset.share; })); }; }); },
    afterSave: async function (k, baru) {
      if (!k || k.status !== 'Mendatang' || !baru) return;
      if (await confirmBox('Bagikan agenda ini?', 'Kirim “' + k.judul + '” ke grup WhatsApp anggota agar semua anggota terdaftar tahu.', 'Bagikan')) shareAgenda(k);
    },
    type: 'kegiatan', noun: 'kegiatan', hint: 'Status “Mendatang” dengan tanggal hari ini atau setelahnya tampil sebagai Agenda. Galeri: satu URL foto per baris. Video: tautan YouTube.',
    sort: function (a, b) { return String(b.tanggal).localeCompare(String(a.tanggal)); },
    defaults: { kategori: KKAT_LIST[0], status: 'Mendatang', aktif: true, tanggal: A.todayYmd(), kota: 'Kota Ternate' },
    cols: [
      { l: 'Tanggal', r: function (k) { return '<b class="nowrap">' + esc(A.fmtYmd(k.tanggal)) + '</b><div class="muted-sm">' + esc(k.waktu || '') + '</div>'; } },
      { l: 'Kegiatan', r: function (k) { return '<b>' + esc(k.judul) + '</b><div class="muted-sm">' + esc([k.lokasi, k.kota].filter(Boolean).join(', ')) + '</div>'; } },
      { l: 'Kategori', r: function (k) { return '<span class="tag">' + esc(k.kategori) + '</span>'; } },
      { l: 'Status', r: function (k) { return A.badge('kegiatan', k.status); } },
      { l: 'Tampil', r: function (k) { return k.aktif ? '<span class="yn yn-ya">Ya</span>' : '<span class="yn">Tidak</span>'; } }
    ],
    form: function (k) {
      return f('Judul kegiatan *', inp('judul', k.judul, 'maxlength="120" required'), true) +
        f('Kategori *', '<select class="select" name="kategori">' + opts(KKAT_LIST, k.kategori) + '</select>') +
        f('Status', '<select class="select" name="status">' + opts(['Mendatang', 'Terlaksana', 'Dibatalkan'], k.status) + '</select>') +
        f('Tanggal *', inp('tanggal', k.tanggal, 'type="date" required')) + f('Waktu', inp('waktu', k.waktu, 'maxlength="40" placeholder="mis. 09.00 WIT"')) +
        f('Lokasi / tempat', inp('lokasi', k.lokasi, 'maxlength="120"')) +
        f('Kabupaten/kota', '<select class="select" name="kota">' + opts(A.WILAYAH, k.kota, '—') + '</select>') +
        f('Ringkasan', ta('ringkas', k.ringkas, 'maxlength="260" style="min-height:70px"'), true) +
        f('Deskripsi', ta('deskripsi', k.deskripsi, 'maxlength="8000" style="min-height:150px"'), true) +
        f('URL foto sampul (https://)', inp('sampul', k.sampul, 'maxlength="400"'), true) +
        f('Galeri dokumentasi (satu URL per baris)', ta('galeri', k.galeri, 'maxlength="8000" style="min-height:90px"'), true) +
        f('Video YouTube', inp('video', k.video, 'maxlength="300" placeholder="https://youtu.be/…"'), true) +
        '<div class="full" style="display:flex;gap:18px;flex-wrap:wrap">' + chk('unggulan', k.unggulan, 'Sorot kegiatan') + chk('aktif', k.aktif, 'Tampilkan di situs') + '</div>';
    }
  });
  let strItems = [];
  VIEWS.struktur = crudView({
    onForm: function (fm, it, reload) {
      // Kolom "Nama bidang" hanya tampil bila Kelompok = Bidang, agar nama bidang tidak terbuang diam-diam
      const kel = fm.kelompok, bidWrap = $('[data-bid-wrap]', fm);
      function syncKel() { const isB = kel.value === 'Bidang'; bidWrap.hidden = !isB; fm.bidang.required = isB; }
      kel.addEventListener('change', syncKel); syncKel();
      const file = $('#pf-file', fm), prev = $('[data-pf-prev]', fm), st = $('[data-pf-st]', fm), url = fm.foto, del = $('[data-pf-del]', fm), lbl = $('[data-pf-lbl]', fm);
      const save = fm.closest('.modal').querySelector('[data-save]');
      function show(u) { prev.innerHTML = u ? '<img src="' + esc(A.imgUrl(u)) + '" alt="">' : icon('user') + '<small>1 : 1</small>'; prev.classList.toggle('has-img', !!u); del.hidden = !u; lbl.textContent = u ? 'Ganti foto' : 'Unggah foto'; }
      show(url.value);
      url.addEventListener('change', function () { show(url.value.trim()); });
      del.onclick = function () { url.value = ''; show(''); st.textContent = 'Foto akan dilepas dari data pengurus dan dipindah ke Sampah Drive saat Anda menekan Simpan.'; st.className = 'foto-status'; };
      file.addEventListener('change', async function () {
        const fl = file.files && file.files[0]; if (!fl) return;
        st.textContent = 'Memperkecil foto…'; st.className = 'foto-status'; if (save) save.disabled = true;
        try {
          const r = await A.prosesFoto(fl, { w: 600, h: 600, atas: 0.25, minW: 200, minH: 200 });
          prev.innerHTML = '<img src="' + r.dataUrl + '" alt="">'; prev.classList.add('has-img');
          st.textContent = 'Mengunggah (' + r.kb + ' KB)…';
          const res = await call('admin.upload.foto', { data: r.dataUrl, nama: fm.nama.value.trim(), strukturId: it && it.id ? it.id : '' });
          url.value = res.data.url; show(res.data.url);
          if (res.data.tersimpan && reload) reload();
          if (res.data.publik === false) { st.textContent = '⚠ ' + res.message; st.className = 'foto-status is-warn'; }
          else if (res.data.tersimpan) { st.textContent = '✓ Foto tersimpan ke data pengurus. Foto lama dipindah ke Sampah Drive.'; st.className = 'foto-status is-ok'; }
          else { st.textContent = '✓ Foto terunggah. Tekan Simpan untuk menyimpan data pengurus baru ini.'; st.className = 'foto-status is-ok'; }
        } catch (err) { st.textContent = err.message; st.className = 'foto-status is-err'; show(url.value); }
        finally { file.value = ''; if (save) save.disabled = false; }
      });
    },
    toolbar: function () { return '<div class="panel-actions"><button class="btn" type="button" data-bersih-foto title="Pindahkan foto di Drive yang tidak dipakai pengurus mana pun ke Sampah">' + icon('trash') + ' Bersihkan foto tak terpakai</button><button class="btn" type="button" data-kta>' + icon('id-card') + ' Susun nomor KTA</button></div>'; },
    toolbarBind: function (c, reload) {
      $('[data-kta]', c).onclick = function () { susunKta(reload); };
      $('[data-bersih-foto]', c).onclick = async function () {
        if (!(await confirmBox('Bersihkan foto tak terpakai?', 'Foto di folder Foto Pengurus yang tidak dipakai pengurus mana pun (dan diunggah lebih dari 5 menit lalu) dipindah ke Sampah Google Drive. Masih bisa dipulihkan 30 hari.', 'Bersihkan'))) return;
        try { const r = await call('admin.foto.bersihkan'); A.toast(r.message, 'success'); } catch (err) { A.toast(err.message, 'error'); }
      };
    },
    bind: function (c, items) {
      strItems = items;
      // tandai nama pengurus ganda (mis. sisa bug edit lama) agar mudah dirapikan
      const norm = function (n) { return String(n || '').split(',')[0].toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
      const hit = {}; items.forEach(function (it) { const k = norm(it.nama); if (k && !/^\(/.test(it.nama)) hit[k] = (hit[k] || 0) + 1; });
      const dup = items.filter(function (it) { return hit[norm(it.nama)] > 1; });
      dup.forEach(function (it) {
        const b = c.querySelector('[data-edit="' + CSS.escape(it.id) + '"]'); const td = b && b.closest('tr').children[1];
        if (td) td.insertAdjacentHTML('beforeend', ' <span class="tag" style="background:#FFD3C7;font-size:.66rem;padding:1px 6px" title="Nama ini muncul lebih dari sekali — hapus baris yang tidak dipakai">ganda</span>');
      });
      if (dup.length) $('.card-head', c).insertAdjacentHTML('afterend', '<div class="card" style="background:#FFF1F0;padding:12px 14px;margin-bottom:var(--gap)">' + icon('alert') + ' <b>' + dup.length + ' baris pengurus bernama ganda.</b> Biasanya sisa bug edit lama yang membuat baris baru. Hapus baris yang tidak dipakai (🗑), lalu klik <b>Bersihkan foto tak terpakai</b>.</div>');
    },
    type: 'struktur', noun: 'pengurus', hint: 'Urutan tabel = urutan Nomor KTA: Pimpinan Inti dulu, lalu Bidang, masing-masing menurut kolom Urut (angka kecil di atas). Pengurus baru yang Urut-nya dikosongkan otomatis masuk paling bawah. Nomor KTA pengurus disusun ulang otomatis setiap ada perubahan. Di halaman publik, Pimpinan Inti tampil sebagai bagan dan pengurus bidang dikelompokkan per bidang.',
    sort: function (a, b) { return ((a.kelompok === 'Bidang') - (b.kelompok === 'Bidang')) || ((Number(a.urut) || 0) - (Number(b.urut) || 0)); },   // sama dengan urutan nomor KTA
    defaults: { kelompok: 'Bidang', aktif: true, urut: '' },
    cols: [
      { l: 'Foto', r: function (r) { const u = A.imgUrl(r.foto); return '<span class="tbl-ava">' + (u ? '<img src="' + esc(u) + '" alt="" loading="lazy" data-foto-fallback>' : icon('user')) + '</span>'; } },
      { l: 'Nama', r: function (r) { return '<b>' + esc(r.nama) + '</b>'; } },
      { l: 'Jabatan', r: function (r) { return esc(r.jabatan); } },
      { l: 'No. KTA', r: function (r) { return r.noKta ? '<b class="nowrap">' + esc(r.noKta) + '</b>' : '<span class="muted-sm">' + (r.aktif ? 'belum' : '—') + '</span>'; } },
      { l: 'Kelompok', r: function (r) { return '<span class="tag">' + esc(r.kelompok) + '</span>' + (r.bidang ? '<div class="muted-sm">' + esc(r.bidang) + '</div>' : ''); } },
      { l: 'Urut', r: function (r) { return esc(r.urut); } },
      { l: 'Tampil', r: function (r) { return r.aktif ? '<span class="yn yn-ya">Ya</span>' : '<span class="yn">Tidak</span>'; } }
    ],
    form: function (r) {
      return f('Nama pengurus *', inp('nama', r.nama, 'maxlength="80" required'), true) +
        f('Jabatan *', inp('jabatan', r.jabatan, 'maxlength="80" placeholder="mis. Ketua, Sekretaris, Ketua Bidang"')) +
        f('Kelompok', '<select class="select" name="kelompok">' + opts(['Pimpinan Inti', 'Bidang'], r.kelompok) + '</select>') +
        '<div class="field" data-bid-wrap><label>Nama bidang *</label>' + inp('bidang', r.bidang, 'maxlength="80" list="dl-bidang" autocomplete="off" placeholder="Pilih atau ketik bidang baru"') +
          '<datalist id="dl-bidang">' + Object.keys(strItems.reduce(function (o, x) { if (x.kelompok === 'Bidang' && x.bidang) o[x.bidang] = 1; return o; }, {})).map(function (b) { return '<option value="' + esc(b) + '">'; }).join('') + '</datalist></div>' +
        f('Urutan (Urut)', inp('urut', r.urut, 'type="number" min="0" placeholder="Kosongkan = paling bawah"')) +
        '<div class="field full"><label>Foto pengurus (opsional)</label><div class="foto-up">' +
          '<div class="foto-prev is-square" data-pf-prev>' + (r.foto ? '<img src="' + esc(A.imgUrl(r.foto)) + '" alt="">' : icon('user') + '<small>1 : 1</small>') + '</div>' +
          '<div class="foto-info"><p>Unggah foto dari perangkat. Foto otomatis dipotong persegi dan diperkecil (600×600). Saat disimpan, foto lama otomatis dipindah ke Sampah Google Drive.</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn btn-sm" for="pf-file">' + icon('upload') + ' <span data-pf-lbl>' + (r.foto ? 'Ganti foto' : 'Unggah foto') + '</span></label>' +
          '<button class="btn btn-sm btn-ghost" type="button" data-pf-del' + (r.foto ? '' : ' hidden') + '>' + icon('trash') + ' Hapus foto</button></div>' +
          '<input class="sr-only" type="file" id="pf-file" accept="image/jpeg,image/png,image/webp">' +
          '<small class="foto-status" data-pf-st role="status">JPG/PNG/WEBP, maks. 15 MB.</small>' +
          '<details class="pf-url"><summary>atau tempel URL foto</summary>' + inp('foto', r.foto, 'maxlength="400" placeholder="https://…"') + '</details></div></div></div>' +
        '<div class="full">' + chk('aktif', r.aktif, 'Tampilkan di halaman Struktur') + '</div>';
    }
  });
  VIEWS.kategori = crudView({
    type: 'kategori', noun: 'kategori', hint: 'Kategori dipakai di formulir aspirasi dan filter. Kategori yang sudah dipakai tidak bisa diganti namanya — nonaktifkan saja.',
    sort: function (a, b) { return (Number(a.urut) || 0) - (Number(b.urut) || 0); },
    defaults: { warna: 'putih', aktif: true, urut: 9 },
    cols: [
      { l: 'Nama', r: function (k) { return '<b>' + esc(k.nama) + '</b>'; } },
      { l: 'Warna kartu', r: function (k) { return '<span class="tag" style="background:' + (A.WARNA[k.warna] || '#fff') + '">' + esc(k.warna) + '</span>'; } },
      { l: 'Urut', r: function (k) { return esc(k.urut); } },
      { l: 'Aktif', r: function (k) { return k.aktif ? '<span class="yn yn-ya">Ya</span>' : '<span class="yn">Tidak</span>'; } }
    ],
    form: function (k) {
      return f('Nama *', inp('nama', k.nama, 'maxlength="40" required'), true) +
        f('Warna kartu', '<select class="select" name="warna">' + opts(WARNA_OPTS, k.warna) + '</select>') + f('Urutan', inp('urut', k.urut, 'type="number" min="0"')) +
        '<div class="full">' + chk('aktif', k.aktif, 'Aktif (tampil di formulir)') + '</div>';
    }
  });

  /* ---------- Pendaftaran anggota ---------- */
  VIEWS.anggota = async function (c) {
    const st = { status: 'Menunggu', q: '', kota: '', page: 1 };
    const kotaList = A.WILAYAH.filter(function (k) { return k !== 'Luar Maluku Utara'; });
    c.innerHTML = '<div class="toolbar agt-bar"><div class="agt-seg" data-segwrap></div>' +
      '<div class="search">' + icon('search') + '<input class="input" type="search" placeholder="Cari nama, kode, atau no. anggota" data-q aria-label="Cari nama, kode, atau nomor anggota"></div>' +
      '<select class="select agt-kota" data-kota aria-label="Filter kabupaten/kota">' + opts(kotaList, '', 'Semua kota') + '</select></div>' +
      '<div class="agt-sub"><p class="muted-sm">' + icon('lock') + ' NIK, alamat, dan nomor WhatsApp adalah data pribadi — hanya untuk verifikasi dan koordinasi.</p>' +
      '<button class="btn btn-sm" type="button" data-csv title="Unduh daftar yang sedang tampil sebagai CSV (Excel)">' + icon('download') + ' Unduh CSV</button></div><div data-list></div>';
    async function load() {
      const r = await call('admin.anggota.list', st), cn = r.data.counts || {};
      const semua = cn.Semua != null ? cn.Semua : (cn.Menunggu || 0) + (cn.Aktif || 0) + (cn.Ditolak || 0) + (cn.Nonaktif || 0);
      $('[data-segwrap]', c).innerHTML = seg('Status anggota', [{ v: 'Menunggu', l: 'Menunggu', n: cn.Menunggu || 0 }, { v: 'Aktif', l: 'Aktif', n: cn.Aktif || 0 }, { v: 'Ditolak', l: 'Ditolak', n: cn.Ditolak || 0 }, { v: 'Nonaktif', l: 'Nonaktif', n: cn.Nonaktif || 0 }, { v: '', l: 'Semua', n: semua }], st.status);
      const segEl = $('[data-segwrap] .seg', c), segOn = $('[aria-pressed="true"]', segEl); if (segOn && segEl.scrollWidth > segEl.clientWidth) segEl.scrollLeft = Math.max(0, segOn.offsetLeft - 24);   // di HP: tab aktif tetap terlihat
      $('[data-list]', c).innerHTML = !r.data.items.length ? '<div class="card admin-empty">' + (st.q || st.kota ? 'Tidak ada data yang cocok dengan pencarian/filter.' : 'Tidak ada data di sini.') + '</div>' :
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Daftar</th><th>Nama</th><th>Wilayah</th><th>Usia</th><th>Kode / No. Anggota</th><th>Status</th><th class="col-aksi">Aksi</th></tr></thead><tbody>' +
        r.data.items.map(function (a) {
          return '<tr class="is-click" data-agt="' + esc(a.id) + '" tabindex="0"><td class="nowrap">' + esc(A.fmtDate(a.tanggal)) + '</td><td><b>' + esc(a.nama) + '</b>' + (a.adaFoto ? '' : ' <span class="tag" title="Pas foto belum diunggah" style="font-size:.66rem;padding:1px 6px">tanpa foto</span>') + '<div class="muted-sm">' + esc(a.jenisKelamin) + ' · NIK ' + esc(a.nik) + '</div></td><td>' + esc(a.kota) + '</td><td>' + esc(a.umur) + ' th</td>' +
            '<td class="nowrap"><b>' + esc(a.kode) + '</b>' + (a.noAnggota ? '<div class="muted-sm">' + esc(a.noAnggota) + '</div>' : '') + '</td><td>' + A.badge('anggota', a.status) + '</td>' +
            '<td class="col-aksi"><div class="acts"><button class="btn btn-sm" type="button" data-agt-edit="' + esc(a.id) + '" aria-label="Ubah data ' + esc(a.nama) + '" title="Ubah data">' + icon('edit') + '</button>' +
            '<button class="btn btn-sm btn-ghost" type="button" data-agt-del="' + esc(a.id) + '" data-nama="' + esc(a.nama) + '" aria-label="Hapus ' + esc(a.nama) + '" title="Hapus">' + icon('trash') + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div>' + pager(r.data);
    }
    c.addEventListener('click', function (e) {
      const sb = e.target.closest('[data-seg]'); if (sb) { st.status = sb.dataset.seg; st.page = 1; return load(); }
      const pb = e.target.closest('[data-pg]'); if (pb) { st.page = Number(pb.dataset.pg); return load(); }
      const reload = function () { refreshCounts(); load(); };
      const eb = e.target.closest('[data-agt-edit]'); if (eb) return editAgt(eb.dataset.agtEdit, reload);
      const db = e.target.closest('[data-agt-del]'); if (db) return hapusAgt(db.dataset.agtDel, db.dataset.nama, reload);
      const tr = e.target.closest('[data-agt]'); if (tr) openAgt(tr.dataset.agt, reload);
    });
    c.addEventListener('keydown', function (e) { const tr = e.target.closest('[data-agt]'); if (tr && e.key === 'Enter' && !e.target.closest('button')) openAgt(tr.dataset.agt, function () { refreshCounts(); load(); }); });
    $('[data-q]', c).addEventListener('input', A.debounce(function (e) { st.q = e.target.value.trim(); st.page = 1; load(); }, 300));
    $('[data-kota]', c).addEventListener('change', function (e) { st.kota = e.target.value; st.page = 1; load(); });
    $('[data-csv]', c).addEventListener('click', async function () {
      const r = await call('admin.anggota.list', { status: st.status, kota: st.kota, q: st.q, semua: true, size: 5000 });
      download('anggota-ampg-' + (st.status || 'semua').toLowerCase() + (st.kota ? '-' + st.kota.toLowerCase().replace(/[^a-z0-9]+/g, '-') : '') + '.csv', csv(r.data.items, [{ l: 'Kode', k: 'kode' }, { l: 'No. Anggota', k: 'noAnggota' }, { l: 'Status', k: 'status' }, { l: 'Nama', k: 'nama' }, { l: 'NIK', k: function (a) { return "'" + a.nik; } }, { l: 'Tempat Lahir', k: 'tempatLahir' }, { l: 'Tanggal Lahir', k: 'tanggalLahir' }, { l: 'Jenis Kelamin', k: 'jenisKelamin' }, { l: 'Alamat', k: 'alamat' }, { l: 'Domisili', k: 'domisili' }, { l: 'Kab/Kota', k: 'kota' }, { l: 'WhatsApp', k: 'hp' }, { l: 'Email', k: 'email' }, { l: 'Tanggal Daftar', k: function (a) { return A.fmtDate(a.tanggal); } }]));
    });
    await load();
  };
  async function hapusAgt(id, nama, onChange) {
    if (!(await confirmBox('Hapus data pendaftar?', 'Data pribadi ' + nama + ' beserta pas fotonya akan dihapus permanen (mis. atas permintaan yang bersangkutan). Tindakan ini tidak dapat dibatalkan.', 'Hapus permanen', true))) return false;
    try { const r = await call('admin.anggota.hapus', { id: id }); A.toast(r.message, 'success'); onChange && onChange(); return true; }
    catch (err) { A.toast(err.message, 'error'); return false; }
  }
  async function editAgt(id, onChange) {
    const m = A.Modal.create('modal-agt-edit', { title: 'Ubah Data Pendaftar', foot: true });
    const body = $('.modal-body', m), foot = $('.modal-foot', m);
    body.innerHTML = '<div class="skeleton"><div class="sk w60"></div><div class="sk"></div></div>'; foot.innerHTML = '';
    A.Modal.open(m);
    let a;
    try { a = (await call('admin.anggota.detail', { id: id })).data; } catch (err) { body.innerHTML = A.stateBox('error', 'Gagal memuat', err.message); return; }
    const kota = A.WILAYAH.filter(function (k) { return k !== 'Luar Maluku Utara'; });
    body.innerHTML = '<div class="detail-meta" style="margin-bottom:12px">' + A.badge('anggota', a.status) + '<span class="tag">' + esc(a.kode) + '</span>' + (a.noAnggota ? '<span class="tag" style="background:var(--yellow)">' + esc(a.noAnggota) + '</span>' : '') + '</div>' +
      '<form class="form-grid" data-agt-form novalidate>' +
      f('Nama lengkap *', inp('nama', a.nama, 'maxlength="80" autocomplete="off" required'), true) +
      f('NIK *', inp('nik', a.nik, 'inputmode="numeric" maxlength="16" autocomplete="off" required')) +
      f('Jenis kelamin *', '<select class="select" name="jenisKelamin">' + opts(['Laki-laki', 'Perempuan'], a.jenisKelamin) + '</select>') +
      f('Tempat lahir *', inp('tempatLahir', a.tempatLahir, 'maxlength="60" required')) +
      '<div class="field"><label for="ae-lahir">Tanggal lahir *</label><input class="input" id="ae-lahir" name="tanggalLahir" type="date" value="' + esc(a.tanggalLahir) + '" required></div>' +
      f('Alamat sesuai KTP *', '<textarea class="textarea" name="alamat" maxlength="300" rows="3" required>' + esc(a.alamat) + '</textarea>', true) +
      f('Domisili saat ini *', inp('domisili', a.domisili, 'maxlength="120" required')) +
      f('Kabupaten/Kota *', '<select class="select" name="kota">' + opts(kota, a.kota) + '</select>') +
      f('Nomor WhatsApp *', inp('hp', a.hp, 'inputmode="tel" maxlength="16" required')) +
      f('Email', inp('email', a.email, 'type="email" maxlength="120"')) +
      '</form><p class="muted-sm" style="margin-top:10px">' + icon('lock') + ' Perubahan tercatat di Audit Log (tanpa isi data pribadi). Nomor anggota, status, dan pas foto tidak berubah di sini.</p>';
    foot.innerHTML = '<button class="btn" type="button" data-close>Batal</button><button class="btn btn-primary" type="button" data-save><span class="spinner"></span>Simpan perubahan</button>';
    $('[data-save]', m).onclick = async function () {
      const btn = this; btn.classList.add('is-loading');
      try {
        const d = formData($('[data-agt-form]', m)); d.id = id;
        const res = await call('admin.anggota.ubah', d);
        A.toast(res.message, 'success'); A.Modal.close(m); onChange && onChange();
      } catch (err) { A.toast(err.message, 'error'); }
      finally { btn.classList.remove('is-loading'); }
    };
  }
  async function openAgt(id, onChange) {
    const m = A.Modal.create('modal-agt', { title: 'Verifikasi Pendaftar' });
    const body = $('.modal-body', m);
    body.innerHTML = '<div class="skeleton"><div class="sk w60"></div><div class="sk"></div></div>';
    A.Modal.open(m);
    let a;
    try { a = (await call('admin.anggota.detail', { id: id })).data; } catch (err) { body.innerHTML = A.stateBox('error', 'Gagal memuat', err.message); return; }
    const wa = String(a.hp || '').replace(/^0/, '62');
    body.innerHTML = '<div class="detail-card"><div class="detail-meta">' + A.badge('anggota', a.status) + '<span class="tag">' + esc(a.kode) + '</span>' + (a.noAnggota ? '<span class="tag" style="background:var(--yellow)">' + esc(a.noAnggota) + '</span>' : '') + '</div>' +
      '<div class="agt-head"><div class="agt-foto">' + (a.fotoData ? '<img src="' + a.fotoData + '" alt="Pas foto ' + esc(a.nama) + '">' : '<div class="foto-prev" style="width:100%;border:0">' + icon('user') + '<small>Tanpa foto</small></div>') + '</div>' +
      '<div style="display:grid;gap:8px"><h3 style="font-size:1.4rem;font-weight:800">' + esc(a.nama) + '</h3>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
        (a.fotoData ? '<a class="btn btn-sm" download="' + esc((a.noAnggota || a.kode) + ' - ' + a.nama) + '.jpg" href="' + a.fotoData + '">' + icon('download') + ' Unduh</a>' : '') +
        '<label class="btn btn-sm" for="agt-foto-file">' + icon('upload') + (a.fotoData ? ' Ganti foto' : ' Unggah pas foto') + '</label>' +
        (a.fotoData ? '<button class="btn btn-sm btn-ghost" type="button" data-agt-foto-del>' + icon('trash') + ' Hapus foto</button>' : '') +
        '<input class="sr-only" type="file" id="agt-foto-file" accept="image/jpeg,image/png,image/webp"></div>' +
      (a.fotoData ? '' : '<small class="foto-status is-warn">Belum ada pas foto. Pendaftar bisa mengunggah sendiri lewat Cek Status, atau unggah di sini.</small>') +
      (a.status === 'Aktif' ? '<button class="btn btn-sm btn-wa" type="button" data-undang>' + icon('whatsapp') + ' Undang ke grup WhatsApp</button>' : '') + '</div></div>' +
      '<dl class="info-list"><dt>NIK</dt><dd>' + esc(a.nik) + '</dd><dt>TTL</dt><dd>' + esc(a.tempatLahir) + ', ' + esc(A.fmtYmd(a.tanggalLahir)) + ' (' + esc(a.umur) + ' th)</dd><dt>Jenis kelamin</dt><dd>' + esc(a.jenisKelamin) + '</dd>' +
      '<dt>Alamat KTP</dt><dd>' + esc(a.alamat) + '</dd><dt>Domisili</dt><dd>' + esc(a.domisili) + ', ' + esc(a.kota) + '</dd><dt>WhatsApp</dt><dd>' + esc(a.hp) + ' · <a href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener">Hubungi</a></dd><dt>Email</dt><dd>' + esc(a.email || '-') + '</dd>' +
      '<dt>Mendaftar</dt><dd>' + esc(A.fmtDate(a.tanggal, true)) + '</dd>' + (a.diverifikasi ? '<dt>Diverifikasi</dt><dd>' + esc(A.fmtDate(a.diverifikasi, true)) + ' oleh ' + esc(a.verifikator) + '</dd>' : '') + (a.alasan ? '<dt>Keterangan</dt><dd>' + esc(a.alasan) + '</dd>' : '') + '</dl></div>' +
      '<div class="action-box"><h3>' + icon('shield') + ' Keputusan verifikasi</h3><p class="muted-sm">Pastikan data sesuai KTP dan memenuhi syarat (17–40 tahun, berdomisili di Maluku Utara). Nomor anggota dibuat otomatis saat diaktifkan.</p><div class="panel-actions">' +
        (a.status !== 'Aktif' ? '<button class="btn btn-primary btn-sm" type="button" data-st="Aktif">' + icon('check') + ' Verifikasi & Aktifkan</button>' : '') +
        (a.status === 'Menunggu' ? '<button class="btn btn-sm" type="button" data-st="Ditolak">' + icon('x') + ' Tolak</button>' : '') +
        (a.status === 'Aktif' ? '<button class="btn btn-sm" type="button" data-st="Nonaktif">' + icon('lock') + ' Nonaktifkan</button>' : '') +
        (a.status !== 'Menunggu' ? '<button class="btn btn-sm btn-ghost" type="button" data-st="Menunggu">Kembalikan ke antrean</button>' : '') +
      '</div><div class="field" data-alasan hidden><label for="agt-alasan">Keterangan (terlihat oleh pendaftar saat cek status)</label><input class="input" id="agt-alasan" maxlength="200" placeholder="mis. Data KTP tidak sesuai"><button class="btn btn-dark btn-sm" type="button" data-alasan-ok style="justify-self:start;margin-top:6px">Simpan</button></div></div>' +
      '<div class="panel-actions"><button class="btn btn-sm" type="button" data-ubah>' + icon('edit') + ' Ubah data</button><button class="btn btn-sm btn-ghost" type="button" data-hapus style="color:#B4232A">' + icon('trash') + ' Hapus data pendaftar</button></div>';
    let pending = '';
    const save = function (stv, alasan) {
      call('admin.anggota.status', { id: id, status: stv, alasan: alasan || '' }).then(function (r) {
        A.toast(r.message, 'success'); onChange && onChange();
        if (stv === 'Aktif') { r.data.fotoData = a.fotoData; undangGrup(r.data, function () { openAgt(id, onChange); }); }
        else openAgt(id, onChange);
      }, function (err) { A.toast(err.message, 'error'); });
    };
    A.$$('[data-st]', body).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.st === 'Ditolak' || b.dataset.st === 'Nonaktif') { pending = b.dataset.st; $('[data-alasan]', body).hidden = false; $('#agt-alasan').focus(); return; }
        save(b.dataset.st);
      });
    });
    $('[data-alasan-ok]', body).addEventListener('click', function () { save(pending, $('#agt-alasan').value.trim()); });
    const und = $('[data-undang]', body); if (und) und.addEventListener('click', function () { undangGrup(a); });
    $('#agt-foto-file', body).addEventListener('change', async function () {
      const file = this.files && this.files[0]; this.value = ''; if (!file) return;
      try {
        const r = await A.prosesFoto(file, { w: 600, h: 800, atas: 0.3, minW: 240, minH: 320 });
        if (!r.latar.kuning) A.toast('Catatan: latar foto tidak terdeteksi kuning.', 'info');
        const res = await call('admin.anggota.foto', { id: id, data: r.dataUrl }); A.toast(res.message, 'success'); onChange && onChange(); openAgt(id, onChange);
      } catch (err) { A.toast(err.message, 'error'); }
    });
    const fdel = $('[data-agt-foto-del]', body);
    if (fdel) fdel.addEventListener('click', async function () {
      if (!(await confirmBox('Hapus pas foto?', 'Foto ' + a.nama + ' dipindah ke Sampah Google Drive.', 'Hapus foto', true))) return;
      try { const res = await call('admin.anggota.foto', { id: id, hapus: true }); A.toast(res.message, 'success'); onChange && onChange(); openAgt(id, onChange); } catch (err) { A.toast(err.message, 'error'); }
    });
    $('[data-ubah]', body).addEventListener('click', function () { A.Modal.close('modal-agt'); editAgt(id, onChange); });
    $('[data-hapus]', body).addEventListener('click', async function () {
      if (await hapusAgt(id, a.nama, onChange)) A.Modal.close('modal-agt');
    });
  }

  /* ---------- Penomoran KTA: pengurus dulu, lalu anggota ---------- */
  async function susunKta(reload) {
    let cad = '100';
    try { cad = (await call('admin.pengaturan.get')).data.KTA_CADANGAN_PENGURUS || '100'; } catch (e) {}
    const m = A.Modal.create('modal-kta', { title: 'Susun Nomor KTA', foot: true });
    $('.modal-body', m).innerHTML =
      '<div class="detail-card"><p style="margin:0 0 8px">Aturan penomoran <b>AMPG-MU-tahun-urut</b>:</p><ol style="margin:0;padding-left:22px;display:grid;gap:4px;font-size:.92rem;list-style:decimal">' +
        '<li>Nomor pengurus <b>mengikuti urutan tabel Struktur dari atas ke bawah</b>: semua <b>Pimpinan Inti</b> dulu, lalu semua <b>Bidang</b>, masing-masing menurut kolom <b>Urut</b>. Atur kolom Urut untuk mengubah urutan.</li>' +
        '<li>Nomor pengurus <b>disusun ulang otomatis</b> setiap kali data pengurus ditambah, diubah, atau dihapus.</li>' +        '<li><b>Anggota</b> mendapat nomor <b>setelah</b> blok cadangan pengurus, berurutan menurut tanggal verifikasi.</li>' +
        '<li>Pengurus yang juga terdaftar sebagai anggota (nama sama) memakai <b>satu nomor</b> yang sama.</li></ol></div>' +
      '<form class="form-grid" data-kta-form novalidate>' +
        f('Cadangan nomor pengurus (0001 s.d. …)', inp('cad', cad, 'type="number" min="10" max="2000" step="1"')) +
        '<div class="field"><label>&nbsp;</label><p class="muted-sm" style="margin:0">Anggota pertama mendapat nomor <b data-kta-awal>' + (Number(cad) + 1) + '</b>.</p></div>' +
        '<div class="full">' + chk('ulang', false, 'Susun ulang juga nomor anggota yang sudah ada') + '<p class="muted-sm" style="margin:4px 0 0">Centang bila penomoran anggota lama belum mengikuti aturan ini. Anggota yang nomornya berubah perlu mengunduh ulang KTA di halaman E-Card.</p></div>' +
      '</form><div data-kta-hasil></div>';
    $('.modal-foot', m).innerHTML = '<button class="btn" type="button" data-close>Tutup</button><button class="btn btn-primary" type="button" data-kta-go><span class="spinner"></span>Susun nomor</button>';
    const fm = $('[data-kta-form]', m);
    fm.cad.addEventListener('input', function () { $('[data-kta-awal]', m).textContent = (Math.floor(Number(fm.cad.value)) || 0) + 1; });
    $('[data-kta-go]', m).onclick = async function () {
      const b = this, n = Math.floor(Number(fm.cad.value));
      if (!(n >= 10 && n <= 2000)) { A.toast('Cadangan harus 10–2000.', 'error'); return; }
      if (fm.ulang.checked && !(await confirmBox('Susun ulang nomor anggota?', 'Nomor KTA anggota yang sudah terbit bisa berubah. Pastikan anggota diberi tahu untuk mengunduh ulang KTA.', 'Ya, susun ulang', true))) return;
      b.classList.add('is-loading');
      try {
        if (String(n) !== String(cad)) { await call('admin.pengaturan.simpan', { KTA_CADANGAN_PENGURUS: String(n) }); cad = String(n); }
        const r = await call('admin.kta.susun', { ulangAnggota: fm.ulang.checked });
        A.toast(r.message, 'success');
        $('[data-kta-hasil]', m).innerHTML = '<h3 style="font-size:1rem;font-weight:800;margin:14px 0 8px">Hasil penomoran pengurus</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>No. KTA</th><th>Nama</th><th>Jabatan</th></tr></thead><tbody>' +
          r.data.pengurus.map(function (p) { return '<tr><td class="nowrap"><b>' + esc(p.noKta) + '</b></td><td>' + esc(p.nama) + '</td><td>' + esc(p.jabatan) + (p.bidang ? '<div class="muted-sm">' + esc(p.bidang) + '</div>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
        reload && reload();
      } catch (err) { A.toast(err.message, 'error'); }
      finally { b.classList.remove('is-loading'); }
    };
    A.Modal.open(m);
  }

  /* ---------- Undang anggota baru ke grup WhatsApp PD AMPG Malut (tautan + QR) ---------- */
  function qrCanvas(text, px) {
    if (!window.qrcode) return null;
    const q = window.qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), quiet = 4, size = n + quiet * 2, s = Math.max(4, Math.floor((px || 480) / size));
    const cv = document.createElement('canvas'); cv.width = cv.height = size * s;
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = '#171717';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect((c + quiet) * s, (r + quiet) * s, s, s);
    return cv;
  }
  function pesanUndangan(a, link, site) {
    const base = A.siteBase(site);
    return 'Assalamu\'alaikum / Salam sejahtera, *' + a.nama + '* 👋\n\n' +
      'Selamat! Pendaftaran Anda sebagai anggota *Angkatan Muda Partai Golkar (AMPG) Maluku Utara* telah *diverifikasi*.\n\n' +
      '🪪 No. Anggota: *' + (a.noAnggota || '-') + '*\n\n' +
      'Silakan bergabung ke grup WhatsApp resmi *PD AMPG Malut* melalui tautan berikut:\n' + link + '\n\n' +
      'Kartu anggota digital (KTA) dapat diunduh di:\n' + base + 'ecard.html\n(masukkan nomor anggota dan tanggal lahir Anda)\n\nSalam #EnergiMuda 💛';
  }
  async function undangGrup(a, onDone) {
    const m = A.Modal.create('modal-undang', { title: 'Undang ke Grup WhatsApp', foot: true });
    const body = $('.modal-body', m);
    function render(link) {
      if (!link) {
        body.innerHTML = '<div class="detail-card"><p style="margin:0 0 6px"><b>' + esc(a.nama) + '</b> sudah aktif' + (a.noAnggota ? ' dengan nomor <b>' + esc(a.noAnggota) + '</b>' : '') + '. Rekomendasikan anggota baru bergabung ke grup WhatsApp PD AMPG Malut.</p>' +
          '<p class="muted-sm">Tautan undangan grup belum diatur. Di WhatsApp: buka grup → ketuk nama grup → <b>Undang lewat tautan</b> → <b>Salin tautan</b>, lalu tempel di sini.</p>' +
          '<form class="form-grid" data-link-form novalidate>' + f('Tautan undangan grup (https://chat.whatsapp.com/…)', inp('link', '', 'inputmode="url" placeholder="https://chat.whatsapp.com/…" autocomplete="off"'), true) +
          '<div class="full"><button class="btn btn-primary btn-sm" type="submit"><span class="spinner"></span>Simpan tautan</button></div></form></div>';
        $('[data-link-form]', body).addEventListener('submit', async function (e) {
          e.preventDefault(); const v = e.target.link.value.trim(), btn = e.target.querySelector('button');
          if (!/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{10,40}\/?(\?.*)?$/.test(v)) { A.toast('Tautan harus berbentuk https://chat.whatsapp.com/…', 'error'); return; }
          btn.classList.add('is-loading');
          try { const r = await call('admin.pengaturan.simpan', { WA_GRUP_LINK: v }); A.toast('Tautan grup tersimpan.', 'success'); render(r.data.WA_GRUP_LINK || v); }
          catch (err) { A.toast(err.message, 'error'); } finally { btn.classList.remove('is-loading'); }
        });
        return;
      }
      const pesan = pesanUndangan(a, link, a.siteUrl);
      const wa = String(a.hp || '').replace(/[^\d]/g, '').replace(/^0/, '62');
      body.innerHTML = '<p style="margin:0 0 12px"><b>' + esc(a.nama) + '</b> telah diterima' + (a.noAnggota ? ' sebagai anggota <b>' + esc(a.noAnggota) + '</b>' : '') + '. Undang ke grup WhatsApp <b>PD AMPG Malut</b>:</p>' +
        '<div class="inv-wrap"><div class="inv-qr" data-qr aria-label="Kode QR undangan grup"></div>' +
        '<div class="inv-acts">' +
          (wa ? '<a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/' + esc(wa) + '?text=' + encodeURIComponent(pesan) + '">' + icon('whatsapp') + ' Kirim undangan ke WhatsApp ' + esc(a.nama.split(' ')[0]) + '</a>' : '') +
          '<button class="btn" type="button" data-salin-pesan>' + icon('copy') + ' Salin pesan undangan</button>' +
          '<button class="btn" type="button" data-salin-link>' + icon('copy') + ' Salin tautan grup</button>' +
          '<button class="btn" type="button" data-unduh-qr>' + icon('download') + ' Unduh kode QR</button>' +
          '<div class="inv-link">' + esc(link) + '</div>' +
          '<p class="muted-sm" style="margin:0">Kode QR bisa dipindai langsung saat bertemu (misalnya ketika menyerahkan KTA). Ganti tautan di <b>Pengaturan → Integrasi WhatsApp</b> bila grup berubah.</p>' +
        '</div></div>';
      const cv = qrCanvas(link, 480);
      if (cv) $('[data-qr]', body).appendChild(cv); else $('[data-qr]', body).textContent = 'QR tidak tersedia';
      $('[data-salin-pesan]', body).onclick = function () { A.copyText(pesan); };
      $('[data-salin-link]', body).onclick = function () { A.copyText(link); };
      $('[data-unduh-qr]', body).onclick = function () {
        if (!cv) return;
        const out = document.createElement('canvas'), pad = 40, W = cv.width + pad * 2, H = cv.height + pad * 2 + 90;
        out.width = W; out.height = H; const x = out.getContext('2d');
        x.fillStyle = '#FFD629'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.fillRect(pad - 10, pad - 10, cv.width + 20, cv.height + 20);
        x.drawImage(cv, pad, pad); x.fillStyle = '#171717'; x.font = '800 30px sans-serif'; x.textAlign = 'center';
        x.fillText('Grup WhatsApp PD AMPG Malut', W / 2, cv.height + pad + 50); x.font = '600 20px sans-serif'; x.fillText('Pindai untuk bergabung', W / 2, cv.height + pad + 80);
        const l = document.createElement('a'); l.download = 'QR-Grup-WA-PD-AMPG-Malut.png'; l.href = out.toDataURL('image/png'); document.body.appendChild(l); l.click(); l.remove();
      };
    }
    $('.modal-foot', m).innerHTML = '<button class="btn" type="button" data-close>Selesai</button>';
    render(a.waGrupLink || '');
    A.Modal.open(m, onDone || null);
  }

  /* ---------- Pengguna ---------- */
  VIEWS.pengguna = async function (c) {
    async function load() {
      const r = await call('admin.pengguna.list');
      c.innerHTML = '<div class="card-head"><p class="muted"><b>Admin</b>: semua menu. <b>Petugas</b>: moderasi & status aspirasi, komentar, laporan.</p><button class="btn btn-primary" type="button" data-add>' + icon('plus') + ' Tambah pengguna</button></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pengguna</th><th>Peran</th><th>Status</th><th>Login terakhir</th><th class="col-aksi">Aksi</th></tr></thead><tbody>' +
        r.data.map(function (u) {
          return '<tr><td><b>' + esc(u.nama) + '</b><div class="muted-sm">@' + esc(u.username) + '</div></td><td><span class="tag" style="background:' + (u.role === 'admin' ? 'var(--yellow)' : 'var(--blue)') + '">' + esc(u.role) + '</span></td>' +
            '<td>' + (u.aktif ? 'Aktif' : 'Nonaktif') + (u.wajibGanti ? ' <span class="muted-sm">(belum ganti sandi)</span>' : '') + '</td><td class="nowrap">' + esc(u.loginTerakhir ? A.fmtDate(u.loginTerakhir, true) : '—') + '</td>' +
            '<td class="col-aksi"><div class="acts"><button class="btn btn-sm" data-u="' + esc(u.username) + '" aria-label="Ubah">' + icon('edit') + '</button>' + (u.username !== S.me.username ? '<button class="btn btn-sm btn-ghost" data-ud="' + esc(u.username) + '" aria-label="Hapus">' + icon('trash') + '</button>' : '') + '</div></td></tr>';
        }).join('') + '</tbody></table></div>';
      $('[data-add]', c).onclick = function () { form(null); };
      $$('[data-u]', c).forEach(function (b) { b.onclick = function () { form(r.data.find(function (u) { return u.username === b.dataset.u; })); }; });
      $$('[data-ud]', c).forEach(function (b) {
        b.onclick = async function () {
          if (!(await confirmBox('Hapus pengguna @' + b.dataset.ud + '?', 'Akun tidak bisa masuk lagi. Riwayat audit tetap tersimpan.', 'Hapus', true))) return;
          try { const res = await call('admin.pengguna.hapus', { username: b.dataset.ud }); A.toast(res.message, 'success'); load(); } catch (err) { A.toast(err.message, 'error'); }
        };
      });
    }
    function form(u) {
      const m = A.Modal.create('modal-user', { title: '', size: 'sm', foot: true });
      $('#modal-user-title').textContent = u ? 'Ubah pengguna' : 'Tambah pengguna';
      $('.modal-body', m).innerHTML = '<form class="form-grid" data-uf novalidate>' +
        f('Username *', inp('username', u ? u.username : '', 'maxlength="30" autocapitalize="none" ' + (u ? 'readonly' : 'required')), true) +
        f('Nama tampilan', inp('nama', u ? u.nama : '', 'maxlength="60"'), true) +
        f('Peran', '<select class="select" name="role">' + opts([{ v: 'petugas', l: 'Petugas aspirasi' }, { v: 'admin', l: 'Administrator' }], u ? u.role : 'petugas') + '</select>', true) +
        f(u ? 'Reset kata sandi (kosongkan bila tidak diubah)' : 'Kata sandi awal *', '<input class="input" name="sandi" type="password" autocomplete="new-password" minlength="10"><span class="hint">Minimal 10 karakter berisi huruf & angka. Pengguna wajib menggantinya saat login.</span>', true) +
        '<div class="full">' + chk('aktif', u ? u.aktif : true, 'Akun aktif') + '</div></form>';
      $('.modal-foot', m).innerHTML = '<button class="btn" type="button" data-close>Batal</button><button class="btn btn-primary" type="button" data-save><span class="spinner"></span>Simpan</button>';
      $('[data-save]', m).onclick = async function () {
        const btn = this; btn.classList.add('is-loading');
        try { const res = await call('admin.pengguna.simpan', formData($('[data-uf]', m))); A.toast(res.message, 'success'); A.Modal.close(m); load(); }
        catch (err) { A.toast(err.message, 'error'); } finally { btn.classList.remove('is-loading'); }
      };
      A.Modal.open(m);
    }
    await load();
  };

  /* ---------- Audit ---------- */
  VIEWS.audit = async function (c) {
    const st = { page: 1 };
    async function load() {
      const r = await call('admin.audit.list', st);
      c.innerHTML = '<p class="muted">Catatan setiap login, moderasi, perubahan status, dan perubahan data. Kata sandi tidak pernah dicatat.</p>' +
        (r.data.items.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Objek</th><th>Detail</th></tr></thead><tbody>' +
        r.data.items.map(function (x) { return '<tr><td class="nowrap">' + esc(A.fmtDate(x.tanggal, true)) + '</td><td><b>' + esc(x.user) + '</b><div class="muted-sm">' + esc(x.role) + '</div></td><td><span class="tag">' + esc(x.aksi) + '</span></td><td class="nowrap">' + esc(x.entitas) + '</td><td><div class="clip">' + esc(x.detail) + '</div></td></tr>'; }).join('') +
        '</tbody></table></div>' : '<div class="card admin-empty">Belum ada catatan.</div>') + pager(r.data);
    }
    c.addEventListener('click', function (e) { const pb = e.target.closest('[data-pg]'); if (pb) { st.page = Number(pb.dataset.pg); load(); } });
    await load();
  };

  /* ---------- Pengaturan ---------- */
  VIEWS.pengaturan = async function (c) {
    const r = await call('admin.pengaturan.get'); const s = r.data;
    c.innerHTML = '<form class="card form-grid" data-set novalidate>' +
      '<h2 class="full" style="font-size:var(--fs-lg);font-weight:800;text-transform:uppercase">Moderasi & keamanan</h2>' +
      '<div class="full">' + chk('AUTO_TERBIT', s.AUTO_TERBIT === 'true', 'Terbitkan aspirasi otomatis tanpa moderasi (aspirasi berkata terlarang/bertautan tetap ditahan)') + '</div>' +
      '<div class="full">' + chk('KOMENTAR_AUTO', s.KOMENTAR_AUTO === 'true', 'Terbitkan komentar otomatis tanpa moderasi') + '</div>' +
      f('Maksimal karakter aspirasi', inp('MAKS_KARAKTER', s.MAKS_KARAKTER, 'type="number" min="100" max="2000"')) +
      f('Kata terlarang (pisahkan koma)', '<textarea class="textarea" name="KATA_TERLARANG" style="min-height:70px">' + esc(s.KATA_TERLARANG) + '</textarea>', true) +
      '<h2 class="full" style="font-size:var(--fs-lg);font-weight:800;text-transform:uppercase;margin-top:10px">Beranda & profil organisasi</h2>' +
      f('Nama situs', inp('SITE_NAMA', s.SITE_NAMA, 'maxlength="60"')) + f('Nama organisasi lengkap', inp('ORGANISASI', s.ORGANISASI, 'maxlength="80"')) +
      f('Deskripsi hero beranda', '<textarea class="textarea" name="HERO_SUB" maxlength="300" style="min-height:80px">' + esc(s.HERO_SUB) + '</textarea>', true) +
      f('URL gambar hero pengganti (poster PNG/WebP latar transparan, rasio 1:1, https://). Kosong = poster pengurus bawaan', inp('HERO_FOTO', s.HERO_FOTO, 'placeholder="https://…"'), true) +
      f('Tentang AMPG', '<textarea class="textarea" name="TENTANG" maxlength="1200" style="min-height:90px">' + esc(s.TENTANG) + '</textarea>', true) +
      f('Visi', '<textarea class="textarea" name="VISI" maxlength="600" style="min-height:70px">' + esc(s.VISI) + '</textarea>', true) +
      f('Misi (satu baris per poin)', '<textarea class="textarea" name="MISI" maxlength="1500" style="min-height:110px">' + esc(s.MISI) + '</textarea>', true) +
      f('Peran organisasi', inp('PERAN', s.PERAN, 'maxlength="200"'), true) + f('Periode kepengurusan', inp('PERIODE', s.PERIODE, 'maxlength="20"')) +
      '<h2 class="full" style="font-size:var(--fs-lg);font-weight:800;text-transform:uppercase;margin-top:10px">Kontak & media sosial</h2>' +
      f('WhatsApp sekretariat (62…)', inp('KONTAK_WA', s.KONTAK_WA, 'inputmode="tel"')) + f('Email', inp('KONTAK_EMAIL', s.KONTAK_EMAIL, 'type="email"')) +
      f('Alamat', inp('ALAMAT', s.ALAMAT), true) +
      f('Alamat situs publik (https://…) — dipakai di tautan pesan agenda', inp('SITE_URL', s.SITE_URL, 'placeholder="https://ampgmalut.github.io/portal/"'), true) +
      f('Instagram (https://…)', inp('INSTAGRAM', s.INSTAGRAM)) + f('YouTube (https://…)', inp('YOUTUBE', s.YOUTUBE)) +
      f('TikTok (https://…)', inp('TIKTOK', s.TIKTOK)) + f('X / Twitter (https://…)', inp('X_TWITTER', s.X_TWITTER)) + f('Facebook (https://…)', inp('FACEBOOK', s.FACEBOOK)) +
      '<div class="full"><button class="btn btn-primary" type="submit"><span class="spinner"></span>Simpan pengaturan</button></div></form>' +
      '<section class="card wa-int" data-waint style="margin-top:var(--gap)"></section>';
    renderWaInt($('[data-waint]', c));
    $('[data-set]', c).addEventListener('submit', async function (e) {
      e.preventDefault(); const btn = e.target.querySelector('button[type="submit"]'); btn.classList.add('is-loading');
      try { const res = await call('admin.pengaturan.simpan', formData(e.target)); A.toast(res.message, 'success'); }
      catch (err) { A.toast(err.message, 'error'); } finally { btn.classList.remove('is-loading'); }
    });
  };

  async function renderWaInt(box) {
    const st = await waStatus(true);
    box.innerHTML = '<div class="card-head"><h2 style="font-size:var(--fs-lg);font-weight:800;text-transform:uppercase">' + icon('whatsapp') + ' Integrasi WhatsApp (opsional)</h2>' +
      '<span class="wa-status' + (st.tokenAda && st.grupId ? ' is-on' : '') + '"><i></i>' + (st.tokenAda && st.grupId ? 'Kirim otomatis aktif' : 'Manual (pilih grup sendiri)') + '</span></div>' +
      '<form class="form-grid" data-walink novalidate style="margin-bottom:6px">' + f('Tautan undangan grup WhatsApp anggota (https://chat.whatsapp.com/…) — dipakai saat mengundang anggota yang baru diverifikasi', inp('link', st.grupLink || '', 'inputmode="url" placeholder="https://chat.whatsapp.com/…" autocomplete="off"'), true) +
        '<div class="full"><button class="btn btn-sm btn-primary" type="submit"><span class="spinner"></span>Simpan tautan grup</button></div></form>' +
      '<p class="muted">Tanpa pengaturan ini, agenda tetap bisa dibagikan: tombol WhatsApp di menu Kegiatan membuka WhatsApp Anda dan Anda memilih grupnya. Supaya agenda <b>langsung masuk ke grup</b> tanpa memilih, hubungkan nomor WhatsApp yang sudah menjadi anggota grup ke layanan <b>Fonnte</b> (fonnte.com), lalu tempel token perangkatnya di sini.</p>' +
      '<form class="form-grid" data-watoken novalidate>' +
        f('Token Fonnte' + (st.tokenAda ? ' (tersimpan: ' + esc(st.token) + ')' : ''), '<input class="input" name="nilai" type="password" autocomplete="off" placeholder="' + (st.tokenAda ? 'Kosongkan bila tidak diganti' : 'Tempel token perangkat dari dashboard Fonnte') + '">', true) +
        '<div class="full" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-primary" type="submit"><span class="spinner"></span>Simpan token</button>' + (st.tokenAda ? '<button class="btn btn-ghost" type="button" data-hapus>Hapus token</button>' : '') + '</div></form>' +
      (st.tokenAda ? '<div class="form-grid"><div class="field full"><label>Grup tujuan</label><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">' +
        '<b>' + (st.grupId ? esc(st.grupNama || st.grupId) : '<span class="muted">Belum dipilih</span>') + '</b>' +
        '<button class="btn btn-sm" type="button" data-grup><span class="spinner"></span>' + icon('refresh') + ' Ambil daftar grup</button></div><div data-gruplist></div></div></div>' : '');
    $('[data-walink]', box).addEventListener('submit', async function (e) {
      e.preventDefault(); const v = e.target.link.value.trim(), btn = e.target.querySelector('button');
      if (v && !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{10,40}\/?(\?.*)?$/.test(v)) { A.toast('Tautan harus berbentuk https://chat.whatsapp.com/…', 'error'); return; }
      btn.classList.add('is-loading');
      try { await call('admin.pengaturan.simpan', { WA_GRUP_LINK: v }); A.toast(v ? 'Tautan grup tersimpan.' : 'Tautan grup dihapus.', 'success'); }
      catch (err) { A.toast(err.message, 'error'); } finally { btn.classList.remove('is-loading'); }
    });
    $('[data-watoken]', box).addEventListener('submit', async function (e) {
      e.preventDefault(); const fm = e.target, btn = fm.querySelector('button[type="submit"]');
      if (!fm.nilai.value.trim()) { A.toast('Tempel token Fonnte terlebih dahulu.', 'error'); return; }
      btn.classList.add('is-loading');
      try { const res = await call('admin.rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: fm.nilai.value.trim() }); fm.nilai.value = ''; A.toast(res.message, 'success'); renderWaInt(box); }
      catch (err) { A.toast(err.message, 'error'); } finally { btn.classList.remove('is-loading'); }
    });
    const h = $('[data-hapus]', box);
    if (h) h.onclick = async function () {
      if (!(await confirmBox('Hapus token Fonnte?', 'Kirim otomatis ke grup akan nonaktif. Berbagi manual lewat WhatsApp tetap bisa.', 'Hapus', true))) return;
      try { const res = await call('admin.rahasia.simpan', { kunci: 'FONNTE_TOKEN', nilai: '__HAPUS__' }); A.toast(res.message, 'success'); renderWaInt(box); } catch (err) { A.toast(err.message, 'error'); }
    };
    const g = $('[data-grup]', box);
    if (g) g.onclick = async function () {
      g.classList.add('is-loading');
      try {
        const res = await call('admin.wa.grup');
        $('[data-gruplist]', box).innerHTML = '<div style="display:grid;gap:8px;margin-top:10px">' + res.data.map(function (x) { return '<label class="check"><input type="radio" name="grupwa" value="' + esc(x.id) + '" data-nama="' + esc(x.nama) + '"' + (x.id === st.grupId ? ' checked' : '') + '><span>' + esc(x.nama) + ' <small class="muted">' + esc(x.id) + '</small></span></label>'; }).join('') +
          '<div><button class="btn btn-primary btn-sm" type="button" data-pilih><span class="spinner"></span>Jadikan grup tujuan</button></div></div>';
        $('[data-pilih]', box).onclick = async function () {
          const r = box.querySelector('input[name="grupwa"]:checked'); if (!r) { A.toast('Pilih satu grup.', 'error'); return; }
          this.classList.add('is-loading');
          try { await call('admin.pengaturan.simpan', { WA_GRUP_ID: r.value, WA_GRUP_NAMA: r.dataset.nama }); A.toast('Grup tujuan tersimpan: ' + r.dataset.nama, 'success'); renderWaInt(box); }
          catch (err) { A.toast(err.message, 'error'); this.classList.remove('is-loading'); }
        };
      } catch (err) { A.toast(err.message, 'error'); } finally { g.classList.remove('is-loading'); }
    };
  }

  /* ---------- Akun ---------- */
  VIEWS.akun = async function (c) {
    c.innerHTML = '<form class="card form-grid" data-akun style="max-width:560px" novalidate><h2 class="full" style="font-size:var(--fs-lg);font-weight:800;text-transform:uppercase">Ganti kata sandi</h2>' +
      '<p class="full muted">Masuk sebagai <b>' + esc(S.me.nama) + '</b> (@' + esc(S.me.username) + ', ' + esc(S.me.role) + '). Setelah sandi diganti, sesi di perangkat lain berakhir.</p>' +
      f('Kata sandi saat ini', '<input class="input" name="lama" type="password" autocomplete="current-password">', true) +
      f('Kata sandi baru', '<input class="input" name="baru" type="password" autocomplete="new-password" minlength="10">') +
      f('Ulangi', '<input class="input" name="ulang" type="password" autocomplete="new-password">') +
      '<div class="full"><button class="btn btn-primary" type="submit"><span class="spinner"></span>Simpan</button></div></form>';
    $('[data-akun]', c).addEventListener('submit', async function (e) {
      e.preventDefault(); const fm = e.target;
      if (fm.baru.value !== fm.ulang.value) { A.toast('Ulangi kata sandi baru dengan benar.', 'error'); return; }
      const btn = fm.querySelector('button'); btn.classList.add('is-loading');
      try { const r = await call('auth.gantiSandi', { lama: fm.lama.value, baru: fm.baru.value }); if (r.data && r.data.token) setToken(r.data.token); fm.reset(); A.toast(r.message, 'success'); }
      catch (err) { A.toast(err.message, 'error'); } finally { btn.classList.remove('is-loading'); }
    });
  };

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', async function () {
    initAuth();
    window.addEventListener('hashchange', route);
    $('[data-side-toggle]').addEventListener('click', function () { setSide(!$('#side').classList.contains('is-open')); });
    $('[data-side-backdrop]').addEventListener('click', function () { setSide(false); });
    $('[data-refresh]').addEventListener('click', function () { S.cache = {}; refreshCounts(); route(); });
    let t = ''; try { t = sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
    if (!t) { show('login'); return; }
    S.token = t;
    try { const r = await API.call('auth.me', {}, { token: t }); S.me = r.data.me; if (r.data.wajibGanti) show('ganti'); else enterApp(); }
    catch (e) { logout(true); }
  });

  /* ---------- Ikon mata: tampilkan/sembunyikan kata sandi ---------- */
  function pwEye(root) {
    $$('input[type="password"]:not([data-pw])', root || document).forEach(function (inp) {
      inp.setAttribute('data-pw', '1');
      const wrap = document.createElement('div'); wrap.className = 'pw-wrap';
      inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pw-toggle'; b.setAttribute('aria-label', 'Tampilkan kata sandi'); b.setAttribute('aria-pressed', 'false');
      b.innerHTML = icon('eye');
      b.addEventListener('click', function () {
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        b.innerHTML = icon(show ? 'eye-off' : 'eye');
        b.setAttribute('aria-pressed', String(show));
        b.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
        inp.focus({ preventScroll: true });
        try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) {}
      });
      wrap.appendChild(b);
      const form = inp.form;
      if (form) form.addEventListener('submit', function () { if (inp.type === 'text') b.click(); });
    });
  }
  pwEye(document);
  new MutationObserver(function (ms) { if (ms.some(function (m) { return m.addedNodes.length; })) pwEye(document); }).observe(document.body, { childList: true, subtree: true });
})();
