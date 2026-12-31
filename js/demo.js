/* =========================================================
   MODE DEMO — server tiruan di browser (localStorage)
   Hanya dimuat bila GAS_URL di js/config.js belum diisi.
   Meniru kontrak API Kode.gs supaya UI bisa dicoba penuh.
   Login admin demo:  admin / demo123   •   petugas / demo123
   ========================================================= */
(function () {
  'use strict';
  const KEY = 'ampg_demo_db_v6';
  const STATUSES = ['Diterima', 'Dalam Kajian', 'Ditindaklanjuti', 'Selesai'];
  const now = Date.now(), H = 3600e3, D = 24 * H;
  const iso = function (ms) { return new Date(ms).toISOString(); };
  const uid = function (p) { return p + '-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(); };
  const kode = function () { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += c[Math.floor(Math.random() * c.length)]; return s; };

  function seed() {
    const cats = [
      ['Pendidikan', 'putih'], ['Lapangan Kerja', 'kuning'], ['Ekonomi Kreatif', 'koral'], ['Teknologi', 'biru'],
      ['Lingkungan', 'hijau'], ['Kesehatan', 'koral-muda'], ['Kepemudaan', 'krem'], ['Infrastruktur', 'biru-muda']
    ].map(function (c, i) { return { id: 'KAT-' + (i + 1), nama: c[0], warna: c[1], urut: i + 1, aktif: true }; });

    const raw = [
      ['Ahmad Fauzi', 22, 'Kota Ternate', 'Lapangan Kerja', 'Perbanyak program inkubasi startup digital dan akses permodalan tanpa agunan untuk wirausaha muda daerah.', 342, 'Ditindaklanjuti', 3],
      ['Siti Rahma', 24, 'Kota Tidore Kepulauan', 'Pendidikan', 'Butuh beasiswa vokasi dan coding bootcamp gratis untuk anak muda di pulau-pulau kecil Maluku Utara.', 289, 'Dalam Kajian', 5],
      ['Rian S.', 21, 'Halmahera Utara', 'Ekonomi Kreatif', 'Ruang publik / creative hub di setiap kabupaten supaya komunitas musik, seni, dan esports punya wadah resmi.', 415, 'Ditindaklanjuti', 8],
      ['', 23, 'Halmahera Selatan', 'Kesehatan', 'Fasilitas konseling kesehatan mental gratis untuk mahasiswa dan pekerja muda, bisa lewat aplikasi atau puskesmas.', 198, 'Diterima', 1],
      ['Budi H.', 23, 'Pulau Morotai', 'Teknologi', 'Pelatihan AI dan literasi digital gratis dari tingkat kecamatan, termasuk untuk pelaku UMKM pesisir.', 174, 'Selesai', 30],
      ['Nabila', 19, 'Kota Ternate', 'Lingkungan', 'Gerakan pemuda peduli sampah plastik dan bank sampah berbasis komunitas muda di tiap kelurahan pesisir.', 153, 'Dalam Kajian', 12],
      ['', 20, 'Kepulauan Sula', 'Infrastruktur', 'Sinyal internet di desa-desa Sula masih sangat lemah. Anak sekolah harus naik bukit untuk kelas daring.', 267, 'Ditindaklanjuti', 15],
      ['Irfan M.', 26, 'Halmahera Tengah', 'Lapangan Kerja', 'Prioritaskan tenaga kerja lokal di kawasan industri, disertai pelatihan sertifikasi K3 untuk pemuda setempat.', 389, 'Dalam Kajian', 9],
      ['Dewi A.', 22, 'Halmahera Barat', 'Kepemudaan', 'Hidupkan kembali karang taruna dengan program kerja nyata dan dana operasional yang transparan.', 121, 'Diterima', 2],
      ['Fadli', 25, 'Halmahera Timur', 'Ekonomi Kreatif', 'Pelatihan pengemasan dan pemasaran online untuk produk pala, cengkeh, dan kopra olahan anak muda.', 98, 'Selesai', 45],
      ['', 18, 'Pulau Taliabu', 'Pendidikan', 'Tambah guru mata pelajaran sains di SMA kepulauan. Banyak kelas kosong berminggu-minggu.', 233, 'Dalam Kajian', 6],
      ['Yusril K.', 24, 'Kota Ternate', 'Teknologi', 'Bikin aplikasi layanan kepemudaan terpadu: info lowongan, beasiswa, pelatihan, dan event di Maluku Utara.', 144, 'Diterima', 0.4],
      ['Ayu L.', 21, 'Kota Tidore Kepulauan', 'Lingkungan', 'Penanaman mangrove rutin bersama pelajar dan nelayan muda untuk menahan abrasi pantai.', 87, 'Selesai', 60],
      ['Rizky P.', 27, 'Halmahera Utara', 'Infrastruktur', 'Perbaiki jalan penghubung antardesa ke pusat kecamatan, sangat berpengaruh untuk distribusi hasil kebun.', 176, 'Ditindaklanjuti', 20],
      ['', 22, 'Halmahera Selatan', 'Kepemudaan', 'Adakan festival pemuda tahunan antar kabupaten: olahraga, seni budaya, dan pameran inovasi.', 64, 'Diterima', 0.1],
      ['Nurul F.', 23, 'Pulau Morotai', 'Lapangan Kerja', 'Pelatihan pemandu wisata dan diving bersertifikat untuk pemuda Morotai agar bisa kerja di sektor pariwisata.', 131, 'Dalam Kajian', 4]
    ];
    const aspirasi = [], riwayat = [];
    raw.forEach(function (r, i) {
      const t = now - r[7] * D;
      const id = 'ASP-' + (1001 + i);
      const a = { id: id, kode: kode(), tanggal: iso(t), nama: r[0] || 'Anonim', usia: r[1], kota: r[2], kategori: r[3], isi: r[4], anonim: !r[0], setuju: true, moderasi: 'Terbit', status: r[6], dukungan: r[5], komentar: 0, sorot: i === 2 || i === 4, diperbarui: iso(t), alasan: '' };
      aspirasi.push(a);
      const idx = STATUSES.indexOf(r[6]);
      const notes = ['Aspirasi diterima dan diverifikasi tim moderasi.', 'Tim kajian AMPG sedang memetakan kebutuhan dan pihak terkait.', 'Diteruskan ke mitra dan dinas terkait; program sedang disiapkan.', 'Program telah dilaksanakan. Terima kasih atas aspirasinya!'];
      for (let k = 0; k <= idx; k++) riwayat.push({ id: uid('RW'), aspirasiId: id, tanggal: iso(t + k * (r[7] * D / (idx + 1.5))), status: STATUSES[k], catatan: notes[k], oleh: k === 0 ? 'Sistem' : 'Tim Aspirasi AMPG' });
    });
    const komentar = [
      ['ASP-1003', 'Gilang', 'Setuju banget, komunitas di Tobelo butuh tempat latihan.', 'Terbit'],
      ['ASP-1003', 'Anonim', 'Semoga bisa sampai ke kecamatan juga.', 'Terbit'],
      ['ASP-1001', 'Mega', 'Akses modal ini penting sekali buat UMKM muda.', 'Terbit'],
      ['ASP-1007', 'Anonim', 'Di desa kami juga sama, sinyal hilang kalau hujan.', 'Terbit'],
      ['ASP-1002', 'Fikri', 'Mohon kelas daringnya juga ada sertifikat.', 'Menunggu']
    ].map(function (c, i) { return { id: 'KMN-' + (i + 1), aspirasiId: c[0], tanggal: iso(now - (i + 1) * 5 * H), nama: c[1], isi: c[2], moderasi: c[3] }; });
    komentar.forEach(function (c) { if (c.moderasi === 'Terbit') { const a = aspirasi.find(function (x) { return x.id === c.aspirasiId; }); a.komentar++; } });
    // satu aspirasi masih menunggu moderasi
    aspirasi.push({ id: 'ASP-1017', kode: 'DEMO17', tanggal: iso(now - 20 * 60e3), nama: 'Hana', usia: 20, kota: 'Kota Ternate', kategori: 'Pendidikan', isi: 'Perpustakaan daerah buka sampai malam dan ada ruang belajar bersama ber-WiFi.', anonim: false, setuju: true, moderasi: 'Menunggu', status: 'Diterima', dukungan: 0, komentar: 0, sorot: false, diperbarui: iso(now), alasan: '' });
    riwayat.push({ id: uid('RW'), aspirasiId: 'ASP-1017', tanggal: iso(now - 20 * 60e3), status: 'Diterima', catatan: 'Aspirasi diterima sistem, menunggu moderasi.', oleh: 'Sistem' });

    const ymd = function (ms) { const d = new Date(ms + 9 * H); return d.toISOString().slice(0, 10); };
    const program = [
      ['Sekolah Kader Muda', 'Kaderisasi & Pengembangan SDM', 'Pendidikan kader berjenjang: kepemimpinan, manajemen organisasi, dan etika publik.', 'Kader muda usia 17–30 tahun', 'Feb – Jun 2027', 'Kota Ternate', 'Berlangsung', true],
      ['Kelas Kepemimpinan Pelajar', 'Pendidikan & Kepemudaan', 'Kelas akhir pekan untuk ketua OSIS dan organisasi pelajar se-Maluku Utara.', 'Pelajar SMA/SMK', 'Setiap Sabtu', '10 kabupaten/kota', 'Berlangsung', true],
      ['Inkubator Wirausaha Muda', 'Ekonomi Kreatif & Kewirausahaan', 'Pendampingan 12 minggu: model bisnis, legalitas usaha, pemasaran digital, dan akses pembiayaan.', '40 wirausaha muda', 'Mar – Mei 2027', 'Kota Ternate & daring', 'Direncanakan', true],
      ['Aksi Hijau Pesisir', 'Sosial & Lingkungan', 'Penanaman mangrove dan bersih pantai bersama pelajar dan nelayan muda.', 'Komunitas pesisir', 'Jan 2027', 'Tidore & Halmahera Barat', 'Direncanakan', true],
      ['Literasi Digital Desa', 'Inovasi & Teknologi', 'Pelatihan literasi digital, keamanan data, dan konten kreatif untuk pemuda desa.', 'Pemuda desa & UMKM', 'Okt – Des 2026', 'Pulau Morotai', 'Selesai', true],
      ['Forum Kemitraan Pemuda', 'Kolaborasi & Kemitraan', 'Forum rutin bersama kampus, dunia usaha, dan komunitas untuk program bersama.', 'Organisasi kepemudaan', 'Triwulanan', 'Sofifi', 'Berlangsung', true],
      ['Beasiswa Vokasi Kepulauan', 'Pendidikan & Kepemudaan', 'Bantuan biaya pelatihan bersertifikat untuk pemuda dari pulau-pulau terluar.', 'Pemuda Sula & Taliabu', 'Batch 1 2026', 'Kepulauan Sula', 'Selesai', false],
      ['Relawan Tanggap Bencana', 'Sosial & Lingkungan', 'Pembentukan dan pelatihan relawan muda siaga bencana di tiap kecamatan.', 'Relawan muda', 'Apr 2027', 'Halmahera Utara', 'Direncanakan', false]
    ].map(function (p, i) { return { id: 'PRG-' + (i + 1), judul: p[0], kategori: p[1], ringkas: p[2], deskripsi: p[2] + '\n\nProgram ini merupakan bagian dari rencana kerja AMPG Maluku Utara. Pelaksanaannya terbuka bagi kader dan pemuda, dan setiap perkembangan dilaporkan di halaman ini.\n\n(Contoh teks pada mode demo — isi sebenarnya dikelola dari panel admin.)', tujuan: 'Meningkatkan kapasitas peserta\nMembangun jejaring antarpemuda\nMenghasilkan aksi nyata yang terukur', sasaran: p[3], pelaksanaan: p[4], lokasi: p[5], gambar: '', dokumentasi: '', status: p[6], unggulan: p[7], urut: i + 1, aktif: true }; });

    const galeri = function (n, hue) { const out = []; for (let i = 1; i <= n; i++) out.push('data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520"><rect width="800" height="520" fill="' + ['#FFE98A', '#A8DDE8', '#FFD3C7', '#DDF0CF'][(i + hue) % 4] + '"/><g fill="none" stroke="#171717" stroke-width="10" stroke-linejoin="round"><rect x="290" y="190" width="220" height="150" rx="22"/><circle cx="400" cy="265" r="42"/><path d="M340 190l20-30h80l20 30"/></g><text x="400" y="420" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="34" fill="#171717">Dokumentasi ' + i + ' (contoh)</text></svg>')); return out.join('\n'); };
    const kegiatan = [
      ['Konsolidasi Kader AMPG Kota Ternate', 'Organisasi', -10, '09.00 WIT', 'Aula Sekretariat AMPG', 'Kota Ternate', 'Terlaksana', true, 4],
      ['Pelatihan Kepemimpinan Kader Muda AMPG', 'Kaderisasi', -14, '08.30 WIT', 'Gedung Serbaguna', 'Kota Tidore Kepulauan', 'Terlaksana', false, 3],
      ['Aksi Peduli Lingkungan AMPG', 'Sosial', -22, '07.00 WIT', 'Pantai Sulamadaha', 'Kota Ternate', 'Terlaksana', false, 4],
      ['Diskusi Publik Ekonomi Kreatif Pemuda', 'Ekonomi', -35, '14.00 WIT', 'Ruang Kreatif Tobelo', 'Halmahera Utara', 'Terlaksana', false, 2],
      ['Turnamen Futsal Antarpemuda', 'Olahraga & Budaya', -48, '15.00 WIT', 'GOR Kie Raha', 'Halmahera Selatan', 'Terlaksana', false, 3],
      ['Penandatanganan Kerja Sama dengan Kampus', 'Kemitraan', -70, '10.00 WIT', 'Rektorat Universitas', 'Kota Ternate', 'Terlaksana', false, 2],
      ['Rapat Koordinasi Program AMPG Daerah', 'Organisasi', 1, '10.00 WIT', 'Sekretariat AMPG', 'Kota Ternate', 'Mendatang', false, 0],
      ['Bakti Sosial Pemuda AMPG', 'Sosial', 7, '08.00 WIT', 'Kelurahan Kalumata', 'Kota Ternate', 'Mendatang', false, 0],
      ['Sekolah Kader Angkatan I', 'Kaderisasi', 21, '08.00 WIT', 'Balai Diklat', 'Kota Tidore Kepulauan', 'Mendatang', false, 0],
      ['Festival Pemuda Moloku Kie Raha', 'Olahraga & Budaya', 45, '16.00 WIT', 'Lapangan Kantor Gubernur', 'Kota Tidore Kepulauan', 'Mendatang', false, 0]
    ].map(function (k, i) { return { id: 'KGT-' + (i + 1), judul: k[0], kategori: k[1], tanggal: ymd(now + k[2] * D), waktu: k[3], lokasi: k[4], kota: k[5], ringkas: (k[6] === 'Terlaksana' ? 'Kegiatan ' : 'Agenda ') + k[0].toLowerCase() + ' bersama kader dan pemuda setempat.', deskripsi: k[0] + ' diikuti kader dan pemuda dari berbagai kecamatan.\n\nKegiatan membahas program kerja, penguatan organisasi, dan rencana aksi bersama masyarakat.\n\n(Contoh teks pada mode demo — isi sebenarnya dikelola dari panel admin.)', sampul: '', galeri: k[8] ? galeri(k[8], i) : '', video: '', status: k[6], unggulan: k[7], aktif: true }; });

    const struktur = [
      ['(Nama Ketua)', 'Ketua', 'Pimpinan Inti', ''], ['(Nama Wakil Ketua)', 'Wakil Ketua', 'Pimpinan Inti', ''],
      ['(Nama Sekretaris)', 'Sekretaris', 'Pimpinan Inti', ''], ['(Nama Wakil Sekretaris)', 'Wakil Sekretaris', 'Pimpinan Inti', ''],
      ['(Nama Bendahara)', 'Bendahara', 'Pimpinan Inti', ''], ['(Nama Wakil Bendahara)', 'Wakil Bendahara', 'Pimpinan Inti', ''],
      ['(Nama Pengurus)', 'Ketua Bidang', 'Bidang', 'Kaderisasi & Organisasi'], ['(Nama Pengurus)', 'Anggota', 'Bidang', 'Kaderisasi & Organisasi'],
      ['(Nama Pengurus)', 'Ketua Bidang', 'Bidang', 'Pendidikan & Kepemudaan'], ['(Nama Pengurus)', 'Anggota', 'Bidang', 'Pendidikan & Kepemudaan'],
      ['(Nama Pengurus)', 'Ketua Bidang', 'Bidang', 'Ekonomi Kreatif'], ['(Nama Pengurus)', 'Ketua Bidang', 'Bidang', 'Sosial & Lingkungan'],
      ['(Nama Pengurus)', 'Ketua Bidang', 'Bidang', 'Media & Komunikasi'], ['(Nama Pengurus)', 'Anggota', 'Bidang', 'Media & Komunikasi']
    ].map(function (r, i) { return { id: 'STR-' + (i + 1), nama: r[0], jabatan: r[1], kelompok: r[2], bidang: r[3], foto: '', urut: i + 1, aktif: true }; });

    const anggota = [
      { id: 'AGT-1', kode: 'REG-DEMO01', noAnggota: 'AMPG-MU-2026-0101', tanggal: iso(now - 40 * D), nama: 'Anggota Contoh', nik: '8271000000000001', tempatLahir: 'Ternate', tanggalLahir: '2001-05-17', jenisKelamin: 'Laki-laki', alamat: 'Jl. Contoh No. 1, Ternate', domisili: 'Kel. Gamalama', kota: 'Kota Ternate', hp: '081200000001', email: '', status: 'Aktif', alasan: '', diverifikasi: iso(now - 35 * D), verifikator: 'admin' },
      { id: 'AGT-2', kode: 'REG-DEMO02', noAnggota: '', tanggal: iso(now - 2 * D), nama: 'Pendaftar Contoh', nik: '8271000000000002', tempatLahir: 'Tobelo', tanggalLahir: '1999-08-20', jenisKelamin: 'Perempuan', alamat: 'Desa Contoh, Tobelo', domisili: 'Kec. Tobelo', kota: 'Halmahera Utara', hp: '081200000002', email: 'contoh@mail.id', status: 'Menunggu', alasan: '', diverifikasi: '', verifikator: '' },
      { id: 'AGT-3', kode: 'REG-DEMO03', noAnggota: 'AMPG-MU-2026-0102', tanggal: iso(now - 30 * D), nama: 'Kader Morotai', nik: '8271000000000003', tempatLahir: 'Daruba', tanggalLahir: '2000-02-02', jenisKelamin: 'Laki-laki', alamat: 'Daruba, Morotai', domisili: 'Kec. Morotai Selatan', kota: 'Pulau Morotai', hp: '081200000003', email: '', status: 'Aktif', alasan: '', diverifikasi: iso(now - 28 * D), verifikator: 'admin' }
    ];

    return {
      aspirasi: aspirasi, riwayat: riwayat, komentar: komentar, kategori: cats, program: program, kegiatan: kegiatan, struktur: struktur, anggota: anggota,
      dukungan: {}, seq: 102,
      pengguna: [
        { username: 'admin', nama: 'Admin Demo', role: 'admin', aktif: true, sandi: 'demo123', dibuat: iso(now - 30 * D), loginTerakhir: '' },
        { username: 'petugas', nama: 'Petugas Demo', role: 'petugas', aktif: true, sandi: 'demo123', dibuat: iso(now - 20 * D), loginTerakhir: '' }
      ],
      audit: [],
      pengaturan: {
        SITE_NAMA: 'AMPG Maluku Utara', ORGANISASI: 'Angkatan Muda Partai Golkar Maluku Utara',
        HERO_SUB: 'AMPG Maluku Utara hadir sebagai wadah pengembangan generasi muda, membangun kolaborasi, memperkuat kaderisasi, dan menghadirkan aksi nyata bagi masyarakat.',
        HERO_FOTO: '',
        TENTANG: 'AMPG Maluku Utara adalah organisasi kepemudaan yang menjadi ruang tumbuh bagi generasi muda untuk belajar memimpin, berorganisasi, dan berkontribusi bagi daerah.',
        VISI: 'Menjadi wadah generasi muda Maluku Utara yang berkarakter, berdaya saing, dan berkontribusi nyata bagi masyarakat.',
        MISI: 'Memperkuat kaderisasi dan kepemimpinan pemuda\nMendorong pendidikan, kewirausahaan, dan inovasi\nMenghadirkan aksi sosial yang berdampak\nMembangun kolaborasi dengan berbagai pihak',
        PERAN: 'Kaderisasi, wadah aspirasi pemuda, dan penggerak aksi sosial di 10 kabupaten/kota.', PERIODE: '2026–2031',
        AUTO_TERBIT: 'false', KOMENTAR_AUTO: 'false', MAKS_KARAKTER: '500', KATA_TERLARANG: 'anjing,babi,bangsat',
        KONTAK_WA: '6281200000000', KONTAK_EMAIL: 'sekretariat@ampgmalut.id', INSTAGRAM: 'https://instagram.com/', YOUTUBE: 'https://youtube.com/', TIKTOK: 'https://tiktok.com/', X_TWITTER: 'https://x.com/', FACEBOOK: '',
        ALAMAT: 'Sekretariat AMPG Maluku Utara, Kota Ternate', PENGUMUMAN: '', WA_GRUP_ID: '', WA_GRUP_NAMA: '', SITE_URL: '', WA_GRUP_LINK: '', KTA_CADANGAN_PENGURUS: '100'
      }
    };
  }

  let db;
  try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { db = null; }
  if (!db) { db = seed(); save(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }

  /* ---------- helper ---------- */
  const ok = function (data, message) { return { success: true, data: data === undefined ? null : data, message: message || '' }; };
  const fail = function (message, code) { return { success: false, message: message, code: code || '' }; };
  const mask = function (t) { return String(t || '').replace(/(\+?\d[\d\s.-]{8,}\d)/g, '••••••').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '••••@••••'); };
  function pub(a) {
    return { id: a.id, nama: a.anonim ? 'Anonim' : a.nama, usia: a.anonim ? null : a.usia, kota: a.kota, kategori: a.kategori, isi: mask(a.isi), anonim: !!a.anonim, status: a.status, dukungan: a.dukungan, komentar: a.komentar, tanggal: a.tanggal, sorot: !!a.sorot };
  }
  const published = function () { return db.aspirasi.filter(function (a) { return a.moderasi === 'Terbit'; }); };
  const isToday = function (t) { const d = new Date(t), n = new Date(); return d.toDateString() === n.toDateString(); };
  function stats() {
    const p = published();
    const byStatus = {}; STATUSES.forEach(function (s) { byStatus[s] = 0; });
    const byKota = {}, byKat = {};
    p.forEach(function (a) { byStatus[a.status] = (byStatus[a.status] || 0) + 1; byKota[a.kota] = (byKota[a.kota] || 0) + 1; byKat[a.kategori] = (byKat[a.kategori] || 0) + 1; });
    const pengirim = new Set(db.aspirasi.map(function (a) { return a.nama + a.kota; }));
    return {
      total: p.length, hariIni: db.aspirasi.filter(function (a) { return isToday(a.tanggal); }).length,
      ditindaklanjuti: byStatus['Ditindaklanjuti'], selesai: byStatus['Selesai'],
      partisipan: pengirim.size + db.anggota.length, perStatus: byStatus,
      perWilayah: Object.keys(byKota).map(function (k) { return { nama: k, jumlah: byKota[k] }; }).sort(function (a, b) { return b.jumlah - a.jumlah; }),
      perKategori: Object.keys(byKat).map(function (k) { return { nama: k, jumlah: byKat[k] }; }).sort(function (a, b) { return b.jumlah - a.jumlah; }),
      terakhir: p.length ? p.slice().sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); })[0].tanggal : null
    };
  }
  function listFilter(list, d) {
    let r = list.slice();
    if (d.kategori) r = r.filter(function (a) { return a.kategori === d.kategori; });
    if (d.kota) r = r.filter(function (a) { return a.kota === d.kota; });
    if (d.status) r = r.filter(function (a) { return a.status === d.status; });
    if (d.moderasi) r = r.filter(function (a) { return a.moderasi === d.moderasi; });
    if (d.sorot) r = r.filter(function (a) { return a.sorot; });
    if (d.q) { const q = String(d.q).toLowerCase(); r = r.filter(function (a) { return (a.isi + ' ' + a.kota + ' ' + a.kategori + ' ' + (a.anonim ? '' : a.nama)).toLowerCase().indexOf(q) > -1; }); }
    if (d.sort === 'populer') r.sort(function (a, b) { return b.dukungan - a.dukungan || b.tanggal.localeCompare(a.tanggal); });
    else r.sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); });
    return r;
  }
  function page(list, d, size) {
    size = Math.min(Number(d.size) || size || 12, 100); const p = Math.max(1, Number(d.page) || 1);
    return { items: list.slice((p - 1) * size, p * size), total: list.length, page: p, pages: Math.max(1, Math.ceil(list.length / size)) };
  }
  function addAudit(me, aksi, entitas, detail) { db.audit.unshift({ tanggal: iso(Date.now()), user: me.username, role: me.role, aksi: aksi, entitas: entitas, detail: detail || '' }); db.audit = db.audit.slice(0, 500); }
  function session(token) {
    const u = db.pengguna.find(function (x) { return 'demo.' + x.username === token && x.aktif; });
    return u ? { username: u.username, nama: u.nama, role: u.role } : null;
  }
  const ADMIN_ONLY = ['admin.foto.bersihkan', 'admin.kta.susun', 'admin.anggota.foto', 'admin.upload.foto', 'admin.rahasia.simpan', 'admin.wa.status', 'admin.wa.grup', 'admin.kegiatan.kirimWa', 'admin.aspirasi.hapus', 'admin.kategori.simpan', 'admin.kategori.hapus', 'admin.program.list', 'admin.program.simpan', 'admin.program.hapus', 'admin.kegiatan.list', 'admin.kegiatan.simpan', 'admin.kegiatan.hapus', 'admin.struktur.list', 'admin.struktur.simpan', 'admin.struktur.hapus', 'admin.anggota.list', 'admin.anggota.detail', 'admin.anggota.status', 'admin.anggota.hapus', 'admin.anggota.ubah', 'admin.pengguna.list', 'admin.pengguna.simpan', 'admin.pengguna.hapus', 'admin.pengaturan.simpan', 'admin.audit.list'];
  function crud(table, prefix, d, me, fields) {
    if (d.id) {
      const it = db[table].find(function (x) { return x.id === d.id; });
      if (!it) return fail('Data tidak ditemukan.');
      fields.forEach(function (f) { if (d[f] !== undefined) it[f] = d[f]; });
      addAudit(me, 'UBAH', table + ':' + d.id, it.judul || it.nama || '');
      save(); return ok(it, 'Perubahan tersimpan.');
    }
    const it = { id: uid(prefix) }; fields.forEach(function (f) { it[f] = d[f] === undefined ? '' : d[f]; });
    db[table].push(it); addAudit(me, 'TAMBAH', table + ':' + it.id, it.judul || it.nama || ''); save();
    return ok(it, 'Data ditambahkan.');
  }

  const PKAT = ['Kaderisasi & Pengembangan SDM', 'Pendidikan & Kepemudaan', 'Ekonomi Kreatif & Kewirausahaan', 'Sosial & Lingkungan', 'Inovasi & Teknologi', 'Kolaborasi & Kemitraan'];
  const WMALUT = ['Kota Ternate', 'Kota Tidore Kepulauan', 'Halmahera Barat', 'Halmahera Tengah', 'Halmahera Utara', 'Halmahera Selatan', 'Halmahera Timur', 'Kepulauan Sula', 'Pulau Morotai', 'Pulau Taliabu'];
  const lines = function (v) { return String(v || '').split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean); };
  const todayYmd = function () { return new Date(Date.now() + 9 * H).toISOString().slice(0, 10); };
  function umur(ymd) { const b = ymd.split('-').map(Number), n = todayYmd().split('-').map(Number); let u = n[0] - b[0]; if (n[1] < b[1] || (n[1] === b[1] && n[2] < b[2])) u--; return u; }
  function progPub() { return db.program.filter(function (p) { return p.aktif; }).sort(function (x, y) { return x.urut - y.urut; }).map(function (p) { return Object.assign({}, p, { tujuan: lines(p.tujuan), dokumentasi: lines(p.dokumentasi), aktif: undefined }); }); }
  function kegPub() { return db.kegiatan.filter(function (k) { return k.aktif; }).sort(function (x, y) { return y.tanggal.localeCompare(x.tanggal); }).map(function (k) { return Object.assign({}, k, { galeri: lines(k.galeri), aktif: undefined }); }); }
  function strPub() { return db.struktur.filter(function (r) { return r.aktif; }).sort(function (x, y) { return x.urut - y.urut; }); }
  function kRingkas(k) { return { id: k.id, judul: k.judul, kategori: k.kategori, tanggal: k.tanggal, waktu: k.waktu, lokasi: k.lokasi, kota: k.kota, sampul: k.sampul, status: k.status }; }
  function org() {
    const ak = db.anggota.filter(function (a) { return a.status === 'Aktif'; }), keg = db.kegiatan.filter(function (k) { return k.aktif && k.status !== 'Dibatalkan'; });
    const wil = {}, per = {};
    ak.forEach(function (a) { wil[a.kota] = 1; per[a.kota] = (per[a.kota] || 0) + 1; }); keg.forEach(function (k) { if (WMALUT.indexOf(k.kota) > -1) wil[k.kota] = 1; });
    const norm = function (n) { let x = String(n || '').trim(); if (!x || /^\(.*\)$/.test(x)) return ''; x = x.split(',')[0].toLowerCase().replace(/^((dr|drs|dra|ir|prof|h|hj|kh)\.?\s+)+/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); return x.length >= 2 ? x : ''; };
    const kader = {}; db.struktur.forEach(function (r) { if (r.aktif) { const k = norm(r.nama); if (k) kader[k] = 1; } }); ak.forEach(function (a) { const k = norm(a.nama); if (k) kader[k] = 1; });
    return { kader: Object.keys(kader).length, aspirasiMasuk: db.aspirasi.filter(function (x) { return x.moderasi !== 'Ditolak'; }).length,
      anggota: ak.length, program: progPub().length, kegiatan: keg.length, wilayah: Object.keys(wil).length, perWilayah: Object.keys(per).map(function (k) { return { nama: k, jumlah: per[k] }; }) };
  }
  /* Nomor KTA (demo): pengurus 0001… dulu, anggota setelah cadangan */
  function nNama(n) { let x = String(n || '').trim(); if (!x || /^\(.*\)$/.test(x)) return ''; x = x.split(',')[0].toLowerCase().replace(/^((dr|drs|dra|ir|prof|h|hj|kh)\.?\s+)+/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); return x.length >= 2 ? x : ''; }
  function kCad() { const n = Math.floor(Number(db.pengaturan.KTA_CADANGAN_PENGURUS)); return n >= 10 && n <= 2000 ? n : 100; }
  function kFmt(q) { return 'AMPG-MU-' + new Date().getFullYear() + '-' + ('000' + q).slice(-4); }
  function kSeq(no) { const m = String(no || '').match(/-(\d{4,})$/); return m ? Number(m[1]) : 0; }
  function kRank(j) { const R = [/^ketua(\s|$)/i, /^wakil ketua/i, /^sekretaris/i, /^wakil sekretaris/i, /^bendahara/i, /^wakil bendahara/i]; for (let i = 0; i < R.length; i++) if (R[i].test(String(j || '').trim())) return i; return 50; }
  function kUrutan() {
    return db.struktur.map(function (r, i) { return { r: r, i: i }; }).filter(function (x) { return x.r.aktif && nNama(x.r.nama); })
      .sort(function (a, b) { return ((a.r.kelompok === 'Bidang') - (b.r.kelompok === 'Bidang')) || ((Number(a.r.urut) || 0) - (Number(b.r.urut) || 0)) || (a.i - b.i); })
      .map(function (x) { return x.r; });
  }
  function kSusun(ulang) {
    const cad = kCad(), urut = kUrutan(), nomor = {}, unik = []; let q = 0;
    urut.forEach(function (r) { const k = nNama(r.nama); if (!(k in nomor)) { nomor[k] = ''; unik.push(k); } });
    if (unik.length > cad) throw new Error('Jumlah pengurus (' + unik.length + ') melebihi cadangan nomor (' + cad + ').');
    const kunci = {}; if (!ulang) db.anggota.forEach(function (a) { const s2 = kSeq(a.noAnggota), k = nNama(a.nama); if (s2 && s2 <= cad && !(k in nomor)) kunci[s2] = k; });
    unik.forEach(function (k) { do { q++; } while (kunci[q] && kunci[q] !== k); nomor[k] = kFmt(q); });
    db.struktur.forEach(function (r) { r.noKta = r.aktif && nomor[nNama(r.nama)] ? nomor[nNama(r.nama)] : ''; });
    let ub = 0;
    if (ulang) { let sq = cad; db.anggota.filter(function (a) { return a.noAnggota || a.status === 'Aktif'; }).sort(function (a, b) { return String(a.diverifikasi || a.tanggal).localeCompare(String(b.diverifikasi || b.tanggal)); })
      .forEach(function (a) { const no = nomor[nNama(a.nama)] || kFmt(++sq); if (a.noAnggota !== no) { a.noAnggota = no; ub++; } }); db.seq = sq; }
    else db.anggota.forEach(function (a) { const k = nNama(a.nama); if (nomor[k] && a.noAnggota && a.noAnggota !== nomor[k] && kSeq(a.noAnggota) <= cad) { a.noAnggota = nomor[k]; ub++; } });
    return { pengurus: urut.map(function (r) { return { nama: r.nama, jabatan: r.jabatan, kelompok: r.kelompok, bidang: r.bidang || '', noKta: nomor[nNama(r.nama)] }; }), jumlah: unik.length, cadangan: cad, anggotaDiubah: ub };
  }
  function kUsed(exS, exA) { const u = {}; db.struktur.forEach(function (r) { if (r.id !== exS && r.aktif && kSeq(r.noKta)) u[kSeq(r.noKta)] = 1; }); db.anggota.forEach(function (a) { if (a.id !== exA && kSeq(a.noAnggota)) u[kSeq(a.noAnggota)] = 1; }); return u; }
  function kPengurus(o) { if (!o.aktif) { o.noKta = ''; return; } if (o.noKta || !nNama(o.nama)) return; const sm = db.struktur.find(function (r) { return r.id !== o.id && r.aktif && r.noKta && nNama(r.nama) === nNama(o.nama); }); if (sm) { o.noKta = sm.noKta; return; } const u = kUsed(o.id), c = kCad(); for (let q = 1; q <= c; q++) if (!u[q]) { o.noKta = kFmt(q); return; } }
  function kAnggota(a) {
    const p = db.struktur.find(function (r) { return r.aktif && r.noKta && nNama(r.nama) === nNama(a.nama); });
    if (p && !db.anggota.some(function (x) { return x.id !== a.id && kSeq(x.noAnggota) === kSeq(p.noKta); })) return p.noKta;
    const u = kUsed('', a.id); let q = Math.max(db.seq || 0, kCad()); do { q++; } while (u[q]); db.seq = q; return kFmt(q);
  }
  function agView(a, full) { const c = Object.assign({}, a); c.adaFoto = !!a.foto; delete c.foto; c.umur = umur(a.tanggalLahir); if (!full) { c.nik = a.nik.slice(0, 4) + '••••••••' + a.nik.slice(-4); delete c.alamat; } return c; }

  /* ---------- router ---------- */
  function handle(req) {
    const a = req.action, d = req.data || {}, cid = req.clientId || 'x';
    try {
      const FORM = { 'aspirasi.submit': 'asp', 'komentar.kirim': 'kom', 'anggota.daftar': 'reg' };
      if (FORM[a]) {
        const p = String(d.ft || '').split('.');
        if (p[0] !== 'demo' || p[1] !== FORM[a]) return { success: false, message: 'Formulir sudah terlalu lama dibuka. Silakan kirim lagi.', code: 'FORM_TOKEN' };
        if (Date.now() - Number(p[2]) < 1500) return { success: false, message: 'Pengisian terlalu cepat. Tunggu beberapa detik lalu kirim lagi.', code: 'FORM_TOKEN' };
      }
      switch (a) {
        case 'public.boot': {
          const p = published().sort(function (x, y) { return y.tanggal.localeCompare(x.tanggal); });
          return ok({ settings: db.pengaturan, categories: db.kategori.filter(function (k) { return k.aktif; }), stats: stats(), latest: p.slice(0, 6).map(pub), wilayah: null });
        }
        case 'aspirasi.list': return ok(Object.assign(page(listFilter(published(), d), d), { items: page(listFilter(published(), d), d).items.map(pub) }));
        case 'aspirasi.detail': {
          const it = published().find(function (x) { return x.id === d.id; });
          if (!it) return fail('Aspirasi tidak ditemukan atau belum diterbitkan.');
          return ok({ item: pub(it), riwayat: db.riwayat.filter(function (r) { return r.aspirasiId === it.id; }).sort(function (x, y) { return y.tanggal.localeCompare(x.tanggal); }), komentar: db.komentar.filter(function (k) { return k.aspirasiId === it.id && k.moderasi === 'Terbit'; }).map(function (k) { return { nama: k.nama, isi: mask(k.isi), tanggal: k.tanggal }; }) });
        }
        case 'form.token': if (['asp', 'kom', 'reg'].indexOf(d.scope) < 0) return fail('Formulir tidak dikenal.'); return ok({ token: 'demo.' + d.scope + '.' + Date.now() + '.' + Math.random().toString(36).slice(2), minDetik: { asp: 3, kom: 2, reg: 5 }[d.scope] || 3 });
        case 'aspirasi.submit': {
          if (d.website) return ok({ kode: 'OK' }, 'Terkirim.');
          const isi = String(d.isi || '').trim(), maks = Number(db.pengaturan.MAKS_KARAKTER) || 500;
          if (isi.length < 20) return fail('Isi aspirasi minimal 20 karakter.');
          if (isi.length > maks) return fail('Isi aspirasi maksimal ' + maks + ' karakter.');
          if (!d.kota || !d.kategori) return fail('Lengkapi kota/kabupaten dan kategori.');
          if (!d.setuju) return fail('Centang persetujuan publikasi terlebih dahulu.');
          if (!d.anonim && !String(d.nama || '').trim()) return fail('Isi nama/alias atau pilih kirim sebagai anonim.');
          const terlarang = String(db.pengaturan.KATA_TERLARANG || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
          const flagged = terlarang.some(function (w) { return isi.toLowerCase().indexOf(w) > -1; });
          const auto = db.pengaturan.AUTO_TERBIT === 'true' && !flagged;
          const it = { id: uid('ASP'), kode: kode(), tanggal: iso(Date.now()), nama: d.anonim ? 'Anonim' : String(d.nama).trim().slice(0, 40), usia: Number(d.usia) || null, kota: d.kota, kategori: d.kategori, isi: isi, anonim: !!d.anonim, setuju: true, moderasi: auto ? 'Terbit' : 'Menunggu', status: 'Diterima', dukungan: 0, komentar: 0, sorot: false, diperbarui: iso(Date.now()), alasan: '' };
          db.aspirasi.push(it);
          db.riwayat.push({ id: uid('RW'), aspirasiId: it.id, tanggal: it.tanggal, status: 'Diterima', catatan: auto ? 'Aspirasi diterima dan langsung diterbitkan.' : 'Aspirasi diterima sistem, menunggu moderasi.', oleh: 'Sistem' });
          save();
          return ok({ id: it.id, kode: it.kode, terbit: auto, item: auto ? pub(it) : null }, auto ? 'Aspirasi terkirim dan sudah tampil di papan!' : 'Aspirasi terkirim! Akan tampil setelah ditinjau moderator.');
        }
        case 'aspirasi.dukung': {
          const it = published().find(function (x) { return x.id === d.id; });
          if (!it) return fail('Aspirasi tidak ditemukan.');
          const k = it.id + '|' + cid, on = !db.dukungan[k];
          if (on) { db.dukungan[k] = 1; it.dukungan++; } else { delete db.dukungan[k]; it.dukungan = Math.max(0, it.dukungan - 1); }
          save(); return ok({ dukungan: it.dukungan, didukung: on });
        }
        case 'aspirasi.lacak': {
          const it = db.aspirasi.find(function (x) { return x.kode === String(d.kode || '').trim().toUpperCase(); });
          if (!it) return fail('Kode pelacakan tidak ditemukan. Periksa kembali kode Anda.');
          return ok({ id: it.id, kategori: it.kategori, isi: mask(it.isi), tanggal: it.tanggal, status: it.status, moderasi: it.moderasi, alasan: it.moderasi === 'Ditolak' ? it.alasan : '', riwayat: db.riwayat.filter(function (r) { return r.aspirasiId === it.id; }).sort(function (x, y) { return y.tanggal.localeCompare(x.tanggal); }) });
        }
        case 'komentar.kirim': {
          if (d.website) return ok({}, 'Terkirim.');
          const isi = String(d.isi || '').trim();
          if (isi.length < 3 || isi.length > 300) return fail('Komentar 3–300 karakter.');
          const auto = db.pengaturan.KOMENTAR_AUTO === 'true';
          const c = { id: uid('KMN'), aspirasiId: d.id, tanggal: iso(Date.now()), nama: String(d.nama || '').trim().slice(0, 40) || 'Anonim', isi: isi, moderasi: auto ? 'Terbit' : 'Menunggu' };
          db.komentar.push(c);
          if (auto) { const it = db.aspirasi.find(function (x) { return x.id === d.id; }); if (it) it.komentar++; }
          save();
          return ok({ tampil: auto, komentar: { nama: c.nama, isi: c.isi, tanggal: c.tanggal } }, auto ? 'Komentar terkirim.' : 'Komentar terkirim dan menunggu moderasi.');
        }
        case 'beranda.data': {
          const today = todayYmd(), keg = db.kegiatan.filter(function (k) { return k.aktif && k.status !== 'Dibatalkan'; }).sort(function (x, y) { return y.tanggal.localeCompare(x.tanggal); });
          const agenda = keg.filter(function (k) { return k.status === 'Mendatang' && k.tanggal >= today; }).sort(function (x, y) { return x.tanggal.localeCompare(y.tanggal); }).slice(0, 4).map(kRingkas);
          const terbaru = keg.filter(function (k) { return k.status === 'Terlaksana' || k.tanggal < today; }).slice(0, 4).map(kRingkas);
          const progs = progPub(), ung = progs.filter(function (p) { return p.unggulan; });
          const str = strPub(), cari = function (re) { const r = str.find(function (x) { return re.test(x.jabatan); }); return r ? r.nama : ''; };
          const bid = {}; str.forEach(function (x) { if (x.kelompok === 'Bidang' && x.bidang) bid[x.bidang] = 1; });
          return ok({ org: org(), agenda: agenda, kegiatan: terbaru,
            program: (ung.length ? ung : progs).slice(0, 6).map(function (p) { return { id: p.id, judul: p.judul, kategori: p.kategori, ringkas: p.ringkas, gambar: p.gambar, status: p.status, sasaran: p.sasaran }; }),
            programPerKategori: PKAT.map(function (k) { return { nama: k, jumlah: progs.filter(function (p) { return p.kategori === k; }).length }; }),
            struktur: { ketua: cari(/^ketua(\s|$)/i), sekretaris: cari(/^sekretaris/i), bendahara: cari(/^bendahara/i), bidang: Object.keys(bid).length, jumlah: str.length },
            aspirasi: { populer: listFilter(published(), { sort: 'populer' }).slice(0, 3).map(pub) } });
        }
        case 'program.list': return ok(progPub().map(function (p) { const c = Object.assign({}, p); delete c.deskripsi; delete c.tujuan; delete c.dokumentasi; return c; }));
        case 'program.detail': { const p = progPub().find(function (x) { return x.id === d.id; }); return p ? ok(p) : fail('Program tidak ditemukan.'); }
        case 'kegiatan.list': return ok(kegPub().map(function (k) { const c = Object.assign({}, k); c.jumlahFoto = k.galeri.length; delete c.galeri; delete c.deskripsi; return c; }));
        case 'kegiatan.detail': {
          const all = kegPub(), k = all.find(function (x) { return x.id === d.id; });
          if (!k) return fail('Kegiatan tidak ditemukan.');
          return ok({ item: k, lainnya: all.filter(function (x) { return x.id !== k.id && x.status !== 'Dibatalkan'; }).slice(0, 3).map(kRingkas) });
        }
        case 'struktur.list': return ok({ periode: db.pengaturan.PERIODE, pengurus: strPub() });
        case 'stats.get': return ok(stats());
        case 'anggota.daftar': {
          if (d.website) return ok({ kode: 'REG-' + kode(), nama: d.nama, status: 'Menunggu' });
          const nik = String(d.nik || '').replace(/\D/g, ''), hp = String(d.hp || '').replace(/[\s-]/g, '').replace(/^(\+62|62)/, '0');
          if (String(d.nama || '').trim().length < 3) return fail('Nama lengkap wajib diisi sesuai KTP.');
          if (!/^\d{16}$/.test(nik)) return fail('NIK harus 16 digit angka.');
          if (!/^\d{4}-\d\d-\d\d$/.test(d.tanggalLahir || '')) return fail('Tanggal lahir tidak valid.');
          const u = umur(d.tanggalLahir); if (u < 17 || u > 40) return fail('Usia pendaftar harus 17–40 tahun.');
          if (WMALUT.indexOf(d.kota) < 0) return fail('Pendaftar harus berdomisili di kabupaten/kota Maluku Utara.');
          if (!/^08\d{7,12}$/.test(hp)) return fail('Nomor WhatsApp tidak valid.');
          if (!d.pernyataanData || !d.pernyataanKetentuan) return fail('Centang kedua pernyataan terlebih dahulu.');
          if (d.foto && !/^data:image\/jpeg;base64,/.test(d.foto)) return fail('Format foto tidak dikenali.');
          if (d.foto && String(d.foto).length > 620000) return fail('Ukuran foto terlalu besar. Pilih ulang foto.');
          if (db.anggota.some(function (x) { return x.nik === nik && x.status !== 'Ditolak'; })) return fail('NIK ini sudah terdaftar. Cek status melalui halaman E-Card dengan kode pendaftaran Anda, atau hubungi sekretariat.');
          const ag = { id: uid('AGT'), kode: 'REG-' + kode(), noAnggota: '', tanggal: iso(Date.now()), nama: String(d.nama).trim(), nik: nik, tempatLahir: d.tempatLahir, tanggalLahir: d.tanggalLahir, jenisKelamin: d.jenisKelamin, alamat: d.alamat, domisili: d.domisili, kota: d.kota, hp: hp, email: d.email || '', status: 'Menunggu', alasan: '', diverifikasi: '', verifikator: '', foto: d.foto || '' };
          db.anggota.push(ag); save();
          return ok({ kode: ag.kode, nama: ag.nama, status: ag.status }, 'Pendaftaran terkirim! Simpan kode pendaftaran Anda.');
        }
        case 'anggota.cek': {
          const k = String(d.kode || '').trim().toUpperCase();
          const ag = db.anggota.find(function (x) { return (x.kode === k || x.noAnggota === k) && x.tanggalLahir === d.tanggalLahir; });
          if (!ag) return fail('Data tidak ditemukan. Periksa kembali kode dan tanggal lahir.');
          return ok({ kode: ag.kode, noAnggota: ag.status === 'Aktif' ? ag.noAnggota : '', nama: ag.nama, kota: ag.kota, jenisKelamin: ag.jenisKelamin, status: ag.status, alasan: ag.status === 'Ditolak' || ag.status === 'Nonaktif' ? ag.alasan : '', tanggal: ag.tanggal, diverifikasi: ag.diverifikasi, adaFoto: !!ag.foto, fotoData: ag.status === 'Aktif' ? (ag.foto || '') : '' });
        }
        case 'anggota.foto': {
          const k = String(d.kode || '').trim().toUpperCase();
          const ag = db.anggota.find(function (x) { return (x.kode === k || x.noAnggota === k) && x.tanggalLahir === d.tanggalLahir; });
          if (!ag) return fail('Data tidak ditemukan. Periksa kembali kode dan tanggal lahir.');
          if (!/^data:image\/jpeg;base64,/.test(d.foto || '')) return fail('Format foto tidak dikenali.');
          if (ag.status === 'Ditolak' || ag.status === 'Nonaktif') return fail('Foto tidak dapat diunggah untuk status ' + ag.status + '. Hubungi sekretariat.');
          ag.foto = d.foto; save();
          return ok({ adaFoto: true, fotoData: ag.status === 'Aktif' ? ag.foto : '' }, 'Pas foto tersimpan.');
        }
        case 'auth.login': {
          const u = db.pengguna.find(function (x) { return x.username === String(d.username || '').trim().toLowerCase(); });
          if (!u || u.sandi !== d.password || !u.aktif) return fail('Nama pengguna atau kata sandi salah.');
          u.loginTerakhir = iso(Date.now()); const me = { username: u.username, nama: u.nama, role: u.role };
          addAudit(me, 'LOGIN', 'Akun', ''); save();
          return ok({ token: 'demo.' + u.username, me: me, wajibGanti: false });
        }
      }

      /* ---- rute admin ---- */
      if (a.indexOf('admin.') === 0 || a.indexOf('auth.') === 0) {
        const me = session(req.token);
        if (!me) return fail('Sesi berakhir. Silakan masuk kembali.', 'AUTH');
        if (ADMIN_ONLY.indexOf(a) > -1 && me.role !== 'admin') return fail('Akses ditolak untuk peran Anda.', 'FORBIDDEN');
        switch (a) {
          case 'auth.me': return ok({ me: me });
          case 'auth.logout': return ok({}, 'Berhasil keluar.');
          case 'auth.gantiSandi': { const u = db.pengguna.find(function (x) { return x.username === me.username; }); if (u.sandi !== d.lama) return fail('Kata sandi lama salah.'); if (String(d.baru || '').length < 8) return fail('Kata sandi baru minimal 8 karakter.'); u.sandi = d.baru; save(); return ok({}, 'Kata sandi diperbarui.'); }
          case 'admin.dashboard': {
            const s = stats();
            return ok({ stats: s, menunggu: db.aspirasi.filter(function (x) { return x.moderasi === 'Menunggu'; }).length, komentarMenunggu: db.komentar.filter(function (x) { return x.moderasi === 'Menunggu'; }).length, anggotaMenunggu: db.anggota.filter(function (x) { return x.status === 'Menunggu'; }).length, org: org(), terbaru: db.aspirasi.slice().sort(function (x, y) { return y.tanggal.localeCompare(x.tanggal); }).slice(0, 8), tren: trend() });
          }
          case 'admin.aspirasi.list': { const r = page(listFilter(db.aspirasi, d), d, 20); return ok(r); }
          case 'admin.aspirasi.detail': { const it = db.aspirasi.find(function (x) { return x.id === d.id; }); if (!it) return fail('Tidak ditemukan.'); return ok({ item: it, riwayat: db.riwayat.filter(function (r) { return r.aspirasiId === it.id; }).sort(function (x, y) { return y.tanggal.localeCompare(x.tanggal); }), komentar: db.komentar.filter(function (k) { return k.aspirasiId === it.id; }) }); }
          case 'admin.aspirasi.moderasi': {
            const it = db.aspirasi.find(function (x) { return x.id === d.id; }); if (!it) return fail('Tidak ditemukan.');
            if (['Terbit', 'Ditolak', 'Menunggu'].indexOf(d.moderasi) < 0) return fail('Nilai moderasi tidak valid.');
            it.moderasi = d.moderasi; it.alasan = d.alasan || ''; it.diperbarui = iso(Date.now());
            if (d.moderasi === 'Terbit') it.tanggal = iso(Date.now());
            addAudit(me, 'MODERASI', 'Aspirasi:' + it.id, d.moderasi + (d.alasan ? ' — ' + d.alasan : '')); save();
            return ok(it, 'Aspirasi ' + (d.moderasi === 'Terbit' ? 'diterbitkan.' : d.moderasi === 'Ditolak' ? 'tidak diterbitkan.' : 'dikembalikan ke antrean.'));
          }
          case 'admin.aspirasi.status': {
            const it = db.aspirasi.find(function (x) { return x.id === d.id; }); if (!it) return fail('Tidak ditemukan.');
            if (STATUSES.indexOf(d.status) < 0) return fail('Status tidak valid.');
            if (!String(d.catatan || '').trim()) return fail('Catatan perkembangan wajib diisi agar transparan.');
            const lama = it.status; it.status = d.status; it.diperbarui = iso(Date.now());
            db.riwayat.push({ id: uid('RW'), aspirasiId: it.id, tanggal: iso(Date.now()), status: d.status, catatan: String(d.catatan).trim(), oleh: me.nama });
            addAudit(me, 'UBAH_STATUS', 'Aspirasi:' + it.id, lama + ' → ' + d.status); save();
            return ok(it, 'Status diperbarui menjadi ' + d.status + '.');
          }
          case 'admin.aspirasi.update': { const it = db.aspirasi.find(function (x) { return x.id === d.id; }); if (!it) return fail('Tidak ditemukan.'); if (d.kategori) it.kategori = d.kategori; if (d.sorot !== undefined) it.sorot = !!d.sorot; addAudit(me, 'UBAH', 'Aspirasi:' + it.id, 'kategori/sorot'); save(); return ok(it, 'Tersimpan.'); }
          case 'admin.aspirasi.hapus': { db.aspirasi = db.aspirasi.filter(function (x) { return x.id !== d.id; }); addAudit(me, 'HAPUS', 'Aspirasi:' + d.id, ''); save(); return ok({}, 'Aspirasi dihapus.'); }
          case 'admin.komentar.list': { let r = db.komentar.slice(); if (d.moderasi) r = r.filter(function (k) { return k.moderasi === d.moderasi; }); r.sort(function (x, y) { return y.tanggal.localeCompare(x.tanggal); }); return ok(page(r.map(function (k) { const asp = db.aspirasi.find(function (x) { return x.id === k.aspirasiId; }); return Object.assign({}, k, { aspirasiIsi: asp ? asp.isi.slice(0, 80) : '-' }); }), d, 30)); }
          case 'admin.komentar.moderasi': case 'admin.komentar.hapus': {
            const k = db.komentar.find(function (x) { return x.id === d.id; }); if (!k) return fail('Tidak ditemukan.');
            const asp = db.aspirasi.find(function (x) { return x.id === k.aspirasiId; });
            const wasOn = k.moderasi === 'Terbit';
            if (a === 'admin.komentar.hapus') db.komentar = db.komentar.filter(function (x) { return x.id !== d.id; }); else k.moderasi = d.moderasi;
            const isOn = a !== 'admin.komentar.hapus' && k.moderasi === 'Terbit';
            if (asp) asp.komentar = Math.max(0, asp.komentar + (isOn ? 1 : 0) - (wasOn ? 1 : 0));
            addAudit(me, a === 'admin.komentar.hapus' ? 'HAPUS' : 'MODERASI', 'Komentar:' + d.id, d.moderasi || ''); save();
            return ok({}, 'Komentar diperbarui.');
          }
          case 'admin.kategori.list': return ok(db.kategori.slice().sort(function (x, y) { return x.urut - y.urut; }));
          case 'admin.kategori.simpan': return crud('kategori', 'KAT', d, me, ['nama', 'warna', 'urut', 'aktif']);
          case 'admin.kategori.hapus': db.kategori = db.kategori.filter(function (x) { return x.id !== d.id; }); save(); return ok({}, 'Kategori dihapus.');
          case 'admin.program.list': return ok(db.program.slice().sort(function (x, y) { return x.urut - y.urut; }));
          case 'admin.program.simpan': if (PKAT.indexOf(d.kategori) < 0 && !d.id) return fail('Pilih kategori program.'); return crud('program', 'PRG', d, me, ['judul', 'kategori', 'ringkas', 'deskripsi', 'tujuan', 'sasaran', 'pelaksanaan', 'lokasi', 'gambar', 'dokumentasi', 'status', 'unggulan', 'urut', 'aktif']);
          case 'admin.program.hapus': db.program = db.program.filter(function (x) { return x.id !== d.id; }); save(); return ok({}, 'Program dihapus.');
          case 'admin.kegiatan.list': return ok(db.kegiatan.slice().sort(function (x, y) { return y.tanggal.localeCompare(x.tanggal); }));
          case 'admin.kegiatan.simpan': if (!/^\d{4}-\d\d-\d\d$/.test(d.tanggal || '') && !d.id) return fail('Tanggal kegiatan wajib diisi.'); return crud('kegiatan', 'KGT', d, me, ['judul', 'kategori', 'tanggal', 'waktu', 'lokasi', 'kota', 'ringkas', 'deskripsi', 'sampul', 'galeri', 'video', 'status', 'unggulan', 'aktif']);
          case 'admin.kegiatan.hapus': db.kegiatan = db.kegiatan.filter(function (x) { return x.id !== d.id; }); save(); return ok({}, 'Kegiatan dihapus.');
          case 'admin.struktur.list': return ok(db.struktur.slice().sort(function (x, y) { return x.urut - y.urut; }));
          case 'admin.struktur.simpan': {
            if (['Pimpinan Inti', 'Bidang'].indexOf(d.kelompok) < 0) d.kelompok = 'Bidang';
            d.bidang = d.kelompok === 'Bidang' ? String(d.bidang || '').trim().replace(/\s+/g, ' ') : '';
            if (d.kelompok === 'Bidang' && !d.bidang) return fail('Isi nama bidang.');
            if (d.bidang) { const ada = db.struktur.find(function (r) { return r.kelompok === 'Bidang' && String(r.bidang || '').trim().toLowerCase() === d.bidang.toLowerCase(); }); if (ada) d.bidang = ada.bidang; }
            if (!d.id && String(d.urut == null ? '' : d.urut).trim() === '') d.urut = db.struktur.reduce(function (m, r) { return r.kelompok === d.kelompok ? Math.max(m, Number(r.urut) || 0) : m; }, 0) + 1;
            const res = crud('struktur', 'STR', d, me, ['nama', 'jabatan', 'kelompok', 'bidang', 'foto', 'urut', 'aktif']);
            if (res.success) { const it = db.struktur.find(function (x) { return x.id === res.data.id; }); if (it) { it.urut = Number(it.urut) || 0; try { kSusun(false); } catch (e) {} save(); res.data = Object.assign({}, it); } }
            return res;
          }
          case 'admin.kta.susun': {
            let h; try { h = kSusun(!!d.ulangAnggota); } catch (e) { return fail(e.message); }
            addAudit(me, 'SUSUN_KTA', 'Nomor KTA', h.jumlah + ' pengurus'); save();
            return ok(h, 'Nomor KTA tersusun: ' + h.jumlah + ' pengurus' + (h.anggotaDiubah ? ', ' + h.anggotaDiubah + ' nomor anggota diperbarui' : '') + '.');
          }
          case 'admin.struktur.hapus': db.struktur = db.struktur.filter(function (x) { return x.id !== d.id; }); try { kSusun(false); } catch (e) {} save(); return ok({}, 'Pengurus dihapus.');
          case 'admin.anggota.list': {
            let r = db.anggota.slice().reverse();
            if (d.kota) r = r.filter(function (a) { return a.kota === d.kota; });
            const counts = { Menunggu: 0, Aktif: 0, Ditolak: 0, Nonaktif: 0 }; r.forEach(function (a) { counts[a.status]++; }); counts.Semua = r.length;
            if (d.status) r = r.filter(function (a) { return a.status === d.status; });
            if (d.q) { const q = String(d.q).toLowerCase(); r = r.filter(function (a) { return (a.nama + a.kode + a.noAnggota + a.kota).toLowerCase().indexOf(q) > -1; }); }
            const res = page(r, d, d.semua ? 5000 : 30); res.items = res.items.map(function (a) { return agView(a, !!d.semua); }); res.counts = counts; return ok(res);
          }
          case 'admin.anggota.detail': { const a = db.anggota.find(function (x) { return x.id === d.id; }); if (!a) return fail('Tidak ditemukan.'); const v = agView(a, true); v.fotoData = a.foto || ''; v.waGrupLink = db.pengaturan.WA_GRUP_LINK || ''; v.siteUrl = db.pengaturan.SITE_URL || ''; return ok(v); }
          case 'admin.anggota.foto': { const a = db.anggota.find(function (x) { return x.id === d.id; }); if (!a) return fail('Tidak ditemukan.'); if (d.hapus) { a.foto = ''; save(); return ok({ fotoData: '' }, 'Pas foto dihapus.'); } if (!/^data:image\/jpeg;base64,/.test(d.data || '')) return fail('Format foto tidak dikenali.'); a.foto = d.data; save(); return ok({ fotoData: a.foto }, 'Pas foto tersimpan.'); }
          case 'admin.upload.foto': {
            if (!/^data:image\/jpeg;base64,/.test(d.data || '')) return fail('Format foto tidak dikenali.');
            const sr = d.strukturId && db.struktur.find(function (x) { return x.id === d.strukturId; });
            if (sr) { sr.foto = d.data; save(); }
            return ok({ id: uid('FOTO'), url: d.data, publik: true, tersimpan: !!sr }, 'Foto terunggah (demo: disimpan di browser).');
          }
          case 'admin.foto.bersihkan': return ok({ jumlah: 0 }, 'Tidak ada foto tak terpakai (demo).');
          case 'admin.anggota.status': {
            const a = db.anggota.find(function (x) { return x.id === d.id; }); if (!a) return fail('Tidak ditemukan.');
            if ((d.status === 'Ditolak' || d.status === 'Nonaktif') && !String(d.alasan || '').trim()) return fail('Tuliskan alasan (terlihat oleh pendaftar saat cek status).');
            const lama = a.status; a.status = d.status; a.alasan = d.status === 'Aktif' ? '' : (d.alasan || '');
            if (d.status === 'Aktif' && !a.noAnggota) a.noAnggota = kAnggota(a);
            if (d.status === 'Aktif' || d.status === 'Ditolak') { a.diverifikasi = iso(Date.now()); a.verifikator = me.username; }
            addAudit(me, 'STATUS_ANGGOTA', 'Anggota:' + a.kode, lama + ' → ' + d.status); save();
            const av = agView(a, true); av.waGrupLink = db.pengaturan.WA_GRUP_LINK || ''; av.siteUrl = db.pengaturan.SITE_URL || '';
            return ok(av, d.status === 'Aktif' ? 'Anggota diaktifkan dengan nomor ' + a.noAnggota + '.' : 'Status anggota diperbarui menjadi ' + d.status + '.');
          }
          case 'admin.rahasia.simpan': {
            if (d.kunci !== 'FONNTE_TOKEN') return fail('Kunci tidak diizinkan.');
            if (d.nilai === '__HAPUS__') db.fonnte = ''; else { if (String(d.nilai || '').trim().length < 8) return fail('Format token Fonnte tidak valid.'); db.fonnte = String(d.nilai).trim(); }
            save(); return ok({ kunci: 'FONNTE_TOKEN', ada: !!db.fonnte, samar: db.fonnte ? db.fonnte.slice(0, 4) + '••••••' + db.fonnte.slice(-3) : '' }, db.fonnte ? 'Token tersimpan (demo).' : 'Token dihapus.');
          }
          case 'admin.wa.status': return ok({ tokenAda: !!db.fonnte, token: db.fonnte ? db.fonnte.slice(0, 4) + '••••••' + db.fonnte.slice(-3) : '', grupId: db.pengaturan.WA_GRUP_ID, grupNama: db.pengaturan.WA_GRUP_NAMA, siteUrl: db.pengaturan.SITE_URL, grupLink: db.pengaturan.WA_GRUP_LINK || '' });
          case 'admin.wa.grup': if (!db.fonnte) return fail('Token Fonnte belum diisi. Isi di Pengaturan → Integrasi WhatsApp.'); return ok([{ id: '120363000000000001@g.us', nama: 'Anggota AMPG Malut (contoh)' }, { id: '120363000000000002@g.us', nama: 'Pengurus Harian AMPG (contoh)' }]);
          case 'admin.kegiatan.kirimWa': {
            if (!db.pengaturan.WA_GRUP_ID) return fail('Grup WhatsApp tujuan belum dipilih. Atur di Pengaturan → Integrasi WhatsApp.');
            addAudit(me, 'KIRIM_WA', 'Kegiatan:' + d.id, 'Agenda dikirim ke grup ' + db.pengaturan.WA_GRUP_NAMA); save();
            return ok({}, 'Mode demo: pesan tidak benar-benar dikirim. Di situs asli, agenda masuk ke grup ' + db.pengaturan.WA_GRUP_NAMA + '.');
          }
          case 'admin.anggota.ubah': {
            const a = db.anggota.find(function (x) { return x.id === d.id; }); if (!a) return fail('Data anggota tidak ditemukan.');
            const v = { nama: String(d.nama || '').trim(), nik: String(d.nik || '').replace(/\D/g, ''), tempatLahir: String(d.tempatLahir || '').trim(), tanggalLahir: String(d.tanggalLahir || ''), jenisKelamin: d.jenisKelamin, alamat: String(d.alamat || '').trim(), domisili: String(d.domisili || '').trim(), kota: d.kota, hp: String(d.hp || '').replace(/[\s-]/g, '').replace(/^(\+62|62)/, '0'), email: String(d.email || '').trim().toLowerCase() };
            if (v.nama.length < 3) return fail('Nama lengkap wajib diisi sesuai KTP.');
            if (!/^\d{16}$/.test(v.nik)) return fail('NIK harus 16 digit angka.');
            if (v.tempatLahir.length < 2) return fail('Tempat lahir wajib diisi.');
            if (!/^\d{4}-\d\d-\d\d$/.test(v.tanggalLahir)) return fail('Tanggal lahir tidak valid.');
            if (['Laki-laki', 'Perempuan'].indexOf(v.jenisKelamin) < 0) return fail('Pilih jenis kelamin.');
            if (v.alamat.length < 10) return fail('Alamat sesuai KTP wajib diisi lengkap.');
            if (v.domisili.length < 3) return fail('Domisili saat ini wajib diisi.');
            if (!/^08\d{7,12}$/.test(v.hp)) return fail('Nomor WhatsApp tidak valid.');
            if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) return fail('Format email tidak valid.');
            if (db.anggota.some(function (x) { return x.id !== a.id && x.nik === v.nik && x.status !== 'Ditolak'; })) return fail('NIK ini sudah dipakai pendaftar lain.');
            Object.assign(a, v); save(); return ok(agView(a, true), 'Data ' + a.nama + ' diperbarui.');
          }
          case 'admin.anggota.hapus': db.anggota = db.anggota.filter(function (x) { return x.id !== d.id; }); save(); return ok({}, 'Data pendaftar dihapus permanen.');
          case 'admin.pengguna.list': return ok(db.pengguna.map(function (u) { return { username: u.username, nama: u.nama, role: u.role, aktif: u.aktif, dibuat: u.dibuat, loginTerakhir: u.loginTerakhir }; }));
          case 'admin.pengguna.simpan': {
            const un = String(d.username || '').trim().toLowerCase();
            if (!/^[a-z0-9._]{3,30}$/.test(un)) return fail('Username 3–30 karakter: huruf kecil, angka, titik, garis bawah.');
            let u = db.pengguna.find(function (x) { return x.username === un; });
            if (!u) { if (String(d.sandi || '').length < 8) return fail('Kata sandi awal minimal 8 karakter.'); u = { username: un, dibuat: iso(Date.now()), loginTerakhir: '' }; db.pengguna.push(u); }
            u.nama = d.nama || un; u.role = d.role === 'admin' ? 'admin' : 'petugas'; u.aktif = d.aktif !== false; if (d.sandi) u.sandi = d.sandi;
            addAudit(me, 'SIMPAN_PENGGUNA', 'Pengguna:' + un, u.role); save(); return ok({}, 'Pengguna tersimpan.');
          }
          case 'admin.pengguna.hapus': if (d.username === me.username) return fail('Tidak dapat menghapus akun sendiri.'); db.pengguna = db.pengguna.filter(function (x) { return x.username !== d.username; }); save(); return ok({}, 'Pengguna dihapus.');
          case 'admin.laporan': {
            const dari = d.dari ? new Date(d.dari).getTime() : 0, sampai = d.sampai ? new Date(d.sampai).getTime() + D : Infinity;
            const rows = db.aspirasi.filter(function (x) { const t = new Date(x.tanggal).getTime(); return t >= dari && t < sampai; });
            const g = function (key) { const m = {}; rows.forEach(function (x) { m[x[key]] = (m[x[key]] || 0) + 1; }); return Object.keys(m).map(function (k) { return { nama: k, jumlah: m[k] }; }).sort(function (p, q) { return q.jumlah - p.jumlah; }); };
            return ok({ total: rows.length, perStatus: g('status'), perKategori: g('kategori'), perWilayah: g('kota'), perModerasi: g('moderasi'), rows: rows.map(function (x) { return { id: x.id, tanggal: x.tanggal, nama: x.anonim ? 'Anonim' : x.nama, usia: x.usia, kota: x.kota, kategori: x.kategori, isi: x.isi, moderasi: x.moderasi, status: x.status, dukungan: x.dukungan, komentar: x.komentar }; }) });
          }
          case 'admin.audit.list': return ok(page(db.audit, d, 50));
          case 'admin.pengaturan.get': return ok(db.pengaturan);
          case 'admin.pengaturan.simpan': Object.keys(d).forEach(function (k) { if (k in db.pengaturan) db.pengaturan[k] = String(d[k]); }); if (db.pengaturan.WA_GRUP_LINK && !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{10,40}\/?(\?.*)?$/.test(db.pengaturan.WA_GRUP_LINK)) db.pengaturan.WA_GRUP_LINK = ''; addAudit(me, 'UBAH_PENGATURAN', 'Pengaturan', Object.keys(d).join(', ')); save(); return ok(db.pengaturan, 'Pengaturan tersimpan.');
        }
      }
      return fail('Action tidak dikenal: ' + a);
    } catch (err) { return fail(err.message); }
  }
  function trend() {
    const out = [];
    for (let i = 13; i >= 0; i--) {
      const day = new Date(now - i * D); const key = day.toDateString();
      out.push({ tanggal: day.toISOString().slice(0, 10), jumlah: db.aspirasi.filter(function (a) { return new Date(a.tanggal).toDateString() === key; }).length });
    }
    return out;
  }

  window.DemoServer = { handle: handle, reset: function () { db = seed(); save(); } };
})();
