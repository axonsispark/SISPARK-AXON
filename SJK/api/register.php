<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../validasi.php";
require __DIR__ . "/../repo/pengendara_repo.php";

metode(["POST"]);
$b = baca_json();
$email = strtolower(teks($b, "email"));
$pw = is_string($b["password"] ?? null) ? $b["password"] : "";
$admin = teks($b, "peran") === "admin";

$g = validasi_registrasi(teks($b, "nama"), $email, teks($b, "no_hp"), $pw);
$kode = (string) ($config["ADMIN_CODE"] ?? "");
if ($admin && ($kode === "" || !hash_equals($kode, (string) ($b["kode_admin"] ?? "")))) {
    $g["kode_admin"] = "Kode admin salah";
}
$g && galat(422, "Data tidak valid", $g);

try {
    $id = pengendara_tambah($pdo, teks($b, "nama"), $email, teks($b, "no_hp") ?: null, $pw);
} catch (PDOException $e) {
    kode_mysql($e) === 1062 && galat(409, "Email sudah terdaftar");
    throw $e;
}
ubah_admin($email, $admin);

session_regenerate_id(true);
$_SESSION["id_pengendara"] = $id;
$_SESSION["peran"] = $admin ? "admin" : "pengendara";
kirim_json(201, ["data" => pengendara_cari($pdo, $id)]);
