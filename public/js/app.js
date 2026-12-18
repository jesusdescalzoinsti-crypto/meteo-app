import { obtenerActual, obtenerAcumulados, actualizarDesdeMeteoclimatic } from './api.js';
import { renderActual, renderSinDatos, renderAcumulados, mostrarMensaje } from './ui.js';

async function cargar() {
    try {
        renderActual(await obtenerActual());
    } catch (e) {
        if (e.status === 404) renderSinDatos();
        else mostrarMensaje(e.message, 'error');
    }
    try {
        renderAcumulados(await obtenerAcumulados());
    } catch (e) {
        mostrarMensaje(e.message, 'error');
    }
}

async function onActualizar(evento) {
    const boton = evento.currentTarget;
    boton.disabled = true;
    mostrarMensaje('Consultando Meteoclimatic…');
    try {
        const r = await actualizarDesdeMeteoclimatic();
        await cargar();
        mostrarMensaje(r.mensaje, 'ok');
    } catch (e) {
        mostrarMensaje(e.message, 'error');
    } finally {
        boton.disabled = false;
    }
}

document.getElementById('btn-actualizar').addEventListener('click', onActualizar);
cargar();
