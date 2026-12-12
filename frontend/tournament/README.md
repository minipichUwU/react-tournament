# 30 — Tournoi de baby-foot

Les joueurs s'inscrivent (seuls ou en équipe de deux), l'organisateur génère le tableau (têtes de série selon l'Elo, exempts) ou la poule. Chaque score est saisi par un joueur du match et confirmé par l'adversaire ; seuls les scores confirmés font avancer le tableau et évoluer l'Elo (K = 32).

Application React (TypeScript strict, Vite, React Router, Sass). Les appels à l'API sont **bouchonnés** dans `src/mocks/api.ts` : l'application fonctionne seule, sans backend. Les données de démonstration (`src/mocks/data.ts`) sont en mémoire et réinitialisées à chaque rechargement.

Spécification de l'API : [`project/CLAUDE.md`](../../../CLAUDE.md), §5.30.

## Démarrer

Version de Node : **26.13.1** (fichier `.nvmrc`), avec npm 11.20 ; Vite 8.3, React 19.3 et React Router 8.5.

```bash
nvm use            # lit .nvmrc (nvm install si la version manque)
npm install
npm run dev        # http://localhost:5130
```

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 5130 |
| `npm run build` | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5130 |
| `npm run lint:styles` | Vérifie que la feuille Sass `src/styles/main.scss` compile |

Avec Docker, depuis ce dossier : `docker compose up --build -d` (même port), `docker compose down` pour arrêter.

## Comptes de démonstration

Rappelés sur la page de connexion (bouton « Utiliser »).

| E-mail | Mot de passe | Rôle |
|---|---|---|
| admin@example.com | admin123 | ADMIN |
| alice@example.com | alice123 | USER — organise la Coupe d'automne, a un score à confirmer |
| bob@example.com | bob123 | USER — a saisi un score en attente |
| chloe@example.com | chloe123 | USER |
| david@example.com | david123 | USER |
| emma@example.com | emma123 | USER |
| farid@example.com | farid123 | USER |

## Routes

Toutes les routes, sauf `/login`, exigent d'être connecté. Les routes **ADMIN** redirigent un utilisateur simple vers l'accueil.

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Connexion |
| `/` | `TournamentsPage` | Connecté | Tournois et création |
| `/tournaments/:id` | `TournamentPage` | Connecté | Inscription, arbre du tableau ou grille de poule |
| `/matches` | `MyMatchesPage` | Connecté | Saisie et confirmation des scores |
| `/ranking` | `RankingPage` | Connecté | Classement Elo |
| `/players/:id` | `PlayerPage` | Connecté | Profil joueur : Elo, historique |

## Endpoints bouchonnés

Mêmes routes, DTO, règles métier et format d'erreur que l'API Spring Boot.

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/tournaments?status=`
- `POST /api/tournaments`
- `GET /api/tournaments/{id}`
- `POST /api/tournaments/{id}/registrations`
- `DELETE /api/tournaments/{id}/registrations/me`
- `POST /api/tournaments/{id}/start` — organisateur
- `PUT /api/tournaments/matches/{matchId}/score` — 10 points gagnants
- `POST /api/tournaments/matches/{matchId}/confirm` — camp adverse
- `POST /api/tournaments/matches/{matchId}/dispute` — camp adverse
- `GET /api/tournaments/me/matches`
- `GET /api/tournaments/ranking`
- `GET /api/tournaments/players/{userId}`
- `GET /api/tournaments/players`

## Organisation

```
src/
├── main.tsx          # point d'entrée
├── App.tsx           # contexte d'authentification, en-tête, routes
├── pages/            # une page par route
├── mocks/api.ts      # API bouchonnée (mockApi)
├── mocks/data.ts     # données de démonstration
└── styles/main.scss  # feuille de style unique
```

## Architecture & Démarche de refactoring

1. **Composants UI autoporteurs & Storybook (`src/components/`)**
   - Extraction des éléments d'interface depuis `src/pages/` vers des composants réutilisables et typés (`Alert`, `BackLink`, `Badge`, `Bracket`, `Button`, `Card`, `Field`, `Grid`, `LoginLayout`, `MatchCard`, `NarrowPage`, `PageHeader`, `Row`, `Stack`, `StatCard`, `StatusMessage`, `Table`, `Text`).
   - Chaque composant regroupe son implémentation (`.tsx`), sa feuille de style (`.scss`) et ses stories Storybook (`.stories.tsx`) couvrant ses variantes et états.
   - Suppression de toute responsabilité CSS (`className`) dans `src/pages/` tout en conservant le rendu visuel d'origine.
   - Commandes : `npm run storybook` (port 6006) et `npm run build-storybook`.

2. **Intégration Backend & UX/UI (`src/mocks/api.ts`)**
   - Remplacement des bouchons par des appels HTTP `fetch` vers le backend Spring Boot (`http://localhost:8080`, configurable via `VITE_API_URL`).
   - Gestion des états de chargement, des erreurs (`ApiError`) et des messages de confirmation (`Alert` `success` / `error`).

3. **Authentification, Expiration & Refresh Token**
   - Conservation des jetons `accessToken` et `refreshToken` en mémoire (jamais dans `localStorage`).
   - Interception des réponses `401` sur les routes protégées, rafraîchissement automatique via `POST /api/auth/refresh` (avec mutualisation des appels concurrents) et ré-exécution de la requête ; déconnexion propre via `POST /api/auth/logout` en cas d'échec.

4. **Gestion des utilisateurs (CRUD)**
   - Ajout de `src/pages/UsersPage.tsx` (`/users`, protégée par rôle `ADMIN`) permettant de lister, créer, modifier et supprimer des utilisateurs via `/api/users`.

5. **Tests E2E Playwright (`e2e/tournament.spec.ts`)**
   - Configuration dans `playwright.config.ts` et test du parcours complet (connexion administrateur → création d'un tournoi → redirection).
   - Commande : `npm run test:e2e` (nécessite le backend démarré sur `http://localhost:8080`).
