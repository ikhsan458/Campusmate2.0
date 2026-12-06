# CAMPUSMATE
### Platform Asisten Akademik Mahasiswa Berbasis Web
> *"Teman terbaik untuk perjalanan akademikmu. Satu platform untuk mengelola jadwal kuliah, tugas, tenggat waktu, dan aktivitas akademik."*

---

## 📌 Ringkasan Proyek
**CampusMate** adalah aplikasi web responsif yang dirancang untuk membantu mahasiswa mengelola seluruh aktivitas akademiknya secara terpusat. Platform ini menyelesaikan permasalahan jadwal kuliah dan tenggat waktu tugas yang seringkali tercecer di berbagai media (grup chat, spreadsheet, kalender pribadi, atau LMS).

Aplikasi ini dibangun sesuai dokumen proposal proyek:
- **Versi**: 1.0 (MVP)
- **Target Pengguna**: Mahasiswa Baru, Mahasiswa Aktif, & Mahasiswa Berorganisasi/Bekerja
- **Basis Desain**: Responsif untuk ponsel (acuan iPhone/Android viewport 402px) hingga desktop/laptop.

---

## 🚀 Fitur Utama (MVP)
1. **Autentikasi & Manajemen Sesi (Bab III 3.1 & Bab VII)**
   - Registrasi akun mahasiswa baru dengan validasi email unik dan data akademik (NIM, Program Studi, Semester).
   - Login dengan proteksi `password_hash()` BCRYPT dan `password_verify()`.
   - Regenerasi ID sesi (`session_regenerate_id`) untuk mencegah session fixation.
   - Tombol 1-klik untuk mengisi akun demo saat pengujian / penilaian tugas.

2. **Dashboard Terpusat (Bab III 3.1 & Bab IV 4.2)**
   - Sapaan cerdas sesuai waktu (*Selamat Pagi / Siang / Sore / Malam*).
   - Widget tanggal hari ini dalam format bahasa Indonesia resmi.
   - Kartu Metrik Ringkas: *Jadwal Hari Ini*, *Tugas Menunggu*, *Tugas Selesai*, dan *Tenggat Mendesak*.
   - **In-App Reminders**: Banner peringatan otomatis untuk jadwal kuliah hari ini dan tugas yang mendekati deadline (< 48 jam) atau terlambat.
   - Tampilan dua kolom responsif: Jadwal perkuliahan hari ini di sebelah kiri dan daftar tugas terdekat di sebelah kanan.

3. **Manajemen Jadwal Perkuliahan (CRUD)**
   - Tambah, lihat, ubah, dan hapus jadwal kuliah.
   - Filter cepat berdasarkan hari (*Senin, Selasa, Rabu, Kamis, Jumat, Sabtu, Minggu*).
   - Validasi ketat: Waktu selesai wajib lebih besar daripada waktu mulai (`end_time > start_time`).
   - Halaman **Detail Jadwal**: Informasi lengkap dosen pengampu, ruang kelas, jam, silabus/catatan, serta daftar tugas yang berelasi dengan mata kuliah tersebut.

4. **Manajemen Tugas & Pelacak Deadline (CRUD)**
   - Tambah, lihat, ubah, dan hapus tugas akademik.
   - Tingkat Prioritas: **Tinggi** (Merah), **Sedang** (Kuning/Oranye), dan **Rendah** (Hijau).
   - Status Pengerjaan: **Belum dikerjakan**, **Sedang dikerjakan**, dan **Selesai**.
   - Fitur *Quick Status Toggle* 1-klik untuk menandai tugas selesai langsung dari dashboard atau list.
   - Filter status, filter prioritas, dan pengurutan berdasarkan tenggat waktu terdekat.

5. **Profil Akademik Mahasiswa**
   - Rangkuman identitas (Nama, NIM, Program Studi, Semester).
   - Statistik produktivitas akademik mahasiswa.
   - Form pembaruan data diri dan fitur ganti kata sandi dengan verifikasi sandi lama.

