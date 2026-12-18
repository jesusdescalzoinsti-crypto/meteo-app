CREATE TABLE IF NOT EXISTS lecturas (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    estacion_id       TEXT    NOT NULL,
    ubicacion         TEXT,
    fecha_publicacion TEXT    NOT NULL,
    temp_actual       REAL,
    temp_max          REAL,
    temp_min          REAL,
    humedad_actual    REAL,
    humedad_max       REAL,
    humedad_min       REAL,
    presion_actual    REAL,
    presion_max       REAL,
    presion_min       REAL,
    viento_actual     REAL,
    viento_max        REAL,
    viento_azimut     REAL,
    lluvia_total      REAL,
    fecha_registro    TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (estacion_id, fecha_publicacion)
);

CREATE INDEX IF NOT EXISTS idx_lecturas_estacion ON lecturas (estacion_id, id DESC);
