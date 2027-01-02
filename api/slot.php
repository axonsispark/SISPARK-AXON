<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../validasi.php";
require __DIR__ . "/../repo/slot_repo.php";

$m = metode(["GET", "POST", "PUT", "DELETE"]);

if ($m === "GET") {
    $id = id_dari_query();
    if ($id !== null) {
        $s = slot_cari($pdo, $id) ?? kirim_json(404, ["pesan" => "Slot tidak ditemukan"]);
        kirim_json(200, ["data" => $s]);
    }
    $jamMasuk = isset($_GET["jam_masuk"]) ? teks($_GET, "jam_masuk") : null;
    $durasi = isset($_GET["durasi_parkir"]) ? filter_var($_GET["durasi_parkir"], FILTER_VALIDATE_INT) : null;
    if (($jamMasuk === null) !== ($durasi === null)) {
        galat(400, "jam_masuk dan durasi_parkir harus dikirim bersamaan");
    }
    if ($jamMasuk !== null) {
        $waktu = waktu_parse($jamMasuk);
        if ($waktu === null || $durasi === false || $durasi < 1 || $durasi > 12) {
            galat(422, "Jadwal pemeriksaan slot tidak valid");
        }
        $jamMasuk = $waktu->format("Y-m-d H:i:00");
    }
    kirim_json(200, ["data" => slot_semua($pdo, id_dari_query("id_area"), $jamMasuk, $durasi)]);
}

wajib_admin();
$id = id_dari_query();
if ($m !== "POST" && $id === null) {
    galat(400, "Parameter id wajib untuk $m");
}

try {
    if ($m === "DELETE") {
        slot_hapus($pdo, $id) === 0 && galat(404, "Slot tidak ditemukan");
        kirim_json(200, ["pesan" => "Slot dihapus"]);
    }
    $b = baca_json();
    $g = validasi_slot($b);
    if ($g) {
        galat(422, "Data tidak valid", $g);
    }
    if (slot_kode_ada($pdo, $b["id_area"], teks($b, "kode_slot"), $id)) {
        galat(409, "Kode slot sudah ada di area tersebut");
    }
    if ($m === "POST") {
        $baru = slot_tambah($pdo, $b["id_area"], teks($b, "kode_slot"), $b["status_slot"]);
        kirim_json(201, ["data" => slot_cari($pdo, $baru)]);
    }
    slot_cari($pdo, $id) ?? galat(404, "Slot tidak ditemukan");
    slot_ubah($pdo, $id, $b["id_area"], teks($b, "kode_slot"), $b["status_slot"]);
    kirim_json(200, ["data" => slot_cari($pdo, $id)]);
} catch (PDOException $e) {
    match (kode_mysql($e)) {
        1062 => galat(409, "Kode slot sudah ada di area tersebut"),
        1451 => galat(409, "Slot masih dipakai reservasi"),
        1452 => galat(422, "Data tidak valid", ["id_area" => "Area tidak ditemukan"]),
        default => throw $e,
    };
}