# Frontend Architecture Specification: HSE System (GGF Genesys)

Dokumen ini mendefinisikan struktur teknis dan aturan arsitektur frontend menggunakan **Feature-Based Architecture** pada ekosistem **React (Vite) + TypeScript + Tailwind CSS**.

Arsitektur ini dirancang khusus agar tim Developer HSE dapat:
1. Mengejar target pengembangan **3 modul per bulan** secara paralel tanpa konflik kode antar-modul.
2. Melakukan **preview alur logika (business logic)** secara penuh di sisi frontend menggunakan *mock state* (`localStorage`).
3. Melakukan transisi mulus (*seamless migration*) dari *mock data* ke REST API backend (AWS) di tahap produksi tanpa mengubah kode UI.

---

## 1. Struktur Direktori (Feature-Based)

Setiap domain bisnis (seperti `incident`, `capa`, `master-area`, dan `inspection`) diisolasi ke dalam foldernya masing-masing di bawah `src/features/`.

```text
src/
├── app/                          # Konfigurasi inti aplikasi & routing
│   ├── App.tsx                   # Root component & providers
│   ├── router.tsx                # Definisi seluruh route & RoleGuard
│   └── layouts/
│       ├── AuthLayout.tsx        # Layout split-screen ala Genesys (Login)
│       └── DashboardLayout.tsx   # Sidebar dinamis, Header, & Floating Role Switcher
│
├── components/                   # Komponen UI global (Reusable, tanpa logika bisnis)
│   └── ui/                       # Implementasi komponen dari design.md
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Select.tsx
│       ├── Card.tsx
│       ├── Badge.tsx
│       ├── Modal.tsx
│       └── Table.tsx
│
├── features/                     # Modul bisnis terisolasi (Core Domain)
│   ├── auth/                     # Autentikasi & Simulasi Role Switcher
│   │   ├── components/           # LoginForm.tsx, RoleSwitcher.tsx
│   │   ├── hooks/                # useAuth.ts
│   │   └── types.ts              # User, RoleType
│   │
│   ├── master-area/              # Master Data Area Pabrik & K3 Rep (Khusus K3 Super)
│   │   ├── components/           # AreaTable.tsx, AreaFormModal.tsx
│   │   ├── pages/                # MasterAreaPage.tsx
│   │   ├── services/             # masterAreaService.ts
│   │   └── types.ts              # MasterArea, K3RepMapping
│   │
│   ├── inspection/               # Modul 1: Inspection Report (Slot Prioritas)
│   │   ├── components/           # Placeholder & komponen inspeksi mendatang
│   │   ├── pages/                # InspectionListPage.tsx
│   │   └── types.ts
│   │
│   ├── incident/                 # Modul 2: Incident Management
│   │   ├── components/
│   │   │   ├── DynamicIncidentForm.tsx   # Form 1 halaman (Korban / Unit / Keduanya)
│   │   │   ├── IncidentListTable.tsx
│   │   │   ├── ApprovalPanel.tsx         # Panel validasi & jenis penyebab (K3 Rep)
│   │   │   └── VictimDocsCard.tsx        # Simulasi tarik data HR (KTP, Slip Gaji, Absensi)
│   │   ├── hooks/                # useIncidents.ts
│   │   ├── pages/                # IncidentListPage.tsx, IncidentCreatePage.tsx, IncidentDetailPage.tsx
│   │   ├── services/             # incidentService.ts
│   │   └── types.ts              # Incident, IncidentType, VictimDocuments
│   │
│   └── capa/                     # Modul 3: CAPA Module
│       ├── components/
│       │   ├── CapaCreateModal.tsx       # Pembuatan CAPA dari detail insiden
│       │   ├── CapaChartSection.tsx      # Recharts (BarChart & PieChart)
│       │   ├── CapaFilterBar.tsx         # Filter Tanggal, Departemen, Status
│       │   ├── CapaLogTable.tsx          # Tabel riwayat aktivitas (bawah dashboard)
│       │   ├── KanbanBoard.tsx           # Board status OPEN -> CLOSED
│       │   ├── KanbanCard.tsx            # Kartu tugas + aksi Delegasi / Verifikasi
│       │   └── PhotoEvidenceModal.tsx    # Upload & preview foto bukti (Aktor CAPA)
│       ├── hooks/                # useCapa.ts, useCapaKanban.ts
│       ├── pages/                # CapaDashboardPage.tsx, CapaKanbanPage.tsx, MyCapaTasksPage.tsx
│       ├── services/             # capaService.ts
│       └── types.ts              # CapaItem, CapaStatus, CapaLog
│
├── lib/                          # Utilitas teknis & helper lintas fitur
│   ├── number-generator.ts       # Generator kode harian (INS/YYYYMMDD/001 & CAPA/YYYYMMDD/0001)
│   ├── rbac.ts                   # Matriks izin akses per role
│   ├── storage.ts                # Wrapper localStorage untuk persistensi mock data
│   └── cn.ts                     # Helper penggabungan class Tailwind (clsx + tailwind-merge)
│
├── mocks/                        # Seed data awal untuk preview interaktif
│   └── seedData.ts               # Data awal Area, K3 Rep, Insiden, CAPA, & Logs
│
└── stores/                       # Global State (Zustand / React Context)
    └── useAppStore.ts            # State session aktif, activeRole, & sinkronisasi data
```

