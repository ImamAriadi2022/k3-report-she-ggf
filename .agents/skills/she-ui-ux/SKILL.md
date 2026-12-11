---
name: she-ui-ux
description: Panduan standar pengembangan UI/UX, styling Tailwind CSS, komponen glassmorphism, dan ornamen SVG bertema perkebunan nanas untuk sistem SHEnergy HSE Management System. Gunakan skill ini setiap kali membuat atau memodifikasi halaman, komponen, layout, navbar, sidebar, atau card di aplikasi ini.
---

# Agro-Industrial HSE UI/UX Implementation Skill

Saat membangun atau memperbarui antarmuka di project ini, ikuti aturan teknis dan desain berikut secara ketat:

## 1. Aturan Identitas & Logo
- **JANGAN PERNAH** mengubah warna logo `SHEnergy` (hijau tua, hijau limau, abu-abu gelap) menjadi monokrom/putih.
- Di dalam sidebar hijau tua (`#163E29` – `#1E5236`), selalu bungkus logo di dalam container putih lembut bertepi membulat (`bg-white/95 rounded-2xl px-3.5 py-2.5 shadow-sm`) agar menyatu rapi dengan estetika *glassmorphism*.

## 2. Arsitektur Layout & Hierarki Ornamen
- **Global Shell (Wajib di semua route):**
  - Sidebar kiri bertema hijau tua perkebunan dengan komponen `<SidebarPineappleIllustration />` di bagian bawah kiri (`z-0 pointer-events-none`) dan menu navigasi di `z-10`.
  - Top Navbar memakai frosted glass (`bg-white/80 backdrop-blur-md border-b border-emerald-900/10`) serta komponen **Operational Time Pill** untuk menampilkan jam WIB secara menonjol (`text-lg font-bold tabular-nums`) berdampingan dengan tanggal lengkap.
- **Penerapan Watermark Main Content (Selektif):**
  - **HANYA aktifkan** `<MainWatermarkPattern />` (opacity `0.08`–`0.10`) pada halaman **Dashboard Utama** (`Dashboard Insiden` dan `Dashboard CAPA`).
  - **NONAKTIFKAN** watermark ilustrasi besar pada halaman operasional padat data (*Daftar Insiden, Form Inspeksi, Form Input Insiden, Board CAPA, Tugas Saya, Kelola User*) agar tidak mengganggu keterbacaan tabel dan formulir.

## 3. Standar Styling Komponen (Tailwind CSS)
- **Glassmorphism Card Standard:**
  Selalu gunakan kombinasi class ini untuk container utama, filter bar, map wrapper, dan KPI card:
  `bg-white/80 backdrop-blur-md border border-emerald-900/10 shadow-[0_4px_20px_-4px_rgba(22,62,41,0.06)] rounded-2xl`
- **Pembuatan Aset Visual Tanpa Gambar Eksternal:**
  Jika membutuhkan ikon atau ornamen bertema nanas/perkebunan, tulis langsung sebagai **komponen SVG React yang bersih dan skalabel** dengan palet emas nanas (`#D99B26`, `#EAB308`) dan hijau daun (`#1E5236`, `#3F8F63`, `#65A30D`). Hindari penggunaan CSS `clip-path` kompleks untuk ilustrasi botani.
- **Kepadatan Layout (Above-the-Fold):**
  Jaga tinggi filter bar tetap ramping dalam satu baris horizontal (`py-2 px-3`) dan hindari sub-judul dekoratif yang memakan ruang vertikal berlebih.