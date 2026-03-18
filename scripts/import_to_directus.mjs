/**
 * import_to_directus.mjs
 * Import les seed JSON dans Directus via l'API REST (createItems)
 *
 * Usage:
 *   CMS_API_URL=https://ton-directus.com CMS_API_KEY=xxx node import_to_directus.mjs
 *
 * Ordre IMPÉRATIF: depts → communes → arrondissements → villages
 * (respect des FK)
 */
import { createDirectus, rest, createItems, staticToken } from '@directus/sdk'
import { readFileSync } from 'fs'

const URL   = process.env.CMS_API_URL || 'http://localhost:8055'
const TOKEN = process.env.CMS_API_KEY

if (!TOKEN) { console.error('CMS_API_KEY manquant'); process.exit(1) }

const client = createDirectus(URL).with(staticToken(TOKEN)).with(rest())

async function importCollection(collection, file, batchSize = 100) {
  const data = JSON.parse(readFileSync(new URL(`../seed/${file}`, import.meta.url), 'utf-8'))
  console.log(`\n→ Import ${collection} (${data.length} lignes)...`)
  let done = 0
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize)
    await client.request(createItems(collection, batch))
    done += batch.length
    process.stdout.write(`\r   ${done}/${data.length}`)
  }
  console.log(`\n   ✓ ${collection} importé`)
}

await importCollection('lei_departements',      'lei_departements.json',      12)
await importCollection('lei_communes',           'lei_communes.json',          77)
await importCollection('lei_arrondissements',    'lei_arrondissements.json',   50)
await importCollection('lei_villages_quartiers', 'lei_villages_quartiers.json', 200)

console.log('\n✓ Import complet')
