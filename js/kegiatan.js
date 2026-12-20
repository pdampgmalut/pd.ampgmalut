/* KEGIATAN — agenda, filter kategori/tahun/status, editorial grid, detail + galeri (?id=) */
(function () {
  'use strict';
  const A = window.App, W = A.Widgets, $ = A.$, esc = A.esc, icon = A.icon;
  const st = { kategori: '', tahun: '', status: '', q: '' };
  let all = [];

  function renderCats() {
    const cats = [''].concat(Object.keys(A.KKAT));
    $('[data-keg-cats]').innerHTML = cats.map(function (k) {
      return '<button type="button" class="chip" data-kk="' + esc(k) + '" aria-pressed="' + (st.kategori === k) + '">' + icon(k ? A.KKAT[k] : 'grid') + esc(k || 'Semua kategori') + '</button>';
    }).join('');
  }
  function render() {
    const today = A.todayYmd(), q = st.q.toLowerCase();
    const list = all.filter(function (k) {
      if (k.status === 'Dibatalkan') return false;
      if (st.kategori && k.kategori !== st.kategori) return false;
      if (st.tahun && String(k.tanggal).slice(0, 4) !== st.tahun) return false;
      if (st.status && k.status !== st.status) return false;
      return !q || (k.judul + ' ' + (k.lokasi || '') + ' ' + (k.kota || '') + ' ' + (k.ringkas || '')).toLowerCase().indexOf(q) > -1;
    });
    const el = $('[data-kegiatan]');
    el.setAttribute('aria-busy', 'false');
    $('[data-keg-info]').textContent = list.length + ' kegiatan ditemukan';
    el.innerHTML = list.length ? list.map(function (k, i) { return W.kegiatanCard(k, i, i === 0 && !st.q && list.length > 2); }).join('') : A.stateBox('search', 'Kegiatan tidak ditemukan', 'Coba ubah kategori, tahun, atau kata kunci.');
    el.style.display = list.length ? '' : 'block';
    A.observe(el);
    const agenda = all.filter(function (k) { return k.status === 'Mendatang' && k.tanggal >= today; }).sort(function (a, b) { return a.tanggal.localeCompare(b.tanggal); });
    const ag = $('[data-agenda]'); ag.setAttribute('aria-busy', 'false');
    ag.innerHTML = agenda.length ? agenda.map(W.agendaItem).join('') : '<div class="empty-mini">Belum ada agenda terjadwal.</div>';
  }

  async function detail(id) {
    $('[data-list-view]').hidden = true;
    const v = $('[data-detail-view]'); v.hidden = false;
    v.innerHTML = '<div class="skeleton" style="margin-top:20px"><div class="sk w40"></div><div class="sk h30" style="width:70%"></div><div class="sk"></div></div>';
    try {
      const r = await API.call('kegiatan.detail', { id: id }), k = r.data.item;
      const ic = A.KKAT[k.kategori] || 'calendar';
      document.title = k.judul + ' · Kegiatan · AMPG Maluku Utara';
      const fact = function (i, label, val) { return val ? '<div class="d-fact"><span>' + icon(i) + '</span><div><small>' + label + '</small><b>' + esc(val) + '</b></div></div>' : ''; };
      const yt = W.youtubeId(k.video);
      v.innerHTML =
        '<nav class="crumb" aria-label="Lokasi"><a href="kegiatan.html">' + icon('chevron-left') + ' Semua Kegiatan</a><span>/</span><span>' + esc(k.kategori) + '</span></nav>' +
        '<div class="d-hero"><div class="d-cover">' + W.media(k.sampul || k.galeri[0], ic, '#FFE98A', k.judul, A.KSTK[k.kategori] || 'kalender') + '</div>' +
        '<div class="box box-lg d-info"><div class="detail-meta"><span class="k-badge">' + icon(ic) + esc(k.kategori) + '</span>' + A.badge('kegiatan', k.status) + '</div>' +
        '<h1>' + esc(k.judul) + '</h1>' + (k.ringkas ? '<p class="lead-p">' + esc(k.ringkas) + '</p>' : '') +
        '<div class="d-facts">' + fact('calendar', 'Tanggal', A.fmtYmd(k.tanggal) + (k.waktu ? ' · ' + k.waktu : '')) + fact('map-pin', 'Lokasi', [k.lokasi, k.kota].filter(Boolean).join(', ')) + '</div>' +
        (k.status !== 'Dibatalkan' ? '<div class="share-row"><a class="btn btn-sm btn-wa" data-wa target="_blank" rel="noopener" href="#">' + icon('whatsapp') + (k.status === 'Mendatang' ? 'Bagikan agenda ke WhatsApp' : 'Bagikan ke WhatsApp') + '</a><button type="button" class="btn btn-sm btn-ghost" data-copy-agenda>' + icon('copy') + 'Salin teks</button></div>' : '') +
        '</div></div>' +
        '<div class="d-body"><article class="box d-prose"><h2>Tentang Kegiatan</h2>' + String(k.deskripsi || k.ringkas || '').split(/\n{2,}/).map(function (x) { return '<p style="white-space:pre-line">' + esc(x) + '</p>'; }).join('') +
        '<h2>' + icon('image') + ' Galeri Dokumentasi</h2>' + (k.galeri.length ? '<div class="gallery" data-gallery>' + k.galeri.map(function (u, i) { return '<button type="button" data-img="' + i + '" aria-label="Buka foto ' + (i + 1) + '"><img src="' + esc(A.imgUrl(u)) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' : '<p class="muted">Dokumentasi foto akan ditambahkan.</p>') +
        (yt ? '<h2>' + icon('video') + ' Video</h2><div class="video-box"><iframe src="https://www.youtube-nocookie.com/embed/' + yt + '" title="Video kegiatan" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div><p><a href="' + esc(k.video) + '" target="_blank" rel="noopener">Tonton di YouTube ' + icon('external') + '</a></p>' : '') +
        '</article><aside class="box side-box"><h3>' + icon('calendar') + ' Kegiatan Lainnya</h3>' +
        (r.data.lainnya.length ? '<div class="agenda-list">' + r.data.lainnya.map(W.agendaItem).join('') + '</div>' : '<p class="muted">Belum ada kegiatan lain.</p>') +
        '<a class="btn btn-sm" href="kegiatan.html" style="justify-self:start">Semua kegiatan ' + icon('arrow-right') + '</a></aside></div>';
      const teks = function () { return A.agendaText(k, (A.settings || {}).SITE_URL); };
      const wa = $('[data-wa]', v);
      if (wa) { wa.href = A.waUrl(teks()); wa.addEventListener('click', function () { wa.href = A.waUrl(teks()); }); }
      const cp = $('[data-copy-agenda]', v); cp && cp.addEventListener('click', function () { A.copyText(teks()); });
      const g = $('[data-gallery]', v);
      g && g.addEventListener('click', function (e) { const b = e.target.closest('[data-img]'); if (b) A.lightbox(k.galeri.map(A.imgUrl), Number(b.dataset.img)); });
      window.scrollTo(0, 0);
    } catch (err) {
      v.innerHTML = '<div style="padding-top:30px">' + A.stateBox('error', 'Kegiatan tidak ditemukan', err.message, '<a class="btn btn-sm" href="kegiatan.html">Kembali</a>') + '</div>';
    }
  }

  document.addEventListener('DOMContentLoaded', async function () {
    if (A.qs('id')) return detail(A.qs('id'));
    const el = $('[data-kegiatan]'); el.innerHTML = A.skeletons(3);
    try { const r = await API.call('kegiatan.list'); all = r.data || []; }
    catch (err) { el.innerHTML = A.stateBox('error', 'Kegiatan gagal dimuat', err.message); el.style.display = 'block'; return; }
    const years = Array.from(new Set(all.map(function (k) { return String(k.tanggal).slice(0, 4); }))).sort().reverse();
    A.fillSelect($('#f-tahun'), years, 'Semua tahun');
    renderCats(); render();
    $('[data-keg-cats]').addEventListener('click', function (e) { const b = e.target.closest('[data-kk]'); if (!b) return; st.kategori = b.dataset.kk; renderCats(); render(); });
    $('#f-tahun').addEventListener('change', function (e) { st.tahun = e.target.value; render(); });
    $('#f-kstatus').addEventListener('change', function (e) { st.status = e.target.value; render(); });
    const q = $('#q-keg');
    q.addEventListener('input', A.debounce(function () { st.q = q.value.trim(); $('.search').classList.toggle('has-value', !!q.value); render(); }, 200));
    $('.search .clear').addEventListener('click', function () { q.value = ''; st.q = ''; $('.search').classList.remove('has-value'); render(); });
  });
})();
