<?php
declare(strict_types=1);

const METODE_BAYAR    = ["QRIS", "E-Wallet", "Virtual Account", "Kartu Debit"];
const STATUS_SLOT     = ["Tersedia", "Terisi"];
const JENIS_SLOT      = ["Reguler", "VIP"];
const JENIS_KENDARAAN = ["Motor", "Mobil"];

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

    $mulai = waktu_parse(teks($b, "waktu_mulai"));
    $selesai = waktu_parse(teks($b, "waktu_selesai"));
    $awalJamIni = new DateTimeImmutable(date("Y-m-d H:00:00"));
    if ($mulai === null) {
        $g["waktu_mulai"] = "Format waktu_mulai: YYYY-MM-DD HH:MM";
    } elseif ($mulai < $awalJamIni || $mulai > $awalJamIni->modify("+7 days")) {
        $g["waktu_mulai"] = "waktu_mulai tidak boleh di masa lalu dan maksimal 7 hari ke depan";
    }
    if ($selesai === null) {
        $g["waktu_selesai"] = "Format waktu_selesai: YYYY-MM-DD HH:MM";
    } elseif ($mulai !== null && ($selesai <= $mulai || $selesai > $mulai->modify("+12 hours"))) {
        $g["waktu_selesai"] = "waktu_selesai harus setelah waktu_mulai, durasi maksimal 12 jam";
    }
    return $g;
}

function hitung_tarif(float $tarif_per_jam, string $mulai, string $selesai): float
{
    $menit = (strtotime($selesai) - strtotime($mulai)) / 60;
    return $tarif_per_jam * max(1, (int) ceil($menit / 60));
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
    if (!in_array($b["jenis_slot"] ?? null, JENIS_SLOT, true)) {
        $g["jenis_slot"] = "jenis_slot harus " . implode(" atau ", JENIS_SLOT);
    }
    if (!in_array($b["status_slot"] ?? null, STATUS_SLOT, true)) {
        $g["status_slot"] = "status_slot harus " . implode(" atau ", STATUS_SLOT);
    }
    return $g;
}