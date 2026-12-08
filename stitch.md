# Google Stitch UI/UX Redesign Prompt Pack — GGF Genesys HSE

Dokumen ini berisi **Master Design System** dan **Prompt Siap Pakai per Halaman** untuk dimasukkan ke **Google Stitch** (`stitch.withgoogle.com`) guna me-redesign tampilan aplikasi **GGF Genesys — HSE Management System** agar lebih modern, *user-friendly*, bersih, dan nyaman dipakai di desktop maupun mobile lapangan.

---

## 1. Cara Pakai di Google Stitch
1. Buka Google Stitch dan buat project baru (pilih **Web / Desktop** sebagai basis utama, lalu generate versi **Mobile** untuk layar lapangan seperti *Lapor Insiden*, *Inspeksi*, dan *Tugas Saya*).
2. **Paste Bagian 2 (Global Design System)** terlebih dahulu sebagai konteks awal agar seluruh layar memiliki warna, tipografi, dan komponen yang seragam.
3. Setelah itu, **paste satu per satu prompt layar dari Bagian 4** sesuai halaman yang ingin di-redesign.

---

## 2. Global Design System Prompt (Paste Pertama Kali di Stitch)

```text
Design an enterprise Health, Safety, and Environment (HSE) web application called "GGF Genesys — HSE Management System" for PT Great Giant Pineapple.

Visual Style & Aesthetic:
- Modern Corporate Minimalist, clean, approachable, and high-trust (inspired by Stripe, Linear, and modern enterprise HRIS portals).
- Generous whitespace, soft card elevation, crisp 1px borders, and clear visual hierarchy with low cognitive load.

Color Palette:
- Primary Brand: #0D683F (Deep Emerald Green) for primary CTAs, active nav pills, and key highlights.
- Primary Hover: #094E2F
- Primary Soft Tint: #ECFDF5 (badges, active states, subtle highlights)
- Canvas Background: #F5F7FA
- Card Surface: #FFFFFF
- Text Heading: #111827
- Text Muted / Secondary: #64748B / #8A94A6
- Border / Divider: #E2E8F0
- Semantic Statuses:
  - Success / Approved / Aman / Closed: Emerald (#0D683F / #ECFDF5)
  - Warning / Pending / In Progress: Amber (#D97706 / #FFFBEB)
  - Danger / Tidak Aman / High Priority: Red (#DC2626 / #FEF2F2)
  - Info / Open: Sky Blue (#0284C7 / #F0F9FF)
  - Delegated: Purple (#7C3AED / #F5F3FF)

Typography & Components:
- Font family: "Plus Jakarta Sans" (clean geometric sans-serif), tabular-nums for all KPI numbers, dates, and registration codes (e.g., INS/20261208/001, CAPA/20261208/0001).
- Cards: White background, 16px border-radius, 1px solid #E2E8F0, subtle shadow.
- Inputs & Selects: 44px–48px height, 8px–10px border-radius, #E2E8F0 border, focus ring #0D683F at 10% opacity.
- Buttons: Max 2–3 words per label, clear contrast between Primary solid green, Outline, and Subtle Ghost buttons.
- Language: Clean, concise, natural Indonesian enterprise copy (no instructional/tutorial subtitles, no developer jargon).

Persistent App Shell (for authenticated pages):
- Collapsible Left Sidebar (256px expanded, 76px icon-only collapsed):
  - Top: Brand logo "GGF Genesys / HSE Integrated".
  - Below brand (for multi-mode roles): Clean Mode Switcher dropdown switching between "Mode Insiden" and "Mode CAPA" (hidden for Eksekutor role).
  - Below mode switcher: "MENU UTAMA" section with rounded-xl active green pill.
  - Bottom footer: subtle "Reset Data" and red "Keluar" actions.
- Top Header (64px):
  - Left: Sidebar collapse toggle button + "HSE Management System" label.
  - Right: User profile pill with avatar initials, name, role badge, and "Ganti Akses" dropdown.
```

