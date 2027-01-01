<?php
declare(strict_types=1);
require __DIR__ . "/../api_helpers.php";
metode(["POST"]);
$_SESSION = [];
$p = session_get_cookie_params();
setcookie(session_name(), "", ["expires" => time() - 3600, "path" => $p["path"], "httponly" => true, "samesite" => "Strict"]);
session_destroy();
kirim_json(200, ["pesan" => "Berhasil logout"]);