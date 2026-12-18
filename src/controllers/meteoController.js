/** Solo gestiona req/res HTTP; delega todo en el servicio. */
function crearMeteoController(servicio) {
    return {
        actual(req, res) {
            const lectura = servicio.actual();
            if (!lectura) {
                return res.status(404).json({ error: 'Aún no hay lecturas. Pulsa "Actualizar".' });
            }
            res.json(lectura);
        },

        async actualizar(req, res) {
            try {
                const { nueva, lectura } = await servicio.actualizar();
                res.status(nueva ? 201 : 200).json({
                    nueva,
                    mensaje: nueva ? 'Lectura nueva guardada.' : 'Sin cambios: la fecha pubDate ya estaba registrada.',
                    lectura
                });
            } catch (err) {
                res.status(502).json({ error: err.message });
            }
        },

        acumulados(req, res) {
            const limite = Math.min(Math.max(parseInt(req.query.limite, 10) || 10, 1), 100);
            res.json(servicio.acumulados(limite));
        }
    };
}

module.exports = { crearMeteoController };
