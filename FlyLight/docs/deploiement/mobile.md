# Déploiement et publication mobile

## Prérequis
- Node.js 22.
- Compte Expo / EAS appartenant au propriétaire.
- Compte Apple Developer fourni par le propriétaire pour iOS.
- Compte Google Play Console fourni par le propriétaire pour Android.
- Certificats Apple et clé de signature Android gérés par EAS.

## Versions clés

| Dépendance | Version |
|---|---:|
| Expo SDK | ~58.0.26 |
| React Native | 0.88.1 |
| React | 19.3.0 |
| Stripe React Native | 0.81.0 |
| Expo Router | ~58.0.32 |
| Node.js CI | 22 |

## Variables d'environnement

| Environnement | API | Stripe |
|---|---|---|
| Test / développement | `https://api.flylights.space` | `pk_test_...` |
| Preview | `https://api.flylights.space` | `pk_test_...` |
| Production | URL API publique validée | `pk_live_...` uniquement après activation par le propriétaire |

Les profils `eas.json` utilisent le champ `env`, pris en charge par les builds EAS. Les secrets ne sont jamais stockés dans Git.

## Builds

```bash
npx eas-cli@latest build --profile development --platform android
npx eas-cli@latest build --profile preview --platform android
npx eas-cli@latest build --profile preview --platform ios
npx eas-cli@latest build --profile production --platform android
npx eas-cli@latest build --profile production --platform ios
```

Ne lancez aucun build avant d'avoir créé les comptes requis. Le workflow GitHub `eas-preview.yml` ne peut démarrer sans `EXPO_TOKEN`.

## Installation d'un build de test
- Android preview : installer l'APK sur un appareil compatible.
- iOS preview : utiliser l'adhoc/interne configuré par EAS ou TestFlight selon le profil de distribution.
- Vérifier la configuration publique Stripe et l'API avant les essais.

## Publication
1. Préparer les captures claires/sombres et une description française.
2. Ajouter la politique de confidentialité accessible publiquement.
3. Déclarer dans chaque store les données collectées : compte, panier, paiement et réservations.
4. Vérifier la configuration Apple Signaling / Google Data Safety.
5. Soumettre un build production, puis surveiller l'examen.

## Schéma d'URL et retour Stripe
- Le schéma déclaré dans `app.json` est `flylight`.
- `StripeProvider` utilise `urlScheme="flylight"`.
- `returnURL` utilise `Linking.createURL("")` dans tous les builds natifs.
- Ne changez ni le schéma ni le format du `returnURL` entre preview et production sans mettre à jour l'intégration Stripe.

## Retour arrière
- Réinstaller le build précédent depuis EAS pour revenir à une version testable.
- Ne réutilisez jamais un numéro de version déjà publié.
- Conserver l'identifiant du build et le commit Git associés à chaque publication.

## Checklist mise en production
- [ ] API production validée avec HTTPS.
- [ ] Clé Stripe publique de production autorisée par le propriétaire.
- [ ] Aucun compte, billet ou identifiant de test dans les données embarquées.
- [ ] `EXPO_PUBLIC_API_BASE_URL` pointe vers la production.
- [ ] Schéma `flylight` conforme.
- [ ] Captures, politique de confidentialité et déclaration des données prêtes.
- [ ] Tests automatiques et workflow vert.
