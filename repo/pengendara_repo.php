<?php
declare(strict_types=1);

function pengendara_cari_login(PDO $pdo, string $email): ?array
{
    $st = $pdo->prepare("SELECT * FROM Pengendara WHERE email = :e");
    $st->execute([":e" => $email]);
    return $st->fetch() ?: null;
}

function pengendara_cari(PDO $pdo, int $id): ?array
{
    $st = $pdo->prepare("SELECT id_pengendara, nama, email, no_hp FROM Pengendara WHERE id_pengendara = :id");
    $st->execute([":id" => $id]);
    $p = $st->fetch();
    return $p ? $p + ["peran" => peran_dari_email($p["email"])] : null;
}

function pengendara_daftar(PDO $pdo): array
{
    $semua = $pdo->query("SELECT id_pengendara, nama, email, no_hp FROM Pengendara ORDER BY id_pengendara")->fetchAll();
    return array_map(fn($p) => $p + ["peran" => peran_dari_email($p["email"])], $semua);
}

function pengendara_tambah(PDO $pdo, string $nama, string $email, ?string $no_hp, string $password): int
{
    $pdo->prepare("INSERT INTO Pengendara (nama, email, password, no_hp) VALUES (:n, :e, :pw, :hp)")
        ->execute([":n" => $nama, ":e" => $email, ":hp" => $no_hp, ":pw" => password_hash($password, PASSWORD_DEFAULT)]);
    return (int) $pdo->lastInsertId();
}

function pengendara_hapus(PDO $pdo, int $id): int
{
    $pdo->beginTransaction();
    try {
        foreach ([
            "DELETE p FROM Pembayaran p JOIN Reservasi r ON r.id_reservasi = p.id_reservasi WHERE r.id_pengendara = :id",
            "DELETE FROM Reservasi WHERE id_pengendara = :id",
        ] as $sql) {
            $pdo->prepare($sql)->execute([":id" => $id]);
        }
        $st = $pdo->prepare("DELETE FROM Pengendara WHERE id_pengendara = :id");
        $st->execute([":id" => $id]);
        $pdo->commit();
        return $st->rowCount();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}