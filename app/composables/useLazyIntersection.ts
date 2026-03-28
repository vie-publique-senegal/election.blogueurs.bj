/**
 * Composable pour le lazy-loading basé sur l'IntersectionObserver.
 * Monte un composant uniquement quand l'élément cible entre dans le viewport.
 *
 * @param rootMargin - Marge autour du viewport pour déclencher plus tôt (ex: "200px 0px")
 */
export function useLazyIntersection(rootMargin = '200px 0px') {
  const target = ref<HTMLElement | null>(null)
  const isVisible = ref(false)

  onMounted(() => {
    if (!target.value || !window.IntersectionObserver) {
      // Fallback: afficher directement si IntersectionObserver non disponible
      isVisible.value = true
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          isVisible.value = true
          observer.disconnect()
        }
      },
      { rootMargin }
    )

    observer.observe(target.value)

    onUnmounted(() => observer.disconnect())
  })

  return { target, isVisible }
}
