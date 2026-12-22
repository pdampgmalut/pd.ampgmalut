/* E-CARD — cek status keanggotaan + kartu anggota digital (canvas, lokal) */
(function () {
  'use strict';
  const A = window.App, $ = A.$, esc = A.esc, icon = A.icon;
  const INK = '#171717', YEL = '#FFD629', DISPLAY = '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif', BODY = '"Plus Jakarta Sans", sans-serif';
  const canvas = $('#ecard-canvas'), ctx = canvas.getContext('2d');
  const logo = new Image(); logo.src = 'assets/img/logo-256.jpg';
  let member = null, foto = null, lastCek = null;

  function rr(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function box(x, y, w, h, r, fill, lw, sh) {
    if (sh) { ctx.fillStyle = INK; rr(x + sh, y + sh, w, h, r); ctx.fill(); }
    ctx.fillStyle = fill; rr(x, y, w, h, r); ctx.fill(); ctx.lineWidth = lw || 6; ctx.strokeStyle = INK; rr(x, y, w, h, r); ctx.stroke();
  }
  function fit(text, maxW, weight, size, min, fam) { let s = size; do { ctx.font = weight + ' ' + s + 'px ' + fam; if (ctx.measureText(text).width <= maxW) break; s -= 2; } while (s > min); return s; }
  function star(cx, cy, r, fill) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rad = i % 2 ? r * .28 : r; ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  }

  function draw() {
    const W = 1200, H = 750, m = member && member.status === 'Aktif' ? member : null;
    ctx.clearRect(0, 0, W, H);
    box(30, 30, 1120, 670, 44, '#FFFFFF', 8, 18);
    ctx.save(); rr(30, 30, 1120, 670, 44); ctx.clip();
    ctx.fillStyle = INK; ctx.fillRect(30, 30, 1120, 200);
    ctx.fillStyle = 'rgba(23,23,23,.09)'; for (let y = 260; y < 700; y += 24) for (let x = 760; x < 1150; x += 24) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill(); }
    ctx.restore();
    // logo + judul
    ctx.save(); rr(76, 66, 128, 128, 26); ctx.clip();
    if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, 76, 66, 128, 128); else { ctx.fillStyle = '#FAC100'; ctx.fillRect(76, 66, 128, 128); }
    ctx.restore(); ctx.lineWidth = 5; ctx.strokeStyle = YEL; rr(76, 66, 128, 128, 26); ctx.stroke();
    ctx.fillStyle = YEL; ctx.font = '800 46px ' + DISPLAY; ctx.fillText('KARTU ANGGOTA', 236, 122);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '600 24px ' + BODY; ctx.fillText('Angkatan Muda Partai Golkar Maluku Utara', 238, 164);
    star(1070, 120, 40, YEL);
    // foto
    box(76, 268, 230, 290, 26, '#FFE98A', 7, 10);
    ctx.save(); rr(76, 268, 230, 290, 26); ctx.clip();
    const nama = m ? m.nama : 'NAMA ANGGOTA';
    if (foto && m) { const r = Math.max(230 / foto.width, 290 / foto.height); ctx.drawImage(foto, 76 + (230 - foto.width * r) / 2, 268 + (290 - foto.height * r) / 2, foto.width * r, foto.height * r); }
    else { const ini = nama.split(/\s+/).map(function (w) { return w[0] || ''; }).join('').slice(0, 2).toUpperCase(); ctx.fillStyle = INK; ctx.font = '800 96px ' + DISPLAY; ctx.textAlign = 'center'; ctx.fillText(ini, 191, 448); ctx.textAlign = 'left'; }
    ctx.restore(); ctx.lineWidth = 7; ctx.strokeStyle = INK; rr(76, 268, 230, 290, 26); ctx.stroke();
    // nama & detail
    const fs = fit(nama.toUpperCase(), 740, '800', 64, 30, DISPLAY);
    ctx.fillStyle = INK; ctx.font = '800 ' + fs + 'px ' + DISPLAY; ctx.fillText(nama.toUpperCase(), 344, 330);
    ctx.font = '800 26px ' + BODY; const pill = 'KADER AMPG', pw = ctx.measureText(pill).width + 40;
    box(344, 356, pw, 48, 24, INK, 4); ctx.fillStyle = YEL; ctx.fillText(pill, 364, 389);
    // Domisili: label pil kuning + ": Kabupaten/Kota", lalu garis kuning tipis
    ctx.font = '800 24px ' + BODY; const lb = 'Domisili', lw = ctx.measureText(lb).width + 36;
    ctx.fillStyle = YEL; rr(344, 432, lw, 44, 22); ctx.fill();
    ctx.fillStyle = INK; ctx.fillText(lb, 362, 462);
    const kota = ': ' + (m ? m.kota : 'Kabupaten/Kota');
    ctx.font = '800 ' + fit(kota, 1030 - (344 + lw + 14), '800', 32, 20, BODY) + 'px ' + BODY;
    ctx.fillText(kota, 344 + lw + 14, 465);
    ctx.fillStyle = YEL; ctx.fillRect(344, 488, 690, 4);
    // nomor anggota
    box(344, 510, 700, 120, 22, YEL, 6);
    ctx.fillStyle = INK; ctx.font = '700 22px ' + BODY; ctx.fillText('NOMOR ANGGOTA', 376, 552);
    ctx.font = '800 40px ' + DISPLAY; ctx.fillText(m ? m.noAnggota : 'AMPG-MU-0000-0000', 376, 604);
    ctx.font = '700 20px ' + BODY; ctx.textAlign = 'right'; ctx.fillText('TERVERIFIKASI', 1016, 552);
    ctx.font = '800 26px ' + DISPLAY; ctx.fillText(m && m.diverifikasi ? new Date(m.diverifikasi).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) : '—', 1016, 600); ctx.textAlign = 'left';
    star(1090, 470, 30, '#FF9C83');
    if (!m) {
      ctx.save(); ctx.translate(600, 420); ctx.rotate(-0.22);
      ctx.font = '800 150px ' + DISPLAY; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(229,72,77,.16)'; ctx.fillText('CONTOH', 0, 50);
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(229,72,77,.5)'; ctx.strokeText('CONTOH', 0, 50); ctx.restore();
    }
  }

  function steps(status) {
    const s = [['Terdaftar', 'send'], ['Verifikasi', 'search'], ['Kartu Aktif', 'id-card']];
    const idx = status === 'Aktif' ? 2 : status === 'Menunggu' ? 1 : status === 'Ditolak' || status === 'Nonaktif' ? 1 : 0;
    return '<ol class="steps st-steps">' + s.map(function (x, i) {
      const cls = i < idx ? 'is-done' : i === idx ? 'is-done is-current' : '';
      return '<li class="step ' + cls + '"><span class="node">' + icon(i < idx ? 'check' : x[1]) + '</span><span>' + x[0] + '</span></li>';
    }).join('') + '</ol>';
  }
  /* Unggah pas foto 3×4 belakangan (bila belum diunggah saat mendaftar) */
  function fotoBox(d) {
    return '<div class="cek-foto' + (d.adaFoto ? ' is-done' : '') + '" data-cek-foto>' +
      '<h4>' + icon(d.adaFoto ? 'check-circle' : 'image') + (d.adaFoto ? ' Pas foto sudah diunggah' : ' Pas foto 3×4 belum diunggah') + '</h4>' +
      '<p class="muted" style="margin:0;font-size:.88rem">' + (d.adaFoto ? 'Foto dipakai untuk KTA Anda. Ingin mengganti? Pilih foto baru.' : 'Unggah pas foto setengah badan, wajah menghadap depan, <b>berlatar kuning</b>. Foto otomatis dipotong 3×4 dan diperkecil.') + '</p>' +
      '<div class="foto-up"><div class="foto-prev' + (d.fotoData || d.fotoBaru ? ' has-img' : '') + '" data-cf-prev aria-hidden="true">' + (d.fotoData || d.fotoBaru ? '<img src="' + (d.fotoData || d.fotoBaru) + '" alt="">' : icon('user') + '<small>3 × 4</small>') + '</div>' +
      '<div class="foto-info"><label class="btn btn-sm" for="cf-file">' + icon('upload') + (d.adaFoto ? ' Ganti pas foto' : ' Unggah pas foto') + '</label>' +
      '<input class="sr-only" type="file" id="cf-file" accept="image/jpeg,image/png,image/webp">' +
      '<button class="btn btn-sm btn-primary" type="button" data-cf-kirim hidden><span class="spinner"></span>' + icon('send') + ' Simpan foto</button>' +
      '<small class="foto-status" data-cf-st role="status">JPG/PNG/WEBP, maks. 15 MB.</small></div></div></div>';
  }
  function bindFotoBox(d) {
    const box = $('[data-cek-foto]'); if (!box || !lastCek) return;
    const inp = $('#cf-file', box), prev = $('[data-cf-prev]', box), st = $('[data-cf-st]', box), kirim = $('[data-cf-kirim]', box);
    let data = '';
    inp.addEventListener('change', async function () {
      const file = inp.files && inp.files[0]; if (!file) return;
      st.textContent = 'Memproses foto…'; st.className = 'foto-status';
      try {
        const r = await A.prosesFoto(file, { w: 600, h: 800, atas: 0.3, minW: 240, minH: 320 });
        data = r.dataUrl; prev.innerHTML = '<img src="' + data + '" alt="Pratinjau pas foto">'; prev.classList.add('has-img'); kirim.hidden = false;
        st.textContent = r.latar.kuning ? '✓ Siap disimpan (3×4, ' + r.kb + ' KB). Latar kuning terdeteksi.' : '⚠ Latar tidak terdeteksi kuning. Sebaiknya gunakan foto berlatar kuning agar KTA seragam.';
        st.className = 'foto-status ' + (r.latar.kuning ? 'is-ok' : 'is-warn');
      } catch (err) { data = ''; kirim.hidden = true; st.textContent = err.message; st.className = 'foto-status is-err'; }
      finally { inp.value = ''; }
    });
    kirim.addEventListener('click', async function () {
      if (!data) return; kirim.classList.add('is-loading');
      try {
        const r = await API.call('anggota.foto', { kode: lastCek.kode, tanggalLahir: lastCek.tanggalLahir, foto: data });
        A.toast(r.message, 'success');
        d.adaFoto = true; d.fotoBaru = data; if (r.data.fotoData) d.fotoData = r.data.fotoData;
        showResult(d);
      } catch (err) { A.toast(err.message, 'error'); }
      finally { kirim.classList.remove('is-loading'); }
    });
  }
  function showResult(d) {
    member = d;
    // pas foto 3x4 dari pendaftaran (hanya dikirim server bila keanggotaan aktif)
    foto = null;
    if (d.fotoData) { const im = new Image(); im.onload = function () { if (member === d) { foto = im; draw(); } }; im.src = d.fotoData; }
    const note = { Menunggu: 'Pendaftaran Anda sedang diverifikasi pengurus. Silakan cek kembali secara berkala.', Aktif: 'Keanggotaan Anda aktif. Kartu anggota digital siap diunduh.', Ditolak: 'Pendaftaran belum dapat disetujui.', Nonaktif: 'Keanggotaan sedang tidak aktif.' }[d.status] || '';
    $('[data-cek-result]').innerHTML = '<div class="box box-lg cek-card"><div class="detail-meta">' + A.badge('anggota', d.status) + '<span class="tag">' + esc(d.kode) + '</span></div>' +
      '<h3>' + esc(d.nama) + '</h3><p class="muted">' + esc(note) + (d.alasan ? ' <b>Keterangan:</b> ' + esc(d.alasan) : '') + '</p>' + steps(d.status) +
      '<dl class="info-list" style="display:grid;grid-template-columns:max-content 1fr;gap:6px 14px;font-size:.92rem"><dt><b>Wilayah</b></dt><dd style="margin:0">' + esc(d.kota) + '</dd><dt><b>Tanggal daftar</b></dt><dd style="margin:0">' + esc(A.fmtDate(d.tanggal)) + '</dd>' +
      (d.noAnggota ? '<dt><b>No. anggota</b></dt><dd style="margin:0"><b>' + esc(d.noAnggota) + '</b></dd>' : '') + '</dl>' +
      (d.status === 'Menunggu' || d.status === 'Aktif' ? fotoBox(d) : '') + '</div>';
    bindFotoBox(d);
    const aktif = d.status === 'Aktif';
    $('[data-card-tools]').hidden = !aktif;
    $('[data-card-note]').hidden = aktif;
    draw();
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const f = $('[data-cek-form]');
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      const kode = f.kode.value.trim().toUpperCase(), tgl = f.tanggalLahir.value;
      if (kode.length < 6 || !tgl) { A.toast('Isi kode dan tanggal lahir.', 'error'); return; }
      const btn = f.querySelector('button[type="submit"]'); btn.classList.add('is-loading');
      try { const r = await API.call('anggota.cek', { kode: kode, tanggalLahir: tgl }); lastCek = { kode: kode, tanggalLahir: tgl }; showResult(r.data); A.store('ampg_reg', { kode: kode, tanggalLahir: tgl }); }
      catch (err) { A.toast(err.message, 'error'); }
      finally { btn.classList.remove('is-loading'); }
    });
    $('#m-foto').addEventListener('change', function () {
      const file = this.files && this.files[0]; if (!file) { foto = null; draw(); return; }
      if (!/^image\//.test(file.type)) { A.toast('Pilih berkas gambar.', 'error'); return; }
      const img = new Image(); img.onload = function () { foto = img; draw(); }; img.src = URL.createObjectURL(file);
    });
    const blob = function () { return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }); };
    const fname = function () { return 'kartu-anggota-' + String(member && member.noAnggota || 'ampg').toLowerCase() + '.png'; };
    $('[data-download]').addEventListener('click', async function () {
      const b = await blob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname();
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      A.toast('Kartu anggota diunduh.', 'success');
    });
    $('[data-share-card]').addEventListener('click', async function () {
      const b = await blob(), file = new File([b], fname(), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Kartu Anggota AMPG Maluku Utara' }); } catch (e) {} }
      else A.toast('Perangkat ini belum mendukung berbagi gambar. Gunakan tombol Unduh.', 'info');
    });
    if (document.fonts && document.fonts.load) { try { await Promise.all([document.fonts.load('800 60px "Bricolage Grotesque"'), document.fonts.load('700 30px "Plus Jakarta Sans"')]); } catch (e) {} }
    logo.onload = draw;
    draw();
    const saved = A.store('ampg_reg') || {};
    const k = A.qs('kode') || saved.kode;
    if (k) f.kode.value = k;
    if (saved.tanggalLahir && (!A.qs('kode') || A.qs('kode') === saved.kode)) { f.tanggalLahir.value = saved.tanggalLahir; if (k) f.requestSubmit(); }
  });
})();
