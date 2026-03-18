/**
 * Types pour les features GeoJSON
 */
export interface GeoJsonFeature {
  type: 'Feature';
  properties: Record<string, any>;
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: number[][][] | number[][][][];
  };
}

export interface GeoJsonCollection {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

/**
 * Composable pour charger et manipuler les données GeoJSON
 * Utilise les routes serveur /api/geojson/* pour le chargement
 */
export const useGeoJson = () => {
  /**
   * Charge le GeoJSON des départements
   */
  const fetchDepartementsGeoJson = () => {
    return useAsyncData<GeoJsonCollection>(
      'geojson-departements',
      () => $fetch('/api/geojson/departements'),
      {
        default: () => ({ type: 'FeatureCollection', features: [] }),
      }
    );
  };

  /**
   * Charge le GeoJSON des communes
   */
  const fetchCommunesGeoJson = () => {
    return useAsyncData<GeoJsonCollection>(
      'geojson-communes',
      () => $fetch('/api/geojson/communes'),
      {
        default: () => ({ type: 'FeatureCollection', features: [] }),
      }
    );
  };

  /**
   * Charge les deux GeoJSON en parallèle
   */
  const fetchAllGeoJson = async () => {
    const [depts, communes] = await Promise.all([
      fetchDepartementsGeoJson(),
      fetchCommunesGeoJson(),
    ]);

    return {
      departements: depts,
      communes: communes,
    };
  };

  /**
   * Calcule les bounds d'un feature GeoJSON
   */
  const getFeatureBounds = (feature: GeoJsonFeature): [[number, number], [number, number]] | null => {
    if (!feature?.geometry?.coordinates) return null;

    const coords = feature.geometry.type === 'MultiPolygon'
      ? feature.geometry.coordinates.flat(2)
      : feature.geometry.coordinates.flat(1);

    if (coords.length === 0) return null;

    const lats = coords.map((c: number[]) => c[1]);
    const lngs = coords.map((c: number[]) => c[0]);

    return [
      [Math.min(...lats), Math.min(...lngs)],
      [Math.max(...lats), Math.max(...lngs)]
    ];
  };

  return {
    fetchDepartementsGeoJson,
    fetchCommunesGeoJson,
    fetchAllGeoJson,
    getFeatureBounds,
  };
};
