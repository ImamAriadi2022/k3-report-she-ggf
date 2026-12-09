# GGF HSE — REST API

Base URL (development): `http://localhost:8000/api`

Semua request dan response menggunakan **JSON dengan key camelCase** agar langsung cocok dengan tipe frontend React yang sudah ada.

---

## 1. Menjalankan

```bash
cd hse-backend
php artisan serve
```

Pastikan database PostgreSQL `ggf_hse` sudah dimigrasi dan di-seed:

```bash
php artisan migrate --seed
php artisan storage:link   # untuk file upload (foto bukti / surat polisi)
```

---

## 2. Autentikasi

API memakai **Bearer Token** (token disimpan dalam tabel `api_tokens`, berlaku 30 hari).

### Login

`POST /auth/login`

```json
{
  "email": "siti.rahmawati@ggf.co.id",
  "password": "password",
  "deviceName": "web"
}
```

Response:

```json
{
  "token": "xxxxxxxxxxxxxxxxxxxxxxxx",
  "tokenType": "Bearer",
  "expiresAt": "2027-01-07T00:00:00+00:00",
  "user": {
    "id": "usr-k3rep-01",
    "nik": "GGF-04512",
    "name": "Siti Rahmawati",
    "email": "siti.rahmawati@ggf.co.id",
    "department": "HSE Area Canning",
    "role": "K3_REP",
    "avatarInitials": "SR"
  }
}
```

Kirim token pada setiap request:

```
Authorization: Bearer <token>
```

### Akun demo (password semuanya `password`)

| Role | Email |
|---|---|
| EMPLOYEE | `budi.santoso@ggf.co.id` |
| K3_SUPER | `hendra.wijaya@ggf.co.id` |
| K3_REP | `siti.rahmawati@ggf.co.id` |
| LEADER_DEPT | `agus.prasetyo@ggf.co.id` |
| AKTOR_CAPA | `eko.kurniawan@ggf.co.id` |
| AKTOR_CAPA | `rizky.ramadhan@ggf.co.id` |
| AKTOR_CAPA | `dimas.saputra@ggf.co.id` |
| DEVELOPER | `imamariadi775@gmail.com` |

### Endpoint auth lain

| Method | Path | Keterangan |
|---|---|---|
| GET | `/auth/me` | User yang sedang login |
| POST | `/auth/logout` | Revoke token aktif |

### Endpoint publik (tanpa login)

Dipakai oleh halaman **Lapor Tamu** di frontend.

| Method | Path | Keterangan |
|---|---|---|
| GET | `/public/master-areas` | Daftar area aktif untuk form tamu |
| POST | `/public/incidents` | Buat laporan insiden sebagai tamu |

Payload `POST /public/incidents` sama dengan `POST /incidents`, dengan `reporterId` diisi `"guest"` dan `reporterName` berisi nama tamu + instansi.

---

## 3. Format Response

- **Sukses**: object/array JSON langsung (tanpa pembungkus `data`).
- **Error validasi / aturan bisnis**: HTTP `422`
  ```json
  {
    "message": "The given data was invalid.",
    "errors": {
      "incidentDate": ["The incident date field is required."]
    }
  }
  ```
- **Tidak terautentikasi**: HTTP `401`
- **Data tidak ditemukan**: HTTP `404`

---

## 4. Users

| Method | Path | Keterangan |
|---|---|---|
| GET | `/users?role=AKTOR_CAPA&search=` | Daftar user |
| GET | `/users/{user}` | Detail user (`user_code` seperti `usr-aktor-01` atau id numerik) |

---

## 5. Master Area & K3 Rep

| Method | Path | Keterangan |
|---|---|---|
| GET | `/master-areas?status=ACTIVE&k3RepNik=&search=` | Daftar area |
| POST | `/master-areas` | Buat area |
| GET | `/master-areas/{id}` | Detail area |
| PUT/PATCH | `/master-areas/{id}` | Update area |
| DELETE | `/master-areas/{id}` | Hapus area |
| GET | `/master-areas/grouped-by-k3-rep` | Area dikelompokkan per K3 Rep |
| POST | `/master-areas/k3-reps` | Simpan K3 Rep + beberapa area sekaligus |
| DELETE | `/master-areas/k3-reps/{nik}` | Hapus K3 Rep beserta areanya |

