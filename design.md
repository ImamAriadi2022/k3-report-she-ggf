# UI/UX Design Specification: Modern Corporate Minimalist (Split-Screen Auth)

Dokumen ini merangkum panduan desain antarmuka (UI) dan pengalaman pengguna (UX) bergaya **Modern Corporate Minimalist** yang bersih, ramah, dan profesional. Gaya ini sangat cocok untuk portal internal perusahaan, aplikasi SaaS, HRIS, maupun *dashboard* manajemen.

---

## 1. Konsep & Karakter Visual
* **Gaya Desain:** Clean, Minimalist, Corporate-Friendly.
* **Nuansa (Vibe):** Profesional namun tetap *approachable* (ramah) berkat perpaduan warna korporat yang tegas dengan ilustrasi bergaya *flat vector* yang ceria.
* **Fokus UX:** Minim distraksi (*low cognitive load*). Pengguna langsung diarahkan pada aksi utama (Sign In) tanpa elemen yang berlebihan.

---

## 2. Palet Warna (Color Palette)

| Kategori | Nama Token | Kode Hex (Estimasi) | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Primary** | `brand-primary` | `#0D683F` | Tombol utama (CTA), judul *tagline*, teks sorotan (*highlight*), dan tautan (*link*). |
| **Primary Hover** | `brand-hover` | `#094E2F` | Status *hover* pada tombol utama dan tautan. |
| **Background** | `bg-canvas` | `#F5F7FA` | Latar belakang utama halaman (area kiri & sekeliling kartu). |
| **Surface** | `bg-card` | `#FFFFFF` | Latar belakang kartu formulir (*form container*). |
| **Text Primary** | `text-heading` | `#111827` | Judul utama formulir (contoh: "Sign In"). |
| **Text Secondary** | `text-muted` | `#8A94A6` | Subjudul, deskripsi, *placeholder* input, dan teks *footer*. |
| **Border** | `border-input` | `#E2E8F0` | Garis tepi *input field* dan pembatas ikon (*divider*). |
| **Accents** | `accent-palette` | `#F97316`, `#84CC16`, `#A855F7`, `#FACC15` | Warna cerah khusus untuk ilustrasi vektor agar tampilan tidak kaku. |

---

## 3. Tipografi (Typography)

Gunakan jenis huruf *Sans-Serif* geometris atau humanis yang modern dan mudah dibaca, seperti **Inter**, **Plus Jakarta Sans**, atau **Poppins**.

* **Tagline (Panel Kiri):** `28px – 32px` | Weight: `700 (Bold)` | Color: `brand-primary`
* **Form Heading (Panel Kanan):** `22px – 24px` | Weight: `700 (Bold)` | Color: `text-heading`
* **Subtitle & Body Copy:** `14px` | Weight: `400 (Regular)` | Line-height: `1.6` | Color: `text-muted`
* **Input Text & Placeholder:** `14px` | Weight: `400 (Regular)`
* **Button Label:** `14px – 15px` | Weight: `600 (SemiBold)` | Color: `#FFFFFF`
* **Link (Forgot Password):** `13px` | Weight: `500 (Medium)` | Color: `brand-primary`
* **Footer Text:** `12px` | Weight: `400 (Regular)` | Color: `text-muted`

---

## 4. Tata Letak & Struktur (Layout & Grid)

### Desktop (`>= 1024px`)
Menggunakan pola **Split-Screen Layout (50% / 50% atau 52% / 48%)** dengan tinggi penuh (`100vh`).

1. **Panel Kiri (Branding & Value Proposition):**
   * Latar belakang `bg-canvas` dengan dekorasi bentuk organik (*abstract blob*) yang sangat samar (`opacity: 0.03 - 0.05`).
   * Seluruh konten rata tengah (*center-aligned*) secara horizontal dan vertikal.
   * Urutan vertikal: Ilustrasi Vektor $\rightarrow$ *Tagline* $\rightarrow$ Deskripsi singkat (maksimal 2–3 baris, beberapa kata kunci diberi warna `brand-primary` dan *bold*).

2. **Panel Kanan (Form Card Container):**
   * Berupa kartu putih (`bg-card`) dengan sudut membulat besar (`border-radius: 20px` atau `24px`) dan *margin* di sekelilingnya (atau menempel di sisi kanan/bawah dengan *padding* luas di dalamnya, misal `48px`).
   * **Header Kartu:** Logo perusahaan di tengah, diikuti Judul dan Subjudul.
   * **Body Kartu:** Formulir dengan lebar maksimal sekitar `380px – 420px` agar proporsional.
   * **Footer Kartu:** Diposisikan di bagian paling bawah kartu (`margin-top: auto`), menggunakan *flexbox* (`justify-content: space-between`) untuk memisahkan hak cipta di kiri dan tautan kebijakan/perusahaan di kanan.

### Mobile & Tablet (`< 1024px`)
* Panel kiri disembunyikan (atau hanya menampilkan ilustrasi kecil di atas).
* Panel kanan mengambil lebar penuh (`100%`) dengan *padding* yang disesuaikan (`24px`) agar nyaman diakses di layar sentuh.

---

## 5. Spesifikasi Komponen UI

### A. Input Field
* **Bentuk:** `border-radius: 8px`, tinggi `46px – 48px`, *padding* horizontal `16px`.
* **Border:** `1px solid #E2E8F0`. Saat *focus*, ubah warna *border* menjadi `brand-primary` dengan *ring* tipis (`box-shadow: 0 0 0 3px rgba(13, 104, 63, 0.1)`).
* **Password Field:** Dilengkapi tombol *toggle* (ikon mata) di sisi kanan yang dipisahkan oleh garis vertikal tipis (`border-left: 1px solid #E2E8F0`) dengan latar belakang sedikit abu-abu (`#F8FAFC`).

### B. Primary Button (CTA)
* **Ukuran:** Lebar penuh (`width: 100%`), tinggi `46px – 48px`.
* **Gaya:** `background-color: #0D683F`, `border-radius: 8px`, tanpa *border*.
* **Interaksi:** Transisi halus (`0.2s ease`) saat *hover* berubah menjadi `#094E2F`.

### C. Language Switcher
* Diposisikan di tengah bawah tombol utama.
* Terdiri dari: Ikon bendera berbentuk lingkaran (`18px x 18px`) + Nama bahasa (`14px`, `text-muted`) + Ikon *chevron down*.

---

## 6. Prinsip UX yang Diterapkan
1. **Visual Hierarchy yang Jelas:** Mata pengguna langsung tertuju pada logo, judul "Sign In", kolom input, dan tombol hijau gelap yang paling kontras.
2. **Keamanan & Kenyamanan Input:** Tersedianya fitur *show/hide password* mengurangi kesalahan ketik saat login.
3. **Aksesibilitas Bahasa:** Penempatan pemilih bahasa (*language switcher*) langsung di halaman login memudahkan pengguna dari berbagai latar belakang sebelum masuk ke sistem.
4. **Keseimbangan Visual:** Ruang kosong (*whitespace*) yang lega membuat halaman terasa bersih, modern, dan tidak melelahkan mata.