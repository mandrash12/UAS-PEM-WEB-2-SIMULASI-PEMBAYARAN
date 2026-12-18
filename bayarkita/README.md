# BayarKita — Aplikasi Web SPA Simulasi Pembayaran Multi-Layanan & Akademik

**BayarKita** adalah aplikasi web frontend **Single Page Application (SPA)** 100% client-side untuk simulasi pembayaran tagihan multi-layanan (Listrik PLN, PDAM, Internet, Seminar/Event), biaya kuliah/SPP mahasiswa, pengisian pulsa & paket data, serta manajemen riwayat transaksi lengkap dengan analitik pengeluaran.

Aplikasi ini dirancang dengan **prioritas tampilan Desktop** (sidebar navigasi persisten, bento grid dashboard, dan panel checkout sticky di sisi kanan) namun tetap responsif untuk tablet dan perangkat mobile, serta bebas dari CORS error saat dijalankan langsung melalui protokol `file://`.

---

## Struktur Direktori

```text
bayarkita/
├── index.html          # Shell utama SPA (5 view, modal pembayaran, struk, toast)
├── css/
│   └── style.css       # Styling kustom, tema aktif, spinner, dan @media print struk
├── js/
│   ├── data.js         # Dataset dummy (PLN, PDAM, Internet, Seminar, NIM SPP, Kode UTS, Provider)
│   └── app.js          # Logika SPA, validasi, pembayaran, QRIS timer, PDF/print, localStorage
└── README.md           # Dokumentasi proyek & panduan pengujian
```

---

## Cara Menjalankan Aplikasi

Tidak memerlukan Node.js, backend server, atau proses build apa pun:

1. Unduh atau clone folder proyek `bayarkita`.
2. Buka folder proyek, lalu **double-click `index.html`** (atau klik kanan -> *Open with Browser* seperti Chrome, Edge, atau Firefox).
3. Aplikasi langsung berjalan di `file:///.../bayarkita/index.html` tanpa CORS error karena seluruh skrip lokal dimuat berurutan menggunakan `<script defer>` tanpa ES module `import/export`.

---

## Daftar Fitur Utama

### 1. Dashboard / Beranda
- **Saldo Simulasi BayarKita** dengan fitur **Top-Up Saldo** instan.
- **Promo Banner Carousel** interaktif dengan tombol navigasi cepat ke layanan terkait.
- **Akses Cepat Layanan** (PLN, PDAM, Internet, Seminar/Event, Kuliah/SPP, Pulsa & Data).
- **Ringkasan Transaksi Terakhir** (klik baris mana saja untuk membuka ulang bukti struk) & **Data Uji Cepat**.

### 2. Bayar Tagihan Multi-Layanan
- Mendukung **Listrik (PLN)**, **PDAM**, **Internet**, dan **Seminar/Event**.
- Validasi input ID/No. Pelanggan **8–12 karakter** (khusus angka untuk PLN/PDAM/Internet, alfanumerik untuk Seminar/Event).
- Menampilkan detail tagihan lengkap: Nama Pelanggan, Alamat/Lokasi, Periode, Pokok, Denda, Biaya Admin, Jatuh Tempo, dan Status (`Belum Lunas` / `Lunas`).

### 3. Biaya Kuliah / SPP (Fitur Unggulan)
- **Cek Cicilan via NIM** (validasi **12 digit angka**, tersedia NIM `231011400983`, `231011400112`, dan `231011400547`) dengan tabel 6–8 cicilan semester, checkbox multi-pilih, tombol *Pilih Semua Belum Lunas*, serta kalkulasi total otomatis.
- **Cek Kode Tagihan** (termasuk kode wajib `986248962486438` → *Tagihan UTS, Semester 20252, Belum Lunas*).
- Tagihan atau cicilan yang telah dibayar otomatis berubah menjadi **Lunas** di `localStorage` dan tidak dapat dibayar ulang setelah refresh.

### 4. Isi Pulsa & Paket Data
- Grid **6 operator seluler** (Telkomsel, XL Axiata, Indosat Ooredoo, Tri (3), Smartfren, Axis) dengan logo SVG inline anti-broken.
- **Deteksi otomatis prefix nomor HP** (`08...`, 10–13 digit).
- Pilihan **Nominal Pulsa** (`Rp10.000`, `Rp25.000`, `Rp50.000`, `Rp100.000`, `Rp200.000` + **Custom Input** Rp5.000–Rp1.000.000) dan **Paket Data Populer** dengan preview real-time sebelum bayar.

