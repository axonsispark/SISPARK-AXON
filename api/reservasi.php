<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../validasi.php";
require __DIR__ . "/../repo/reservasi_repo.php";

$m = metode(["GET", "POST", "PUT", "DELETE"]);
$u = wajib_login();
$admin = $u["peran"] === "admin";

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
        "jam_masuk" => waktu_parse(teks($b, "jam_masuk"))->format("Y-m-d H:i:00"),
        "durasi_parkir" => $b["durasi_parkir"],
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
        $b = baca_json();
        $d = data_reservasi($b, true);
        if ($admin) {
            $idPengendara = $b["id_pengendara"] ?? null;
            if (!is_int($idPengendara) || $idPengendara < 1) {
                galat(422, "Data tidak valid", ["id_pengendara" => "Pilih pengguna yang valid"]);
            }
            $cek = $pdo->prepare("SELECT id_pengendara FROM Pengendara WHERE id_pengendara = :id");
            $cek->execute([":id" => $idPengendara]);
            if (!$cek->fetchColumn()) galat(404, "Pengguna tidak ditemukan");
        } else {
            $idPengendara = $u["id_pengendara"];
        }
        try {
            $baru = reservasi_buat($pdo, $idPengendara, $d);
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
        $aksi = teks($_GET, "aksi");
        if ($aksi === "perpanjang") {
            try { reservasi_perpanjang($pdo, $id); }
            catch (DomainException $e) {
                galat(409, match ($e->getMessage()) {
                    "tidak_ada" => "Reservasi tidak ditemukan",
                    "belum_bayar" => "Reservasi harus sudah dibayar",
                    "selesai" => "Parkir sudah diselesaikan",
                    "batas_durasi" => "Durasi maksimal 12 jam",
                    default => "Perpanjangan membuat jadwal slot bertabrakan",
                });
            }
            kirim_json(200, ["pesan" => "Parkir diperpanjang satu jam", "data" => reservasi_cari($pdo, $id)]);
        }
        if ($aksi === "selesai") {
            try { reservasi_selesaikan($pdo, $id); }
            catch (DomainException $e) { galat(409, $e->getMessage() === "belum_bayar" ? "Reservasi belum dibayar" : "Reservasi tidak ditemukan"); }
            kirim_json(200, ["pesan" => "Parkir diselesaikan", "data" => reservasi_cari($pdo, $id)]);
        }
        if (!reservasi_belum_dibayar($r)) {
            galat(409, "Reservasi yang sudah dibayar atau kedaluwarsa tidak dapat diubah");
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