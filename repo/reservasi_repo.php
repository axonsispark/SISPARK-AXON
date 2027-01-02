<?php
declare(strict_types=1);

const MENIT_BATAS_BAYAR = 15;
const BATAS_EFEKTIF = "COALESCE(p.batas_pembayaran, DATE_ADD(r.tanggal_pemesanan, INTERVAL " . MENIT_BATAS_BAYAR . " MINUTE))";
const RESERVASI_AKTIF = "(r.status_parkir <> 'Selesai' AND (p.status_pembayaran = 'Berhasil' OR NOW() < " . BATAS_EFEKTIF . "))";

const RESERVASI_SELECT =
    "SELECT r.id_reservasi, r.id_pengendara, g.nama AS nama_pengendara,
            r.id_slot, s.kode_slot, a.lantai,
            r.nomor_plat, r.jenis_kendaraan, r.tanggal_pemesanan, r.jam_masuk, r.durasi_parkir, r.status_parkir,
            p.tarif_parkir, p.metode_pembayaran, p.status_pembayaran, p.tanggal_pembayaran,
            " . BATAS_EFEKTIF . " AS batas_pembayaran,
            (NOW() >= " . BATAS_EFEKTIF . ") AS kedaluwarsa
     FROM Reservasi r
     JOIN Pengendara g ON g.id_pengendara = r.id_pengendara
     JOIN Slot_Parkir s ON s.id_slot = r.id_slot
     JOIN Area_Parkir a ON a.id_area = s.id_area
     LEFT JOIN Pembayaran p ON p.id_reservasi = r.id_reservasi";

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

function reservasi_belum_dibayar(array $r): bool
{
    return $r["status_pembayaran"] !== "Berhasil" && (int) $r["kedaluwarsa"] === 0;
}


function reservasi_bentrok(PDO $pdo, int $id_slot, string $masuk, int $durasi, int $kecuali): bool
{
    $st = $pdo->prepare(
        "SELECT COUNT(*) FROM Reservasi r
         LEFT JOIN Pembayaran p ON p.id_reservasi = r.id_reservasi
         WHERE r.id_slot = :s AND r.id_reservasi <> :x AND " . RESERVASI_AKTIF . "
           AND r.jam_masuk < DATE_ADD(CAST(:masuk1 AS DATETIME), INTERVAL CAST(:durasi AS UNSIGNED) HOUR)
           AND DATE_ADD(r.jam_masuk, INTERVAL r.durasi_parkir HOUR) > CAST(:masuk2 AS DATETIME)"
    );
    $st->execute([":s" => $id_slot, ":x" => $kecuali, ":masuk1" => $masuk, ":masuk2" => $masuk, ":durasi" => $durasi]);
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
        if ($status !== "Tersedia" || reservasi_bentrok($pdo, $d["id_slot"], $d["jam_masuk"], $d["durasi_parkir"], 0)) {
            throw new DomainException("slot_tidak_tersedia");
        }
        $pdo->prepare(
            "INSERT INTO Reservasi (id_pengendara, id_slot, nomor_plat, jenis_kendaraan,
                                    tanggal_pemesanan, jam_masuk, durasi_parkir)
             VALUES (:u, :s, :plat, :jenis, NOW(), :masuk, :durasi)"
        )->execute([
            ":u" => $id_pengendara, ":s" => $d["id_slot"], ":plat" => $d["nomor_plat"],
            ":jenis" => $d["jenis_kendaraan"], ":masuk" => $d["jam_masuk"], ":durasi" => $d["durasi_parkir"],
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
        if (reservasi_bentrok($pdo, $id_slot, $d["jam_masuk"], $d["durasi_parkir"], $id)) {
            throw new DomainException("slot_tidak_tersedia");
        }
        $pdo->prepare(
            "UPDATE Reservasi SET nomor_plat = :plat, jenis_kendaraan = :jenis,
                                  jam_masuk = :masuk, durasi_parkir = :durasi
             WHERE id_reservasi = :id"
        )->execute([":plat" => $d["nomor_plat"], ":jenis" => $d["jenis_kendaraan"],
                    ":masuk" => $d["jam_masuk"], ":durasi" => $d["durasi_parkir"], ":id" => $id]);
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
        $st = $pdo->prepare(RESERVASI_SELECT . " WHERE r.id_reservasi = :id FOR UPDATE");
        $st->execute([":id" => $id_reservasi]);
        $r = $st->fetch();
        if (!$r) {
            throw new DomainException("tidak_ada");
        }
        if ($r["status_pembayaran"] === "Berhasil") {
            throw new DomainException("lunas");
        }
        if ((int) $r["kedaluwarsa"] === 1) {
            throw new DomainException("kedaluwarsa");
        }
        $pdo->prepare(
            "INSERT INTO Pembayaran (id_reservasi, tarif_parkir, metode_pembayaran,
                                     status_pembayaran, tanggal_pembayaran, batas_pembayaran)
             VALUES (:r, :t, :m, 'Berhasil', NOW(), :b)
             ON DUPLICATE KEY UPDATE tarif_parkir = VALUES(tarif_parkir),
                 metode_pembayaran = VALUES(metode_pembayaran), status_pembayaran = 'Berhasil',
                 tanggal_pembayaran = NOW()"
        )->execute([
            ":r" => $id_reservasi, ":m" => $metode, ":b" => $r["batas_pembayaran"],
            ":t" => hitung_tarif($r["jenis_kendaraan"], (int) $r["durasi_parkir"]),
        ]);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function reservasi_perpanjang(PDO $pdo, int $id): void
{
    $pdo->beginTransaction();
    try {
        $st = $pdo->prepare(RESERVASI_SELECT . " WHERE r.id_reservasi = :id FOR UPDATE");
        $st->execute([":id" => $id]);
        $r = $st->fetch();
        if (!$r) throw new DomainException("tidak_ada");
        if ($r["status_pembayaran"] !== "Berhasil") throw new DomainException("belum_bayar");
        if ($r["status_parkir"] === "Selesai") throw new DomainException("selesai");
        $durasi = (int) $r["durasi_parkir"] + 1;
        if ($durasi > 12) throw new DomainException("batas_durasi");
        if (reservasi_bentrok($pdo, (int) $r["id_slot"], $r["jam_masuk"], $durasi, $id)) {
            throw new DomainException("slot_tidak_tersedia");
        }
        $pdo->prepare("UPDATE Reservasi SET durasi_parkir = :d WHERE id_reservasi = :id")
            ->execute([":d" => $durasi, ":id" => $id]);
        $pdo->prepare("UPDATE Pembayaran SET tarif_parkir = :t WHERE id_reservasi = :id")
            ->execute([":t" => hitung_tarif($r["jenis_kendaraan"], $durasi), ":id" => $id]);
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

function reservasi_selesaikan(PDO $pdo, int $id): void
{
    $st = $pdo->prepare(RESERVASI_SELECT . " WHERE r.id_reservasi = :id");
    $st->execute([":id" => $id]);
    $r = $st->fetch();
    if (!$r) throw new DomainException("tidak_ada");
    if ($r["status_pembayaran"] !== "Berhasil") throw new DomainException("belum_bayar");
    $pdo->prepare("UPDATE Reservasi SET status_parkir = 'Selesai' WHERE id_reservasi = :id")
        ->execute([":id" => $id]);
}