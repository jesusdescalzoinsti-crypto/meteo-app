const redondear = (v, dec = 1) =>
    v === null || v === undefined ? null : Math.round(v * 10 ** dec) / 10 ** dec;

/**
 * Lógica de negocio (SRP). Las dependencias llegan por constructor (DIP):
 * cualquier repositorio/provider con la misma interfaz sirve (p. ej. mocks en tests).
 */
class MeteoService {
    constructor({ repositorio, provider, estacionId }) {
        this.repositorio = repositorio;
        this.provider = provider;
        this.estacionId = estacionId;
    }

    /** Descarga la estación y la guarda salvo que la fecha pubDate ya exista. */
    async actualizar() {
        const datos = await this.provider.obtenerDatosEstacion(this.estacionId);
        const nueva = this.repositorio.guardar(datos);
        return { nueva, lectura: this.repositorio.ultima(datos.estacionId) };
    }

    /** Última lectura almacenada o null. */
    actual() {
        return this.repositorio.ultima(this.estacionId);
    }

    /** Estadísticas del histórico + últimas lecturas. */
    acumulados(limiteHistorial = 10) {
        const a = this.repositorio.agregados(this.estacionId);
        return {
            totalLecturas: a.total,
            temperaturaMedia: redondear(a.temp_media),
            temperaturaMaxAbsoluta: a.temp_max_abs ?? null,
            temperaturaMinAbsoluta: a.temp_min_abs ?? null,
            precipitacionMaxima: a.lluvia_max ?? null,
            precipitacionSumaLecturas: redondear(a.lluvia_suma),
            historial: this.repositorio.historial(this.estacionId, limiteHistorial)
        };
    }
}

module.exports = { MeteoService };
