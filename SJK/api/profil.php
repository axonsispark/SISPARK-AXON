<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../repo/pengendara_repo.php";

metode(["PUT"]);
$u = wajib_login();
$b = baca_json();
$nama = teks($b, "nama");
$email = strtolower(teks($b, "email"));
$noHp = teks($b, "no_hp");
$g = [];
if ($nama === "" || mb_strlen($nama) > 100) $g["nama"] = "Nama wajib diisi, maksimal 100 karakter";
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 100) $g["email"] = "Format email tidak valid";
if ($noHp !== "" && !preg_match('/^\+?\d{9,15}$/', $noHp)) $g["no_hp"] = "No. HP berisi 9-15 digit";
if ($g) galat(422, "Data tidak valid", $g);
$lama = pengendara_cari($pdo, (int)$u["id_pengendara"]);
try {
    pengendara_ubah_profil($pdo, (int)$u["id_pengendara"], $nama, $email, $noHp ?: null);
} catch (PDOException $e) {
    kode_mysql($e) === 1062 && galat(409, "Email sudah digunakan akun lain");
    throw $e;
}
if ($lama && strtolower($lama["email"]) !== $email) {
    $wasAdmin = $lama["peran"] === "admin";
    if ($wasAdmin) ubah_admin($lama["email"], false);
    if ($wasAdmin) ubah_admin($email, true);
}
kirim_json(200, ["data" => pengendara_cari($pdo, (int)$u["id_pengendara"]), "pesan" => "Profil berhasil diperbarui"]);
