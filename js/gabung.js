/* GABUNG AMPG — formulir pendaftaran anggota (4 bagian) */
(function () {
  'use strict';
  const A = window.App, $ = A.$, esc = A.esc, icon = A.icon;
  let start = Date.now();

  function ymdOffset(years) { const d = new Date(); d.setFullYear(d.getFullYear() - years); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function umur(ymd) { const b = ymd.split('-').map(Number), n = A.todayYmd().split('-').map(Number); let u = n[0] - b[0]; if (n[1] < b[1] || (n[1] === b[1] && n[2] < b[2])) u--; return u; }

  document.addEventListener('DOMContentLoaded', function () {
    const f = $('#form-daftar');
    f.tanggalLahir.max = ymdOffset(17); f.tanggalLahir.min = ymdOffset(41);
    f.nik.addEventListener('input', function () { const v = this.value.replace(/\D/g, '').slice(0, 16); if (v !== this.value) this.value = v; });
    f.addEventListener('input', function (e) { const fl = e.target.closest('.field'); fl && fl.classList.remove('has-error'); });
    f.addEventListener('change', function (e) { const fl = e.target.closest('.field'); fl && fl.classList.remove('has-error'); });

    f.addEventListener('focusin', function () { API.prepForm('reg').catch(function () {}); }, { once: true });

    /* Pas foto 3x4: dipotong 3:4 & diperkecil ke 600×800 JPEG di browser */
    let foto = '';
    const fIn = $('#d-foto'), prev = $('[data-foto-prev]'), st = $('[data-foto-status]'), lbl = $('[data-foto-lbl]'), fld = $('[data-foto-field]');
    fIn.addEventListener('change', async function () {
      const file = fIn.files && fIn.files[0]; if (!file) return;
      st.textContent = 'Memproses foto…'; st.className = 'foto-status';
      try {
        const r = await A.prosesFoto(file, { w: 600, h: 800, atas: 0.3, minW: 240, minH: 320 });
        foto = r.dataUrl;
        prev.innerHTML = '<img src="' + r.dataUrl + '" alt="Pratinjau pas foto">'; prev.classList.add('has-img');
        lbl.textContent = 'Ganti foto'; fld.classList.remove('has-error');
        if (r.latar.kuning) { st.textContent = '✓ Foto siap (3×4, ' + r.kb + ' KB). Latar kuning terdeteksi.'; st.className = 'foto-status is-ok'; }
        else { st.textContent = '⚠ Latar foto tidak terdeteksi kuning. Sebaiknya gunakan foto berlatar kuning agar KTA seragam.'; st.className = 'foto-status is-warn'; }
      } catch (err) { foto = ''; st.textContent = err.message; st.className = 'foto-status is-err'; fIn.value = ''; }
    });
    f.addEventListener('reset', function () { foto = ''; });
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      const jk = f.querySelector('input[name="jenisKelamin"]:checked');
      const v = {
        nama: f.nama.value.trim(), nik: f.nik.value.trim(), tempatLahir: f.tempatLahir.value.trim(), tanggalLahir: f.tanggalLahir.value,
        jenisKelamin: jk ? jk.value : '', alamat: f.alamat.value.trim(), domisili: f.domisili.value.trim(), kota: f.kota.value,
        hp: f.hp.value.replace(/[\s-]/g, ''), email: f.email.value.trim(), pernyataanData: f.pernyataanData.checked, pernyataanKetentuan: f.pernyataanKetentuan.checked,
        website: f.website.value, durasi: Date.now() - start, foto: foto
      };
      const bad = [];
      const mark = function (el, b) { el.closest('.field').classList.toggle('has-error', b); if (b) bad.push(el); };
      mark(f.nama, v.nama.length < 3);
      mark(f.nik, !/^\d{16}$/.test(v.nik));
      mark(f.tempatLahir, v.tempatLahir.length < 2);
      mark(f.tanggalLahir, !v.tanggalLahir || umur(v.tanggalLahir) < 17 || umur(v.tanggalLahir) > 40);
      mark(f.querySelector('input[name="jenisKelamin"]'), !v.jenisKelamin);
      mark(f.alamat, v.alamat.length < 10);
      mark(f.domisili, v.domisili.length < 3);
      mark(f.kota, !v.kota);
      mark(f.hp, !/^(\+62|62|0)8\d{7,12}$/.test(v.hp));
      mark(f.email, !!v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email));
      mark(f.pernyataanKetentuan, !v.pernyataanData || !v.pernyataanKetentuan);
      if (bad.length) { bad[0].focus(); A.toast('Periksa kembali isian yang ditandai merah.', 'error'); return; }

      const btn = f.querySelector('button[type="submit"]'); btn.classList.add('is-loading');
      try {
        const r = await API.formCall('reg', 'anggota.daftar', v);
        A.store('ampg_reg', { kode: r.data.kode, tanggalLahir: v.tanggalLahir });
        f.hidden = true;
        const box = $('[data-success]'); box.hidden = false;
        box.innerHTML = A.stk('medali', 'success-stk') +
          '<h2 style="font-size:var(--fs-2xl);font-weight:800;text-transform:uppercase">Pendaftaran terkirim!</h2>' +
          '<p class="muted">Terima kasih, ' + esc(r.data.nama.split(' ')[0]) + '. Data Anda sedang menunggu verifikasi pengurus. Simpan kode pendaftaran berikut untuk mengecek status.</p>' +
          '<div class="code-box">' + esc(r.data.kode) + '</div>' + A.badge('anggota', 'Menunggu') +
          (v.foto ? '' : '<p class="note-foto">' + icon('image') + ' <span>Pas foto 3×4 belum diunggah. Unggah kapan saja lewat <b>Cek Status</b> (kode pendaftaran + tanggal lahir) agar KTA Anda lengkap.</span></p>') +
          '<ol class="alur" style="width:100%;margin-top:10px"><li><span class="al-ico">' + icon('check') + '</span>Isi Formulir</li><li><span class="al-ico">' + icon('check') + '</span>Terkirim</li><li><span class="al-ico" style="background:#fff">' + icon('search') + '</span>Verifikasi</li><li><span class="al-ico" style="background:#fff">' + icon('id-card') + '</span>Kartu Aktif</li></ol>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px"><button class="btn" type="button" data-copy>' + icon('copy') + ' Salin kode</button>' +
          '<a class="btn btn-primary" href="ecard.html?kode=' + encodeURIComponent(r.data.kode) + '">' + icon('check-circle') + ' Cek Status</a></div>';
        $('[data-copy]', box).addEventListener('click', function () { try { navigator.clipboard.writeText(r.data.kode).then(function () { A.toast('Kode disalin.', 'success'); }, function () {}); } catch (err) {} });
        box.focus(); box.scrollIntoView({ behavior: A.reduceMotion ? 'auto' : 'smooth', block: 'start' });
        start = Date.now();
      } catch (err) { A.toast(err.message, 'error'); }
      finally { btn.classList.remove('is-loading'); }
    });
  });
})();
