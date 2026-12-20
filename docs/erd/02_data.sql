USE sispark;

-- Data yang ada merupakan data sementara ( dummy ) untuk keperluan tugas worksheet P21

INSERT INTO pengendara
(id_pengendara, nama, email, password, no_hp)
VALUES
(1, 'Andi Pratama', 'andi@example.com', 'hash_password_andi', '081234567801'),
(2, 'Budi Santoso', 'budi@example.com', 'hash_password_budi', '081234567802'),
(3, 'Citra Lestari', 'citra@example.com', 'hash_password_citra', '081234567803'),
(4, 'Dewi Anggraini', 'dewi@example.com', 'hash_password_dewi', '081234567804'),
(5, 'Eko Saputra', 'eko@example.com', 'hash_password_eko', '081234567805');



INSERT INTO area_parkir
(id_area, lantai)
VALUES
(1, 'Lantai 1'),
(2, 'Lantai 2'),
(3, 'Lantai 3'),


INSERT INTO slot_parkir
(id_slot, id_area, kode_slot,  status_slot)
VALUES
INSERT INTO slot_parkir
(id_slot, id_area, kode_slot, status_slot)
VALUES
-- LT 1 - Blok A
(1, 1, 'A-01', 'Tersedia'),
(2, 1, 'A-02', 'Terisi'),
(3, 1, 'A-03', 'Tersedia'),
(4, 1, 'A-04', 'Tersedia'),
(5, 1, 'A-05', 'Tersedia'),
(6, 1, 'A-06', 'Tersedia'),
(7, 1, 'A-07', 'Tersedia'),
(8, 1, 'A-08', 'Tersedia'),

-- LT 1 - Blok B
(9, 1, 'B-01', 'Tersedia'),
(10, 1, 'B-02', 'Tersedia'),
(11, 1, 'B-03', 'Tersedia'),
(12, 1, 'B-04', 'Tersedia'),
(13, 1, 'B-05', 'Tersedia'),
(14, 1, 'B-06', 'Tersedia'),
(15, 1, 'B-07', 'Tersedia'),
(16, 1, 'B-08', 'Tersedia'),

-- LT 2 - Blok A
(17, 2, 'A-01', 'Tersedia'),
(18, 2, 'A-02', 'Tersedia'),
(19, 2, 'A-03', 'Tersedia'),
(20, 2, 'A-04', 'Tersedia'),
(21, 2, 'A-05', 'Tersedia'),
(22, 2, 'A-06', 'Tersedia'),
(23, 2, 'A-07', 'Tersedia'),
(24, 2, 'A-08', 'Tersedia'),

-- LT 2 - Blok B
(25, 2, 'B-01', 'Terisi'),
(26, 2, 'B-02', 'Tersedia'),
(27, 2, 'B-03', 'Tersedia'),
(28, 2, 'B-04', 'Tersedia'),
(29, 2, 'B-05', 'Tersedia'),
(30, 2, 'B-06', 'Tersedia'),
(31, 2, 'B-07', 'Tersedia'),
(32, 2, 'B-08', 'Tersedia'),

-- LT 3 - Blok A
(33, 3, 'A-01', 'Tersedia'),
(34, 3, 'A-02', 'Tersedia'),
(35, 3, 'A-03', 'Tersedia'),
(36, 3, 'A-04', 'Tersedia'),
(37, 3, 'A-05', 'Tersedia'),
(38, 3, 'A-06', 'Tersedia'),
(39, 3, 'A-07', 'Tersedia'),
(40, 3, 'A-08', 'Tersedia'),

-- LT 3 - Blok B
(41, 3, 'B-01', 'Tersedia'),
(42, 3, 'B-02', 'Tersedia'),
(43, 3, 'B-03', 'Tersedia'),
(44, 3, 'B-04', 'Tersedia'),
(45, 3, 'B-05', 'Tersedia'),
(46, 3, 'B-06', 'Tersedia'),
(47, 3, 'B-07', 'Tersedia'),
(48, 3, 'B-08', 'Tersedia');

INSERT INTO reservasi
(id_reservasi, id_pengendara, id_slot, nomor_plat,
 jenis_kendaraan, tanggal_pemesanan, jam_masuk, durasi_parkir)
VALUES
(1, 1, 1, 'AB 1234 CD', 'Mobil',
 '2026-11-20 07:30:00', '2026-11-20 08:00:00', 2),

(2, 2, 2, 'AB 2345 DE', 'Mobil',
 '2026-11-27 07:30:00', '2026-11-27 08:00:00', 3),

(3, 3, 3, 'AB 3456 EF', 'Mobil',
 '2026-11-28 08:00:00', '2026-11-28 09:00:00', 2),

(4, 1, 4, 'AB 1234 CD', 'Mobil',
 '2026-11-25 12:30:00', '2026-11-25 13:00:00', 2),

(5, 4, 5, 'AB 4567 FG', 'Mobil',
 '2026-11-28 08:30:00', '2026-11-28 09:00:00', 3),

(6, 5, 7, 'AB 5678 GH', 'Mobil',
 '2026-11-26 08:30:00', '2026-11-26 09:00:00', 2),

(7, 2, 8, 'AB 2345 DE', 'Mobil',
 '2026-11-28 09:00:00', '2026-11-28 10:00:00', 2);

INSERT INTO pembayaran
(id_pembayaran, id_reservasi, tarif_parkir,
 metode_pembayaran, status_pembayaran,
 tanggal_pembayaran, batas_pembayaran)
VALUES
(1, 1, 6000.00, 'QRIS', 'Berhasil',
 '2026-11-20 07:40:00', '2026-11-20 07:55:00'),

(2, 2, 15000.00, 'Virtual Account', 'Berhasil',
 '2026-11-27 07:40:00', '2026-11-27 07:55:00'),

(3, 4, 10000.00, 'QRIS', 'Berhasil',
 '2026-11-25 12:40:00', '2026-11-25 12:55:00'),

(4, 6, 10000.00, 'Kartu Debit', 'Berhasil',
 '2026-11-26 08:40:00', '2026-11-26 08:55:00'),

(5, 7, 16000.00, 'QRIS', 'Gagal',
 '2026-11-28 09:15:00', '2026-11-28 09:30:00');