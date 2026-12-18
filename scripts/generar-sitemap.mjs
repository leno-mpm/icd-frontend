#!/usr/bin/env node
/**
 * Genera public/sitemap.xml completo: las rutas estaticas (ranking,
 * buscador) + una entrada /docentes/:id por cada docente real que
 * devuelva la API (GET /api/docentes/resumen).
 *
 * No se corre automaticamente en el build -el dia que el sitio ya tenga
 * dominio y la API este corriendo con datos reales, correr a mano:
 *
 *   SITE_URL=https://tu-dominio-real.ec API_URL=https://tu-dominio-real.ec/api \
 *     node scripts/generar-sitemap.mjs
 *
 * (si no se pasan las variables de entorno, usa los defaults de abajo —
 * utiles para probar en local con la API en localhost:5172).
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const SITE_URL = (process.env.SITE_URL ?? 'https://TU-DOMINIO-AQUI.ec').replace(/\/$/, '');
const API_URL = (process.env.API_URL ?? 'http://localhost:5172/api').replace(/\/$/, '');

const hoy = new Date().toISOString().slice(0, 10);

function url(loc, { changefreq, priority }) {
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${hoy}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

async function main() {
  const entradas = [
    url(`${SITE_URL}/`, { changefreq: 'weekly', priority: '1.0' }),
    url(`${SITE_URL}/docentes`, { changefreq: 'weekly', priority: '0.8' }),
  ];

  const resp = await fetch(`${API_URL}/docentes/resumen`);
  if (!resp.ok) {
    throw new Error(`GET ${API_URL}/docentes/resumen -> ${resp.status}`);
  }
  const docentes = await resp.json();

  for (const d of docentes) {
    entradas.push(url(`${SITE_URL}/docentes/${d.id}`, { changefreq: 'monthly', priority: '0.6' }));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entradas.join('\n')}\n</urlset>\n`;

  const __dirname = dirname(fileURLToPath(import.meta.url));
  const destino = join(__dirname, '..', 'public', 'sitemap.xml');
  writeFileSync(destino, xml, 'utf-8');
  console.log(`Listo: ${destino} (${docentes.length} docentes + 2 rutas estaticas)`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
