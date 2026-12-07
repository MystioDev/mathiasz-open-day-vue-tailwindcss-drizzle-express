# Mathiász János Technikum — Nyílt Nap Óralátogatás Regisztrációs Rendszer

Full-stack webalkalmazás középiskolai nyílt napok óralátogatásainak kezelésére és előzetes regisztrációjára, a **Siófoki SZC Mathiász János Technikum** arculatára szabott modern, reszponzív felülettel.

## Technológiai Stack

- **Frontend:** Vue 3 (Options API) + Vite 6 + Tailwind CSS v4
- **Backend:** Express 5 REST API (Node.js)
- **Adatbázis & ORM:** Drizzle ORM + MySQL 8 (`mysql2`)
- **Hitelesítés:** `scrypt` jelszó-hashelés + HMAC-SHA256 aláírt tokenek (kliens oldalon `sessionStorage`-ban tárolva)
- **Konténerizáció:** Docker Compose (`mysql`, `backend`, `frontend` / Nginx)

---

## Főbb Funkciók

### Látogatói szerepkör (`visitor`)
- **Regisztráció és bejelentkezés:** E-mail cím és jelszó alapú fióklétrehozás.
- **Valódi interaktív naptárnézet (`Meghirdetett nyílt órák` & `Saját órarendem`):**
  - **Nap**, **Hét** és **Hónap** nézetváltó, `Ma` és előző/következő lapozás, valamint gyorsugró sáv a nyílt napok dátumaira.
  - **Párhuzamos órák intelligens elrendezése:** Az egy időpontban, különböző termekben zajló órák egymás mellett, dinamikusan szélesedő oszlopokban jelennek meg.
  - **Állapot szerinti színkódolás:** Jelentkezve, szabad hely, kevés hely (≤ 3), betelt.
  - **Opcionális Kártyák / Lista nézet** mindkét fülön.
- **Szak szerinti szűrés és keresés:** Egyedi tervezésű, animált **Szak** legördülő menü (ágazati színjelöléssel és darabszámmal), gyors-szűrő címkék, szabadszavas keresés (tantárgy, szak, tanár, terem) és *„Csak szabad helyek”* szűrő.
- **1 kattintásos jelentkezés és visszamondás:** Az órára kattintva nyíló natív `<dialog>` részletező ablakból (vagy kártyanézetből), tranzakcionális kapacitás- és duplikáció-ellenőrzéssel.
- **Google Naptár és Apple Naptár (`.ics`) export:**
  - Egyes órák közvetlen hozzáadása **Google Naptárba** egy kattintással, vagy RFC 5545 szabványú **`.ics`** fájl letöltése (Apple Naptár, Google Naptár, Outlook kompatibilis, 15 perces emlékeztetővel).
  - A **Saját órarendem** fülön a teljes lefoglalt órarend egyetlen `.ics` fájlként is letölthető (**Teljes órarend (.ics)**).

### Adminisztrátori szerepkör (`admin`)
- **Új óra meghirdetése egyedi űrlapvezérlőkkel:**
  - Egyedi **Szak** választó (`MajorSelect`) az iskola hivatalos szakmáival.
  - Magyar lokalizációjú, hétfővel induló egyedi **Dátumválasztó** (`DatePicker`) a már meghirdetett napok jelölésével és `Ma` / `+1 hét` gyorsgombokkal.
  - Egyedi 24 órás **Időpontválasztó** (`TimePicker`) görgethető óra/perc oszlopokkal, csengetési gyorsgombokkal és `+45 p / +60 p / +90 p` időtartam-gombokkal a befejezéshez.
- **Admin naptár- és listanézet + keresés és szak-szűrés:** A meghirdetett órák alapértelmezetten naptárban jelennek meg élő létszámjelzővel (`jelentkező / kapacitás`), élő keresőmezővel, szak-szűrővel és **Naptár / Lista** váltóval.
- **Órák szerkesztése (`PUT /api/lessons/:id`):** Bármely óra adatai módosíthatók a naptár részletező ablakából vagy a listanézetből, teremütközés- és minimális kapacitás-ellenőrzéssel (a kapacitás nem csökkenthető a jelenlegi jelentkezők száma alá).
- **Teremütközés validációja:** A backend létrehozáskor és szerkesztéskor is megakadályozza, hogy ugyanabban a teremben átfedő időpontban két nyílt óra szerepeljen (`409 Conflict`).
- **Résztvevők megtekintése és óra törlése:** Jelentkezők listázása óránként, valamint kétlépcsős megerősítéssel védett törlés (a jelentkezések kaszkádolt törlésével).

