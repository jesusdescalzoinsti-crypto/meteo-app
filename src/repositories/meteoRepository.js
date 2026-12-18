/** Acceso a datos SQLite. Solo SQL: sin lógica de negocio. */
class MeteoRepository {
    constructor(db) {
        this.db = db;
        this.stmtInsertar = db.prepare(`
            INSERT OR IGNORE INTO lecturas (
                estacion_id, ubicacion, fecha_publicacion,
                temp_actual, temp_max, temp_min,
                humedad_actual, humedad_max, humedad_min,
                presion_actual, presion_max, presion_min,
                viento_actual, viento_max, viento_azimut, lluvia_total
            ) VALUES (
                @estacion_id, @ubicacion, @fecha_publicacion,
                @temp_actual, @temp_max, @temp_min,
                @humedad_actual, @humedad_max, @humedad_min,
                @presion_actual, @presion_max, @presion_min,
                @viento_actual, @viento_max, @viento_azimut, @lluvia_total
            )`);
        this.stmtUltima = db.prepare(
            'SELECT * FROM lecturas WHERE estacion_id = ? ORDER BY id DESC LIMIT 1');
        this.stmtHistorial = db.prepare(
            'SELECT * FROM lecturas WHERE estacion_id = ? ORDER BY id DESC LIMIT ?');
        this.stmtAgregados = db.prepare(`
            SELECT COUNT(*)          AS total,
                   AVG(temp_actual)  AS temp_media,
                   MAX(temp_max)     AS temp_max_abs,
                   MIN(temp_min)     AS temp_min_abs,
                   MAX(lluvia_total) AS lluvia_max,
                   SUM(lluvia_total) AS lluvia_suma
            FROM lecturas WHERE estacion_id = ?`);
    }

    /** Guarda una lectura. Devuelve true si se insertó, false si ya existía (misma fecha_publicacion). */
    guardar(d) {
        const info = this.stmtInsertar.run({
            estacion_id: d.estacionId,
            ubicacion: d.ubicacion,
            fecha_publicacion: d.fechaPublicacion,
            temp_actual: d.temperatura.actual,
            temp_max: d.temperatura.maxima,
            temp_min: d.temperatura.minima,
            humedad_actual: d.humedad.actual,
            humedad_max: d.humedad.maxima,
            humedad_min: d.humedad.minima,
            presion_actual: d.barometro.actual,
            presion_max: d.barometro.maxima,
            presion_min: d.barometro.minima,
            viento_actual: d.viento.actual,
            viento_max: d.viento.rachaMax,
            viento_azimut: d.viento.azimut,
            lluvia_total: d.lluviaTotal
        });
        return info.changes > 0;
    }

    ultima(estacionId) {
        return this.stmtUltima.get(estacionId) || null;
    }

    historial(estacionId, limite = 10) {
        return this.stmtHistorial.all(estacionId, limite);
    }

    agregados(estacionId) {
        return this.stmtAgregados.get(estacionId);
    }
}

module.exports = { MeteoRepository };
