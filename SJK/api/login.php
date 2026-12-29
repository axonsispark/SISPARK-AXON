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
if ($email === "" || $pw === "") {
    galat(422, "Data tidak valid", ["email" => "Email dan password wajib diisi"]);
}

$u = pengendara_cari_login($pdo, $email);
$hash = $u["password"] ?? password_hash("dummy", PASSWORD_DEFAULT);
if (!password_verify($pw, $hash) || $u === null) {
    galat(401, "Email atau password salah");
}

session_regenerate_id(true);
$_SESSION["id_pengendara"] = (int) $u["id_pengendara"];
$_SESSION["peran"] = peran_dari_email($u["email"]);
kirim_json(200, ["data" => pengendara_cari($pdo, (int) $u["id_pengendara"])]);