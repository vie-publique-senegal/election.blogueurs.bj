# Système d'upload de PVs

## Vue d'ensemble

Les observateurs électoraux authentifiés peuvent soumettre des Procès-Verbaux (PDF ou image) depuis la page `/pvs`. Les PVs soumis arrivent en `draft` dans Directus et sont publiés manuellement par un administrateur.

---

## Configuration Directus (à faire une seule fois)

### 1. Créer le rôle

**Settings → Roles & Permissions → Create Role**

Nom : `Observateur Electoral`

| Collection | Permission | Notes |
|---|---|---|
| `directus_files` | Create | — |
| `documents` | Create | Limiter aux champs : `title`, `description`, `file`, `publish_date` |
| `elections_documents` | Create | — |

> Dans les presets de champ du rôle, forcer `type = "pv"` et `status = "draft"` pour que les observateurs ne puissent pas publier directement.

### 2. Créer les utilisateurs autorisés

**User Management → Create User**

- Email + mot de passe → communiquer à l'observateur
- Rôle : `Observateur Electoral`
- Statut : `Active`

---

## Flux d'utilisation

```
1. L'observateur va sur /pvs → clique "Connexion"
2. Saisit ses identifiants Directus
3. Le token est stocké dans un cookie httpOnly (session ~15 min à 1h)
4. Clique "Uploader un PV" → remplit le formulaire :
   - Titre (ex: "PV Bureau 001 — Cotonou 1er")
   - Élection (optionnel, depuis la liste)
   - Localité / Bureau de vote (optionnel)
   - Fichier : PDF ou image (max 20 Mo)
5. Soumission → le PV est créé en status=draft dans Directus
6. L'administrateur publie le PV dans Directus → il apparaît sur /pvs
```

---

## Fichiers créés

```
server/api/auth/
  login.post.ts       # Proxy Directus auth → cookie httpOnly
  logout.post.ts      # Révocation de session
  me.get.ts           # Validation du cookie

server/api/pvs/
  index.get.ts        # Liste des PVs publiés (search, filtre élection, pagination)
  upload.post.ts      # Upload fichier + création document Directus

app/composables/
  useAuth.ts          # État d'authentification partagé (useState)
  usePvs.ts           # Fetch + filtres PVs

app/components/
  PvLoginModal.vue    # Formulaire de connexion
  PvUploadModal.vue   # Formulaire d'upload

app/pages/pvs/
  index.vue           # Page /pvs (grille + filtres + visionneuse)
```

---

## Notes techniques

- **Token** : seul l'`access_token` est stocké (cookie `cms_token`, httpOnly). Pas de refresh automatique — l'observateur se reconnecte si la session expire.
- **Sécurité** : le fichier est uploadé via le token de l'utilisateur (permissions du rôle Directus). La création du document utilise le token admin côté serveur.
- **Visionneuse** : PDF → `PdfViewerModal` (pdfjs-dist, client-only). Image → lightbox natif.
- **BottomNav** : le lien "Guide" a été remplacé par "PVs" (`i-heroicons-document-check`).
