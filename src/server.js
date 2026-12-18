const path = require('node:path');
const { crearBaseDatos } = require('./db');
const { MeteoRepository } = require('./repositories/meteoRepository');
const { MeteoService } = require('./services/meteoService');
const provider = require('./providers/meteoclimaticProvider');
const { crearApp } = require('./app');

const PORT = process.env.PORT || 3000;
const ESTACION = process.env.ESTACION || 'ESCLM1300000013001A';
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'meteo.db');

// Composición de dependencias (único sitio donde se instancian las capas)
const db = crearBaseDatos(DB_PATH);
const servicio = new MeteoService({
    repositorio: new MeteoRepository(db),
    provider,
    estacionId: ESTACION
});

crearApp(servicio).listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT} (estación ${ESTACION})`);
});
