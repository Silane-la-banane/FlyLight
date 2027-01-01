# Enchaînement des écrans

```mermaid
flowchart TD
  A[Connexion] -->|identifiants valides| B[Accueil]
  I[Inscription] -->|création puis connexion| B
  A --> I
  B -->|modifier départ| D[Départ]
  D -->|sélection| E[Arrivée]
  B -->|modifier arrivée| E
  E -->|sélection| C[Calendrier]
  B --> C
  C --> L[Chargement]
  L -->|résultats trouvés| R[Résultats]
  R -->|sélectionner un vol| F[Détail du vol]
  F -->|poursuivre| P[Passagers / sièges]
  P -->|sièges ajoutés| S[Récapitulatif / panier]
  S -->|continuer| PM[Paiement par carte]
  PM -->|paiement accepté| CO[Confirmation]
  PM -->|paiement en cours| PR[Traitement]
  PR -->|payé| CO
  PR -->|en cours| PR
  S -->|hors panier| B
  CO --> T[Mes voyages]
  B --> T
  T -->|ouvrir un billet| TD[Détail du billet]
  B --> PF[Profil]
  PF -->|déconnexion| A
  PF -->|suppression du compte| A
```

La route `/loading` lance la recherche puis redirige vers `/results`. Les écrans `/airport-departure` et `/airport-arrival` peuvent revenir à l'accueil ou poursuivre vers l'écran suivant. La racine redirige vers `/login` si aucune session n'est valide. Une confirmation `paye` redirige vers `/confirmation`; une confirmation `en_cours` redirige vers `/processing`.
