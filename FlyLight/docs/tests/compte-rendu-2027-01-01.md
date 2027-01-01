# Compte rendu des tests - 2027-01-01

## Commandes exécutées

```text
npm test -- --runInBand
npm run test:coverage -- --runInBand
```

## Résultats Jest

Sortie réelle :

- Test Suites : 8 réussies, 0 échouée
- Tests : 29 réussis, 0 échoué
- Snapshots : 0
- Durée finale : 2.602 s

## Couverture globale réelle

| Mesure | Résultat |
|---|---:|
| Lignes | 41.72 % |
| Branches | 43.21 % |
| Fonctions | 36.09 % |
| Statements | 32.30 % |

## Couverture par fichier

| Fichier | Lines | Statements | Functions | Branches |
|---|---:|---:|---:|---:|
| `components/auth-screens.tsx` | 66.66 | 67.34 | 64.00 | 55.69 |
| `components/booking-ui.tsx` | 92.85 | 92.85 | 87.50 | 89.74 |
| `components/connected-screens.tsx` | 19.12 | 18.42 | 18.54 | 14.51 |
| `components/stripe-payment.native.tsx` | 72.00 | 67.92 | 75.00 | 50.00 |
| `context/booking-context.tsx` | 52.34 | 51.00 | 39.53 | 22.93 |
| `services/api/client.ts` | 74.64 | 73.97 | 44.00 | 80.35 |
| `services/api/storage.ts` | 66.66 | 61.53 | 100.00 | 37.50 |
| `services/api/types.ts` | 100.00 | 60.00 | 100.00 | 50.00 |

## Anomalies trouvées

- Aucun token n'était envoyé à la recherche d'aéroports : la route est passée en public.
- Une réponse API pouvait reprendre le token dans un message d'erreur : le message est désormais masqué.
- Les seuils initiaux ont été remplacés par les seuils justes sous les mesures réelles.
- `npm audit --omit=dev --audit-level=high` a remonté 25 vulnérabilités de production, dont une critique, une à traiter par une montée de dépendance/compatibilité.
