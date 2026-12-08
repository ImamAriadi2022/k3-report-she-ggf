---
name: daily-report
description: >-
  Use this skill ONLY when the user explicitly mentions "daily-report" (or @daily-report)
  to generate or update their personal developer daily activity report at /dailiy-report.
  NEVER activate or run this skill unprompted during other coding tasks.
---

# Daily Report Workflow (`/dailiy-report`)

Skill ini mengatur pembuatan dan pembaruan laporan aktivitas harian pengembang pada halaman tersembunyi `/dailiy-report` (alias `/daily-report`).

## 1. Aturan Aktivasi Ketat
- **HANYA jalankan** prosedur ini jika pengguna secara eksplisit me-mention `daily-report` atau meminta pembaruan daily report.
- Jika pengguna tidak menyebutkannya, **jangan** menyentuh file `src/features/daily-report/` atau `STORAGE_KEYS.DAILY_REPORTS`.

## 2. Aturan Arsitektur & Akses UI
- Halaman Daily Report **tidak boleh memiliki tombol, tautan, atau menu** di `DashboardLayout.tsx` (sidebar), `PublicLayout.tsx` (navbar), maupun halaman lain.
- Akses hanya melalui link langsung `/dailiy-report` atau `/daily-report` tanpa redirect ke `/login`.
- Daftar laporan dapat dibaca tanpa login; operasi membuat, mengubah, dan menghapus laporan tetap memerlukan autentikasi.
- Tampilan tanpa login hanya-baca, tetapi fitur ekspor PDF tetap tersedia.
- Fitur **Auto Export PDF** di `src/features/daily-report/utils/exportDailyReportPdf.ts` harus selalu dipertahankan.

## 3. Langkah Pembaruan Data Laporan
1. **Kumpulkan Aktivitas Nyata:**
   Jalankan perintah berikut untuk melihat riwayat commit dan pekerjaan aktual pada tanggal laporan yang diminta (misalnya hari ini atau kemarin):
   ```powershell
   git log --since="YYYY-MM-DD 00:00:00" --until="YYYY-MM-DD 23:59:59" --stat --oneline
   ```
2. **Perbarui Seed / Daftar Laporan:**
   Aplikasi menyimpan laporan melalui REST API. Untuk memperbarui data contoh, edit `DailyReportSeeder` di `hse-backend/database/seeders/DailyReportSeeder.php`:
   - `authorName`: `Imam Ariadi`
   - `authorNik`: `DEV-HSE`
   - `department`: `Software Engineer`
   - `shift`: `Non-Shift (08:00 - 17:00)`
   - `reportCode`: `DR/YYYYMMDD/001` (sesuai tanggal laporan)
   - `summary`: Ringkasan padat 1–2 kalimat dalam Bahasa Indonesia profesional.
   - `tasks`: Daftar kronologis pekerjaan nyata (waktu, aktivitas konkret, lokasi, status `SELESAI` / `PROGRES` / `TERTUNDA`).
   - `issues`: Kendala nyata jika ada (atau `'-'`).
   - `nextDayPlan`: Rencana tindak lanjut hari berikutnya.
   Gunakan kode laporan unik per tanggal dan pertahankan laporan tanggal lain. Data runtime dikelola backend; jangan menambahkan seed frontend atau mengubah versi LocalStorage untuk memperbarui laporan.

## 4. Verifikasi
Jalankan pengecekan TypeScript sebelum selesai:
```powershell
npx.cmd tsc --noEmit
```
Pastikan exit code `0` dan tidak ada tautan navigasi yang ditambahkan ke UI utama.
