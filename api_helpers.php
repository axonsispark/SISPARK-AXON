<?php
declare(strict_types=1);

ini_set("display_errors", "0");

session_set_cookie_params(["httponly" => true, "samesite" => "Strict", "path" => "/"]);
session_start();

function kirim_json(int $status, array $isi): void
{
    http_response_code($status);
    header("Content-Type: application/json; charset=utf-8");
    header("X-Content-Type-Options: nosniff");
    header("Cache-Control: no-store");
    echo json_encode($isi, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function galat(int $status, string $pesan, array $rinci = []): void
{
    kirim_json($status, ["pesan" => $pesan] + ($rinci ? ["rinci" => $rinci] : []));
}

function baca_json(): array
{
    if (!str_starts_with($_SERVER["CONTENT_TYPE"] ?? "", "application/json")) {
        galat(415, "Content-Type harus application/json");
    }
    $data = json_decode((string) file_get_contents("php://input"), true);
    if (!is_array($data)) {
        galat(400, "JSON tidak valid");
    }
    return $data;
}

set_exception_handler(function (Throwable $ex): void {
    error_log(get_class($ex) . ": " . $ex->getMessage());
    $dev = (@parse_ini_file(__DIR__ . "/.env", false, INI_SCANNER_RAW)["APP_ENV"] ?? "") === "development";
    kirim_json(500, ["pesan" => "Terjadi kesalahan pada server"] + ($dev ? ["detail" => $ex->getMessage()] : []));
});

function metode(array $diizinkan): string
{
    $m = $_SERVER["REQUEST_METHOD"];
    if (!in_array($m, $diizinkan, true)) {
        header("Allow: " . implode(", ", $diizinkan));
        galat(405, "Metode tidak diizinkan");
    }
    return $m;
}

function id_dari_query(string $kunci = "id"): ?int
{
    if (!isset($_GET[$kunci])) {
        return null;
    }
    $id = filter_var($_GET[$kunci], FILTER_VALIDATE_INT, ["options" => ["min_range" => 1]]);
    return $id !== false ? $id : kirim_json(400, ["pesan" => "$kunci harus angka bulat positif"]);
}

function teks(array $body, string $kunci): string
{
    return is_string($body[$kunci] ?? null) ? trim($body[$kunci]) : "";
}

// ---- Sesi dan peran ----
const BERKAS_ADMIN = __DIR__ . "/data/admin.txt";

function email_admin(): array
{
    return is_file(BERKAS_ADMIN) ? array_filter(array_map("trim", file(BERKAS_ADMIN))) : [];
}

function peran_dari_email(string $email): string
{
    return in_array(strtolower($email), email_admin(), true) ? "admin" : "pengendara";
}

function ubah_admin(string $email, bool $jadi_admin): void
{
    $sisa = array_diff(email_admin(), [strtolower($email)]);
    file_put_contents(BERKAS_ADMIN, implode("\n", $jadi_admin ? [...$sisa, strtolower($email)] : $sisa) . "\n", LOCK_EX);
}

function pengguna_login(): ?array
{
    return isset($_SESSION["id_pengendara"])
        ? ["id_pengendara" => $_SESSION["id_pengendara"], "peran" => $_SESSION["peran"]]
        : null;
}

function wajib_login(): array
{
    return pengguna_login() ?? kirim_json(401, ["pesan" => "Silakan login terlebih dahulu"]);
}

function wajib_admin(): array
{
    $u = wajib_login();
    return $u["peran"] === "admin" ? $u : kirim_json(403, ["pesan" => "Hanya admin yang boleh"]);
}

function kode_mysql(PDOException $e): int
{
    return (int) ($e->errorInfo[1] ?? 0);
}