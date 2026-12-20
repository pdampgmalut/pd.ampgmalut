/* STRUKTUR ORGANISASI — pimpinan inti (bagan) + bidang */
(function () {
  'use strict';
  const A = window.App, $ = A.$, esc = A.esc, icon = A.icon;

  document.addEventListener('DOMContentLoaded', async function () {
    const inti = $('[data-inti]'), bid = $('[data-bidang]');
    inti.innerHTML = A.skeletons(1); bid.innerHTML = A.skeletons(2);
    let d;
    try { d = (await API.call('struktur.list')).data; }
    catch (err) { inti.innerHTML = A.stateBox('error', 'Struktur gagal dimuat', err.message); bid.innerHTML = ''; return; }
    if (d.periode) $('[data-periode]').textContent = d.periode;
    const W = A.Widgets || { personAvatar: function () { return '<span class="p-avatar"></span>'; } };
    const avatar = function (r) {
      const u = A.imgUrl(r.foto);
      if (u) return '<span class="p-avatar"><img src="' + esc(u) + '" alt="" loading="lazy"></span>';
      const ini = String(r.nama || '?').replace(/[()]/g, '').split(/\s+/).filter(Boolean).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
      return '<span class="p-avatar" aria-hidden="true">' + esc(ini || '?') + '</span>';
    };
    const person = function (r, lead) { return '<article class="person' + (lead ? ' is-lead' : '') + '">' + avatar(r) + '<b>' + esc(r.nama) + '</b><span class="p-role">' + esc(r.jabatan) + '</span></article>'; };

    const pi = d.pengurus.filter(function (r) { return r.kelompok === 'Pimpinan Inti'; });
    inti.setAttribute('aria-busy', 'false');
    if (!pi.length) inti.innerHTML = A.stateBox('empty', 'Struktur belum diisi', 'Susunan pengurus akan ditampilkan setelah diisi pengurus melalui panel admin.');
    else {
      const ketua = pi.find(function (r) { return /^ketua(\s|$)/i.test(r.jabatan); }) || pi[0];
      const lain = pi.filter(function (r) { return r !== ketua; });
      inti.innerHTML = '<div class="org-lead reveal">' + person(ketua, true) + '</div>' + (lain.length ? '<span class="connector" aria-hidden="true"></span><div class="org-row">' + lain.map(function (r, i) { return '<div class="reveal" style="--i:' + i + '">' + person(r) + '</div>'; }).join('') + '</div>' : '');
    }

    const groups = {};
    d.pengurus.filter(function (r) { return r.kelompok === 'Bidang'; }).forEach(function (r) { (groups[r.bidang] = groups[r.bidang] || []).push(r); });
    const names = Object.keys(groups);
    bid.setAttribute('aria-busy', 'false');
    bid.innerHTML = names.length ? names.map(function (n, i) {
      return '<section class="box bidang reveal" style="--i:' + Math.min(i, 6) + '"><h3><span>' + icon('list') + '</span>' + esc(n) + '</h3>' +
        groups[n].map(function (r) { return '<div class="b-member">' + avatar(r) + '<div><b>' + esc(r.nama) + '</b><small>' + esc(r.jabatan) + '</small></div></div>'; }).join('') + '</section>';
    }).join('') : '<div class="empty-mini">Daftar bidang belum diisi.</div>';
    A.observe(document);
    void W;
  });
})();
