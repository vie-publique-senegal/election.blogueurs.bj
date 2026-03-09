export default defineAppConfig({
  vpsnElections: {
    // Configuration du pays
    country: {
      name: 'Bénin',
      code: 'BJ',
    },

    // Configuration des endpoints API
    api: {
      baseUrl: '/api/elections',
    },

    // Configuration des liens
    // Note: Les liens sont générés dynamiquement via useElectionRoutes()
    // basé sur le nom du pays → /elections-benin, /elections-benin/dashboard, etc.
    links: {
      // Décommenter pour override les liens auto-générés si nécessaire
      // home: '/elections-benin',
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

    // Types d'élections actifs dans l'interface
    // Mettre à false pour masquer un type partout (sélecteur, liste d'années, élection par défaut)
    features: {
      showPresidential: true,
      showLegislative: false,
      showLocale: false,

      // Masquer le sélecteur de type d'élection sur toutes les pages
      // Utile quand un seul type est actif
      hideTypeFilter: true,

      // Masquer le sélecteur d'année sur toutes les pages de /elections-benin
      hideYearFilter: true,
    },

    // Personnalisation du thème visuel du dashboard
    // primaryColor : couleur hex qui remplace la couleur primaire de Nuxt UI sur tout
    // le dashboard électoral (boutons, accents, icônes, textes colorés, etc.)
    theme: {
      // primaryColor: '#008751',
      primaryColor: '#0e2c0d',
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

      // Note de bas de page sur les sources officielles des données
      officialSourcesNote: 'Toutes les informations sont issues de sources officielles : CENA, Cour Constitutionnelle du Bénin.',

      // Nombre d'items par page
      itemsPerPage: {
        coalitions: 12,
        documents: 12,
        news: 3,
      },

      // Cache duration (en secondes)
      cache: {
        config: 3600, // 1h
        coalitions: 1800, // 30min
        constituencies: 1800, // 30min
        professions: 3600, // 1h
        documents: 3600, // 1h
        guide: 3600, // 1h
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
