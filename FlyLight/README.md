# FlyLight

[![Tests](https://github.com/Silane-la-banane/FlyLight/actions/workflows/tests.yml/badge.svg)](https://github.com/Silane-la-banane/FlyLight/actions/workflows/tests.yml)
[![Code quality](https://github.com/Silane-la-banane/FlyLight/actions/workflows/code-quality.yml/badge.svg)](https://github.com/Silane-la-banane/FlyLight/actions/workflows/code-quality.yml)

Documentation :
- [Conception](docs/conception/enchainement-ecrans.md)
- [Plan de tests](docs/tests/plan-de-tests.md)
- [Déploiement mobile](docs/deploiement/mobile.md)
- [CI/CD](docs/ci-cd.md)

FlyLight est une application mobile de réservation de vols, développée avec
React Native, Expo et TypeScript. Elle accompagne l'utilisateur depuis la
recherche d'un voyage jusqu'au paiement et à la consultation de ses billets.

## Fonctionnalités

- Recherche d'un aéroport de départ et d'arrivée, avec choix de la date et des
  options disponibles ;
- sélection d'un vol et des sièges ;
- inscription, connexion et gestion du profil ;
- panier côté serveur et paiement sécurisé avec Stripe ;
- historique des réservations, détails des billets et suivi des paiements ;
- reprise automatique d'un paiement en attente au démarrage de l'application
  ou après reconnexion réseau.

Ce dépôt contient le client FlyLight. Les API d'authentification, de vols,
de paiements et de gestion des réservations sont fournies par un service
backend externe.

## Démarrer le projet

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## FlyLight API integration

The client app connects to authentication, airport and flight search, seat selection, the server-side cart, Stripe PaymentSheet, ticket history/details, and profile management. A pending payment confirmation is retried at app startup and after network reconnection. Company and airport-employee flows are not included.

- `EXPO_PUBLIC_API_BASE_URL` overrides the API base URL; it defaults to `https://api.flylights.space`.
- `EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` overrides the public Stripe test key fallback. Only a Stripe publishable key belongs in the app; never add a Stripe secret key.
- The session token is stored with Expo SecureStore on iOS/Android. On web, it remains in memory only, and native Stripe payments are not available.
- Stripe PaymentSheet uses native modules and requires an iOS/Android development or production build; it is not available in Expo Go.
- Password reset is not wired yet: the API guide requires a reset-link base URL that has not been specified.

Only use a staging API and test account for end-to-end testing that changes server data. The API guide currently documents only the production URL.

Run the app checks with:

```bash
npm test -- --runInBand
npx expo lint
npx tsc --noEmit
npx expo export --platform web
npx expo export --platform android
npx expo export --platform ios
```
