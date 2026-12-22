# Plan d'actions : suite de l'audit open source (décembre 2026)

Points relevés lors de l'audit du dépôt pour la clôture technique de l'Election Civic Tech Fund. Ils n'ont pas été corrigés directement, car ils touchent au code, aux données ou à des tiers. Contexte détaillé : [REPLICATION.md](REPLICATION.md).

Cochez chaque case dans la PR qui traite le point.

## Priorité haute

- [ ] **1. Corriger le script d'import Directus**
  - Fichier : [`scripts/import_to_directus.mjs`](../scripts/import_to_directus.mjs), ligne 14.
  - Problème : `const URL = ...` masque le constructeur global `URL`. L'appel `new URL('../seed/...', import.meta.url)` échoue alors avec `TypeError: URL is not a constructor`, avant toute écriture.
  - Correction : renommer la constante (par exemple `CMS_URL`) et mettre à jour `createDirectus(...)`.
  - Vérification : lancer le script sur une instance Directus de test vide ; les 4 collections `lei_*` doivent être importées (12 / 77 / 546 / 5 296 lignes).
  - Ensuite : retirer la mention « points connus » dans [REPLICATION.md § 7](REPLICATION.md#7-scripts-dimportation) et [CARTE_LEI_IMPLEMENTATION.md](CARTE_LEI_IMPLEMENTATION.md#commandes-utiles).

- [ ] **2. Corriger le script d'inspection GeoJSON**
  - Fichier : [`scripts/inspect_geojson.js`](../scripts/inspect_geojson.js).
  - Problème : il utilise `require`, alors que `package.json` déclare `"type": "module"`. Résultat : `ReferenceError: require is not defined`.
  - Correction : renommer en `inspect_geojson.cjs` (et mettre à jour la doc) ou passer aux `import`.
  - Vérification : `node scripts/inspect_geojson.js public/geojson/departements.geojson` affiche les propriétés.

- [ ] **3. Confirmer la licence des contours géographiques**
  - Fichiers : [`public/geojson/departements.geojson`](../public/geojson/departements.geojson), [`public/geojson/communes.geojson`](../public/geojson/communes.geojson).
  - Problème : les attributs (`GID_*`, `HASC_*`, `ENGTYPE_*`) correspondent au format GADM. La licence GADM interdit la redistribution sans autorisation, ce qui pose problème dans un dépôt public.
  - À faire : retrouver la source réelle. Si c'est GADM, remplacer par des contours sous licence ouverte (OCHA COD-AB ou OpenStreetMap/ODbL) et revérifier les correspondances de noms dans `app/components/lei/LeiCarteBeninInteractive.vue`. Ajouter ensuite un fichier d'attribution dans `public/geojson/`.
  - Ensuite : mettre à jour [REPLICATION.md § 5](REPLICATION.md#5-découpage-administratif-et-données-géographiques) et la section Licence du README.

- [ ] **4. Limiter les abus sur la création de signalements** (limitation faite le 22/12/2026, droits Directus à vérifier)
  - Fichier : [`server/api/incidents/create.post.ts`](../server/api/incidents/create.post.ts).
  - Problème : la route publique `POST /api/incidents/create` écrit dans Directus avec le jeton de service du site (`CMS_API_KEY`) ; elle n'avait pas de limitation de débit.
  - Fait : 10 envois par IP toutes les 10 minutes, puis réponse 429 ([`server/utils/rate-limit.ts`](../server/utils/rate-limit.ts)).
  - Reste à vérifier dans Directus : le rôle du jeton du site doit seulement **créer** dans `incident_reports` et `directus_files`, **sans lecture** sur `incident_reports`, qui contient nom, e-mail et téléphone des signalants.

## Priorité moyenne

- [ ] **5. Faire respecter les feature flags côté routes et API**
  - Problème : `NUXT_PUBLIC_FEATURES_PVS=false` ou `NUXT_PUBLIC_FEATURES_INCIDENTS=false` masquent les liens, mais `/pvs`, `/signalements`, `POST /api/incidents/create` et `POST /api/pvs/upload` restent accessibles.
  - Correction proposée : un middleware de route (`app/middleware/`) qui renvoie une 404 si le flag est désactivé, et la même vérification au début des deux endpoints serveur.
  - Ensuite : mettre à jour la section « Limites » de [feature-flags.md](feature-flags.md).

- [ ] **6. Vérifier la collection utilisée pour valider l'élection d'un signalement**
  - Fichier : [`server/api/incidents/create.post.ts`](../server/api/incidents/create.post.ts), validation de `election`.
  - Constat : la route lit `lei_elections`, alors que le reste du site lit les élections dans `elections`.
  - À faire : vérifier dans Directus quelle collection est la bonne et vers laquelle pointe la relation `incident_reports.election`. Corriger si nécessaire.

- [ ] **7. Remplacer le lien de contact du pied de page**
  - Fichier : [`app/layouts/default.vue`](../app/layouts/default.vue), lignes 97 et 154.
  - Problème : `https://blogueurs.bj/contact` renvoie une 404 et `https://blogueurs.bj` une 500 (vérifié le 16/12/2026).
  - À faire : voir avec l'association quelle adresse utiliser (page de contact fonctionnelle, `mailto:`…).

- [x] **8. Ajouter un lien vers le code source et la licence sur le site** (fait le 22/12/2026)
  - L'AGPL-3.0 (article 13) demande qu'une version modifiée utilisée en ligne offre à ses utilisateurs l'accès à son code source. Le Fonds le suggérait déjà (issue AfricTivistes #65).
  - Fait : dans le pied de page (`app/layouts/default.vue`), sous la mention ECTF, « Code source » → <https://github.com/vie-publique-senegal/election.blogueurs.bj> et « Licence AGPL-3.0 » → `LICENSE` du dépôt.

## Hors code (coordination)

- [x] **9. Basculer le dépôt d'origine en AGPL-3.0 et informer le Fonds** (fait le 16/12/2026)
  - Les deux plateformes, Sénégal et Bénin, sont passées de la GPL-3.0 à l'**AGPL-3.0** : ce dépôt et `vie-publique-senegal/vie-publique.sn`.
  - Le Fonds a été informé (issue [AfricTivistes/election-civic-tech-fund#65](https://github.com/AfricTivistes/election-civic-tech-fund/issues/65)) de la licence, de la mise en public et de la documentation.

- [ ] **10. Corriger le guide de réplication central** (publié et référencé ici ; corrections restantes)
  - Le [guide](https://github.com/vie-publique-senegal/vie-publique.sn/blob/develop/docs/modules/elections/replication-guide.md) est en ligne depuis le 16/12/2026 dans le dépôt `vie-publique-senegal/vie-publique.sn`.
  - Corrections à y apporter :
    - § 15 : le dépôt béninois commence le 16/01/2026, et non en mars. Le site a d'abord utilisé le layer Nuxt `vpsn-elections`, puis il est devenu une application autonome le 10/03/2026 ;
    - § 17 : plateforme du Bénin de janvier à mai 2026 ;
    - § 10 : signaler l'état des scripts d'import béninois (point 1) ;
    - § 12 : préciser que le projet dédié a été choisi après l'abandon du layer ;
    - ajouter le lien vers le guide de saisie AB Bénin.

- [ ] **11. Vérifier l'ancienne instance Directus de test**
  - L'URL d'une instance Directus de test (hôte `sslip.io` avec adresse IP) apparaît dans l'historique Git (commit `b472c24`, retirée au commit `2261b0d`). Ce n'est pas un secret, mais si l'instance tourne encore, il faut la sécuriser ou l'arrêter. Pas de réécriture d'historique nécessaire.

## Pour une prochaine réplication

- [ ] **12. Exporter le schéma Directus** (`npx directus schema snapshot`, sans données) et le versionner, pour que le schéma puisse être recréé sans saisie manuelle.
- [ ] **13. Fournir un jeu de données de démonstration fictif** (une élection, quelques listes et candidats inventés) pour lancer le site en local.
- [ ] **14. Aligner les fonctions de slug** de `scripts/generate_seed.py` et `app/utils/normalize.ts` : les caractères `ç`, `ñ`, `ä`, `í`, `ö` et `ú` ne sont pas traités côté Python.
- [ ] **15. Rendre l'import idempotent** : `createItems` crée des doublons ou échoue si l'on relance l'import. Passer à une logique d'upsert, ou documenter le vidage préalable des collections.
