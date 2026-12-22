# Plateforme électorale citoyenne du Bénin

Code source de **[election.blogueurs.bj](https://election.blogueurs.bj)**, le portail citoyen d'information électorale du Bénin.

La plateforme permet de suivre les élections, de découvrir les candidats, d'explorer la carte électorale issue de la Liste Électorale Informatisée (LEI) et d'accéder aux documents officiels, dans une interface simple et accessible.

- Site public : <https://election.blogueurs.bj>
- Dépôt : <https://github.com/vie-publique-senegal/election.blogueurs.bj>
- Licence : [GNU AGPL v3](LICENSE)

## Origine et partenariat

Cette plateforme est une **adaptation de la plateforme électorale de [Vie Publique Sénégal](https://www.vie-publique.sn/elections-senegal)**, réalisée avec l'**Association des Blogueurs du Bénin** pour l'élection présidentielle béninoise de 2026.

- Dépôt d'origine (Sénégal) : <https://github.com/vie-publique-senegal/vie-publique.sn>
- Ce qui a été repris, adapté ou ajouté pour le Bénin : [docs/REPLICATION.md](docs/REPLICATION.md)

### Soutien

> Ce site web a été conçu avec le soutien financier du Election Civic Tech Fund de AfricTivistes. Son contenu relève de la seule responsabilité de l'Association des Blogueurs du Bénin et ne reflète pas nécessairement les opinions de AfricTivistes. Ce fonds est mené dans le cadre des projets AHEAD Africa et Digitalise Youth.

Projet du Fonds : *Vigilant Civic Voice* ([fiche du projet](https://electioncivictechfund.africtivistes.com/fr/projects/2)).

## À qui s'adresse ce projet

- Citoyennes et citoyens
- Journalistes et observateurs
- Organisations de la société civile
- Équipes qui souhaitent réutiliser la plateforme pour un autre scrutin ou un autre pays

## Fonctionnalités

| Fonctionnalité | Route | État |
| --- | --- | --- |
| Accueil (chiffres clés, actualités, partenaires) | `/` | Disponible |
| Élections et fiche par élection | `/elections`, `/elections/[slug]` | Disponible |
| Candidats par élection (listes, tickets, fiches) | `/[slugElection]/candidats/...` | Disponible |
| Carte électorale LEI : départements, communes, arrondissements, villages/quartiers | `/carte-electorale/...` | Disponible |
| Circonscriptions électorales | `/carte-electorale/circonscriptions` | Disponible (données à saisir dans Directus) |
| Actualités | `/actualites` | Disponible |
| Documents officiels | `/documents` | Disponible |
| Guide électoral (articles et vidéos, filtrables par langue : français, fon, bariba, fulfulde, yoruba) | `/guide-electoral` | Disponible |
| Pages institutionnelles gérées dans le CMS | `/a-propos`, `/confidentialite`, `/mentions-legales` | Disponible |
| Publication de photos de PV par des observateurs authentifiés | `/pvs` | Feature flag `pvs` (activé par défaut) ; dépôt ouvert seulement si une élection a `pv_upload_active = true` |
| Signalement d'incidents électoraux | `/signalements` | Feature flag `incidents` (activé par défaut) |
| Résultats | — | **Non implémenté** : le flag `resultats` existe (désactivé) mais aucune page n'y est branchée |
| Mode maintenance | `/maintenance` | Variable `NUXT_PUBLIC_MAINTENANCE_MODE` |

Les feature flags masquent les liens de navigation. Ils ne bloquent pas l'accès direct aux routes : voir [docs/feature-flags.md](docs/feature-flags.md).

## Technologies

- **[Nuxt 4](https://nuxt.com/)** : framework Vue.js full-stack (rendu serveur, couche API Nitro)
- **[Directus](https://directus.io/)** : CMS headless, source de toutes les données
- **[Nuxt UI](https://ui.nuxt.com/)** et **[Tailwind CSS](https://tailwindcss.com/)** : interface
- **[Leaflet](https://leafletjs.com/)** : carte électorale interactive
- **[Chart.js](https://www.chartjs.org/)** et **[D3](https://d3js.org/)** : visualisations
- **[Nuxt SEO](https://nuxtseo.com/)** : sitemap, robots, Schema.org, images Open Graph
- **[VueUse](https://vueuse.org/)** : utilitaires Vue

Le navigateur n'appelle jamais Directus directement : les routes `server/api/**` interrogent le CMS avec un jeton de service et mettent les réponses en cache.

## Prérequis

- **Node.js ≥ 22** (champ `engines` de `package.json` ; Nixpacks utilise Node 22 en production ; build vérifié avec Node 24)
- **npm** : c'est le seul gestionnaire de paquets pris en charge. Le dépôt fournit uniquement `package-lock.json`, et `.npmrc` active `legacy-peer-deps`. pnpm, yarn et bun ne sont pas testés.
- Une instance **Directus** contenant le schéma décrit dans [docs/REPLICATION.md](docs/REPLICATION.md)
- Optionnel, pour régénérer les données LEI : **Python 3** avec `pandas` et `openpyxl`

## Installation

```bash
git clone https://github.com/vie-publique-senegal/election.blogueurs.bj.git
cd election.blogueurs.bj
npm ci
cp .env.example .env   # puis renseigner les valeurs
```

## Configuration

Toutes les variables sont listées dans [.env.example](.env.example) avec des valeurs fictives. Ne versionnez jamais le fichier `.env` (il est ignoré par Git).

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `CMS_API_URL` | Oui | URL de Directus, sans barre oblique finale |
| `CMS_API_KEY` | Oui | Jeton de service Directus (lecture des collections, création des signalements et des fichiers associés) |
| `CMS_API_URL_ASSETS` | Recommandé | URL des assets Directus (`CMS_API_URL` + `/assets`) |
| `NUXT_PUBLIC_SITE_URL` | Recommandé | URL publique du site (canonical, sitemap, Open Graph) |
| `NUXT_PUBLIC_GTAG_ID` | Non | Identifiant Google Analytics 4, chargé seulement en production ([docs/google-analytics.md](docs/google-analytics.md)) |
| `NUXT_PUBLIC_CARTO_KEY` | Oui (carte) | Clé CARTO Basemaps pour le fond de la carte électorale. Sans elle, la carte affiche « API KEY REQUIRED » ([docs/CARTE_LEI_IMPLEMENTATION.md](docs/CARTE_LEI_IMPLEMENTATION.md#fond-de-carte-carto-et-clé-api)) |
| `NUXT_PUBLIC_MAINTENANCE_MODE` | Non | `true` redirige tout le site vers `/maintenance` |
| `NUXT_PUBLIC_FEATURES_PVS` | Non | Section PV (défaut `true`) |
| `NUXT_PUBLIC_FEATURES_INCIDENTS` | Non | Section signalements (défaut `true`) |
| `NUXT_PUBLIC_FEATURES_RESULTATS` | Non | Section résultats, non implémentée (défaut `false`) |
| `NODE_ENV` | Non | `production` ou `development` |

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement sur <http://localhost:3000> |
| `npm run build` | Build de production dans `.output/` |
| `npm run preview` | Prévisualisation locale du build |
| `node .output/server/index.mjs` | Démarrage du serveur de production (utilisé par Nixpacks) |
| `npm run generate` | Génération statique (non utilisée en production : le site dépend de routes serveur) |

Sans instance Directus joignable, le build réussit mais les pages restent vides ou renvoient des erreurs d'API.

## Données électorales

Les statistiques de la **Liste Électorale Informatisée 2026** (12 départements, 77 communes, 546 arrondissements, 5 296 villages et quartiers, 7 834 608 inscrits) sont versionnées sous forme d'agrégats dans [`seed/`](seed/). Elles ne contiennent aucune donnée nominative d'électeur.

Chaîne de traitement : fichier Excel source (non versionné) → `scripts/generate_seed.py` → `seed/*.json` → `scripts/import_to_directus.mjs` → Directus. Voir [docs/CARTE_LEI_IMPLEMENTATION.md](docs/CARTE_LEI_IMPLEMENTATION.md) et les [points connus des scripts](docs/REPLICATION.md#7-scripts-dimportation).

Les contours des départements et des communes sont dans [`public/geojson/`](public/geojson/). Ils proviennent d'une source tierce et ne relèvent pas de l'AGPL : voir [docs/REPLICATION.md](docs/REPLICATION.md#5-découpage-administratif-et-données-géographiques).

## Déploiement

Le déploiement de production utilise Coolify et Nixpacks (`nixpacks.toml` : Node 22, `npm ci`, `npm run build`, `node .output/server/index.mjs`). Procédure complète : [DEPLOY.md](DEPLOY.md).

## Structure du projet

```text
election.blogueurs.bj/
├── app/
│   ├── components/       # Composants Vue (carte LEI, cartes, modales PV et incidents, OG image)
│   ├── composables/      # Accès aux données et logique (useElections, useLeiGeo, useFeatureFlags…)
│   ├── layouts/          # Mise en page (navigation, pied de page)
│   ├── middleware/       # Mode maintenance
│   ├── pages/            # Routes de l'application
│   └── providers/        # Fournisseur d'images CMS pour @nuxt/image
├── server/
│   ├── api/              # Endpoints Nitro (auth, élections, LEI, PV, incidents, sitemap…)
│   ├── routes/cms/       # Proxy des assets Directus (/cms/**)
│   └── utils/            # Client Directus, cache, gestion d'erreurs
├── public/geojson/       # Contours des départements et communes
├── scripts/              # Traitement et import de la LEI, inspection GeoJSON
├── seed/                 # Agrégats LEI au format JSON, prêts pour l'import
├── docs/                 # Documentation fonctionnelle et technique
├── archi.drawio          # Schéma d'architecture (draw.io)
├── nixpacks.toml         # Build et démarrage en production
└── nuxt.config.ts        # Configuration (modules, SEO, cache, feature flags)
```

## Documentation

Dans ce dépôt :

| Document | Contenu |
| --- | --- |
| [docs/REPLICATION.md](docs/REPLICATION.md) | Méthodologie de réplication : reprise depuis le Sénégal, contexte béninois, données, modèle Directus, mise en place d'un environnement indépendant, enseignements |
| [docs/CARTE_LEI_IMPLEMENTATION.md](docs/CARTE_LEI_IMPLEMENTATION.md) | Carte électorale, collections `lei_*`, import de la LEI, correspondance GeoJSON ↔ Directus |
| [docs/pvs-upload.md](docs/pvs-upload.md) | Dépôt de photos de PV par les observateurs |
| [docs/guide-electoral.md](docs/guide-electoral.md) | Collection du guide électoral et règles d'affichage |
| [docs/feature-flags.md](docs/feature-flags.md) | Activation et désactivation des rubriques |
| [docs/seo.md](docs/seo.md) | Référencement, sitemap, Schema.org, images Open Graph |
| [docs/google-analytics.md](docs/google-analytics.md) | Mesure d'audience |
| [DEPLOY.md](DEPLOY.md) | Déploiement sur Coolify avec Nixpacks |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Processus de contribution et conventions de commit |
| [docs/PLAN-ACTIONS.md](docs/PLAN-ACTIONS.md) | Corrections et améliorations restant à faire après l'audit open source |

Documentation externe :

- [Guide de saisie des données électorales AB Bénin](https://docs.google.com/document/d/1EIxvrhtQaRh96IpUUSz4QJu_v8BCrUP4/edit) : saisie dans Directus, collection par collection, pour les personnes chargées du contenu
- [Guide de réplication de la plateforme électorale Vie Publique](https://github.com/vie-publique-senegal/vie-publique.sn/blob/develop/docs/modules/elections/replication-guide.md) : méthode générique, dans le dépôt d'origine
- Documentation du module électoral de Vie Publique : [modèle de données](https://github.com/vie-publique-senegal/vie-publique.sn/blob/develop/docs/modules/elections/elections-model.md), [ordre de saisie](https://github.com/vie-publique-senegal/vie-publique.sn/blob/develop/docs/modules/elections/elections-insertion.md), [géographie](https://github.com/vie-publique-senegal/vie-publique.sn/blob/develop/docs/modules/elections/elections-geographie.md), [dépôt de PV](https://github.com/vie-publique-senegal/vie-publique.sn/blob/develop/docs/modules/elections/pvs-upload-system.md)

## Contribuer

Consultez le [guide de contribution](CONTRIBUTING.md). Les branches de travail partent de `dev`.

## Licence

Le code est distribué sous **GNU Affero General Public License v3.0** (AGPL-3.0) : voir [LICENSE](LICENSE). C'est la licence retenue pour les deux plateformes, celle du Bénin et celle de Vie Publique Sénégal.

Toute version modifiée doit rester sous AGPL-3.0 et publier son code source, qu'elle soit distribuée ou seulement **mise en ligne** : une version modifiée hébergée comme site web doit offrir à ses visiteurs l'accès à son code source.

Les versions publiées avant le passage à l'AGPL-3.0 (décembre 2026) restent disponibles sous GPL-3.0.

Ne relèvent pas de cette licence :

- les **contours géographiques** de `public/geojson/`, soumis aux conditions de leur source d'origine ;
- les **contenus du CMS** (articles, documents, photos, fiches), qui ne sont pas inclus dans ce dépôt ;
- le **logo** de l'Association des Blogueurs du Bénin (`public/images/logo-abb.png`).

## Contact

Équipe Vie Publique Sénégal / Association des Blogueurs du Bénin :

- questions techniques et signalements de bugs : [issues GitHub](https://github.com/vie-publique-senegal/election.blogueurs.bj/issues) (ne publiez aucune information sensible dans une issue) ;
- Association des Blogueurs du Bénin : blogueursdubenin@gmail.com.
