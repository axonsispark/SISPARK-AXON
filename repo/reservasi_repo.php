<?php
declare(strict_types=1);

const MENIT_BATAS_BAYAR = 15;
const STATUS_RESERVASI_AKTIF = "'Menunggu Pembayaran', 'Dikonfirmasi', 'Berlangsung'";

const RESERVASI_SELECT =
    "SELECT r.id_reservasi, r.id_pengendara, g.nama AS nama_pengendara,
            r.id_slot, s.kode_slot, s.jenis_slot, a.lantai, l.nama_lokasi,
            r.nomor_plat, r.jenis_kendaraan,
            r.waktu_pemesanan, r.waktu_mulai, r.waktu_selesai, r.waktu_masuk, r.waktu_keluar,
            r.status_reservasi, t.id_tarif, t.tarif_per_jam,
            COALESCE(p.tarif_parkir,
                     t.tarif_per_jam * GREATEST(1, CEIL(TIMESTAMPDIFF(MINUTE, r.waktu_mulai, r.waktu_selesai) / 60))
            ) AS tarif_parkir,
            p.metode_pembayaran,
            COALESCE(p.status_pembayaran, 'Menunggu') AS status_pembayaran,
            p.tanggal_pembayaran,
            COALESCE(p.batas_pembayaran, DATE_ADD(r.waktu_pemesanan, INTERVAL 15 MINUTE)) AS batas_pembayaran
     FROM Reservasi r
     JOIN Pengendara g ON g.id_pengendara = r.id_pengendara
     JOIN Slot_Parkir s ON s.id_slot = r.id_slot
     JOIN Area_Parkir a ON a.id_area = s.id_area
     JOIN Lokasi_Parkir l ON l.id_lokasi = a.id_lokasi
     LEFT JOIN Tarif_Parkir t ON t.id_lokasi = l.id_lokasi AND t.jenis_slot = s.jenis_slot
     LEFT JOIN Pembayaran p ON p.id_reservasi = r.id_reservasi";

