<?php
declare(strict_types=1);

$berkas = __DIR__ . "/.env";
if (!is_file($berkas)) {
    throw new RuntimeException("Berkas .env tidak ditemukan. Salin .env.example menjadi .env");
}
$isi = parse_ini_file($berkas, false, INI_SCANNER_RAW);
if ($isi === false) {
    throw new RuntimeException("Format .env salah (komentar memakai tanda titik koma)");
}
return $isi;