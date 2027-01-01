USE sispark;

-- 1. Pertanyaan Bisnis:
-- Slot parkir apa saja yang tersedia pada suatu lokasi
-- dan area parkir tertentu?
-- Halaman/Fitur: Pencarian lokasi dan ketersediaan slot parkir
-- Teknik: JOIN
-- Total Baris : 7 Baris

SELECT
    ap.lantai,
    sp.kode_slot,
    sp.status_slot
FROM Area_Parkir AS ap
JOIN Slot_Parkir AS sp
    ON ap.id_area = sp.id_area
WHERE sp.status_slot = 'Tersedia'
ORDER BY ap.lantai, sp.kode_slot;

-- 2. Pertanyaan Bisnis:
-- Reservasi mana saja yang belum memiliki data pembayaran?
-- Halaman/Fitur: Halaman pembayaran dan status pembayaran reservasi
-- Teknik: LEFT JOIN dengan IS NULL
-- Total Baris : 2 Baris

SELECT
    r.id_reservasi,
    p.nama AS nama_pengendara,
    r.nomor_plat,
    r.tanggal_pemesanan,
    r.jam_masuk
FROM Reservasi AS r
JOIN Pengendara AS p
    ON r.id_pengendara = p.id_pengendara
LEFT JOIN Pembayaran AS pb
    ON r.id_reservasi = pb.id_reservasi
WHERE pb.id_pembayaran IS NULL
ORDER BY r.tanggal_pemesanan DESC;

-- 3. Pertanyaan Bisnis:
-- Lokasi parkir mana saja yang masih memiliki minimal
-- sejumlah slot tersedia?
-- Halaman/Fitur: Pencarian lokasi dan ketersediaan parkir
-- Teknik: JOIN, GROUP BY, HAVING
-- Total Baris : 3 Baris
SELECT
    ap.id_area,
    ap.lantai,
    COUNT(sp.id_slot) AS jumlah_slot_tersedia
FROM Area_Parkir AS ap
JOIN Slot_Parkir AS sp
    ON ap.id_area = sp.id_area
WHERE sp.status_slot = 'Tersedia'
GROUP BY ap.id_area, ap.lantai
HAVING COUNT(sp.id_slot) >= 3 -- Misal yang dicari minimal 3 slot parkir
ORDER BY jumlah_slot_tersedia DESC;

-- 4. Pertanyaan Bisnis:
-- Berapa tarif parkir yang berlaku untuk suatu slot
-- berdasarkan lokasi dan jenis slot parkir?
-- Halaman/Fitur: Detail slot yang terdapat tarif parkir
-- Teknik: JOIN
-- Total Baris : 10 baris

SELECT
    r.id_reservasi,
    ap.lantai,
    sp.kode_slot,
    r.jenis_kendaraan,
    r.durasi_parkir,
    pb.tarif_parkir
FROM Reservasi AS r
JOIN Slot_Parkir AS sp
    ON r.id_slot = sp.id_slot
JOIN Area_Parkir AS ap
    ON sp.id_area = ap.id_area
JOIN Pembayaran AS pb
    ON r.id_reservasi = pb.id_reservasi
WHERE pb.status_pembayaran = 'Berhasil'
ORDER BY r.id_reservasi;

-- 5. Pertanyaan Bisnis:
-- Bagaimana rincian pembayaran suatu reservasi,
-- termasuk tarif, metode, dan status pembayarannya?
-- Halaman/Fitur: Detail pembayaran
-- Teknik: JOIN
-- Total Baris : 5 Baris

SELECT
    r.id_reservasi,
    r.nomor_plat,
    r.jenis_kendaraan,
    r.durasi_parkir,
    pb.tarif_parkir AS total_pembayaran,
    pb.metode_pembayaran,
    pb.status_pembayaran,
    pb.tanggal_pembayaran,
    pb.batas_pembayaran
FROM Reservasi AS r
JOIN Pembayaran AS pb
    ON r.id_reservasi = pb.id_reservasi
ORDER BY r.id_reservasi;

-- 6. Pertanyaan Bisnis:
-- Bagaimana riwayat parkir beserta status pembayaran
-- milik pengguna?
-- Halaman/Fitur: Halaman pembayaran dan profil pengguna
-- Teknik: JOIN & LEFT JOIN
-- Total Baris : 7 Baris

SELECT
    p.id_pengendara,
    p.nama AS nama_pengendara,
    r.id_reservasi,
    r.nomor_plat,
    r.tanggal_pemesanan,
    r.jam_masuk,
    r.durasi_parkir,
    pb.status_pembayaran,
    pb.tarif_parkir AS total_pembayaran
FROM Pengendara AS p
JOIN Reservasi AS r
    ON p.id_pengendara = r.id_pengendara
LEFT JOIN Pembayaran AS pb
    ON r.id_reservasi = pb.id_reservasi
ORDER BY p.nama, r.tanggal_pemesanan DESC;

-- 7. Pertanyaan Bisnis:
-- Apakah terdapat slot parkir yang tidak memiliki reservasi
-- aktif sehingga dapat ditawarkan kepada pengendara?
-- Halaman/Fitur: Pemeriksaan ketersediaan slot sebelum reservasi
-- Teknik: Subquery dengan NOT EXISTS
-- Total Baris : 6 Baris

SELECT
    ap.lantai,
    sp.id_slot,
    sp.kode_slot,
    sp.status_slot
FROM Slot_Parkir AS sp
JOIN Area_Parkir AS ap
    ON sp.id_area = ap.id_area
WHERE sp.status_slot = 'Tersedia'
  AND NOT EXISTS (
      SELECT 1
      FROM Reservasi AS r
      LEFT JOIN Pembayaran AS pb
          ON r.id_reservasi = pb.id_reservasi
      WHERE r.id_slot = sp.id_slot
        AND DATE_ADD(r.jam_masuk, INTERVAL r.durasi_parkir HOUR) > NOW()
        AND (pb.status_pembayaran = 'Berhasil'
             OR NOW() < COALESCE(pb.batas_pembayaran,
                                 DATE_ADD(r.tanggal_pemesanan, INTERVAL 15 MINUTE)))
  )
ORDER BY ap.lantai, sp.kode_slot;