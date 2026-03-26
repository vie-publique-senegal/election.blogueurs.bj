# Guide Électoral — Documentation CMS

## Présentation

La page `/guide-electoral` affiche des ressources pédagogiques sur le processus électoral au Bénin. Il existe deux types de contenu :

- **Articles textuels** (accordéon) : explications, procédures, institutions
- **Vidéos YouTube** (grille de miniatures) : tutoriels, sensibilisation, langues nationales

Un même item peut être uniquement un article, uniquement une vidéo, ou les deux à la fois.

---

## Collection Directus : `election_electoral_guide`

### Champs

| Champ | Type | Requis | Description |
|---|---|---|---|
| `titre` | String | ✅ | Titre affiché dans l'accordéon et sous la miniature vidéo |
| `description` | HTML (WYSIWYG) | — | Contenu textuel de l'explication. Si renseigné, l'item apparaît dans le tab **Guide** |
| `url_youtube` | String | — | URL complète d'une vidéo YouTube. Si renseignée, l'item apparaît dans le tab **Vidéos** |
| `type_election` | Enum | ✅ | Type d'élection concerné (voir valeurs acceptées ci-dessous) |
| `langue` | Enum | — | Langue de la ressource (voir valeurs acceptées ci-dessous) |
| `sort` | Integer | — | Ordre d'affichage. Les items sont triés par `sort` puis par `titre` |
| `status` | Enum | ✅ | Doit être `published` pour être visible sur le site |

---

### Valeurs acceptées : `type_election`

| Valeur en base | Libellé affiché |
|---|---|
| `presidential` | Présidentielle |
| `legislative` | Législatives |
| `communale` | Communales |

### Valeurs acceptées : `langue`

| Valeur en base | Libellé affiché |
|---|---|
| `francais` | Français |
| `fon` | Fon |
| `bariba` | Bariba |
| `fulfulde` | Fulfulde |
| `yoruba` | Yoruba |

---

## Formats d'URL YouTube acceptés

Le champ `url_youtube` accepte tous les formats standards :

```
https://www.youtube.com/watch?v=XXXXXXXXXXX
https://youtu.be/XXXXXXXXXXX
https://www.youtube.com/embed/XXXXXXXXXXX
```

L'identifiant de 11 caractères est extrait automatiquement par le frontend.

---

## Logique d'affichage des tabs

L'affichage s'adapte dynamiquement selon les items disponibles **après application des filtres** (type d'élection + langue). La page utilise un `displayMode` calculé avec 5 états :

```
pending        → Squelette de chargement
tabs           → Tab "Guide" + Tab "Vidéos"  (les deux types présents)
guide-only     → Accordéon seul, sans tabs   (uniquement des descriptions)
videos-only    → Grille vidéos seule, sans tabs (uniquement des url_youtube)
empty          → Message "Aucun contenu pour ces filtres"
```

### Règle de décision

```
guideItems  = items filtrés ayant une description non vide
videoItems  = items filtrés ayant une url_youtube non vide

si guideItems > 0  ET  videoItems > 0  →  tabs
si guideItems > 0  ET  videoItems = 0  →  guide-only  (pas de tabs)
si guideItems = 0  ET  videoItems > 0  →  videos-only (pas de tabs)
si guideItems = 0  ET  videoItems = 0  →  empty
```

> **Important** : les tabs n'apparaissent que si les deux types coexistent pour les filtres actifs. Un item peut avoir à la fois `description` et `url_youtube` — il sera compté dans les deux groupes.

### Interaction avec les filtres

Les filtres "Type d'élection" et "Langue" sont appliqués en amont. Si un filtre réduit le contenu à un seul type, les tabs disparaissent automatiquement et le contenu restant s'affiche directement.

Exemple : si tous les items en langue **Fon** sont des vidéos sans description → sélectionner "Fon" fait disparaître les tabs et affiche directement la grille vidéo.

---

## Cas d'usage courants

### Item uniquement textuel (article)
Renseigner `titre` + `description`. Laisser `url_youtube` vide.
→ Apparaît dans l'accordéon du tab Guide (ou seul si pas de vidéos).

### Item uniquement vidéo
Renseigner `titre` + `url_youtube`. Laisser `description` vide.
→ Apparaît dans la grille du tab Vidéos (ou seule si pas d'articles).

### Item combiné (article + vidéo liée)
Renseigner `titre` + `description` + `url_youtube`.
→ Apparaît dans les deux tabs : accordéon ET grille vidéo.

### Ressource en langue nationale
Renseigner `langue = fon` (ou autre). L'utilisateur peut filtrer par langue pour ne voir que les ressources dans sa langue.

---

## Cache

Les données sont mises en cache **5 minutes** côté serveur (clé `electoral-guide-list`). Toute modification dans Directus sera visible au plus tard 5 minutes après publication.

Pour forcer un rechargement immédiat : redémarrer le serveur Nuxt ou vider le cache Nitro.
