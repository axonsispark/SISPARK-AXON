CREATE DATABASE IF NOT EXISTS sispark;
USE sispark;

CREATE TABLE Pengendara (
    id_pengendara INT AUTO_INCREMENT,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    no_hp VARCHAR(20),

    CONSTRAINT pk_pengendara
        PRIMARY KEY (id_pengendara),

    CONSTRAINT uq_pengendara_email
        UNIQUE (email)
) ENGINE=InnoDB;

CREATE TABLE Area_Parkir (
    id_area INT AUTO_INCREMENT,
    id_lokasi INT NOT NULL,
    lantai VARCHAR(20) NOT NULL,

    CONSTRAINT pk_area_parkir
        PRIMARY KEY (id_area),

    CONSTRAINT fk_area_lokasi
        FOREIGN KEY (id_lokasi)
        REFERENCES Lokasi_Parkir(id_lokasi)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE Slot_Parkir (
    id_slot INT AUTO_INCREMENT PRIMARY KEY,
    id_area INT NOT NULL,
    kode_slot VARCHAR(20) NOT NULL,
    status_slot VARCHAR(30) NOT NULL,

    CONSTRAINT fk_slot_area
        FOREIGN KEY (id_area)
        REFERENCES Area_Parkir(id_area)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT uq_slot_area_kode
        UNIQUE (id_area, kode_slot)
) ENGINE=InnoDB;

CREATE TABLE Reservasi (
    id_reservasi INT AUTO_INCREMENT PRIMARY KEY,
    id_pengendara INT NOT NULL,
    id_slot INT NOT NULL,
    nomor_plat VARCHAR(20) NOT NULL,
    jenis_kendaraan VARCHAR(30) NOT NULL,
    tanggal_pemesanan DATETIME NOT NULL,
    jam_masuk DATETIME NULL,
    durasi_parkir INT UNSIGNED NOT NULL,

    CONSTRAINT fk_reservasi_pengendara
        FOREIGN KEY (id_pengendara)
        REFERENCES Pengendara(id_pengendara)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_reservasi_slot
        FOREIGN KEY (id_slot)
        REFERENCES Slot_Parkir(id_slot)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_durasi_parkir
        CHECK (durasi_parkir > 0)
) ENGINE=InnoDB;

CREATE TABLE Pembayaran (
    id_pembayaran INT AUTO_INCREMENT PRIMARY KEY,
    id_reservasi INT NOT NULL UNIQUE,
    tarif_parkir DECIMAL(12,2) NOT NULL,
    metode_pembayaran VARCHAR(50) NOT NULL,
    status_pembayaran VARCHAR(30) NOT NULL,
    tanggal_pembayaran DATETIME NULL,
    batas_pembayaran DATETIME NOT NULL,

    CONSTRAINT fk_pembayaran_reservasi
        FOREIGN KEY (id_reservasi)
        REFERENCES Reservasi(id_reservasi)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_tarif_parkir
        CHECK (tarif_parkir >= 0)
) ENGINE=InnoDB;


