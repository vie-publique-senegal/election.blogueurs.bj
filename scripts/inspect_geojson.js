#!/usr/bin/env node
/**
 * inspect_geojson.js
 * Usage: node inspect_geojson.js departements.geojson
 *        node inspect_geojson.js communes.geojson
 *
 * Affiche toutes les propriétés du 1er feature + un tableau des 5 premiers
 * pour identifier quelle propriété contient le nom géographique.
 */
const fs = require('fs');
const path = require('path');

const file = process.argv[2];
if (!file) { console.error('Usage: node inspect_geojson.js <file.geojson>'); process.exit(1); }

const geojson = JSON.parse(fs.readFileSync(file, 'utf-8'));
const features = geojson.features || geojson;

console.log(`\n=== ${path.basename(file)} — ${features.length} features ===\n`);

// Toutes les propriétés du 1er feature
const first = features[0].properties;
console.log('Propriétés disponibles (feature[0]):');
Object.entries(first).forEach(([k, v]) => {
  console.log(`  ${k.padEnd(25)} = ${JSON.stringify(v)}`);
});

// Tableau des 5 premiers: toutes les props string/number courts
const strProps = Object.keys(first).filter(k => typeof first[k] === 'string' || typeof first[k] === 'number');
console.log(`\nAperçu 5 premiers features (${strProps.slice(0,6).join(' | ')}):`);
features.slice(0, 5).forEach((f, i) => {
  const vals = strProps.slice(0,6).map(k => String(f.properties[k] ?? '').padEnd(20));
  console.log(`  [${i}] ${vals.join(' | ')}`);
});

// Candidate: propriété dont les valeurs matchent ALIBORI, ATACORA, etc.
const beninDepts = ['alibori','atacora','atlantique','borgou','collines','couffo','donga','littoral','mono','oueme','plateau','zou'];
console.log('\n--- Candidats pour le nom département (test valeurs Bénin) ---');
strProps.forEach(k => {
  const vals = features.slice(0,12).map(f => String(f.properties[k] || '').toLowerCase().trim());
  const hits = vals.filter(v => beninDepts.some(d => v.includes(d)));
  if (hits.length >= 2) console.log(`  ✓  "${k}" — matches: ${hits.slice(0,4).join(', ')}`);
});
