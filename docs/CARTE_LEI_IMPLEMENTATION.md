# Carte LEI Bénin — Documentation d'implémentation

## Vue d'ensemble

Cette documentation décrit l'implémentation de la carte électorale interactive du Bénin basée sur les données de la Liste Électorale Informatisée (LEI) 2026.

## Architecture

### Structure des fichiers

```
election-benin/
├── app/
│   ├── components/lei/
│   │   └── LeiCarteBeninInteractive.vue    # Carte Leaflet interactive
│   ├── composables/
│   │   ├── useLeiGeo.ts                    # Composable pour les données LEI
│   │   └── useGeoJson.ts                   # Composable pour les GeoJSON
│   ├── pages/carte-electorale/
│   │   ├── index.vue                       # Page carte nationale
│   │   ├── commune/[slug].vue              # Page détail commune
│   │   └── departement/[slug].vue          # Page détail département
│   └── utils/
│       └── normalize.ts                    # Fonction de normalisation des slugs
├── scripts/                                # Scripts utilitaires
│   ├── generate_seed.py                    # Script de génération des données
│   ├── import_to_directus.mjs              # Script d'import Directus
│   └── inspect_geojson.js                  # Script d'inspection GeoJSON
├── server/api/
│   ├── lei/                                # API données électorales
│   │   ├── arrondissements.get.ts
│   │   ├── communes.get.ts
│   │   ├── commune/[slug].get.ts
│   │   ├── departements.get.ts
│   │   ├── departement/[slug].get.ts
│   │   └── villages.get.ts
│   └── geojson/                            # API GeoJSON
│       ├── departements.get.ts
│       └── communes.get.ts
├── public/geojson/
│   ├── departements.geojson                # Géométries des 12 départements
│   └── communes.geojson                    # Géométries des 77 communes
└── seed/                                   # Données générées pour import
    ├── lei_departements.json
    ├── lei_communes.json
    ├── lei_arrondissements.json
    └── lei_villages_quartiers.json
```

---

## Processus de traitement et d'import des données

### 1. Source des données

Le fichier source est `STATS_LEI_2026 09 12 2025.xlsx` qui contient les statistiques de la Liste Électorale Informatisée avec :
- **7 834 608 électeurs** inscrits
- **12 départements**
- **77 communes**
- **546 arrondissements**
- **5 296 villages/quartiers**

### 2. Génération des fichiers seed (Python)

Le script `scripts/generate_seed.py` lit le fichier Excel et génère 4 fichiers JSON :

```bash
# Installation des dépendances
pip install openpyxl pandas

# Exécution du script (depuis la racine du projet)
PYTHONIOENCODING=utf-8 python scripts/generate_seed.py
```

Le script effectue :
- Lecture de chaque feuille du fichier Excel
- Agrégation des statistiques par niveau hiérarchique
- Normalisation des slugs avec la fonction `normalize()`
- Calcul des compteurs (nb_commune, nb_arrondissement, etc.)
- Export en JSON avec encodage UTF-8

**Fichiers générés :**
| Fichier | Enregistrements | Description |
|---------|-----------------|-------------|
| `seed/lei_departements.json` | 12 | Départements avec stats agrégées |
| `seed/lei_communes.json` | 77 | Communes avec stats |
| `seed/lei_arrondissements.json` | 546 | Arrondissements |
| `seed/lei_villages_quartiers.json` | 5 296 | Villages/quartiers (niveau le plus fin) |

### 3. Import dans Directus (Node.js)

Le script `scripts/import_to_directus.mjs` importe les données dans les collections Directus :

```bash
# Depuis la racine du projet
CMS_API_URL=https://votre-directus.com CMS_API_KEY=votre-token node scripts/import_to_directus.mjs
```

Le script :
1. Se connecte à Directus avec un token API
2. Importe les données dans l'ordre : départements → communes → arrondissements → villages
3. Gère les relations FK entre collections

