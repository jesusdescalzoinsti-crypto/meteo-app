const path = require('node:path');
const express = require('express');
const { crearMeteoController } = require('./controllers/meteoController');
const { crearMeteoRouter } = require('./routes/meteoRoutes');

function crearApp(servicio) {
    const app = express();
    app.use(express.json());
    app.use(express.static(path.join(__dirname, '..', 'public')));
    app.use('/api/meteo', crearMeteoRouter(crearMeteoController(servicio)));
    return app;
}

module.exports = { crearApp };