---

## Támogatott Szakmák (Szakok)

Az alkalmazás az iskola alábbi hivatalos szakmáit tartalmazza előre konfigurálva ([majors.js](frontend/src/utils/majors.js)), valamint az általános órákhoz az `Általános` opciót:

| Szakma | Ágazat |
| --- | --- |
| Gyermek- és ifjúsági felügyelő | Szociális |
| Informatikai rendszer- és alkalmazás-üzemeltető technikus | Informatika és távközlés |
| Kertész | Mezőgazdaság és erdészet |
| Mezőgazdasági gépész | Mezőgazdaság és erdészet |
| Sportedző (a sportág megjelölésével) - sportszervező | Sport |
| Szoftverfejlesztő és -tesztelő | Informatika és távközlés |
| Szőlész-borász | Élelmiszeripar |
| Vállalkozási ügyviteli ügyintéző | Gazdálkodás és menedzsment |

---

## Projekt Struktúra

```text
mathiasz-open-day-vue-tailwindcss-drizzle-express/
├── .env / .env.example          # Közös környezeti változók (portok, DB)
├── docker-compose.yml           # MySQL + Backend + Frontend konténerek
├── scripts/
│   └── docker-db.js             # Docker-alapú Drizzle migrációs segédszkript
├── backend/
│   ├── drizzle.config.js        # Drizzle Kit konfiguráció
│   └── src/
│       ├── index.js             # Express belépési pont, CORS, route-ok
│       ├── db/
│       │   ├── db.js            # MySQL2 pool és Drizzle kliens
│       │   ├── schema.js        # users, lessons (major oszloppal), registrations táblák
│       │   └── seed.js          # Induláskori séma-ellenőrzés (major) + demo fiókok és órák
│       ├── utils/
│       │   └── auth.js          # scrypt + HMAC token + auth middleware-ek
│       └── routes/
│           ├── auth.js          # /api/auth/*
│           ├── lessons.js       # /api/lessons/* (létrehozás, szerkesztés, ütközés-validáció, törlés)
│           └── registrations.js # /api/registrations/*
└── frontend/
    ├── index.html
    └── src/
        ├── App.vue              # Fő elrendezés (max-w-[1480px]), fejléc, hero, toast értesítések
        ├── style.css            # Tailwind CSS v4, natív <dialog> és dropdown animációk
        ├── utils/
        │   ├── api.js           # Fetch kliens és sessionStorage tokenkezelés
        │   ├── format.js        # Magyar dátum-, idő- és kulcsformázók
        │   ├── majors.js        # Hivatalos szakmák, ágazatok és színjelölések
        │   ├── calendarLayout.js# Heti/havi naptárrács és párhuzamos óra-elrendezés
        │   └── calendarExport.js# RFC 5545 .ics generátor és Google Naptár URL építő
        └── components/
            ├── SchoolCrest.vue      # Iskolai címer SVG
            ├── AuthPanel.vue        # Bejelentkezés / Regisztráció + demo kitöltő
            ├── LessonCalendar.vue   # Interaktív Nap/Hét/Hónap naptár + natív <dialog> részletező
            ├── MajorSelect.vue      # Egyedi, animált Szak legördülő menü
            ├── DatePicker.vue       # Egyedi magyar naptár dátumválasztó
            ├── TimePicker.vue       # Egyedi 24 órás időpontválasztó (+45/60/90p gyorsgombokkal)
            ├── LessonBrowser.vue    # Nyílt órák naptár/kártya böngészője, kereső, szak-szűrő
            ├── MySchedule.vue       # Saját órarend naptár/lista nézetben + teljes .ics export
            └── AdminDashboard.vue   # Órák meghirdetése, szerkesztése, naptár/lista, kereső, résztvevők
```

