/* BERANDA — portal organisasi: hero, tentang, struktur, program, kegiatan, statistik, aspirasi, e-card */
(function () {
  'use strict';
  const A = window.App, W = A.Widgets, $ = A.$, $$ = A.$$;

  /* Foto hero: pengaturan HERO_FOTO → assets/img/hero-kader.png → ilustrasi */
  function heroPhoto(url) {
    const img = $('[data-hero-photo]'), u = A.imgUrl(url);
    if (!img || !u) return;
    const def = img.getAttribute('src');
    img.onerror = function () { img.onerror = null; img.src = def; };
    img.src = u;
  }

  /* Navigasi samping: titik per bagian + tombol turun */
  function sideFloat() {
    const secs = $$('[data-section]'), dots = $('[data-sf-dots]'), down = $('[data-sf-down]');
    if (!dots || !secs.length) return;
    dots.innerHTML = secs.map(function (s, i) { return '<button type="button" data-go="' + i + '" aria-label="Ke bagian ' + A.esc(s.dataset.section) + '" title="' + A.esc(s.dataset.section) + '"></button>'; }).join('');
    const go = function (i) { secs[i] && secs[i].scrollIntoView({ behavior: A.reduceMotion ? 'auto' : 'smooth', block: 'start' }); };
    dots.addEventListener('click', function (e) { const b = e.target.closest('[data-go]'); if (b) go(Number(b.dataset.go)); });
    let cur = 0;
    const mark = function () {
      const y = window.scrollY + window.innerHeight * 0.35;
      secs.forEach(function (s, i) { if (s.offsetTop <= y) cur = i; });
      $$('button', dots).forEach(function (b, i) { b.setAttribute('aria-current', String(i === cur)); });
      down.style.transform = cur === secs.length - 1 ? 'rotate(180deg)' : '';
    };
    down.addEventListener('click', function () { go(cur === secs.length - 1 ? 0 : cur + 1); });
    window.addEventListener('scroll', A.debounce(mark, 60), { passive: true }); mark();
  }

  function empty(text) { return '<div class="empty-mini">' + A.esc(text) + '</div>'; }

  async function load() {
    const kegEl = $('[data-keg-home]'), agEl = $('[data-agenda-home]'), aspEl = $('[data-asp-home]');
    kegEl.innerHTML = '<div class="skeleton"><div class="sk h30" style="width:100%;height:120px"></div><div class="sk w80"></div></div>'.repeat(3);
    agEl.innerHTML = '<div class="skeleton"><div class="sk w80"></div><div class="sk w40"></div></div>'.repeat(2);
    aspEl.innerHTML = A.skeletons(2);
    try {
      const r = await API.call('beranda.data'), d = r.data;
      W.applyOrg(d.org);
      // struktur
      const st = d.struktur || {};
      const set = function (k, v) { const el = $('[data-st="' + k + '"]'); if (el) el.textContent = v || 'Belum diisi'; };
      set('ketua', st.ketua); set('sekretaris', st.sekretaris); set('bendahara', st.bendahara); set('bidang', st.bidang ? st.bidang + ' bidang' : '');
      // jumlah program per kategori
      (d.programPerKategori || []).forEach(function (k) { const el = $('[data-kat-count="' + CSS.escape(k.nama) + '"]'); if (el) el.textContent = k.jumlah; });
      // kegiatan & agenda
      kegEl.setAttribute('aria-busy', 'false'); agEl.setAttribute('aria-busy', 'false');
      kegEl.innerHTML = d.kegiatan.length ? d.kegiatan.slice(0, 3).map(function (k, i) { return W.kegiatanCard(k, i); }).join('') : empty('Dokumentasi kegiatan akan tampil di sini.');
      kegEl.style.display = d.kegiatan.length ? '' : 'block';
      agEl.innerHTML = d.agenda.length ? d.agenda.slice(0, 3).map(W.agendaItem).join('') : empty('Belum ada agenda terjadwal.');
      A.observe(kegEl);
      // aspirasi
      aspEl.setAttribute('aria-busy', 'false');
      aspEl.innerHTML = d.aspirasi.populer.length ? d.aspirasi.populer.map(function (a, i) { return A.card(a, i); }).join('') : empty('Belum ada aspirasi terbit. Jadilah yang pertama!');
    } catch (err) {
      [kegEl, agEl, aspEl].forEach(function (el) { el.innerHTML = A.stateBox('error', 'Gagal memuat', err.message); el.style.display = 'block'; });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    A.bindCardEvents($('[data-asp-home]'));
    $$('[data-stagger]').forEach(function (g) { A.stagger(g); });
    sideFloat();
    A.boot().then(function (d) { heroPhoto(d.settings && d.settings.HERO_FOTO); }).catch(function () { heroPhoto(''); });
    load();
    if (A.qs('id')) A.openDetail(A.qs('id'));
  });
})();
