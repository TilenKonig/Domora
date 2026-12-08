# 002 – Tehnični načrt

Samo frontend: brez sprememb API, migracije in novih odvisnosti. `GET /api/properties` že vrne vse
potrebne podatke in izpušča `exactAddress` (kriterij 7).

## `frontend/src/Compare.tsx` (nova datoteka)

Ločena datoteka, ker je `Listings.tsx` že zelo velika. Komponenta `CompareBar`:

- prikaže število izbranih (»Izbrano 2/3«), gumb »Primerjaj« (onemogočen pri manj kot 2) in »Počisti izbiro«;
- primerjavo odpre v obstoječem `Modal` iz `ui.tsx` kot tabelo (razred `data-table`);
- v glavi stolpca je naslovna fotografija z obstoječima `Photo` in `PhotoFallback`;
- cena/m² je `money(price / areaM2)`.

## `frontend/src/Listings.tsx` (`Catalog`)

- Stanje `selected: Listing[]`. Hranijo se celi oglasi, ne samo ID-ji, zato izbira preživi filtriranje.
- Pod vsako kartico potrditveno polje »Primerjaj«. Je **zunaj** povezave kartice (dostopnost), zato
  `PropertyCard` (uporablja ga tudi domača stran) ostane nespremenjen.
- Polje je onemogočeno pri polni izbiri ali drugem namenu; razlog je zapisan ob njem.
- `CompareBar` je nad rezultati, tudi kadar ni zadetkov.

## Slogi

Nekaj pravil v `frontend/src/app.css` za polje in vrstico; tabela se na ozkem zaslonu pomika vodoravno
(`table-scroll`).

## Odločitev

Brez nove poti `/primerjava`: okno na seznamu zadošča in ne potrebuje dodatnih klicev API. Če bo kdaj
treba primerjavo deliti s povezavo, se ID-ji prenesejo v URL.

## Testi (`frontend/src/Listings.test.tsx`)

Najmanj dva oglasa za primerjavo, omejitev treh, blokada drugega namena, izračun cene/m², ohranitev
izbire po filtriranju.

## Dokumentacija

US-22 se doda v `docs/05-uporabniske-zgodbe.md`.
