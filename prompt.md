# Role & Objective
Bertindaklah sebagai Senior Frontend Engineer (React & TypeScript). Bangun aplikasi web prototipe interaktif untuk **Sistem HSE (Health, Safety, and Environment) Terintegrasi Portal GGF Genesys**.

Fokus utama prototipe ini adalah **preview seluruh alur logika bisnis (end-to-end business logic)** di sisi frontend menggunakan *mock state* (`localStorage`) dan simulasi pergantian peran (*Role Switcher*), dengan struktur kode yang siap disambungkan ke REST API backend (AWS) di tahap produksi.

# Referensi Wajib
- **Panduan Visual & UI/UX:** Ikuti secara ketat seluruh palet warna (`#0D683F` primary, `#F5F7FA` canvas, `#FFFFFF` card), tipografi, layout *split-screen* login, dan spesifikasi komponen di `@design.md`.
- **Panduan Arsitektur & Folder:** Ikuti secara ketat struktur direktori **Feature-Based Architecture**, aturan dependensi satu arah, *service layer*, dan konvensi penamaan di `@architecture.md`.

# Tech Stack
- **Framework:** React (Vite) + TypeScript
- **Styling:** Tailwind CSS (gunakan helper `cn.ts` dengan `clsx` & `tailwind-merge`)
- **Routing:** React Router DOM
- **State Management:** Zustand (atau React Context) di `src/stores/useAppStore.ts` + persistensi `localStorage` via `src/lib/storage.ts`
- **Icons:** Lucide React
- **Charts:** Recharts (untuk grafik dashboard CAPA)

# 1. Sistem RBAC & Simulasi Aktor (`src/lib/rbac.ts` & `src/features/auth`)
Implementasikan 5 peran sesuai `RoleType` di `architecture.md`:
1. `PELAPOR` (Karyawan): Lapor insiden & melihat daftar/status laporannya sendiri.
2. `K3_SUPER` (Admin HSE): Akses penuh ke seluruh modul + **eksklusif mengelola Master Area & Role K3 Rep**.
3. `K3_REP` (PIC Area): Menerima laporan insiden, melakukan Approval, melengkapi Jenis Penyebab & Dokumen Korban, membuat CAPA, serta verifikasi foto di Kanban.
4. `LEADER_DEPT`: Melihat CAPA departemennya dan melakukan **delegasi penugasan** ke Aktor CAPA.
5. `AKTOR_CAPA` (Eksekutor): Masuk ke akun CAPA, melihat tugas yang didelegasikan, mengerjakan tugas, dan **mengunggah foto bukti tindak lanjut**.

**Fitur Wajib untuk Preview:**
- Buat komponen **Floating / Header Role Switcher** (`RoleSwitcher.tsx`) di `DashboardLayout.tsx` agar pengguna dapat berpindah `activeRole` secara instan tanpa *logout/login* ulang.
- Bungkus seluruh route menggunakan `RoleGuard` di `src/app/router.tsx` dan sembunyikan menu sidebar yang tidak sesuai izin peran.
- Di halaman `/login` (`AuthLayout.tsx` bergaya split-screen Genesys), sediakan tombol **Quick Demo Login** untuk masing-masing peran.

# 2. Spesifikasi Modul & Logika Bisnis

## A. Master Area & Role K3 Rep (`src/features/master-area` | Route: `/master/area-k3`)
- Hanya dapat diakses dan diubah oleh `K3_SUPER`.
- Fitur CRUD untuk memetakan **Nama Area Pabrik** dengan **Karyawan yang ditunjuk sebagai K3 Rep (PIC)**.
- Perubahan data melalui `masterAreaService.ts` harus langsung memperbarui opsi dropdown **"Pilih PIC / K3 Rep"** pada form pelaporan insiden.

## B. Inspection Report (`src/features/inspection` | Route: `/inspection`)
- Buat halaman *placeholder* yang rapi dan terstruktur dengan badge **"Priority Module — Ready for Integration"** sebagai slot siap pakai untuk pengembangan modul prioritas berikutnya.

## C. Incident Management (`src/features/incident` | Route: `/incident`, `/incident/create`, `/incident/:id`)
- **Auto-Numbering Harian (`src/lib/number-generator.ts`):** Format `INS/YYYYMMDD/001` (3 digit urutan, otomatis reset ke `001` setiap pergantian tanggal transaksi).
- **Single-Page Dynamic Form (`DynamicIncidentForm.tsx`):**
  - Field dasar yang selalu tampil: Tanggal Kejadian, Kejadian Dilaporkan Ke, Pilih PIC / K3 Rep (dari Master Area), dan Pilihan **Tipe Insiden** (radio/tab selector di halaman yang sama):
    1. `KORBAN` (Melibatkan Korban) -> Render `VictimSubForm` (Nama/NIK Korban, Bagian Cedera, Keterangan).
    2. `UNIT` (Unit Doang) -> Render `UnitSubForm` (Kode/Nama Unit/Alat, Tingkat Kerusakan, Kronologi).
    3. `KORBAN_DAN_UNIT` (Korban & Unit) -> Render kedua sub-form secara bersamaan.
  - Submit form melalui `incidentService.ts` dengan status awal `PENDING_APPROVAL`.
