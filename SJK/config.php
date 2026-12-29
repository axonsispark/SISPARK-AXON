<?php
declare(strict_types=1);

$berkas = __DIR__ . "/.env";
if (!is_file($berkas)) {
    throw new RuntimeException("Berkas .env tidak ditemukan. Salin .env.example menjadi .env");
}
$isi = parse_ini_file($berkas, false, INI_SCANNER_RAW);
if ($isi === false) {
    throw new RuntimeException("Format .env salah (gunakan format KEY=VALUE dan komentar diawali #)");
}

// Satu konfigurasi kredensial dipakai bersama. Alamat database menyesuaikan
// lingkungan: service Docker memakai DNS internal `db`, sedangkan XAMPP
// mengakses port host 3307 yang dipetakan ke MariaDB Docker.
$runtimeDocker = getenv("SISPARK_RUNTIME") === "docker";
$isi["DB_HOST"] = $runtimeDocker ? "db" : "127.0.0.1";
$isi["DB_PORT"] = $runtimeDocker ? "3306" : "3307";

return $isi;
