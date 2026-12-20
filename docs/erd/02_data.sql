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
(1, 1, 'A-01', 'Tersedia'),
(2, 1, 'A-02', 'Terisi'),
(3, 2, 'B-01', 'Tersedia'),
(4, 2, 'B-02', 'Tersedia'),
(5, 3, 'C-01', 'Terisi'),
(6, 3, 'C-02', 'Tersedia'),
(7, 4, 'D-01', 'Tersedia'),
(8, 4, 'D-02', 'Terisi'),
(9, 5, 'E-01', 'Tersedia'),
(10, 6, 'F-01', 'Tersedia');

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