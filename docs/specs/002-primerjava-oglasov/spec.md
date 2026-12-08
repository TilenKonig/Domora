# 002 – Primerjava nepremičnin (F09)

## Zgodba

**US-22:** Kot obiskovalec želim primerjati do tri nepremičnine z istim namenom, da se lažje odločim,
katera mi najbolj ustreza.

## Sprejemni kriteriji

1. KO obiskovalec v seznamu nepremičnin izbere oglas za primerjavo, MORA sistem prikazati število
   izbranih oglasov; izbiro je mogoče tudi preklicati.
2. DOKLER sta izbrana manj kot dva oglasa, MORA sistem preprečiti odpiranje primerjave.
3. DOKLER so izbrani trije oglasi, MORA sistem preprečiti izbiro četrtega.
4. DOKLER je izbran vsaj en oglas, MORA sistem preprečiti izbiro oglasa z drugim namenom (`SALE`/`RENT`).
5. KO obiskovalec odpre primerjavo, MORA sistem za vsak izbrani oglas prikazati naslovno fotografijo (oziroma nadomestek,
   če je ni), naslov s povezavo na oglas, kraj, vrsto, ceno, površino in ceno na kvadratni meter (pri najemu mesečno).
6. KO obiskovalec spremeni filtre ali razvrstitev, MORA sistem ohraniti izbiro in omogočiti njeno brisanje.
7. Primerjava ne sme prikazati natančnega naslova.

## Omejitve

- Prijava ni potrebna.
- Izbira ni shranjena: ob odhodu s seznama ali osvežitvi strani se izbriše.

## Izven obsega

Shranjevanje primerjav, deljenje povezave, izbira s strani podrobnosti oglasa, priljubljene (F08).
