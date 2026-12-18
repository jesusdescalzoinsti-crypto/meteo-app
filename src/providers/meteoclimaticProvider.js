const { XMLParser } = require('fast-xml-parser');

const parser = new XMLParser({
    ignoreAttributes: false,
    parseTagValue: true // Convierte números automáticamente a tipo Number
});

const URL_BASE = 'https://www.meteoclimatic.net/feed/xml/';

function num(valor) {
    if (valor === null || valor === undefined || valor === '') return null;
    const n = Number(valor);
    return Number.isFinite(n) ? n : null;
}

function triple(nodo = {}) {
    return { actual: num(nodo.now), maxima: num(nodo.max), minima: num(nodo.min) };
}

/**
 * Convierte el texto XML de Meteoclimatic en un objeto limpio (función pura, testeable sin red).
 * @param {string} xmlTexto
 */
function parsearXml(xmlTexto) {
    const resultado = parser.parse(xmlTexto);
    let station = resultado?.meteodata?.stations?.station;
    if (Array.isArray(station)) station = station[0];

    if (!station || !station.stationdata) {
        throw new Error('El XML recibido no contiene datos válidos de la estación.');
    }

    const datos = station.stationdata;

    return {
        estacionId: String(station.id),
        ubicacion: station.location !== undefined ? String(station.location) : null,
        fechaPublicacion: String(station.pubDate),
        temperatura: triple(datos.temperature),
        humedad: triple(datos.humidity),
        barometro: triple(datos.barometre),
        viento: {
            actual: num(datos.wind?.now),
            azimut: num(datos.wind?.azimuth),
            rachaMax: num(datos.wind?.max)
        },
        lluviaTotal: num(datos.rain?.total)
    };
}

/**
 * Descarga y parsea los datos XML de una estación de Meteoclimatic.
 * @param {string} codigoEstacion - Código de la estación (ej: 'ESCLM1300000013001A')
 */
async function obtenerDatosEstacion(codigoEstacion) {
    const url = `${URL_BASE}${codigoEstacion}`;
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
        throw new Error(`Error al consultar Meteoclimatic: HTTP ${respuesta.status}`);
    }

    // Decodificamos correctamente ISO-8859-15 para conservar tildes y eñes
    const buffer = await respuesta.arrayBuffer();
    const xmlTexto = new TextDecoder('iso-8859-15').decode(buffer);

    return parsearXml(xmlTexto);
}

module.exports = { obtenerDatosEstacion, parsearXml };