---

## 3. Fokus Peningkatan UX (Redesign Priorities)
Saat melakukan iterasi di Stitch, tekankan 5 prinsip UX ini:
1. **Scannability Cepat:** Gunakan *stepped progress*, *status pill* yang kontras, dan jarak antar elemen yang lega agar user lapangan tidak kewalahan membaca teks.
2. **Hierarki Aksi Tunggal:** Setiap kartu atau halaman hanya punya **1 Primary CTA** yang menonjol (misal: *"Lapor Insiden"*, *"Tugaskan"*, *"Unggah Bukti"*); aksi sekunder pakai tombol outline/ghost.
3. **Mobile-First untuk Aktor Lapangan:** Form pelaporan tamu/karyawan, checklist inspeksi, dan upload foto bukti harus nyaman ditekan dengan ibu jari (*touch target* minimal 44px).
4. **Progressive Disclosure:** Detail teknis/HR (seperti KTP, Slip Gaji, Absensi 3 hari) dikelompokkan dalam tab atau kartu ringkas yang rapi agar tidak membanjiri layar.
5. **Feedback Visual Jelas:** Empty state memakai ilustrasi mini + 1 kalimat singkat, dan transisi status di Kanban punya penanda warna yang konsisten.

---

## 4. Prompt per Halaman (Copy & Paste ke Google Stitch)

### Screen 1 — Public Landing Page (`/`)
```text
Redesign the Public Landing Page for "GGF Genesys — HSE Management System".
Top sticky navbar: GGF Genesys shield logo on the left, 3 clean nav links ("Beranda", "Lapor Tamu", "Unduh Aplikasi") in the center, and a primary green "Masuk" button on the right.

Hero section:
- Two-column layout with generous whitespace.
- Left: Small green pill "PT Great Giant Pineapple", bold headline "Pelaporan K3 Cepat untuk Budaya Zero Accident", concise 2-line subtitle, and two CTAs: primary green "Buat Laporan" and outline "Unduh Aplikasi".
- Right: Clean modern bento/feature card showing 3 concise highlights with soft colored icon badges ("Registrasi Otomatis", "Akses Karyawan & Tamu", "Aplikasi Per Peran").

Main section ("Pilih Jalur Pelaporan"):
- Two side-by-side interactive choice cards with clear visual distinction:
  1. "Lapor sebagai Tamu" (Badge: "Tanpa Login", orange icon): For visitors, contractors, and vendors without an account. Outline green CTA "Lapor Tamu".
  2. "Lapor sebagai Karyawan" (Badge: "Karyawan GGF", green icon): For internal employees using Genesys account with real-time tracking. Solid green CTA "Lapor Karyawan".

Bottom CTA Banner:
- Deep emerald gradient banner (#0D683F to #094E2F) promoting "Unduh Aplikasi HSE" for all 5 operational roles with a crisp white button "Lihat Aplikasi".
Clean corporate footer at the bottom.
```

---

### Screen 2 — Split-Screen Login Page (`/login`)
```text
Redesign the Split-Screen Login Page for "GGF Genesys — HSE Management System".
Desktop 52% / 48% split-screen layout:
- Left Panel (#F5F7FA canvas with subtle organic emerald blobs): Custom flat-vector illustration of industrial safety shield & analytics cards, bold green tagline "Zero Accident dalam Satu Portal", and a 2-line clean subtitle.
- Right Panel (White rounded-3xl card container with generous padding):
  - Top-left subtle link "← Kembali ke Beranda".
  - Centered GGF Genesys logo, bold heading "Sign In", and short subtitle "Masuk ke portal HSE GGF Genesys."
  - Form (max-width 400px): "Email / NIK Karyawan" input, "Password" input with integrated right-side eye toggle divider, "Lupa Password?" link, full-width primary green "Sign In" button, and centered language switcher pill ("🇮🇩 Indonesia").
  - Bottom section: Clean 2-column grid labeled "AKSES CEPAT" with 5 compact role cards ("Admin HSE", "K3 Rep", "Pelapor", "Leader Dept", "Eksekutor") for instant role preview.
  - Minimal footer with copyright and "Kebijakan K3 • Bantuan".
```

