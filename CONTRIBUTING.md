# Guide de Contribution

Merci de l'intérêt que vous portez au projet Election Benin ! Voici les lignes directrices pour contribuer efficacement à la plateforme.

## 🤝 Processus de travail

1. **Ouvrir une branche dédiée** à votre changement à partir de `dev`.
2. **Faire des modifications petites**, lisibles et ciblées.
3. **Vérifier les pages impactées** sur mobile et desktop.
4. **Vérifier qu'aucun lien clé n'est cassé**.
5. **Ouvrir une Pull Request vers `dev`** avec un résumé court :
   - Ce qui a changé
   - Pourquoi ce changement est nécessaire
   - Comment tester/vérifier la modification

## 📝 Conventions de nommage des commits

Le projet suit la convention des **Conventional Commits**. Chaque message doit être préfixé par son type :

- `feat:` : Nouvelle fonctionnalité
- `fix:` : Correction de bug, nettoyage ou suppression de module inutile
- `style:` : Modifications de design, CSS, icônes sans changement de logique
- `chore:` : Maintenance, mise à jour de dépendances, configuration outil
- `docs:` : Mise à jour de la documentation (README, guides)

*Exemples : `fix: supprimer le module nuxt/content`, `style: changer le style des icons`.*

## ✍️ Bonnes pratiques éditoriales

- **Langue** : Écrire en français clair et accessible au grand public.
- **Accessibilité** : Éviter le jargon technique dans les textes visibles sur l'interface.
- **Cohérence** : Préserver la charte visuelle et le ton éditorial du site.
- **Régression** : Ne pas introduire de régressions sur les parcours critiques :
    - Navigation principale
    - Carte électorale
    - Profils des candidats
    - Actualités et documents
    - Publication des PV et signalements

---
Pour toute question, contactez l'équipe VPSN / Blogueurs du Bénin.