**Variables d'environnement requises :**
```bash
CMS_API_URL=https://votre-directus.com  # URL de l'instance Directus
CMS_API_KEY=votre-token-api             # Token d'accès API (généré dans Directus > Settings > Access Tokens)
```

### 4. Configuration des permissions Directus

Après l'import, configurer les permissions publiques :
1. Aller dans **Settings > Roles & Permissions > Public**
2. Pour chaque collection `lei_*`, activer **Read** avec accès à tous les champs

---

## Collections Directus

### `lei_departements` (12 enregistrements)

| Champ | Type | Description |
|-------|------|-------------|
| `id` | uuid | Identifiant unique |
| `nom` | string | Nom du département (ex: "Alibori") |
| `slug` | string | Slug normalisé (ex: "alibori") |
| `inscrits` | integer | Nombre total d'électeurs inscrits |
| `hommes` | integer | Nombre d'électeurs masculins |
| `femmes` | integer | Nombre de femmes |
| `nb_pv` | integer | Nombre de bureaux de vote |
| `nb_cv` | integer | Nombre de centres de vote |
| `nb_commune` | integer | Nombre de communes |
| `nb_arrondissement` | integer | Nombre d'arrondissements |
| `nb_villages_quartiers` | integer | Nombre de villages/quartiers |
| `status` | string | Statut de publication |

### `lei_communes` (77 enregistrements)

| Champ | Type | Description |
|-------|------|-------------|
| `id` | uuid | Identifiant unique |
| `nom` | string | Nom de la commune |
| `slug` | string | Slug normalisé |
| `departement` | FK | Référence vers `lei_departements` |
| `departement_slug` | string | Slug dénormalisé du département parent |
| `inscrits` | integer | Nombre d'inscrits |
| `hommes` | integer | Hommes inscrits |
| `femmes` | integer | Femmes inscrites |
| `nb_pv` | integer | Bureaux de vote |
| `nb_cv` | integer | Centres de vote |
| `nb_arrondissement` | integer | Arrondissements |
| `nb_villages_quartiers` | integer | Villages/quartiers |

### `lei_arrondissements` (546 enregistrements)

| Champ | Type | Description |
|-------|------|-------------|
| `id` | uuid | Identifiant unique |
| `nom` | string | Nom de l'arrondissement |
| `slug` | string | Slug normalisé |
| `commune` | FK | Référence vers `lei_communes` |
| `commune_slug` | string | Slug dénormalisé de la commune |
| `departement_slug` | string | Slug dénormalisé du département |
| `inscrits` | integer | Nombre d'inscrits |
| `hommes` | integer | Hommes inscrits |
| `femmes` | integer | Femmes inscrites |
| `nb_pv` | integer | Bureaux de vote |
| `nb_cv` | integer | Centres de vote |
| `nb_villages_quartiers` | integer | Villages/quartiers |

### `lei_villages_quartiers` (5 296 enregistrements)

| Champ | Type | Description |
|-------|------|-------------|
| `id` | uuid | Identifiant unique |
| `nom` | string | Nom du village/quartier |
| `slug` | string | Slug normalisé |
| `arrondissement` | FK | Référence vers `lei_arrondissements` |
| `arrondissement_slug` | string | Slug de l'arrondissement |
| `commune_slug` | string | Slug de la commune |
| `departement_slug` | string | Slug du département |
| `inscrits` | integer | Nombre d'inscrits |
| `hommes` | integer | Hommes inscrits |
| `femmes` | integer | Femmes inscrites |
| `nb_pv` | integer | Bureaux de vote |
| `nb_cv` | integer | Centres de vote |

---

## Routes API

### Données LEI

| Route | Description |
|-------|-------------|
| `GET /api/lei/departements` | Liste des 12 départements avec statistiques |
| `GET /api/lei/communes` | Liste des communes (filtre: `departement_slug`) |
| `GET /api/lei/commune/:slug` | Détails d'une commune |
| `GET /api/lei/departement/:slug` | Détails d'un département |
| `GET /api/lei/arrondissements` | Arrondissements (filtres: `commune_slug`, `departement_slug`) |
| `GET /api/lei/villages` | Villages d'un arrondissement (requis: `commune_slug`, `arrondissement_slug`) |

