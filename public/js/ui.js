const fmt = (v, u = '') => (v === null || v === undefined ? '—' : `${v} ${u}`.trim());

const PUNTOS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
export const azimutATexto = (g) =>
    g === null || g === undefined ? '—' : `${PUNTOS[Math.round(g / 22.5) % 16]} (${g}°)`;

function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
}

/** Componente reutilizable: tarjeta con título, valor y detalle. */
export function tarjeta(titulo, valor, detalle) {
    const t = el('div', 'tarjeta');
    t.append(el('h3', '', titulo), el('div', 'valor', valor));
    if (detalle) t.append(el('div', 'det', detalle));
    return t;
}

export function renderActual(l) {
    document.getElementById('ubicacion').textContent = l.ubicacion || 'Datos actuales';
    document.getElementById('fecha').textContent = `Actualizado: ${l.fecha_publicacion}`;
    document.getElementById('actual').replaceChildren(
        tarjeta('Temperatura', fmt(l.temp_actual, '°C'), `Máx ${fmt(l.temp_max, '°C')} · Mín ${fmt(l.temp_min, '°C')}`),
        tarjeta('Humedad', fmt(l.humedad_actual, '%'), `Máx ${fmt(l.humedad_max, '%')} · Mín ${fmt(l.humedad_min, '%')}`),
        tarjeta('Presión', fmt(l.presion_actual, 'hPa'), `Máx ${fmt(l.presion_max, 'hPa')} · Mín ${fmt(l.presion_min, 'hPa')}`),
        tarjeta('Viento', fmt(l.viento_actual, 'km/h'), `Racha máx ${fmt(l.viento_max, 'km/h')} · ${azimutATexto(l.viento_azimut)}`),
        tarjeta('Lluvia', fmt(l.lluvia_total, 'mm'), 'Acumulada del día')
    );
}

export function renderSinDatos() {
    document.getElementById('ubicacion').textContent = 'Datos actuales';
    document.getElementById('fecha').textContent = '';
    document.getElementById('actual').replaceChildren(el('p', 'sub', 'Sin lecturas todavía. Pulsa "Actualizar".'));
}

export function renderAcumulados(a) {
    document.getElementById('acumulados').replaceChildren(
        tarjeta('Lecturas almacenadas', String(a.totalLecturas)),
        tarjeta('Temperatura media', fmt(a.temperaturaMedia, '°C')),
        tarjeta('Máxima absoluta', fmt(a.temperaturaMaxAbsoluta, '°C')),
        tarjeta('Mínima absoluta', fmt(a.temperaturaMinAbsoluta, '°C')),
        tarjeta('Precipitación máxima', fmt(a.precipitacionMaxima, 'mm'))
    );

    const tabla = document.getElementById('historial');
    const cab = el('tr');
    ['Fecha publicación', 'Temp °C', 'Hum %', 'Presión hPa', 'Viento km/h', 'Lluvia mm']
        .forEach((h) => cab.append(el('th', '', h)));
    const filas = a.historial.map((l) => {
        const tr = el('tr');
        [l.fecha_publicacion, l.temp_actual, l.humedad_actual, l.presion_actual, l.viento_actual, l.lluvia_total]
            .forEach((v) => tr.append(el('td', '', v ?? '—')));
        return tr;
    });
    tabla.replaceChildren(cab, ...filas);
}

export function mostrarMensaje(texto, tipo = '') {
    const m = document.getElementById('mensaje');
    m.textContent = texto;
    m.className = tipo;
}
