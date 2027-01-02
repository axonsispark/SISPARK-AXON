-- Akun khusus Nagios, tanpa hak akses ke data (hanya untuk praktikum lokal)
CREATE USER IF NOT EXISTS 'nagios'@'%' IDENTIFIED BY 'nagios_monitor';
GRANT USAGE ON *.* TO 'nagios'@'%';