### GeoJSON

| Route | Description |
|-------|-------------|
| `GET /api/geojson/departements` | GeoJSON des départements (avec cache serveur) |
| `GET /api/geojson/communes` | GeoJSON des communes (avec cache serveur) |

---

## Composables

### `useLeiGeo`

Composable pour récupérer les données LEI depuis l'API :

```typescript
const {
  fetchDepartements,        // Récupère tous les départements
  fetchCommunes,            // Récupère les communes (filtre optionnel)
  fetchCommuneBySlug,       // Récupère une commune par slug
  fetchDepartementBySlug,   // Récupère un département par slug
  fetchArrondissements,     // Récupère les arrondissements d'une commune
  fetchVillages,            // Récupère les villages (lazy load)
  percentFemmes,            // Calcule le % de femmes
  formatNumber,             // Formate un nombre (séparateur français)
} = useLeiGeo();
```

### `useGeoJson`

Composable pour charger les données GeoJSON :

```typescript
const {
  fetchDepartementsGeoJson,  // Charge les départements GeoJSON
  fetchCommunesGeoJson,      // Charge les communes GeoJSON
  fetchAllGeoJson,           // Charge les deux en parallèle
  getFeatureBounds,          // Calcule les bounds d'un feature
} = useGeoJson();
```

---

## Matching GeoJSON ↔ Directus

### Normalisation des slugs

```typescript
// utils/normalize.ts
export const normalize = (s: string): string =>
  s.toLowerCase().trim()
    .replace(/[àáâãä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[îïí]/g, 'i')
    .replace(/[ôõö]/g, 'o')
    .replace(/[ùûüú]/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
```

### Propriétés GeoJSON

- `NAME_1` : nom du département
- `NAME_2` : nom de la commune

### Mapping des différences de noms

Certains noms diffèrent entre le GeoJSON et les données Directus :

**Départements :**
| Directus | GeoJSON normalisé |
|----------|-------------------|
| `atacora` | `atakora` |
| `couffo` | `kouffo` |

**Communes :**
| Directus | GeoJSON normalisé |
|----------|-------------------|
| `ouassa-pehunco` | `pehunco` |
| `toukountouna` | `toucountouna` |
| `klouekanmey` | `klouekanme` |
| `seme-podji` | `seme-kpodji` |
| `djougou` | `djougourural` / `djougouurbain` |

Ces mappings sont gérés dans le composant `LeiCarteBeninInteractive.vue` via les fonctions :
- `toGeoJsonDeptSlug()` / `toDirectusDeptSlug()`
- `toGeoJsonCommuneSlug()` / `toDirectusCommuneSlug()`

---

## Fonctionnalités de la carte

### Vue nationale
- Affichage des 12 départements avec couleurs distinctes
- Labels permanents au centre de chaque département
- Légende interactive (clic pour sélectionner un département)
- Tooltip au survol avec effet de highlight

### Vue département (drill-down)
- Zoom automatique sur le département sélectionné
- Affichage des communes avec couleurs distinctes
- Labels permanents pour chaque commune
- Breadcrumb avec retour à la vue nationale
- Légende des communes

### Popup commune
- **Desktop** : panneau latéral à droite avec animation slide-in
- **Mobile** : bottom sheet avec animation slide-up et backdrop
- Statistiques : inscrits, répartition H/F, bureaux de vote
- Bouton CTA vers la page détail

### Page détail commune
- Header avec statistiques globales
- Tableau des arrondissements triable et filtrable
- Expand row pour voir les villages (lazy load)

---

## Fond de carte CARTO et clé API

Le fond de carte (tuiles `light_all` / `dark_all` de `basemaps.cartocdn.com`) est fourni par CARTO. **Depuis le 25 septembre 2026, CARTO ne sert plus ces tuiles sans clé API** : sans clé, chaque tuile est remplacée par une image « API KEY REQUIRED ». Les contours des départements et communes (GeoJSON) restent visibles, seul le fond disparaît.

