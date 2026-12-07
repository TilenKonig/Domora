---
name: write-tests
description: Use when writing or extending tests in Domora, for backend API endpoints (node:test) or frontend React components (Vitest and Testing Library).
---

# Pisanje testov

Ime testa se začne z oznako zgodbe ali funkcionalnosti: `"US-16 confirms only one request"`.
Testi ne smejo klicati prave baze, Supabase ali omrežja.

## Backend (`backend/tests/<modul>.test.ts`)

Vzorec: `backend/tests/accounts.test.ts`.

- `node:test` in `node:assert/strict`.
- Nadomestni `ApiDependencies`: samo metode `db` in `auth().auth.getUser`, ki jih pot res kliče.
- Za `lockedProperty()` nadomesti `db.$transaction: (fn) => fn(tx)`; `tx` potrebuje `$queryRaw`,
  `property.findUnique` in modele, ki jih pot uporablja.
- Strežnik: `createApp({} as RegistrationDependencies, { apiRouter: createApiRouter(deps) })`,
  `listen(0, "127.0.0.1")`, `fetch`, v `finally` zapri.
- ID-ji v poti morajo biti veljavni UUID.
- Preveri status odgovora **in** kaj je bilo zapisano (ali da ni bilo nič).

Zagon: `npm test -w backend`

## Frontend (`frontend/src/<Komponenta>.test.tsx`)

Vzorec: `frontend/src/Viewings.test.tsx`.

- Vitest + Testing Library, `userEvent` za klike.
- `vi.mock("./session", ...)` z `useSession`, `request: vi.fn()`, `ApiError`.
- Komponente z usmerjanjem ovij v `<MemoryRouter>`.
- jsdom nima `showModal`/`close`: test z `Modal` ali `ConfirmDialog` ju mora nadomestiti (glej `Viewings.test.tsx`).
- Išči po vlogi in vidnem besedilu (`findByRole`), ne po CSS razredih.
- Preveri klic `request` (pot, metoda) in kar vidi uporabnik.

Zagon: `npm test -w frontend`
