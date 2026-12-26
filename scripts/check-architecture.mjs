// Verifica la dirección de las dependencias: app → features → shared → ui, con api como base común.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src')
const allowed = {
  app: ['app', 'features', 'shared', 'ui', 'api'],
  features: ['shared', 'ui', 'api'],
  shared: ['shared', 'ui', 'api'],
  ui: ['ui', 'api'],
  api: ['api'],
}
const imports = /(?:\bfrom\s*|\bimport\s*\(?\s*|@import\s+(?:url\(\s*)?)['"](\.[^'"]+)['"]/g
const problems = []

for (const entry of readdirSync(src, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(tsx?|css)$/.test(entry.name)) continue
  const file = join(entry.parentPath, entry.name), [layer, area] = relative(src, file).split(sep)
  if (!allowed[layer]) {
    if (!['main.tsx', 'vite-env.d.ts'].includes(layer)) problems.push(`src/${layer}: ubica el archivo en app, features, shared, ui o api.`)
    continue
  }
  for (const [, target] of readFileSync(file, 'utf8').matchAll(imports)) {
    const [toLayer, toArea] = relative(src, resolve(dirname(file), target)).split(sep)
    if (allowed[layer].includes(toLayer) || (layer === 'features' && toLayer === 'features' && toArea === area)) continue
    const reason = layer === 'features' && toLayer === 'features' ? 'una funcionalidad no importa de otra; mueve lo común a shared o ui' : `${layer} no depende de ${toLayer}`
    problems.push(`${relative(join(src, '..'), file).replaceAll(sep, '/')} → ${target}: ${reason}.`)
  }
}

if (problems.length) {
  console.error(`Arquitectura: ${problems.length} dependencia(s) no permitida(s).\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log('Arquitectura: dependencias en orden.')
