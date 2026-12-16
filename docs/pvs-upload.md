# Système d'upload de PVs

## Vue d'ensemble

Les observateurs électoraux authentifiés peuvent soumettre des photos de Procès-Verbaux depuis la page `/pvs`. Les PVs soumis arrivent en `draft` dans Directus et sont publiés manuellement par un administrateur. Le feature est contrôlé par un toggle par élection (`pv_upload_active`).

---

## Configuration Directus (à faire une seule fois)

### 1. Appliquer le schéma

Créer la collection `election_pvs` avec les champs `election`, `tour`, `department`, `municipality`, `bureau`, `image` et `status` (voir aussi le [guide de saisie AB Bénin](https://docs.google.com/document/d/1EIxvrhtQaRh96IpUUSz4QJu_v8BCrUP4/edit), étape 6, et [pvs-upload-system.md](https://github.com/vie-publique-senegal/vie-publique.sn/blob/develop/docs/modules/elections/pvs-upload-system.md) du dépôt d'origine).

> Le fichier `docs/election_pvs-schema.json` utilisé à l'origine pour `PATCH /schema/apply` n'est pas versionné dans ce dépôt.

Ajouter également le champ `pv_upload_active` (boolean, défaut `false`) à la collection `elections`.

### 2. Créer le rôle

**Settings → Roles & Permissions → Create Role**

Nom : `Observateur Electoral`

| Collection | Permission | Notes |
|---|---|---|
| `directus_files` | Create | — |
| `election_pvs` | Create | Limiter aux champs : `tour`, `department`, `municipality`, `bureau`, `image` |

> Dans les presets du rôle, forcer `status = "draft"` pour que les observateurs ne puissent pas publier directement.

### 3. Créer les utilisateurs autorisés

**User Management → Create User**

- Email + mot de passe → communiquer à l'observateur
- Rôle : `Observateur Electoral`
- Statut : `Active`

### 4. Activer le feature toggle

Dans l'élection concernée : cocher **"Upload de PVs activé"** (`pv_upload_active = true`). Une seule élection active à la fois.

---

## Flux d'utilisation

```
1. L'observateur va sur /pvs → clique "Connexion"
2. Saisit ses identifiants Directus
3. Le token est stocké dans un cookie httpOnly (session ~15 min à 1h)
4. Clique "Uploader un PV" (visible uniquement si pv_upload_active = true) → remplit le formulaire :
   - Tour (1er ou 2ème tour)
   - Département (dropdown depuis lei_departements)
   - Commune (cascade filtrée par département)
   - Bureau de vote (texte libre, ex: "Bureau 003")
   - Photo du PV (JPG, PNG, WEBP — max 20 Mo)
5. Soumission → PV créé en status=draft dans election_pvs (élection auto-détectée)
6. L'administrateur publie le PV dans Directus → il apparaît sur /pvs
```

---

## Fichiers

```
server/api/auth/
  login.post.ts              # Proxy Directus auth → cookie httpOnly (avec rate limiting)
  logout.post.ts             # Clear cookie
  me.get.ts                  # Validation du cookie courant

server/api/pvs/
  index.get.ts               # Liste des PVs publiés (filtre dept/commune/tour, pagination)
  upload.post.ts             # Upload image + création election_pvs
  active-election.get.ts     # Élection active (pv_upload_active = true)
  departments.get.ts         # Départements depuis lei_departements
  municipalities.get.ts      # Communes filtrées par departmentId (lei_communes)

app/composables/
  useAuth.ts                 # État d'authentification partagé (useState)
  usePvs.ts                  # Fetch + filtres PVs (ElectionPv interface)

app/components/
  PvLoginModal.vue           # Formulaire de connexion (avec countdown lockout)
  PvUploadModal.vue          # Formulaire d'upload (tour, dept/commune cascade, bureau, image)

app/pages/pvs/
  index.vue                  # Page /pvs (grille + filtres + lightbox)
```

---

## Notes techniques

- **Token** : seul l'`access_token` est stocké (cookie `cms_token`, httpOnly). Pas de refresh automatique — l'observateur se reconnecte si la session expire.
- **Attribution** : l'image ET le document `election_pvs` sont créés avec le token de l'observateur. `user_created` est correctement attribué dans Directus.
- **Feature toggle** : le bouton "Uploader un PV" n'apparaît que si `pv_upload_active = true` sur une élection. Le serveur vérifie aussi côté API — même si l'UI est contournée, l'upload est bloqué.
- **Collection** : `election_pvs` (dédié, pas `documents`). Schéma : `docs/election_pvs-schema.json`.
- **Données géographiques** : départements et communes viennent de `lei_departements` et `lei_communes` (filtrés par `status = published`). Dropdown en cascade : département → commune via `departmentId` (integer).
- **Images uniquement** : JPG, PNG, WEBP. Validation côté client + côté serveur (MIME type).
- **Rate limiting** : 5 tentatives de connexion échouées par IP déclenchent un blocage de 15 minutes. Messages progressifs + countdown visuel.
- **Erreurs** : aucun détail technique exposé à l'utilisateur. Messages depuis `createError` côté serveur.
- **BottomNav** : le lien "Guide" a été remplacé par "PVs" (`i-heroicons-document-check`).
