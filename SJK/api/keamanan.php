<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
require __DIR__ . "/../db.php";
require __DIR__ . "/../repo/pengendara_repo.php";

metode(["POST"]);
$u = wajib_login();
$b = baca_json();
$current = is_string($b["current_password"] ?? null) ? $b["current_password"] : "";
$new = is_string($b["new_password"] ?? null) ? $b["new_password"] : "";
if ($current === "" || $new === "") galat(422, "Password saat ini dan password baru wajib diisi");
if (mb_strlen($new) < 8 || mb_strlen($new) > 72) galat(422, "Password baru harus 8-72 karakter");
$st = $pdo->prepare("SELECT password FROM Pengendara WHERE id_pengendara = :id");
$st->execute([":id" => (int)$u["id_pengendara"]]);
$hash = $st->fetchColumn();
if (!is_string($hash) || !password_verify($current, $hash)) galat(401, "Password saat ini salah");
pengendara_ubah_password($pdo, (int)$u["id_pengendara"], $new);
kirim_json(200, ["pesan" => "Password berhasil diubah"]);
