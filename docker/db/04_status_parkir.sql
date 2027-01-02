USE sispark;
ALTER TABLE Reservasi
    ADD COLUMN IF NOT EXISTS status_parkir VARCHAR(20) NOT NULL DEFAULT 'Aktif' AFTER durasi_parkir;