### Fonctionnement

- La clé est lue depuis `NUXT_PUBLIC_CARTO_KEY` (`runtimeConfig.public.cartoKey` dans `nuxt.config.ts`).
- `LeiCarteBeninInteractive.vue` l'ajoute à chaque URL de tuile : `…/{z}/{x}/{y}{r}.png?key=…`.
- Si la variable est vide, les tuiles sont demandées sans clé (et CARTO renvoie le message ci-dessus).

### Clé publique, protégée par domaine

La clé figure dans chaque URL de tuile : elle est **visible par tout visiteur** et ne peut pas être cachée. Elle est protégée par une **restriction de domaine (Referer)** configurée dans le tableau de bord CARTO (dashboard.basemaps.carto.com). Une requête depuis un domaine non autorisé reçoit une erreur 403.

| Environnement | Clé | Domaines autorisés |
|---------------|-----|--------------------|
| Production et staging | clé du site | `election.blogueurs.bj`, `benin.vpsn.cloud` |
| Développement local | clé séparée | `localhost` (CARTO impose une clé dédiée pour localhost / 127.0.0.1) |

Pour un nouveau domaine (réplication, nouvel environnement), l'ajouter à la clé dans le tableau de bord CARTO, ou créer une nouvelle clé.

### Obtenir une clé

Sur carto.com/basemaps/apikey : e-mail, organisation, type de projet (non commercial : gratuit jusqu'à 5 millions de requêtes par mois), description du projet et domaines autorisés. La clé est envoyée par e-mail.

### Attribution obligatoire

Les conditions de CARTO imposent de garder visible « © OpenStreetMap contributors, © CARTO ». La carte affiche donc le contrôle d'attribution Leaflet (`attributionControl: true`) en bas à droite.

### Diagnostic

| Symptôme | Cause |
|----------|-------|
| Tuiles « API KEY REQUIRED » | Variable `NUXT_PUBLIC_CARTO_KEY` absente ou vide |
| Fond gris uni, tuiles en erreur 403 | Clé non autorisée pour ce domaine (ex. clé de production utilisée sur localhost) |
| Changement de clé sans effet | Le serveur n'a pas été redémarré après modification de la variable |

---

## Performance

- **GeoJSON** : chargé via routes serveur avec cache static
- **Données LEI** : chargées via `useAsyncData` avec cache Nuxt
- **Villages** : lazy load à la demande (expand row)
- **Couleurs** : pré-calculées au changement de département

---

## Dépendances

| Package | Usage |
|---------|-------|
| `@nuxtjs/leaflet` | Cartes Leaflet pour Nuxt 3 |
| `@directus/sdk` | SDK Directus pour les requêtes API |
| `@nuxt/ui` | Composants UI (boutons, icônes, inputs) |

---

## Commandes utiles

```bash
# Régénérer les fichiers seed (depuis la racine du projet)
PYTHONIOENCODING=utf-8 python scripts/generate_seed.py

# Importer dans Directus
CMS_API_URL=https://votre-directus.com CMS_API_KEY=xxx node scripts/import_to_directus.mjs

# Vérifier les stats
node -e "console.log(require('./seed/lei_departements.json').reduce((s,d) => s + d.inscrits, 0))"
# → 7834608

# Inspecter un fichier GeoJSON (chemin du fichier obligatoire)
node scripts/inspect_geojson.js public/geojson/departements.geojson

# Lancer le serveur de développement
npm run dev
```

> **Points connus** : en l'état, `import_to_directus.mjs` échoue (`URL is not a constructor`) et
> `inspect_geojson.js` échoue (`require is not defined`, le projet étant en ES modules). Les
> identifiants des collections `lei_*` sont des **entiers** fournis par les fichiers seed (et non
> des UUID). Détails et corrections proposées : [REPLICATION.md § 7](REPLICATION.md#7-scripts-dimportation).
