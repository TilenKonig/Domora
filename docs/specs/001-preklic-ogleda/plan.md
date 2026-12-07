# 001 – Tehnični načrt

Brez migracije in novih odvisnosti: status `CANCELLED` in stolpec `decided_at` že obstajata.

## Backend (`backend/src/viewings.ts`)

`POST /api/my/requests/:id/cancel`, brez telesa.

1. `viewer(res, ["SEEKER", "ADVERTISER"])`.
2. Poišči zahtevo z `{ id, seekerId: user.id }`; če je ni, 404 (ne razkrije tujih zahtev).
3. `lockedProperty()` nad oglasom zahteve (isti zaklep kot potrjevanje, zato ni tekme s `confirm`).
4. V transakciji znova preberi zahtevo; če status ni `PENDING`/`CONFIRMED` ali je `startsAt <= now`, 409.
5. Nastavi `status: "CANCELLED"`, `decidedAt: now`.

Termin se sprosti sam (prosti so termini brez `CONFIRMED` zahteve), naslov pa se skrije sam
(`requestView` ga doda samo pri `CONFIRMED`).

## Frontend (`frontend/src/Viewings.tsx`, `MyViewings`)

- Gumb »Prekliči ogled« pri `PENDING`/`CONFIRMED` s prihodnjim terminom.
- `ConfirmDialog` iz `ui.tsx`, nato `request()` in osvežitev seznama; napaka se prikaže uporabniku.

## Testi

- `backend/tests/viewings.test.ts`: uspeh, 401, tuja zahteva (404), začet termin in napačen status (409).
- `frontend/src/Viewings.test.tsx`: vidnost gumba in klic po potrditvi.
- Playwright MCP: ročni preizkus na lokalni aplikaciji.
