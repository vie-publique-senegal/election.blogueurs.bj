# Feature Flags

Système permettant d'activer ou désactiver des fonctionnalités sans modifier ni redéployer le code.

## Architecture

```
nuxt.config.ts
  └── runtimeConfig.public.features  ← defaults (booléens)
        ↕  surchargés par
  Variables d'environnement           ← au runtime / déploiement
        ↓
  useFeatureFlags()                   ← point d'accès unique dans les composants
```

**Source unique de vérité** : `nuxt.config.ts` → `runtimeConfig.public.features`.

> **Note `nuxt prepare`** : après avoir modifié des flags dans `nuxt.config.ts`, relancer  
> `npx nuxi prepare` pour régénérer `.nuxt/types/runtime-config.d.ts` et éviter des erreurs TypeScript.

---

## Flags disponibles

| Flag | Default | Env var | Description |
|------|---------|---------|-------------|
| `pvs` | `true` | `NUXT_PUBLIC_FEATURES_PVS` | Section procès-verbaux |
| `incidents` | `true` | `NUXT_PUBLIC_FEATURES_INCIDENTS` | Section signalements |
| `resultats` | `false` | `NUXT_PUBLIC_FEATURES_RESULTATS` | Section résultats *(à venir)* |

---

## Modifier les defaults (code)

Éditer `nuxt.config.ts` → `runtimeConfig.public.features` :

```ts
// nuxt.config.ts
runtimeConfig: {
  public: {
    features: {
      pvs: false,       // désactiver les PVs
      resultats: true,  // activer les résultats
    },
  },
},
```

Puis régénérer les types :

```bash
npx nuxi prepare
```

---

## Surcharger via variable d'environnement (sans rebuild)

```bash
NUXT_PUBLIC_FEATURES_PVS=false
NUXT_PUBLIC_FEATURES_INCIDENTS=false
NUXT_PUBLIC_FEATURES_RESULTATS=true
```

Les variables sont lues au démarrage du serveur : après modification, redémarrer le conteneur (pas besoin de rebuild).

## Limites

- Les flags **masquent les liens et blocs d'interface** ; ils ne bloquent pas l'accès direct aux routes (`/pvs`, `/signalements`) ni aux endpoints API (`POST /api/incidents/create`, `POST /api/pvs/upload`). Le dépôt de PV reste en plus contrôlé côté serveur par `pv_upload_active` sur l'élection.
- `resultats` n'est branché sur aucun composant : aucune page de résultats n'existe à ce jour.

---

## Utiliser dans un composant

```vue
<script setup lang="ts">
const { flags, isEnabled } = useFeatureFlags()
</script>

<template>
  <NuxtLink v-if="isEnabled('pvs')" to="/pvs">PVs</NuxtLink>
  <NuxtLink v-if="isEnabled('resultats')" to="/resultats">Résultats</NuxtLink>
</template>
```

---

## Ajouter un nouveau flag

1. Ajouter dans `nuxt.config.ts` → `runtimeConfig.public.features`
2. Ajouter dans le type `FeatureFlags` de `app/composables/useFeatureFlags.ts`
3. Relancer `npx nuxi prepare`
4. Utiliser avec `isEnabled('monflag')` ou `flags.monflag`

La variable d'env correspondante sera automatiquement `NUXT_PUBLIC_FEATURES_MONFLAG`.

---

## Composants branchés

| Composant/Fichier | Flags utilisés |
|---|---|
| `app/components/BottomNav.vue` | `pvs`, `incidents` |
| `app/layouts/default.vue` | `pvs`, `incidents` |
| `app/pages/index.vue` | `incidents` |

