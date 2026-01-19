import { joinURL } from 'ufo'
import { defineProvider } from '@nuxt/image/runtime'

/**
 * Provider personnalisé pour gérer les images du CMS via le proxy
 * Ce provider empêche IPX de traiter les URLs du proxy
 */
export default defineProvider({
  getImage(src, { modifiers, baseURL = '/cms' }) {
    // Vérifier que src est défini
    if (!src) {
      return { url: '' }
    }

    // Si l'URL contient déjà des paramètres de qualité, on la retourne directement
    if (src.includes('?quality=')) {
      // Si elle ne commence pas par /cms, on ajoute le préfixe
      if (!src.startsWith('/cms/')) {
        return {
          url: joinURL(baseURL, src)
        }
      }
      return {
        url: src
      }
    }

    // Si l'URL commence déjà par /cms, on la retourne directement
    if (src.startsWith('/cms/')) {
      let url = src
      // Ajouter la qualité si elle est dans les modifiers
      if (modifiers.quality) {
        url += `?quality=${modifiers.quality}`
      }
      return {
        url
      }
    }

    // Construction de l'URL avec les modificateurs si nécessaire
    let url = joinURL(baseURL, src)

    // Ajout des paramètres de transformation si présents
    if (modifiers.quality) {
      url += `?quality=${modifiers.quality}`
    }

    return {
      url
    }
  }
})
