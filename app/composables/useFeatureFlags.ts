/**
 * useFeatureFlags — accès centralisé aux feature flags.
 *
 * Les flags sont définis dans nuxt.config.ts → runtimeConfig.public.features.
 * Ils peuvent être surchargés sans redéploiement via des variables d'env.
 * Voir docs/feature-flags.md pour la documentation complète.
 */

export type FeatureFlags = {
  pvs: boolean        // Section PVs (procès-verbaux)
  incidents: boolean  // Section signalements
  resultats: boolean  // Section résultats (à venir)
}

export function useFeatureFlags() {
  const { public: config } = useRuntimeConfig()
  const flags = config.features as unknown as FeatureFlags

  // Si le flag n'existe pas dans la config (ex: dev server avec ancienne config),
  // on considère la fonctionnalité comme activée par défaut.
  function isEnabled(flag: keyof FeatureFlags): boolean {
    const value = flags?.[flag]
    return value === undefined ? true : value === true
  }

  return { flags, isEnabled }
}
