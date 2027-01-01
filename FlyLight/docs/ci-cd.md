# Dossier technique CI/CD mobile

```mermaid
flowchart LR
  A[Push / Pull Request] --> L[Lint]
  L --> T[TypeScript]
  T --> E[Export web]
  E --> J[Tests + couverture]
  J --> AU[Audit npm production]
```

Le workflow `code-quality.yml` exécute lint, types et export web. `tests.yml` exécute les tests avec couverture puis publie `coverage/` comme artefact. Il contient également un job d'audit des dépendances de production.

## Durées typiques
- Installation : 1 à 3 minutes.
- Lint / types / export : 2 à 5 minutes.
- Tests : 10 à 20 secondes après installation.
- Audit npm : 30 secondes à 2 minutes.

## Lire les résultats
- Échec général : ouvrir l'onglet Actions du dépôt, choisir le workflow et consulter l'étape rouge.
- Jest : déplier `npm run test:coverage`; lire le nom du test et la pile d'erreur.
- Couverture : ouvrir l'étape couverture dans le résumé ou télécharger l'artefact `coverage-report`.
- npm audit : lire l'identifiant d'avis, la sévérité et le paquet concerné.

## Cas courants
- TypeScript : corriger le fichier indiqué sans utiliser `as any` de contournement.
- Test : lancer `npm test -- --runInBand` localement avant un push.
- Couverture sous seuil : ajouter des tests pertinents, puis vérifier la mesure réelle avant de baisser un seuil.
- `npm audit` : mettre à jour la dépendance avec `npx expo install` si elle appartient au SDK, sinon examiner l'avis et appliquer `npm update` ou `npm audit fix` avec revue.
- Export web : vérifier une nouvelle dépendance native sans alternative web.

## Exemple réel
Le compte rendu local du 2027-01-01 montre 8 suites et 29 tests réussis. Ce dépôt a également enregistré 15 tests avant l'ajout du contexte de paiement. Ces chiffres doivent être confirmés dans Actions lors d'une exécution réelle du commit courant.
