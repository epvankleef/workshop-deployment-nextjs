-- Tabel voor de reactietijd-race.
-- Importeer dit bestand in phpMyAdmin (Plesk → Databases → phpMyAdmin → Importeren).

CREATE TABLE IF NOT EXISTS scores (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  naam VARCHAR(12) NOT NULL,
  ms SMALLINT UNSIGNED NOT NULL,
  aangemaakt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ms (ms)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
