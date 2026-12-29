CREATE USER IF NOT EXISTS 'nagios'@'%' IDENTIFIED BY 'nagios_monitor';
GRANT USAGE ON *.* TO 'nagios'@'%';