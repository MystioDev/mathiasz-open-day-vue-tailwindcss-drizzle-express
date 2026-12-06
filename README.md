# Mathiász János Technikum — Nyílt Nap Óralátogatás Regisztrációs Rendszer

Full-stack webalkalmazás középiskolai nyílt napok óralátogatásainak kezelésére és előzetes regisztrációjára, a **Siófoki SZC Mathiász János Technikum** arculatára szabott modern, reszponzív felülettel.

## Technológiai Stack

- **Frontend:** Vue 3 (Options API) + Vite 6 + Tailwind CSS v4
- **Backend:** Express 5 REST API (Node.js)
- **Adatbázis & ORM:** Drizzle ORM + MySQL (`mysql2`)
- **Hitelesítés:** `scrypt` jelszó-hashelés + HMAC-SHA256 aláírt tokenek (kliens oldalon `sessionStorage`-ban tárolva)

---

## Főbb Funkciók

### Látogatói szerepkör (`visitor`)
- **Regisztráció és bejelentkezés:** E-mail cím és jelszó alapú fióklétrehozás.
- **Nyílt órák böngészése:** Tantárgy, tanár, időpont, terem és szabad helyek megtekintése, keresés és szűrés szabad férőhelyre.
- **1 kattintásos jelentkezés:** Tranzakcionális kapacitás- és duplikáció-ellenőrzéssel.
- **Saját órarend (`Órarendem`):** Lefoglalt órák időrendi áttekintése és jelentkezés visszamondása (a hely felszabadításával).

### Adminisztrátori szerepkör (`admin`)
- **Új óra meghirdetése:** Tantárgy, tanár, terem, kezdés/befejezés, kapacitás és opcionális leírás megadása.
- **Teremütközés validációja:** A backend megakadályozza, hogy ugyanabban a teremben átfedő időpontban két nyílt óra kerüljön meghirdetésre (`409 Conflict`).
- **Résztvevők megtekintése és óra törlése:** Jelentkezők listázása óránként, valamint óra törlése a hozzá tartozó jelentkezések kaszkádolt törlésével.

---

## Projekt Struktúra

```text
mathiasz-open-day-vue-tailwindcss-drizzle-express/
├── .env / .env.example          # Közös környezeti változók (portok, DB)
├── docker-compose.yml           # MySQL + Backend + Frontend konténerek
├── specification/               # Projekt specifikáció
├── backend/
│   ├── drizzle.config.js        # Drizzle Kit konfiguráció
│   └── src/
│       ├── index.js             # Express belépési pont, CORS, route-ok, seed
│       ├── db/
│       │   ├── db.js            # MySQL2 pool és Drizzle kliens
│       │   ├── schema.js        # users, lessons, registrations táblák
│       │   └── seed.js          # Demo fiókok és mintaórák inicializálása
│       ├── utils/
│       │   └── auth.js          # scrypt + HMAC token + auth middleware-ek
│       └── routes/
│           ├── auth.js          # /api/auth/*
│           ├── lessons.js       # /api/lessons/* (teremütközés-ellenőrzéssel)
│           └── registrations.js # /api/registrations/*
└── frontend/
    ├── index.html
    └── src/
        ├── App.vue              # Fő elrendezés, fejléc, hero, toast értesítések
        ├── style.css            # Tailwind CSS v4 belépési pont
        ├── utils/
        │   ├── api.js           # Fetch kliens és sessionStorage tokenkezelés
        │   └── format.js        # Magyar dátum- és időformázók
        └── components/
            ├── SchoolCrest.vue      # Iskolai címer SVG
            ├── AuthPanel.vue        # Bejelentkezés / Regisztráció + demo kitöltő
            ├── LessonBrowser.vue    # Nyílt órák böngészése és jelentkezés
            ├── MySchedule.vue       # Saját órarend és visszamondás
            └── AdminDashboard.vue   # Órák létrehozása, résztvevők, törlés
```

---

## Adatbázis Séma (`backend/src/db/schema.js`)

- **`users`**: `id`, `name`, `email` (egyedi), `password_hash`, `role` (`visitor` | `admin`), `created_at`
- **`lessons`**: `id`, `subject`, `teacher`, `room`, `start_time`, `end_time`, `capacity`, `description`, `created_at` (indexelve: `room, start_time, end_time`)
- **`registrations`**: `id`, `user_id` (FK -> `users.id`, `ON DELETE CASCADE`), `lesson_id` (FK -> `lessons.id`, `ON DELETE CASCADE`), `created_at`, egyedi index: `(user_id, lesson_id)`

---

## REST API Végpontok

### Hitelesítés (`/api/auth`)
- `POST /api/auth/register` — Látogatói regisztráció (`email`, `password`, opcionális `name`)
- `POST /api/auth/login` — Bejelentkezés (`email`, `password`) -> `{ token, user }`
- `GET /api/auth/me` — Bejelentkezett felhasználó adatai (`Authorization: Bearer <token>`)

### Nyílt órák (`/api/lessons`)
- `GET /api/lessons` — Összes óra listázása szabad helyekkel és a felhasználó jelentkezési állapotával
- `POST /api/lessons` *(Admin)* — Új óra létrehozása teremütközés-ellenőrzéssel (`409` ütközés esetén)
- `GET /api/lessons/:id/registrations` *(Admin)* — Egy órára jelentkezett látogatók listája
- `DELETE /api/lessons/:id` *(Admin)* — Óra és a hozzá tartozó jelentkezések törlése

### Jelentkezések (`/api/registrations`)
- `GET /api/registrations/my` *(Bejelentkezve)* — Saját lefoglalt órák időrendben
- `POST /api/registrations` *(Bejelentkezve)* — Jelentkezés órára (`{ lessonId }`), kapacitás-ellenőrzéssel
- `DELETE /api/registrations/:lessonId` *(Bejelentkezve)* — Jelentkezés visszamondása

---

## Demo Fiókok

A szerver indulásakor a `backend/src/db/seed.js` automatikusan létrehozza az alábbi tesztfiókokat (ha még nem léteznek) és néhány mintaórát:

- **Adminisztrátor:** `admin@mathiasz.hu` / `Admin123!`
- **Látogató:** `latogato@mathiasz.hu` / `Latogato123!`

> A munkamenet tokenjét a frontend a `sessionStorage`-ban tárolja (`mathiasz_open_day_token`), így a böngészőfül bezárásakor automatikusan törlődik.

---

## Helyi Futtatás

1. **Környezeti változók ellenőrzése:**
   Győződj meg róla, hogy a `.env` fájlban a MySQL adatok (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) megfelelnek a helyi adatbázisodnak.
2. **Függőségek telepítése:**
   ```bash
   npm install
   ```
3. **Adatbázis séma szinkronizálása (futó MySQL szükséges):**
   ```bash
   npm run db:push
   ```
4. **Backend és Frontend indítása (külön terminálokban):**
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3000/api/health`
