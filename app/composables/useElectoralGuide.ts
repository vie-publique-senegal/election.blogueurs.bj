export interface ElectoralGuideMedia {
  id: string
  type: string
  filename_download?: string
  width?: number
  height?: number
}

export interface ElectoralGuideItem {
  id: number
  titre: string
  description?: string | null
  type_election: string
  langue?: string | null
  sort?: number | null
  medias?: ElectoralGuideMedia | null
}

export const TYPE_ELECTION_LABELS: Record<string, string> = {
  presidential: 'Présidentielle',
  legislative: 'Législatives',
  communale: 'Communales',
}

export const LANGUE_LABELS: Record<string, string> = {
  fulfulde: 'Fulfulde',
  bariba: 'Bariba',
  francais: 'Français',
  fon: 'Fon',
  yoruba: 'Yoruba',
}

export const useElectoralGuide = () => {
  const { data, pending, error, refresh } = useFetch('/api/electoral-guide', {
    default: () => ({ data: [] as ElectoralGuideItem[] }),
  })

  const allItems = computed<ElectoralGuideItem[]>(
    () => (data.value?.data ?? []) as ElectoralGuideItem[],
  )

  const availableTypeElections = computed(() => {
    const types = [...new Set(allItems.value.map((i) => i.type_election).filter(Boolean))]
    return types.map((v) => ({ value: v, label: TYPE_ELECTION_LABELS[v] || v }))
  })

  const availableLangues = computed(() => {
    const langues = [...new Set(allItems.value.map((i) => i.langue).filter(Boolean))] as string[]
    return langues.map((v) => ({ value: v, label: LANGUE_LABELS[v] || v }))
  })

  return {
    allItems,
    pending,
    error,
    refresh,
    availableTypeElections,
    availableLangues,
  }
}
