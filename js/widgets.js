/* =========================================================
   WIDGETS — renderer bersama: statistik, grafik, live feed,
   kartu program (bento), kartu cerita Suara Muda.
   ========================================================= */
(function () {
  'use strict';
  const A = window.App;
  const { $, $$, esc, icon, fmt } = A;

  /* Tautan gambar: dukung link Google Drive biasa */
  /* ---------- Statistik ---------- */
  function applyStats(s, opts) {
    if (!s) return;
    opts = opts || {};
    const map = { total: s.total, hariIni: s.hariIni, ditindaklanjuti: s.ditindaklanjuti, selesai: s.selesai, partisipan: s.partisipan,
      ditanggapi: (s.perStatus ? (s.perStatus['Dalam Kajian'] || 0) + (s.perStatus['Ditindaklanjuti'] || 0) + (s.perStatus['Selesai'] || 0) : 0) };
    $$('[data-stat]').forEach(function (el) {
      const v = map[el.dataset.stat]; if (v === undefined) return;
      if (opts.instant) A.countUp(el, v, 600); else A.countWhenVisible(el, v);
    });
    // Baris status (kartu "Bentuk Aksi Nyata")
    const total = s.total || 0;
    A.STATUSES.forEach(function (st) {
      const n = (s.perStatus && s.perStatus[st]) || 0;
      $$('[data-status-count="' + st + '"]').forEach(function (el) { el.textContent = fmt(n); });
      $$('[data-status-bar="' + st + '"]').forEach(function (el) { requestAnimationFrame(function () { el.style.width = (total ? Math.max(n ? 4 : 0, n / total * 100) : 0) + '%'; }); });
    });
    renderCharts(s);
  }

  function hbars(el, rows, label) {
    if (!el) return;
    if (!rows || !rows.length) { el.innerHTML = '<p class="muted" style="font-size:.85rem">Belum ada data.</p>'; return; }
    const max = Math.max.apply(null, rows.map(function (r) { return r.jumlah; })) || 1;
    const total = rows.reduce(function (a, r) { return a + r.jumlah; }, 0) || 1;
    el.innerHTML = rows.map(function (r) {
      return '<div class="hbar" tabindex="0"><span class="name" title="' + esc(r.nama) + '">' + esc(r.nama) + '</span>' +
        '<span class="track"><span class="fill" data-w="' + (r.jumlah / max * 100).toFixed(1) + '"></span></span>' +
        '<span class="val">' + fmt(r.jumlah) + '</span>' +
        '<span class="tip" role="tooltip">' + esc(r.nama) + ': ' + fmt(r.jumlah) + ' ' + label + ' (' + Math.round(r.jumlah / total * 100) + '%)</span></div>';
    }).join('');
    const animate = function () { $$('.fill', el).forEach(function (f) { f.style.width = f.dataset.w + '%'; }); };
    if ('IntersectionObserver' in window) {
      const o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { animate(); o.disconnect(); } }, { threshold: 0.2 });
      o.observe(el);
    } else animate();
  }

  function renderCharts(s) {
    const w = $('[data-chart-wilayah]');
    if (w) {
      hbars(w, (s.perWilayah || []).slice(0, 11), 'aspirasi');
      if (!w.nextElementSibling || !w.nextElementSibling.matches('.table-toggle')) {
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'table-toggle'; btn.textContent = 'Lihat sebagai tabel';
        btn.setAttribute('aria-expanded', 'false');
        w.after(btn);
        btn.addEventListener('click', function () {
          const open = btn.getAttribute('aria-expanded') === 'true';
          let t = btn.nextElementSibling && btn.nextElementSibling.matches('table') ? btn.nextElementSibling : null;
          if (open) { t && t.remove(); btn.textContent = 'Lihat sebagai tabel'; }
          else {
            t = document.createElement('table'); t.className = 'data-table';
            t.innerHTML = '<thead><tr><th>Wilayah</th><th>Aspirasi</th></tr></thead><tbody>' + (s.perWilayah || []).map(function (r) { return '<tr><td>' + esc(r.nama) + '</td><td>' + fmt(r.jumlah) + '</td></tr>'; }).join('') + '</tbody>';
            btn.after(t); btn.textContent = 'Sembunyikan tabel';
          }
          btn.setAttribute('aria-expanded', String(!open));
        });
      }
    }
    hbars($('[data-chart-kategori]'), (s.perKategori || []).slice(0, 5), 'aspirasi');

    const stack = $('[data-stack]'), legend = $('[data-legend]');
    if (stack && legend) {
      const total = A.STATUSES.reduce(function (a, st) { return a + ((s.perStatus && s.perStatus[st]) || 0); }, 0);
      stack.innerHTML = A.STATUSES.map(function (st) {
        const n = (s.perStatus && s.perStatus[st]) || 0;
        return n ? '<i title="' + esc(st) + ': ' + fmt(n) + '" data-w="' + (n / total * 100).toFixed(2) + '" style="background:' + A.STATUS_COLOR[st] + '"></i>' : '';
      }).join('');
      requestAnimationFrame(function () { $$('i', stack).forEach(function (i) { i.style.width = i.dataset.w + '%'; }); });
      stack.setAttribute('aria-label', 'Proporsi status: ' + A.STATUSES.map(function (st) { return st + ' ' + ((s.perStatus && s.perStatus[st]) || 0); }).join(', '));
      legend.innerHTML = A.STATUSES.map(function (st) {
        const n = (s.perStatus && s.perStatus[st]) || 0;
        return '<li>' + A.statusBadge(st) + '<span><b>' + fmt(n) + '</b> <span class="muted">(' + (total ? Math.round(n / total * 100) : 0) + '%)</span></span></li>';
      }).join('');
    }
    $$('[data-stats-updated]').forEach(function (el) { el.textContent = s.terakhir ? 'Aspirasi terakhir ' + A.timeAgo(s.terakhir) : 'Data langsung'; });
  }

  /* ---------- Live feed ---------- */
  function liveFeed(el, list) {
    if (!el) return;
    el.setAttribute('aria-busy', 'false');
    if (!list || !list.length) { el.innerHTML = '<p class="muted" style="font-size:.85rem">Belum ada aspirasi terbit. Jadilah yang pertama!</p>'; return; }
    const prevFirst = el.dataset.first;
    el.innerHTML = list.slice(0, 3).map(function (a) {
      return '<a class="feed-item" href="aspirasi.html?id=' + encodeURIComponent(a.id) + '"><span class="dot" style="background:' + A.catColor(a.kategori) + '"></span><span><p>' + esc(a.isi) + '</p>' +
        '<small>' + esc(a.nama) + ' · ' + esc(a.kota) + ' · ' + esc(A.timeAgo(a.tanggal)) + '</small></span></a>';
    }).join('');
    if (prevFirst && prevFirst !== list[0].id) A.toast('Aspirasi baru masuk dari ' + list[0].kota + '!', 'info');
    el.dataset.first = list[0].id;
  }

  /* ---------- Media + placeholder ---------- */
  function media(url, iconName, bg, alt, stkName) {
    const u = A.imgUrl(url);
    if (u) return '<img src="' + esc(u) + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async">';
    if (stkName) return '<div class="ph ph-has-stk" style="background-color:' + (bg || 'var(--yellow-2)') + '">' + A.stk(stkName, 'ph-stk') + '</div>';
    return '<div class="ph" style="background-color:' + (bg || 'var(--yellow-2)') + '"><span class="ph-ico">' + icon(iconName || 'image') + '</span></div>';
  }

  /* ---------- Program ---------- */
  function programCard(p, i) {
    const k = A.PKAT[p.kategori] || { icon: 'clipboard', warna: '#FFE98A' };
    return '<a class="pg-card reveal" style="--i:' + Math.min(i || 0, 6) + '" href="program.html?id=' + encodeURIComponent(p.id) + '">' +
      '<div class="pg-media">' + media(p.gambar, k.icon, k.warna, p.judul, A.PSTK[p.kategori] || 'checklist') + A.badge('program', p.status) + '</div>' +
      '<div class="pg-body"><span class="k-badge" style="background:' + k.warna + ';align-self:flex-start">' + icon(k.icon) + esc(p.kategori) + '</span>' +
      '<h3>' + esc(p.judul) + '</h3><p>' + esc(p.ringkas) + '</p>' +
      (p.sasaran ? '<div class="pg-target">' + icon('target') + '<span><b>Sasaran:</b> ' + esc(p.sasaran) + '</span></div>' : '') +
      '<span class="btn btn-sm">Detail Program ' + icon('arrow-right') + '</span></div></a>';
  }

  /* ---------- Kegiatan ---------- */
  function kegiatanCard(k, i, lead) {
    const ic = A.KKAT[k.kategori] || 'calendar';
    const bg = ['#FFE98A', '#A8DDE8', '#FFD3C7', '#DDF0CF'][(String(k.id).length + (i || 0)) % 4];
    return '<a class="k-card reveal' + (lead ? ' is-lead' : '') + '" style="--i:' + Math.min(i || 0, 6) + '" href="kegiatan.html?id=' + encodeURIComponent(k.id) + '">' +
      '<div class="k-media">' + media(k.sampul, ic, bg, k.judul, A.KSTK[k.kategori] || 'kalender') + '<span class="k-badge">' + esc(k.kategori) + '</span>' +
      (k.status !== 'Terlaksana' ? '<span style="position:absolute;top:10px;right:10px">' + A.badge('kegiatan', k.status) + '</span>' : '') + '</div>' +
      '<div class="k-body"><h3>' + esc(k.judul) + '</h3><div class="k-meta"><span>' + icon('calendar') + esc(A.fmtYmd(k.tanggal)) + '</span>' +
      (k.lokasi || k.kota ? '<span>' + icon('map-pin') + esc(k.kota || k.lokasi) + '</span>' : '') + (k.jumlahFoto ? '<span>' + icon('image') + k.jumlahFoto + ' foto</span>' : '') + '</div>' +
      '<span class="k-go" aria-hidden="true">' + icon('chevron-right') + '</span></div></a>';
  }
  function agendaItem(k) {
    const p = A.ymdParts(k.tanggal) || { d: '-', m: 1, y: '' };
    return '<a class="ag-item" href="kegiatan.html?id=' + encodeURIComponent(k.id) + '"><span class="ag-date"><b>' + p.d + '</b><span>' + A.BULAN[p.m - 1] + '</span><small>' + p.y + '</small></span>' +
      '<span class="ag-info"><strong>' + esc(k.judul) + '</strong><small>' + icon('map-pin') + esc(k.kota || k.lokasi || '-') + (k.waktu ? ' · ' + esc(k.waktu) : '') + '</small></span>' +
      '<span class="k-go" style="position:static" aria-hidden="true">' + icon('chevron-right') + '</span></a>';
  }
  function youtubeId(u) { const m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : ''; }

  /* ---------- Statistik organisasi ---------- */
  function applyOrg(o) {
    if (!o) return;
    $$('[data-org]').forEach(function (el) { const v = o[el.dataset.org]; if (v !== undefined) A.countWhenVisible(el, v); });
  }
  function personAvatar(r) {
    const u = A.imgUrl(r.foto);
    const ini = String(r.nama || '?').replace(/[()]/g, '').split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
    if (u) return '<span class="p-avatar" data-ini="' + esc(ini || '?') + '"><img src="' + esc(u) + '" alt="" loading="lazy"></span>';
    return '<span class="p-avatar" aria-hidden="true">' + esc(ini || '?') + '</span>';
  }

  A.Widgets = { applyStats: applyStats, renderCharts: renderCharts, liveFeed: liveFeed, media: media, programCard: programCard, kegiatanCard: kegiatanCard, agendaItem: agendaItem, youtubeId: youtubeId, applyOrg: applyOrg, personAvatar: personAvatar };
})();
