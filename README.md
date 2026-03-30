# Election Benin

Plateforme citoyenne d'information électorale du Bénin.

Elle permet de suivre les élections, comprendre les enjeux locaux et accéder facilement aux informations utiles, dans une interface simple et accessible.

## Ce que propose la plateforme

- Consulter les élections et leurs informations principales
- Découvrir les profils des candidats
- Explorer la carte électorale (départements, communes, arrondissements)
- Lire les actualités liées au processus électoral
- Parcourir des documents utiles
- Suivre la publication des PV
- Signaler des incidents

## A qui s'adresse ce projet

- Citoyennes et citoyens
- Journalistes et observateurs
- Organisations de la société civile
- Personnes qui souhaitent vérifier et partager des informations fiables

## Vision

Rendre l'information électorale plus claire, plus ouverte et plus utile pour toutes et tous.

## Accès

Site public : https://election.blogueurs.bj

## 🚀 Technologies

- **[Nuxt 4](https://nuxt.com/)** - Framework Vue.js full-stack
- **[Directus](https://directus.io/)** - Headless CMS pour la gestion des contenus
- **[Nuxt UI](https://ui.nuxt.com/)** - Bibliothèque de composants UI
- **[Tailwind CSS](https://tailwindcss.com/)** - Framework CSS utility-first
- **[Leaflet](https://leafletjs.com/)** - Cartes interactives
- **[Chart.js](https://www.chartjs.org/)** - Visualisations de données
- **[Nuxt SEO](https://nuxtseo.com/)** - Optimisation SEO avancée
- **[VueUse](https://vueuse.org/)** - Collection d'utilitaires Vue

## 📋 Prérequis

- Node.js >= 22.0.0
- npm, pnpm, yarn ou bun

## 🛠️ Installation

```bash
# Cloner le repository
git clone <repository-url>
cd election-benin

# Installer les dépendances
npm install
# ou
pnpm install
# ou
bun install
```

## ⚙️ Configuration

Créer un fichier `.env` à la racine du projet avec la commande suivante :

```bash
cp .env.example .env
```

```env
# URL du CMS Directus
CMS_API_URL=https://votre-directus-url.com
CMS_API_KEY=votre-api-key

# URL publique du site (pour SEO et og:image)
NUXT_PUBLIC_SITE_URL=https://election.blogueurs.bj

# Google Analytics (optionnel)
NUXT_PUBLIC_GTAG_ID=G-XXXXXXXXXX

# Environment : production | development
NODE_ENV=production

# Features toggles 

# Feature Flags (true par défaut si absent)
# Mettre à false pour désactiver une section sans redéploiement
NUXT_PUBLIC_FEATURES_PVS=true
NUXT_PUBLIC_FEATURES_INCIDENTS=true
NUXT_PUBLIC_FEATURES_RESULTATS=false

```

## 🚦 Développement

Démarrer le serveur de développement sur `http://localhost:3000` :

```bash
npm run dev
# ou
pnpm dev
# ou
bun run dev
```

## 🏗️ Production

### Build

```bash
npm run build
# ou
pnpm build
# ou
bun run build
```

### Preview local

```bash
npm run preview
# ou
pnpm preview
# ou
bun run preview
```

## 📁 Structure du projet

```text
election-benin/
├── app/                  # Interface utilisateur (Nuxt App)
│   ├── components/       # Composants Vue réutilisables (LEI, stats, cards)
│   ├── composables/      # Logique métier et appels API (useNews, useElections)
│   └── pages/            # Routes de l'application (index, candidats, carte)
├── server/               # Couche backend (Nitro)
│   ├── api/              # Endpoints API (auth, news, sitemap, stats)
│   └── utils/            # Utilitaires serveur (client CMS, cache)
├── public/               # Fichiers statiques
│   └── geojson/          # Fichiers géo pour la carte électorale
├── scripts/              # Outils de traitement de la Liste Électorale Informatisée (LEI)
│   ├── generate_seed.py  # Extraction et transformation de l'Excel source en JSON
│   └── import_to_directus.mjs # Injection des données transformées dans le CMS
├── seed/                 # Fichiers JSON générés prêts pour l'import
├── docs/                 # Documentation fonctionnelle et technique
└── nuxt.config.ts        # Configuration principale de la plateforme
```

## 🤝 Guide de contribution

Pour contribuer à ce projet, veuillez consulter notre [Guide de Contribution](CONTRIBUTING.md).

## Licence
Ce projet est sous licence GNU General Public License v3.0. Voir le fichier [LICENSE](LICENSE) pour plus de détails.
## Contact

Pour toute question ou demande, contacter l'équipe VPSN / Blogueurs du Bénin.
