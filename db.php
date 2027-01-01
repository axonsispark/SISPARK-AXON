<?php
declare(strict_types=1);
$config = require __DIR__ . "/config.php";

$pdo = new PDO(
    "mysql:host={$config['DB_HOST']};port={$config['DB_PORT']};dbname={$config['DB_NAME']};charset=utf8mb4",
    $config["DB_USER"],
    $config["DB_PASS"],
    [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]
);

$pdo->exec("SET time_zone = '+07:00'");