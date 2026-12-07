---
name: add-api-endpoint
description: Use when adding or changing a REST API endpoint in the Domora backend (a new route under /api, a new action on a property, viewing request or profile).
---

# Nova API končna točka

1. Preberi pripadajočo zgodbo v `docs/05-uporabniske-zgodbe.md` ali `docs/specs/`.
2. Dodaj pot v obstoječi router: oglasi `backend/src/listings.ts`, ogledi `backend/src/viewings.ts`,
   profil `backend/src/accounts.ts`. Novega routerja ne ustvarjaj brez razloga.
3. Vrstni red v obravnavi:
   - `viewer(res, [vloge])` – 401/403 pred vsem drugim
   - `id(req.params.id)` za UUID, `z.object({...}).strict().parse(req.body)` za telo
   - zapisovanje v `lockedProperty(deps, propertyId, async (tx, p) => ...)`; znotraj uporabljaj samo `tx`
   - lastništvo: `owner(res, p)` za oglas; za lastno zahtevo filtriraj po `seekerId: user.id` in vrni 404
   - stanje in čas preveri **znotraj** transakcije (409 za napačno stanje)
4. Napake: `throw new HttpError(status, "Slovensko sporočilo.")`. `try/catch` ni potreben, Express 5 ujame
   zavrnjene obljube.
5. Odgovor naj vsebuje samo dovoljena polja (`publicSelect`, `requestView`); nikoli `exactAddress` brez pravice.
6. Testi po skillu `write-tests`: uspeh, 401, tuj zapis, napačno stanje.
7. Frontend kliče prek `request()` iz `frontend/src/session.tsx`.
8. `npm run lint && npm test && npm run build`.
