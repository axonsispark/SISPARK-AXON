<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../validasi.php";
require __DIR__ . "/../repo/pengendara_repo.php";

metode(["GET"]);
$u = wajib_login();
$data = pengendara_cari($pdo, $u["id_pengendara"]);
if ($data === null) {
    $_SESSION = [];
    session_destroy();
    galat(401, "Silakan login terlebih dahulu");
}
kirim_json(200, ["data" => $data]);