function kedaluwarsakan(PDO $pdo): void
{
    $pdo->beginTransaction();
    try {
        $pdo->exec(
            "UPDATE Reservasi r SET r.status_reservasi = 'Dibatalkan'
             WHERE r.status_reservasi = 'Menunggu Pembayaran'
               AND DATE_ADD(r.waktu_pemesanan, INTERVAL " . MENIT_BATAS_BAYAR . " MINUTE) < NOW()
               AND NOT EXISTS (SELECT 1 FROM Pembayaran p
                               WHERE p.id_reservasi = r.id_reservasi AND p.status_pembayaran = 'Berhasil')"
        );
        $pdo->exec(
            "UPDATE Reservasi SET status_reservasi = 'Selesai'
             WHERE status_reservasi IN ('Dikonfirmasi', 'Berlangsung') AND waktu_selesai < NOW()"
        );
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function reservasi_daftar(PDO $pdo, ?int $id_pengendara): array
{
    if ($id_pengendara === null) {
        return $pdo->query(RESERVASI_SELECT . " ORDER BY r.id_reservasi DESC")->fetchAll();
    }
    $st = $pdo->prepare(RESERVASI_SELECT . " WHERE r.id_pengendara = :u ORDER BY r.id_reservasi DESC");
    $st->execute([":u" => $id_pengendara]);
    return $st->fetchAll();
}

function reservasi_cari(PDO $pdo, int $id): ?array
{
    $st = $pdo->prepare(RESERVASI_SELECT . " WHERE r.id_reservasi = :id");
    $st->execute([":id" => $id]);
    return $st->fetch() ?: null;
}

function reservasi_bentrok(PDO $pdo, int $id_slot, string $mulai, string $selesai, int $kecuali): bool
{
    $st = $pdo->prepare(
        "SELECT COUNT(*) FROM Reservasi
         WHERE id_slot = :s AND id_reservasi <> :x
           AND status_reservasi IN (" . STATUS_RESERVASI_AKTIF . ")
           AND waktu_mulai < :selesai AND waktu_selesai > :mulai"
    );
    $st->execute([":s" => $id_slot, ":x" => $kecuali, ":mulai" => $mulai, ":selesai" => $selesai]);
    return (int) $st->fetchColumn() > 0;
}

function reservasi_buat(PDO $pdo, int $id_pengendara, array $d): int
{
    $pdo->beginTransaction();
    try {
        $st = $pdo->prepare("SELECT status_slot FROM Slot_Parkir WHERE id_slot = :id FOR UPDATE");
        $st->execute([":id" => $d["id_slot"]]);
        $status = $st->fetchColumn();
        if ($status === false) {
            throw new DomainException("slot_tidak_ada");
        }
        if ($status !== "Tersedia" || reservasi_bentrok($pdo, $d["id_slot"], $d["waktu_mulai"], $d["waktu_selesai"], 0)) {
            throw new DomainException("slot_tidak_tersedia");
        }

        $pdo->prepare(
            "INSERT INTO Reservasi (id_pengendara, id_slot, nomor_plat, jenis_kendaraan,
                                    waktu_pemesanan, waktu_mulai, waktu_selesai, status_reservasi)
             VALUES (:u, :s, :plat, :jenis, NOW(), :mulai, :selesai, 'Menunggu Pembayaran')"
        )->execute([
            ":u" => $id_pengendara, ":s" => $d["id_slot"], ":plat" => $d["nomor_plat"],
            ":jenis" => $d["jenis_kendaraan"], ":mulai" => $d["waktu_mulai"], ":selesai" => $d["waktu_selesai"],
        ]);
        $id = (int) $pdo->lastInsertId();
        $pdo->commit();
        return $id;
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function reservasi_ubah(PDO $pdo, int $id, int $id_slot, array $d): void
{
    $pdo->beginTransaction();
    try {
        $pdo->prepare("SELECT id_slot FROM Slot_Parkir WHERE id_slot = :s FOR UPDATE")->execute([":s" => $id_slot]);
        if (reservasi_bentrok($pdo, $id_slot, $d["waktu_mulai"], $d["waktu_selesai"], $id)) {
            throw new DomainException("slot_tidak_tersedia");
        }
        $pdo->prepare(
            "UPDATE Reservasi SET nomor_plat = :plat, jenis_kendaraan = :jenis,
                                  waktu_mulai = :mulai, waktu_selesai = :selesai
             WHERE id_reservasi = :id"
        )->execute([":plat" => $d["nomor_plat"], ":jenis" => $d["jenis_kendaraan"],
                    ":mulai" => $d["waktu_mulai"], ":selesai" => $d["waktu_selesai"], ":id" => $id]);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function reservasi_hapus(PDO $pdo, int $id): void
{
    $pdo->beginTransaction();
    try {
        $pdo->prepare("DELETE FROM Pembayaran WHERE id_reservasi = :id")->execute([":id" => $id]);
        $pdo->prepare("DELETE FROM Reservasi WHERE id_reservasi = :id")->execute([":id" => $id]);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function pembayaran_bayar(PDO $pdo, int $id_reservasi, string $metode): void
{
    $pdo->beginTransaction();
    try {
        $st = $pdo->prepare(
            "SELECT r.status_reservasi, r.waktu_mulai, r.waktu_selesai,
                    DATE_ADD(r.waktu_pemesanan, INTERVAL " . MENIT_BATAS_BAYAR . " MINUTE) AS batas,
                    DATE_ADD(r.waktu_pemesanan, INTERVAL " . MENIT_BATAS_BAYAR . " MINUTE) < NOW() AS lewat,
                    t.id_tarif, t.tarif_per_jam, p.status_pembayaran
             FROM Reservasi r
             JOIN Slot_Parkir s ON s.id_slot = r.id_slot
             JOIN Area_Parkir a ON a.id_area = s.id_area
             LEFT JOIN Tarif_Parkir t ON t.id_lokasi = a.id_lokasi AND t.jenis_slot = s.jenis_slot
             LEFT JOIN Pembayaran p ON p.id_reservasi = r.id_reservasi
             WHERE r.id_reservasi = :id FOR UPDATE"
        );
        $st->execute([":id" => $id_reservasi]);
        $r = $st->fetch();
        if (!$r) {
            throw new DomainException("tidak_ada");
        }
        if ($r["status_pembayaran"] === "Berhasil") {
            throw new DomainException("lunas");
        }
        if ($r["status_reservasi"] !== "Menunggu Pembayaran" || (int) $r["lewat"] === 1) {
            throw new DomainException("kedaluwarsa");
        }
        if ($r["id_tarif"] === null) {
            throw new DomainException("tarif_tidak_ada");
        }

        $pdo->prepare(
            "INSERT INTO Pembayaran (id_reservasi, id_tarif, tarif_parkir, metode_pembayaran,
                                     status_pembayaran, tanggal_pembayaran, batas_pembayaran)
             VALUES (:r, :t, :tp, :m, 'Berhasil', NOW(), :b)
             ON DUPLICATE KEY UPDATE id_tarif = VALUES(id_tarif), tarif_parkir = VALUES(tarif_parkir),
                 metode_pembayaran = VALUES(metode_pembayaran), status_pembayaran = 'Berhasil',
                 tanggal_pembayaran = NOW()"
        )->execute([
            ":r" => $id_reservasi, ":t" => $r["id_tarif"], ":m" => $metode, ":b" => $r["batas"],
            ":tp" => hitung_tarif((float) $r["tarif_per_jam"], (string) $r["waktu_mulai"], (string) $r["waktu_selesai"]),
        ]);
        $pdo->prepare("UPDATE Reservasi SET status_reservasi = 'Dikonfirmasi' WHERE id_reservasi = :id")
            ->execute([":id" => $id_reservasi]);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}