# Déploiement sur Coolify avec Nixpacks

## Prérequis

- Un compte [Coolify](https://coolify.io) (self-hosted ou cloud)
- Un dépôt Git (GitHub, GitLab, Gitea…)
- Une instance Directus accessible en production
- Node.js ≥ 22 (géré automatiquement par Nixpacks)

---

## 1. Configurer les variables d'environnement

Dans Coolify → votre application → **Environment Variables**, ajouter :

| Variable | Valeur | Description |
|---|---|---|
| `CMS_API_URL` | `https://cms.example.com` | URL Directus (sans slash final) |
| `CMS_API_KEY` | `*****` | Token de service Directus |
| `CMS_API_URL_ASSETS` | `https://cms.example.com/assets` | URL des assets Directus |
| `NUXT_PUBLIC_SITE_URL` | `https://elections.example.com` | URL publique du site |
| `NODE_ENV` | `production` | Toujours `production` |
| `NUXT_PUBLIC_GTAG_ID` | `G-XXXXXXXXXX` | Google Analytics 4 (optionnel) |
| `NUXT_PUBLIC_CARTO_KEY` | `cb1_…` | Clé CARTO Basemaps du fond de carte, autorisée pour le domaine du site ([détails](docs/CARTE_LEI_IMPLEMENTATION.md#fond-de-carte-carto-et-clé-api)) |
| `NUXT_PUBLIC_MAINTENANCE_MODE` | `false` | `true` redirige le site vers `/maintenance` |
| `NUXT_PUBLIC_FEATURES_PVS` | `true` | Section PV ([feature flags](docs/feature-flags.md)) |
| `NUXT_PUBLIC_FEATURES_INCIDENTS` | `true` | Section signalements |
| `NUXT_PUBLIC_FEATURES_RESULTATS` | `false` | Section résultats (non implémentée) |

> **Token Directus** : Directus → Paramètres → Tokens d'accès → créer un token de service avec la lecture sur les collections utilisées par le site, la création sur `incident_reports` et `directus_files` (signalements), et **aucune lecture** sur `incident_reports`. Détail : [docs/REPLICATION.md § 9](docs/REPLICATION.md#9-initialiser-un-environnement-indépendant).

---

## 2. Paramètres de build dans Coolify

### Build Pack
Sélectionner **Nixpacks** (détection automatique via `nixpacks.toml`).

### Paramètres recommandés

| Paramètre | Valeur |
|---|---|
| Build Command | *(laisser vide — défini dans nixpacks.toml)* |
| Start Command | *(laisser vide — défini dans nixpacks.toml)* |
| Port | `3000` |
| Health Check Path | `/` |

Le fichier `nixpacks.toml` à la racine du projet configure automatiquement :
- Node.js 22
- `npm ci` + `npm run build`
- Démarrage via `node .output/server/index.mjs`

---

## 3. Déploiement

1. Dans Coolify, créer une nouvelle **Application** → **Git Repository**
2. Sélectionner le dépôt et la branche `master`
3. Build pack → **Nixpacks**
4. Renseigner les variables d'environnement
5. Cliquer sur **Deploy**

Le build prend quelques minutes (installation des dépendances + build Nuxt SSR).

---

## 4. Notes importantes

### Cache Nitro
- En **développement** (`NODE_ENV=development` ou `nuxt dev`) : le cache est désactivé automatiquement — les réponses API sont toujours fraîches.
- En **production** : le cache est actif avec les TTL configurés par route :
  - Stats : 30 minutes
  - Candidats : 1 heure
  - Élections : 1 heure
  - News : 5 minutes
  - Documents : 1 heure

Pour **purger le cache production**, redémarrer le container via Coolify → Restart.

### Proxy des assets Directus
Le serveur Nuxt proxifie les assets Directus via `/cms/**` → `${CMS_API_URL}/assets/**`.
Vérifier que `CMS_API_URL` est accessible depuis le réseau du container Coolify.

### HTTPS
Coolify gère automatiquement les certificats Let's Encrypt. S'assurer de définir le domaine dans **Settings → Domains**.

---

## 5. Vérification post-déploiement

```bash
# Health check
curl https://elections.example.com/

# Test API stats
curl https://elections.example.com/api/stats

# Test API élections
curl https://elections.example.com/api/elections
```

Les réponses API doivent retourner du JSON avec des données valides (non vides).

---

## 6. Résolution de problèmes fréquents

| Symptôme | Cause probable | Solution |
|---|---|---|
| Stats à `0` | Aucun item publié dans Directus | Publier des items ou vérifier le token |
| Images cassées | `CMS_API_URL_ASSETS` incorrect | Vérifier l'URL et la connectivité réseau |
| Erreur 500 sur `/api/*` | Token Directus invalide ou expiré | Régénérer le token dans Directus |
| Build échoue | Version Node incompatible | `nixpacks.toml` force Node 22 — vérifier les logs |
| Page blanche après déploiement | Variable `CMS_API_URL` manquante | Vérifier les env vars dans Coolify |
| Carte avec « API KEY REQUIRED » ou fond gris vide | `NUXT_PUBLIC_CARTO_KEY` absente, ou domaine non autorisé pour la clé | Ajouter la variable et redémarrer ; vérifier les domaines autorisés dans le tableau de bord CARTO |