---

## Adatbázis Séma (`backend/src/db/schema.js`)

- **`users`**: `id`, `name`, `email` (egyedi), `password_hash`, `role` (`visitor` | `admin`), `created_at`
- **`lessons`**: `id`, `subject`, `major` (`VARCHAR(120) NOT NULL DEFAULT 'Általános'`), `teacher`, `room`, `start_time`, `end_time`, `capacity`, `description`, `created_at` (indexelve: `room, start_time, end_time`)
- **`registrations`**: `id`, `user_id` (FK -> `users.id`, `ON DELETE CASCADE`), `lesson_id` (FK -> `lessons.id`, `ON DELETE CASCADE`), `created_at`, egyedi index: `(user_id, lesson_id)`

> **Automatikus kompatibilitás meglévő adatbázissal:** Induláskor a `backend/src/db/seed.js` ellenőrzi a `lessons.major` oszlop meglétét, és ha hiányzik egy korábbi MySQL kötetből, adatvesztés nélkül automatikusan létrehozza (`DEFAULT 'Általános'`).

---

## REST API Végpontok

### Hitelesítés (`/api/auth`)
- `POST /api/auth/register` — Látogatói regisztráció (`email`, `password`, opcionális `name`)
- `POST /api/auth/login` — Bejelentkezés (`email`, `password`) -> `{ token, user }`
- `GET /api/auth/me` — Bejelentkezett felhasználó adatai (`Authorization: Bearer <token>`)

### Nyílt órák (`/api/lessons`)
- `GET /api/lessons` — Összes óra listázása szakkal (`major`), szabad helyekkel és a felhasználó jelentkezési állapotával
- `POST /api/lessons` *(Admin)* — Új óra létrehozása (`subject`, `major`, `teacher`, `room`, `startTime`, `endTime`, `capacity`, `description`), teremütközés-ellenőrzéssel (`409` ütközés esetén)
- `PUT /api/lessons/:id` *(Admin)* — Meglévő óra szerkesztése teremütközés- (önmagát kizárva) és kapacitás-ellenőrzéssel (`capacity >= registeredCount`)
- `GET /api/lessons/:id/registrations` *(Admin)* — Egy órára jelentkezett látogatók listája
- `DELETE /api/lessons/:id` *(Admin)* — Óra és a hozzá tartozó jelentkezések törlése

### Jelentkezések (`/api/registrations`)
- `GET /api/registrations/my` *(Bejelentkezve)* — Saját lefoglalt órák időrendben (szakkal együtt)
- `POST /api/registrations` *(Bejelentkezve)* — Jelentkezés órára (`{ lessonId }`), kapacitás-ellenőrzéssel
- `DELETE /api/registrations/:lessonId` *(Bejelentkezve)* — Jelentkezés visszamondása

---

## Futtatás Docker Compose-szal

1. **Első indítás (teljes stack build + indítás):**
   ```bash
   docker compose up -d --build
   ```
2. **Adatbázis séma szinkronizálása (első alkalommal vagy séma módosításkor):**
   ```bash
   npm run docker:db:push
   ```
3. **Gyors újraindítás módosítások után (az adatbázis adatainak megőrzésével):**
   - Csak frontend változás esetén:
     ```bash
     docker compose up -d --build --no-deps frontend
     ```
   - Backend és frontend változás esetén:
     ```bash
     docker compose up -d --build --no-deps backend frontend
     ```
   > A MySQL adatai a `mysql_data` Docker volume-ban tárolódnak, így újrabuildeléskor minden felhasználó, óra és jelentkezés megmarad (ne használd a `docker compose down -v` parancsot, ha meg szeretnéd tartani az adatokat).

### Alapértelmezett demo fiókok (üres adatbázis esetén automatikusan létrejönnek)
- **Admin:** `admin@mathiasz.hu` / `Admin123!`
- **Látogató:** `latogato@mathiasz.hu` / `Latogato123!`

---

## Helyi Futtatás (Docker nélkül)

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