---

### Screen 3 — Role-Based Dashboard (`/dashboard`)
```text
Redesign the authenticated Dashboard Page inside the GGF Genesys App Shell.
- Top Welcome Banner: Deep emerald gradient card (#0D683F to #094E2F) with role badge (e.g., "K3 Rep (PIC Area)"), greeting "Selamat Datang, Siti Rahmawati", 1-line role description, and a crisp white CTA button "Lapor Insiden" on the right (hidden in Mode CAPA).
- 4-Column KPI Metric Row (white cards with clean icon badges on the right and large tabular numbers):
  - In Mode Insiden: "Total Insiden", "Menunggu Approval", "Insiden Disetujui", and "Area Kelolaan" (for K3 Rep) / "Area Aktif" (for Admin HSE).
  - In Mode CAPA: "Total CAPA", "CAPA Aktif", "Menunggu Verifikasi", and "CAPA Selesai".
- Quick Access Section ("Akses Cepat"):
  - Clean 3-column grid of clickable module cards with icon, right arrow, bold title, and 1-line description tailored to the active mode and role.
Ensure generous spacing, clear contrast, and zero clutter.
```

---

### Screen 4 — Dynamic Incident Form (`/incident/create` & `/lapor/tamu`)
```text
Redesign the Single-Page Dynamic Incident Reporting Form to feel effortless and mobile-friendly.
- Top header: Back link, bold title "Buat Laporan Insiden", and concise subtitle.
- Step-numbered clean white cards with 24px vertical gap:
  1. Optional Guest Card (only for /lapor/tamu): "Identitas Pelapor Tamu" with 3 inputs ("Nama Lengkap Tamu", "Instansi / Perusahaan", "No. HP / WhatsApp").
  2. Card "Informasi Kejadian": Date picker, "Kejadian Dilaporkan Ke", searchable/clean dropdown "Area & PIC K3 Rep" (showing a soft green confirmation pill below with the assigned K3 Rep name), and a 3-card visual segmented selector for "Tipe Insiden": "Korban", "Kerusakan Unit", "Korban & Unit".
  3. Conditional Card "Detail Korban" (soft amber accent header): Nama Korban, NIK Korban, Bagian Cedera, and Keterangan textarea.
  4. Conditional Card "Detail Unit / Alat" (soft sky-blue accent header): Kode Unit, Nama Unit, Tingkat Kerusakan (Ringan/Sedang/Berat), and Kronologi textarea.
- Sticky/clean bottom action bar: Info note "Nomor registrasi dibuat otomatis saat laporan dikirim" on the left, "Batal" (outline) and "Kirim Laporan" (solid green) on the right.
```

---

### Screen 5 — Incident Detail, Approval & HR Victim Docs (`/incident/:id`)
```text
Redesign the Incident Detail Page with clean scannable cards and clear action states.
- Header: Back link, monospace incident code "INS/20261208/001" + status pill ("Menunggu Approval" or "Approved"), reporter & area subtitle, and primary green "Buat CAPA" button on the right (only when Approved).
- Card 1 ("Informasi Kejadian"): 4-column icon-paired summary (Tanggal, Area Pabrik, PIC K3 Rep, Dilaporkan Ke).
- Card 2 (Full-width flex row): "Data Korban" and/or "Data Unit / Alat". If only one exists, it spans 100% width with 4 clean columns so there is no awkward empty half-space.
- Card 3 ("Persetujuan K3" for K3 Rep / Admin HSE): Clean amber-bordered card to validate Tipe Insiden, select Jenis Penyebab, enter Catatan Analisis, and click solid green "Setujui Laporan". Once approved, transforms into a soft green summary card.
- Card 4 ("Dokumen Korban" with "Data HR" pill): 3-column clean read-only info cards ("KTP Korban", "KTP Saksi", "Slip Gaji & BPJS"), followed by a compact 3-row table "Absensi 3 Hari Terakhir (Fromsys & Genesys)", and an editable bottom row for "Maps Kejadian" + "Surat Kepolisian" file upload with "Simpan Dokumen" button.
- Card 5 ("CAPA Terkait"): Clean list of linked CAPA items with status badges and link "Lihat Board CAPA →".
```

