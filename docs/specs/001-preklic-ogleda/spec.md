# 001 – Preklic ogleda (F11)

## Zgodba

**US-21:** Kot interesent želim preklicati svojo zahtevo ali potrjen ogled pred začetkom termina,
da oglaševalec ne računa name in se termin sprosti za druge.

## Sprejemni kriteriji

1. KO interesent pred začetkom termina prekliče svojo zahtevo v statusu `PENDING` ali `CONFIRMED`,
   MORA sistem status spremeniti v `CANCELLED` in zabeležiti čas odločitve.
2. KO je preklican potrjen ogled, MORA sistem termin spet ponuditi drugim interesentom.
3. KO je ogled preklican, MORA sistem interesentu skriti natančni naslov.
4. ČE se je termin že začel ali zahteva ni `PENDING` oziroma `CONFIRMED`, POTEM MORA sistem preklic zavrniti.
5. ČE preklic zahteva neprijavljen uporabnik ali uporabnik, ki ni oddal zahteve, POTEM MORA sistem
   poseg zavrniti brez spremembe.
6. KO interesent v »Moji ogledi« izbere preklic, MORA sistem pred izvedbo zahtevati potrditev in nato
   prikazati novi status. Gumb je viden samo, kadar je preklic dovoljen.

## Omejitve

- Po preklicu isti interesent za isti termin ne more oddati nove zahteve (US-14, kriterij 2).
- Prej samodejno zavrnjene zahteve (US-16) ostanejo `REJECTED`.

## Izven obsega

E-poštna obvestila (F10), razlog preklica, preklic s strani oglaševalca.
