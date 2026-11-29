import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const envPath = resolve(root, '.env');
const envDir = resolve(root, 'src/environments');

function leerArchivoEnv(ruta) {
  const valores = {};
  if (!existsSync(ruta)) return valores;

  const contenido = readFileSync(ruta, 'utf8');
  for (const lineaCruda of contenido.split(/\r?\n/)) {
    const linea = lineaCruda.trim();
    if (!linea || linea.startsWith('#')) continue;
    const indice = linea.indexOf('=');
    if (indice === -1) continue;

    const clave = linea.slice(0, indice).trim();
    let valor = linea.slice(indice + 1).trim();
    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }
    valores[clave] = valor;
  }
  return valores;
}

const archivoEnv = leerArchivoEnv(envPath);
const modo = process.argv.includes('--dev') ? 'dev' : 'prod';
const apiUrlCruda = process.env.API_URL || archivoEnv.API_URL || '/api';
const apiUrl = apiUrlCruda.trim().replace(/\/+$/, '') || '/api';

mkdirSync(envDir, { recursive: true });

if (modo === 'dev') {
  writeFileSync(
    resolve(envDir, 'environment.ts'),
    `export const environment = {\n  production: false,\n  apiUrl: '${apiUrl}',\n};\n`,
    'utf8'
  );
  console.log(`[env] environment.ts -> apiUrl = ${apiUrl}`);
} else {
  writeFileSync(
    resolve(envDir, 'environment.prod.ts'),
    `export const environment = {\n  production: true,\n  apiUrl: '${apiUrl}',\n};\n`,
    'utf8'
  );
  console.log(`[env] environment.prod.ts -> apiUrl = ${apiUrl}`);
}