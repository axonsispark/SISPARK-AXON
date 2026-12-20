<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../validasi.php";
require __DIR__ . "/../repo/pengendara_repo.php";

$m = metode(["GET", "DELETE"]);
$u = wajib_admin();
$m === "GET" && kirim_json(200, ["data" => pengendara_daftar($pdo)]);

$id = id_dari_query() ?? galat(400, "Parameter id wajib untuk DELETE");
$id === $u["id_pengendara"] && galat(409, "Akun sendiri tidak bisa dihapus");
$p = pengendara_cari($pdo, $id) ?? galat(404, "Pengendara tidak ditemukan");
pengendara_hapus($pdo, $id);
ubah_admin($p["email"], false);
kirim_json(200, ["pesan" => "Pengendara dihapus"]);
