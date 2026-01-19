/**
 * Proxy handler pour les assets CMS (images, documents)
 * Route: /cms/[...path]
 *
 * URLs SEO-friendly pour les assets du CMS
 * Exemple: /cms/photos/actualite-benin.jpg
 */

export default defineEventHandler(async (event) => {
  // Récupérer le chemin de l'asset depuis l'URL
  const path = getRouterParam(event, 'path') || ''

  // Récupérer les paramètres de requête (pour la qualité des images)
  const query = getQuery(event)
  const quality = query.quality as string | undefined

  // Récupérer l'URL du CMS depuis la configuration
  const config = useRuntimeConfig()

  // Priorité : CMS_API_URL_ASSETS > CMS_API_URL/assets > cmsApiUrl/assets > fallback
  let targetUrl = ''

  if (process.env.CMS_API_URL_ASSETS) {
    targetUrl = `${process.env.CMS_API_URL_ASSETS}/${path}`
  } else if (process.env.CMS_API_URL) {
    targetUrl = `${process.env.CMS_API_URL}/assets/${path}`
  } else if (config.cmsApiUrl) {
    targetUrl = `${config.cmsApiUrl}/assets/${path}`
  } else {
    // Fallback URL en dur pour la production (temporaire)
    targetUrl = `https://cms.vie-publique.sn/assets/${path}`
    console.warn('Using fallback CMS URL - configure environment variables')
  }

  // Ajouter les paramètres de transformation Directus si nécessaire
  if (quality) {
    targetUrl += `?quality=${quality}`
  }

  try {
    // Faire la requête vers le CMS
    const response = await $fetch.raw(targetUrl, {
      responseType: 'arrayBuffer',
      headers: {
        'User-Agent': 'Nuxt-Proxy-CMS',
      }
    })

    // Déterminer le type de contenu
    const contentType = response.headers.get('content-type') || 'application/octet-stream'

    // Définir les headers de cache pour optimiser les performances
    setHeaders(event, {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable', // Cache pendant 1 an
      'X-Proxied-From': new URL(targetUrl).hostname,
      'X-Content-Type-Options': 'nosniff'
    })

    // Retourner l'asset
    return response._data
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'asset CMS:', error)

    // En cas d'erreur, retourner une erreur 404
    throw createError({
      statusCode: 404,
      statusMessage: 'Asset CMS non trouvé'
    })
  }
})
