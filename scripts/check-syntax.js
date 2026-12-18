// Verificación de sintaxis de todos los .js del proyecto (node --check)
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const carpetas = ['src', 'public', 'test', 'scripts'];

function listar(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const ruta = path.join(dir, e.name);
        if (e.isDirectory()) return listar(ruta);
        return ruta.endsWith('.js') ? [ruta] : [];
    });
}

let errores = 0;
for (const c of carpetas) {
    const dir = path.join(raiz, c);
    if (!fs.existsSync(dir)) continue;
    for (const f of listar(dir)) {
        try {
            execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
        } catch (e) {
            errores++;
            console.error(`✗ ${path.relative(raiz, f)}\n${e.stderr}`);
        }
    }
}
if (errores) process.exit(1);
console.log('✓ Sintaxis correcta en todos los ficheros');