---

### Screen 6 — Inspection Checklist & Findings (`/inspection`)
```text
Redesign the "Laporan Inspeksi" module for routine preventive safety checks.
- Header: Title "Laporan Inspeksi", subtitle "Checklist inspeksi rutin dan temuan lapangan.", and primary green "+ Buat Inspeksi" button.
- 3 KPI Cards: "Total Inspeksi", "Kondisi Aman" (green), "Perlu Tindak Lanjut" (orange).
- Filter bar: Search input + Category dropdown ("Safety Patrol", "Inspeksi APAR & Hydrant", "Audit 5R & Ergonomi") + Status dropdown ("Aman", "Perlu Tindak Lanjut").
- Clean Data Table: Kode (INSP/YYYYMMDD/001), Tanggal, Kategori, Area & Inspektor, Checklist score ("3/4 Aman"), Status pill, and actions ("Detail" outline button + "Buat CAPA" primary button when status is Perlu Tindak Lanjut).
- Also design the "Buat Laporan Inspeksi" Modal: Top row with Date, Category, Area; interactive checklist rows where each question has a crisp 3-way segmented pill ("Aman" | "Tidak Aman" | "N/A") and an inline finding input that expands smoothly when "Tidak Aman" is selected.
```

---

### Screen 7 — CAPA Analytics Dashboard & Activity Log (`/capa`)
```text
Redesign the "Dashboard CAPA" analytics page.
- Header: Title "Dashboard CAPA", subtitle "Ringkasan status dan riwayat tindak lanjut CAPA.", and primary green "Board CAPA" button.
- 5-column horizontal filter bar: "Dari Tanggal", "Sampai Tanggal", "Departemen", "Status", and "Reset" button.
- 3 KPI Summary Cards: "Total CAPA", "CAPA Aktif", "CAPA Selesai".
- 2-Column Chart Section:
  - Left: Rounded emerald bar chart "CAPA per Departemen" with clean gridlines and tooltips.
  - Right: Donut chart "Distribusi Status" with semantic colors (Sky Blue Open, Purple Delegated, Amber In Progress, Orange Need Verification, Emerald Closed) and bottom legend.
- Bottom Card ("Riwayat Aktivitas CAPA"): Clean chronological table showing Waktu, Kode CAPA, Pengguna, Aktivitas, Perubahan Status (pill → pill), and Catatan.
```

---

### Screen 8 — Monitoring CAPA Kanban Board & Tugaskan Modal (`/capa/kanban`)
```text
Redesign the "Monitoring CAPA" 5-Column Kanban Board for Leader Departemen and K3 Rep.
- Header: Title "Monitoring CAPA", subtitle "Pantau progres delegasi, pengerjaan, dan verifikasi CAPA.", primary green "Tugaskan (N)" button (when OPEN tasks exist), and outline "Dashboard CAPA" button.
- 5 Equal Columns with colored top accent borders:
  1. OPEN (Sky Blue)
  2. DELEGATED (Purple)
  3. IN PROGRESS (Amber)
  4. NEED VERIFICATION (Orange)
  5. CLOSED (Emerald Green)
- Kanban Cards: Clean white cards with monospace CAPA code, Priority pill (High/Medium/Low), 2-line description, department & due date footer, executor name, and clear role-based action pill:
  - On OPEN cards (for Leader Dept): prominent solid green button/pill "Tugaskan".
  - On NEED VERIFICATION cards (for K3 Rep): orange pill "Verifikasi".
  - On CLOSED cards: green check "Diverifikasi oleh [Nama]".
- Also design the "Tugaskan Eksekutor" Modal: Visual 3-card executor picker (avatar initials, name, department, green check ring when selected), optional "Catatan Penugasan" input, and primary green "Tugaskan" button.
```

