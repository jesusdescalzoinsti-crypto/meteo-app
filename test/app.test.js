const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { crearBaseDatos } = require('../src/db');
const { MeteoRepository } = require('../src/repositories/meteoRepository');
const { MeteoService } = require('../src/services/meteoService');
const { parsearXml } = require('../src/providers/meteoclimaticProvider');
const { crearApp } = require('../src/app');

const xml = fs.readFileSync(path.join(__dirname, 'fixtures', 'estacion.xml'), 'utf8');
const base = parsearXml(xml);

/** Provider simulado: no necesita internet. */
function crearProviderFalso(lecturas) {
    let i = 0;
    return {
        async obtenerDatosEstacion() {
            return lecturas[Math.min(i++, lecturas.length - 1)];
        }
    };
}

function lectura(fecha, temp, lluvia) {
    return {
        ...base,
        fechaPublicacion: fecha,
        temperatura: { actual: temp, maxima: temp + 2, minima: temp - 2 },
        lluviaTotal: lluvia
    };
}

function crearServicio(lecturas) {
    const repositorio = new MeteoRepository(crearBaseDatos(':memory:'));
    return new MeteoService({ repositorio, provider: crearProviderFalso(lecturas), estacionId: base.estacionId });
}

test('provider: parsea el XML de ejemplo', () => {
    assert.equal(base.estacionId, 'ESCLM1300000013001A');
    assert.equal(base.ubicacion, 'Ciudad Real - Centro');
    assert.equal(base.temperatura.actual, 8.5);
    assert.equal(base.viento.azimut, 225);
    assert.equal(base.lluviaTotal, 1.4);
});

test('provider: lanza error si el XML no es válido', () => {
    assert.throws(() => parsearXml('<meteodata></meteodata>'), /datos válidos/);
});

test('servicio: guarda una lectura nueva', async () => {
    const s = crearServicio([lectura('d1', 10, 0)]);
    const r = await s.actualizar();
    assert.equal(r.nueva, true);
    assert.equal(s.actual().temp_actual, 10);
});

test('servicio: no duplica si la fecha pubDate no cambia', async () => {
    const s = crearServicio([lectura('d1', 10, 0), lectura('d1', 10, 0)]);
    await s.actualizar();
    const r = await s.actualizar();
    assert.equal(r.nueva, false);
    assert.equal(s.acumulados().totalLecturas, 1);
});

test('servicio: calcula acumulados correctamente', async () => {
    const s = crearServicio([lectura('d1', 10, 0.5), lectura('d2', 14, 2.0), lectura('d3', 6, 1.0)]);
    await s.actualizar();
    await s.actualizar();
    await s.actualizar();
    const a = s.acumulados();
    assert.equal(a.totalLecturas, 3);
    assert.equal(a.temperaturaMedia, 10);
    assert.equal(a.temperaturaMaxAbsoluta, 16); // 14 + 2
    assert.equal(a.temperaturaMinAbsoluta, 4);  // 6 - 2
    assert.equal(a.precipitacionMaxima, 2.0);
    assert.equal(a.historial.length, 3);
    assert.equal(a.historial[0].fecha_publicacion, 'd3'); // más reciente primero
});

test('servicio: sin lecturas devuelve acumulados vacíos', () => {
    const s = crearServicio([lectura('d1', 10, 0)]);
    const a = s.acumulados();
    assert.equal(a.totalLecturas, 0);
    assert.equal(a.temperaturaMedia, null);
    assert.equal(s.actual(), null);
});

test('API REST: flujo actual → actualizar → acumulados', async () => {
    const s = crearServicio([lectura('d1', 10, 0)]);
    const server = crearApp(s).listen(0);
    const url = `http://127.0.0.1:${server.address().port}/api/meteo`;
    try {
        assert.equal((await fetch(`${url}/actual`)).status, 404);

        const post = await fetch(`${url}/actualizar`, { method: 'POST' });
        assert.equal(post.status, 201);

        const actual = await (await fetch(`${url}/actual`)).json();
        assert.equal(actual.temp_actual, 10);

        const acum = await (await fetch(`${url}/acumulados`)).json();
        assert.equal(acum.totalLecturas, 1);
    } finally {
        server.close();
    }
});

test('API REST: error del provider devuelve 502', async () => {
    const repositorio = new MeteoRepository(crearBaseDatos(':memory:'));
    const provider = { async obtenerDatosEstacion() { throw new Error('sin red'); } };
    const s = new MeteoService({ repositorio, provider, estacionId: 'X' });
    const server = crearApp(s).listen(0);
    try {
        const r = await fetch(`http://127.0.0.1:${server.address().port}/api/meteo/actualizar`, { method: 'POST' });
        assert.equal(r.status, 502);
    } finally {
        server.close();
    }
});
