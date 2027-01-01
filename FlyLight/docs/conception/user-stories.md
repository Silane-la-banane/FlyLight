# User stories client

1. **En tant que client, je veux rechercher un aéroport de départ afin de définir mon voyage.**
   - La saisie accepte ville, nom ou code IATA.
   - Au moins deux caractères sont nécessaires.
   - La sélection met à jour les critères et navigue vers l'étape suivante.
   - Implémentation : `src/app/airport-departure.tsx`, `src/components/connected-screens.tsx`.

2. **En tant que client, je veux choisir un aéroport d'arrivée afin de compléter l'itinéraire.**
   - Le retour depuis l'accueil conserve la recherche.
   - La sélection ouvre le calendrier.
   - Implémentation : `src/app/airport-arrival.tsx`, `src/components/connected-screens.tsx`.

3. **En tant que client, je veux choisir une date afin de rechercher les vols disponibles.**
   - Les dates de départ utilisables sont proposées.
   - La date est enregistrée dans les critères.
   - Implémentation : `src/app/calendar.tsx`, `src/context/booking-context.tsx`.

4. **En tant que client, je veux consulter les vols afin de comparer les options.**
   - Les critères sont envoyés à l'API.
   - Une pagination est proposée à 100 résultats.
   - Implémentation : `src/app/results.tsx`, `src/context/booking-context.tsx`.

5. **En tant que client, je veux voir le détail d'un vol afin de vérifier son itinéraire.**
   - Le vol sélectionné reste disponible dans le contexte.
   - Un trajet retour aux résultats est proposé.
   - Implémentation : `src/app/flight-details.tsx`.

6. **En tant que client, je veux sélectionner mes sièges afin de réserver les places voulues.**
   - Le nombre sélectionné ne dépasse pas le nombre de voyageurs.
   - Tous les sièges nécessaires doivent être choisis avant la poursuite.
   - Implémentation : `src/app/passenger.tsx`, `src/context/booking-context.tsx`.

7. **En tant que client, je veux consulter mon panier afin de vérifier mes billets.**
   - Le panier affiche les billets existants.
   - Un billet peut être retiré.
   - Implémentation : `src/app/payment-summary.tsx`, `src/context/booking-context.tsx`.

8. **En tant que client, je veux payer par carte afin de finaliser ma réservation.**
   - Stripe utilise une clé publique et un PaymentSheet sécurisé.
   - Les données de carte ne sont pas stockées par l'application.
   - Implémentation : `src/app/card-payment.tsx`, `src/components/stripe-payment.native.tsx`.

9. **En tant que client, je veux reprendre un paiement interrompu afin d'éviter une double réservation.**
   - L'identifiant PaymentIntent est conservé dans le stockage sécurisé.
   - Il est confirmé au démarrage et après reconnexion.
   - Implémentation : `src/context/booking-context.tsx`.

10. **En tant que client, je veux consulter mes voyages afin de retrouver mes billets.**
    - Les billets à venir et passés sont distincts.
    - Chaque billet ouvre sa fiche.
    - Implémentation : `src/app/trips.tsx`, `src/app/ticket-details.tsx`.

11. **En tant que client, je veux modifier mon profil afin de maintenir mes informations à jour.**
    - Les champs sont préremplis.
    - Une réponse valide met à jour l'utilisateur affiché.
    - Implémentation : `src/app/profile.tsx`, `src/context/booking-context.tsx`.

12. **En tant que client, je veux supprimer mon compte afin de retirer mes données.**
    - Le mot de passe est demandé.
    - Après succès, la session et les données locales sont effacées.
    - Implémentation : `src/app/profile.tsx`, `src/context/booking-context.tsx`.

13. **En tant que client, je veux être informé d'une expiration de session afin de me reconnecter.**
    - Une réponse 401 appelle le gestionnaire d'expiration.
    - La session locale est effacée et l'écran de connexion est affiché.
    - Implémentation : `src/context/booking-context.tsx`, `src/app/_layout.tsx`.