Contoh body area:

```json
{
  "areaCode": "AREA-CN3",
  "areaName": "Pabrik Canning 3",
  "location": "Gedung C - Lantai 1",
  "k3RepName": "Siti Rahmawati",
  "k3RepNik": "GGF-04512",
  "k3RepEmail": "siti.rahmawati@ggf.co.id",
  "status": "ACTIVE"
}
```

Contoh body simpan K3 Rep + area:

```json
{
  "previousNik": null,
  "k3RepName": "Siti Rahmawati",
  "k3RepNik": "GGF-04512",
  "k3RepEmail": "siti.rahmawati@ggf.co.id",
  "status": "ACTIVE",
  "areas": [
    {
      "id": null,
      "areaCode": "AREA-CN3",
      "areaName": "Pabrik Canning 3",
      "location": "Gedung C - Lantai 1"
    }
  ]
}
```

`areas[].id` diisi bila memperbarui area yang sudah ada; kosongkan/null untuk area baru.

---

## 6. Insiden

| Method | Path | Keterangan |
|---|---|---|
| GET | `/incidents?status=&areaId=&incidentType=&dateFrom=&dateTo=&search=` | Daftar insiden |
| POST | `/incidents` | Buat insiden (nomor otomatis `INS/YYYYMMDD/001`) |
| GET | `/incidents/{id}` | Detail insiden + dokumen korban |
| PUT/PATCH | `/incidents/{id}` | Update data insiden |
| DELETE | `/incidents/{id}` | Hapus insiden |
| POST | `/incidents/{id}/approve` | Approve insiden + root cause |
| POST | `/incidents/{id}/capa` | Buat CAPA dari insiden |
| PATCH | `/incidents/{id}/victim-documents` | Update maps / nama file surat polisi |
| POST | `/incidents/{id}/police-report` | Upload surat polisi (`multipart/form-data`, field `file`) |

> Role `EMPLOYEE`, `LEADER_DEPT`, dan `AKTOR_CAPA` hanya menerima daftar dan detail insiden miliknya sendiri. Role `K3_SUPER` melihat seluruh insiden, sedangkan `K3_REP` memfilter area kelolaan di frontend.

Contoh body create insiden:

```json
{
  "incidentDate": "2026-12-08",
  "reportedTo": "Supervisor Shift 1 & HSE",
  "areaId": "01a253c2-8ed1-7f33-b69b-671af1ff4eb6",
  "areaName": "Pabrik Canning 1",
  "picName": "Siti Rahmawati",
  "picNik": "GGF-04512",
  "incidentType": "KORBAN",
  "victimInfo": {
    "victimName": "Budi Santoso",
    "victimNik": "GGF-10421",
    "injuryPart": "Luka gores ringan",
    "victimNotes": "Terjepit guide rail conveyor"
  },
  "reporterId": "usr-employee-01",
  "reporterName": "Budi Santoso",
  "reporterNik": "GGF-10421"
}
```

`incidentType`: `KORBAN` | `UNIT` | `KORBAN_DAN_UNIT`.

- `KORBAN` / `KORBAN_DAN_UNIT` → wajib `victimInfo`
- `UNIT` / `KORBAN_DAN_UNIT` → wajib `unitInfo` (`unitCode`, `unitName`, `damageLevel`, `chronology`)

Contoh approve:

```json
{
  "causeType": "Unsafe Action (Tindakan Tidak Aman)",
  "causeNotes": "Pekerjaan tanpa LOTO",
  "approverName": "Siti Rahmawati"
}
```

Contoh buat CAPA dari insiden:

```json
{
  "description": "Pemasangan safety guarding conveyor",
  "dueDate": "2026-12-20",
  "department": "Produksi Canning",
  "priority": "HIGH"
}
```

---

## 7. CAPA

