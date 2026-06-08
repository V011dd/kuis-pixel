# 🎮 Pixel Retro Quiz Arena

*Gamified Quiz Management System*

## 📝 Deskripsi
Pixel Retro Quiz Arena adalah sistem manajemen kuis berbasis web yang dirancang untuk menciptakan pengalaman evaluasi yang menyenangkan melalui pendekatan gamifikasi. Proyek ini bertujuan untuk mengatasi kejenuhan dalam proses pengujian rutin dengan menghadirkan antarmuka bertema **8-bit Pixel Retro** yang dinamis dan interaktif. Aplikasi ini dibangun dengan arsitektur modern yang memisahkan antara Backend (API) dan Frontend (UI) untuk memastikan performa yang cepat, ringan, dan responsif.

## 🚀 Fitur Utama
* **Gamifikasi Kuis:** Mendukung berbagai format soal interaktif (Pilihan Ganda, Drag & Drop, Tebak Gambar, dan Sorting).
* **Antarmuka Pixel Art:** Desain antarmuka unik bertema 8-bit dengan 25 variasi tema warna yang berganti secara acak setiap kali berpindah halaman.
* **Sistem Penjadwalan:** Fitur penjadwalan kuis otomatis yang dapat diatur oleh Admin.
* **Dashboard Interaktif:** Monitoring performa user, klasemen (*leaderboard*), dan riwayat partisipasi kuis.
* **Sistem Sudden Death:** Tantangan kuis dengan batasan waktu per soal untuk meningkatkan tensi permainan.

## 🛠️ Teknologi yang Digunakan
* **Backend:** PHP, Laravel Framework
* **Frontend:** React, Vite, Tailwind CSS (v4), Framer Motion
* **Database:** MySQL
* **Tools:** Visual Studio Code, Git, Composer, NPM, Laragon

## 📦 Instalasi & Penggunaan

### Prasyarat
- PHP 8.3.31
- Composer version 2.10.1
- Node.js v24.16.0
- MySQL Ver 8.0.30

### Langkah-langkah
1. **Clone Repositori:**
   
- git clone (https://github.com/V011dd/kuis-pixel.git)
- cd nama-repo (kuis-pixel)

2. **Setup Backend (Laravel):**

- cd backend
- cp .env.example .env

## Konfigurasi database di file .env (DB_DATABASE, DB_USERNAME, DB_PASSWORD)
- composer install
- php artisan key:generate
- php artisan migrate
- php artisan serve

3. **Setup Frontend (React):**

- cd frontend
- npm install
- npm run dev

*Aplikasi akan berjalan di http://localhost:5173 (Frontend) dan API di http://127.0.0.1:8000 (Backend).*

## 📂 Struktur Proyek

/
- ├── backend/      # Source code Laravel (API, Database, Logic)
- ├── frontend/     # Source code React (UI Components, Tailwind Themes)
- └── README.md     # Dokumentasi proyek

## 🤝 Kontribusi

Proyek ini dikembangkan sebagai media evaluasi interaktif. Kontribusi pengembang dipersilakan melalui *pull request* untuk pengembangan fitur-fitur baru. Jika menemukan *bug*, silakan laporkan melalui *issue tracker* di GitHub ini.

## 🚶 Alur Penggunaan (User Flow)
## A. Alur User (Peserta Kuis)
Akses: Peserta login ke aplikasi untuk masuk ke dalam sesi kuis aktif.

Eksekusi Kuis: Peserta menyelesaikan kuis dengan batasan waktu 25 detik per soal.

Mekanisme Nyawa: Sistem memonitor integritas nyawa (3 kali salah = gagal/Sudden Death).

Finalisasi: Setelah seluruh soal terjawab, sistem mengirimkan durasi waktu dan hasil akhir ke API.

Output: Peserta mendapatkan status keberhasilan atau kegagalan (Sudden Death).

## B. Alur Admin (Pengelola Sistem)
Manajemen Soal: Admin menggunakan dashboard untuk membuat, mengedit, atau menghapus soal (Fabrikasi Soal).

Penjadwalan: Admin mengatur tanggal rilis kuis menggunakan modul kalender kustom.

Monitoring: Admin memantau jumlah total kuis, jumlah user, dan log sesi harian.

Arsip: Admin dapat melihat rekapitulasi klasemen bulanan yang diarsipkan oleh sistem.

## 📧 Kontak

Jika Anda memiliki pertanyaan mengenai sistem ini, silakan hubungi:

* **Email:**  void5470@gmail.com
* **GitHub:** https://github.com/V011dd