---

## 2. Aturan Dependensi (Dependency Rules)

Untuk mencegah *spaghetti code* saat modul bertambah, seluruh *import* harus mengikuti aliran satu arah (*Unidirectional Flow*):

```text
src/app  ──►  src/features  ──►  src/components/ui, src/lib, src/stores
```

* **Isolasi Fitur:** Fitur di dalam `src/features/incident` **tidak boleh** mengimpor komponen internal langsung dari `src/features/capa`, kecuali melalui file `index.ts` (*public API* fitur tersebut) atau melalui *shared store*.
* **Komponen UI Murni:** File di dalam `src/components/ui` tidak boleh mengetahui logika bisnis HSE (misalnya tidak boleh memanggil `useIncidents` atau `useCapa`).
* **Pemisahan Service Layer:** Komponen UI tidak boleh langsung membaca/menulis ke `localStorage`. Seluruh operasi CRUD wajib melewati `services/*.ts` agar saat backend AWS siap, kita cukup mengganti isi folder `services/` dengan panggilan `fetch`/`axios`.

---

## 3. Arsitektur RBAC & Simulasi Aktor

Akses halaman dan elemen UI dikendalikan secara terpusat melalui `src/lib/rbac.ts` dan komponen pembungkus `RoleGuard`.

### Daftar Role
```ts
export type RoleType =
  | 'PELAPOR'
  | 'K3_SUPER'
  | 'K3_REP'
  | 'LEADER_DEPT'
  | 'AKTOR_CAPA';
```

### Mekanisme Proteksi
1. **Route Level (`RoleGuard`):** Membungkus *route* di `router.tsx`. Jika `activeRole` tidak memiliki izin (misal `PELAPOR` mencoba mengakses `/master/area-k3`), pengguna diarahkan ke `/dashboard` atau halaman *Unauthorized*.
2. **Component Level (`hasPermission`):** Menyembunyikan atau menonaktifkan tombol spesifik (contoh: tombol *Approve* hanya muncul untuk `K3_REP` & `K3_SUPER`; tombol *Delegasi* hanya untuk `LEADER_DEPT`; tombol *Lapor Foto* hanya untuk `AKTOR_CAPA`).
3. **Preview Role Switcher:** Komponen di `DashboardLayout` yang mengubah `activeRole` di `useAppStore` secara instan tanpa perlu *logout/login* ulang saat demo ke PO.

---

## 4. Desain Logika Inti (Core Business Logic)

### A. Auto-Numbering Harian (`src/lib/number-generator.ts`)
Penomoran otomatis menggunakan tanggal transaksi (`YYYYMMDD`) dan di-reset ke `1` setiap hari baru:
* **Insiden:** `INS/YYYYMMDD/XXX` (padStart 3 digit, contoh: `INS/20261207/001`).
* **CAPA:** `CAPA/YYYYMMDD/XXXX` (padStart 4 digit, contoh: `CAPA/20261207/0001`).
* **Logika Frontend Preview:** Memfilter daftar data existing berdasarkan prefix `YYYYMMDD` hari ini, mencari nomor urut tertinggi, lalu menambahkan `+1`. *(Catatan: Pada tahap produksi, fungsi ini dipindahkan ke backend dengan database transaction).*

### B. Dynamic Single-Page Form (`DynamicIncidentForm.tsx`)
Menggunakan *conditional rendering* pada satu state form:
* Field dasar (`incidentDate`, `reportedTo`, `picId`, `incidentType`) selalu dirender.
* Jika `incidentType === 'KORBAN'` atau `'KORBAN_DAN_UNIT'`, render blok `VictimSubForm`.
* Jika `incidentType === 'UNIT'` atau `'KORBAN_DAN_UNIT'`, render blok `UnitSubForm`.

### C. State Machine Kanban & Audit Log (`capaService.ts`)
Setiap transisi status CAPA wajib memicu pencatatan otomatis ke array `capa_logs`:

```text
OPEN ──(Leader: Delegasi)──► DELEGATED ──(Aktor: Kerjakan)──► IN_PROGRESS
                                                                   │
                                                         (Aktor: Lapor Foto)
                                                                   ▼
CLOSED ◄──(K3 Rep: Verifikasi OK)──────────────────────── NEED_VERIFICATION
  ▲                                                                │
  └───────────────────(K3 Rep: Tolak/Revisi)───► kembali ke IN_PROGRESS
```

---

## 5. Konvensi Penamaan & Standar Kode

* **Komponen React & Pages:** `PascalCase.tsx` (contoh: `DynamicIncidentForm.tsx`, `CapaKanbanPage.tsx`).
* **Hooks:** `camelCase.ts` dengan awalan `use` (contoh: `useIncidents.ts`, `useCapaKanban.ts`).
* **Services & Utilities:** `camelCase.ts` atau `kebab-case.ts` (contoh: `capaService.ts`, `number-generator.ts`).
* **Types & Interfaces:** Didefinisikan di `types.ts` dalam masing-masing fitur agar mudah dilacak dan di-export.
* **Styling:** Gunakan utility class Tailwind CSS yang konsisten dengan token warna di `design.md` (`#0D683F` untuk primary, `#F5F7FA` untuk canvas, `#FFFFFF` untuk card).