<?php
declare(strict_types=1);

const METODE_BAYAR    = ["QRIS", "E-Wallet", "Virtual Account", "Kartu Debit"];
const STATUS_SLOT     = ["Tersedia", "Terisi"];
const JENIS_KENDARAAN = ["Motor", "Mobil"];
const TARIF_PER_JAM  = ["Motor" => 2000, "Mobil" => 5000];
const BIAYA_LAYANAN  = 2000;

function validasi_registrasi(string $nama, string $email, string $no_hp, string $password): array
{
    $g = [];
    if ($nama === "" || mb_strlen($nama) > 100) {
        $g["nama"] = "Nama wajib diisi, maksimal 100 karakter";
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 100) {
        $g["email"] = "Format email tidak valid";
    }
    if ($no_hp !== "" && !preg_match('/^\+?\d{9,15}$/', $no_hp)) {
        $g["no_hp"] = "No. HP berisi 9-15 digit";
    }
    if (mb_strlen($password) < 8 || mb_strlen($password) > 72) {
        $g["password"] = "Password 8-72 karakter";
    }
    return $g;
}

function waktu_parse(string $s): ?DateTimeImmutable
{
    foreach (["Y-m-d H:i", "Y-m-d\TH:i", "Y-m-d H:i:s"] as $format) {
        $d = DateTimeImmutable::createFromFormat($format, $s);
        if ($d !== false) {
            return $d;
        }
    }
    return null;
}

function validasi_reservasi(array $b, bool $denganSlot): array
{
    $g = [];
    if ($denganSlot && (!is_int($b["id_slot"] ?? null) || $b["id_slot"] < 1)) {
        $g["id_slot"] = "id_slot wajib berupa angka bulat positif";
    }
    if (!preg_match('/^[A-Z0-9 ]{3,15}$/', strtoupper(teks($b, "nomor_plat")))) {
        $g["nomor_plat"] = "Nomor plat 3-15 karakter (huruf, angka, spasi)";
    }
    if (!in_array(teks($b, "jenis_kendaraan"), JENIS_KENDARAAN, true)) {
        $g["jenis_kendaraan"] = "Jenis kendaraan harus Motor atau Mobil";
    }
    $masuk = waktu_parse(teks($b, "jam_masuk"));
    $awalJamIni = new DateTimeImmutable(date("Y-m-d H:00:00"));
    if ($masuk === null) {
        $g["jam_masuk"] = "Format jam_masuk: YYYY-MM-DD HH:MM";
    } elseif ($masuk < $awalJamIni || $masuk > $awalJamIni->modify("+7 days")) {
        $g["jam_masuk"] = "jam_masuk tidak boleh di masa lalu dan maksimal 7 hari ke depan";
    }
    if (!is_int($b["durasi_parkir"] ?? null) || $b["durasi_parkir"] < 1 || $b["durasi_parkir"] > 12) {
        $g["durasi_parkir"] = "durasi_parkir 1-12 jam";
    }
    return $g;
}

function hitung_tarif(string $jenis, int $durasi): float
{
    return (float) (TARIF_PER_JAM[$jenis] * $durasi + BIAYA_LAYANAN);
}

function validasi_slot(array $b): array
{
    $g = [];
    if (!is_int($b["id_area"] ?? null) || $b["id_area"] < 1) {
        $g["id_area"] = "id_area wajib berupa angka bulat positif";
    }
    $kode = teks($b, "kode_slot");
    if ($kode === "" || mb_strlen($kode) > 20) {
        $g["kode_slot"] = "kode_slot wajib diisi, maksimal 20 karakter";
    }
    if (!in_array($b["status_slot"] ?? null, STATUS_SLOT, true)) {
        $g["status_slot"] = "status_slot harus " . implode(" atau ", STATUS_SLOT);
    }
    return $g;
}