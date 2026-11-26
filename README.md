# Visit Tracker

A standalone Angular 19 application for role-based sign-in and member home-page visit tracking. All session and visit data is stored in the browser's LocalStorage.

## Run locally

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200). For a production build, run `npm run build`; for unit tests, run `npm test`.

## Demo accounts

| Username | Password | Role |
| --- | --- | --- |
| `user1@localhost` | `user1@12345678` | member |
| `user2@localhost` | `user2@12345678` | member |
| `admin1@localhost` | `admin1@87651234` | admin |

## Routes and access

- `/login` is available while signed out. An authenticated user visiting it is redirected to `/home`.
- `/home` requires authentication. Each member entry records a visit; admin entries do not.
- `/summary` requires an authenticated admin. Members are redirected to `/home`, and signed-out users are sent to `/login`.

## LocalStorage format

- `visit-tracker.auth`: the active user object, for example `{"username":"user1@localhost","role":"member"}`.
- `visit-tracker.visits`: an array of visit objects, for example `[{"username":"user1@localhost","visitedAt":"2026-01-15T10:30:00.000Z"}]`. The summary derives per-member counts from this history.

Sign out removes the active user session but preserves visit history.
