<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../validasi.php";
require __DIR__ . "/../repo/slot_repo.php";
require __DIR__ . "/../repo/reservasi_repo.php";

metode(["GET"]);
kedaluwarsakan($pdo);
kirim_json(200, ["data" => area_semua($pdo)]);