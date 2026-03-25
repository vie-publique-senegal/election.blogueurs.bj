# Google Analytics 4 (GA4)

Suivi d'audience via **Google Analytics 4** intégré avec le module `nuxt-gtag`.

## Architecture

```
NUXT_PUBLIC_GTAG_ID        ← variable d'env (Measurement ID)
        ↓
nuxt.config.ts → gtag {}   ← activation + identifiant
        ↓
nuxt-gtag (module)         ← injecte automatiquement le script GA4
        ↓
useGtag()                  ← composable disponible dans tous les composants
```

**Comportement par environnement :**

| Environnement | Script GA4 chargé ? |
|---|---|
| `production` | Oui — si `NUXT_PUBLIC_GTAG_ID` est défini |
| `development` | Non — jamais, même si l'ID est présent |

---

## Obtenir le Measurement ID

1. Aller sur [analytics.google.com](https://analytics.google.com)
2. **Admin** → sélectionner la propriété → **Flux de données**
3. Cliquer sur le flux web → copier l'**ID de mesure** (format `G-XXXXXXXXXX`)

---

## Configuration

### Variable d'environnement

```bash
# .env (production)
NUXT_PUBLIC_GTAG_ID=G-XXXXXXXXXX
```

La variable suit la convention Nuxt `NUXT_PUBLIC_` — elle est exposée côté client.

### nuxt.config.ts

```ts
gtag: {
  enabled: process.env.NODE_ENV === 'production',  // inactif en dev
  id: process.env.NUXT_PUBLIC_GTAG_ID,
},
```

---

## Ce qui est tracké automatiquement

`nuxt-gtag` active les événements suivants sans aucun code supplémentaire :

| Événement | Déclenchement |
|---|---|
| `page_view` | À chaque changement de route (navigation SPA incluse) |
| `session_start` | Début d'une nouvelle session utilisateur |
| `first_visit` | Première visite sur le site |

---

## Vérifier que ça fonctionne

### En préproduction / staging

Ajouter temporairement `process.env.NODE_ENV !== 'development'` au lieu de `=== 'production'` dans `nuxt.config.ts`, puis utiliser **GA4 > Rapports temps réel** pour vérifier les hits.

### En production

1. Déployer avec `NUXT_PUBLIC_GTAG_ID` défini
2. Visiter [election.blogueurs.bj](https://election.blogueurs.bj)
3. Dans GA4 : **Rapports > Temps réel** → vérifier la session active

---

## Désactiver Analytics

Pour désactiver complètement (ex. maintenance) : supprimer ou vider `NUXT_PUBLIC_GTAG_ID` dans l'environnement. Aucun script GA4 ne sera chargé.

---
