# Checklist d'accessibilité

| Écran | Champ / action | Libellé accessible | Rôle / état | Contraste | Cible | Focus / texte / erreurs | Statut |
|---|---|---|---|---|---|---|---|
| Toutes les pages | Navigation principale | À compléter selon les composants | `Link` / `Pressable` | À tester en clair/sombre | À corriger si <44 px | Ordre natif ; texte scalable | À corriger |
| Accueil | Aéroports, date, voyageurs, classe | Labels présents | Boutons avec noms explicites | Palette sombre | Boutons principaux | Actions annoncées par React Native | Conforme / test existant |
| Connexion | E-mail, mot de passe | `Adresse e-mail`, `Mot de passe` | Champ | À tester | Champ 48 px | Erreur visible et remontée | Conforme |
| Inscription | Nom, prénom, e-mail, téléphone, mot de passe | Champs identifiés | Champ | À tester | Champ standard | Erreurs visibles | À corriger si texte d'aide absent |
| Départ / arrivée | Recherche | `Ville, nom ou code IATA` | Champ / texte | À tester | Résultats pressables | Ordre liste puis sélection | Conforme |
| Calendrier | Date | Jour avec date complète | Bouton / état sélectionné | À tester | Calendrier | Texte redimensionnable | À corriger |
| Chargement | Indicateur | Message textuel associé | Statut | À tester | — | Annonce limitée | À corriger |
| Résultats | Vol | Destination / horaires lisibles | Bouton | À tester | Carte complète | Ordre logique | À corriger |
| Détail du vol | Retour / poursuite | Retour et CTA | Bouton | À tester | Cibles principales | Ordre logique | À corriger |
| Passager | Sièges | Numéro de siège disponible | Bouton / sélection | À tester | À vérifier ≥44 px | État de sélection | À corriger |
| Récapitulatif | Suppression / paiement | Action nommée | Bouton | À tester | Cibles principales | Erreurs visibles | À corriger |
| Paiement | Ouverture Stripe | `Payer par carte` | Bouton | Géré par Stripe | Bouton principal | États chargement / annulation | Conforme |
| Traitement | Reprise / billet | Action nommée | Texte / bouton | À tester | Cibles principales | Statut affiché | À corriger |
| Confirmation | Retour / voyage | Action nommée | Bouton | À tester | Cibles principales | Message de succès | À corriger |
| Mes voyages | Onglets billet | Période sélectionnable | Onglet / état | À tester | Onglets | Sélection annoncée | À tester |
| Détail du billet | Retour | Retour | Bouton | À tester | Cible principale | Contenu lisible | À corriger |
| Profil | Champs / suppression | Labels présents | Champ / bouton | À tester | Cibles principales | Confirmation de suppression | À corriger |
| Exploration | Liens externes | Libellé du lien | Lien | À tester | Cible externe | Ordre natif | À corriger |

Les corrections simples ajoutées : les champs utilisent `accessibilityLabel` dans `src/components/booking-ui.tsx`; les retours et onglets utilisent des noms accessibles dans `booking-ui.tsx`. Ces comportements sont vérifiés par `src/components/booking-ui.test.tsx`.
