<?php
declare(strict_types=1);

const SLOT_SELECT = "SELECT s.id_slot, s.id_area, l.id_lokasi, l.nama_lokasi, a.lantai,
                            s.kode_slot, s.jenis_slot, s.status_slot,
                            t.tarif_per_jam, i.status_sensor
                     FROM Slot_Parkir s
                     JOIN Area_Parkir a ON a.id_area = s.id_area
                     JOIN Lokasi_Parkir l ON l.id_lokasi = a.id_lokasi
                     LEFT JOIN Tarif_Parkir t ON t.id_lokasi = l.id_lokasi AND t.jenis_slot = s.jenis_slot
                     LEFT JOIN Sensor_IoT i ON i.id_slot = s.id_slot";

function area_semua(PDO $pdo): array
{
    return $pdo->query(
        "SELECT a.id_area, l.id_lokasi, l.nama_lokasi, l.alamat, a.lantai,
                COUNT(s.id_slot) AS total_slot,
                COALESCE(SUM(s.status_slot = 'Tersedia'), 0) AS slot_tersedia
         FROM Area_Parkir a
         JOIN Lokasi_Parkir l ON l.id_lokasi = a.id_lokasi
         LEFT JOIN Slot_Parkir s ON s.id_area = a.id_area
         GROUP BY a.id_area, l.id_lokasi, l.nama_lokasi, l.alamat, a.lantai
         ORDER BY l.id_lokasi, a.id_area"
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

function slot_tambah(PDO $pdo, int $id_area, string $kode, string $jenis, string $status): int
{
    $pdo->beginTransaction();
    try {
        $pdo->prepare("INSERT INTO Slot_Parkir (id_area, kode_slot, jenis_slot, status_slot) VALUES (:a, :k, :j, :s)")
            ->execute([":a" => $id_area, ":k" => $kode, ":j" => $jenis, ":s" => $status]);
        $id = (int) $pdo->lastInsertId();
        $pdo->prepare("INSERT INTO Sensor_IoT (id_slot, status_sensor) VALUES (:s, 'Aktif')")->execute([":s" => $id]);
        $pdo->commit();
        return $id;
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function slot_ubah(PDO $pdo, int $id, int $id_area, string $kode, string $jenis, string $status): void
{
    $st = $pdo->prepare(
        "UPDATE Slot_Parkir SET id_area = :a, kode_slot = :k, jenis_slot = :j, status_slot = :s WHERE id_slot = :id"
    );
    $st->execute([":a" => $id_area, ":k" => $kode, ":j" => $jenis, ":s" => $status, ":id" => $id]);
}

function slot_hapus(PDO $pdo, int $id): int
{
    $pdo->beginTransaction();
    try {
        $pdo->prepare("DELETE FROM Sensor_IoT WHERE id_slot = :id")->execute([":id" => $id]);
        $st = $pdo->prepare("DELETE FROM Slot_Parkir WHERE id_slot = :id");
        $st->execute([":id" => $id]);
        $pdo->commit();
        return $st->rowCount();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function slot_kode_ada(PDO $pdo, int $id_area, string $kode, ?int $kecuali): bool
{
    $st = $pdo->prepare("SELECT COUNT(*) FROM Slot_Parkir WHERE id_area = :a AND kode_slot = :k AND id_slot <> :x");
    $st->execute([":a" => $id_area, ":k" => $kode, ":x" => $kecuali ?? 0]);
    return (int) $st->fetchColumn() > 0;
}