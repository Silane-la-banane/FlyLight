# Plan de tests

## Objectifs
Vérifier les parcours client, la logique de paiement, la persistance de session, les appels API sécurisés et les écrans partagés.

## Périmètre
- **Automatique :** composants accessibles, écrans authentifiés, appels API, stockage sécurisé, reprise de paiement, annulation Stripe, URL HTTPS et absence du jeton sur les routes publiques.
- **Manuel :** Paiement Stripe réel en mode test, refus, annulation, coupure réseau, expiration de session et suppression de compte.
- **Hors périmètre :** disponibilité externe, concurrence Stripe réelle, sécurité serveur, stores Apple/Google et comptes compagnie/aéroport.

## Environnement
- Node 22.
- Jest + `jest-expo`.
- API simulée par mocks.
- Stripe en mode test uniquement.
- iOS/Android non disponibles sur l'émulateur web pour le PaymentSheet natif.

| Identifiant | Type | Description | Résultat attendu | Preuve |
|---|---|---|---|---|
| UT-01 | Unitaire | Requêtes API avec paramètres | URL et jeton cohérents | `client.test.ts` |
| UT-02 | Sécurité | Inscription publique sans jeton | Aucun `Authorization` | `client.test.ts` |
| UT-03 | Sécurité | Recherche d'aéroports publique | Aucun `Authorization` | `client.test.ts` |
| UT-04 | Sécurité | HTTP refusé | Aucun appel fetch | `client-http.test.ts` |
| UT-05 | Sécurité | Jeton absent des erreurs | Message neutre | `client.test.ts` |
| UT-06 | Sécurité | 401 protégé | Session expirée | `client.test.ts` |
| UT-07 | Intégration | Lecture / écriture / suppression SecureStore | Données persistées correctement | `storage.test.ts` |
| UT-08 | Paiement | `paye` / `rembourse` | Identifiant supprimé | `booking-context.test.tsx` |
| UT-09 | Paiement | 404 | Identifiant supprimé | `booking-context.test.tsx` |
| UT-10 | Paiement | réseau / 5xx | Identifiant conservé | `booking-context.test.tsx` |
| UT-11 | Non-régression | Reprise au démarrage | Confirmation appelée | `booking-context.test.tsx` |
| UT-12 | Sécurité | Expiration de session | Session vide + message | `booking-context.test.tsx` |
| UT-13 | Non-régression | Retour réseau | Confirmation relancée | `booking-context.test.tsx` |
| UT-14 | Paiement | Stockage avant feuille | Ordre de persistance respecté | `booking-context.test.tsx` |
| UT-15 | Accessibilité | Annulation Stripe | Aucun onError, réessai possible | `stripe-payment.test.tsx` |
| ACC-01 | Accessibilité | Champs, retours, onglets | Noms accessibles vérifiés | `booking-ui.test.tsx` |

## Critères d'acceptation
- `npm test -- --runInBand` passe.
- `npm run test:coverage -- --runInBand` passe avec les seuils Jest.
- Aucun échec ajouté aux 15 tests historiques.
- Les captures automatisées restent hors dépendance du compte réel.

## Tests manuels

### Paiement réussi
Utiliser une carte Stripe de test. Attendre `/confirmation`.

### Paiement refusé
Utiliser une carte refusée. Vérifier que le paiement reste visible pour un nouvel essai.

### Annulation
Fermer PaymentSheet. Vérifier qu'aucune erreur n'est affichée et que la reprise reste possible.

### Coupure réseau
Couper le réseau pendant ou après l'ouverture du paiement, relancer l'application et vérifier la reprise ou la conservation de l'identifiant.

### Session expirée
Provoquer une réponse 401 protégée. Vérifier l'effacement de la session et le message de reconnexion.

### Suppression du compte
Saisir le mot de passe, confirmer, vérifier la redirection vers la connexion et l'effacement des données locales.
