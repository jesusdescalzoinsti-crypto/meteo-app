async function pedir(url, opciones) {
    const res = await fetch(url, opciones);
    const cuerpo = await res.json().catch(() => ({}));
    if (!res.ok) {
        const err = new Error(cuerpo.error || `Error HTTP ${res.status}`);
        err.status = res.status;
        throw err;
    }
    return cuerpo;
}

export const obtenerActual = () => pedir('/api/meteo/actual');
export const actualizarDesdeMeteoclimatic = () => pedir('/api/meteo/actualizar', { method: 'POST' });
export const obtenerAcumulados = (limite = 10) => pedir(`/api/meteo/acumulados?limite=${limite}`);
