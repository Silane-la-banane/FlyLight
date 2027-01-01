# Cas d'utilisation simplifié

```mermaid
flowchart LR
  C[(Client)]
  API[(API FlyLight)]
  S[(Stripe)]

  C --> UC1(Rechercher des vols)
  C --> UC2(Sélectionner des sièges)
  UC1 --> API
  UC2 --> API
  C --> UC3(Gérer le panier)
  UC3 --> API
  C --> UC4(Payer)
  UC4 --> S
  UC4 --> API
  C --> UC5(Reprendre un paiement)
  UC5 --> API
  C --> UC6(Consulter les billets)
  UC6 --> API
  C --> UC7(Gérer son profil)
  UC7 --> API
  C --> UC8(Supprimer son compte)
  UC8 --> API
```
