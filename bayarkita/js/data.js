/**
 * BayarKita - Data Dummy & Konfigurasi Layanan
 * ------------------------------------------------------------
 * File ini dimuat sebelum app.js menggunakan <script defer>
 * tanpa ES module import/export agar kompatibel penuh via file://.
 */

window.BayarKitaData = (function () {
  'use strict';

  // Data Tagihan Multi-Layanan: PLN (5), PDAM (3), Internet (3), Seminar/Event (4)
  var bills = {
    PLN: [
      {
        id: '512345678901',
        category: 'PLN',
        provider: 'PLN Pascabayar',
        nama: 'Budi Santoso',
        alamat: 'Jl. Melati Indah No. 14, Tangerang Selatan',
        periode: 'Desember 2026',
        detail: 'Tarif R1M / Daya 1300 VA (Stand: 14210 - 14585)',
        pokok: 485000,
        denda: 0,
        adminFee: 2500,
        jatuhTempo: '2026-12-20',
        status: 'Belum Lunas'
      },
      {
        id: '523456789012',
        category: 'PLN',
        provider: 'PLN Pascabayar',
        nama: 'Siti Aminah',
        alamat: 'Perum Bumi Serpong Blok C4/12, BSD',
        periode: 'Desember 2026',
        detail: 'Tarif R1 / Daya 2200 VA (Stand: 22100 - 22740)',
        pokok: 892000,
        denda: 25000,
        adminFee: 2500,
        jatuhTempo: '2026-12-15',
        status: 'Belum Lunas'
      },
      {
        id: '5345678901',
        category: 'PLN',
        provider: 'PLN Pascabayar',
        nama: 'Hendra Wijaya',
        alamat: 'Jl. Kemerdekaan Barat No. 88, Jakarta Selatan',
        periode: 'Desember 2026',
        detail: 'Tarif R2 / Daya 3500 VA',
        pokok: 1340000,
        denda: 0,
        adminFee: 2500,
        jatuhTempo: '2026-12-22',
        status: 'Belum Lunas'
      },
      {
        id: '545678901234',
        category: 'PLN',
        provider: 'PLN Pascabayar',
        nama: 'Dewi Lestari',
        alamat: 'Komplek Griya Asri No. 7, Depok',
        periode: 'Desember 2026',
        detail: 'Tarif R1 / Daya 900 VA',
        pokok: 245000,
        denda: 0,
        adminFee: 2500,
        jatuhTempo: '2026-12-20',
        status: 'Lunas'
      },
      {
        id: '556789012345',
        category: 'PLN',
        provider: 'PLN Pascabayar',
        nama: 'Rizky Ramadhan',
        alamat: 'Jl. Veteran No. 31, Bekasi',
        periode: 'Desember 2026',
        detail: 'Tarif R1 / Daya 1300 VA',
        pokok: 512000,
        denda: 15000,
        adminFee: 2500,
        jatuhTempo: '2026-12-12',
        status: 'Belum Lunas'
      }
    ],
    PDAM: [
      {
        id: '1002345678',
        category: 'PDAM',
        provider: 'PDAM Tirta Kerta Raharja',
        nama: 'Agus Setiawan',
        alamat: 'Jl. Anggrek Raya No. 22, Tangerang',
        periode: 'Desember 2026',
        detail: 'Pemakaian Air: 26 m³ (Golongan 2A)',
        pokok: 148000,
        denda: 0,
        adminFee: 2500,
        jatuhTempo: '2026-12-25',
        status: 'Belum Lunas'
      },
      {
        id: '1003456789',
        category: 'PDAM',
        provider: 'PAM Jaya',
        nama: 'Ratna Permatasari',
        alamat: 'Jl. Cempaka Putih Tengah No. 5, Jakarta Pusat',
        periode: 'Desember 2026',
        detail: 'Pemakaian Air: 34 m³ (Golongan 3A)',
        pokok: 215000,
        denda: 10000,
        adminFee: 2500,
        jatuhTempo: '2026-12-14',
        status: 'Belum Lunas'
      },
      {
        id: '1004567890',
        category: 'PDAM',
        provider: 'PDAM Tirta Pakuan',
        nama: 'Fajar Nugroho',
        alamat: 'Villa Bogor Indah Blok F2, Bogor',
        periode: 'Desember 2026',
        detail: 'Pemakaian Air: 19 m³ (Golongan 2A)',
        pokok: 98000,
        denda: 0,
        adminFee: 2500,
        jatuhTempo: '2026-12-20',
        status: 'Lunas'
      }
    ],
    Internet: [
      {
        id: '14200891234',
        category: 'Internet',
        provider: 'IndiHome Fiber',
        nama: 'Suhendra Pratama',
        alamat: 'Jl. Surya Kencana No. 10, Pamulang',
        periode: 'Desember 2026',
        detail: 'Paket Fiber 50 Mbps + TV Interaktif',
        pokok: 395000,
        denda: 0,
        adminFee: 2500,
        jatuhTempo: '2026-12-20',
        status: 'Belum Lunas'
      },
      {
        id: '14200895678',
        category: 'Internet',
        provider: 'Biznet Home',
        nama: 'Nadia Kusuma',
        alamat: 'Apartemen Bintaro Icon Tower B/1208',
        periode: 'Desember 2026',
        detail: 'Biznet Home Internet 100 Mbps',
        pokok: 425000,
        denda: 20000,
        adminFee: 2500,
        jatuhTempo: '2026-12-10',
        status: 'Belum Lunas'
      },
      {
        id: '14200899012',
        category: 'Internet',
        provider: 'MyRepublic',
        nama: 'Dimas Prasetyo',
        alamat: 'Cluster Magnolia No. 19, Bekasi',
        periode: 'Desember 2026',
        detail: 'Paket Nova 100 Mbps Unlimited',
        pokok: 350000,
        denda: 0,
        adminFee: 2500,
        jatuhTempo: '2026-12-25',
        status: 'Lunas'
      }
    ],
    Seminar: [
      {
        id: 'SEM2026A01',
        category: 'Seminar',
        provider: 'TechCampus Event',
        nama: 'Suhendra Pratama',
        alamat: 'Auditorium Utama Gedung A / Hybrid Zoom',
        periode: '28 Desember 2026',
        detail: 'National AI & FinTech Summit 2026 (Tiket VIP + Sertifikat)',
        pokok: 150000,
        denda: 0,
        adminFee: 0,
        jatuhTempo: '2026-12-26',
        status: 'Belum Lunas'
      },
      {
        id: 'CONF998822',
        category: 'Seminar',
        provider: 'DevFest Indonesia',
        nama: 'Aulia Rahmawati',
        alamat: 'Jakarta Convention Center (Hall B)',
        periode: '10 Januari 2027',
        detail: 'Cloud Native & Web Engineering Conference 2027',
        pokok: 275000,
        denda: 0,
        adminFee: 0,
        jatuhTempo: '2027-01-05',
        status: 'Belum Lunas'
      },
      {
        id: 'UXSUMMIT08',
        category: 'Seminar',
        provider: 'DesignID Community',
        nama: 'Bima Sakti Nugroho',
        alamat: 'Online Live Workshop',
        periode: '03 Januari 2027',
        detail: 'UI/UX Design Systems & Accessibility Bootcamp',
        pokok: 95000,
        denda: 0,
        adminFee: 0,
        jatuhTempo: '2026-12-30',
        status: 'Lunas'
      }
    ]
  };

  // Data Mahasiswa & Cicilan SPP (Minimal 3 NIM, wajib sertakan 231011400983)
  var students = {
    '231011400983': {
      nim: '231011400983',
      nama: 'Suhendra Pratama',
      prodi: 'Teknik Informatika (S1)',
      fakultas: 'Fakultas Ilmu Komputer',
      semesterAktif: 'Ganjil 2025/2026',
      installments: [
        { id: '231011400983-1', no: 1, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', jumlah: 1250000, jatuhTempo: '2025-09-10', status: 'Lunas' },
        { id: '231011400983-2', no: 2, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', jumlah: 1250000, jatuhTempo: '2025-10-10', status: 'Lunas' },
        { id: '231011400983-3', no: 3, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', jumlah: 1250000, jatuhTempo: '2025-11-10', status: 'Belum Lunas' },
        { id: '231011400983-4', no: 4, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', jumlah: 1250000, jatuhTempo: '2025-12-10', status: 'Belum Lunas' },
        { id: '231011400983-5', no: 5, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-5', jumlah: 1250000, jatuhTempo: '2026-01-10', status: 'Belum Lunas' },
        { id: '231011400983-6', no: 6, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-6', jumlah: 1250000, jatuhTempo: '2026-02-10', status: 'Belum Lunas' },
        { id: '231011400983-7', no: 7, deskripsi: 'Praktikum & Lab Semester Ganjil 2025/2026', jumlah: 650000, jatuhTempo: '2026-02-15', status: 'Belum Lunas' }
      ]
    },
    '231011400112': {
      nim: '231011400112',
      nama: 'Aulia Rahmawati',
      prodi: 'Sistem Informasi (S1)',
      fakultas: 'Fakultas Ilmu Komputer',
      semesterAktif: 'Ganjil 2025/2026',
      installments: [
        { id: '231011400112-1', no: 1, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', jumlah: 1150000, jatuhTempo: '2025-09-10', status: 'Lunas' },
        { id: '231011400112-2', no: 2, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', jumlah: 1150000, jatuhTempo: '2025-10-10', status: 'Lunas' },
        { id: '231011400112-3', no: 3, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', jumlah: 1150000, jatuhTempo: '2025-11-10', status: 'Lunas' },
        { id: '231011400112-4', no: 4, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', jumlah: 1150000, jatuhTempo: '2025-12-10', status: 'Belum Lunas' },
        { id: '231011400112-5', no: 5, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-5', jumlah: 1150000, jatuhTempo: '2026-01-10', status: 'Belum Lunas' },
        { id: '231011400112-6', no: 6, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-6', jumlah: 1150000, jatuhTempo: '2026-02-10', status: 'Belum Lunas' }
      ]
    },
    '231011400547': {
      nim: '231011400547',
      nama: 'Bima Sakti Nugroho',
      prodi: 'Teknik Elektro (S1)',
      fakultas: 'Fakultas Teknik',
      semesterAktif: 'Ganjil 2025/2026',
      installments: [
        { id: '231011400547-1', no: 1, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-1', jumlah: 1400000, jatuhTempo: '2025-09-10', status: 'Lunas' },
        { id: '231011400547-2', no: 2, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2', jumlah: 1400000, jatuhTempo: '2025-10-10', status: 'Belum Lunas' },
        { id: '231011400547-3', no: 3, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-3', jumlah: 1400000, jatuhTempo: '2025-11-10', status: 'Belum Lunas' },
        { id: '231011400547-4', no: 4, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-4', jumlah: 1400000, jatuhTempo: '2025-12-10', status: 'Belum Lunas' },
        { id: '231011400547-5', no: 5, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-5', jumlah: 1400000, jatuhTempo: '2026-01-10', status: 'Belum Lunas' },
        { id: '231011400547-6', no: 6, deskripsi: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-6', jumlah: 1400000, jatuhTempo: '2026-02-10', status: 'Belum Lunas' },
        { id: '231011400547-7', no: 7, deskripsi: 'Biaya Workshop & Riset - Cicilan ke-7', jumlah: 750000, jatuhTempo: '2026-02-15', status: 'Belum Lunas' },
        { id: '231011400547-8', no: 8, deskripsi: 'Biaya Asuransi & Kemahasiswaan - Cicilan ke-8', jumlah: 350000, jatuhTempo: '2026-02-20', status: 'Belum Lunas' }
      ]
    }
  };

  // Data Kode Tagihan Khusus Kuliah (wajib ada 986248962486438 -> Tagihan UTS, Semester 20252, Belum Lunas)
  var tuitionCodes = {
    '986248962486438': {
      kode: '986248962486438',
      nim: '231011400983',
      nama: 'Suhendra Pratama',
      prodi: 'Teknik Informatika (S1)',
      jenis: 'Tagihan UTS',
      semester: '20252',
      deskripsi: 'Biaya Ujian Tengah Semester (UTS) - Semester 20252',
      pokok: 750000,
      denda: 0,
      adminFee: 0,
      jatuhTempo: '2026-12-28',
      status: 'Belum Lunas'
    },
    '986248962486439': {
      kode: '986248962486439',
      nim: '231011400112',
      nama: 'Aulia Rahmawati',
      prodi: 'Sistem Informasi (S1)',
      jenis: 'Tagihan UAS',
      semester: '20252',
      deskripsi: 'Biaya Ujian Akhir Semester (UAS) - Semester 20252',
      pokok: 850000,
      denda: 0,
      adminFee: 0,
      jatuhTempo: '2027-01-18',
      status: 'Belum Lunas'
    },
    '986248962486440': {
      kode: '986248962486440',
      nim: '231011400547',
      nama: 'Bima Sakti Nugroho',
      prodi: 'Teknik Elektro (S1)',
      jenis: 'Her-Registrasi',
      semester: '20251',
      deskripsi: 'Biaya Her-Registrasi Semester 20251',
      pokok: 500000,
      denda: 0,
      adminFee: 0,
      jatuhTempo: '2025-08-25',
      status: 'Lunas'
    }
  };

  // Mapping 6 Provider Seluler + SVG Inline Logo
  var providers = [
    {
      id: 'telkomsel',
      name: 'Telkomsel',
      short: 'TSEL',
      color: '#dc2626',
      bgLight: '#fef2f2',
      prefixes: ['0811', '0812', '0813', '0821', '0822', '0823', '0851', '0852', '0853']
    },
    {
      id: 'xl',
      name: 'XL Axiata',
      short: 'XL',
      color: '#1d4ed8',
      bgLight: '#eff6ff',
      prefixes: ['0817', '0818', '0819', '0859', '0877', '0878']
    },
    {
      id: 'indosat',
      name: 'Indosat Ooredoo',
      short: 'IM3',
      color: '#ca8a04',
      bgLight: '#fefce8',
      prefixes: ['0814', '0815', '0816', '0855', '0856', '0857', '0858']
    },
    {
      id: 'tri',
      name: 'Tri (3)',
      short: '3',
      color: '#111827',
      bgLight: '#f3f4f6',
      prefixes: ['0895', '0896', '0897', '0898', '0899']
    },
    {
      id: 'smartfren',
      name: 'Smartfren',
      short: 'SF',
      color: '#db2777',
      bgLight: '#fdf2f8',
      prefixes: ['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889']
    },
    {
      id: 'axis',
      name: 'Axis',
      short: 'AXIS',
      color: '#7c3aed',
      bgLight: '#f5f3ff',
      prefixes: ['0831', '0832', '0833', '0838']
    }
  ];

  // Nominal Pulsa Resmi + Admin
  var pulsaNominals = [
    { amount: 10000, price: 11500, label: 'Pulsa Rp10.000', tag: '' },
    { amount: 25000, price: 26000, label: 'Pulsa Rp25.000', tag: 'Populer' },
    { amount: 50000, price: 50500, label: 'Pulsa Rp50.000', tag: 'Hemat' },
    { amount: 100000, price: 99500, label: 'Pulsa Rp100.000', tag: 'Best Seller' },
    { amount: 200000, price: 198500, label: 'Pulsa Rp200.000', tag: 'Cashback' }
  ];

  // Paket Data Populer
  var dataPackages = [
    {
      id: 'DATA-COMBO-15',
      providerId: 'telkomsel',
      nama: 'Combo Sakti 15 GB',
      kuota: '15 GB All Net + 60 Menit Nelpon',
      masaAktif: '30 Hari',
      harga: 58000,
      badge: 'Terlaris'
    },
    {
      id: 'DATA-MAX-35',
      providerId: 'telkomsel',
      nama: 'InternetMAX 35 GB',
      kuota: '35 GB Kuota Nasional',
      masaAktif: '30 Hari',
      harga: 105000,
      badge: 'Super Kuota'
    },
    {
      id: 'DATA-XL-20',
      providerId: 'xl',
      nama: 'Xtra Combo Flex 20 GB',
      kuota: '20 GB + Bonus Kuota Area',
      masaAktif: '30 Hari',
      harga: 62000,
      badge: 'Populer'
    },
    {
      id: 'DATA-XL-45',
      providerId: 'xl',
      nama: 'Xtra Combo Plus 45 GB',
      kuota: '45 GB + Unlimited Apps',
      masaAktif: '30 Hari',
      harga: 118000,
      badge: 'Hemat'
    },
    {
      id: 'DATA-IM3-25',
      providerId: 'indosat',
      nama: 'Freedom Internet 25 GB',
      kuota: '25 GB 24 Jam Nonstop',
      masaAktif: '30 Hari',
      harga: 68000,
      badge: 'Terlaris'
    },
    {
      id: 'DATA-TRI-30',
      providerId: 'tri',
      nama: 'Happy 30 GB',
      kuota: '30 GB Full 24 Jam',
      masaAktif: '30 Hari',
      harga: 65000,
      badge: 'Best Value'
    },
    {
      id: 'DATA-SF-UNL',
      providerId: 'smartfren',
      nama: 'Unlimited Nonstop 30 GB',
      kuota: '30 GB + Akses Unlimited',
      masaAktif: '28 Hari',
      harga: 70000,
      badge: 'Unlimited'
    },
    {
      id: 'DATA-AXIS-16',
      providerId: 'axis',
      nama: 'Bronet Kuota 24 Jam 16 GB',
      kuota: '16 GB All Jaringan',
      masaAktif: '30 Hari',
      harga: 47500,
      badge: 'Murah'
    }
  ];

  // Instruksi Bank Virtual Account
  var vaBanks = {
    BCA: {
      code: 'BCA',
      name: 'BCA Virtual Account',
      prefix: '39012',
      steps: [
        'Buka aplikasi BCA mobile (m-BCA) atau myBCA dan pilih menu m-Transfer.',
        'Pilih BCA Virtual Account lalu masukkan nomor VA yang tertera.',
        'Periksa nama pemilik tagihan & total nominal pembayaran di layar konfirmasi.',
        'Masukkan PIN m-BCA Anda untuk menyelesaikan transaksi.'
      ]
    },
    BNI: {
      code: 'BNI',
      name: 'BNI Virtual Account',
      prefix: '88081',
      steps: [
        'Login ke BNI Mobile Banking atau ATM BNI terdekat.',
        'Pilih menu Transfer > Virtual Account Billing.',
        'Masukkan nomor BNI Virtual Account dan pastikan jumlah tagihan sesuai.',
        'Konfirmasi transaksi dengan password transaksi / PIN ATM.'
      ]
    },
    Mandiri: {
      code: 'Mandiri',
      name: 'Mandiri Virtual Account',
      prefix: '89508',
      steps: [
        'Buka aplikasi Livin\' by Mandiri lalu pilih menu Bayar / VA.',
        'Cari penyedia jasa "BayarKita Payment" atau masukkan langsung nomor VA.',
        'Verifikasi rincian nominal yang muncul di layar.',
        'Masukkan PIN Livin\' untuk mengesahkan pembayaran.'
      ]
    }
  };

  // Lokasi Teller / Kasir Simulasi
  var tellerLocations = [
    {
      nama: 'Loket Utama BayarKita Tower',
      alamat: 'Jl. Jend. Sudirman Kav. 45, Jakarta Selatan',
      jam: 'Senin - Sabtu, 08:00 - 17:00 WIB'
    },
    {
      nama: 'Gerai Kampus Pamulang / Tangsel',
      alamat: 'Jl. Surya Kencana No. 1, Pamulang Barat, Tangerang Selatan',
      jam: 'Senin - Sabtu, 08:30 - 16:30 WIB'
    },
    {
      nama: 'Mitra Kasir Retail (Alfamart / Indomaret)',
      alamat: 'Seluruh gerai ritel berlogo BayarKita Partner di Indonesia',
      jam: 'Setiap Hari, 07:00 - 22:00 WIB'
    },
    {
      nama: 'Kantor Kas Bandung Asia Afrika',
      alamat: 'Jl. Asia Afrika No. 112, Sumur Bandung, Kota Bandung',
      jam: 'Senin - Jumat, 08:00 - 16:00 WIB'
    }
  ];

  // Promo Banner Dashboard
  var promos = [
    {
      id: 'PROMO-SPP',
      badge: 'KHUSUS MAHASISWA',
      title: 'Bayar SPP & Tagihan UTS Tanpa Biaya Admin!',
      desc: 'Gunakan Virtual Account, QRIS, atau Saldo BayarKita untuk pelunasan cicilan kuliah bebas antre.',
      cta: 'Bayar SPP Sekarang',
      targetView: 'spp'
    },
    {
      id: 'PROMO-PULSA',
      badge: 'FLASH DEAL',
      title: 'Harga Spesial Pulsa Rp100.000 Cuma Rp99.500',
      desc: 'Deteksi otomatis 6 operator seluler Indonesia dengan proses instan dan bukti struk resmi.',
      cta: 'Isi Pulsa Sekarang',
      targetView: 'pulsa'
    },
    {
      id: 'PROMO-TAGIHAN',
      badge: 'TEPAT WAKTU',
      title: 'Cek & Lunasi Listrik, PDAM, Internet dalam 1 Klik',
      desc: 'Pantau rincian pokok, denda, dan jatuh tempo tagihan rumah tangga langsung dari desktop Anda.',
      cta: 'Cek Tagihan',
      targetView: 'tagihan'
    }
  ];

  // Transaksi awal simulasi (hanya dipakai saat localStorage kosong pertama kali)
  var initialTransactions = [
    {
      id: 'TRX-20261215-8812',
      timestamp: '2026-12-15T10:15:00+07:00',
      category: 'Biaya Kuliah / SPP',
      subCategory: 'SPP',
      title: 'SPP Semester Ganjil 2025/2026 - Cicilan ke-2',
      customerRef: '231011400983',
      customerName: 'Suhendra Pratama',
      method: 'Virtual Account (BCA)',
      paymentCode: '39012231011400983',
      subtotal: 1250000,
      adminFee: 0,
      total: 1250000,
      status: 'Lunas',
      paidKeys: []
    },
    {
      id: 'TRX-20261216-4490',
      timestamp: '2026-12-16T14:32:00+07:00',
      category: 'Tagihan',
      subCategory: 'PLN',
      title: 'Tagihan Listrik PLN - Desember 2026',
      customerRef: '545678901234',
      customerName: 'Dewi Lestari',
      method: 'QRIS',
      paymentCode: 'QRIS-BK-4490',
      subtotal: 245000,
      adminFee: 2500,
      total: 247500,
      status: 'Lunas',
      paidKeys: []
    },
    {
      id: 'TRX-20261217-1029',
      timestamp: '2026-12-17T09:05:00+07:00',
      category: 'Pulsa & Data',
      subCategory: 'Pulsa',
      title: 'Telkomsel - Pulsa Rp50.000',
      customerRef: '081234567890',
      customerName: '081234567890 (Telkomsel)',
      method: 'Saldo BayarKita',
      paymentCode: 'WALLET-1029',
      subtotal: 50500,
      adminFee: 0,
      total: 50500,
      status: 'Lunas',
      paidKeys: []
    }
  ];

  return {
    bills: bills,
    students: students,
    tuitionCodes: tuitionCodes,
    providers: providers,
    pulsaNominals: pulsaNominals,
    dataPackages: dataPackages,
    vaBanks: vaBanks,
    tellerLocations: tellerLocations,
    promos: promos,
    initialTransactions: initialTransactions
  };
})();
