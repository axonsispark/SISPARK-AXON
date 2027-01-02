# SISPARK — Sistem Informasi Smart Parking by Axon 

## 1. Proses Bisnis

Proses bisnis SISPARK dimulai ketika pengendara ingin mencari tempat parkir. Sistem menampilkan informasi ketersediaan slot parkir melalui peta berbasis web. Sensor IoT mendeteksi status slot parkir dan mengirimkan data ke server agar informasi dapat diperbarui. Pengendara dapat memilih slot yang tersedia dan mencoba melakukan reservasi. 

## 2. Masalah

Pengendara sering mengalami kesulitan mengetahui ketersediaan tempat parkir secara langsung sehingga harus berkeliling mencari slot kosong. Hal ini membuang waktu dan bahan bakar serta berpotensi menyebabkan kemacetan. 

## 3. Pelaku (Aktor)

- **Pengendara:** Melihat ketersediaan slot parkir dan memilih atau melakukan reservasi slot.

## 4. Solusi Awal

SISPARK merupakan website informasi parkir yang dirancang untuk membantu pengendara mengetahui ketersediaan slot parkir dan melakukan reservasi secara lebih mudah. Website terintegrasi dengan sistem sensor IoT untuk memperoleh informasi status slot parkir sehingga pengendara dapat menentukan pilihan sebelum tiba di lokasi.

Fitur utama yang direncanakan meliputi:
1. Menampilkan peta ketersediaan slot parkir.
2. Menampilkan status slot parkir kosong dan terisi.
3. Memungkinkan pengendara memilih dan melakukan reservasi slot yang tersedia.
4. Menampilkan konfirmasi reservasi kepada pengendara.

Pengembangan difokuskan pada website untuk pengendara dan tidak mencakup dashboard khusus operator parkir. 

## 5. Cara Menjalankan dengan XAMPP

# 1. Letakkan project di htdocs
Ekstrak atau salin folder repository ke direktori htdocs XAMPP. Contoh:
C:\xampp\htdocs\SISPARK-AXON-main\
Pastikan file index.html, config.php, db.php, dan folder api berada langsung di dalam folder tersebut.

# 2. Jalankan Apache dan MySQL
- Buka XAMPP Control Panel.
- Klik Start pada Apache.
- Klik Start pada MySQL.
Penting — port database: config.php untuk mode non-Docker mengatur host database ke 127.0.0.1 dan port ke 3307. Karena MySQL XAMPP biasanya menggunakan port 3306, sesuaikan port MySQL XAMPP menjadi 3307 melalui konfigurasi my.ini, lalu restart MySQL. Alternatifnya, jika ingin tetap memakai port 3306, ubah nilai DB_PORT pada config.php untuk mode non-Docker dari 3307 menjadi 3306.

Pastikan port Apache yang digunakan tidak bentrok. Jika Apache berjalan pada port 80, alamat aplikasi adalah http://localhost/SISPARK-AXON-main/.

# 3. Buat file .env
Di folder utama project, salin .env.example menjadi .env:
cd C:\xampp\htdocs\SISPARK-AXON-main
Copy-Item .env.example .env
Buka .env dan isi konfigurasi database sesuai MySQL XAMPP. Contoh untuk database lokal:
DB_HOST=127.0.0.1
DB_PORT=3307
DB_NAME=sispark
DB_USER=root
DB_PASS=
DB_ROOT_PASS=
ADMIN_CODE=ganti_dengan_kode_admin
APP_ENV=development
Contoh di atas mengasumsikan akun root MySQL XAMPP tidak memiliki password. Jika akun database kamu memakai password atau user lain, sesuaikan DB_USER dan DB_PASS. DB_ROOT_PASS digunakan pada panduan Docker; untuk koneksi aplikasi XAMPP, yang dipakai adalah DB_USER dan DB_PASS.

# 4. Buat dan isi database
- Buka http://localhost/phpmyadmin.
- Pilih tab Import.
- Import file docs/erd/01_skema.sql terlebih dahulu untuk membuat database sispark beserta tabelnya.
- Setelah berhasil, import docs/erd/02_data.sql untuk memasukkan data awal area, slot, pengendara contoh, reservasi, dan pembayaran.
File 02_data.sql merupakan data contoh tugas. Nilai password pengendara di file tersebut berupa teks hash contoh, bukan password login yang dapat digunakan. Untuk akun yang bisa dipakai login, daftarkan akun melalui halaman registrasi aplikasi.

Jika ingin database benar-benar kosong sebelum mengimpor, hapus database sispark melalui phpMyAdmin terlebih dahulu, kemudian ulangi impor kedua file SQL. Tindakan ini menghapus data lama.

# 5. Periksa koneksi database
Pastikan nama database, user, password, dan port di .env sesuai dengan konfigurasi MySQL XAMPP. Aplikasi membaca konfigurasi tersebut melalui config.php dan koneksi PDO di db.php.

# 6. Buka website
Akses alamat berikut melalui browser:
http://localhost/SISPARK-AXON-main/index.html
Jika folder project kamu memiliki nama berbeda, ganti bagian SISPARK-AXON-main sesuai nama folder tersebut.
Konfigurasi database

Skema database berada di docs/erd/01_skema.sql. Tabel utama yang dibuat adalah:
Tabel	    Kegunaan
Pengendara	Data akun pengendara dan informasi kontak
Area_Parkir	Data lantai atau area parkir
Slot_Parkir	Kode dan status slot parkir
Reservasi	Data pemesanan slot oleh pengendara
Pembayaran	Informasi pembayaran reservasi
File query tambahan tersedia di docs/erd/03_query.sql.

Troubleshooting
- Website tidak terbuka: pastikan Apache berstatus berjalan dan URL memakai nama folder yang benar. Periksa juga port Apache pada XAMPP.
- Pesan .env tidak ditemukan: pastikan .env berada satu folder dengan config.php, bukan di dalam api atau SJK.
- Koneksi database gagal: pastikan MySQL XAMPP berjalan, database sispark sudah dibuat, dan DB_HOST, DB_PORT, DB_NAME, DB_USER, serta DB_PASS benar.
- could not find driver: aktifkan ekstensi pdo_mysql pada php.ini, lalu restart Apache.
- Fungsi mb_strlen tidak ditemukan: aktifkan ekstensi mbstring pada php.ini, lalu restart Apache.
- Port 3307 sedang digunakan: periksa aplikasi lain yang memakai port tersebut. Sesuaikan port MySQL XAMPP dan config.php agar sama.

## 6. Anggota Kelompok

| Nama | NIM | Peran |
|---|---|---|
| Raditya Harya Triatmaja | 25523170 | Project Manager |
| Ardika Windu Setyoko | 25523207 | Front End Developer |
| Erlano Putra Kusuma Handoyo | 25523202 | Back End Developer & Network/Server Engineer |
| Ahmad Fachry Saputro | 25523242 | System Analyst & QA Tester |

## 7. Tujuan Proyek

SISPARK bertujuan mempermudah pengendara menemukan slot parkir yang tersedia, mengurangi waktu pencarian parkir sehingga dapat mencegah / mengurangi kemacetan pada kota di jam sibuk.