- **Detail & Form Approval (`IncidentDetailPage.tsx`, `ApprovalPanel.tsx`, `VictimDocsCard.tsx`):**
  - `K3_REP` dan `K3_SUPER` dapat memvalidasi tipe insiden, mengisi **Jenis Penyebab**, dan menyetujui laporan (`APPROVED`).
  - Jika tipe insiden melibatkan korban (`KORBAN` / `KORBAN_DAN_UNIT`), tampilkan `VictimDocsCard.tsx` yang mensimulasikan integrasi data HR (*read-only*): **KTP Korban** & **KTP Saksi** (Data Karyawan), **Slip Gaji** (Data Gaji), **Absensi 3 Hari Terakhir** (Fromsys & Genesys), serta input **Maps Kejadian** dan upload dummy **Surat Kepolisian**.
  - Jika status sudah `APPROVED`, tampilkan tombol **"Buat Tindak Lanjut (CAPA)"** yang membuka `CapaCreateModal.tsx`.

## D. CAPA Module (`src/features/capa` | Route: `/capa`, `/capa/kanban`, `/capa/my-tasks`)
- **Auto-Numbering Harian (`src/lib/number-generator.ts`):** Format `CAPA/YYYYMMDD/0001` (4 digit urutan, otomatis reset ke `0001` setiap pergantian tanggal transaksi).
- **Pembuatan CAPA (`CapaCreateModal.tsx`):** Input Deskripsi Tindak Lanjut, Due Date, dan Departemen Tujuan. Status awal: `OPEN`.
- **Dashboard CAPA (`/capa` — `CapaDashboardPage.tsx`):**
  - **Bagian Atas:** `CapaFilterBar.tsx` (Filter Rentang Tanggal, Departemen, Status) + `CapaChartSection.tsx` menggunakan Recharts (BarChart jumlah CAPA per Departemen & PieChart distribusi status CAPA) yang bereaksi *real-time* terhadap filter.
  - **Bagian Bawah:** `CapaLogTable.tsx` yang menampilkan seluruh riwayat aktivitas (`capa_logs`) secara kronologis (timestamp, kode CAPA, aktor, aksi, dan perubahan status).
- **Kanban Verifikasi & Delegasi (`/capa/kanban` — `CapaKanbanPage.tsx`):**
  - 5 Kolom Status: `OPEN` -> `DELEGATED` -> `IN_PROGRESS` -> `NEED_VERIFICATION` -> `CLOSED`.
  - `LEADER_DEPT` dapat mengklik kartu di kolom `OPEN` untuk **mendelegasikan penugasan** ke Aktor CAPA (status berubah menjadi `DELEGATED`).
  - `K3_REP` / `K3_SUPER` dapat mengklik kartu di kolom `NEED_VERIFICATION` untuk melihat **preview foto bukti**, lalu memilih **Verifikasi / Approve** (`CLOSED`) atau **Tolak / Revisi** (kembali ke `IN_PROGRESS` dengan catatan).
- **Halaman Aktor CAPA (`/capa/my-tasks` — `MyCapaTasksPage.tsx`):**
  - Menampilkan daftar tugas yang didelegasikan ke `AKTOR_CAPA`.
  - Tombol **"Mulai Kerjakan"** (`DELEGATED` -> `IN_PROGRESS`).
  - Tombol **"Lapor Foto Bukti"** yang membuka `PhotoEvidenceModal.tsx` (input file gambar dengan preview `URL.createObjectURL` + catatan pengerjaan) untuk mengubah status menjadi `NEED_VERIFICATION`.
- **Audit Log Otomatis:** Setiap perpindahan status CAPA di `capaService.ts` wajib otomatis menambahkan entri baru ke `capa_logs`.

# 3. Seed Data & Instruksi Eksekusi
1. Buat `src/mocks/seedData.ts` berisi data awal yang realistis (minimal 3 Area & K3 Rep, 3 Insiden dengan tipe berbeda, 4 CAPA di berbagai status Kanban, beserta riwayat `capa_logs`) dan muat otomatis ke `localStorage` jika masih kosong. Sediakan juga tombol **"Reset Demo Data"** kecil di pojok bawah sidebar.
2. Pastikan seluruh komponen UI (`src/components/ui`) murni tanpa logika bisnis, dan seluruh operasi data melewati `services/*.ts` sesuai aturan di `@architecture.md`.
3. **Urutan Pengerjaan (Kerjakan bertahap jika diminta per fase):**
   - **Fase 1:** Setup Vite + Tailwind + `components/ui` + `lib/` + `stores/` + `mocks/seedData.ts` + `AuthLayout`, `DashboardLayout`, `RoleSwitcher`, dan `master-area`.
   - **Fase 2:** Modul `incident` (Dynamic Form, List, Detail, Approval Panel, Victim Docs Card) + placeholder `inspection`.
   - **Fase 3:** Modul `capa` (Create Modal, Dashboard Recharts + Filter + Log Table, Kanban Delegasi/Verifikasi, dan halaman My Tasks + Upload Foto).