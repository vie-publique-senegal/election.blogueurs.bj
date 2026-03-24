/**
 * useActiveElection
 *
 * Fournit le slug de l'élection « active » à travers toute l'application,
 * sans dépendre de `route.params.slugElection` (disponible uniquement dans
 * les pages `[slugElection]/**`).
 *
 * ### Ordre de priorité
 * 1. `route.params.slugElection`   — l'utilisateur est dans une page election
 * 2. `cachedSlug` (useState)       — dernière élection visitée pendant la session
 * 3. `defaultSlug`                 — première élection prioritaire de l'API
 *
 * ### Pourquoi useState ?
 * `useState` est le primitif de partage d'état de Nuxt :
 * - hydraté depuis le serveur (même valeur SSR → client)
 * - partagé entre tous les composants sans prop drilling
 * - réinitialisé à chaque nouvelle requête SSR (pas de fuite entre sessions)
 *
 * ### Usage
 * ```ts
 * // Dans n'importe quel composant ou layout :
 * const { activeElectionSlug } = useActiveElection()
 * const to = computed(() => `/${activeElectionSlug.value}/candidats`)
 * ```
 */

const ELECTION_STATUS_PRIORITY = [
  'ongoing',
  'campaign',
  'published',
  'registration',
  'scheduled',
] as const;

const normalizeSlug = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim();
  if (!normalized || normalized === 'undefined' || normalized === 'null') return undefined;
  return normalized;
};

export const useActiveElection = () => {
  // Partagé entre tous les composants du même rendu SSR / session SPA
  const cachedSlug = useState<string | undefined>('election:active-slug', () => undefined);

  const route = useRoute();
  const { elections } = useElections();

  // Slug par défaut issu de l'API (premier statut prioritaire)
  const defaultSlug = computed((): string | undefined => {
    const list = elections.value ?? [];
    const preferred = ELECTION_STATUS_PRIORITY
      .map((status) => list.find((e) => e.status === status))
      .find(Boolean);
    return normalizeSlug(preferred?.slug) ?? normalizeSlug(list[0]?.slug);
  });

  // Mise à jour du cache dès qu'on visite une page [slugElection]
  watch(
    () => normalizeSlug(route.params.slugElection),
    (slug) => {
      if (slug) cachedSlug.value = slug;
    },
    { immediate: true },
  );

  // Slug résolu : param courant > cache session > défaut API
  const activeElectionSlug = computed((): string | undefined =>
    normalizeSlug(route.params.slugElection) ?? cachedSlug.value ?? defaultSlug.value,
  );

  return { activeElectionSlug };
};
