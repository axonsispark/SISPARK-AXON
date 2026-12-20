<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../validasi.php";
require __DIR__ . "/../repo/reservasi_repo.php";

metode(["POST"]);
$u = wajib_login();
$b = baca_json();
$idRes = $b["id_reservasi"] ?? null;
$metode = teks($b, "metode_pembayaran");

$g = [];
if (!is_int($idRes) || $idRes < 1) {
    $g["id_reservasi"] = "id_reservasi wajib berupa angka bulat positif";
}
if (!in_array($metode, METODE_BAYAR, true)) {
    $g["metode_pembayaran"] = "Metode harus " . implode(", ", METODE_BAYAR);
}
if ($g) {
    galat(422, "Data tidak valid", $g);
}

kedaluwarsakan($pdo);
$r = reservasi_cari($pdo, $idRes);
if ($r === null || (int) $r["id_pengendara"] !== $u["id_pengendara"]) {
    galat(404, "Reservasi tidak ditemukan");
}

try {
    pembayaran_bayar($pdo, $idRes, $metode);
} catch (DomainException $e) {
    galat(409, match ($e->getMessage()) {
        "lunas" => "Reservasi sudah dibayar",
        "tarif_tidak_ada" => "Tarif untuk slot ini belum tersedia",
        default => "Batas waktu pembayaran sudah lewat",
    });
}
kirim_json(200, ["pesan" => "Pembayaran berhasil", "data" => reservasi_cari($pdo, $idRes)]);