### 5. Riwayat Transaksi, Statistik & Profil
- Daftar transaksi tersimpan di `localStorage` dengan filter pencarian teks, kategori, dan status.
- **Chart.js** statistik pengeluaran per kategori (dengan fallback progress bar otomatis jika CDN offline).
- Tombol **Clear History** (dengan modal konfirmasi aman) & tombol **Reset** data simulasi.
- **Simulasi Profil Pengguna** (ganti akun mahasiswa atau ubah nama/NIM/email).

### 6. Alur Pembayaran, 3 Metode Wajib & Struk
- **3 Metode Wajib** (+ Dompet Saldo Simulasi):
  1. **Virtual Account**: nomor VA unik + instruksi transfer bank **BCA**, **BNI**, dan **Mandiri**.
  2. **QRIS**: QR code dinamis (`qrcode.js` + fallback SVG deterministik offline) dengan **countdown timer 5 menit** yang dibersihkan (`clearInterval`) saat modal ditutup/selesai.
  3. **Bayar di Teller / Kasir**: kode pembayaran unik + daftar lokasi loket simulasi.
- **Struk / Bukti Bayar**: mendukung **Cetak Struk** (`window.print()` dengan `@media print` bersih) dan **Unduh PDF** (`jsPDF` dengan fallback `.txt` otomatis jika offline).
- **Dark / Light Mode** persisten di `localStorage`, ARIA attributes, navigasi keyboard (`Tab`, `Enter`, `Escape`), toast notification, dan spinner loading (`800–1000ms`).

---

## Data Uji Simulasi (`js/data.js`)

| Kategori | Contoh ID / Kode / Nomor Uji | Keterangan |
| :--- | :--- | :--- |
| **PLN (5 data)** | `512345678901`, `523456789012`, `5345678901`, `556789012345`, `545678901234` *(Lunas)* | 8–12 digit angka |
| **PDAM (3 data)** | `1002345678`, `1003456789`, `1004567890` *(Lunas)* | 8–12 digit angka |
| **Internet (3 data)** | `14200891234`, `14200895678`, `14200899012` *(Lunas)* | 8–12 digit angka |
| **Seminar (3 data)** | `SEM2026A01`, `CONF998822`, `UXSUMMIT08` *(Lunas)* | 8–12 karakter alfanumerik |
| **NIM SPP (3 data)** | `231011400983`, `231011400112`, `231011400547` | 12 digit angka, 6–8 cicilan |
| **Kode Tagihan** | `986248962486438` *(UTS 20252)*, `986248962486439` *(UAS)*, `986248962486440` *(Lunas)* | Kode tagihan akademik |
| **Nomor HP** | `081234567890` (Telkomsel), `081899001122` (XL), `085712345678` (Indosat), `089611223344` (Tri), `088211223344` (Smartfren), `083811223344` (Axis) | 10–13 digit diawali `08` |

---

## Panduan Pengambilan Screenshot (Desktop & Mobile)

Untuk melengkapi laporan tugas/portofolio:
1. **Desktop (`1440×900`)**:
   - Buka `index.html` di browser desktop (mode Light dan mode Dark).
   - Ambil screenshot **Dashboard Bento Grid**, **Biaya Kuliah / SPP (NIM `231011400983` dengan panel checkout sticky di kanan)**, **Modal QRIS dengan countdown**, dan **Modal Struk Pembayaran**.
2. **Mobile (`390×844`)**:
   - Buka DevTools (`F12` → *Toggle Device Toolbar* `Ctrl+Shift+M`), pilih preset iPhone/Pixel.
   - Ambil screenshot **Dashboard Mobile**, **Menu Drawer Sidebar**, **Isi Pulsa & Paket Data**, dan **Riwayat Transaksi + Chart**.

---

## Link Demo

- **Live Demo (GitHub Pages / Netlify / Vercel)**: `[https://github.com/mandrash12/Tugas-pemweb-2-company-profile-sekolah]`
- **Repository**: <img width="1848" height="917" alt="Screenshot 2026-12-18 202704" src="https://github.com/user-attachments/assets/79d28d7a-5bc1-4e32-bfc1-b7c0b30b7518" />

]`
<img width="1797" height="863" alt="Screenshot 2026-12-18 204022" src="https://github.com/user-attachments/assets/9f3336a5-2d79-4ea9-9532-48deec6ca44e" />

<img width="1405" height="812" alt="Screenshot 2026-12-18 204007" src="https://github.com/user-attachments/assets/f1e90ff6-8ac5-4aa6-a977-f1ccf1a8b986" />

<img width="972" height="835" alt="Screenshot 2026-12-18 204055" src="https://github.com/user-attachments/assets/25403a70-3013-48b8-8d2a-f2427578a116" />


