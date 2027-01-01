# État du projet

## Réalisé
- Recherche d'aéroports, date, classe et nombre de voyageurs.
- Recherche de vols et pagination.
- Sélection de vol et de sièges.
- Panier côté serveur.
- Paiement Stripe PaymentSheet avec reprise.
- Historique des billets et détails.
- Connexion, inscription, profil et déconnexion.
- Suppression du compte.
- Tests Jest, lint, typecheck, export web et workflows GitHub.

## Manquant ou incomplet
- Réinitialisation de mot de passe non câblée dans l'application.
- Aucun QR code sur les billets.
- Captures Playwright à produire sur chaque environnement visuel.
- Certains points RGAA restent à corriger ou vérifier sur appareil.
- Comptes développeur Apple/Google et `EXPO_TOKEN` restent à fournir par le propriétaire.

## Risques
- L'API externe peut être indisponible pendant les tests.
- Stripe native n'est pas disponible dans Expo Go.
- Une clé `pk_live_` ne doit être introduite qu'après validation commerciale.
- Les builds iOS nécessitent des certificats et comptes autorisés.
- Les seuils de couverture doivent évoluer avec les fonctionnalités, sans masquer les régressions.
