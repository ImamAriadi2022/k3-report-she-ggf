# DESIGN.md — Agro-Industrial HSE Command Center (SHEnergy)

## 1. Visual Philosophy & Domain Identity
- **Tema Utama:** *Agro-Industrial Pineapple Plantation Glassmorphism* — memadukan ketegasan operasional K3 (HSE) pabrik & perkebunan nanas dengan estetika *frosted glassmorphism* modern yang ringan, segar, dan tidak kaku.
- **Prinsip Proporsionalitas (Anti-Clutter):**
  - Ornamen botani nanas hadir **tegas di area navigasi (Sidebar)** sebagai identitas brand.
  - Ornamen pada **Main Content hadir sangat tipis (watermark opacity 6%–10%)** dan **hanya aktif pada halaman Dashboard Analitik** (*Dashboard Insiden* & *Dashboard CAPA*).
  - Halaman operasional padat data (*Tabel Insiden, Form Inspeksi, Board CAPA, Kelola User*) menggunakan latar belakang gradasi bersih tanpa ilustrasi besar untuk menjaga keterbacaan maksimal.

---

## 2. Color Tokens & Palette
- **Brand Logo (Immutable — Dilarang Diubah):**
  - Mempertahankan warna asli logo `SHEnergy` (hijau tua `#0E4D2B`, hijau limau `#76B82A`, abu-abu gelap `#4A4A4A`).
  - Wajib ditempatkan di dalam *capsule/pill* putih bersih (`bg-white/95 rounded-2xl px-3.5 py-2.5 shadow-sm`) saat berada di atas sidebar hijau tua agar tidak terlihat seperti kotak tempelan.
- **Sidebar Surface:**
  - Gradient: `linear-gradient(180deg, #163E29 0%, #1E5236 65%, #143624 100%)`
  - Active Menu Item: `bg-white/15 text-white font-semibold backdrop-blur-sm border border-white/15 rounded-xl`
  - Inactive Menu Text: `text-emerald-100/85 hover:bg-white/10 hover:text-white`
- **Main Canvas Background:**
  - Base Gradient: `linear-gradient(135deg, #F4F8F4 0%, #F8FAF7 50%, #F1F6ED 100%)`
- **Glassmorphism Cards & Panels:**
  - Surface: `rgba(255, 255, 255, 0.80)` (`bg-white/80`)
  - Blur: `backdrop-filter: blur(12px)` (`backdrop-blur-md`)
  - Border: `1px solid rgba(22, 62, 41, 0.10)` (`border-emerald-900/10`)
  - Elevation Shadow: `0 4px 20px -4px rgba(22, 62, 41, 0.06)`
- **Accent & Semantic Status:**
  - Pineapple Gold (Highlight / Badge): `#D99B26` (Amber Gold) & `#FEF6E4` (Soft Cream Gold)
  - Plantation Leaf Green (Primary Action): `#1E5236` & `#2D7A50`
  - Critical / High Risk: `#DC2626` | Warning / Medium: `#D97706` | Safe / Resolved: `#16A34A`

---

## 3. Component & Layout Specifications
### A. Global Shell (Konsisten di Seluruh Halaman)
1. **Sidebar Kiri:**
   - Latar hijau tua perkebunan dengan ilustrasi vektor SVG buah nanas keemasan & mahkota daun hijau bertumpuk di bagian bawah kiri (`z-0 pointer-events-none`).
   - Seluruh item navigasi & tombol *Keluar* berada di layer `z-10` dengan kontras teks putih tajam.
2. **Top Navbar & Operational Time Widget:**
   - Menggunakan frosted glass `bg-white/80 backdrop-blur-md border-b border-emerald-900/10`.
   - **Widget Jam & Tanggal (Operational Time Pill):**
     - Dibungkus capsule `bg-emerald-50/75 border border-emerald-200/70 rounded-xl px-3.5 py-1.5 flex items-center gap-3`.
     - Sisi kiri: Ikon jam + waktu digital besar `text-lg font-bold tracking-tight text-slate-800 tabular-nums` + badge kecil `WIB`.
     - Pemisah vertikal tipis (`h-6 w-px bg-emerald-900/15`).
     - Sisi kanan: Hari & tanggal lengkap (`text-xs font-semibold text-slate-700`) di baris atas, dan sub-label `Waktu Operasional` (`text-[11px] text-emerald-700/80`) di baris bawah.

### B. Botanical SVG Ornaments (Code-Generated)
- Seluruh ornamen visual dibangun menggunakan **inline React SVG** (`src/components/ornaments/PineappleOrnaments.jsx`) tanpa bergantung pada file gambar eksternal:
  - `SidebarPineappleIllustration`: Buah nanas bertekstur sisik wajik emas-amber dengan mahkota daun panjang hijau berlapis di sudut kiri bawah sidebar.
  - `MainWatermarkPattern`: Siluet & *line-art* halus buah nanas beserta dedaunan hijau-emas (`opacity: 0.08`) di sudut kanan atas dan area bawah layar dashboard, terlihat samar menembus panel glassmorphism.

### C. Information Density Rules
- **Single-Screen Dashboard Priority:** Filter bar kompak 1 baris horizontal (`rounded-full` / `rounded-xl`), peta satelit interaktif di tengah, dan baris kartu ringkasan KPI di bagian bawah dapat dipantau dalam satu layar desktop tanpa *excessive scrolling*.
- **Clean Sub-labels:** Judul bagian ringkasan cukup menggunakan label utama (`Ringkasan`) tanpa teks penjelasan tambahan yang redundan.