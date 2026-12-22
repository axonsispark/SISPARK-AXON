<?php
declare(strict_types=1);

const SLOT_SELECT = "SELECT s.id_slot, s.id_area, a.lantai, s.kode_slot, s.status_slot
                     FROM Slot_Parkir s
                     JOIN Area_Parkir a ON a.id_area = s.id_area";

function area_semua(PDO $pdo): array
{
    return $pdo->query(
        "SELECT a.id_area, a.lantai,
                COUNT(s.id_slot) AS total_slot,
                COALESCE(SUM(s.status_slot = 'Tersedia'), 0) AS slot_tersedia
         FROM Area_Parkir a
         LEFT JOIN Slot_Parkir s ON s.id_area = a.id_area
         GROUP BY a.id_area, a.lantai
         ORDER BY a.id_area"
    )->fetchAll();
}

function slot_semua(PDO $pdo, ?int $id_area): array
{
    if ($id_area === null) {
        return $pdo->query(SLOT_SELECT . " ORDER BY s.id_area, s.kode_slot")->fetchAll();
    }
    $st = $pdo->prepare(SLOT_SELECT . " WHERE s.id_area = :a ORDER BY s.kode_slot");
    $st->execute([":a" => $id_area]);
    return $st->fetchAll();
}

function slot_cari(PDO $pdo, int $id): ?array
{
    $st = $pdo->prepare(SLOT_SELECT . " WHERE s.id_slot = :id");
    $st->execute([":id" => $id]);
    return $st->fetch() ?: null;
}

function slot_tambah(PDO $pdo, int $id_area, string $kode, string $status): int
{
    $pdo->prepare("INSERT INTO Slot_Parkir (id_area, kode_slot, status_slot) VALUES (:a, :k, :s)")
        ->execute([":a" => $id_area, ":k" => $kode, ":s" => $status]);
    return (int) $pdo->lastInsertId();
}

function slot_ubah(PDO $pdo, int $id, int $id_area, string $kode, string $status): void
{
    $pdo->prepare("UPDATE Slot_Parkir SET id_area = :a, kode_slot = :k, status_slot = :s WHERE id_slot = :id")
        ->execute([":a" => $id_area, ":k" => $kode, ":s" => $status, ":id" => $id]);
}

function slot_hapus(PDO $pdo, int $id): int
{
    $st = $pdo->prepare("DELETE FROM Slot_Parkir WHERE id_slot = :id");
    $st->execute([":id" => $id]);
    return $st->rowCount();
}

function slot_kode_ada(PDO $pdo, int $id_area, string $kode, ?int $kecuali): bool
{
    $st = $pdo->prepare("SELECT COUNT(*) FROM Slot_Parkir WHERE id_area = :a AND kode_slot = :k AND id_slot <> :x");
    $st->execute([":a" => $id_area, ":k" => $kode, ":x" => $kecuali ?? 0]);
    return (int) $st->fetchColumn() > 0;
}