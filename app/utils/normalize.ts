/**
 * Normalise une chaîne pour le matching GeoJSON ↔ Directus
 * - Convertit en minuscules
 * - Supprime les accents
 * - Remplace les caractères non alphanumériques par des tirets
 * - Supprime les tirets en début et fin
 */
export const normalize = (s: string): string =>
  s
    .toLowerCase()
    .trim()
    .replace(/[àáâãä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[îïí]/g, 'i')
    .replace(/[ôõö]/g, 'o')
    .replace(/[ùûüú]/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
