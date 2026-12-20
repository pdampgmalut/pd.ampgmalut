# Portal AMPG Maluku Utara

Portal organisasi Angkatan Muda Partai Golkar (AMPG) Maluku Utara: program kerja, kegiatan & dokumentasi, struktur organisasi, papan aspirasi, pendaftaran anggota, dan kartu anggota digital (E-Card). Dilengkapi panel admin.

**Stack:** HTML/CSS/JS statis (GitHub Pages / Vercel) + Google Apps Script sebagai REST API + Google Sheets sebagai database.

## Halaman

```
index.html          Beranda (hero, tentang, struktur, program, kegiatan & agenda, statistik, aspirasi, e-card)
program.html        Program kerja (filter kategori/status, pencarian, detail ?id=)
kegiatan.html       Kegiatan & agenda (filter kategori/tahun/status, detail + galeri ?id=)
aspirasi.html       Papan Aspirasi (kirim, dukung, komentar, lacak)
ecard.html          Cek status anggota + unduh kartu anggota digital
gabung.html         Formulir pendaftaran anggota
struktur.html       Struktur organisasi (tidak di menu; diakses dari beranda & footer)
admin/              Panel admin & petugas
js/config.js        ⚠️ satu-satunya file yang diisi: GAS_URL
js/demo.js          server tiruan untuk MODE DEMO (dipakai bila GAS_URL belum diisi)
assets/img/         logo & favicon (opsional: hero-kader.png = foto kader cutout untuk hero)
```

## Konfigurasi

Isi `GAS_URL` di `js/config.js` dengan URL `/exec` hasil deploy Apps Script. Selama masih `GANTI_...`, situs berjalan dalam mode demo (login demo `admin / demo123`).

Saat memperbarui situs, **jangan timpa `js/config.js`**.

## Backend (`Kode.gs`, terpisah dari repo)

- `setupAppEnvironment()` — sekali saat pasang (aman diulang). Sheet berformat lama diarsipkan otomatis sebagai `<Nama>_lama_<tanggal>`.
- `resetSandiAdmin()` — bila lupa sandi admin.
- `rotasiSecretSesi()` — keluarkan semua sesi admin/petugas.
- `bersihkanCache()` — setelah mengubah data langsung di Google Sheets.

## Peran

- **admin** — semua menu (anggota, program, kegiatan, struktur, kategori, pengguna, audit, pengaturan).
- **petugas** — moderasi & status aspirasi, komentar, laporan. Tidak dapat melihat data pribadi pendaftar.

## v2.1 — Berbagi agenda ke grup WhatsApp

- **Manual (gratis, langsung jalan):** Admin → Kegiatan & Agenda → tombol hijau WhatsApp di baris kegiatan. Periksa teks, klik **Buka WhatsApp & pilih grup**, pilih grup anggota, kirim. Setelah menambah kegiatan berstatus *Mendatang*, panel otomatis menawarkan untuk membagikannya.
- **Otomatis ke grup (opsional, via Fonnte):**
  1. Daftar di fonnte.com, hubungkan nomor WhatsApp yang **sudah menjadi anggota grup** (scan QR).
  2. Salin token perangkat → Admin → Pengaturan → *Integrasi WhatsApp* → tempel → Simpan token. Token disimpan di Script Properties (`FONNTE_TOKEN`), tidak pernah ke Sheets atau browser.
  3. Klik **Ambil daftar grup** → pilih grup → **Jadikan grup tujuan**.
  4. Isi *Alamat situs publik* di Pengaturan agar tautan di pesan benar.
- Batas kirim otomatis: 10 pesan per jam per admin. Setiap kiriman tercatat di Audit Log.
- Halaman detail kegiatan publik juga punya tombol **Bagikan ke WhatsApp** dan **Salin teks** untuk pengunjung/anggota.