6. **Fitur Ekspor & Cetak Laporan (Bab III 3.2)**
   - Fitur cetak / simpan ke PDF dengan stylesheet print bersih khusus tanpa elemen navigasi browser.

---

## 🎨 Identitas Visual (Bab IV 4.1)
- **Primary Blue**: `#2563EB` (Tombol utama, tautan, status aktif)
- **Dark Blue**: `#1E40AF` (Header, identitas brand)
- **Green**: `#10B981` (Status selesai / sukses)
- **Orange**: `#F59E0B` (Perhatian / prioritas sedang)
- **Purple**: `#8B5CF6` (Aksen kategori / praktikum)
- **Background**: `#F1F5F9` & `#FFFFFF`
- **Teks**: `#111827` (Utama) & `#64748B` (Sekunder)
- **Tipografi**: Poppins (Google Fonts)

---

## 🛠️ Arsitektur & Teknologi (Bab V)
| Lapisan | Teknologi | Peran |
|---|---|---|
| **Frontend** | HTML5, CSS3, JavaScript, Bootstrap 5.3, Bootstrap Icons | Antarmuka responsif, bottom navigation mobile, validasi awal |
| **Backend** | PHP 8 | Autentikasi, validasi server-side, kontrol akses, sanitasi data |
| **Database** | MySQL / MariaDB (Didukung SQLite Fallback) | Penyimpanan relasional tabel users, schedules, dan tasks |
| **Keamanan** | PDO Prepared Statements, BCRYPT, CSRF Token, XSS Escape | Perlindungan dari SQL Injection, Session Hijacking, dan XSS |

---

## 📂 Struktur Direktori (Sesuai Lampiran Proposal)
```text
campusmate/
├── app/
│   ├── config/
│   │   └── database.php        # Koneksi database PDO (MySQL + SQLite Auto-Fallback)
│   ├── controllers/
│   │   ├── AuthController.php      # Logika login, registrasi, logout
│   │   ├── DashboardController.php # Ringkasan metrik & pengingat
│   │   ├── ScheduleController.php  # CRUD & filter jadwal kuliah
│   │   ├── TaskController.php      # CRUD & status tugas akademik
│   │   └── ProfileController.php   # Pembaruan profil & kata sandi
│   ├── models/
│   │   ├── User.php                # Model data pengguna
│   │   ├── Schedule.php            # Model data jadwal perkuliahan
│   │   └── Task.php                # Model data tugas akademik
│   └── helpers/
│       ├── Auth.php                # Session guard & autentikasi
│       ├── Session.php             # Flash messages & CSRF token
│       └── Validator.php           # Sanitasi XSS & validasi waktu/email
├── public/
│   ├── assets/
│   │   ├── css/
│   │   │   └── style.css           # Styling warna & layout responsif
│   │   └── js/
│   │       └── app.js              # Interaktivitas UI & validasi form
│   ├── index.php                   # Front controller & routing utama
│   └── .htaccess                   # Konfigurasi Apache mod_rewrite
├── views/
│   ├── layouts/
│   │   ├── header.php              # Header & pemanggilan aset CSS
│   │   ├── navbar.php              # Top navbar desktop & tablet
│   │   ├── bottom_nav.php          # Bottom navigation bar khusus mobile
│   │   └── footer.php              # Footer global & aset JS
│   ├── auth/
│   │   ├── login.php               # Halaman login
│   │   └── register.php            # Halaman registrasi
│   ├── dashboard/
│   │   └── index.php               # Halaman utama dashboard
│   ├── schedules/
│   │   ├── index.php               # Daftar & filter jadwal kuliah
│   │   ├── create.php              # Form tambah jadwal
│   │   ├── edit.php                # Form ubah jadwal
│   │   └── detail.php              # Detail mata kuliah & tugas terkait
│   ├── tasks/
│   │   ├── index.php               # Daftar & filter status tugas
│   │   ├── create.php              # Form tambah tugas
│   │   └── edit.php                # Form ubah tugas
│   ├── profile/
│   │   └── index.php               # Profil mahasiswa & ganti sandi
│   └── landing.php                 # Landing page publik CampusMate
├── database/
│   ├── schema.sql                  # DDL skema MySQL + Seed data awal
│   └── schema_sqlite.sql           # DDL skema SQLite
└── README.md                       # Dokumentasi lengkap proyek
```

