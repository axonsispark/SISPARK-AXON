<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../validasi.php";
require __DIR__ . "/../repo/reservasi_repo.php";

$m = metode(["GET", "POST", "PUT", "DELETE"]);
$u = wajib_login();
$admin = $u["peran"] === "admin";
kedaluwarsakan($pdo);

function reservasi_milik(PDO $pdo, int $id, array $u): array
{
    $r = reservasi_cari($pdo, $id);
    if ($r === null || ($u["peran"] !== "admin" && (int) $r["id_pengendara"] !== $u["id_pengendara"])) {
        galat(404, "Reservasi tidak ditemukan");
    }
    return $r;
}

function data_reservasi(array $b, bool $denganSlot): array
{
    $g = validasi_reservasi($b, $denganSlot);
    if ($g) {
        galat(422, "Data tidak valid", $g);
    }
    return [
        "id_slot" => $b["id_slot"] ?? 0,
        "nomor_plat" => preg_replace('/\s+/', ' ', strtoupper(teks($b, "nomor_plat"))),
        "jenis_kendaraan" => teks($b, "jenis_kendaraan"),
        "waktu_mulai" => waktu_parse(teks($b, "waktu_mulai"))->format("Y-m-d H:i:00"),
        "waktu_selesai" => waktu_parse(teks($b, "waktu_selesai"))->format("Y-m-d H:i:00"),
    ];
}

$id = id_dari_query();

switch ($m) {
    case "GET":
        if ($id !== null) {
            kirim_json(200, ["data" => reservasi_milik($pdo, $id, $u)]);
        }
        $daftar = reservasi_daftar($pdo, $admin ? null : $u["id_pengendara"]);
        kirim_json(200, ["jumlah" => count($daftar), "data" => $daftar]);

    case "POST":
        $d = data_reservasi(baca_json(), true);
        try {
            $baru = reservasi_buat($pdo, $u["id_pengendara"], $d);
        } catch (DomainException $e) {
            $e->getMessage() === "slot_tidak_ada"
                ? galat(422, "Data tidak valid", ["id_slot" => "Slot tidak ditemukan"])
                : galat(409, "Slot sudah tidak tersedia");
        }
        header("Location: reservasi.php?id=" . $baru);
        kirim_json(201, ["data" => reservasi_cari($pdo, $baru)]);

    case "PUT":
        $id ?? galat(400, "Parameter id wajib untuk PUT");
        $r = reservasi_milik($pdo, $id, $u);
        if ($r["status_reservasi"] !== "Menunggu Pembayaran") {
            galat(409, "Reservasi yang sudah dibayar, selesai, atau dibatalkan tidak dapat diubah");
        }
        $d = data_reservasi(baca_json(), false);
        try {
            reservasi_ubah($pdo, $id, (int) $r["id_slot"], $d);
        } catch (DomainException $e) {
            galat(409, "Slot sudah dipesan pada waktu tersebut");
        }
        kirim_json(200, ["data" => reservasi_cari($pdo, $id)]);

    case "DELETE":
        $id ?? galat(400, "Parameter id wajib untuk DELETE");
        $r = reservasi_milik($pdo, $id, $u);
        if (!$admin && $r["status_pembayaran"] === "Berhasil") {
            galat(403, "Reservasi yang sudah dibayar hanya bisa dihapus admin");
        }
        reservasi_hapus($pdo, $id);
        kirim_json(200, ["pesan" => "Reservasi dihapus"]);
}