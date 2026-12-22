# Réplication : de Vie Publique Sénégal à la plateforme électorale du Bénin

Ce document explique comment la plateforme électorale de Vie Publique Sénégal a été adaptée au Bénin, et comment remonter un environnement indépendant à partir de ce dépôt. Il décrit l'état réel du code. Les limites connues sont signalées comme telles.

Il complète, sans le remplacer :

- le [guide de réplication générique](https://github.com/vie-publique-senegal/vie-publique.sn/blob/develop/docs/modules/elections/replication-guide.md) du dépôt d'origine ;
- le [guide de saisie des données électorales AB Bénin](https://docs.google.com/document/d/1EIxvrhtQaRh96IpUUSz4QJu_v8BCrUP4/edit), destiné aux personnes qui saisissent le contenu dans Directus ;
- la documentation technique de ce dépôt (`docs/`), vers laquelle chaque section renvoie.

---

## 1. Historique de l'adaptation

D'après l'historique Git de ce dépôt :

| Période | Étape |
| --- | --- |
| Janvier 2026 | Premier commit. Test d'une réutilisation par **layer Nuxt** : le projet étendait `layers/vpsn-elections` du dépôt Vie Publique et le configurait pour le Bénin dans `app.config.ts` (pays, libellés, routes `/elections-benin`). |
| Début mars 2026 | Le layer est chargé directement depuis GitHub (`github:vie-publique-senegal/vie-publique.sn/layers/vpsn-elections`). |
| 10 mars 2026 | « Rebuild » du site : l'`extends` du layer est retiré. Le projet devient une **application Nuxt autonome** qui reprend le modèle de données et les mécanismes de Vie Publique. |
| Mars à mai 2026 | Carte LEI, guide électoral, PV, signalements, feature flags, SEO, mise en production sur <https://election.blogueurs.bj>. |

Le layer `vpsn-elections` et sa branche n'existent plus dans le dépôt d'origine. Une nouvelle réplication repart donc de ce dépôt ou du dépôt Vie Publique, sans layer.

---

## 2. Éléments repris, adaptés ou ajoutés

| Élément | Statut au Bénin | Détail |
| --- | --- | --- |
| Pile Nuxt 4 + Directus, appels au CMS uniquement côté serveur avec jeton de service et cache Nitro | Repris | `server/utils/cms-client.ts`, `server/utils/cached-handler.ts` |
| Collections électorales `elections`, `election_coalition`, `election_electoral_lists`, `election_candidates`, `documents` | Reprises (noms et champs du modèle Vie Publique) | Saisie : [guide de saisie](https://docs.google.com/document/d/1EIxvrhtQaRh96IpUUSz4QJu_v8BCrUP4/edit) ; référence amont : [elections-model.md](https://github.com/vie-publique-senegal/vie-publique.sn/blob/develop/docs/modules/elections/elections-model.md) |
| Dépôt de photos de PV : rôle observateur, collection `election_pvs`, interrupteur `pv_upload_active`, statut `draft` | Repris | [docs/pvs-upload.md](pvs-upload.md) |
| Guide électoral `election_electoral_guide` (articles et vidéos YouTube) | Repris, adapté | Langues béninoises : français, fon, bariba, fulfulde, yoruba. [docs/guide-electoral.md](guide-electoral.md) |
| Cartographie | Adaptée | Leaflet + GeoJSON statiques (MapLibre/deck.gl côté Sénégal) |
| Découpage et fichier électoral | Adaptés | Collections `lei_*` alimentées par la LEI béninoise (voir § 5 et § 6) |
| Identités pérennes, référentiel géographique versionné (`geo_entities`), résultats par circonscription | Non repris | Évolutions du modèle Vie Publique postérieures à l'adaptation |
| Signalement d'incidents `incident_reports` | Ajouté | `server/api/incidents/`, `app/components/IncidentReportModal.vue` |
| Feature flags par variables d'environnement | Ajoutés | [docs/feature-flags.md](feature-flags.md) |
| Partenaires (`site_partners`), pages institutionnelles (`site_pages`), mode maintenance | Ajoutés | Voir § 8 |

---

## 3. Particularités du contexte électoral béninois

Ce que le code et le guide de saisie prennent en charge :

- **Types d'élections** : `presidential`, `legislative`, `communale` (valeurs du champ `type` et du filtre du guide électoral).
- **Présidentielle par ticket** : une liste électorale nationale par ticket, avec le candidat à la présidence en position 1 et le colistier à la vice-présidence en position 2 (exemples détaillés dans le guide de saisie).
- **Programmes** : un document de type `programme` dans `documents`, rattaché à la liste (champ `programme` de `election_electoral_lists`).
- **Liste Électorale Informatisée (LEI)** : statistiques d'inscrits publiées jusqu'au village ou quartier, ce qui donne une carte à quatre niveaux, plus fine que celle du Sénégal.
- **Langues nationales** dans le guide électoral.
- **Signalement citoyen d'incidents**, absent de la plateforme sénégalaise.

---

## 4. Ordre de saisie des données

Les dépendances entre collections imposent l'ordre suivant :

1. référentiel géographique LEI (`lei_departements` → `lei_communes` → `lei_arrondissements` → `lei_villages_quartiers`), par import (§ 7) ;
2. `elections` ;
3. `election_coalition` ;
4. `election_electoral_lists` ;
5. `election_candidates` ;
6. documents, programmes, actualités, guide électoral, pages.

Le détail champ par champ, avec des exemples béninois, est dans le [guide de saisie](https://docs.google.com/document/d/1EIxvrhtQaRh96IpUUSz4QJu_v8BCrUP4/edit).

---

## 5. Découpage administratif et données géographiques

| Niveau | Nombre (LEI 2026) | Collection Directus | Contour GeoJSON |
| --- | --- | --- | --- |
| Département | 12 | `lei_departements` | `public/geojson/departements.geojson` (12 entités) |
| Commune | 77 | `lei_communes` | `public/geojson/communes.geojson` (78 entités : Djougou y est découpée en rural et urbain) |
| Arrondissement | 546 | `lei_arrondissements` | — (tableau sur la page commune) |
| Village / quartier | 5 296 | `lei_villages_quartiers` | — (chargement à la demande) |

Les circonscriptions électorales sont dans `lei_circonscriptions`. Cette collection n'a pas de fichier d'import : elle se saisit dans Directus.

**Jointure données ↔ contours.** Elle se fait par slug normalisé (`app/utils/normalize.ts`) sur les propriétés `NAME_1` (département) et `NAME_2` (commune) des GeoJSON. Certaines graphies diffèrent entre les contours et la LEI (`atacora`/`atakora`, `couffo`/`kouffo`, `seme-podji`/`seme-kpodji`…). Les correspondances sont codées dans `app/components/lei/LeiCarteBeninInteractive.vue` et listées dans [docs/CARTE_LEI_IMPLEMENTATION.md](CARTE_LEI_IMPLEMENTATION.md#mapping-des-différences-de-noms).

**Licence des contours.** Les propriétés des GeoJSON (`GID_0`, `GID_1`, `GID_2`, `HASC_*`, `ENGTYPE_*`) correspondent au format de [GADM](https://gadm.org). La source exacte reste à confirmer et à mentionner dans le dépôt. Si ce sont bien des données GADM, leur licence autorise l'usage non commercial mais interdit la redistribution sans autorisation. Pour une réplication publique, il est préférable d'utiliser des contours sous licence ouverte, par exemple OCHA COD-AB ou OpenStreetMap (ODbL), en conservant les attributions.

---

## 6. Traitement de la Liste Électorale Informatisée

**Source.** Le fichier Excel `STATS_LEI_2026 09 12 2025.xlsx` est attendu à la racine du projet. Il n'est pas versionné : `.gitignore` exclut `*.xls` et `*.xlsx`. Il contient quatre feuilles :

| Feuille | Colonnes lues |
| --- | --- |
| `DEPARTEMENT` | `DEPARTEMENT`, `NB_COMMUNE`, `NB_ARR`, `NB_VILLAGES_QUARTIERS`, `NB_CV`, `NB_PV`, `HOMMES`, `FEMMES`, `INSCRITS` |
| `COMMUNE` | `DEPARTEMENT`, `COMMUNE`, `NB_ARROND`, `NB_VILLAGE_QUARTIERS`, `NB_CV`, `NB_PV`, `HOMMES`, `FEMMES`, `INSCRITS` |
| `ARRONDISSEMENT` | `DEPARTEMENT`, `COMMUNE`, `ARRONDISSEMENT`, `NB_VILLAGES_QUARTIERS`, `NB_CV`, `NB_PV`, `HOMMES`, `FEMMES`, `INSCRITS` |
| `VILLAGE_QUARTIER` | `DEPARTEMENT`, `COMMUNE`, `ARRONDISSEMENT`, `VILLAGE_QUARTIER`, `NOMBRE_CV`, `NOMBRE_PV`, `EFFECTIF_HOMME`, `EFFECTIF_FEMME`, `NOMBRE_ELECTEURS` |

**Traitement** (`scripts/generate_seed.py`) :

- suppression de la ligne `TOTAL` et des lignes vides ;
- noms mis en forme (`title()`), slugs calculés ;
- **identifiants entiers séquentiels** et clés étrangères résolues par slug (département → commune → arrondissement → village) ;
- contrôle final : nombre d'enregistrements, total des inscrits et clés étrangères non résolues.

**Nature des données.** Ce sont des agrégats : inscrits, hommes, femmes, nombre de centres (`nb_cv`) et de bureaux de vote (`nb_pv`) par unité géographique. Aucune donnée nominative d'électeur n'est traitée ni publiée. Contrôle de cohérence : la somme des inscrits départementaux de `seed/lei_departements.json` vaut 7 834 608.

---

## 7. Scripts d'importation

```bash
# 1. Régénérer les fichiers seed (facultatif : ils sont versionnés)
pip install pandas openpyxl
PYTHONIOENCODING=utf-8 python scripts/generate_seed.py

# 2. Importer dans Directus, dans l'ordre départements → communes → arrondissements → villages
CMS_API_URL=https://cms.example.com CMS_API_KEY=<jeton> node scripts/import_to_directus.mjs

# 3. Inspecter les propriétés d'un GeoJSON
node scripts/inspect_geojson.js public/geojson/departements.geojson
```

**Points connus (à corriger avant réutilisation)** :

| Script | Constat | Correction proposée |
| --- | --- | --- |
| `scripts/import_to_directus.mjs` | La constante `URL` masque le constructeur global `URL`, utilisé ensuite pour lire les fichiers seed. Le script s'arrête avec `TypeError: URL is not a constructor` avant toute écriture. | Renommer la constante (par exemple `CMS_URL`). |
| `scripts/import_to_directus.mjs` | Utilise `createItems` : une seconde exécution crée des doublons ou échoue sur les identifiants existants. | Vider les collections `lei_*` avant de relancer, ou passer à une logique d'upsert. |
| `scripts/inspect_geojson.js` | Utilise `require` alors que `package.json` déclare `"type": "module"` : erreur `require is not defined`. | Renommer en `.cjs` ou passer aux imports ES. |
| `generate_seed.py` / `app/utils/normalize.ts` | Les deux fonctions de slug ne traitent pas exactement les mêmes caractères accentués (`ç`, `ñ`, `ä`, `í`, `ö`, `ú` absents côté Python). | Aligner les deux fonctions si de nouveaux noms comportent ces caractères. |

Les collections `lei_*` doivent avoir une **clé primaire entière fournie manuellement** (et non un UUID généré) pour conserver les identifiants et les clés étrangères des fichiers seed.

---

## 8. Modèle de données Directus

Collections lues ou écrites par le code :

| Collection | Usage | Accès depuis le site |
| --- | --- | --- |
| `lei_departements`, `lei_communes`, `lei_arrondissements`, `lei_villages_quartiers` | Carte électorale, listes déroulantes PV et incidents | Lecture |
| `lei_circonscriptions` | Circonscriptions | Lecture |
| `lei_elections` | Validation de l'élection associée à un signalement | Lecture |
| `elections`, `elections_documents` | Élections et documents associés | Lecture |
| `election_electoral_lists`, `election_candidates` (et `election_coalition` par relation) | Listes, tickets, candidats | Lecture |
| `election_electoral_guide` | Guide électoral | Lecture |
| `election_pvs` | PV publiés ; création par les observateurs | Lecture ; création avec le jeton de l'observateur |
| `incident_reports` | Signalements citoyens | **Création seule**, avec le jeton de service du site |
| `news`, `news_category` | Actualités | Lecture |
| `documents` | Documents officiels et programmes | Lecture |
| `site_pages` | Pages `/a-propos`, `/confidentialite`, `/mentions-legales` | Lecture |
| `site_partners` | Partenaires affichés en page d'accueil | Lecture |
| `directus_files` | Images, PDF, pièces jointes | Lecture via le proxy `/cms/**` ; création (PV, incidents) |

Champs : [docs/CARTE_LEI_IMPLEMENTATION.md](CARTE_LEI_IMPLEMENTATION.md#collections-directus) pour les collections `lei_*`, [docs/guide-electoral.md](guide-electoral.md), [docs/pvs-upload.md](pvs-upload.md) et le [guide de saisie](https://docs.google.com/document/d/1EIxvrhtQaRh96IpUUSz4QJu_v8BCrUP4/edit) pour les autres.

**Limite.** Le dépôt ne contient pas d'export du schéma Directus (snapshot). Le schéma se recrée à partir de cette documentation. Le fichier `docs/election_pvs-schema.json` cité par [docs/pvs-upload.md](pvs-upload.md) n'est pas versionné.

---

## 9. Initialiser un environnement indépendant

1. **Directus** : installer une instance (avec PostgreSQL) et créer les collections du § 8.
2. **Jeton du site** : créer un rôle dédié et un jeton statique avec :
   - `Read` sur les collections lues par le site, les tables de jonction (`elections_documents`…) et `directus_files` ;
   - `Create` sur `incident_reports` et `directus_files`, pour les signalements ;
   - aucun droit de lecture sur `incident_reports`, qui contient des coordonnées de signalants ;
   - aucun autre droit d'écriture.
3. **Rôle observateur** pour les PV : [docs/pvs-upload.md](pvs-upload.md#2-créer-le-rôle).
4. **Données LEI** : lancer les scripts du § 7 après avoir appliqué les corrections indiquées.
5. **Contours** : remplacer ou conserver `public/geojson/*.geojson` (voir la licence au § 5) et adapter les correspondances de noms.
6. **Application** :
   ```bash
   git clone https://github.com/vie-publique-senegal/election.blogueurs.bj.git
   cd election.blogueurs.bj
   npm ci
   cp .env.example .env   # CMS_API_URL, CMS_API_KEY, NUXT_PUBLIC_SITE_URL…
   npm run dev
   ```
7. **Contenu** : saisir l'élection, les listes, les candidats, les documents et les pages `site_pages` (`a-propos`, `confidentialite`, `mentions-legales`) en suivant le guide de saisie.
8. **Identité** : remplacer le logo (`public/images/logo-abb.png`), les textes du pied de page et de l'en-tête (`app/layouts/default.vue`), dont `repoUrl`, qui doit pointer vers le code source de votre version (AGPL-3.0, article 13), le nom du site (`nuxt.config.ts` → `site`, `app.head`), les informations d'organisation (`app/app.vue`), le gabarit d'image Open Graph (`app/components/OgImage/ElectionBenin.vue`) et le fichier de vérification Google Search Console (`public/google*.html`).

---

## 10. Fonctionnalités configurables

| Variable | Défaut | Effet |
| --- | --- | --- |
| `NUXT_PUBLIC_FEATURES_PVS` | `true` | Liens vers `/pvs` dans la navigation |
| `NUXT_PUBLIC_FEATURES_INCIDENTS` | `true` | Liens et bloc de signalement en page d'accueil |
| `NUXT_PUBLIC_FEATURES_RESULTATS` | `false` | Aucun effet : aucune page de résultats n'existe |
| `NUXT_PUBLIC_MAINTENANCE_MODE` | `false` | Redirige toutes les pages vers `/maintenance` (`app/middleware/maintenance.global.ts`) |

En plus des flags, le dépôt de PV dépend d'un interrupteur **par élection** dans Directus (`pv_upload_active`), vérifié aussi côté serveur.

Points d'attention :

- les flags **masquent les liens** mais ne bloquent ni les routes `/pvs` et `/signalements`, ni l'API `POST /api/incidents/create` ;
- les variables sont lues au démarrage du serveur : une modification demande un **redémarrage** du conteneur, mais pas de nouveau build.

Détails : [docs/feature-flags.md](feature-flags.md).

---

## 11. Déploiement

Production sur Coolify avec Nixpacks : Node 22, `npm ci`, `npm run build`, puis `node .output/server/index.mjs` sur le port 3000. Procédure, variables, cache et dépannage : [DEPLOY.md](../DEPLOY.md).

Le build embarque les binaires `sharp` (traitement d'images) de la machine qui compile. Il faut donc builder sur l'architecture cible, ce que fait Nixpacks.

---

## 12. Sécurité et données personnelles

- **Secrets** : aucun secret n'est versionné. `.env` est ignoré, `.env.example` ne contient que des valeurs fictives.
- **Signalements** : le formulaire accepte en option le nom, l'e-mail et le téléphone du signalant, ainsi qu'une pièce jointe. Ces données sont stockées dans Directus, jamais dans le dépôt. Elles ne doivent pas être lisibles par le rôle du site ni par le rôle public. La politique de confidentialité (`site_pages`, slug `confidentialite`) doit décrire ce traitement.
- **Signalements et abus** : la route de création accepte 10 envois par IP toutes les 10 minutes, puis répond 429 (`server/utils/rate-limit.ts`). Les compteurs sont en mémoire : ils repartent de zéro au redémarrage et ne sont pas partagés entre plusieurs instances. L'IP vient de `X-Forwarded-For` : le proxy doit écraser la valeur envoyée par le client, sinon la limite est contournable.
- **PV** : seuls des observateurs authentifiés peuvent déposer, et chaque dépôt arrive en `draft`.
- **Données LEI** : agrégats uniquement (§ 6).

---

## 13. Enseignements de l'adaptation Sénégal–Bénin

- **Un projet dédié plutôt qu'un layer.** Le layer Nuxt partagé a été testé puis abandonné au profit d'une application autonome. C'est plus simple à adapter et à déployer, au prix d'une maintenance séparée des deux bases de code.
- **Le modèle de données se transpose.** Les collections électorales et le mécanisme de dépôt de PV ont été repris sans changement de fond.
- **La géographie demande le plus de travail.** Elle impose un nouveau découpage, d'autres sources, des graphies différentes entre la LEI et les contours, et un niveau village/quartier sans équivalent au Sénégal.
- **Publier les scripts d'import et les données d'amorçage** rend la chaîne vérifiable. Encore faut-il tester ces scripts de bout en bout : voir les correctifs du § 7.
- **Activer les rubriques sensibles par configuration** (PV, signalements) permet d'ouvrir ou de fermer une fonctionnalité selon le calendrier électoral sans rebuild.
- **À compléter pour la prochaine réplication** : export du schéma Directus, jeu de données de démonstration fictif, contours sous licence ouverte.

---

## 14. Références

- Plateforme : <https://election.blogueurs.bj>
- Dépôt d'origine : <https://github.com/vie-publique-senegal/vie-publique.sn>
- Plateforme électorale du Sénégal : <https://www.vie-publique.sn/elections-senegal>
- Guide de saisie AB Bénin : <https://docs.google.com/document/d/1EIxvrhtQaRh96IpUUSz4QJu_v8BCrUP4/edit>
- Election Civic Tech Fund, projet *Vigilant Civic Voice* : <https://electioncivictechfund.africtivistes.com/fr/projects/2>