---

## 💻 Panduan Instalasi & Cara Menjalankan

### Opsi A: Menggunakan XAMPP (Apache & MySQL)
1. Salin folder proyek `campusmate` ke dalam direktori `C:\xampp\htdocs\`.
2. Buka aplikasi **XAMPP Control Panel** dan nyalakan modul **Apache** serta **MySQL**.
3. Buka browser dan akses **phpMyAdmin** di `http://localhost/phpmyadmin/`.
4. Buat database baru bernama `campusmate`.
5. Klik tab **Import** pada database `campusmate`, lalu pilih file `database/schema.sql` dan klik **Go**.
6. Buka aplikasi di browser melalui URL:
   ```text
   http://localhost/campusmate/public/
   ```

### Opsi B: Menggunakan PHP Built-in Server (Sangat Cepat & Praktis)
Jika Anda memiliki PHP terpasang di komputer:
1. Buka terminal / command prompt pada folder proyek `campusmate`.
2. Jalankan perintah server:
   ```bash
   php -S localhost:8000 -t public
   ```
3. Buka browser di alamat:
   ```text
   http://localhost:8000
   ```
*(Catatan: Aplikasi telah dilengkapi deteksi otomatis SQLite jika MySQL lokal belum diaktifkan, sehingga aplikasi dapat langsung digunakan tanpa konfigurasi rumit).*

### Opsi C: Hosting Gratis di GitHub Pages (Versi Web Statis)
Karena **GitHub Pages** hanya menjalankan berkas statis (HTML, CSS, JavaScript) tanpa server PHP/MySQL, proyek ini telah dilengkapi antarmuka statis lengkap ([index.html](index.html) & [public/assets/js/pages-app.js](public/assets/js/pages-app.js)) berbasis `localStorage` sehingga langsung berjalan saat di-hosting di GitHub Pages!

1. **Upload Proyek ke Repository GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit CampusMate"
   git branch -M main
   git remote add origin https://github.com/USERNAME/NAMA-REPO.git
   git push -u origin main
   ```
2. **Aktifkan GitHub Pages:**
   - Buka repository Anda di GitHub &rarr; masuk ke tab **Settings** &rarr; pilih menu **Pages** di sebelah kiri.
   - Pada bagian **Build and deployment** &rarr; **Source**, pilih **Deploy from a branch**.
   - Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
   - Tunggu 1–2 menit hingga muncul tautan publik seperti `https://username.github.io/nama-repo/`.

*(Catatan: Untuk menjalankan versi penuh **PHP 8 + MySQL** secara online, Anda dapat mengimpor repository GitHub ini ke layanan hosting PHP seperti **InfinityFree**, **Railway**, **Render**, atau cPanel, lalu mengatur variabel lingkungan sesuai berkas `.env.example`.)*

---

## 🔑 Kredensial Akun Pengujian (Demo)
Untuk mempermudah demonstrasi dan penilaian:
- **Email**: `mahasiswa@campusmate.id`
- **Kata Sandi**: `password123`
*(Anda juga dapat menekan tombol **"Isi Akun Demo Mahasiswa"** pada halaman login untuk pengisian instan).*

---

## 🧪 Skenario Pengujian Sistem (Bab VIII 8.2)
- [x] Registrasi berhasil untuk data valid dan menolak email duplikat.
- [x] Login menerima kredensial benar dan menolak kredensial salah.
- [x] Data terisolasi antar akun (Akun A tidak dapat mengakses jadwal/tugas Akun B).
- [x] Operasi CRUD Jadwal berhasil dengan validasi waktu selesai > waktu mulai.
- [x] Operasi CRUD Tugas berhasil dengan pelacak status dan filter prioritas.
- [x] Dashboard menampilkan ringkasan perkuliahan dan tugas secara real-time.
- [x] Tampilan responsif di layar mobile (bottom navigation) dan desktop (sidebar/navbar).
