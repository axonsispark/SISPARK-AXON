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

function slot_semua(PDO $pdo, ?int $id_area, ?string $jam_masuk = null, ?int $durasi_parkir = null): array
{
    $select = SLOT_SELECT;
    $params = [];

    if ($jam_masuk !== null && $durasi_parkir !== null) {
        $select = "SELECT s.id_slot, s.id_area, a.lantai, s.kode_slot,
                          CASE
                            WHEN s.status_slot <> 'Tersedia' OR EXISTS (
                                SELECT 1
                                FROM Reservasi r
                                LEFT JOIN Pembayaran p ON p.id_reservasi = r.id_reservasi
                                WHERE r.id_slot = s.id_slot
                                  AND r.status_parkir <> 'Selesai'
                                  AND (p.status_pembayaran = 'Berhasil'
                                       OR NOW() < COALESCE(p.batas_pembayaran,
                                           DATE_ADD(r.tanggal_pemesanan, INTERVAL 15 MINUTE)))
                                  AND r.jam_masuk < DATE_ADD(CAST(:masuk1 AS DATETIME), INTERVAL CAST(:durasi AS UNSIGNED) HOUR)
                                  AND DATE_ADD(r.jam_masuk, INTERVAL r.durasi_parkir HOUR) > CAST(:masuk2 AS DATETIME)
                            ) THEN 'Terisi'
                            ELSE 'Tersedia'
                          END AS status_slot
                   FROM Slot_Parkir s
                   JOIN Area_Parkir a ON a.id_area = s.id_area";
        $params = [":masuk1" => $jam_masuk, ":masuk2" => $jam_masuk, ":durasi" => $durasi_parkir];
    }

    if ($id_area !== null) {
        $select .= " WHERE s.id_area = :a";
        $params[":a"] = $id_area;
    }
    $select .= " ORDER BY s.id_area, s.kode_slot";

    $st = $pdo->prepare($select);
    $st->execute($params);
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