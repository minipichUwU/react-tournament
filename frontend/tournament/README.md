# 30 — Tournoi de baby-foot

Application React (TypeScript strict, Vite, React Router, Sass) branchée sur le backend Spring Boot de la plateforme EPITA MTI.

Les joueurs s'inscrivent (seuls ou en équipe de deux), l'organisateur génère le tableau (têtes de série selon l'Elo, exempts) ou la poule. Chaque score est saisi par un joueur du match et confirmé par l'adversaire ; seuls les scores confirmés font avancer le tableau et évoluer l'Elo (K = 32).

## Démarrer

Version de Node fixée dans `.nvmrc` : **26.13.1** (npm 11.20), avec Vite 8.3, React 19.3 et React Router 8.5.

```bash
nvm use            # lit .nvmrc
npm install
npm run dev        # http://localhost:5130
```

URL du backend : `http://localhost:8080` par défaut, surchargeable via `VITE_API_URL`.

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 5130 |
| `npm run build` | Vérification TypeScript (`tsc -b`, strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5130 |
| `npm run lint:styles` | Vérifie la compilation Sass de `src/styles/main.scss` |
| `npm run storybook` | Lance Storybook sur le port 6006 |
| `npm run build-storybook` | Build statique de Storybook dans `storybook-static/` |
| `npm run test:e2e` | Lance la suite de tests E2E Playwright (9 tests) |

Avec Docker, depuis ce dossier : `docker compose up --build -d` (port 5130), `docker compose down` pour arrêter.

## Routes

Toutes les routes, sauf `/login`, exigent d'être connecté. Les routes **ADMIN** redirigent un utilisateur simple (`USER`) vers `/`.

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Connexion |
| `/` | `TournamentsPage` | Connecté | Liste des tournois et création |
| `/tournaments/:id` | `TournamentPage` | Connecté | Inscription, arbre du tableau ou grille de poule |
| `/matches` | `MyMatchesPage` | Connecté | Saisie, confirmation et contestation des scores |
| `/ranking` | `RankingPage` | Connecté | Classement Elo |
| `/players/:id` | `PlayerPage` | Connecté | Profil joueur : Elo, statistiques et historique |
| `/users` | `UsersPage` | `ADMIN` | Gestion des utilisateurs (CRUD) |

## Endpoints backend consommés

Appels HTTP `fetch` vers `${VITE_API_URL ?? 'http://localhost:8080'}` (implémentés dans `src/mocks/api.ts`) :

- **Authentification :** `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Tournois & matchs :**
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
- **Utilisateurs (`ADMIN`) :** `GET /api/users`, `POST /api/users`, `PUT /api/users/{id}`, `DELETE /api/users/{id}`

## Organisation du code

```text
├── .nvmrc                  # version Node (26.13.1)
├── .storybook/             # configuration Storybook (Vite + React)
├── e2e/                    # tests E2E Playwright (auth, tournament, users, matches-ranking)
├── playwright.config.ts    # configuration Playwright (webServer Vite sur :5130)
└── src/
    ├── main.tsx            # point d'entrée
    ├── App.tsx             # contexte d'authentification, gardes de routes, AppLayout
    ├── components/         # 19 composants UI autoporteurs (.tsx + .scss + .stories.tsx)
    ├── pages/              # pages métier sans responsabilité CSS (aucun className ni style)
    ├── mocks/api.ts        # client HTTP (fetch, timeout, refresh token, ApiError)
    └── styles/
        ├── _tokens.scss    # variables Sass et mixin responsive partagés
        └── main.scss       # reset et typographie globale uniquement
```

## Démarche de refactoring & choix techniques

Chaque étape a été faite dans un ordre précis (visible dans l'historique Git) pour avancer proprement sans tout casser d'un coup :

1. **Extraction des composants UI (`src/components/`)**
   - Tant que l'API est bouchonnée en mémoire, tout tourne sans réseau. C'est le meilleur moment pour découper l'interface sans mélanger bugs visuels et bugs serveur, et pour préparer des briques réutilisables avant d'ajouter de nouvelles pages.
   - Découpage en 19 composants autoporteurs (`.tsx` + `.scss` + `.stories.tsx`) : `Alert`, `AppLayout`, `BackLink`, `Badge`, `Bracket`, `Button`, `Card`, `Field`, `Grid`, `LoginLayout`, `MatchCard`, `NarrowPage`, `PageHeader`, `Row`, `Stack`, `StatCard`, `StatusMessage`, `Table`, `Text`.
   - Aucun `className` ni style inline dans `src/pages/` ou `src/App.tsx`.

2. **Nettoyage du CSS et fidélité visuelle (`src/styles/_tokens.scss`, `src/styles/main.scss`)**
   - Une fois les composants créés, il faut leur rendre exactement le CSS d'origine et vider `main.scss` des doublons, sinon les styles se marchent dessus et les composants ne sont pas vraiment indépendants.
   - Variables et `@mixin narrow` centralisés dans `_tokens.scss` ; `main.scss` ne garde plus que le reset et la typographie de base.

3. **Mise en place de Storybook (`.storybook/`, `*.stories.tsx`)**
   - Juste après avoir isolé le CSS, Storybook permet de vérifier visuellement chaque composant et ses variantes tout seul, avant de toucher aux appels réseau.
   - Stories pour les 19 composants et leurs principaux états (`Button`, `Badge`, `MatchCard`, `AppLayout`, `StatusMessage`, etc.).

4. **Branchement du backend et UX (`src/mocks/api.ts`)**
   - Comme l'UI et les composants de feedback (`StatusMessage`, `Alert`, boutons désactivés) sont déjà prêts, remplacer les mocks par de vrais appels `fetch` reste isolé dans `api.ts` sans risque de casser l'affichage.
   - Appels vers `VITE_API_URL` (`http://localhost:8080` par défaut), timeout de 65 s via `AbortController` (pour supporter la latence simulée `HIGH` de 60 s du backend) et messages d'erreur clairs en français en cas de panne réseau ou timeout.

5. **Authentification, expiration et refresh token (`src/mocks/api.ts`, `src/App.tsx`)**
   - Le refresh sur `401` dépend du vrai client HTTP branché juste avant, et le poser avant d'ajouter de nouvelles pages sécurise automatiquement la suite.
   - Jetons gardés en mémoire uniquement (jamais dans `localStorage`), rafraîchissement automatique sur `401` via `POST /api/auth/refresh` (un seul appel partagé si plusieurs requêtes échouent en même temps), et déconnexion propre via `POST /api/auth/logout`.

6. **Page de gestion des utilisateurs — CRUD (`src/pages/UsersPage.tsx`)**
   - Cette page arrive une fois les composants, le client HTTP et la protection `ADMIN` en place ; elle réutilise tout sans dupliquer de code ni ajouter de CSS.
   - Route `/users` réservée aux `ADMIN` : liste, création, modification et suppression via `/api/users`.

7. **Tests E2E Playwright (`e2e/`)**
   - Les écrans, routes et appels API étant stabilisés, on écrit les tests sur le parcours final sans avoir à les réparer à chaque étape.
   - 9 tests dans 4 fichiers, autonomes grâce à `page.route('**/api/**')` (pas besoin de lancer le backend pour `npm run test:e2e`) :
     - `e2e/auth.spec.ts` : redirections, mauvais identifiants, blocage `/users` pour un `USER`, refresh auto sur `401`, déconnexion.
     - `e2e/tournament.spec.ts` : connexion admin et création d'un tournoi.
     - `e2e/users.spec.ts` : CRUD complet sur `/users`.
     - `e2e/matches-ranking.spec.ts` : saisie/confirmation de score, classement Elo et profil joueur.
