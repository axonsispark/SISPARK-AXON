# SISPARK AXON - SJK

## 1. Persiapan
- Instal dan jalankan Docker Desktop.
- Ekstrak project SISPARK.
- Buka PowerShell pada folder utama project.

## 2. Siapkan konfigurasi
Salin file contoh .env.example menjadi .env:
Copy-Item .env.example .env

Buka .env dan isi/ganti nilai berikut:
DB_NAME=sispark
DB_USER=sispark_app
DB_PASS=password_aplikasi_anda
DB_ROOT_PASS=password_root_anda
ADMIN_CODE=kode_admin_anda
Simpan file .env di folder yang sama dengan docker-compose.yml.

## 3. Jalankan aplikasi
Jalankan perintah berikut dari folder utama project:
docker compose config
docker compose up -d --build
Periksa status container:
docker compose ps

## 4. Buka layanan
- Website SISPARK: http://localhost:8080
- Nagios Monitoring: http://localhost:8081
- MariaDB: 127.0.0.1, port 3307 (gunakan HeidiSQL atau terminal).

## 5. Perintah Docker yang sering digunakan

# Melihat status container
docker compose ps

# Melihat log semua layanan
docker compose logs --tail=100

# Melihat log layanan tertentu
docker compose logs web
docker compose logs db
docker compose logs nagios

# Restart layanan
docker compose restart

# Menghentikan layanan
docker compose down

## 6. Mengecek MariaDB
Masuk ke MariaDB dari PowerShell:
docker exec -it sispark-db mariadb -u root -p
Masukkan password DB_ROOT_PASS dari file .env, lalu jalankan perintah SQL:
SHOW DATABASES;
USE sispark;
SHOW TABLES;

## 7. Catatan
- Database dan tabel awal dibuat otomatis saat volume MariaDB pertama kali dibuat.
- Jika ingin menambah akun atau data pengendara untuk demo, lakukan melalui fitur registrasi dan aplikasi SISPARK; tidak perlu menjalankan skrip data dummy tambahan.
- Jika website tidak dapat terhubung ke database, pastikan container db sudah berjalan dan sehat. Dari dalam Docker, aplikasi menggunakan host database db dan port 3306.
- Perintah docker compose down -v menghapus volume database beserta seluruh data di dalamnya. Gunakan hanya jika memang ingin menghapus database dan memulai dari awal.