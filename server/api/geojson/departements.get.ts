import { readFileSync } from 'fs';
import { join } from 'path';

let cachedGeoJson: any = null;

export default defineEventHandler(() => {
  // Cache pour éviter de relire le fichier à chaque requête
  if (!cachedGeoJson) {
    const filePath = join(process.cwd(), 'public', 'geojson', 'departements.geojson');
    const content = readFileSync(filePath, 'utf-8');
    cachedGeoJson = JSON.parse(content);
  }

  return cachedGeoJson;
});
