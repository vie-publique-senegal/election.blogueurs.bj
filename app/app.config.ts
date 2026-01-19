export default defineAppConfig({
  vpsnElections: {
    // Configuration du pays
    country: {
      name: 'Bénin',
      code: 'BJ',
    },

    // Configuration des liens
    links: {
      home: '/elections-benin',
      dashboard: '/elections/dashboard',
    },

    // Labels adaptés au contexte béninois
    labels: {
      // Géographie - Bénin utilise Départements et Communes
      departments: 'Départements',
      regions: 'Régions',
      constituencies: 'Circonscriptions électorales',
      communes: 'Communes',
      diaspora: 'Béninois de l\'extérieur',

      // Types d'élections au Bénin
      presidential: 'Présidentielle',
      legislative: 'Législatives',
      locale: 'Communales',

      // Entités politiques
      coalitions: 'Partis et coalitions',
      candidates: 'Candidats',
      lists: 'Listes électorales',

      // Statuts
      ongoing: 'En Cours',
      scheduled: 'Programmée',
      completed: 'Terminée',

      // Navigation
      results: 'Résultats',
      statistics: 'Statistiques',
      map: 'Carte Électorale',
      guide: 'Guide de l\'Électeur',
      legislation: 'Code Électoral',
      documents: 'Documents Officiels',
    },

    // Features - Adaptées au contexte béninois
    features: {
      showDiaspora: true,  // Béninois de l'extérieur
      showLocalElections: true,  // Élections communales
      showGuide: true,
      showLegislation: true,
      showStatistics: true,
      showMaps: true,
      showDocuments: true,
      showNews: true,
    },

    // Configuration UI spécifique au Bénin
    ui: {
      // Textes des tabs
      mapTab: 'Carte',
      resultsTab: 'Résultats',
      documentsTab: 'Documents',
      statsTab: 'Statistiques',
      guideTab: 'Guide',

      // Placeholders de recherche
      searchPlaceholder: 'Rechercher...',
      searchDepartmentPlaceholder: 'Rechercher un département...',
      searchConstituencyPlaceholder: 'Rechercher une circonscription...',

      // Textes divers
      engaged: 'en lice',
      home: 'Accueil Élections',
      backToHome: 'Retour aux élections',

      // Guide électoral
      guideTitle: 'Guide de l\'Électeur - Comment voter au Bénin',
      guideDescription: 'Découvrez comment exercer votre droit de vote aux élections béninoises.',
      allElections: 'Toutes les élections',
      allLanguages: 'Toutes les langues',
      noVideosAvailable: 'Aucune vidéo disponible actuellement.',

      // Pagination
      itemsPerPage: {
        coalitions: 12,
        documents: 12,
        news: 3,
      },

      // Cache
      cache: {
        config: 3600,
        coalitions: 1800,
        constituencies: 1800,
        professions: 3600,
        documents: 3600,
        guide: 3600,
      },
    },

    // Configuration SEO pour le Bénin
    seo: {
      title: 'Élections Bénin | Plateforme d\'Information Électorale',
      description: 'Accédez à toutes les informations sur les élections au Bénin : guide électoral, code électoral, cartographie et résultats.',
      ogImage: '/images/elections-benin-share.png',
    },
  },
});