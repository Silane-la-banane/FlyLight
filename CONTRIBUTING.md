# Contribuer à FlyLight

## Branches
- `docs/<sujet>` pour la documentation.
- `test/<sujet>` pour les tests.
- `feat/<sujet>` pour une fonctionnalité.
- `fix/<sujet>` pour une correction.
- `ci/<sujet>` pour les workflows.

## Commits
Utiliser des messages courts en français ou en anglais, avec un seul objectif par commit.

Exemples :
- `test: ajouter la reprise de paiement`
- `docs: documenter le déploiement mobile`
- `ci: publier la couverture Jest`

## Revue de pull request
- Décrire le besoin et les changements.
- Conserver les captures pour les changements d'interface.
- Signaler tout impact API.
- Faire relire au moins un autre contributeur lorsque possible.

## Définition de terminé
- `npm run lint` réussi.
- `npm run typecheck` réussi.
- `npm test -- --runInBand` réussi.
- `npm run test:coverage -- --runInBand` réussi si les tests changent.
- Documentation directement concernée mise à jour.