| Method | Path | Keterangan |
|---|---|---|
| GET | `/capas?status=&department=&priority=&assigneeId=&incidentId=&dateFrom=&dateTo=&search=` | Daftar CAPA |
| POST | `/capas` | Buat CAPA manual (nomor otomatis `CAPA/YYYYMMDD/0001`) |
| GET | `/capas/{id}` | Detail CAPA + audit log |
| PUT/PATCH | `/capas/{id}` | Update deskripsi/due date/department/priority |
| DELETE | `/capas/{id}` | Hapus CAPA |
| GET | `/capas/my-tasks?assigneeId=&status=` | Tugas milik user login (K3_SUPER melihat semua) |
| GET | `/capas/stats` | Statistik dashboard |
| GET | `/capas/{id}/logs` | Riwayat aktivitas |
| POST | `/capas/{id}/delegate` | Delegasikan ke eksekutor |
| POST | `/capas/{id}/start` | Mulai pengerjaan |
| POST | `/capas/{id}/submit` | Kirim bukti (JSON data URL atau multipart `photo`) |
| POST | `/capas/{id}/verify` | Setujui bukti → CLOSED |
| POST | `/capas/{id}/reject` | Minta revisi → IN_PROGRESS |

### Alur status

```
OPEN ──delegate──► DELEGATED ──start──► IN_PROGRESS ──submit──► NEED_VERIFICATION
                                                                   │
                                                         verify ───┴──► CLOSED
                                                         reject ───────► IN_PROGRESS
```

Transisi yang tidak sesuai akan ditolak dengan HTTP `422`.

`delegate` dapat dipanggil saat status `OPEN` maupun `DELEGATED` (untuk mengganti eksekutor).

### Contoh delegate

```json
{
  "assigneeId": "usr-aktor-01",
  "assigneeName": "Eko Kurniawan",
  "actorName": "Siti Rahmawati",
  "actorRole": "K3_REP",
  "notes": "Segera dikerjakan sebelum shift malam"
}
```

### Contoh submit bukti (JSON)

```json
{
  "evidencePhotoUrl": "data:image/png;base64,...",
  "evidenceFileName": "bukti.png",
  "evidenceNotes": "Safety cover sudah terpasang",
  "actorName": "Eko Kurniawan",
  "actorRole": "AKTOR_CAPA"
}
```

Alternatif upload file: `multipart/form-data` dengan field `photo`, plus `evidenceNotes`.

### Contoh verify / reject

```json
{ "notes": "Sesuai standar K3", "actorName": "Siti Rahmawati", "actorRole": "K3_REP" }
```

```json
{ "revisionNote": "Foto kurang jelas, ulangi", "actorName": "Siti Rahmawati", "actorRole": "K3_REP" }
```

### Response `/capas/stats`

```json
{
  "total": 5,
  "open": 4,
  "closed": 1,
  "overdue": 0,
  "byStatus": { "OPEN": 1, "DELEGATED": 1, "IN_PROGRESS": 1, "NEED_VERIFICATION": 1, "CLOSED": 1 },
  "byDepartment": { "Produksi Canning": 1, "Engineering & Maintenance": 2 },
  "byPriority": { "HIGH": 3, "MEDIUM": 1, "LOW": 1 }
}
```

---

## 8. Inspeksi

| Method | Path | Keterangan |
|---|---|---|
| GET | `/inspections?category=&areaId=&status=&dateFrom=&dateTo=&search=` | Daftar inspeksi |
| POST | `/inspections` | Buat inspeksi (nomor otomatis `INSP/YYYYMMDD/001`) |
| GET | `/inspections/{id}` | Detail + checklist |
| PUT/PATCH | `/inspections/{id}` | Update inspeksi / checklist |
| DELETE | `/inspections/{id}` | Hapus inspeksi |
| POST | `/inspections/{id}/capa` | Buat CAPA dari temuan inspeksi |

Contoh body:

```json
{
  "inspectionDate": "2026-12-08",
  "category": "SAFETY_PATROL",
  "areaId": "01a253c2-8ed1-7f33-b69b-671af1ff4eb6",
  "areaName": "Pabrik Canning 1",
  "inspectorName": "Siti Rahmawati",
  "inspectorNik": "GGF-04512",
  "items": [
    { "question": "APD lengkap", "answer": "AMAN", "notes": null },
    { "question": "Safety guarding terpasang", "answer": "TIDAK_AMAN", "notes": "Baut longgar" }
  ],
  "summaryNotes": "1 temuan guarding"
}
```

`category`: `SAFETY_PATROL` | `APAR_HYDRANT` | `AUDIT_5R`
`answer`: `AMAN` | `TIDAK_AMAN` | `NA`

Status otomatis: `PERLU_TINDAK_LANJUT` bila ada `TIDAK_AMAN`, selain itu `SELESAI`.

> CAPA dari inspeksi disimpan dengan `incidentId = null` dan `incidentCode = kode inspeksi` (karena inspeksi bukan insiden).

---

## 9. Daily Report

| Method | Path | Keterangan |
|---|---|---|
| GET | `/daily-reports?authorNik=&department=&dateFrom=&dateTo=&search=` | Daftar laporan |
| POST | `/daily-reports` | Buat laporan (nomor otomatis `DR/YYYYMMDD/001`) |
| GET | `/daily-reports/{id}` | Detail + daftar aktivitas |
| PUT/PATCH | `/daily-reports/{id}` | Update laporan / aktivitas |
| DELETE | `/daily-reports/{id}` | Hapus laporan |

Contoh body:

```json
{
  "reportDate": "2026-12-08",
  "authorName": "Siti Rahmawati",
  "authorNik": "GGF-04512",
  "department": "HSE Area Canning",
  "shift": "Shift 1",
  "summary": "Patroli HSE area canning",
  "tasks": [
    {
      "timeSlot": "08:00 - 09:00",
      "activity": "Inspeksi APAR Line 1",
      "location": "Pabrik Canning 1",
      "status": "SELESAI"
    }
  ],
  "issues": "Tidak ada",
  "nextDayPlan": "Lanjut inspeksi Line 2"
}
```

`tasks[].status`: `SELESAI` | `PROGRES` | `TERTUNDA`

---

## 10. Contoh alur lengkap (curl)

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"siti.rahmawati@ggf.co.id","password":"password"}' \
  | jq -r .token)

# 2. Ambil area
curl -s http://localhost:8000/api/master-areas \
  -H "Authorization: Bearer $TOKEN"

# 3. Buat insiden
curl -s -X POST http://localhost:8000/api/incidents \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "incidentDate":"2026-12-08",
    "reportedTo":"Supervisor",
    "areaId":"<area-uuid>",
    "areaName":"Pabrik Canning 1",
    "picName":"Siti Rahmawati",
    "picNik":"GGF-04512",
    "incidentType":"KORBAN",
    "victimInfo":{"victimName":"Budi","victimNik":"GGF-10421","injuryPart":"Luka ringan","victimNotes":"-"},
    "reporterId":"usr-employee-01",
    "reporterName":"Budi Santoso",
    "reporterNik":"GGF-10421"
  }'

# 4. Approve
curl -s -X POST http://localhost:8000/api/incidents/<incident-id>/approve \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"causeType":"Unsafe Action","causeNotes":"Tanpa LOTO","approverName":"Siti Rahmawati"}'

# 5. Buat CAPA dari insiden
curl -s -X POST http://localhost:8000/api/incidents/<incident-id>/capa \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"description":"Perbaikan guarding","dueDate":"2026-12-20","department":"Produksi Canning","priority":"HIGH"}'
```

---

## 11. Catatan teknis

- ID user memakai `user_code` (`usr-...`) agar konsisten dengan frontend.
- ID record lain memakai **UUID**.
- Semua payload request memakai **camelCase**; mapping ke kolom snake_case dilakukan di controller.
- File upload disimpan di `storage/app/public` dan diakses lewat `/storage/...` (butuh `php artisan storage:link`).
- CORS terbuka (`*`) untuk kebutuhan development; batasi origin saat produksi.
- Route API didaftarkan di `routes/api.php` dan middleware token di `app/Http/Middleware/AuthenticateApiToken.php`.
