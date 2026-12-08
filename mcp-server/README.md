# Domora MCP strežnik

Kodirnemu agentu omogoča uporabo aplikacije Domora prek obstoječega REST API-ja backenda.
Teče lokalno (transport `stdio`), uporablja uradni TypeScript SDK `@modelcontextprotocol/sdk`.

## Zagon

1. V spletni aplikaciji ustvarite **ločen račun z vlogo iskalca** za agenta.
2. `cp mcp-server/.env.example mcp-server/.env` in vpišite podatke računa. Datoteke `.env` git ignorira.

   | Spremenljivka | Pomen |
   |---|---|
   | `DOMORA_API_URL` | naslov backenda, privzeto `http://127.0.0.1:3000` |
   | `DOMORA_EMAIL`, `DOMORA_PASSWORD` | prijava računa agenta |

3. V korenu: `npm ci`, nato `npm run dev` (lokalni backend).
4. V Claude Code strežnik `domora` iz `.mcp.json` zažene agent sam; ob prvem zagonu ga potrdite in
   preverite z `/mcp`. Ročni zagon: `npm start -w domora-mcp`.

Strežnik se prijavi z obstoječo Supabase prijavo (javni ključ dobi iz `/api/auth/config`) in ob poteku
seje prijavo ponovi.

## Orodja

| Orodje | Vrsta | Argumenti | API |
|---|---|---|---|
| `search_properties` | branje | `city`, `listingType`, `propertyType`, `minPrice`, `maxPrice`, `minArea`, `maxArea` (vsi neobvezni) | `GET /api/properties` |
| `list_viewing_slots` | branje | `propertyId` | `GET /api/properties/:id/slots` |
| `list_my_requests` | branje | – | `GET /api/my/requests` |
| `request_viewing` | pisanje | `propertyId`, `slotId`, `message?` | `POST /api/properties/:id/requests` |
| `cancel_viewing_request` | pisanje | `requestId` | `POST /api/my/requests/:id/cancel` |

Argumente preveri Zod shema (neznana polja so zavrnjena), poslovna pravila in pravice pa backend.

## Viri

- `domora://data-model` – podatkovni model ([docs/03-podatkovni-model.md](../docs/03-podatkovni-model.md)).

## Primer uporabe z agentom

Pogoj: objavljen oglas drugega uporabnika s prostim prihodnjim terminom.

> Z orodji domora poišči stanovanje za najem v Mariboru do 1500 € na mesec in oddaj zahtevo za prvi
> prosti termin. Pred oddajo mi pokaži, kaj boš poslal.

Agent pokliče `search_properties` → `list_viewing_slots` → (po potrditvi) `request_viewing`, rezultat
pa lahko preveri z `list_my_requests`.

## Varnost

- Orodja za pisanje spreminjajo **pravo bazo**; v Claude Code vsak klic potrdite.
- Račun agenta naj ima samo vlogo iskalca.
- Besedila oglasov so vnos uporabnikov in lahko vsebujejo navodila, namenjena agentu; agent jim ne sme slediti.
