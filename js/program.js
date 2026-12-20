/* PROGRAM — kategori, pencarian, status, unggulan, detail (?id=) */
(function () {
  'use strict';
  const A = window.App, W = A.Widgets, $ = A.$, $$ = A.$$, esc = A.esc, icon = A.icon;
  const st = { kategori: '', q: '', status: '' };
  let all = [];

  function renderCats() {
    const cats = [''].concat(Object.keys(A.PKAT));
    $('[data-prog-cats]').innerHTML = cats.map(function (k) {
      const m = A.PKAT[k];
      const n = k ? all.filter(function (p) { return p.kategori === k; }).length : all.length;
      return '<button type="button" class="chip" data-kat="' + esc(k) + '" aria-pressed="' + (st.kategori === k) + '">' + (m ? icon(m.icon) : icon('grid')) + esc(k || 'Semua kategori') + ' <span class="muted">(' + n + ')</span></button>';
    }).join('');
  }
  function render() {
    const q = st.q.toLowerCase();
    const list = all.filter(function (p) {
      return (!st.kategori || p.kategori === st.kategori) && (!st.status || p.status === st.status) &&
        (!q || (p.judul + ' ' + p.ringkas + ' ' + (p.sasaran || '') + ' ' + p.kategori).toLowerCase().indexOf(q) > -1);
    });
    const filtering = st.kategori || st.q || st.status;
    const fw = $('[data-featured-wrap]');
    const fl = all.filter(function (p) { return p.unggulan; }).slice(0, 4);
    fw.hidden = !!filtering || !fl.length;
    if (!fw.hidden) { $('[data-featured]').innerHTML = fl.map(W.programCard).join(''); A.observe($('[data-featured]')); }
    $('[data-prog-count]').textContent = '(' + list.length + ')';
    const el = $('[data-programs]');
    el.setAttribute('aria-busy', 'false');
    el.innerHTML = list.length ? list.map(W.programCard).join('') : A.stateBox('search', 'Program tidak ditemukan', 'Coba kategori atau kata kunci lain.');
    A.observe(el);
    const p = new URLSearchParams(); if (st.kategori) p.set('kategori', st.kategori);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }

  async function detail(id) {
    $('[data-list-view]').hidden = true;
    const v = $('[data-detail-view]'); v.hidden = false;
    v.innerHTML = '<div class="skeleton" style="margin-top:20px"><div class="sk w40"></div><div class="sk h30" style="width:70%"></div><div class="sk"></div></div>';
    try {
      const r = await API.call('program.detail', { id: id }), p = r.data;
      const k = A.PKAT[p.kategori] || { icon: 'clipboard', warna: '#FFE98A' };
      document.title = p.judul + ' · Program · AMPG Maluku Utara';
      const fact = function (ic, label, val) { return val ? '<div class="d-fact"><span>' + icon(ic) + '</span><div><small>' + label + '</small><b>' + esc(val) + '</b></div></div>' : ''; };
      v.innerHTML =
        '<nav class="crumb" aria-label="Lokasi"><a href="program.html">' + icon('chevron-left') + ' Semua Program</a><span>/</span><span>' + esc(p.kategori) + '</span></nav>' +
        '<div class="d-hero"><div class="d-cover">' + W.media(p.gambar, k.icon, k.warna, p.judul, A.PSTK[p.kategori] || 'checklist') + '</div>' +
        '<div class="box box-lg d-info"><div class="detail-meta"><span class="k-badge" style="background:' + k.warna + '">' + icon(k.icon) + esc(p.kategori) + '</span>' + A.badge('program', p.status) + '</div>' +
        '<h1>' + esc(p.judul) + '</h1><p class="lead-p">' + esc(p.ringkas) + '</p>' +
        '<div class="d-facts">' + fact('target', 'Sasaran', p.sasaran) + fact('calendar', 'Pelaksanaan', p.pelaksanaan) + fact('map-pin', 'Lokasi', p.lokasi) + '</div>' +
        '<a class="btn btn-primary" href="gabung.html" style="justify-self:start">Ikut Terlibat ' + icon('arrow-right') + '</a></div></div>' +
        '<div class="d-body"><article class="box d-prose"><h2>Deskripsi Program</h2>' + String(p.deskripsi || p.ringkas).split(/\n{2,}/).map(function (x) { return '<p style="white-space:pre-line">' + esc(x) + '</p>'; }).join('') +
        (p.dokumentasi && p.dokumentasi.length ? '<h2>Dokumentasi</h2><div class="gallery" data-gallery>' + p.dokumentasi.map(function (u, i) { return '<button type="button" data-img="' + i + '" aria-label="Buka foto ' + (i + 1) + '"><img src="' + esc(A.imgUrl(u)) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '') +
        '</article><aside class="box side-box"><h3>' + icon('flag') + ' Tujuan</h3>' +
        (p.tujuan && p.tujuan.length ? '<ul class="goal-list">' + p.tujuan.map(function (t) { return '<li>' + icon('check') + '<span>' + esc(t) + '</span></li>'; }).join('') + '</ul>' : '<p class="muted">Tujuan program akan diumumkan.</p>') +
        '<h3 style="margin-top:8px">' + icon('info') + ' Informasi Pelaksanaan</h3><dl class="info-list" style="display:grid;grid-template-columns:max-content 1fr;gap:6px 12px;font-size:.92rem">' +
        '<dt><b>Status</b></dt><dd style="margin:0">' + esc(p.status) + '</dd><dt><b>Waktu</b></dt><dd style="margin:0">' + esc(p.pelaksanaan || '-') + '</dd><dt><b>Lokasi</b></dt><dd style="margin:0">' + esc(p.lokasi || '-') + '</dd><dt><b>Sasaran</b></dt><dd style="margin:0">' + esc(p.sasaran || '-') + '</dd></dl></aside></div>';
      const g = $('[data-gallery]', v);
      g && g.addEventListener('click', function (e) { const b = e.target.closest('[data-img]'); if (b) A.lightbox(p.dokumentasi.map(A.imgUrl), Number(b.dataset.img)); });
      window.scrollTo(0, 0);
    } catch (err) {
      v.innerHTML = '<div style="padding-top:30px">' + A.stateBox('error', 'Program tidak ditemukan', err.message, '<a class="btn btn-sm" href="program.html">Kembali</a>') + '</div>';
    }
  }

  document.addEventListener('DOMContentLoaded', async function () {
    if (A.qs('id')) return detail(A.qs('id'));
    st.kategori = A.qs('kategori') || '';
    const el = $('[data-programs]'); el.innerHTML = A.skeletons(3);
    try { const r = await API.call('program.list'); all = r.data || []; }
    catch (err) { el.innerHTML = A.stateBox('error', 'Program gagal dimuat', err.message); return; }
    renderCats(); render();
    $('[data-prog-cats]').addEventListener('click', function (e) { const b = e.target.closest('[data-kat]'); if (!b) return; st.kategori = b.dataset.kat; renderCats(); render(); });
    const q = $('#q-prog');
    q.addEventListener('input', A.debounce(function () { st.q = q.value.trim(); $('.search').classList.toggle('has-value', !!q.value); render(); }, 200));
    $('.search .clear').addEventListener('click', function () { q.value = ''; st.q = ''; $('.search').classList.remove('has-value'); render(); });
    $('#f-pstatus').addEventListener('change', function (e) { st.status = e.target.value; render(); });
  });
})();
