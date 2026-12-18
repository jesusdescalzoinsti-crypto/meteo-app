# Meteo App — CLM1146 UT3 (RA3)

App web modular (Node.js + Express + SQLite) que consume el XML de Meteoclimatic, guarda el histórico y calcula acumulados.

## Arquitectura
`providers` (XML) → `repositories` (SQLite) → `services` (negocio, DIP por constructor) → `controllers` (HTTP) → `routes` (REST) · Frontend ES Modules en `public/js` (`api.js`, `ui.js`, `app.js`).

## Uso
```bash
npm install
npm start                      # http://localhost:3000
ESTACION=TU_CODIGO npm start   # otra estación de Meteoclimatic
npm run check && npm test
```

## API
- `GET  /api/meteo/actual`
- `POST /api/meteo/actualizar`
- `GET  /api/meteo/acumulados?limite=10`
