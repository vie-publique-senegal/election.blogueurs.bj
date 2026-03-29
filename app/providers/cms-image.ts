import { joinURL } from 'ufo'
import { defineProvider } from '@nuxt/image/runtime'

/**
 * Provider personnalisé pour les images Directus via proxy /cms.
 * Passe les paramètres de transformation (width, height, fit, quality, format)
 * directement à l'API Directus assets.
 */
export default defineProvider({
  getImage(src, { modifiers, baseURL = '/cms' }) {
    if (!src) {
      return { url: '' }
    }

    // URLs externes : passer tel quel
    if (src.startsWith('http://') || src.startsWith('https://')) {
      return { url: src }
    }

    // Normaliser le path vers /cms/...
    let basePath: string
    if (src.startsWith('/cms/')) {
      basePath = src.split('?')[0] // Strip query params existants
    } else {
      basePath = joinURL(baseURL, src).split('?')[0]
    }

    // Construire les paramètres Directus
    const params: Record<string, string> = {
      format: modifiers.format || 'webp', // WebP par défaut pour meilleure compression
    }

    if (modifiers.width) params.width = String(modifiers.width)
    if (modifiers.height) params.height = String(modifiers.height)
    if (modifiers.fit) params.fit = modifiers.fit
    if (modifiers.quality) params.quality = String(modifiers.quality)

    const qs = new URLSearchParams(params).toString()
    return { url: `${basePath}?${qs}` }
  }
})