---

### Screen 9 — Eksekutor My Tasks & Photo Evidence Modal (`/capa/my-tasks`)
```text
Redesign the "Tugas CAPA Saya" page for field executors (Eksekutor).
- Make it ultra-clean, card-based, and mobile-friendly for workers in the field.
- Header: Title "Tugas CAPA Saya", subtitle "Daftar tindak lanjut untuk [Nama Eksekutor]."
- 2-Column Grid of Task Cards:
  - Header: Monospace CAPA code + Department + Status badge.
  - Body: Clear task description, Incident reference & Due Date, optional red alert box if rejected ("Catatan Revisi dari K3 Rep"), and thumbnail preview if photo already uploaded.
  - Footer CTA:
    - If DELEGATED: Primary green button "Mulai Kerjakan".
    - If IN PROGRESS: Primary green button "Unggah Bukti" with camera icon.
    - If NEED VERIFICATION: Soft orange status text "Menunggu verifikasi K3 Rep".
    - If CLOSED: Green checkmark "Selesai".
- Also design the "Unggah Foto Bukti" Modal: Large dashed camera dropzone with instant photo preview, "Catatan Pengerjaan" textarea, and primary green "Kirim Bukti" button.
```

---

### Screen 10 — Master Area & Multi-Area K3 Rep (`/master/area-k3`)
```text
Redesign the "Master Area & K3 Rep" page for Admin HSE.
- Header: Title "Master Area & K3 Rep" + "Admin HSE" pill, subtitle "Kelola pemetaan area pabrik dan PIC K3 Rep.", and primary green "+ Tambah K3 Rep" button.
- 3 KPI Cards: "Total K3 Rep (PIC)", "Total Area", "Status Sinkronisasi: Aktif".
- Clean Table ("Daftar K3 Rep & Area"):
  - Columns: K3 Rep (name + area count pill e.g., "2 Area"), Kontak & NIK, Area Kelolaan (stacked clean chips showing Kode Area, Nama Area, Lokasi), Status pill ("Aktif"/"Non-Aktif"), and Edit/Delete actions.
- Also design the "Tambah / Edit K3 Rep" Modal:
  - Section 1 ("Data K3 Rep"): Nama, NIK, Email, Status.
  - Section 2 ("Daftar Area"): Dynamic repeatable area cards (Kode Area, Nama Area, Lokasi Detail) with "+ Tambah Area" button and disabled delete icon when only 1 area remains (enforcing minimum 1 area per K3 Rep).
```

---

### Screen 11 — Download Apps Hub per Role (`/download`)
```text
Redesign the Public "Unduh Aplikasi HSE" page.
- Header: Back link "← Kembali ke Beranda", title "Unduh Aplikasi HSE" + "v2.4.1" badge, subtitle "Pilih paket aplikasi sesuai peran operasional Anda."
- Horizontal Filter Pills: "Semua Peran (5)", "Pelapor", "Admin HSE", "K3 Rep", "Leader Dept", "Eksekutor".
- 3-Column Card Grid for the 5 actor app packages:
  - Each card shows role badge, version, bold app name (e.g., "GGF HSE Reporter"), 1-line tagline, 2 checkmark highlights, and clean platform download buttons ("Android APK • 24.8 MB", "iOS Enterprise • 28.1 MB", or "Windows (.exe)" / "macOS (.dmg)") with download icons.
```
