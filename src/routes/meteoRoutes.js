const express = require('express');

function crearMeteoRouter(controlador) {
    const router = express.Router();
    router.get('/actual', controlador.actual);
    router.post('/actualizar', controlador.actualizar);
    router.get('/acumulados', controlador.acumulados);
    return router;
}

module.exports = { crearMeteoRouter };
