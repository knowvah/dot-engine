---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# A C nyelvű Graphviz-től ismert eltérések {#known-divergences-from-c-graphviz}

A @knowvah/dot-engine a lehető legnagyobb hűségre törekszik a kanonikus C
implementációhoz képest. A C forráskód a specifikáció; egy fel nem sorolt
különbség hibának számít, nem elfogadott viselkedésnek.

> **Mit jelent itt az „egyezés”.** A korpusz `conformant` nevű paritásminősítése
> egy **szoros determinisztikus tűrés**, *nem* az SVG szó szerinti, bájtról bájtra
> való egyenlősége: a numerikus koordinátáknak és útvonalaknak **±0.01** értéken belül kell
> egyezniük, minden nem numerikus tartalomnak (címkék, színek, szöveg) pedig pontosan
> egyenlőnek kell lennie (`compareSvg(…, 'deterministic')`). Ebben a dokumentumban az „egyezés” és a
> „megfelelő” (conformant) erre a tűrésen alapuló minősítésre utal. A teljes definíció:
> [Megfelelőség](./conformance.md).

Ahol a kimenet *valóban* eltér, ott az pontosan a négy osztály egyikébe esik:

1. **Elfogadott eltérések** — olyan különbségek, amelyeket kivizsgáltunk, a gyökérokig
   megértettünk, és **szándékosan úgy döntöttünk, hogy nem tesszük őket megfelelővé**. Mindegyik korlátos,
   jellemzett és alább indokolt. Ezek nem hibák, és nem
   „javítjuk” őket külön, önállóan körülhatárolt ok nélkül.
2. **Nyomon követett hosszú farok** — ismert hiányosságok, amelyeket *be fogunk* zárni,
   mindegyikhez orákulumhoz rögzített javítással. Ezek élő számokkal a
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
   fájlban találhatók.
3. **Nem-célok** — szándékos hatókörhatárok (olyan formátumok és mechanizmusok, amelyek
   reprodukálását soha nem tűztük ki célul).
4. **Magunkkal vitt upstream-javítások (U-sorozat)** — az orákulum egy upstream hibája, amelyet
   kijavítottunk, és graphviz merge requestként beadtunk. Az orákulum-build foltként viszi
   magával a javítást, így a port és az orákulum egyezik. Lásd
   [Magunkkal vitt upstream-javítások](#u-series).

A mérvadó, folyamatosan frissített nyilvántartások a
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(bemenetenkénti paritás-irányítópult a natív `dot`-hoz képest) és a
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(algoritmusszintű portolási állapotleltár).

Annak **géppel olvasható** forrása, hogy mely gráfok *elfogadottak* (az alábbi 1. osztály), a
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Az eszközök jelentéskészítéskor összekapcsolják vele a többit: a `PARITY-dot.md` szétválasztja az **elfogadott eltéréseket**
a **nyomon követett** hátraléktól, a szabálykapu pedig ebből veszi az engedélyezőlistáját. Az
alábbi prózai szakaszok minden bejegyzést megmagyaráznak (az A1 élő; az A2, az A3, az A6b és az A8 lezárt, és
történetként maradt meg; az A10-nek nincs élő bejegyzése, mióta a graphviz 16.1.3 kivette az id-it a végigfuttatásokból, és történetként maradt meg). Két CI-teszt akadályozza meg, hogy ez a lista észrevétlenül elrohadjon:
az `accepted-divergences.test.ts` érvényesíti, hogy minden elfogadott gráf továbbra is eltér,
a `registry-staleness.test.ts` pedig elbukik, ha egy motoronkénti nyilvántartás bejegyzése
már nem egyezik a rögzített végigfuttatási sorával.

---

## Elfogadott eltérések (szándékosan nem tesszük megfelelővé) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Egy eltérést — a bájtparitás hajszolása helyett — csak akkor fogadunk el, ha az
alábbiak **mindegyike** teljesül:

- A gyökérok egy **hordozhatósági korlát** (valami, amit a JavaScript-/
  böngészős futtatókörnyezet nem tud pontosan reprodukálni), nem pedig a portolt változat logikai hibája.
- A különbség **az érzékelési küszöb alatti** és bizonyíthatóan **korlátos**.
- A javítás **aránytalan költséggel és hatókörrel** járna a
  nyereséghez képest (jellemzően: egy olyan közös primitívhez nyúlna, amelyet
  több száz már megfelelő gráf használ, egy képpontnyi töredéknyi
  nyereségért regressziót kockáztatva).

Amikor elfogadunk egy eltérést, itt jellemezzük, hogy a felhasználókat soha ne érje meglepetés.
Az elfogadott eltéréssel érintett gráfokat bájtmérce helyett **szerkezeti /
tűréses** mércével ellenőrizzük.

### A1. Lebegőpontos determinizmus (erővezérelt motorok) {#a1-floating-point-determinism-force-directed-engines}

**Érintett:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (az iteratív,
rugómodell-alapú motorok). A `dot` motor *elrendezését* **nem** érinti ez az
iteratív modell-determinizmus; a korábbi `dot` spline-vezetési
lebegőpontos eltérések (A3, A8) lezártak, és alább történetként maradtak meg.

<!-- Code review: GVBINDIR=/tmp/ghl1613-carried (and the sibling /tmp/ghl* dirs) sit in world-writable /tmp, so on a shared host another user could pre-create the directory and plant plugin libraries the native oracle would dlopen. Revisit if the oracle runs on a shared or multi-user machine or in CI with untrusted co-tenants. -->

> **Hatókör, történetileg meg nem mért fenntartás — mára részben megmérve.** A
> **fő dot-motoros SVG-felmérés** (`test/corpus/survey.ts`) továbbra is
> **csak dot**: a natív orákulum a `GVBINDIR=/tmp/ghl1613-carried` alatt fut, amely
> **csak** a `core` + `dot_layout` bővítményeket linkeli
> (a `test/corpus/gen-headless-gvbindir.sh` pontosan a `core dot_layout`-on
> megy végig — nincs jelen `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` elrendezés-bővítmény),
> és az orákulumot és a portolt változatot is a `dot` motorral hívjuk meg. Így az olyan korpusz-azonosítók,
> mint a `*_neato` / `*_circo` / `root_twopi`, ezen a felmérésen csak *fájlnevek*, amelyeket
> `dot`-tal rendezünk el, nem a natív motorjukkal, és az A1 itt **nulla**
> gráfra illeszkedik — nem azért, mert a motorok bizonyítottan megfelelők, hanem mert
> ez a felmérés sosem terheli őket.
>
> **De mind a hat A1 motornak van már saját natív motoros felmérése** a
> `test/corpus/engine-walk.ts` + `parity-report.ts` révén (`GVBINDIR`-től független —
> mindegyik közvetlenül a `dot -K <engine> -Txdot` parancsot indítja), két különböző szigorúsági
> szinten, amelyeket alább külön dokumentálunk: a `circo`/`twopi`/`osage` ugyanazon a
> **±0.01 determinisztikus** tűrésen fut, mint a dot-felmérés, azonosítónkénti gyökérok-
> osztályozással (alább: „Motorsáv-elfogadás”); a `neato`/`fdp`/`sfdp` lazább,
> **±0.5 jellemzési** tűréssel fut, azonosítónkénti tulajdonítással
> (alább: „Az iteratív motorok jellemzése”). A jelenlegi motorokon átívelő számok:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Jellemzés.** Ezek a motorok iteratív numerikus elrendezéseket futtatnak, amelyek eredménye
a lebegőpontos kerekítéstől függ — konkrétan a fused multiply-add (FMA) műveletektől és a
`Math.pow`-tól, amelyek JavaScript-motoronként és CPU-architektúránként eltérhetnek. A
portolt változat ott követi a C műveleti sorrendjét, ahol tudja (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — pl. az `sfdp` ~6 értékes számjegyre egyezik a
natív orákulummal, összehangolt PRNG-vel és `fma`-val —, de a pontos, azonos koordinátájú
reprodukció **platformok között nem garantált**. A topológia megmarad; az
esetleges eltérés a csúcsok finom koordinátáiban van.

**Miért elfogadott.** Ez a JS-ben futás kemény korlátja, nem tervezési döntés
— ugyanabba a családba tartozik, mint az A3/A8 (azóta lezárt) `hypot`/FMA érzékenysége. Nincs mód arra, hogy
minden célzott futtatókörnyezetben garantáljuk a bitre azonos transzcendens/FMA eredményeket, így a bájtmérce
nem csupán drága, hanem tesztelhetetlen lenne. Az **A1 felmérése** (szemben a puszta
fenntartással) külön natív motoros paritássávot igényelt — ezt
2026-07-11-én építettük meg `test/corpus/engine-walk.ts` + `parity-report.ts` néven, amely
minden bemenetet a saját motorjával mér fel a `dot` helyett. A munka őszinte plafonja az,
hogy az A1-et „nincs aktív eltérés a referenciaplatformon” szintre **szűkítsük**, és a
platformok közötti fenntartást soha ne szüntessük meg; az eddigi eredmények (alább) tartják ezt a
plafont: a `circo`/`twopi`/`osage` mindegyike felszínre hozott és gyökérokig elemzett néhány
valódi A1/A9 esetet, a `neato`/`fdp`/`sfdp` pedig most a 955 elemes univerzumon (graphviz 16.1.3) 100/98.6/69.4%-ban
van 0.5 pt-on belül a natívtól, vagyis a portolt aritmetika (`fma.ts`, `arm-pow.ts`, összehangolt
PRNG) a legtöbb gráfnál tartja magát — és a 955 elemes univerzum minden eltérő azonosítója egyenként
injektálással van tulajdonítva (megoldó-sodródás vs. portolási hiba), nem pedig osztályozatlan
sodródásként hagyva. Lásd az alábbi iteratív motorok jellemzését.

**Motorsáv-elfogadás: a twopi nyílcsalád.** <a id="a1-twopi-arrows-family"></a>
A fenti idézetblokk a dot-motoros SVG-felmérést írja le, ahol az A1 nulla
gráfra illeszkedik; a különálló `twopi` **xdot motorsáv** (`parity-twopi.json`, natív
`dot -K twopi -Txdot` orákulum, `test/corpus/engine-walk.ts`) *a natív
motorja alatt fut*, és 9 korpusz-azonosítón egy konkrét, igazolt A1 esetet hoz felszínre:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`,
és (2026-07-28-án hozzáadva, új a 905 elemes univerzumban) a directed/ testvér
`tree-graphs-directed-oldarrows` — mindegyik egyetlen domináns élen tér el
(`Z->I` vagy `i->Z`; 12–64 rajzolásiművelet-eltérés). Az injektálásos A/B (döntési napló, 2026-07-10, „injection A/B verdicts:
twopi arrows family EXONERATED...” bejegyzés) közvetlenül bizonyította a mechanizmust:
a natív `spline_edges` belépési `ND_pos` értékének kiírása és beinjektálása a
portolt változat `splineEdgesShifted` függvényébe **teljesen megfelelő** kimenetet ad a
`graphs-arrows` gráfon (a `Z->I` bájtra azonos lesz az orákuluméval, ugyanaz a 7/14 pontos
spline) — vagyis az eltérés 100%-ban a `twopi` PRISM átfedéseltávolító megoldójából
származó, útvonalvezetés előtti csúcspozíció-sodródás, a portolt változat spline-vezetése/kibocsátása
pedig tisztázott. A látható tünet a 8 azonosítóból 6-nál a bezier-pontszám
átbillenése (`unfilled_bezier[ptCount]: 8 vs 14`): a `Proutespline` illesztett darabszáma
érzékeny arra, hogy a sodródott csúcspozíció az akadályhatár melyik oldalára
esik, így a PRISM iteratív megoldása után egy ULP alatti pozícióeltérés
átbillenti az illesztett spline szakaszszámát (a másik 2 azonosító,
a `graphs-arrowsize`/`nshare-arrows_dot`, ugyanazt a sodródást mutatja kisebb,
csak pozícióbeli eltérésként, darabszám-átbillenés nélkül). A motorsáv szintjén elfogadva a
`test/corpus/accepted-divergences-engines.json` útján, amelyet a `parity-report.ts` a
`PARITY-twopi.md`-be kapcsol — ugyanazt az összekapcsolást végzi az `accepted.ts`
a dot-sáv `PARITY-dot.md` fájljához. Most mind a kilenc azonosító
`oracle-nondeterministic` értéket mutat a twopi xdot sávon, mert maga a natív is
változik rajtuk: lásd a lenti, döntésről szóló bekezdést.

Az `oldarrows` gyökérokelemzése (2026-07-28) kijelölte a család pontszám-tünetének
pontos átbillenési helyét. Az `i`–`Z`–`I` legyező egy gyűrűátmérőn kollineáris, és a
pathplan `directVis` `intersect()` függvénye blokkol egy rálátási vonalat, ha egy akadálycsúcs
„a” szakaszon fekszik — ahol a `wind()` 1e-4 kollinearitási tűrése
még egy, a szakasztól 270 pt-re levő csúcsot is kollineárisnak számít, és az
`inBetween()` (amely kollinearitást feltételez) ekkor elfajul, és csak az
**x vetületet** teszteli: a csúcs akkor és csak akkor blokkol, ha az x-e szigorúan a két
végpont x-koordinátája közötti ULP-szélességű intervallumon belülre esik. Hogy a két
tükrözött sugaras él közül melyik hajlik meg, ezért a PRISM megoldásából kijövő
három névlegesen egyenlő x érték utolsó ULP-sorrendjén múlik — a C a `Z->I` élt hajlítja
(az `i` csúcs tengelycsúcsa az intervallumába esik), a portolt változat az `i->Z` élt hajlítja
(az `I` csúcs csúcsa esik a sajátjába). A `directVis` offline megismétlése
mindkét oldal kiírt akadályhalmazán pontosan reprodukálja mindkét oldal döntését,
és az orákulum útvonalvezetés előtti `ND_pos` értékének a portolt változatba injektálása 0 eltérést ad
(`attribution-twopi.json`) — az útvonalvezetés és a kibocsátás bájtra hű.

**[U13](#u13) óta (2026-12-26) a natív program megismétli ezeket az éleket.** Előtte a natív
program a `Z->I` és az `i->Z` élt futásról futásra kétféle vagy háromféle módon rajzolta, mert
a GTS a foglalási cím szerint rendezi az éleket, a twopi átfedéseltávolítása pedig a
`lib/neatogen/overlap.c:call_tri` útján háromszögel. Ezért a kilenc azonosító a twopi xdot
sávon `oracle-nondeterministic` értéket mutat, közülük öt a
`test/corpus/oracle-nondeterministic.json` fájlbeli rögzítés (*pin*) révén
([#391](https://github.com/knowvah/dot-engine/issues/391)). Most 40 futásból 40 egyetlen
kimenetet ad mindegyik azonosítóra. A port #336 óta úgy rajzolja az `i->Z` élt, ahogy a natív,
a `Z->I` élt pedig ott vezeti, ahol a natív egyenesen rajzolja: 10, 20 vagy 36
rajzolásiművelet-eltérés, mind ezen az élen. A natív útvonalvezetés előtti pozícióinak
injektálása mind a kilencen 0 eltérést ad (`attribution-twopi.json`), így a fenti mechanizmus
továbbra is érvényes; csak az eltérő él, és az őt meghajlító oldal változott meg. A rögzítések
megszűntek, és az `accepted-divergences-engines.json` fájl kilenc bejegyzése fogadja el a
sorokat.

**Rögzítések.** A rögzítések listája üres. A rögzítés olyan sort jelöl meg, amelynek natív
kimenete úgy változik, hogy a végigfuttatás három további futása gyakran nem veszi észre; a
fájl megjegyzése leírja, hogyan kell egyet mérni. A végigfuttatás saját feljegyzése az ilyen
futásokról natív buildenként marad meg (`oracle-env.ts:oracleBuildSig`), mert egy magunkkal
vitt folt véget vethet a változásnak.

<a id="a1-fdp-b143-json"></a>A `graphs-b143` az fdp `json` sávján is rögzítve volt: a natív
kétféle élcímke-pozíciókészletet adott. [U13](#u13) óta egyfélét ad (40 futásból 40), és a port
egyezik vele.

Az `1855` ugyanazon útvonalvezetés előtti PRISM lebegőpontos mechanizmus sugaras/csillag
**tükör** változata (2026-07-11-én elfogadva): 31 levele pontosan körön fekvő, így a
csillagelrendezés tükrözésszimmetrikus, és a PRISM átfedéseltávolítása egy
szimmetriainstabil egyensúlyon ül; a `circleLayout` `setAbsolutePos` függvényében 5
levélszögnél egy 1 ULP-nyi V8-vs-libm `cos`/`sin` különbség az ellentétes tükör-
medencét választja, és az egész sugaras elrendezés az orákulum pontos x-tengelyes tükörképeként
áll be (a csúcsok maximális elmozdulása 6.04 pt, a bb megmarad). Az injektálásos A/B mindkét
irányt bizonyította: a C pontos `circleLayout` pozícióinak a portolt változat
PRISM-jébe táplálása csúcsról csúcsra reprodukálja az orákulumot (3e-14), és csak az 5
ULP-eltérő levélpozíció visszaállítása az egész elrendezést visszabillenti a portolt változat
tükörállapotába. Teljes gyökérokelemzés: `.agent-notes/twopi-radial-drift-rca.md` (döntési napló,
2026-07-11).

Ugyanez a csillag a `circo` sávon is eltért (elfogadva 2026-10-16, 599
rajzművelet-eltérés, legfeljebb 0.71 pt) [U13](#u13)-ig, és azóta átmegy: a háromszögelés már
nem függ a foglalási címektől. Az alábbiak a történeti leírás. A portolt változat követi a clang
FMA-összevonását és kiértékelési sorrendjét a `circpos.c` fájlban, így a
PRISM-be belépő 32 pozícióból 31 bitre pontos. Az utolsó 1 ULP-vel tér el, mert
a V8 és az Apple libm a `cos`/`sin` értékét három gyermekszögnél eltérően
kerekíti a `positionChildren` függvényben. A PRISM Delaunay-háromszögelése
ezután a tükörtengelyen átfordít egy majdnem körön fekvő átlót. Injektálásos
A/B: a natív `cos`/`sin` értékekkel a portolt változat egyezik az orákulummal. A
V8 értékeivel a natív build 30 futásból 22-ben az orákulum elrendezését adja, a
maradék 8-ban a portolt változatét, mert a GTS az éleit foglalási cím szerint
rendezi.

**Az iteratív motorok jellemzése: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
A fenti `circo`/`twopi`/`osage` motorsávokkal ellentétben, amelyekre ±0.01 érvényes,
a `neato`/`fdp`/`sfdp` összehasonlítása ±0.5pt tűréssel történik, és minden eltérő azonosítójuk
tulajdonítva van, ahogy alább olvasható — az `engine-walk.ts` ezekhez a háromhoz
`tolerance: 0.5` mezőt rögzít, a `parity-report.ts` pedig külön
„Iteratív motorok (±0.5 jellemzés)” szakaszban jeleníti meg őket a
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md) fájlban,
kifejezetten **nem** összevethetően a dokumentum többi részében szereplő ±0.01-es determinisztikus
átmenési arányokkal. Jelenlegi számok a graphviz 16.1.3 ellen (955 elemes univerzum; az átmenési arány kihagyja
azokat a bemeneteket, amelyeket a C orákulum nem tud renderelni, és azokat, amelyeknél a natív kimenet
futásról futásra változik, a [Megfelelőség](./conformance.md) szerint):

| motor | felmért | ±0.5 pt-on belül | nem megfelelő | portolási hiba / időtúllépés | orákulumhiba | orákulum nem determinisztikus |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Már egyetlen bemenet sem nemdeterminisztikus. A natív kimenet futásról futásra változott, amíg
a graphviz GTS nélkül nem kezdett háromszögelni ([U13](#u13)). A `share-b51` és a `graphs-b143`
az `fdp`-n, valamint a `linux.x86-neatosplines_neato1` az `sfdp`-n most minden futáskor
ugyanazt adja, és átmegy. A `2620` és a `windows-proc3d` az `fdp`-n szintén (40 futásból 40,
2026-12-26), és megoldó-sodródás miatt tér el. Az `1879` az `fdp`-n (`splines=compound`)
portolási hiba volt, amíg a klasztereket kerülő élvezetést át nem portolták
([#354](https://github.com/knowvah/dot-engine/issues/354)); most már csak a megoldó-sodródás
miatt tér el. Az `fdp` hat orákulumhibájából négy a [renderelési kihagyás](#render-skip-16-1-2)
magán az `fdp`-n.

(Az univerzum 957-ről 955-re csökkent 2026-12-25-én: a `2783` és a `2784` kikerült e motorok, a
`circo` és a `twopi` végigfuttatásaiból
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(A natív fdp korábban összeomlott a `2239`-en, és egyes futásokban a `2620`-on. A `0011` folt
([U8](#u8)) mindkét összeomlást megszünteti. A `2239` most minden alkalommal ugyanúgy
renderelődik, és a port csak megoldó-sodródásban tér el; [U13](#u13) óta a `2620` is.)

(Az univerzum 942-ről 957-re nőtt a 2026-12-16-tól 12-18-ig tartó teljes végigfuttatásokkal: 15
id került a `dot` felmérés conformant-halmazába, köztük a `2783` és a `2784`.)

(Az univerzum 933-ról 942-re nőtt a graphviz 16.1.3-nál portolási változás nélkül. 11 id került a `dot` felmérés conformant-halmazába: az `1367` (bájthű bemenet, `678646ad`), az öt #314-es id, amelyek képeit a natív most megtalálja, és öt bemenet, amelyet a #298 beengedett. A `2783` és a `2784` kikerült belőle.)

(Az univerzum 898-ról 933-ra nőtt a graphviz 16.1.2-nél portolási változás nélkül: 53 id, amelyet korábbi portolási javítások már conformant-tá tettek, akkor került a végigfuttatásokba, amikor a `dot` felmérést újrafuttatták, a 18 renderelési kihagyásos id pedig kikerült.)

(Az `fdp` átmenési aránya azért nőtt a korábbi
77.5%-ról, mert a korábbi rögzített végigfuttatás az előző küldetés portolási
állapota előtt készült.
A `neato` átmenési aránya 90.5%-ról nőtt, amikor a 16.1 diszasszemblyjének összevont
stresszmagjai elérték az éles kD-utat (16.1 utáni folytatások, 5. rész, T15): 83
azonosító, amely megoldó-sodródás miatt tért el, most átmegy, köztük a korábban
elfogadott azonosítónkénti maradék `2619_2`, amelynek elfogadását visszavonták; a graphviz 16.1.2-nél a két ±0.5 pt-on kívüli `neato` azonosító a `2784` (A10) és a `2371` (A1-sodródás) volt; a 16.1.3-nál a `2784` a következő `dot`
felmérésig kikerült a végigfuttatásokból (#358), és a `2371` az egyetlen.)

(Az első végigfuttatás, 2026-07-11-én 762 elemnél, 263/311/260 elemet mért
±0.5 pt-on belül — a mostani arányokra ugrást azóta beérkezett azonosítónkénti
javítások hozták, főként a neato portolatlan `user_pos`/`P_SET` kezelése, a motorinicializálás
összevonása és a `setEdgeType` makró-vs-függvény javítás.)

Az első végigfuttatással ellentétben a 955 elemes univerzum minden eltérő sora egyenként
tulajdonítva van a graphviz 16.1.3 ellenében: az injektáló eszköz
(`test/corpus/attribute-divergence.ts`) a natív orákulum útvonalvezetés előtti `ND_pos` értékét
a portolt változatba táplálja, és újra összehasonlít, és minden eltérő azonosító
`drift-exonerated` (a port élvezetése és kibocsátása pontosan reprodukálja az orákulumot, amint
a megoldó-sodródást eltávolítjuk). Utolsóként az sfdp újonnan érkezett `2753` és `2754`
([#257](https://github.com/knowvah/dot-engine/issues/257)), valamint a `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)) azonosítóját tulajdonítottuk,
2026-12-26-án. Az fdp `1436` kivétel volt a
[#211](https://github.com/knowvah/dot-engine/issues/211)-ig, az fdp `2717` pedig addig, amíg a
[#303](https://github.com/knowvah/dot-engine/issues/303) át nem portolta a 16.1.2 `mapc`-jét
(lásd [16.1.2-portolások](#pending-16-1-2-ports)): a port most a natív többségi elrendezését
adja. A graphviz 16.1.2-nél a natív saját kimenete a `2717`-re két elrendezés között
váltakozott (a többségi a 20 futásból 13–18-ban, formátumtól függően); a 16.1.3 csak a többségi
elrendezést adja, és a `2717` minden végigfuttatásban átmegy. Az fdp `1436`, `2760`, `2768`,
`2768_1`, `2768_2`, `2769`, `2769_1` és `2769_2` egyetlen determinisztikus hiba volt
([#224](https://github.com/knowvah/dot-engine/issues/224)), és a javítása óta minden
végigfuttatásban átmegy: két azonos nevű klaszter, vagy egy azonos nevű klaszter és csúcs a
natív `deriveGraph`-ban közös származtatott csúcson osztozik, a port pedig kettőt épített. Ha
egy él két azonos nevű testvérklaszter közül az elsőből indul ki, a natív szegmentálási hibával
leáll (`agedge` egy másik gráf csúcsán); a port kirajzolja a gráfot, és a klaszter csúcsainak
elhelyezése közben figyelmen kívül hagyja azt az élt. Egy külön elfogadott, azonosítónkénti
maradék volt az sfdp `241_0` hoszt-libm `pow` sodródása (a T28 újradiagnosztizálta; injektálási
sora `12dddc48` óta `drift-exonerated`). A
[#450](https://github.com/knowvah/dot-engine/issues/450) óta 0.01 pt alatt van, és az
elfogadása visszavonásra került. Az sfdp `2556` NaN elrendezése a második volt; a
[#208](https://github.com/knowvah/dot-engine/issues/208) óta megegyezik a natívval, és az
elfogadása visszavonásra került ([A6b](#a6b-degenerate-nan-layout)). Az fdp `241_0` a
`fix(T9): start swapped cdt faces at the new diagonal as gts does` óta átmegy (lásd az fdp
bekezdést az A9 alatt). Az fdp `2471` és az sfdp `2371` korábban injektálás után is eltérő
élcímke-pozíciókat (`lp`) tartott meg, vagyis az xlabel-elhelyező másik jelöltet választott. A
`2471` megszűnt, amint a port `dotneato_closest` függvénye úgy kerekített, mint a clang
összevont de Casteljau-kiértékelése és DIST2-je: az élcímkék horgonypontjai 1–2 ULP-vel tértek
el, ami átbillentette az elhelyező szigorú tartalmazási tesztjét. A `2371` megszűnt, amint a
port R-fája érték szerint másolta a téglalapokat, ahogy a C is. A `2471` natív fdp elrendezése
futásról futásra változik, ezért a sora egy futást rögzít. (Az sfdp `42` A1-sodródás, lásd
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)

**Hol kezdődik az sfdp megoldójának eltérése (10. rész, T2).** Egy műszerezett natív sfdp, kis id-kön a porttal szemben nyomon követve, először a taszítóerő `pow(dist, 1-p)` kifejezésének utolsó bitjén tér el (`lib/sfdpgen/spring_electrical.c:625,617`; port: `spring-electrical.ts:260`). A `flatedge` esetén a `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` natívan `...8811p+2`-t, a portban `...8812p+2`-t ad; a `graphs-p` és az `1767` ugyanígy kezdődik. Az adaptív hűtés felerősíti a bitet: az 5. iterációban eléri `x[0]`-t, `max|dx|` a 100. iterációban 2.4e-9, a 200.-ban 3.9e-5, a lépés pedig a 244. iterációban átbillen. Ezt két ellenőrzött futás igazolja. A natív bitjeivel pontosan ennél a 8 hívásnál a `flatedge` 62090 soros nyoma azonos, a macOS valódi `pow`-jával egy Node-API-bővítmény mögött pedig a 292 nem teljesítő id közül 288 bitazonos nyomot ad (a másik 4, mind `overlap=false`, csak `xfinal`-nál tér el). A műveletsorrendet és a fúziót a megoldóban, a multilevelben, a quadtree-ben és a ritka kódban kizártuk. Ez a gazdagép libm-je, az A1 alatt elfogadva (lásd a `pow` pontot az alábbi ismert hiányok listájában); a `src/` nem változott, így a számok 632 a 929-ből maradnak. A csak macOS-en futó kísérlet nagyjából 923-ig jutott 929-ből; ez az orákulum `pow`-ját méri, nem olyasmi, amit a könyvtár minden gazdagépen meg tud tenni. A `Math.pow` a taszítóerőben a 292-ből 153-at teljesít, de 6 ma teljesítő id-t visszavet, ezért nem alkalmaztuk. A táblázat sfdp sora megegyezik a [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md) soráéval: 3 eltérő plusz 291 elfogadott adja a 294-et a graphviz 16.1.3-nál, és egy id (`linux.x86-neatosplines_neato1`) szerepel ott nemdeterminisztikusként az orákulumnál.

Az alábbi osztályelfogadás a felmentett halmazt formalizálja; az élő számok a motoronkénti
irányítópultokon találhatók
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Az A1-drift osztályelfogadás (iteratív motorok, számított tagság).**
<a id="a1-drift-iterative-engines"></a> A `test/corpus/accepted-divergences-engines.json`
iteratív motoronként (`neato`,
`fdp`, `sfdp`) egy `"A1-drift"` **osztály** bejegyzést tartalmaz — `{ class: true, attributionFile, ref }` — ez különbözik a
fenti `circo`/`twopi`/`osage` sávok azonosítónkénti bejegyzéseitől (D2,
`plans/iterative-parity-campaign/decisions.md`). Az azonosítónkénti bejegyzéssel ellentétben az osztálytagságot
soha nem sorolják fel kézzel a nyilvántartásban: a `parity-report.ts`
jelentéskészítéskor számítja ki a megfelelő `attribution-<engine>.json` fájlból
(a T1 injektálásos tulajdonító eszköze, `test/corpus/attribute-divergence.ts`)
— minden eltérő azonosító, amelynek natív útvonalvezetés előtti `ND_pos` értékét a
portolt változatba injektálták, és az újra összehasonlításkor ±0.5-ön belül megfelel, `verdict: 'drift-exonerated'` értéket kap
abban a fájlban, ami azt jelenti, hogy a két motor iteratív megoldói
számszerűen eltérő, de egyenként belsőleg konzisztens elrendezésre konvergáltak (az A1 fenti jellemzése szerint
lebegőpontos felhalmozódási különbség, nem portolási útvonalvezetési
vagy kibocsátási hiba). Az azonosítónkénti bizonyíték — vödörforma, alap- vs. injektált eltérésszám,
egységes eltolás/tükrözés észlelése — magában a tulajdonítási
artefaktumban él, nem másolódik ebbe a dokumentumba vagy a nyilvántartásba (D2). Az az azonosító,
amely később kerek perec átmenő lesz, vagy amelynek újratulajdonítása megváltoztatja a minősítést,
a következő jelentés-újragenerálásnál automatikusan kikerül az osztályból — nincs szükség elavult
elfogadás szerkesztésére, és nem bukik a védőteszt. Azok a motorok, amelyeknek
`attribution-<engine>.json` fájlját még nem generálták, az osztályt
„tulajdonítás függőben” állapotban, nulla taggal jelenítik meg, ami megegyezik azzal, mintha egyáltalán nem lenne elfogadás
— az osztálybejegyzés megelőzheti az adatait (lásd:
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Szövegmérés (betűmetrika) → címkevezérelt elrendezés — LEZÁRVA <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Állapot (2026-07-01): lezárva.** Egyetlen korpusz-azonosító sem elfogadott már
ebben az osztályban; a szakasz történeti dokumentációként marad meg a
mechanizmusról és a semlegesítő, befecskendezhető `TextMeasurer` bővítési pontról.
Egymást követő szövegmérési javítások (az `EstimateTextMeasurer` bevezetése,
a betűtípus-tudatos függőleges metrikák, a nem ASCII UTF-8-bájt javítás) megoldották csaknem
minden címkevezérelt elrendezési eltérést, amely itt élt. A **`proc3d`** —
az egykori kanonikus A2 példa — teljesen **`conformant`** mindhárom
korpuszkönyvtárban (`graphs-`/`share-`/`windows-proc3d`): egyező bbox, nulla
útvonaladat-eltérés, nulla címkehorgony-eltérés.

**Az utolsó tagok kivonása (2026-07-01).** A **`NaN` család**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) még azután is itt maradt, hogy a
csúcsgeometriája már pontosan egyezett a C-vel (76/76 referenciapont). Valódi
maradéka — négy ellentétes 2-ciklusú páron (`Target↔TThread`, `Interp↔InterpF`,
`Event↔Target`, `AtomProperties↔NRAtom`) 8 egyenes élvégpont 6–14 pt-tal eltolva —
újradiagnosztizálásra került, és kiderült, hogy **egyáltalán nem betűmetrikai hatás**,
hanem két portolási hiba a dot többszörös élvezetésében (küldetés `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Ellentétes párok sávsorrendje.** A portolt változat minden párhuzamosélcsoportot
   újrarendezett az eredeti létrehozási szekvencia szerint, mielőtt a Multisep sáveltolásokat kiosztotta; a C
   a sávokat az edgecmp által gyűjtött sorrendben osztja ki (először a MAINGRAPH előre mutató
   képviselő, másodikként az AUXGRAPH megfordított tagja — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). Egy olyan 2-ciklus, amelynek megfordított tagját deklarálták
   először, minden élt a másik 18 pt-os folyosóján rajzolt meg.
2. **Hamis lapos szomszédság a rangokon átnyúló összevont éleken.** A `markAdjacent`
   a C azonos rangra vonatkozó védelme nélkül jelölte meg az `ND_other` bejegyzéseket
   (`flat.c:272-276`), így a `groupSize` lapos-szomszédos rövidzárlata
   lenyelte a portcmp csoporthatárokat.

Mindkettőt hűen javítva a család mindhárom könyvtárban **`conformant`**
(elemenként: 0 eltérő csúcs, 0 eltérő él), és ugyanez a mechanizmus
lezárta a `42`, `clust2`, `ngk10_4` eseteket (structural-match → conformant), és a
`b124`-et diverged állapotból structural-match állapotba vitte — mind 2-ciklusú/párhuzamos párokon.

**A felmérés mindkét oldala ugyanazt a becslőt futtatja — a mérés semlegesítve van.**
A natív `dot` orákulum fej nélküli `GVBINDIR` alatt fut
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`), amely csak a
`core` és a `dot_layout` bővítményeket linkeli — nincs `gd`/`pango`/`quartz` szövegelrendezési bővítmény.
Ha ez a hely üres, a graphviz a beépített
`estimate_textspan_size` függvényre esik vissza. A TypeScript portolás `EstimateTextMeasurer`
osztálya (`src/common/textmeasure.ts`) ugyanezen rutin hű portolása, és
a Node alapértelmezettje, amelyet a `createMeasurer()` old fel
(`src/common/textmeasure-factory.ts`). **Minden paritás-összehasonlítás mindkét oldala
tehát ugyanazzal a becslővel méri a szöveget** — a valódi
FreeType/pango glifusszélességek soha nem kerülnek az összehasonlításba. Ezért mutat egy
itteni minősítés-regresszió az elrendezési kódra, nem egy betűtípusra, és ezért zárta le
a becslő saját hibáinak javítása (UTF-8 bájtszámlálás, a függőleges metrikák
betűtípus-tudatossága) ennek az osztálynak a nagy részét kerek perec, ahelyett, hogy csupán
szűkített volna egy betűmetrikai rést.

**A befecskendezhető `TextMeasurer` bővítési pont.** Ez a semlegesítés csak azért lehetséges,
mert a szövegmérés tudatos bővítési pont, nem pedig valamelyik motorba beledrótozva.
A `TextMeasurer` egy egymetódusú interfész (`measure(text, font, size,
flags) → {w, h, …}`), amelyet függőségbefecskendezéssel kap minden címkeméretező hívási hely —
a `polyInit`, a `recordInit`, az `initEdgeLabels` és a `makeNodeLabel` mind paraméterként veszi át a
mérőt; semmi sem mér szöveget globálison keresztül. Teszteknél/CI-ban a `setTextMeasurer(...)` vagy a
`GV_TEXT_MEASURER=estimate` rögzíti.
A bővítési pont azt is lehetővé teszi, hogy egy maradékról *bebizonyítsuk*, hogy csak mérési eredetű: a portolt változatnak
megadjuk a C által mért pontos szélességeket (az orákulumból rögzítve), és megnézzük,
hogy az elrendezés ekkor pontosan reprodukálja-e a C-t. Ez a kísérlet jogosította fel eredetileg a
`proc3d` A2 minősítését (lásd az alábbi történeti függeléket) — a technika
továbbra is érvényes. Fordítottja szüntette meg az osztályt: mivel a mérés
bizonyíthatóan semlegesítve volt a felmérés mindkét oldalán, a `NaN` élmaradék nem lehetett
betűmetrikai hatás, ami kikényszerítette az újradiagnózist, amely megtalálta a fenti két
útvonalvezetési hibát.

::: details Történeti elemzés (2026-06-30-án túlhaladott) — a nyilvántartás kedvéért megtartva
Az alábbi anyag ennek az osztálynak egy korábbi állapotát írja le, mielőtt az
`EstimateTextMeasurer` bevezetése, a betűtípus-tudatos függőleges metrikák és a
nem ASCII UTF-8-bájt javítás lezárta a nagy részét. Már nem írja le a jelenlegi
viselkedést — csak azért maradt meg, hogy az idevezető gondolatmenet el ne vesszen. Különösen:
(1) az alábbi mérési táblázat „natív C” szélességértékei
**FreeType** értékek egy valódi betűtípusos renderelési útvonalról; a paritásfelmérés
sosem terheli ezt az útvonalat — mindkét oldal az `estimate_textspan_size` függvényt futtatja (lásd
fent) —, így a táblázat nem tükrözi, hogyan mérjük jelenleg a paritást; (2)
az alábbi átfedési ábrák és golden/saját renderelések egy **nem korpuszbeli**
`proc3d`-t (`graphs/directed/proc3d.gv`, ~2620 pt) ábrázolnak, amely nem része a
paritásfelmérésnek; a korpusz `proc3d` változatai most megfelelők, nulla
eltéréssel, így nincs mit átfedésben megmutatni róluk; (3) az alábbi `NaN`/`ratio=compress`
csúcs-x elbeszélés túlhaladott — a jelenlegi mérés szerint mind a 76 csúcspont
pontosan egyezik, így az általa leírt szélességhiba → csúcseltolódás lánc
a `NaN`-ra már nem áll fenn.

**`NaN` `ratio=compress` mellett (történeti).** A
`NaN.gv` család (`orientation=landscape; ratio=compress; size="16,10"`) olyan
A2 eset volt, amelynek minősítése akkoriban *diverged* lett, nem
*structural-match*. A compress x-hálózati szimplex útvonal hű volt — minden
korlátbemenet egyezett a C-vel (szélességkorlát-érték, `containNodes` minlen-ek,
segédél-számok 471/wt 1612, `lrBalance`, és a rangsorrendek mind azonosak)
*kivéve* 9 csúcs félszélességét, amelyet a mérő 0.5–1.03 pt-tal
szélesebbnek jelentett a C-nél. A `ratio=compress` 1000-es súlyú csomagolása a normál esetben laza
balról jobbra irányú távolságkorlátokat **kötötté** tette, így az az egy képpont alatti szélességhiba —
compress nélkül láthatatlan — −3..−5 pt-os belső
x-eltolódásként bukkant fel. Ez az eltolódás a `Target<->TThread` egyenes splinet 0.55 pt-tal
átbillentette egy csúcsdoboz-falon, így az útvonalvezető egy további bezier-darabbá hajlította (7
pont a C 4 pontjával szemben) — *szerkezeti* eltérés, innen a *diverged*. A 9 szélesség
C értékeire kényszerítése pontosan reprodukálta a C-t (csúcs-x 53/76→0/76 eltérő; spline 7→4 pont),
megerősítve, hogy a maradék 100%-ban felsőbb szintű betűmetrika volt, nem a compress- vagy
spline-kód, **az akkori eltérés esetében**. A teljes bizonyíték (vizuális
golden-vs-saját egymás melletti összevetéssel + a 4-vs-7 pontos spline-eltérés átfedéssel):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (prózai
leírás: `…/nan-compress-xcoord.md`).

**Betűmetrikai mérési példa (történeti — FreeType vs. becslés).**
A natív Graphviz, ha valódi szövegelrendezési bővítménnyel fut (nem a paritásfelmérés által használt fej nélküli
orákulummal), a szöveget FreeType/libgd glifusszélességekkel méri.
A portolt `EstimateTextMeasurer` nem replikál glifusrasztert.
A legtöbb karakterláncnál a kettő pontosan egyezik; néhánynál egy pont törtrészével
eltérnek. Mért példa — Times-Roman 14 pt, a
`"/home/ek/work/src/lefty/lefty.c"` karakterlánc (31 karakter):

| | szélesség |
|---|---|
| natív C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (becslés) | 176.75 pt |
| eltérés | **+0.75 pt (+0.43%)** |

Ugyanazon csúcs másik címkesora, a `"93736-32246"`, **azonosan** mért
(mindkettő 96.00 pt) — a hiba karakterlánc-függő és glifusonként halmozódik,
nem egységes skálatényező. Ez a FreeType-vs-becslés rés valós, de
**nem** azt méri, amit a paritásfelmérés (mindkét oldal `estimate`-et futtat); csak
akkor számítana, ha a @knowvah/dot-engine kimenetét egy ezen a felmérésen kívüli, valódi betűtípusos C
renderelésével hasonlítanánk össze.

**Lefelé irányuló hatás az egykori `proc3d` eltérésre (történeti).** A címke
szélessége befolyásolja a csúcs méretét, az pedig az elrendezést:

1. Szélesebb címke → kissé szélesebb csúcsdoboz (*ellipszis* csúcsnál a szélességet
   még √2-vel is skálázzák, így +0.75 pt szöveg → +0.53 pt félszélesség).
2. A csúcsok félszélessége adja meg az x-koordináta hálózati szimplex balról jobbra irányú
   távolságkorlátait; ezeket a korlátokat `ROUND()` egészre kerekíti, így egy
   képpont alatti szélességváltozás átbillenthet egy korlátot *N*-ről
   *N+1*-re.
3. A hálózati szimplex ekkor egy másik — de egyformán optimális —
   egész értékű x-kiosztást választ, néhány csúcs x-pozícióját 1–2 egységgel eltolva.

A nem korpuszbeli `proc3d.gv` esetén (`graphs/directed/proc3d.gv`, ~2620 pt, nem
paritásfelmérés-tag) ez az x-kiterjedésben **≤ 3.55 pt** különbséget okozott
(**0.13%**), alább egymásra vetítve — **zöld = natív C `dot` (golden), piros =
@knowvah/dot-engine (a miénk)**:

![A proc3d golden és saját renderelés egymásra vetítve: zöld = C, piros = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Nagyítva a szegély szinte kizárólag a hosszú fájlútvonal-oválisok
címkéin jelent meg:

![A proc3d egymásra vetítése, a széles útvonalcímkés oválisokra nagyítva: zöld = C, piros = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — natív `dot` | A miénk — @knowvah/dot-engine |
|---|---|
| ![A C Graphviz által renderelt proc3d](/img/proc3d-golden.svg) | ![A @knowvah/dot-engine által renderelt proc3d](/img/proc3d-ours.svg) |

Az önálló leírás (gyökérok, metrikánkénti számok, reprodukálási parancs)
a saját oldalán található:
[**proc3d — a kanonikus A2 betűmetrikai eltérés (történeti)**](/hu/divergences-proc3d-a2).
Ez az oldal egy megoldott eltérést ír le egy nem korpuszbeli bemeneten; a jelenlegi
korpusz `proc3d` változatai megfelelők.

**Miért fogadtuk el akkoriban.** A FreeType glifusonkénti
szélességeinek bájtra pontos követése minden betűtípuson és karakterláncon a
metrikatáblázatainak, a hintingnek és a kerekítésnek a replikálását igényelte volna — nagy, törékeny, és még
így sem garantáltan pontos. A szövegmérő közös primitív: a korpusz minden
címkéje átmegy rajta, így egy egyetlen karakterláncot célzó javítás másokat regresszióval fenyegetett
érzékelési küszöb alatti nyereségért.
:::

### A3. `hypot` döntetlenfeloldás a spline-vezetésben (`dot`) — LEZÁRVA {#a3-hypot-tie-break-in-spline-routing-dot}

**Állapot (2026-10-12): lezárva.** Egyetlen korpuszazonosító sem elfogadott
többé ebben az osztályban; a szakasz a mechanizmus történeti dokumentációjaként
maradt meg. A korábbi tagok (`2368`, `graphs-b100`, `graphs-b104`, `241_1`,
`2413_1`, `2413_2`, `graphs-decorate`, `2371`) a friss végigfuttatásban mind
**`conformant`** állapotúak (`test/corpus/parity-probe.json`).

**A mechanizmus, és ami lezárta.** A spline-illesztő (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) az illesztett beziert a maximális
eltérésű belső útvonalpontnál hasítja. Geometriailag szimmetrikus csatornán a
jelölt eltérések ~1 ULP-vel különböznek, így a győztest az utolsó bit aritmetikája
dönti el. A portolt változatnak redukálhatatlan hézagot tulajdonítottak („az
Apple `hypot` semmilyen hordozható `hypot`-tal sem egyezik”), és tűrő,
eltolás-ekvivariáns döntetlenfeloldással kompenzálták. Ezt a tulajdonítást
megcáfolták: a döntetlent a C *pontos* aritmetikája dönti el, amely
reprodukálható. A `cdf597bc` commit (`fix(pathplan): split splines at C's
max-deviation point bit for bit`) portolta: a libm `hypot` a távolsághoz
(`route.c:448`), a C szigorú `>` összehasonlítása (`route.c:139`), valamint a
bezier-kiértékelés (`route.c:137-138`), a `mkspline` determinánsai
(`route.c:181-183`), a `dot` (459), a `normv` (413), a `B01` (488) és a `B23`
(494) clang-féle `fp-contract` összevonása. A tűrő döntetlenfeloldás megszűnt; a
`241_0` csomópont a C útvonalvezetési keretében van rögzítve, mert a C az ilyen
döntetlenek esetén nem eltolás-ekvivariáns. Ez zárta le a `2368`, `2371`,
`2413_1`, `2413_2`, `graphs-b100`, `graphs-b104` és `graphs-decorate` eseteket. A graphviz 16.1.1-nél a `2368` ismét eltért, egy független okból, a natív `flat_reorder` változása miatt ([#158](#pending-16-1-1-ports)); azóta ismét conformant, mióta a változást átportolták.

Az `241_1` nem `hypot` döntetlen volt: a `87347711` zárta le (`fix(dot): match
port-less edge endpoints in flat-adjacent aux layout`). A C minden, főélen osztozó
szomszédos lapos élt egyetlen `make_flat_adj_edges` hívásba csoportosít, és a
portok meglétét az egész csoporton teszteli, így egy portos él port nélküli
testvérét a segédgráfon át vezeti. A portolt változat a csoportot a portok
megléte szerint osztotta ketté, és a testvért a `makeSimpleFlat`-en át vezette,
amelynek vágása a `bezier_clip` más pontjára esik (54.28 vs natív 54.46).

Mindkét javítást friss korpusz-végigfuttatások ellenőrizték nulla regresszióval
(a „T5 land” és „T6 land” naplósorok,
`plans/plantuml-tracker-2/decision-journal.md`).

**Bizonyíték a javítás előtt (történeti).** A `2368` volt a referenciatag. A
`376->76` ívét a C-hez képest az ellentétes sarok felé hasította; a gráfot,
valamint az ív javítás előtti C- és portolt útvonalát megőriztük emlékeztetőül.

::: details Gráfdefiníció (`2368.dot`)
```dot
digraph G {
  compound=true;
  concentrate=true;
  node[shape=box,fontsize="8",color="#909090",height="0.1"];
  edge[style="dashed",fontsize="8",color="#808080",arrowsize="0.5"];
  line7[label="#7"];
  {rank=same; line7;136;}
  line7 -> 136[style=invis];
  line11[label="#11"];
  line7 -> line11[weight=100,style=invis];
  {rank=same; line11;16;}
  line11 -> 16[style=invis];
  line16[label="#16"];
  line11 -> line16[weight=100,style=invis];
  {rank=same; line16;76;376;256;196;436;316;}
  line16 -> 316[style=invis];
  316 -> 76[style=invis];
  76 -> 376[style=invis];
  376 -> 256[style=invis];
  256 -> 196[style=invis];
  196 -> 436[style=invis];
  76 -> 376[label="from1"];
  376 -> 76[label="to1"];
  16 -> 76[label="ignore"];
  196 -> 376[label="from2"];
  376 -> 196[label="to2"];
  136 -> 196[label="ignore"];
  256 -> 436[label="to2"];
  256 -> 376[label="to1"];
  256 -> 316[label="as"];
  436 -> 256[label="from2"];
  376 -> 256[label="from1"];
}
```
:::

```
C    376->76 : M273.31,-4.56 C268.33,-3.14 263.11,-1.9  258.11,-1.15 250.49,0     242.34,-0.98 234.83,-2.8
port 376->76 : M277.29,-4.51 C268.27,-1.69 257.65,0.32  247.89,-1.15 244.92,-1.59 241.88,-2.21 238.85,-2.94
```


### A4. Elismerten hibás állapotú orákulum (az init_rank / pathplan család) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **A graphviz 16.1.2 óta az orákulum semmit sem ír ehhez a családhoz.** A `dot` már nem
> renderel, ha az elrendezés hibát jelez, ezért az `1939`, `2470`, `2471` és `2796`
> orákulumhibák a felmérésben, nem conformant vagy diverged sorok; az `1435` érintetlen. A
> portolt változat ezeket továbbra is az alábbiak szerint rendereli. Lásd [16.1.2 renderelési
> kihagyás](#render-skip-16-1-2). Az alábbi szöveg a graphviz 16.1.1-ig tartó állapotot írja
> le.
>
> **A `graphs-structs` már nem tag.** Egy kerekítési hiba a rekordport-élének végpontját a
> vezetési sokszögön kívülre tette. A foltozott orákulum a graphviz!5265 ([U12](#u12)) óta
> elfogadja ezt a pontot: elvezeti az élt, és a port a
> [#450](https://github.com/knowvah/dot-engine/issues/450) óta egyezik vele.
>
> **Az `1581` és a `2825` már nem tag.** Mindkettőben van egy csúcs, amely egy klaszterben és
> egy utána deklarált rangkészletben is benne van, ami elrontotta a klaszter rangjait. A
> graphviz!5195 kijavította ezt az okot ([U2](#u2)). A foltozott orákulum tartalmazza a
> javítást, és a port a [#376](https://github.com/knowvah/dot-engine/issues/376) óta követi:
> mindkét gráf hiba nélkül elrendeződik, és a port egyezik a natívval. Amit alább róluk
> mondunk, az a javítás előtti állapot.

**Érintett (graphviz 16.1 végigfuttatás):** `1435` (structural-match, maxΔ 0.39
egyetlen spline-kontrollponton; a 15.x orákulummal szemben 503 volt — a csökkenést
nem bisecteltük) és `1581` (diverged: felső szintű gyermekek száma 39 vs 22,
maxΔ 0). A család
`1939` és `2825` tagja **conformant**, és nincs bejegyzése, a `2470`
és a `graphs-structs` pedig 2026-07-11-én csatlakozott hozzájuk (mindkettő conformant lett,
miután megérkeztek az ortho szomszédsági-túlcsordulás/chancmpid, az fmadd `polylineMidpoint` és a
páros felé kerekítő döntetlen-kerekítés javításai — a portolt változat most pontosan reprodukálja az orákulum
helyreállítási kimenetét, beleértve az azonos elveszett éleket is); az
elfogadási bejegyzéseik kivonásra kerültek. **A `2796` és a `2471` a graphviz
16.1-nél csatlakozott hozzájuk** (mindkettő `conformant` a friss
végigfuttatásban, az elfogadási bejegyzések kivonva): a portolt változat és a 16.1
orákulum most egyezik az `init_rank` helyreállítási kimeneten, beleértve az
elveszett éleket is. Az okot nem izolálta bisect (a jelöltek a 16.1 dotgen
portolás `3cfbf55c` és az elveszett élek felhasználásának javítása `5b6b9bfc`);
az alábbi `init_rank` leírás az osztály mechanizmusaként megmarad, a két
azonosítót pedig conformantként rögzíti a paritás-végigfuttatás.

Az `1581` és a `2825` összeomlás-helyreállítási esetek voltak (fix-element-count-bucket
küldetés): fuzzer-/elfajult bemenetek, ahol az upstream tesztek **csak azt**
állítják, hogy a dot nem omlik össze (`test_1581`: nincs ASan-sértés; `test_2825`: nincs
összeomlás, ha a `rebuild_vlists` -1-et ad vissza). A C belső `Error:` hibát kap
(`install_in_rank` / `rebuild_vlists: lead is null`), és a helyreállítása
eldobja az elrendezés tartalmát; a portolt változat **azonos rangkészlet-törlési
döntésekre** jut (a figyelmeztetési paritás igazolt: ugyanazok a csúcs-/gráfnevek a
`mark_clusters` „already in a rankset” figyelmeztetéseiben, cluster.c:317-320).

A `2825` mostanra teljesen lezárt. A fix-2825-rebuild-vlists küldetés (az 1581 után)
először egy réteggel zárta a rést: a portolt változat a C *pontos* belső hibaállapotába
jut — bájtra azonos stderr, az üzenetek sorrendjét is beleértve
(`Error: rebuild_vlists: lead is null for rank 1`, majd az előtag nélküli
`agerr(AGPREV, ...)` folytatás `concentrate=true may not work
correctly.`) — úgy, hogy a `dotLayoutPipeline` helyesen továbbítja a
`dot_position` hibáját, kihagyva a `dot_splines`/`dotneato_postprocess` lépéseket,
a C `dotLayout` függvényével egyezően (`if (r != 0) return r;` a `dot_position` után,
dotinit.c:322-325). Egy folytatás (2. rész) ezután lezárta a megmaradt
renderelési rétegbeli rést: a C `emit_node` függvénye minden csúcsot a `node_in_box(n,
job->clip)` feltételhez köt (emit.c:1806-1809), és ezen a megszakítási úton a `job->clip`
elfajult, mert a `GD_bb` értékét a `set_aspect` soha nem állította be (a
kihagyott `dot_position` farkában) — így a C *nulla* csúcsot bocsát ki, csak az (szintén
elfajult) klaszterkereteket. A portolt változat ugyanezt a `node_in_box` kaput portolta
(`src/gvc/device.ts:renderNode`, a `job.bb`/`job.pad` értékeket használva a
`job->clip` egyoldalas megfelelőjeként), és nem számol újra
hihető bbox-ot az élő csúcspozíciókból, ha a `g.info.bb` nincs beállítva
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` szó szerint, tükrözve az
`init_gvc` `gvc->bb = GD_bb(g)` sorát, emit.c:3272) — minden elrendezési motor
maga állítja be a `g.info.bb` értékét, mielőtt a `render()` lefut minden nem megszakításos
úton, így ez egészséges gráfokon bájtra azonos, és csak ezen a megszakítási úton változtat a kimeneten.
A `2825` most `conformant` (4 elemű kimenet,
bájtra azonos az orákuluméval). A mindkét rész teljes mechanizmus-nyomkövetését lásd:
`.agent-notes/2825-rebuild-vlists-abort.md`. Az `1581` egyáltalán nem jut el
az inkonzisztens állapotba (egy *másik* upstream klaszterablak-hiba, nem a `rebuild_vlists`), így
a megmaradt gráfját teljes egészében elrendezte; ez a rés a
[#376](https://github.com/knowvah/dot-engine/issues/376)-tal lezárult. Az orákulum kimenete
az `1581`-en helyreállítási törmelék volt, upstream által definiált szemantika nélkül. Bizonyíték:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md).
Mindegyik bemeneten a **C orákulum** a hibás, a
graphviz saját beismerése szerint: a `2471`, az `1939` és az `1435`
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
upstream (hibajegyek:
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), vö.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); az egyetlen javítási
kísérlet, a [draft MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
beolvasztatlan vázlat maradt (utoljára szerkesztve 2026-03-20). A `graphs-structs` a
régi rekordvezetési-veszteség osztály (#102/#242/#274/#1323), amelyet a stabil
graphviz 15.0.0 helyesen renderel — a fejlesztői build orákulumának regressziója, amelyet a
graphviz!5265 ([U12](#u12)) javított ki.

**Mit csinál a C.** Az `init_rank` tagokon (`2796`, `2471`, `1939`)
a natív dot x-koordináta segédgráfja irányított kört zár be a klaszterfal-korlát
éleken keresztül; az
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
nem tud minden csúcsot átvizsgálni, kiírja az `Error: trouble in init_rank` üzenetet, és az
elrendezés ebből a helyreállítási állapotból halad tovább — a `2471`/`2796` esetén
`Pshortestpath` háromszögelési törmelékben és elveszett élekben végződik. Az `1435`-ön és a
`graphs-structs` esetén a hibás szakasz maga a pathplan (fülvágásos
háromszögelési zsákutcák; egy elveszett rekordport-él).

**Igazolt, majd hűvé tett bemenetek (ez a lényegi rész).**
A `verify-oracle-bug-family` küldetés
([ismertető](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
sorról sorra kiírta a korlátgráfot, amelyet mindkét oldal a hálózati szimplexnek ad, a
család minden tagjára — és megállapította, hogy a portolt változat korábbi „tiszta” viselkedése ezen a
családon **négy valódi portolási hibából** fakadt, amelyek mind javítva lettek:

1. A `flatEdges` kihagyta a C
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   hívását, így a klaszterek rangablakai elavultak maradtak a lapos címkecsúcsok
   beszúrása után (ez önmagában **9** élt veszített a portolt változaton a `2471`-en, ahol a C
   6-ot veszít).
2. Az azonos `group` élbüntetés hurokéleken sült el az azonos nem üres csoportú
   végpontok helyett
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. A `CL_CROSS` a C `_WIN32` értékét, a 100-at használta; az orákulum platformja 1000-et használ
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Egy háromszögelési zsákutca megszakította a `Pshortestpath` futását a C figyelmeztet-és-folytat +
   egyenes vonalú tartalék megoldása helyett
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

A javítás után a család NS-korlátkiírásai **sorra azonosak** a C-ével
(253 rank2 hívás a `2471`-en; minden hívás az `1939`/`1435`/`graphs-structs` esetén),
és a portolt változat a C-t követi az elismerten hibás helyreállításon át: ugyanazok az
elveszett élek (`3->16` a 2796-on; az azonos 6 a 2471-en), ugyanazok az elemfák.
Az `1939` teljesen megfelelő lett. A megmaradt numerikus eltérések (és az 1435
eltérő pathplan-törmeléke) a helyreállítási állapoton *belüli* viselkedések, amelyeket a
projektpolitika szándékosan nem hajszol.

**`2723` (szegmentálási hiba; rögzítve, nem hajszolva).** A natív `dot` szegfault-tal áll le (kilépési kód 139)
a `tests/2723.dot` bemeneten (irányítatlan, `rank=same` csoportok, címkézett élek), így a C-nek
nincs egyeztethető kimenete. Az upstream
[#2723 hibajegy](https://gitlab.com/graphviz/graphviz/-/issues/2723) nyitott, és a
`tests/test_regression.py:test_2723` `xfail`. A portolt változat `InternalError` kivételt dob
(`INTERNAL_ERROR`, `TypeError` okkal a
`src/layout/dot/flat.ts:flatLabelYpos` függvényből, ahol a `rank[r-1]` nincs definiálva). Helyes
orákulum híján az őszinte hiba marad, és a portolt változat nem módosul;
a `src/layout/dot/flat-2723.test.ts` rögzíti. Frissítse ezt a tesztet, ha az upstream kijavítja
a hibajegyet.

**Szabályzati megjegyzés.** Az A4 korábbi álláspontja („a portolt változat teljesíti a hibajegy
elvárásait; ne replikáljuk”) azon a hiten alapult, hogy a portolt változat
körmentes segédgráfja egy ártalmatlan helyi változatból származik. Nem onnan származott — az
(1) hibából jött, amely bizonyíthatóan félrevezette a `2471`-et. A C forráshoz való
hűség győzött: a portolt változat most igazoltan azonos bemenetekből reprodukálja a C elismerten hibás
eredményeit, és minden itteni bejegyzést **újra kell mérni,
ha az upstream kijavítja a megfelelő hibajegyet** (az orákulum kimenete
megváltozik; számítson arra, hogy ezek az azonosítók regresszióként felvillannak a frissítéskor — ez
szándékos, nem rothadás).

**Bizonyíték.** Azonosítónkénti összehasonlító oldalak (egymás melletti renderelések + bizonyítékrekordok):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(a javítás előtti alapállapot itt marad meg:
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnosztikai artefaktumok: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Érvénytelen bemeneti bájtok (kódolási reprezentáció) {#a5-invalid-input-bytes-encoding-representation}

**Érintett:** a felmérésben a #207 óta egy sem. Az `1367` volt az egyetlen bejegyzés (diverged,
maxΔ 0, egy szerkezeti eltérés); most **conformant**, és az elfogadását visszavontuk. Az A5
alatt a sztring-API saját korlátja és az alatta levő két bekezdés marad.

**Mi tért el.** Az `1367` egy csúcsnév belsejében csupasz UTF-8 folytatóbájtot (`0x80`)
tartalmaz. A C a csupasz 0x80–0xBF folytatóbájtokat „önmagukat reprezentáló érvényes
karaktereknek” tekinti (`lib/common/utils.c:htmlEntityUTF8`, nincs figyelmeztetés), és a
csúcsnév `<title>` szövege teljesen megkerüli a karakterkészlet-átalakítást (az `agnameof`
bájtjai közvetlenül a `gvputs_xml`-be folynak). Az orákulum SVG-je ezért a nyers bájtot
tartalmazza, és a deklarált kódolása ellenére **nem érvényes UTF-8**. A korpusz tesztkerete
korábban az ilyen fájlt Latin-1-ként dekódolta (`0x80 → U+0080`), így a port jól formázott
UTF-8-at bocsátott ki (`\xc2\x80`).

**Hogyan zárult le.** Az
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
a portnak a C bájtmodelljét adja. A `parse` a fájl bájtjait `Uint8Array` formában kapja; az a
bájt, amely nem része jól formázott UTF-8 sorozatnak, egyetlen pár nélküli alacsony
helyettesítőként (U+DC00 + bájt) utazik, egy bájtnak számít a mérésben, és az `encodeBytes`
ugyanazt a bájtot írja vissza. A korpusz workerei most bájtokat olvasnak és írnak, így ugyanez
a változtatás lezárta a család többi tagját is: az `1472`-t (címkeszélességek, az xdot `T`
bájtszáma, mindkét Latin-1 tartalék figyelmeztetés; `-Tdot` és `-Txdot` esetén bájtra egyenlő a
natívval), a `graphs-b56` `plain` sorait hét motoron, valamint a `share-Latin1` és a
`windows-Latin1` `json` sorait.

**Amire egy sztring továbbra sem képes.** A `renderSvg`, a `tryRenderSvg` és a `renderSvgAsync`
sztringet vár, akárcsak a `parse(string)`. Egy sztringben nem lehet kifejezni „a `0x80`
bájtot”: az U+0080 az érvényes, kétbájtos `C2 80` sorozat, és a port ezt méri és írja ki érte.
Annak a hívónak, akinek egy nem érvényes UTF-8 fájlra a natív eredményére van szüksége, a
`parse`-nak a bájtokat kell adnia. Ez az API szerződése, nem eltérés egyetlen korpuszsoron sem.
A többi fennmaradó esetet az ADR-0005 sorolja fel: egy jól formázott többbájtos sorozat egy
`charset=latin1` bájtos bemenetben (a C bájtonként alakítja át, a port megtartja a karaktert),
valamint az érvénytelen bájtokat tartalmazó HTML-szerű címkék.

**A HTML `SIDES` figyelmeztetések a bájtot karakterként mutatják.** A `sidesfn`
(`lib/common/htmllex.c`) az érték minden olyan bájtjára egyszer figyelmeztet, amely nem `l`,
`t`, `r` vagy `b`. A bájtot `%c`-vel, az előjeles `char` értékét `%d`-vel írja ki. Nem ASCII
betű esetén (`é` = `0xC3 0xA9`) a natív változat két különálló bájtot ír, így a stderr-je sem
érvényes UTF-8. A port ugyanazt a két figyelmeztetést írja ki ugyanazokkal a számokkal (`-61`,
`-87`). Mivel a figyelmeztetései JS-sztringek, minden bájtot az adott Latin-1 kódpontú
karakterként jelenít meg (`Ã`, `©`). A #207 ezt úgy hagyta, ahogy volt (a hatókörén kívül
esett).

**A címkék egyes numerikus karakterhivatkozásai megtartják a karakterüket.** A `htmlEntityUTF8`
(`lib/common/utils.c`) maga írja ki a hivatkozás értékét egy–három bájtként. A `&#127;`, a
`&#2047;`, egy helyettesítő (`&#55296;`–`&#57343;`) és minden `0xFFFF` feletti érték esetén
(`&#128512;` eredménye `FF 98 80`) ezek a bájtok nem érvényes UTF-8-at alkotnak, és a natív
változat változatlanul kiírja őket. A port a hivatkozás által megnevezett karaktert írja ki
(helyettesítő esetén U+FFFD-t). A szöveg szélességét bájtonként becsli, így a címke szélessége
is eltérhet. A HTML-címkéket ez nem érinti: az expat érvényes UTF-8-ra dekódolja a
hivatkozásaikat. A bájtmodell most már el tudná tárolni a natív bájtjait, de a kiírásuk
megváltoztatná a sztringbemenet kimenetét, amit a #207-ről szóló döntés kizárt; a kérdés a
[#339](https://github.com/knowvah/dot-engine/issues/339).

**A nyers DEL `charset=latin1` mellett megtartja egyetlen bájtját.** A `latin1ToUTF8`
(`lib/common/utils.c`) csak akkor ír egy értéket egy bájtként, ha `0x7F` alatt van, így egy
`charset=latin1` gráfban a natív a `7F` bájtot `C1 BF`-ként írja ki, ami nem érvényes UTF-8. A
port megtartja az U+007F-et, ahogy a `&#127;` esetén is, sztringes és bájtos bemeneten
egyaránt; ez ugyanaz a kérdés, #339.

**Bizonyíték.** Az `1367`-hez, a #207 előtti állapot: [összehasonlító
oldal](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(egymás melletti renderelés + bizonyítékrekord). A lezáráshoz: az elérési sorok táblázata a
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
fájlban, valamint a `src/common/html-entities.bytes.test.ts` által visszajátszott 45
orákulumpróba.

---

### A6. `unsigned int` vászon-túlcsordulás elfajult bemeneten {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Érintett:** nincs. Az sfdp `2556` (NaN elrendezés) a [#208](https://github.com/knowvah/dot-engine/issues/208) óta megegyezik a natívval; lásd [A6b](#a6b-degenerate-nan-layout). Az `1314` — egy fuzzerből származó bemenet (`fontsize="991836031967s8"`),
amelynek abszurd betűmérete a rajzot ~2.75e11 pt-ra fújja fel — a graphviz 16.1-nél **conformant**, és az
elfogadása kivonásra került: a portolt változat most úgy szűkíti az oldalméretet,
ahogyan a natív `ROUND` konverzió teszi (`47f3165d`), és az oldalvágást a
`setup_page` sorrendjében építi fel (`da6c4a53`). Az alábbi mechanizmus-bekezdések
az eredeti különbséget írják le.

**Mi történik.** A C a `job->width` / `job->height` értékeket **`unsigned int`** típusként tárolja
(`gvcjob.h:327-328`). A hatalmas pontméret `ROUND(...)` értéke (`emit.c:1249-1250`)
túlcsordul 32 biten és mod 2³² körbefordul, az SVG-háttérrendszer pedig **előjeles** `%d`-n
keresztül írja ki (`gvrender_core_svg.c:258-259`) — így a C a
`height="-425618343"` értéket nyomtatja. A portolt változat a matematikailag konzisztens (körbe nem fordult)
értéket tartja meg. Minden más érték — a csúcs-ellipszis `cx/cy/rx/ry`, a gyökér `translate`, a
sokszög, a szöveg `font-size` — bájtra azonos; csak a legfelső szintű `<svg>`
szélessége/magassága különbözik.

**Miért nem hajszoljuk.** A C 32 bites egész túlcsordulásának replikálása nem olyan
elrendezési viselkedés, amelyet érdemes portolni, és a bemenet elfajult. Vegye újra elő, ha az upstream
kijavítja a túlcsordulást (pl. kiszélesíti a mezőt, vagy korlátozza a méretet).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Elfajult NaN elrendezés (`sfdp`, kóros `repulsiveforce`) — LEZÁRVA {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Állapot (2026-11-30): lezárva.** A `2556` a
[#208](https://github.com/knowvah/dot-engine/issues/208) óta megegyezik a natívval
a `plain`, `plain-ext`, `dot`, `xdot`, `svg` és `json` kimenetben, és az
elfogadása kivonásra került. A szakasz történeti dokumentációként maradt meg.

**Osztály.** A `repulsiveforce=100` (⇒ a taszítóerő `pow(dist, 101)`-et használ) a
rugó-elektromos megoldót **mindkét motorban NaN-ra** viszi. Maga a natív orákulum
is csupa `nan` csúcs- és élpozíciót és elfajult befoglaló dobozt bocsát ki. Csak
az különbözött, hogy az egyes oldalak hogyan írták ki ezt az elrendezést.

**Mechanizmus.** Ez a szakasz korábban azt állította, hogy a C a `NaN`-t `int`-té
kerekíti. Ez téves volt. A `compute_bb` a dobozát `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` értékről indítja (`lib/common/utils.c:596-597`), és `fmin`
/ `fmax` függvényekkel bővíti (`expandbp` és `expandbbf`,
`lib/common/geomprocs.h:45-66`), amelyek a másik operandust adják vissza, ha az
egyik NaN. Egyetlen csúcsdoboz és egyetlen spline-pont sem kerül a dobozba, így az
megtartja a kezdőértékeit, és a bal alsó sarokkal való eltolás
`bb="0,0,-4.295e+09,-4.295e+09"` értéket ad. A portolt változat ±Infinity értékről
indult, `Math.min` / `Math.max` függvényekkel bővítette a dobozt (amelyek NaN-t
adnak vissza), és nulla méretű dobozra esett vissza.

**Lezárva ([#208](https://github.com/knowvah/dot-engine/issues/208)).** A portolt
változat `compute_bb` két példánya a C kezdőértékeit és az `fmin` / `fmax`
függvényeket használja, és a címkéknél úgy hasonlít, ahogyan az `addLabelBB`
(`src/common/compute-bb.ts`); a `plain` a `nan`, `inf` és `-0` értékeket úgy írja
ki, ahogyan a C `%.5g` formátuma (`lib/common/output.c:71`). Az élrajzolási
műveletek, amelyeket ez a szakasz szintén felsorolt, a #208 indulásakor már nem
különböztek: az `xdot` csak a `bb`-ben és a háttérsokszögben tért el. Ugyanez a
változtatás adja a natív NaN elrendezését a neato `mode=sgd` esetén, ha egy tag
két csúcsa egybeesik (a `lib/neatogen/sgd.c:223-225` nem tartalmaz nullatesztet; a
portolt változat korábban kihagyta a tagot).
Egy eltérés az ilyen elrendezésnél nyitott, és nincs elfogadva: ha egy címkézett él
minden pontja NaN, a natív megszakad a `polylineMidpoint`
(`lib/common/splines.c:1224`) függvényben, a portolt változat pedig kimenetet ad
vissza ([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Portolási javítások, amelyek ezt elérhetővé tették (nem elhajszolt — valódi hibák).** Ezek előtt
a portolt változat el sem jutott az elfajult állapotig: (1) az `armPow`
(`src/common/arm-pow.ts`) kivételt dobott minden nem gyors útvonalú argumentumra; most portolja az ARM
`pow.c` teljes különleges-eset ágát, így `pow(NaN, y) = NaN`, akárcsak a libm-nél. (2)
a `bezierClip` (`src/common/splines-geom.ts`) végtelen ciklusba esett NaN vezérlőpontoknál,
mert a konvergenciatesztje a C `while (ABS > .5)` feltételének naiv tagadása volt
(véges értékekre egyenértékű, NaN-ra nem); most pontosan tükrözi a C-t, és
NaN-nál terminál. Mindkettő C-hű, és csak a NaN bemeneteket érinti.

---

### A7. `round()` dobozfal-kerekítési határ (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Érintett:** `graphs-honda-tokoro` és (2026-07-28-án hozzáadva, új a 905 elemes
univerzumban) a `graphs/directed/` testvére, a `tree-graphs-directed-honda-tokoro`
(mindkettő structural-match, maxΔ ≈ 1 pt az egyetlen `n012->n011` élen). A
testvér csak a `samearrowhead` attribútumokban tér el, amelyek nem érintik e pár
útvonalvezetését — az `n012->n011` geometriája bájtra azonos az elfogadott azonosítóéval
mind a portolt, mind az orákulum oldalon, így az alábbi mechanizmus szó szerint átvihető.

**Mi tér el.** A `maximal_bbox` fej-folyosódobozának fala a C-ben a belső
x=90 pozícióra esik, a portolt változatban x=89-re a két
`n012->n011` párhuzam közös `samehead` portjánál. A közös port építése (`buildSharedPort`) és a
párhuzamos csoportosítás is bájtra megfelel a C-nek; az 1 képpontos rés kizárólag egy
`round()` kerekítési-határ műtermék — az upstream lebegőpontos zaj ~1e-14-e
a pontosan egy `.5` határon ülő értéket a szomszédos egészre billenti. A
portolt `maximal_bbox` képlet már pontosan tükrözi a C-ét.

**Miért nem hajszoljuk.** A `round()` olyan primitív, amelyen a korpusz minden vezetett
éle átmegy; a határviselkedésének ehhez az egy esethez igazítása korpuszszintű
regressziós kockázat 1 képpontért 2 élen — ugyanaz a közös primitív korlát, mint a
`bbox-class-control-hull-vs-curve` alatt említett vezérlőburok-kerekítésnél. Teljes diagnózis:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA kerekítés vs. szigorú IEEE (`dot`) — LEZÁRVA {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Állapot (2026-10-12): lezárva.** Egyetlen korpuszazonosító sem elfogadott
többé ebben az osztályban; a szakasz történeti dokumentációként maradt meg.
Mindkét ismert eset **`conformant`**: a `2620` (2026-07-11) és a `2646`
(2026-10-12).

**Minden helyen eldöntve (2026-12-13, #336).** Az orákulum saját fordítójának kimenete
felsorol minden szorzás-összeadást, amelyet a clang összevon. Ezek mindegyikére, ha
portolt C függvényben van, egy nyilvántartás
(`plans/issue-336-fma-contraction/harness/ledger/`) megadja, mit tesz a portolt
változat: összevonja a következővel: `fma()` (`src/common/fma.ts`), egyszerűen hagyja,
mert a szorzat pontos, vagy összevonás nélkül hagyja ott, ahol az orákulum vektoros
főciklusa is. Az `fmin`/`fmax` hívások a `src/common/libm-fminmax.ts` fájlon át mennek.
A `poly_init` már #336 előtt össze volt vonva. Ami ezután következik, történeti leírás.

**Osztály.** A clang arm64 az orákulum binárisát `-ffp-contract=on` kapcsolóval fordítja,
kiválasztott szorzás-összeadás sorozatokat egyetlen FMA utasításba olvasztva; a
portolt változat V8-on fut, amely szigorú IEEE-754 kerekítést végez. Bitre azonos bemeneteken a kettő 1–2 ULP-vel eltér abban a
kifejezésben, amelyet a fordító összevonásra választott. Két eset volt ismert,
két különböző helyen, két különböző felerősítő
mechanizmussal:

- **2646** — az ULP a `Proutespline` `points2coeff`/`solve3`
  köbös megoldásán belül keletkezett, és közvetlenül átbillentette a spline-illesztő gyökszámát.
- **2620** — az ULP a `poly_init` sokszög-csúcskiterjedési ciklusában (csúcsméretezés)
  keletkezett, és lejjebb az `ortho` hű, relaxációnkénti
  egészre csonkítása erősítette fel egyenlő költségű labirintusfolyosó-döntetlen átbillenéssé.

**Lezárva: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Három smode hosszú-él szakasz (`edge2575`, `edge3905`,
`edge15467`) párhuzamos érintővel végződik egy akadályfalon, így a `splinefits`
metszési köbösének majdnem kettős gyöke van. A `points2coeff` ezt a köböst
katasztrofális kioltáson át építi fel; az orákulum összevonja a `route.c:397-398`
és a `solvers.c:43` sorokat, ezért a szigorú IEEE-t használó portolt változat más
`solve3` gyökszámot, egy hamis metszést és egy extra `a`-felezést kapott (maxΔ
42.09). A korábbi következtetés, hogy ez redukálhatatlan („szoftveres
FMA-emuláció az egész spline-illesztőben”, megcáfolt részleges javítással),
megdőlt: az összevonási helyek végesek és felsorolhatók. A portolt változat most
minden összevonást tükröz a `points2coeff`-ben (`route.c:397-398`), a
`splineintersectsline`-ban (371-372, 374, 360-361, 383-384), a `solve3`-ban
(`solvers.c:41, 43, 46`) és annak beágyazott `solve2`-jében (80, 85), a
`solve3`/`solve2`/`solve1` pedig a C alakjára van újraportolva. A `2646` mind a
42 432 rögzített `Proutespline` hívása bitre azonos az orákulummal (naplósor: „T7
land”). Eredeti diagnózis (a mechanizmusra továbbra is érvényes):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Érintett (történeti):** `2620` (korábban structural-match, maxΔ 585; 423 eltérés
24 élútvonalon + 22 nyílhegyen). **2026-07-11-én conformant lett**:
a hű `sgraph` szomszédsági-puffer túlcsordulás + `chancmpid` kétirányú
tartalmazás portolása (lásd `.agent-notes/ortho-maze-circo-rca.md`) megszüntette az
eltérést; az elfogadási bejegyzés kivonásra került, a szakasz pedig az A8 osztály
dokumentációjaként marad meg.

**Mi tér el.** Az `ortho` (`splines=ortho`) csővezeték bájtra megfelel
a C-nek azonos bemenetek esetén — ezt a C pontos labirintus-bemenetének
(koordináták, `xsize`/`ysize`) a portolt ortho szakaszba injektálásával bizonyítottuk: 378/378 vezetett
szakasz bájtra azonosan jön ki, így a `src/ortho` semmiben sem hibás.
A tényleges eltérés a labirintus *bemenetében* van, 1–2 ULP: a csúcs `ysize` értéke (és, a
rangon belüli felhalmozódás révén, az `ND_coord.y`), amelyet a C `poly_init`
sokszög-csúcskiterjedési ciklusa számít (`shapes.c`), és amely
`-ffp-contract=on` mellett az `R.x += sidelength*cosx` kifejezést egy FMA-ba olvasztja, ami ~1
ULP-vel nagyobb, mint a portolt változat szigorú IEEE aritmetikája (mindkét oldal az
aritmetikailag azonos kifejezést valósítja meg). A `2620`-nak 173 törtszélességű
sokszögcsúcsa van; mindegyiken C ≥ portolt 1–2 ULP-vel. Ezt az ULP-t — nem
bevezeti, hanem felerősíti — az `ortho` Dijkstra-relaxációja, amely hűen csonkítja a
futó távolságot lépésenként (`sgraph.c:165`, a portolt változatban `Math.trunc`-ként tükrözve) a
nyers cellakiterjedésekből származó súlyokon
(`maze.c:257`). Az ULP-vel eltolt geometria átbillent egy egyenlő költségű folyosó-döntetlent
4 vezetett élnél (útvonalak + nyílhegyeik); a többi eltérés
±1 sávszámú átszámozási mellékhatás e 4 átbillenésből.

**Miért volt akkor elfogadott (egy kontrollált kísérlet mutatta ki; történeti leírás).** Egy
önálló C kísérleti keret, amely csak az `-ffp-contract` kapcsolót variálta, mindkét oldalt reprodukálta
az eltérő hatszög-csúcson: `-ffp-contract=on` → `310.29250168188713`
(egyezik az orákulummal), `-ffp-contract=off` → `310.29250168188707` (egyezik
a portolt változattal), az eltérő művelet a `i=3` csúcsra elkülönítve
(`R.x=-0.50000000000000011` összevonva vs. `-0.5` összevonás nélkül). Egy második,
bemenetet injektáló kísérlet (az egyetlen változó: az ortho bemeneti értékei) megerősítette
a felerősítőt: ha a portolt változat saját `orthoEdges` függvényének a C pontos
`coord`/`xsize`/`ysize` értékeit adjuk, mind a 4 folyosóeltérés 0-ra omlik — az
ortho kódnak nincs hibája, csak érzékeny (ahogy a C saját labirintusköltség-
vezetése is) a bemenetének 1–2 ULP-s eltolására.
Akkoriban ezt fordítási műtermékként elfogadtuk; a portolt változat ma már ezt is
összevonja.
Teljes diagnózis: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Emulált kivétel (nem elfogadott): `visibility.c:area2`.** Egy összevonási helyet bitre
pontosan reprodukálunk ahelyett, hogy elfogadnánk: a pathplan `area2` függvénye `fnmul`+`fmadd`
műveletekké fordul (pontos első szorzat − kerekített második), így az előjele nem 0 egy szakasz
minden pontjára, még a szakaszvégponttal bitre egyenlő lekérdezési pontra sem. A
`src/pathplan/visibility.ts` ugyanazt a szorzatot vonja össze, a
`src/pathplan/triang.ts:area2Sign` pedig az előjelet veszi: a sima különbség dönt ott, ahol a
sima és az összevont előjel bizonyíthatóan egyezik, a nullához közeli esetekben pedig az
összevont érték. A graphviz!5265 ([U12](#u12))-ig a függvény a `triang.c:ccw` volt, és a
`Pshortestpath` meghiúsult, amikor ez az előjel egy végpontot minden háromszögön kívülre tett
(„destination point not in any triangle”): a `makeMultiSpline` ekkor minden összevont
2-ciklusnál sima vezetésre esett vissza. A
[#450](https://github.com/knowvah/dot-engine/issues/450) óta egy 1e-6-nál kevesebbel kívül eső
végpont a legközelebbi háromszöget kapja, mindkét oldalon.

<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm trigonometria 1 ULP → CDT körön fekvő döntetlen átbillenés (`circo`/`twopi` multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Osztály.** A V8 `Math.sin`/`Math.cos` függvényei nem bitre azonosak az Apple libm
`sin`/`cos` függvényeivel (bizonyított: 1 ULP-s eltérés a `2π·4.5/8` helyen, a nyolc
ellipszis-akadály sarokszög egyikénél). A V8 trigonometrikus kerekítése a CPU-tól és a Node verziójától is függ: ennél a szögnél a Node 22–26 arm64-en az 1 ULP-pel eltérő értéket adja, míg a Node 26 x64-en és a Node 20 arm64-en a helyesen kerekítettet. A jegyzék bejárásai és RCA-i az orákulum mellett, annak macOS arm64 gépén futottak. A `makeObstacle` körülírt 8-szög csúcsai
öröklik ezt az ULP-t, így a háromszög-útvonalvezető bemeneti koordinátái az
orákuluméitól ≤6e-14-gyel különböznek. A szimmetrikus elrendezések (egyforma méretű
csúcsok egy rangon/gyűrűn) az útvonalvezető négyszögeit valós aritmetikában **pontosan körön fekvővé** teszik,
így a pontos beírt kör (incircle) predikátum élen táncol: a bemeneti ULP megfordítja az előjelét,
a korlátozott Delaunay-átló átbillen, és az a folyosósokszög, amely az
orákulumban elbukik a `Pshortestpath` lépésen („destination point not in any triangle” →
sima spline tartalék), a portolt változatban sikerül (vagy fordítva). Az eredő
splinek ~0.2–0.5 pt-tal tértek el. A graphviz!5265 ([U12](#u12)) óta egy folyosó már nem
hiúsul meg azért, mert a kerekítés egy csúcsot kívülre tesz, így az osztálynak ez a hatása
megszűnt; egy átbillent átló még választhat másik folyosót. Az (immár lezárt) **A3**/**A8** testvére: egy redukálhatatlan
lebegőpontos hordozhatósági korlát a C forrásszemantika alatt — az egyeztetés
az Apple libm pontos `sin`/`cos` kerekítésének JS-beli reprodukálását igényelné.

**16.1 újraalapozás.** A multispline folyosógeometriából hiányzott a clang
FMA-összevonása (az ellipszissarok gyökjel alatti kifejezése, `mkCtrlPts`, `DIST`
= sqrt(fmadd), a `line_intersect` skaláris szorzata); a `f66ac638` (`fix(neato):
mirror fma contraction in multispline routing geometry`) tükrözte. A twopi és a
neato `241_0` — amelyeket ez az osztály az alábbi körön fekvő döntetlennek
tulajdonított — **conformant** lett (az elfogadások kivonva), az sfdp `42`-ről
pedig kiderült, hogy egyáltalán nincs döntetlen (A1-sodródás, lásd
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). Az fdp `241_0` később **conformant** lett, a triangulációnak egy második, portoldali javítása után (a lapcsúcsok sorrendje élcsere után; lásd lent az fdp bekezdést). A circo `241_0` **conformant** lett a `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon` javítással: arm64-en a V8 `Math.sin(9π/8)` értéke 1 ULP-pel tér el a
helyesen kerekített libm-értéktől, ami minden ellipszisakadály egy sarkát elmozdította, és
átbillentette a folyosót (az elfogadás kivonva). A portolt változat most mind a kilenc sarokértéket egy hoszt libm-táblából olvassa, így az eredmény már nem függ a futtatókörnyezet `Math.sin` függvényétől. Az sfdp `241_0`-t ugyanez a feladat
újradiagnosztizálta, és most A1 (lásd lent az sfdp bekezdést).

**Érintett:** `2343`, `2239`, `share-b29`,
`windows-b29` (twopi,
mindegyik 1–2 élcímke-pozíció eltérés — a libm 1 ULP a
`poly_init` egységcsúcs-trigonometriájában (`hypot`/`atan2`/`sin`) keletkezik, egy csúcs
számított magasságát egy ULP-vel a minimális méretkorlát fölé teszi, amelyre az orákulum
pontosan esik, és a `floor()`-on át az xlabel R-fa betöltésében egyetlen
címkejelölt-átbillenéssé kaszkádol. Egy helyesen kerekített hypot javítást kipróbáltunk, és
MEGCÁFOLTUK: a `2343`-at kijavította, de regresszálta a `2168_3`-at, amelynek nyolcszög-méretezése
ugyanazon a híváson megy át, ahol az orákulum értéke NEM a helyesen
kerekített — nincs olyan determinisztikus hypot-szabály, amely mindkettőn egyezne az orákulummal).
Az `2168_1` eredetileg ebbe az osztályba tartozott, de conformant lett, amint a portolt
változat emulálta az orákulum fp-összevont `ccw` függvényét (pathplan `triang.ts`): a
folyosóhibáját az FMA-val kiszámított `pointintri` csúcsvégpont-elutasítás szabályozta, amelyet
a portolt változat bitre pontosan reprodukált, így a CDT-átló ULP-döntetlen már nem bukkant fel
ott. A graphviz!5265 ([U12](#u12)) óta a folyosó egyik oldalon sem hiúsul meg, és az `2168_1`
egyezik a natívval neato, circo, fdp és sfdp esetén.

**Miért elfogadott (a redukálhatatlanságot egy kontrollált kísérlet bizonyítja).** Maga a
CDT tisztázott: a portolt változat `mkSurface` függvénye a GTS
0.7.6 inkrementális beszúrásának hű portolása (`cdt.c`: 1→3 hasítás + rekurzív
`swap_if_in_circle`, a korlátélek előre létrehozottak és felcserélhetetlenek,
`remove_intersected_*` + `triangulate_polygon` korlátérvényesítés), és
egy önálló C kísérleti keret, amely a **valódi GTS könyvtárat** linkeli, és a portolt változat
bitre pontos útvonalvezetői bemeneteit kapja, lapról lapra reprodukálja a portolt változat háromszögelését
(2168_1: 22/22; 241_0: 185/185). Az incircle determináns pontos racionális
kiértékelése a két bemeneti halmazon megerősíti az előjelváltást (+1 a
portolt változat bemeneteivel, −1 az orákulumé esetén). A maradék változót — az 1 ULP-s
trigonometriai különbséget — a `Math.sin`/`sin` bitminták
közvetlen összehasonlításával különítettük el.

**Motorsáv-elfogadás (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> A twopi/circo **xdot motorsávok**
(`parity-twopi.json` / `parity-circo.json`, natív `dot -K <engine>
-Txdot` orákulum, `test/corpus/engine-walk.ts`, szemantikus rajzolásiművelet-összehasonlítás
±0.01 mellett — lásd `test/golden/compare-xdot.ts`) ugyanezt a mechanizmust hozzák felszínre
a fent hivatkozott dot-motoros SVG-felméréstől függetlenül: a twopi `2239` (1
rajzolásiművelet-eltérés — az `_ldraw_` élcímke-szöveg pozíciójának átbillenése, ugyanaz a
`poly_init` egységcsúcs-trigonometriai ULP, amely a `floor()` xlabel
R-fa láncon át kaszkádol; a `2343`, a `share-b29` és a `windows-b29`, amelyeket eredetileg
ezen bejegyzés alatt fogadtunk el, 2026-07-11-én *javítva* lettek a `polylineMidpoint`
hű fmadd összevonásával — lásd az alábbi b29-család bekezdést) és a circo `241_0` (41
rajzolásiművelet-eltérés, Δ≈0.2 pt az `1->2` él vezetett bezierjén — ugyanaz a
CDT-átlós folyosó-átbillenés; döntési napló, 2026-07-10, „CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed” bejegyzés; **kivonva 2026-10-23** — conformant, mióta a portolt változat a hoszt libm
`cos`/`sin` értékét veszi az akadály 8 szögéhez, lásd a fenti 16.1 újraalapozást). A motorsáv szintjén elfogadva a
`test/corpus/accepted-divergences-engines.json` útján, amelyet a `parity-report.ts` a
`PARITY-twopi.md`/`PARITY-circo.md` fájlokba kapcsol — ugyanazt az összekapcsolást végzi az
`accepted.ts` a dot-sáv `PARITY-dot.md` fájljához.

**circo `2475_2` és `2095_1` — körön fekvő closestNode hypot-döntetlen
(javítva).** Ennek a 10 762 csúcsú gráfnak egyik 28 csúcsú komponensében a circo
`getRotation` függvénye (`circpos.c:73-92`) a `hypot` segítségével azt a
blokkcsúcsot választja, amely a legközelebb van az elrendezés origójához, hogy
eldöntse az alblokk elforgatását. Két körön fekvő csúcs gyakorlatilag egyenlő
távolságra van; a V8 helyesen kerekített `Math.hypot` függvénye és az Apple libm
`hypot` függvénye ezt a távolságot 2 ULP-re egymástól kerekíti, ami átbillenti a
szigorú `<` összehasonlítást, más csúcsot választ, és az alblokkot ~20°-kal
elforgatja/tükrözi (18 csúcs mozdul, max. 296.7 pt; a másik 10 744 csúcs bitre
azonos, akárcsak a blokkfa, a körsorrend és minden `centerAngle`). A `2095_1`
ugyanebbe a döntetlenbe futott (2197 rajzművelet-eltérés, három merev
blokkforgatás). Mindkettő elfogadott volt 2026-10-16-ig, amikor a legközelebbi
csúcs keresése átállt az Apple `hypot` függvényének a portolt változatban lévő,
bitre pontos modelljére (`src/common/libm-hypot.ts`); most mindkettő megfelel.
Önálló reprodukció: `.agent-notes/circo-2475-590-repro.dot`; teljes
gyökérokelemzés: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — az xlabel R-fa által felerősített sugárkoordináta-ULP.**
(Előzmény a graphviz 16.1.2 óta: a `2470` [a renderelési kihagyással](#render-skip-16-1-2) kikerült minden motor-végigfuttatásból, és a nyilvántartási bejegyzései megszűntek.
A natív `twopi` továbbra is rendereli.)
A 2470 egy 140 élű gráf, amelynek HTML `<table>` élcímkéi
közel egybeeső sugárirányú horgonyokon csoportosulnak. A neato családban az élcímkéket
külső címkékként a mohó xlabel-elhelyező (`label/xlabels.c`) helyezi el,
amely Hilbert-rendezésű R-fán át a legkevésbé átfedő jelölt sarkot választja.
A portolt változat splinejai és csúcskoordinátái a kibocsátási pontossággal egyeznek az orákulummal
(nulla spline-/csúcs-/bbox-eltérés még 1e-7-nél is), de egy csúcs sugárirányú
`ND_coord.y` értéke ~2 ULP-vel különbözik (Apple libm `sin`/`cos` vs. V8 `Math`) — jóval
a megfelelőségi mérce alatt, mégis átível a `floor(pos.y − sz.y/2)`
határon, pontosan 0-nál az `objplpmks`-ban, az adott objektum R-fa téglalapját egy
egységgel átbillentve. A Hilbert-sorrend/fa-csoportosítás változása miatt a `RTreeSearch`
más ágat nyes meg, így ~140 címke mindegyike a szomszédos jelölt
sarokra ugrik (minden eltérés egy rögzített (+szélesség, −sormagasság) lépés). Az elhelyezőt, az objektumsorrendet,
a téglalap-kerekítést, a `CombineRect` függvényt (amely hűen tükrözi a C min-min
sajátosságát) és az int32 Hilbert-kulcsot külön-külön hűnek igazoltuk; az
eltérés a felsőbb szintű sugárirányú trigonometriai ULP, ugyanazon okból redukálhatatlan,
mint a twopi `1855`. Elfogadva 2026-07-11; teljes gyökérokelemzés:
`.agent-notes/twopi-2470-rca.md` (amely azt is dokumentálja, hogy az azonosító
reggeli „átmenése” egy elavult orákulum-bináris műterméke volt, nem a portolt változat
regressziója).

**osage `1855` — akadálycsúcs-fp-contract szétkenődés (osage, javítva).** A fenti twopi
`1855` sugaras tükör bejegyzéstől különböző: az osage alatt a csúcsközéppontok bitre pontosak
az orákulumhoz képest, és a 110 rajzolásiművelet-eltérés három akadályvezetésű él,
amelyet egy csúcssor tükör oldalára tettek (X bitre pontos, Y tükrözött). A
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) által adott
nyolcszög-akadálycsúcsok 3–4 ULP-vel térnek el a C-étől, mert a clang `-ffp-contract=on`
kapcsolója az `ellipse_tangent_slope`/`line_intersection` `a·b±c`
láncait egyetlen kerekítésű FMA-kká olvasztja, míg a V8 minden műveletet kerekít: a C összevont kerekítése
a sarok-x értékek egy közoszlopát egyetlen bitre azonos double-lé olvasztja (pontosan kollineáris),
a portolt változaté két, egymástól 1 ULP-re levő értékre hasítja. Ez átbillenti a láthatósági
`clear()` érintési tesztet — a közoszlop már nincs elzárva —, ~20
láthatósági élt hozzáadva, és a Dijkstra a fel/le homotópia-döntetlent a
tükör oldalra oldja fel. Kontrollált kísérlet: a C pontos akadálykoordinátáinak
az egyébként érintetlen portolt változatba injektálása **nulla** eltérő
élt ad, teljesen tisztázva a legális elrendezést, a láthatóságot, a Dijkstrát és a spline-
láncot; a C libm `cos`/`sin` értékeinek önálló injektálása hatástalan. Elfogadva
2026-07-11; teljes gyökérokelemzés: `.agent-notes/osage-spline-family-rca.md`. Az `af7e291b` javította ki, amely az orákulum
összevont szorzás-összeadásait modellezi: a 2026-12-16-i végigfuttatásban az osage `1855` átmegy
xdot, json és plain esetén, így a motor-, json- és plain-bejegyzései megszűntek. Ugyanez a
végigfuttatás vonja vissza az fdp `2183`, `56` és `graphs-viewport` json-bejegyzéseit, amelyek
most megfelelnek.

**b29 család (twopi, javítva).** A négy b29 változat egyetlen élen táncoló döntetlenen
osztozott: az `EqmtTyp` élcímke (`Node14732->Node14731`) egy pontos placeLabels
oldalválasztási döntetlenen ült, amelynek kimenetele a környező objektumok 1 ULP-s twopi
elrendezés-sodródásától függött. A `polylineMidpoint` hű fmadd összevonásával
(states-család javítása, 2026-07-11) a portolt változat címkehorgonya bitre azonossá
vált az orákuluméval, a döntetlen mégis ellentétesen oldódott fel a négy változat közül
kettőn (`graphs-b29`, `linux.i386-b29`), míg a másik kettő (`share-b29`, `windows-b29`)
megfelelt — és a `2343` elfogadott A9 címkeeltérése teljesen eltűnt. Korlát: 1 rajzolási
művelet, Δ12 pt címke-y. 2026-10-20-án a portban minden Bézier-kiértékelés egyetlen
összevont `bezier()`-n keresztül kezdett futni, ahogy a clang összevonja a graphviz
`Bezier` függvényét (`e37e72f0`). Ez megszüntette a felsőbb szintű sodródást: a
`graphs-b29` és a `linux.i386-b29` is megfelel, elfogadásaik pedig visszavonásra
kerültek. Teljes gyökérokelemzés: `.agent-notes/twopi-states-rca.md`.

Ugyanez a placeLabels élen táncoló döntetlen az **osage** sávon is felbukkant (elfogadva
2026-07-11, teljes gyökérokelemzés: `.agent-notes/osage-small-tail-rca.md`):
`linux.i386-b29` és `share-b29` (mindegyik 2 rajzolásiművelet-eltérés — egy élcímke
x-horgonya 878.28-ra esik 841.06 helyett, szimmetrikusan elhelyezve a bitre azonos
859.67 spline-középpont körül, azaz ±a címke szélességének fele; a két változat tükrözi
egymást) és `1652` (2 rajzolásiművelet-eltérés — két élen egy-egy címkehorgony billen át
azonos középpont körül, az egyik x-ben, a másik y-ban, bitre azonos splinekkal és
nyílhegyekkel; az orákulum teljesen renderel, így ez nem az ismert natív időtúllépéses
ingadozás). Minden esetben az él geometriája bitre pontos volt, és csak a címke
oldalválasztási döntetlene oldódott fel ellentétesen az 1 ULP-vel sodródott
környezetben. A 2026-10-20-i összevont `bezier()` (`e37e72f0`) ezt a sodródást is
megszüntette: mind a három megfelel, akárcsak az el nem fogadott osage `2371`,
elfogadásaik pedig visszavonásra kerültek.

Az osage sáv hordozza a `polypoly` hármast (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; elfogadva 2026-07-11, teljes gyökérokelemzés:
`.agent-notes/patchwork-tail-rca.md`): az egyetlen eltérő művelet a
puszta transzcendens `cos(π+θ)` egy torzított négyszög 180-as tájolású csúcsán —
a V8 `Math.cos` függvénye helyesen kerekített, míg az Apple libm `cos` függvénye
±1 ULP argumentumfüggő hibát hordoz (így csak a libm alatt `|cos(π+θ)| ≠
|cos(θ)|`); az 1 ULP-s csúcsméret-eltérés a pack `GRID`/`ceil` műveleteibe táplálkozik, átbillent egy
kerületi döntetlent, és a qsort két komponenst egymás csomagolási
celláiba helyez — merev, egész csúcsos csere, alak- vagy útvonalvezetési hiba nélkül. Nincs
olyan determinisztikus átírás, amely egy nem helyesen kerekített libm
transzcendens függvényt reprodukálni tudna — az A9 tankönyvi alakja.

Ugyanezt a mechanizmust 2026-07-28-án igazoltuk a nagyobb testvéren,
a `tree-graphs-directed-polypoly` gráfon (`graphs/directed/polypoly.gv`, új a
905 elemes univerzumban; 112 rajzolásiművelet-eltérés, csak osage). Az eltérő művelet
ugyanaz a `9004`-es csúcs `cos(π+θ)` 1 ULP-s helye — a C és a portolt `bb.x`
értékek bájtról bájtra egyeznek az eredeti gyökérokelemzéssel —, de ezen a 76 csúcsú bemeneten
a terjedés az osage `arrayRects` függvényén át megy: az `acmpf` a csomagolási
cellákat a nyers `width+height` összeg szerint rendezi, és a libm 1 ULP-vel magasabb szélessége
a `9004`-et szigorúan az elforgatott `9000/9002/9006` testvérei elé rendezi, míg
a V8 helyesen kerekített értéke pontos 4-utas döntetlent hagy, amelyet az instabil
qsort másként rendez — más sorfolytonos cellák, `9002`/`9006`
csere, és egy oszlopszélesség-`fmax` kaszkád 8 szomszédot tol el x-ben.
Ha a portolt változat saját `arrayRects` függvényének a C csúcsméreteit, illetve a portolt csúcs-
méreteket adjuk, az a felmérés 10 elmozdult csúcsát reprodukálja bájtra egyező x-eltérésekkel,
lezárva az ok-okozati láncot.

Két további motorsáv-esetet gyökérokig elemeztünk és elfogadtunk 2026-07-11-én
(teljes gyökérokelemzés: `.agent-notes/circo-edge-tail-rca.md`): a twopi `241_0` (6 rajzolásiművelet-eltérés, amelyet akkor ugyanannak a CDT körön
fekvő incircle döntetlennek tulajdonítottak, mint a fenti circo bejegyzést;
**kivonva a graphviz 16.1-nél** — a `f66ac638` óta conformant, így a 14 pontos és
8 pontos folyosó-átbillenés a le nem tükrözött FMA-összevonás volt, nem döntetlen)
és a circo
`windows-tree` (10 rajzolásiművelet-eltérés egy legyezőélen — a circo elhelyezési trigonometriája
a `node2.y` értéket egyetlen ULP-vel a `node8.y` fölé teszi a pontosan szimmetrikus
18.0 érték körül, és a `closestSide` dyna fejport-választása átbillenti a TOP/BOTTOM
értéket ezen a pontos döntetlenen; a csúcspozíciók és dobozok egyébként bitre azonosak az
orákuluméval; **kivezetve 2026-10-18** — megfelel, mióta a port DIST2-je a clang összevont alakját használja, amely ezt a pontos döntetlent a C-vel azonosan dönti el).

**sfdp motorsáv — `241_0` (átsorolva A9 → A1, 2026-10-23; visszavonva 2026-12-24).** A
graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) óta nincs
0.01 pt feletti eltérése: az alábbi sodródás továbbra is megvan, és csak az utolsó számjegyeket
mozdítja el, mert most mindkét oldal elvezeti a gráf minden folyosóját (a natív négy végpontot
az új ágon keresztül fogad el). A bekezdés többi része történeti leírás.
<a id="a9-sfdp-fp-ties"></a> Az sfdp xdot motorsáv (`parity-sfdp.json`,
natív `dot -Ksfdp -Txdot`, ±0.5) itt a `241_0`-t a CDT körön fekvő incircle döntetlenként
tartotta nyilván. A `fix(T28)` ezt újradiagnosztizálta egy műszerezett natív sfdp-vel:

- `241_0` — 7 rajzolásiművelet-eltérés az 1->2 élen (`ptCount 8 vs 20`). Az elrendezés az
  első taszítóerő-tagtól sodródik el, ahol a macOS libm `pow(dist, 2)` értéke 1 ULP-vel a
  helyes kerekítés alatt van (a legdurvább szint, 22. iteráció; lásd a hoszt-libm `pow`
  bejegyzést az elrendezéshűségi hiányosságok alatt), és az adaptív hűtés ezt késélen
  álló pozíciókká erősíti, amelyeken az 1->2 élet másként vezetik. A natív `pow` értékek
  injektálása minden nyomvonal-sort és a végső xdot-ot azonossá teszi. Az injektált
  pozíciókkal látott útvonalvezetési maradék részben injektálási műtermék volt, részben a
  V8 `Math.sin(9π/8)` értéke (arm64-en 1 ULP-pel eltér) az akadály 8 szögében, amelyet a portolt változat most a
  hoszt libm-ből vesz (a javítás, amely a circo `241_0`-t is conformanttá tette). Ami
  marad, az A1-sodródás.

> **Az sfdp `42` átsorolva A9 → A1-drift (graphviz 16.1 szinkron).** Korábban itt
> CDT/libm incircle döntetlenként szerepelt. A küldetés mást talált
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): az egykori folyosó-átbillenés
> portolási oldali FMA-félreportolás volt a multispline folyosógeometriában,
> amelyet a `f66ac638` javított (`fix(neato): mirror fma contraction in multispline
> routing geometry`); injektált natív pozíciókkal a portolt változat
> most pontosan reprodukálja a natív xdot-ot. A megmaradt maradék (0.06-0.65 pt
> csúcseltolódás) iteratív sodródás, amelyet a legdurvább szinten az Apple-libm
> `pow(dist, 2)` és a portolt ARM `pow` közötti egyetlen 1 ULP-s eltérés indít el,
> és a finomabb szintek felerősítenek — A1 (lásd
> [A1](#a1-floating-point-determinism-force-directed-engines)).

> **A `2095` átsorolva A9 → A1-drift (2026-07-22).** Korábban itt
> „a hypot testvér” néven szerepelt (egy üres nevű csúcs `""->"4"` éleinek 0.7 pt alatti sodródása).
> Ez a maradék **eszközműtermék** volt: a tulajdonító injektor `GVTS_POS` reguláris kifejezése
> legalább 1 névkaraktert követelt, így az `""` nevű csúcs soha nem injektálódott, és maga után húzta két élét.
> Az injektort az üres nevek illesztésére javítva (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`) az sfdp `2095`
> **0 maradékra** injektálódik — tiszta erősodródás, amelyet a számított A1-drift
> osztály fed le, nem útvonalvezetési lebegőpontos döntetlen. Az azonosítónkénti elfogadása eltávolításra került az
> `accepted-divergences-engines.json` fájlból. (Ugyanez a megállapítás az fdp `2095`-re, lent.)

**Friss kontrollált kísérlet (2026-07-21).** Egy natív-vs-V8 `hypot` próba
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): a rendszer C
`hypot` függvényét lefordítva és a Node `Math.hypot` függvényével összevetve reprezentatív
lapos él-eltérési bemeneteken 1 ULP-s eltérést látunk 6-ból 2-nél (Δ 7.1e-15 és
5.7e-14) — a felosztási küszöb élen táncoló pontja, amely átbillenti a felosztásszámot.
Redukálhatatlan: nincs olyan hordozható hypot, amely reprodukálná az Apple libm-et (az `arm-pow.ts`
precedens ugyanarra a határra). Az `sfdp.241_0`, amelyet egykor ebben az osztályban fogadtunk el,
a T28 óta A1-drift volt, és visszavonták (lásd fent). Az `sfdp.42` **nem** ennek az
osztálynak a része: a nyilvántartásbeli bejegyzése A1 (`comparisons/sfdp-42.md`),
és a fenti próba nem magyarázta meg.

Az **fdp** xdot motorsáv (`parity-fdp.json`, natív `dot -Kfdp -Txdot`,
±0.5) korábban ugyanezt a gráfot, a `241_0`-t mutatta ebbe az osztályba tartozóként:
az orákulum pontos útvonalvezetés előtti pozícióinak injektálásával 11 numerikus
`unfilled_bezier` eltérés maradt egyetlen élen (`0->1#0`, maxΔ 3.39 pt), és ezeket
a körön fekvő incircle döntetlennek tulajdonították. Ez a tulajdonítás téves volt.
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (2026-10-22) portolási
hibát talált: a GTS `swap_if_in_circle` a két új lapját `gts_face_new(en, e5, e2)`
és `gts_face_new(en, e3, e4)` formában építi fel (`cdt.c:509-511`), a
`gts_triangle_vertices` pedig az élsorrendjükből olvassa ki a lapot, így a natív
őket (v3, v4, v2) és (v4, v3, v1) alakban sorolja fel; a portolt változat mindkettőt
eggyel elforgatva tárolta, és a multispline útválasztó `triCenter` függvénye ebben a
sorrendben összegezte a csúcsokat. A sorrend javításával az fdp `241_0` minden
sávon egyezik a natívval (xdot sikeres, json conformant, plain és stderr azonos), és
az `accepted-divergences-engines.json` és `accepted-divergences-json.json` fájlbeli
bejegyzései kivonásra kerültek. Az fdp `2095`-je ezzel szemben **A1-drift, nem A9**: az
egyetlen üres nevű csúcs injektálása (miután a tulajdonító injektort kijavítottuk az
`""` nevű csúcsok illesztésére) a maradékát nullára omlasztja — a korábbi „A9 farok” az
injektálatlan üres csúcs volt, amely maga után húzta a rákapcsolódó éleket. Az sfdp `2095` elfogadása
ugyanez a vakfolt volt — egy friss sfdp-tulajdonítási újragenerálás (2026-07-22) a javított
injektorral megerősítette, hogy az is 0-ra injektálódik, és az elfogadását eltávolítottuk (lásd a
fenti `2095 reclassified` megjegyzést).

**sfdp `2168_3` — az Apple libm `sin` 1 ULP eltérése a `poly_init`-ben (lezárva 2026-12-24).**
A graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) óta
mindkét oldal elvezeti az élt, és semmit sem ír ki, az xdot pedig bájtra egyenlő; a `sin`
eltérés továbbra is megvan, és egyetlen kimenetet sem változtat meg. A bekezdés többi része
történeti leírás. **Érintett:** sfdp `2168_3` (csak stderr: a port egy extra `Pshortestpath`
figyelmeztetést ír ki; az xdot motorsáv bejárása sikeres, mert mindkét oldal egyenes vonalra
esik vissza). **Mi tér el:** a `shapes.c:2329` a `temp = GAP / sin(gamma)` kifejezést számolja
(port `src/common/poly-sizing.ts:379`); gamma = 1.0092081171617377 esetén a macOS libm
0.8464104077694533-at ad, a V8 a helyesen kerekített 0.8464104077694532-t (1 ULP). Az eltérés a
multispline útválasztóba (`neatosplines.c:428,444` → `multispline.c:598`) az útválasztó 10/18.
pontjaként jut el, y 28.391789367446776 vs …78; a körön fekvő trapézt (9, 10, 15, 16. pont)
ekkor más Delaunay-átlóval háromszögeli, így az 1. él folyosópoligonja eltér, és a
`Pshortestpath` a port poligonján meghiúsul. **Miért elfogadott:** egy kontrollált kísérlet,
amely csak ezt a `sin`-értéket injektálja, a stderrt, a háromszögeket, a poligonokat és az
xdot-ot a natívval azonossá teszi (az `atan2` önmagában nem); az sfdp pozíciók bitazonosak, az
incircle predikátum, a pathplan, a `makeObstacle` hypot és a körvonalgyűrű aritmetikai
sorrendje kizárva. Az egyezéshez az Apple `sin` bitpontos modellje kellene, amelynek forrása
nem nyilvános; hordozható kód nem tudja reprodukálni (ugyanaz a határ, mint az `arm-pow.ts`
precedensnél). **Bizonyíték:**
[`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md),
2026-10-20 T13 sor.

---

### A10. V8 `Map` méretkorlát a poliominó-pakolásban (`2784`, öt pakoláson alapuló motor) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Állapot a graphviz 16.1.3-nál: élő, de 2026-12-25 óta kikerült a végigfuttatásokból, és
nincsenek bejegyzései** (a szakasz utolsó bekezdése). A 16.1.3 telíti az oldalméretet
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), és a port is, így a `2783` és a `2784` conformant a
`dot` felmérésben. Maga a korlát változatlan. A port `Map maximum size exceeded` hibát dob
mindkét azonosítón, mind az öt motoron, xdot, `json` és imagemap esetén (30 futásból 30,
2026-12-14). A foltozott 16.1.3 orákulum lefut: a `2783`-on `circo` motorral a 2147483647
lépést és 2 011 656 764 cellát ír ki, ugyanazokat a számokat, amelyeket a port elér, 68.4 GB
rezidens memóriánál (2026-12-15).

A szakasz többi része a graphviz 16.1.2-t írja le.

**Érintett:** a `2784` és a `2783` a `circo`, `twopi`, `neato`, `fdp` és `sfdp` motoron. A
portolt változat hibát dob mind az öt motor xdot, `json` és imagemap végigfuttatásán. A `plain`
végigfuttatásokon maga a natív orákulum sem fut le a végigfuttatás 300 s-os időkeretén belül,
így ezek a sorok orákulumhibák (kivétel a `2783` az `sfdp` `plain-ext` végigfuttatásán: a natív
lefut, a portolt változat hibát dob). A natív 180–410 s-ig tart ezeken a bemeneteken, így egy
`json` vagy imagemap sor is orákulumhibának látszhat, ha a gép terhelt. A `dot`, `osage` és
`patchwork` motoron mindkettő átmegy.

A `2783` ugyanolyan szerkezetű, mint a `2784`, és a graphviz 16.1.2-nél került a
végigfuttatásokba. A 16.1.2-nél a 15 portolási hibasorának nem volt nyilvántartási bejegyzése,
ezért a vezérlőpultok elfogadatlan portolási hibákként mutatták őket; ugyanígy a `2784` `json`
sorait a `twopi`, `neato`, `fdp` és `sfdp` motoron. Az `1ac8efd5`-től a fenti 16.1.3-as
bejegyzésekig a 30 sor egyikének sem volt ilyen.

**Mi történik.** A `lib/pack/pack.c` egy `PointSet`-ben jegyzi fel az összetevő
által elfoglalt cellákat. A `2784` esetén (egyetlen 3e16 pt magas csúcs,
`splines="ortho"`) a hű egész `step`/elhelyezési aritmetika 2 011 656 764 cellát
igényel; a natív 16.1.0 futása, 67.3 GB rezidens memóriával (101 GB csúcs),
482 s alatt fejeződik be. A portolt változat `PointSet`-je egy JavaScript `Map`, amelyet a V8 2^24
bejegyzésben korlátoz, ezért `Map maximum size exceeded` hibát dob.

**Miért elfogadott.** A kód alatti futásidejű korlát, nem logikai hiány; az ok a `97fcccd8` hű
aritmetikája (előtte a portolt változat kis, hibás elrendezést számolt, és sosem érte el a
korlátot). Az elfogadott kimenet egy eldobott hiba, nem `diverged` ítélet, ezért 2026-12-26-ig
az `accepted-divergences-engines.json`, `accepted-divergences-json.json` és
`accepted-divergences-map.json` bejegyzései `verdict: "port-error"` értéket deklaráltak
`errIncludes: "Map maximum size exceeded"` feltétellel. Bizonyíték:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**2026-12-25 óta kizárva a végigfuttatásokból.** Ezen az öt motoron mindkét azonosító szerepel
a `test/corpus/engine-exclusions.json` fájlban: a natívnak percekre és körülbelül 65 GB
memóriára van szüksége minden alkalommal ennek a korlátnak az igazolásához. A nyilvántartási
bejegyzéseik megszűntek. Egy másféle hiba ezeken az azonosítókon már nem jelenne meg a
végigfuttatásokban.

### A11. A GTS Delaunay-lapjainak sorrendje elfajult bemeneten — LEZÁRVA {#a11-gts-delaunay-face-order-on-degenerate-input}

[U13](#u13) zárta le: az orákulum GTS nélkül háromszögel, és a lapjait egyetlen rögzített
sorrendben adja, amelyet a port követ
([#433](https://github.com/knowvah/dot-engine/issues/433)). A GTS egy mutatóval kulcsolt tábla
sorrendjében számozta a lapokat, így maga a natív sorrendje is változott a futások között:
egyetlen elfajult bemeneten 60 futás 22 kimenetet adott. A `test/triangulation/oracle.test.ts`
a lapokat a C lapjaival hasonlítja össze, sorrendben.

### A12. Nincs `<stdin>: ` előtag a lexer hibáin {#a12-no-stdin-prefix-on-lexer-errors}

**Érintett:** A lexer (`aagerror`) által stderr-re jelentett DOT-szintaktikai hibák.

**Mi tér el.** A szabványos bemenetet olvasó natív `dot` CLI `<stdin>: syntax error in line N …` üzenetet ír; a port ugyanazt az üzenetet a `<stdin>: ` előtag nélkül írja.

**Miért elfogadott.** Az `aagerror` (`lib/cgraph/scan.l:157`) csak akkor fűzi hozzá az `InputFile: ` előtagot, ha az `InputFile` be van állítva. A CLI szabványos bemenet olvasásakor `<stdin>`-re állítja; a port által tükrözött `agmemread` könyvtári belépési pont nem állítja be, és nem ír előtagot. A portnak nincs CLI-je, így nincs `InputFile`, amelyet jelenthetne. A stderr-szonda az összehasonlításkor normalizálja az előtagot.

### A13. Felszabadított kitöltőszín a `_background` visszajátszásában (svg) — LEZÁRVA {#a13-freed-fill-in-the-background-replay}

A graphviz 16.1.3 a színátmenetes `bgcolor` színpontjait azután szabadítja fel, hogy az
`emit_xdot` visszajátszotta a gráf rajzolási műveleteit, nem előtte (upstream issue
[2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). A saját kitöltőszín nélküli
művelet most a natív kimenetben is a színátmenet első színpontját írja ki, ahogy a port mindig
is tette. A `src/gvc/emit-xdot.test.ts` és a `draw-replay-a13` pontosan összehasonlítja a
kettőt.

### A14. Egy segédél minden testvérklaszter-párra (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Érintett:** `2475_1` a `dot` motoron, egy 5 711 testvérklaszterből álló gráf. A V8 alapértelmezett heapje mellett (4 192 MB a referenciagépen) a portolt változat renderelése `JavaScript heap out of memory` hibával ér véget, ezért a dot felmérés ennek az egy azonosítónak nagyobb heapet ad (`PORT_HEAP_MB` a `test/corpus/survey.ts` fájlban).

**Mi történik.** A `separate_subclust` (`lib/dotgen/position.c:454`) az x-koordináta kényszergráfjához egy segédélt ad minden olyan testvérklaszter-párra, amelynek `rank`-tartományai átfedik egymást, és mindegyik lefoglalva marad a `remove_aux_edges` hívásig. A `2475_1` esetén minden pár átfedi egymást: 16 304 905 él. A natív 16.1.0 mindegyikre körülbelül 423 B-ot költ, csúcsa 8.41 GB rezidens memória. A portolt változat ugyanazokat az éleket építi fel ugyanabban a sorrendben (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Miért elfogadott.** A növekedés magáé a C algoritmusé, a testvérklaszterek számában négyzetes, és már a natív csúcsa egymagában kétszerese a V8 alapértelmezett heapjének. A portolt változat saját része megszűnt: egy segédél korábban 995 B-ba került, mert mindegyik két `Port` objektumot és egy üres attribútum-`Map`-et is hordozott; most 458 B-ba kerül. A táblázatban `cN` a `2475_1` első N klasztere, és minden cella a rezidens memória csúcsát és a futási időt adja meg.

| Bemenet | Klaszterpárok | Natív 16.1.0 | Portolt változat a javítás előtt | Portolt változat |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319 600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8.41 GB, 1 412 s | `JavaScript heap out of memory` | 10.15 GB, 4 197 s, `conformant` |

Bizonyíték: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Az svg `fill=` és `stroke=` attribútumában escape-elt színláncok {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Érintett:** svg-kimenet olyan színlistára, amelynek első eleme ismert színnév, a későbbi elemei pedig `"`, `&`, `<` vagy `>` karaktert tartalmaznak, egy pontcsomópont kitöltésén vagy egy nyílhegy kitöltésén, például `fillcolor="red:\" onclick=\"x"`.

**Mi tér el.** Az svg esetében az ismert színnév megtartja a teljes listaláncot, a natív pedig nyersen írja az attribútumba (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), így a `"` lezárja az attribútumot, és `onclick="x"` önálló attribútummá válik: `<ellipse fill="red:" onclick="x" …>`. A port XML-escape-eli a láncot: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. A szöveg kitöltése (`svg_textspan`) ugyanígy escape-elt. Az a színlánc, amely nem tartalmazza ezt a négy karaktert, bájtról bájtra úgy íródik ki, ahogy a natív kiírja.

**Miért elfogadott.** Ez biztonsági javítás, karbantartói döntéssel hozták (#319, 2026-12-11) az ADR-0003 szabálya helyett, amely szerint csak egy átvitt upstream-javítás változtathatja meg a port viselkedését: a natív kimenet lehetővé teszi, hogy a nem megbízható DOT attribútumokat, például eseménykezelőket adjon az SVG-hez. Upstream issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. A `src/render/svg-color-sink.test.ts` rögzíti az escape-elt kimenetet a `plans/issue-319-render-audit/harness/probes/review/color-sink.gv` próbához.

### A16. Az xdot-sztring végén levő csonka karakter elmarad {#a16-partial-character-in-an-xdot-string}

**Érintett:** kézzel vagy más eszközzel írt xdot-szöveg, amikor egy sztring bájtszáma egy
többbájtos karakter belsejében ér véget. Ilyen szöveg három helyről jöhet: a `_background`-ból,
egy tárolt rajzattribútumból, amelyet a `-Tjson` visszaolvas (például `_tldraw_`), és egyből,
amelyet a `getDrawOps` azért olvas, mert a renderelő nem cserélte le (például `_draw_` egy
láthatatlan csúcson). A Graphviz sosem ír ilyen számot. Nem ismert olyan korpuszbemenet, amely
tartalmazna ilyet.

**Mi tér el.** A sztring az utolsó teljes karakterénél ér véget. A natív
(`lib/xdot/xdot.c:parseString`) a következő karakter első bájtjait is megtartja, amelyek nem
érvényes UTF-8: a `T 1 2 0 5 1 -ÿ` szövege a portban `""`, natívan pedig a `C3` egyetlen bájt.
A sztringet megnevező üzenet vele együtt változik: az `S 5 -bold中` esetén a natív arra
figyelmeztet, hogy a `bold` + `E4` stílus nem támogatott, a port pedig a támogatott `bold`
stílust olvassa, és semmit sem ír ki. A műveletek száma és az elemzési hibajelző ugyanaz:
mindkettő a számnál megáll, és figyelmeztetés nélkül eldobja az utána levő műveleteket.

**Miért elfogadott.** Karbantartói döntés a
[#330](https://github.com/knowvah/dot-engine/issues/330)-ban: a műveletsorozat a C-t követi, a
csonka karakter pedig elmarad. A `src/xdot/parse-string-bytes.test.ts` rögzíti a libxdot
kimenetéhez képest.

### A17. Topologikus halszem: véges pozíciók ott, ahol a C nullával oszt {#a17-topological-fisheye}

**Érintett:** csak a `@knowvah/dot-engine/topfish`, egyetlen csúcsból álló gráfra, olyanra,
amelynek minden csúcsa egy helyen vagy egy egyenesen fekszik, vagy olyanra, amelyben annyi
csúcs van egy helyen, hogy egy egész szomszédságnak (legfeljebb 41 elem) nincs kiterjedése.

**Mi tér el.** A Smyrna `rescale_layout_polar` függvénye (`lib/topfish/rescale_layout.c`) az
elrendezés magasságával és az egyes elemek körüli átlagos élhosszal oszt, és NaN-t vagy
végtelent ad, ha valamelyik 0. A port mindig véges pozíciókat ad a területen belül. A fókuszt
is saját elemként mutatja, ha `fineNodes`-nál több csúcs fekszik rajta, ahol a C összevonhatja.
Négy dolognak nincs hatása arra, mely képek helyesek, de a port képeit eltérővé teszi a Smyrna
egy adott futásáétól: a szomszédok sorrendje (a C-é a memóriacímeket követi), a körön fekvő
pontok két átlója közötti választás, a véletlenszámok (itt rögzítettek), és a terület, amelyet
nem csonkol egész számokra.

**Miért elfogadott.** Egy megjelenítő nem tud NaN helyre csúcsot rajzolni. Az
[ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md)
minden eltérést az okával együtt felsorol. A `test/topfish/oracle.test.ts` minden lépést
összehasonlít a C-ével, és rögzíti, mely gráfokra nem ad a C véges pozíciót; a
`src/topfish/topfish.test.ts` a port pozícióit ellenőrzi ugyanezeken a gráfokon.

### A18. Átfedéseltávolítás: egy körön fekvő pontok Delaunay-élei — LEZÁRVA {#a18-delaunay-edges}

[U13](#u13) zárta le: az orákulum most ugyanazokat a szabályokat követi, mint a port
([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)),
és mind a 14 elfogadott xdot-sor átmegy, akárcsak a `json`-, imagemap- és `plain`-soraik.
Egyetlen bejegyzés sem maradt. 2026-12-23-tól
([#430](https://github.com/knowvah/dot-engine/issues/430)) addig a port az átlót a körön fekvő
négy pont közül a legkisebb sorszámútól húzta, ahol a natív azt vette, amelyet a GTS éppen
elért, és a port megtartotta a konvex burok azon éleit, amelyeket a GTS kihagyott. Az
[összehasonlító
oldal](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) őrzi a
feljegyzést.

---

## Magunkkal vitt upstream-javítások (U-sorozat) {#u-series}

A megfelelőségi orákulum a graphviz 16.1.3 és a `test/corpus/oracle-patches/` foltjai
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Az U1 javítása a 16.1.3 címke után került be upstreambe `e0c59b69a` néven (graphviz 17.0.0). A
magunkkal vitt folt most ez a beolvasztott commit, a 16.1.3 címkére cherry-pickelve. Egy sor
csak akkor kerül be az U-sorozatba, ha az upstream merge requestje be van adva (ADR-0003, D2);
a foltot onnantól visszük magunkkal, és a port követi a C javítását. Az a javítás, amely csak
fork-ágként vagy fork-issue-ként létezik, ott marad, ahol van (például az A15 vagy a 10. rész
alatt). Az U-sorozat bejegyzése nem elfogadott eltérés: a port és a foltozott orákulum egyezik,
a foltot pedig elhagyjuk, amikor a javítás eléri az általunk rögzített kiadást.

Az U2–U4 2026-12-12-én került be, a port előtt
([#374](https://github.com/knowvah/dot-engine/issues/374)). A port az U2-t a
[#376](https://github.com/knowvah/dot-engine/issues/376), az U3-at a
[#377](https://github.com/knowvah/dot-engine/issues/377), az U4-et pedig a
[#378](https://github.com/knowvah/dot-engine/issues/378) óta követi.

| U# | Javítás | Upstream (MR/issue) | Folt | Állapot | Akkor hagyható el, ha |
|---|---|---|---|---|---|
| U1 {#u1} | A `-Tplain` és `-Tplain-ext` `canon` függvénye többé nem olvas felszabadított memóriát, amikor idézőjelet nem igénylő címkét ír ki ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | upstreambe beolvasztva (17.0.0), a 16.1.3-ra átvéve | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza az `e0c59b69a` commitot |
| U2 {#u2} | Az a csúcs, amely klaszterben és rangkészletben is benne van, kikerül a klaszterből, akármelyik is áll előbb a bemenetben, így a klaszterek és a rangkészletek többé nem kapcsolódnak össze: a `rank.c:collapse_sets` a rangkészleteket a klaszterek előtt futtatja. Megváltoztatja: 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 és 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | upstreambe beolvasztva, a 16.1.3-ra átvéve; a port a [#376](https://github.com/knowvah/dot-engine/issues/376) óta követi | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza a beolvasztott javítást |
| U3 {#u3} | Az a halmaz, amely az első és az utolsó rangra is kényszerítve van, figyelmeztetéssel az elsőn marad, ahelyett hogy kört alkotna (`trouble in init_rank`): `rank.c:minmax_edges`. Egy halmaz `min` vagy `source` esetén az első, `max` vagy `sink` esetén az utolsó rangon van. Megváltoztatja: 1328 és 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | upstreambe beolvasztva, a 16.1.3-ra átvéve; a port a [#377](https://github.com/knowvah/dot-engine/issues/377) óta követi | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza a beolvasztott javítást |
| U4 {#u4} | `concentrate=true`: az összevont élek feje a saját csúcsuknál van levágva, a klaszterekbe és klaszterekből vezető ismételt élek egyszer rajzolódnak ki, és egy csúcs különböző portjaira mutató élek többé nem maradnak el. Megváltoztatja: 2764, 2764_1, 2765, 2765_1 és graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | upstreambe beolvasztva, a 16.1.3-ra átvéve; a port a [#378](https://github.com/knowvah/dot-engine/issues/378) óta követi | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza a beolvasztott javítást |
| U5 {#u5} | A neato többé nem szabadít fel kétszer egy sokszöget, és nem szivárogtat, ha egyetlen él vezetése meghiúsul: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` a bővítményrevízió léptetése nélkül, `842a7cf1f`, `54fcdfaab`) | upstreambe beolvasztva, a 16.1.3-ra átvéve; csak memória, nincs mit portolni | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza a beolvasztott javítást |
| U6 {#u6} | A csúcsok számánál több dimenziójú `mode=hier` többé nem ír az irányvektorok mögé: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | upstreambe beolvasztva, a 16.1.3-ra átvéve; a port követi | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza a beolvasztott javítást |
| U7 {#u7} | A `mode=KK` `model=circuit` vagy `model=mds` mellett a mátrixait csúcsazonosító, nem sorszám szerint indexeli. A `model=circuit` most circuit elrendezést ad összefüggő gráfon; korábban mindig figyelmeztetett, és legrövidebb utakat használt: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | upstreambe beolvasztva, a 16.1.3-ra átvéve; a port követi | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza a beolvasztott javítást |
| U8 {#u8} | Az fdp törli a származtatott csúcsok mutatóit, amikor felszabadítja a származtatott gráfot, és felszabadítja azt, ha egy klaszter elrendezése meghiúsul: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | upstreambe beolvasztva, a 16.1.3-ra átvéve; a port is törli őket, a kimenet változása nélkül | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza a beolvasztott javítást |
| U9 {#u9} | A `gvpack` a klaszterklónjait nem keveri a bemeneti rekordok közé, és csak hibákra áll le, figyelmeztetésekre nem | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | upstreambe beolvasztva, a 16.1.3-ra átvéve; a `gvpack` nincs portolva | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza a beolvasztott javítást |
| U10 {#u10} | A `TB_balance` 64 biten összegzi az élsúlyokat: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | upstreambe beolvasztva, a 16.1.3-ra átvéve; nincs mit portolni: a port double-ként adja össze a súlyokat, amelyek nem csordulnak körbe | a rögzített verziót olyan kiadásra léptetjük, amely tartalmazza a beolvasztott javítást |
| U11 {#u11} | A prism átfedéseltávolítás csak akkor tekint két csúcsot átfedőnek, ha valóban azok. A Graphviz 12.0.0 óta bármely két hasonló magasságban levő csúcs annak számított, bármilyen messze is volt egymástól, így a prism távol tartotta őket, és nem tudta összehúzni azt az elrendezést, amelyben volt hely. A NaN pozíció többé nem omlasztja össze a pásztázást: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | beadva | olyan kiadást rögzítünk, amely tartalmazza |
| U12 {#u12} | Az az élvégpont, amelyet egy kerekítési hiba éppen a vezetési sokszögön kívülre tesz (1e-6-nál kevesebbel), többé nem hiúsítja meg a `Pshortestpath` lépést: a legközelebbi háromszög fogadja be. Korábban a dot elveszítette az élt, a többi motor pedig azt és a vele párhuzamos éleket egyetlen tartalék útvonalon rajzolta ki: `shortest.c:Pshortestpath`, `findtri`; a `triang.c:ccw` `area2` lesz. Megváltoztatja a graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record és tree-graphs-directed-structs gráfot dot motoron, valamint a 2168_1–2168_4, 241_0, 241_1, 42 és tree-graphs-undirected-ngk10_4 egy részét circo, twopi, neato, fdp és sfdp motoron | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | beadva; a port a [#450](https://github.com/knowvah/dot-engine/issues/450) óta követi | olyan kiadást rögzítünk, amely tartalmazza |
| U13 {#u13} | A Delaunay-háromszögelés többé nem használ GTS-t. Pontos, egy körön fekvő pontok közül a legkisebb sorszámútól húzza az átlót, és minden futáskor ugyanazt az eredményt adja. A prism átfedéseltávolítást, az sfdp `smoothing` beállítását és az akadályok körüli élvezetést szolgálja ki, ahol más háromszögek más útvonalat adhatnak: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; új `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Lezárja az A11-et és az A18-at | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` – `0036` | beadva (az utolsó három vázlatként); a port a [#433](https://github.com/knowvah/dot-engine/issues/433) óta követi | olyan kiadást rögzítünk, amely tartalmazza |

**Az U1 története.** A 0001-es foltig a felszabadított címke elfogadott orákulumhiba volt (A4
osztály, „canon() use-after-free”). A `canon` (`lib/common/output.c`) felszabadította az
`agstrdup`-olt referenciát, mielőtt visszaadta a sztringet, így a natív üres vagy szemét címkét
írt ki az olyan szövegre, mint a `\N`, amelyet más szöveg követ. A port a helyes szöveget írta
ki. A foltozott orákulum is ezt a szöveget írja ki. A rá épülő 64 elfogadott `plain`
bejegyzésből 57 megszűnt: minden azonosító minden motoron, a `graphs-b56` kivételével. A 7
`graphs-b56` bejegyzés új indoklással megmaradt: a natív a címke nyers Latin-1 bájtját írja ki
`charset=latin1` mellett, a port pedig UTF-8-at írt ki. A #207 ezt a 7-et is megszüntette:
bájtos bemenettel a port ugyanazt a nyers bájtot írja ki
([A5](#a5-invalid-input-bytes-encoding-representation)). Az upstream a forrásánál javította ki
a hibát: a beolvasztott `e0c59b69a` révén az `agstrcanon` (`lib/cgraph/write.c`) mindig a hívó
pufferét adja vissza, és a 16.1.3-nál ez a commit váltotta fel az eredeti `output.c` foltot.

## Függő 16.1.1-portolások {#pending-16-1-1-ports}

Az orákulum a graphviz 16.1.0-ról a 16.1.1-re váltott ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Az alábbi upstream-változások mindegyike elmozdít néhány id-t a portolt változattól, amely ott még a 16.1.0-t követi, amíg a változást át nem portolják. A számok az újraalapozás osztályozásából származnak (`plans/graphviz-16-1-1-rebaseline/classification/`), amely a két orákulum közötti minden ítéletváltozást egy okra vezetett vissza. Ezek nem elfogadott eltérések: mindegyik nyitott munka a saját issue-jában.

| issue | upstream-változás | a 16.1.1-nél elmozdult id-k | motorok |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | a `flat_reorder` átugorja azt a rangot, amelynek bejövő lapos élei korlátozottak | 34 felmérési id conformant → diverged (23) vagy structural-match (11), köztük `2368` és `2592`; `2854_1` és `2855` natívban már nem akad le, és most conformant. Golden fájlok: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` és 10 `pt-issue-*` fixture (`test/golden/known-failing.json`) | `dot`; a 34 id minden motorbejárásból is kikerül, amely a felmérés conformant id-it veszi |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho szegmenspermutáció a libc `rand()` függvényéből | 6: circo `1658` (most orákulumhiba), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | a `write_body` a törzs csomópontjai után írja az éleket, létrehozási sorrendben | 2: `1514`, `1581` | `-Tdot`, `-Txdot` kimenet |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | az elrendezés meghiúsul, ha egy segédél túl hosszú | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | a `flat_edges` megszámolja az abomination rang címkézett, nem szomszédos `other` éleit | 1: `2723` (a natív a 16.1.0-nál összeomlott; most 1-gyel lép ki és SVG-t ad, amit a port még nem állít elő) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | utasítsa el az olyan utat, amelynek minden doboza elfajult | 1: `2778` (ugyanaz a minta, mint a `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | a nem dokumentált `compact` attribútum megszűnik | nincs korpusz-id; golden fájlok `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | a 16.1.1 többi viselkedésváltozása | egy sincs a korpuszban vagy a golden fájlokban | — |

Az egyes változásokat elérő bemeneteket a [#148](https://github.com/knowvah/dot-engine/issues/148) követi.

**Állapot a graphviz 16.1.2-nél:** ennek a táblázatnak minden issue-ja le van zárva, és a
változása át van portolva. A táblázat történeti anyagként marad meg. A #158 34 id-je, a
#160 4 id-je, a `2783` (#164) és 14, a 16.1.1 által hozzáadott bemenet ismét conformant a `dot` motoron, és
újra szerepel minden végigfuttatásban.

## 16.1.2-portolások {#pending-16-1-2-ports}

Az orákulum a graphviz 16.1.1-ről a 16.1.2-re váltott
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Az újraalapozás osztályozása (`plans/graphviz-16-1-2-rebaseline/classification/`) minden
megváltozott eredményt egy okra vezetett vissza. Csak két upstream-változás mozdít el
korpuszeredményt: a renderelési kihagyás, amelyet a következő szakasz ír le, és a
`mapc`-változás. Egyik sem elfogadott eltérés. A `mapc`-változás portolva van
([#303](https://github.com/knowvah/dot-engine/issues/303)): a `mapc` most egy élvégpont nevét a
klasztertérképben keresi meg, és akkor tartja meg a klasztert, ha az `is_a_cluster` teljesül,
így az a végpont, amely `cluster=true` vagy más kis-/nagybetűs írású klasztert nevez meg,
klaszteréllé válik, mint a natívban. Az egyetlen érintett korpuszazonosítónak, az fdp
`2717`-nek (a natív a 16.1.1-nél összeomlott, a 16.1.2-nél renderel) volt egy extra
`domestic_cats` csúcsa; most egyezik a natív többségi elrendezésével svg, xdot, `-Tdot`,
`plain` és `json` esetén, az imagemap pedig már conformant volt. A natív `2717`-e
nemdeterminisztikus: formátumonként 20 futás alatt két elrendezés egyikét adja, a többségit
közülük 13 (`plain`) – 18 (`json`) alkalommal
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). A renderelési kihagyás nincs portolva
([#299](https://github.com/knowvah/dot-engine/issues/299)): a port megtartja a libgvc
viselkedését, és elrendezési hiba után is renderel. Az érintett 26 `dot` felmérési azonosító és
5 motorazonosító orákulumhiba, a 3 goldenje pedig megtartja a 16.1.1-es referenciáját; lásd
[16.1.2 renderelési kihagyás](#render-skip-16-1-2).

A graphviz 16.1.2 hét bemenetet ad hozzá. A
[#298](https://github.com/knowvah/dot-engine/issues/298) közülük hatot beengedett a korpuszba:
`2745`, `2762`, `2762_1`, `2764`, `2764_1` és `2870_3`. A `2762`, `2762_1`, `2764` és `2764_1`
conformant svg, xdot, `-Tdot`, `plain`, `json` és imagemap esetén; a `2745` renderelési
kihagyás volt, amíg a foltozott orákulum át nem vette a graphviz!5211-et ([U3](#u3)). A `2764`
és a `2764_1` az upstream bemenetei a `conc_slope` tartalékára arra az esetre, amikor egy
csúcsnak nincs be- vagy kimenő éle, amit a
[#301](https://github.com/knowvah/dot-engine/issues/301) portolt: ezen a két bemeneten a port
akkor az egyik él végmeredekségét úgy korlátozta, ahogy a 16.1.2, és a rajz ugyanaz volt, mert
az útvonalnak az a darabja, amelyet ez a meredekség alakít, a fejcsúcson belül van. A korpusz
21 `concentrate=true` bemenetén (a `dot` motoron 126 azonosító–formátum sor) akkor egyetlen
kimenet sem mozdult el, ezt a kettőt is beleértve. A graphviz!5212 ([U4](#u4)) óta a tartalékot
elérő ismételt él nincs elvezetve, így már egyik bemenet sem éri el. A `2870_3` hibát dobott a
portban, amíg a [#300](https://github.com/knowvah/dot-engine/issues/300) át nem portolta azt a
változtatást, amely natívan kijavította (a `flat_edges` kihagyja a hurokéleket az `other`
bejárásban, így egy címkézett, 0. rangú hurokél többé nem ad hozzá üres rangot); most
conformant ugyanezen a hat formátumon. A hetedik, a `2760`, `oracle-crash` címkével karanténba
került: a natív 16.1.2 szegmentálási hibával leáll rajta, az upstream pedig várt hibaként
jelöli meg a tesztjét. A foltozott 16.1.3 orákulum rendereli ([U2](#u2)), és a port a
[#376](https://github.com/knowvah/dot-engine/issues/376) óta egyezik vele ugyanezen a hat
formátumon, ezért a [#357](https://github.com/knowvah/dot-engine/issues/357) beengedte. Az
eredeti 16.1.3 továbbra is szegmentálási hibával leáll rajta.

A [#298](https://github.com/knowvah/dot-engine/issues/298) hat olyan bemenetet is beengedett,
amelyek `oracle-crash` címkével karanténban voltak, de nem omlasztják össze az orákulumot:
`2746`, `2761`, `2761_1`, valamint három, a `tests/` könyvtáron kívüli fájlt:
`tree-doc-infosrc-record`, `tree-doc-dotguide-structs` és `tree-graphs-directed-structs`. A
natív 16.1.2 mindegyiken elrendezési hibával 1-es kóddal lép ki, így mind a hat renderelési
kihagyás volt; a `2761` és a `2761_1` azóta renderelődik, hogy az orákulum magával viszi az
[U2](#u2)-t, a három `tree-*` azonosító pedig azóta, hogy az [U12](#u12)-t.

**Állapot a graphviz 16.1.3-nál:** a [#298](https://github.com/knowvah/dot-engine/issues/298),
a
[#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
és a [#314](https://github.com/knowvah/dot-engine/issues/314) lezárva és portolva, a
[#299](https://github.com/knowvah/dot-engine/issues/299) pedig portolatlanként lezárva (a
renderelési kihagyás, következő szakasz).

## 16.1.3-portolások {#pending-16-1-3-ports}

Az orákulum a graphviz 16.1.2-ről a 16.1.3-ra váltott ([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)). Az újraalapozás osztályozása (`plans/graphviz-16-1-3-rebaseline/classification/`) minden megváltozott eredményt egy okra vezetett vissza: egy 16.1.3-as változásra, egy portolási commitra a main-en, elavult nyilvántartásra vagy natív szórásra. Két upstream-változás mozdít el korpuszeredményt. Egyik sem elfogadott eltérés: mindegyik nyitott munka a saját issue-jában, a [#363](https://github.com/knowvah/dot-engine/issues/363)-ból követve, hacsak a sora nem mondja, hogy portolva van.

| issue | upstream-változás | a 16.1.3-nál elmozdult id-k | motorok |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | a `ranksep` és az `init_job_pagination` telítődik (`f9c0849b3`, `9602a6669`) | 2: `2783` és `2784`, conformant → structural-match a `dot` felmérésben. Mindkettő kikerült minden végigfuttatásból (56 sor). Portolva: mindkettő újra egyezik a natívval a `dot` motoron, a táblázatok pedig a következő felméréskor változnak | `dot`; minden motor-végigfuttatás elveszti őket |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | az fdp `deriveGraph` és `genPorts` függvénye a csomópontokat `ND_id` szerint rendezi (`eb0eda57c`, upstream 2879) | 10 sor 7 id-n, mind orákulum-nem determinisztikus volt a 16.1.2-nél, és most determinisztikus. Az `1652`, `2108`, `2371` és `2475_2` átmegy; a `2475_1` megoldó-sodródás miatt tér el; `json`-nál a `share-b124` conformant, a `tree-doc-infosrc-plugins` pedig elfogadott. A portolás már létrehozási sorrendben rendez, ahogy a 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | súlytelítődés a `basic_merge`-ben (#359: portolva, a `basic_merge` és a `merge_oneway` többi részével együtt. Az a gráf, amelynek összevont súlyai túllépték az INT_MAX-ot, hibát dobott, most pedig kirajzolódik. A többi súlyösszeg a [#403](https://github.com/knowvah/dot-engine/issues/403) óta úgy csordul körbe, mint a natívé: `merge_chain`, a `group` szorzó és a newrank `merge` függvénye. A negatív súlyba átforduló összeg a 32 bites korlát hibáját dobja, ahol a natív összeomlik vagy 1-es kóddal lép ki; lásd [#397](https://github.com/knowvah/dot-engine/issues/397)); `_background` szövegműveletek; `parseString` escape-elt visszaperjelek (#361: az elemzés portolva, a [#330](https://github.com/knowvah/dot-engine/issues/330)-cal együtt; az általa a `_background`-ban táplált szövegműveletek a #360-ig nem rajzolódnak ki); a `pack` előjel nélkülként olvassa a `sortv`-t (#365: portolva. A negatív `sortv` most körbecsordul, és az összetevőjét utolsónak rendezi, ahogy a natív; a port korábban 0-nak olvasta, és elsőnek rendezte. Az olvasás a macOS libc-t követi, amely a számnak legfeljebb 512 karakterét olvassa be, a glibc viszont nem korlátozza így, ezért a Linuxon épített orákulum a hosszabb `sortv`-t másként olvassa. A dot összetevői csak a felhasználó `_cc_<n>` részgráfjából kapnak `sortv`-t, amelyet a port még nem használ újra, [#349](https://github.com/knowvah/dot-engine/issues/349)) | nincs a korpusz végigfuttatásaiban vagy a golden fájlokban | `dot`; xdot; xdot; `pack` |

### A 16.1.3 bemenetei {#inputs-16-1-3}

A graphviz 16.1.3 hét bemenetet ad hozzá: `2750`, `2753`, `2754`, `2879`, `2880`, `xdot_span`
és `xdot_slash_span`. `pending-input` címkével karanténban voltak, amíg a
[#357](https://github.com/knowvah/dot-engine/issues/357) be nem engedte őket, a `2760`-nal
együtt (előző szakasz).

- **Conformant a `dot` motoron:** közülük hat és a `2760` egyezik a natív foltozott 16.1.3-mal
  svg, xdot, `-Tdot`, `plain`, `json` és imagemap esetén.
  - A `2753` és a `2754` ugyanaz a bemenet kétszer: `flat_edges` `nslimit1=0` mellett.
  - A `2880` `splines=ortho`-t használ.
  - Az `xdot_span` és az `xdot_slash_span` egyik oldalon sem rajzol `T` műveletet. Az upstream
    második lépése az `xdot_slash_span`-hez (`neato -n1`) a
    [#399](https://github.com/knowvah/dot-engine/issues/399)-re vár.
- **`2750` a `dot` motoron:** a natív kimenet nélkül, 1-es kóddal lép ki. A kilépés a
  könyvtárból jön, nem a `dot` parancs renderelési kihagyásából (következő szakasz): a
  `lib/common/ns.c:x_cutval` kiírja az `Error: overflow when computing edge weight sum`
  üzenetet, és kilép. A port ugyanazt a sort írja ki, és `RenderError` hibát dob
  (`src/layout/dot/ns-range.ts:cutvalOverflow`). Ezért a felmérési sora `oracle-error`.
- **Többi motor:** a másik hét motoron mind a nyolc azonosító egyezik a natívval ugyanezen a
  hat formátumon, az alábbiak kivételével:

| id-k | motor | eltérés | ok | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | a háromszög más tájolásban rajzolódik ki | [A1](#a1-floating-point-determinism-force-directed-engines): a `spring_electrical_embedding` `pow(dist, 2)` hívása egy döntetlenközeli értéket másként kerekít a macOS libm-ben és a port `pow` függvényében; a `pcp_rotate` a sodródást elforgatássá alakítja | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | a pozíciók legfeljebb 0.037 pt-tal sodródnak | A1, ugyanaz a döntetlenközeli `pow` | [#257](https://github.com/knowvah/dot-engine/issues/257) |

A nyolc azonosítónak még nincs felmérési vagy végigfuttatási sora. A karbantartó következő
teljes futásakor kerülnek be a felmérésbe és a végigfuttatásokba. Az osztályozás a
`plans/issue-357-corpus-1613-inputs/classification.md`.

## 16.1.2 renderelési kihagyás (nincs portolva, #299) {#render-skip-16-1-2}

A graphviz 16.1.3 megtartja a kihagyást; a szakasz számai a 16.1.3-ra vonatkoznak.

A graphviz 16.1.2 óta a `dot` parancs nem renderel, ha az elrendezés hibát jelzett (upstream
commit `19b33b581`, `cmd/dot/dot.c:main`): 1-es kóddal kilép, és semmit sem ír. A graphviz
16.1.1 is 1-gyel lépett ki, de kiírta a félig elrendezett dokumentumot. A portolt változat
ezeket a bemeneteket továbbra is rendereli, ahogy a 16.1.1.

A karbantartó döntött a [#299](https://github.com/knowvah/dot-engine/issues/299)-ben: nincs
portolva. Elrendezési hiba esetén (`agerr` hibaszinten) a natív `dot` 16.1.2 semmit sem ír, és
1-es kóddal lép ki. A port kirendereli a rajzot, és a hibát a `console.error` útján, vagy az
`agseterrf`-fel beállított kezelőnek jelenti, ahogy a libgvc `gvLayout`, majd `gvRender` hívása
is. A jelentett hiba után renderelt rajz olyan elrendezésből származik, amely félúton
meghiúsult, ezért hiányos lehet.

Az a program, amelynek a `dot` kihagyása kell, felépítheti a hibajelentésből: telepítsen
kezelőt az `agseterrf`-fel, rendereljen, állítsa vissza az előző kezelőt (a hívás visszaadja),
és dobja el a rajzot, ha a kezelő megkapta az `"Error"` darabot. Minden üzenet darabokban
érkezik a kezelőhöz: a szint (`"Error"` vagy `"Warning"`), majd `": "`, majd a szöveg. A kezelő
az egész folyamatra érvényes, nem renderelésenként, és a konzolt helyettesíti: kezelő nélkül a
hibák a `console.error`-ra, a figyelmeztetések a `console.warn`-ra mennek.

- Az upstream változás a parancsban van, nem a könyvtárban. A `cmd/dot/dot.c:main`-ben (70–77.
  sor a 16.1.2-nél) a bemeneti gráfokon futó ciklus a `gvLayoutJobs` után meghívja az
  `agreseterrors()` függvényt, és csak akkor hívja a `gvRenderJobs`-t, ha az 0-t ad vissza. A
  `-P` ág (`gvPluginsGraph`, 61–63. sor) továbbra is az ellenőrzés nélkül rendez el és
  renderel. Az `agreseterrors` (`lib/cgraph/agerror.c:185`) a legutóbbi visszaállítás óta az
  `agerr` által látott legmagasabb hibaszintet adja vissza, és törli azt, így egy
  figyelmeztetés nem hagyja ki a renderelést, egy hiba viszont igen.
- Egyetlen könyvtári függvény sem hívja az `agreseterrors`-t. A 16.1.2-nél a hívói a `dot`
  (`cmd/dot/dot.c:71` és `:75`) és a Qt-s grafikus felület, a `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), vagyis két program.
- Ezért az a program, amely a libgvc-t linkeli, és a `gvLayout`, majd a `gvRender` függvényt
  hívja, elrendezési hiba után is megkapja a rajzot. A port könyvtár, és azt teszi, amit a
  libgvc.

A próba a `digraph { ordering=bogus; a -> b }` (`plans/issue-299-render-skip-docs/harness/`):

| build | kilépés | kimenet | hibajelentés |
|---|---|---|---|
| natív `dot` 16.1.2 foltozott, `-Tsvg` | 1 | 0 bájt | stderr `Error: ordering 'bogus' not recognized.` |
| natív `dot` 16.1.1 foltozott, `-Tsvg` | 1 | 1306 bájt | ugyanaz a sor |
| port, `renderSvg(src, 'dot')` | n. a. | 1294 bájt, 2 csúcs | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port, `agseterrf`-fel beállított kezelővel | n. a. | a rajz | a kezelő ezt kapja: `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Natív dokumentum nélkül nincs mit összehasonlítani, ezért az alábbi sorok mindegyike
orákulumhiba, nem eltérés és nem elfogadott eltérés. Nem minden `oracle-error` sor renderelési
kihagyás: a `2750` natív kilépése a könyvtárból jön ([a 16.1.3 bemenetei](#inputs-16-1-3)),
ezért nincs ebben a táblázatban.

**`dot` felmérés, 26 id**, az elrendezés által jelzett első hiba szerint. 25 a 16.1.1-nél benne
volt a felmérésben (mind conformant volt, kivéve a `2781` és a `2781_1` azonosítót, amelyek
structural-match voltak). A másik 1-et a
[#298](https://github.com/knowvah/dot-engine/issues/298) engedte be: `2746`. A felmérés
16.1.3-nál végzett újrafuttatása orákulumhibaként rögzíti.

| első hiba | id-k |
|---|---|
| `trouble in init_rank` | `1213-1`, `1213-2`, `1939`, `2471`, `2796` |
| `in checkpath, all bounding boxes are below threshold` | `2773`, `2773_1`, `2774`, `2774_1`, `2776`, `2778`, `2780` |
| `Edge length … larger than maximum … allowed` | `1314`, `2758`, `2776_1`, `2781`, `2781_1` |
| `in routesplines, Pshortestpath failed` | `1332`, `2470` |
| `in routesplines, Proutespline failed` | `2746` |
| `in routesplines, illegal values of prev … and next …` | `2723` |
| `lost … edge` | `1323`, `1323_1` |
| `Syntax error: non-space string used before <TABLE>` | `2516` |
| `No or improper image file` | `2619_1`, `2619_2` |

További négy azonosító, az `1581`, `2761`, `2761_1` és `2825`, a táblázatban volt
(`install_in_rank`, illetve `rebuild_vlists: lead is null for rank 1`), amíg a foltozott
orákulum át nem vette a graphviz!5195-öt ([U2](#u2)). A natív most mind a négyet rendereli, és
a port a [#376](https://github.com/knowvah/dot-engine/issues/376) óta egyezik vele. A felmérési
soraik a következő teljes felmérésig orákulumhibák maradnak. A `2761`-en és a `2761_1`-en a
port korábban hibát dobott, mert egy pakolt összetevő elrendezése figyelmen kívül hagyja a
sikertelen kereszteződés-minimalizálási lépést
([#235](https://github.com/knowvah/dot-engine/issues/235)). Ez a rés még megvan a kódban, de
ismert bemenet már nem éri el.

További két azonosító, az `1328` és a `2745`, a `trouble in init_rank` sorban volt, amíg a
foltozott orákulum át nem vette a graphviz!5211-et ([U3](#u3)). A natív most mindkettőt
rendereli, figyelmeztetéssel, és a port a
[#377](https://github.com/knowvah/dot-engine/issues/377) óta egyezik vele. A felmérési soraik a
következő teljes felmérésig orákulumhibák maradnak.

További négy azonosító, a `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` és `tree-graphs-directed-structs`, a `Pshortestpath failed` sorban
volt, amíg a foltozott orákulum át nem vette a graphviz!5265-öt ([U12](#u12)). A natív most
elvezeti a rekordportos élüket, és a port a
[#450](https://github.com/knowvah/dot-engine/issues/450) óta egyezik vele. A felmérési soraik a
következő teljes felmérésig orákulumhibák maradnak. Az `1332` és a `2470` továbbra is hibázik,
mindkét oldalon: előbb a `triangulation failed` jön, és az addig elkészült háromszögek 9.8,
illetve 450 pt-ra vannak a végponttól.

<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

A [#302](https://github.com/knowvah/dot-engine/issues/302) óta a port a `2746`
`in routesplines, Proutespline failed` és `lost 00 1 edge` üzenetét úgy jelenti, mint a natív,
és továbbra is ír dokumentumot, ahol a natív nem ír semmit (a renderelési kihagyás, nincs
portolva, [#299](https://github.com/knowvah/dot-engine/issues/299)); a teszt a
`src/layout/dot/proutespline-fail-2746.test.ts`.

További öt azonosító, az `1879`, `2619`, `2821_0`, `2821_1` és `2821_2`, a képes sorban
szerepelt a [#314](https://github.com/knowvah/dot-engine/issues/314)-ig: a tesztkeret a natívat
a tároló gyökeréből indította, ahol a bemeneteik által megnevezett képek nem találhatók. A
natív most a korpusz gyökeréből fut, ahogy az upstream tesztcsomagja, a port workerei pedig úgy
méretezik a képeket, mint a natív (`test/corpus/corpus-image-sizer.ts`). A felmérés 16.1.3-nál
végzett újrafuttatása mind az ötöt conformant-nak találta, és visszakerültek minden
végigfuttatásba.

**Minden más végigfuttatás.** A `-Tdot`, xdot, `json`, imagemap és `plain` végigfuttatások,
valamint mind a hét motor-végigfuttatás az id-iket a felmérés conformant-halmazából veszik. A
16.1.2-nél renderelni megszűnt 29 felmért azonosítóból (a fenti 25, valamint `1328`, `1581`,
`2825` és `graphs-structs`, amelyek újra renderelődnek) 16 volt ebben a halmazban, így ez a 16
többé egyetlen motoron vagy formátumon sincs végigfuttatva: `1213-1`, `1213-2`, `1323`,
`1323_1`, `1328`, `1332`, `1581`, `1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`,
`2825` és `graphs-structs`. Az elfogadott bejegyzéseik a motoronkénti nyilvántartásokban
megszűntek. Legtöbbjüket a natív a többi motoron még rendereli (a 112 id–motor párból 89-et),
így a motorok olyan lefedettséget veszítenek, amelyet megtarthatnának.

<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->

Az `1879` és a `2619` a #314-ig szintén nem szerepelt a végigfuttatásokban, és a 16.1.3-as
újrafuttatáskor visszakerült; az `1328`, `1581`, `2825` és `graphs-structs` a következő teljes
felméréskor kerül vissza.

**Magán a motoron, 5 id** (xdot, `json`, imagemap és `plain` sorok, mind
átmentek a 16.1.1-nél):

| motor | id-k | hiba |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (a portolt változat ezt még nem írja ki, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Az orákulumhiba-nyilvántartások ezt az ötöt `native-crash`-nek címkézik, mert az
osztályozónak nincs más osztálya a „minden kísérlet meghiúsult" esetre; a natív 1-gyel lép ki
kimenet nélkül, és nem omlik össze.

**Golden, 3:** a `pt-issue-31-inline`, `pt-issue-31-rubebe` és
`pt-issue-31-zuduxu` megtartja a graphviz 16.1.1-es referenciáját, mert a 16.1.2 és a 16.1.3 nem ír ilyet (`test/golden/inputs/PROVENANCE.md`).

## Nyomon követett hosszú farok (`dot` attribútumok és szélső esetek) {#tracked-long-tail-dot-attribute-edge-case}

**Alapértelmezett** beállításoknál a `dot` motor szoros determinisztikus tűréssel egyezik a
C binárissal a golden korpuszon (a `conformant` minősítés; lásd a tetején
található megjegyzést). A megmaradt különbségek az **attribútumok és szélső
esetek hosszú farka** — bármely Graphviz-portolás történetileg nehéz része. A fenti elfogadott
eltérésekkel ellentétben ezeket *be fogjuk* zárni; élő számokkal követjük őket a
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md) fájlban:

| Kategória | Mi tér el |
|---|---|
| **path-structure** | Élspline-vezetés bizonyos konfigurációkban (pl. egyes lapos-él és sűrű-folyosó esetek). |
| **element-count** | Egy funkció, amely bizonyos gráfokban több/kevesebb SVG-elemet bocsát ki, mint a C. |
| **color-stroke** | Vonal-/kitöltéskibocsátási különbségek bizonyos stílusattribútumoknál. |
| **parser-gap** | Néhány DOT bemenet, amelyet az értelmező még nem fogad el teljesen. |

Ha a gráf csak általános attribútumokat és a `dot` motort használja, szinte
biztosan a determinisztikus tűréses egyezés útján jár. Ha egy elrendezés rosszul néz ki, nézze meg a `PARITY-dot.md` fájlban
az adott bemeneti osztályt — valószínűleg nyomon követett tétel, orákulumhoz rögzített javítási küldetéssel,
nem ismeretlen.

> **Megjegyzés a címkevezérelt esetekről.** A szövegmérési osztály (A2) lezárt —
> már egyetlen `dot` gráf sem elfogadott alatta. Az a gráf, amely ma
> structural-match állapotban van, nyomon követett hiányosság, nem betűmetrikai eltérés.

### `concentrate=true` ellentétes élek nyílhegyei {#concentrate-true-opposing-edge-arrowheads}

Amikor a `concentrate=true` egy ellenpárhuzamos párt (`A->B; B->A`) egyetlen
fennmaradó éllé von össze, annak az élnek **mindkét** végén nyílhegyet kell rajzolnia. Ez mostanra
portolva van (az `arrow_flags` `conc_opp_flag` ága; lásd
`src/common/splines-clip.ts:arrowFlags`), így a `graphs-b135`, `167` és `2087`
egyezik (a hiányzó nyílhegyes `element-count` eltérés és a vágatlan spline-
`@d` mellékhatása egyaránt megszűnt).

Egyes concentrate gráfok **külön, korábbról meglevő maradékot őriznek**, amelyet a
nyílhegy-javítás **nem** kezel — ez csúcs **x-koordináta** pozíció-
eltérés (x-hálózati szimplex / iránytűport), nem nyílhegy-hiba:

- **`graphs-b15`, `graphs-b69`** — a nagy rekord-/klaszter-„felvonó” gráfok.
  A concentrate aktiválódik és helyesen von össze; a maradék ~1 pt-os csúcs-x eltérés,
  amely `element-count`/spline `@d` különbséggé erősödik. Maga a nyílhegy-
  kibocsátás most helyes (a b69 megkapja a hiányzó nyílhegy-sokszögeit). Az x-koordináta gyökérokáért lásd
  a `b69-concentrate-undermerge` ügynöki jegyzetet.
- **`1453`** — továbbra is a legfelső szintű `element-count` okból tér el, amely nem függ össze
  a conc_opp_flag nyílheggyel.
- **`2825`** — e nyílhegy-javítás idején a legfelső szintű
  `element-count` okból tért el, amely nem függ össze a conc_opp_flag-gel (ott nem
  vált ki ellenpár-összevonást); azóta lezárta a fix-2825-rebuild-vlists küldetés,
  lásd fent az A4-et. A #376 óta hiba nélkül elrendeződik.

Ezek nyomon követett x-koordináta / szerkezeti tételek, **nem** nyílhegy-hibák.

### Elrendezéshűségi hiányosságok a 2.0 hűségi küldetésből (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

A 2.0 hűségi küldetés a portolatlan attribútumértékeket hangos hibává tette (lásd az
`UNSUPPORTED_FEATURE` táblázatot itt:
[Hibák és kivételek](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
A következőket hagyta meg, amelyek a `plans/v2-fidelity/decision-journal.md` fájlban vannak rögzítve.

**Hangos.** Csak az sfdp `label_scheme=1` és `3` értéke `overlap=prism` vagy `false` mellett,
amelyeken a natív összeomlik ([alább](#native-crashes-port-gaps)).

**Ismert hiányosságok, még mindig néma.** A portolt változat ezeket hiba nélkül rendereli, és
eltér a natív Graphviz-től. A `v2-silent-gaps` küldetés találta meg
(`plans/v2-silent-gaps/decision-journal.md`); nem elfogadott eltérések.

- **A `getAdjustMode` „Unrecognized overlap value” figyelmeztetése nem kerül kibocsátásra.**
- **Az elforgatott sokszögcsúcsok az utolsó biteken eltérhetnek a natívtól
  (redukálhatatlan: a gazda matematikai könyvtára).** A `poly_init` minden csúcsot az
  `atan2`, `hypot`, `sin` és `cos` függvényekkel tájol. Bitre azonos bemenetekkel a macOS libm és a
  V8 különböző utolsó biteket ad vissza (pl. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` a következő csúcsnál:
  libm `…fffd`, V8 `…fffe`), így egy `orientation=20` dobozú csúcs y-ja
  `-18` a portolt változatban és `-17.999999999999996` natívan. A natív Graphviz maga is
  a platform libm-jétől függően változik, és a böngésző nem tudja meghívni. A portolt változat saját
  aritmetikája egyezik a C-vel (a `RADIANS` sorrend rögzítve; a mintavételezett 1664 csúcskoordinátából 776
  bitre azonos, a többi csak a libm miatt tér el). Hatás:
  a pontos érintkezést vizsgáló `polyOverlap` ítéletek átbillenhetnek; natív csúcsokkal minden
  ítélet egyezik.
- **Az sfdp macOS-en eltérhet a natívtól (redukálhatatlan: a gazda libm `pow` függvénye).**
  Műszerezett natív sfdp-vel diagnosztizálva: a pozíciók bitre azonosak maradnak,
  amíg egy taszítóerő-tag, a `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, tehát `pow(x, 2)`), a macOS libm-től 1 ulp-pal kisebbet nem ad, mint `x*x`
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, helyesen kerekítve
  `…396`; macOS `pow(v, 2) != v*v` a mintavételezett 16201 `v` értékből 20-nál). Ez megváltoztatja
  az iteráció `Fnorm` értékét az utolsó bitben; az sfdp adaptív hűtése felerősíti ezt
  egy másik (gyakran tükrözött) elrendezéssé. A portolt `armPow` az ARM
  optimized-routines `pow` függvénye (glibc ≥ 2.28), azaz amit a Linux Graphviz számol;
  a macOS orákulum a kakukktojás. Kizárva: a magozás (az explicit `start=` értékek
  egyeznek), a `pcp_rotate` (ugyanaz a bemenet ugyanazt a kimenetet adja), a pozíciók és
  a vonzó tag (bitre azonos). Példa: egy magányos háromszög `a--b; a--c; b--c`
  az alapértelmezett maggal.
- **Az fdp eltérhet a natívtól a gazda libm `cos`/`sin` függvényei miatt.** Az
  fdp a 15.0.0 utáni Graphvizt követi (taszítás hypot-távolság szerint,
  `Mlimit`), a gazda libm `hypot` függvényét bitre pontosan reprodukálva
  (`src/common/libm-hypot.ts`, 0 eltérés 400k mintán). Az `atan2` a
  klaszterportok helyein (`layout.c:getEdgeList`, `tlayout.c:initPositions`)
  helyesen kerekítve számolódik (`src/common/libm-atan2.ts`, 0 tévesztés 100k
  mintán), ami megegyezik a macOS libm-mel, kivéve azokat a ritka bemeneteket,
  ahol a macOS nem kerekít helyesen (a véletlen bemenetek kb. 0,4%-a; a
  `windows-KW91` és a `share-b106` egybe beleütközik). A dot `conc_slope`
  függvénye (`splines.c`, `concentrate=true` mellett; a portban `concSlope`)
  [#370](https://github.com/knowvah/dot-engine/issues/370) óta ugyanezt a
  modellt hívja a négy `atan2` hívásához; minden más `atan2` hívás a
  `Math.atan2` függvényt használja. A portok elhelyezésénél a
  `cos`/`sin` (`T_Wd * cos(alpha)`) nincs modellezve (döntés a #209-ben), és ott
  a macOS libm és a V8 `Math.cos`/`Math.sin` közti 1 ulp eltérés továbbra is
  elmozdítja az elrendezést: macOS-en a `cos(-2.3840764867756761)` 1 ulp-re van
  a V8 értékétől, és az fdp erőciklusa ezt kb. 3 hüvelykre erősíti. A
  `parallel-cluster-ldbxtried` golden bemenet, valamint a korpusz
  `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`, `share-ldbxtried`,
  `graphs-b15`, `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` és
  `tree-doc-dotguide-compound` sorai (egy klaszter `bb` értéke 1.6e-14-gyel
  eltolva) kizárólag emiatt térnek el: a macOS értékeit beinjektálva megegyeznek
  a natívval (graphviz 16.1.3).
- **A VPSC egyenlőségi sorrendje a létrehozás sorrendjét követi, nem a heapcímet.** A natív `IncVPSC::splitBlocks` egy heapcím szerint rendezett `std::set<Block*>` halmazt jár be, miközben elemeket szúr be, a `CmpNodePos` pedig a pozíciók egyenlőségét a cím alapján dönti el, így az `overlap=vpsc|ipsep` és a kényszerített `mode=ipsep` natív kimenete egyenlő pozíciók esetén futtatásról futtatásra változik (egy esetben 300 futtatás 21 különböző eredményt adott). A port az egyenlőségeket létrehozási sorrend szerint rendezi, és mindig meglátogatja az új blokkokat, így a kimenete determinisztikus. A pásztázóvonal-események egyenlőségei a libc++-t követik: a port tartalmazza a `std::sort` portját, így az egyenlőségi sorrend megegyezik a natívval. A vizsgált egyenlőségi eseteken megegyezik egy mintavételezett natív futtatással. A 40 csomópontos eset (`dir1 n40`), amely korábban a 29 mintavételezett natív eredmény egyikével sem egyezett, magyarázatot kapott: 332 natív futtatásban az orákulum `libvpsc.a` könyvtára 17 különböző kimenetet adott, míg egy natív másolat, amely csak a `Blocks` halmazt rendezi létrehozási index szerint, 332-ből 1 kimenetet adott, és a port ezzel bitre pontosan megegyezik. A blokkok címsorrendje ennek az esetnek a teljes különbsége; az állítás csak a `dir1 n40` esetre van mérve (110. követő elem).

### `dim`, `dimen` és `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

A neato és az sfdp minden módban `dim` dimenzióban rendez el, a C `MAXDIM` (10) értékére korlátozva. Önmagában a `dim=3` 3-D-ben rendez el, de 2 koordinátát ír ki; önmagában a `dimen=3` a `dim`-et 3-ra állítja és 3-at ír ki; a `dim=11 dimen=11` 10-et ír ki. A z koordináta csak a `pos` és a `z` attribútumon át érhető el; a `getLayout` változatlan. Az fdp, a circo, a twopi, az osage és a patchwork 2-D marad, ahogy a C kikényszeríti. A 2-D feletti `mode=hier` egy (`dim`-1) dimenziós elrendezésből indul az `opt_smart_init`-en át (`constrained_majorization.c:95`, `stress.c:874`), amely portolva van; az irányított él nélküli vagy hierarchia nélküli `mode=hier` gráf most kirajzolódik hibadobás helyett. A `mode=major start=self` továbbra is hibát dob. A renderer `GVRENDER_DOES_Z` ága (`lib/common/emit.c:1660,2734`) nincs portolva: olyan eszközt igényel, amely z-t rajzol, és itt egy sem ilyen.

### Natív összeomlások és a heapcímektől függő változás (10. rész) {#native-crashes-and-heap-address-variation-part-10}

Minden pont megmondja, mit csinál a natív és mit a port.

- **`mode=hier dim=3` `len=0.001`-gyel.** A natív jelzéstől hal meg: 8 futásból 3 19 csomópontnál (SIGBUS) és 8-ból 8 27 csomópontnál (SIGBUS, SIGSEGV, SIGTRAP). A verem `mfm_alloc` a `stress_majorization_kD_mkernel` alatt, ami heapsérülést mutat; a pontos hely nincs bizonyítva. A port kirajzol, és ahol a natív túléli (19 csomópont, 8-ból 5 futás), bájtra azonos.
- **Az fdp második elrendezései ugyanazon a gráfon a natívban a heapcímekkel változnak.** A `deriveGraph` és a `genPorts` csomópontmutatókat hasonlít össze (`lib/fdpgen/layout.c:466,501,637`). Egyenként 12 natív futás alatt a `graphs-fdp` 2. renderelése `plain`-ként 2 osztályba esik (1 és 11 futás), az `1581` `dot`-ként 2 osztályba (8 és 4 futás); a port bájtra azonos a `plain` 1 futásos osztályával, és 5e-13-on belül van a `dot` 4 futásos osztályától. Az a natív build, amely e három összehasonlítást `ND_id`-n végzi, 8-ból 8-szor ismétlődik, és `plain`-en bájtra azonos a porttal. Csak a port döntése: a natív `attach_attrs` `undoClusterEdges`-szel végződik (`lib/common/output.c:403-404`). A port `json` és `json0` író függvényei az írás előtt visszavonják a proxykat, ahogy a C is; a `dot` és `xdot` írói a `__0:` proxykat olvassák, ezért náluk a visszavonás a következő elrendezéskor történik, nem rendereléskor. Fork issue: https://gitlab.com/knowvah/graphviz/-/work_items/4 (branch `fix/fdp-pointer-compare`).
- **neato egy részgráfon.** A natív 139-cel lépett ki az egyetlen tesztelt gráf mindkét részgráfjának elrendezésekor, egy sima részgráfnál és egy klaszternél. A port kimenetet ad vissza.
- **`sep` vagy `esep` szám nélkül.** Üres értéknél, szóközöknél vagy egyetlen `+` jelnél
  az `sscanf` EOF-ot ad vissza, amelyet a `parseFactor` (`lib/neatogen/adjust.c:1019`)
  sikernek vesz: a natív program két inicializálatlan számmal folytatja. A portolt
  változat nem olvas margót az attribútumból, ezért az alapértelmezett margó érvényes.

### Natív összeomlások és lefagyások a 2026-12-es portolásokban {#native-crashes-port-gaps}

- **`label_scheme=1` vagy `3`, `overlap=prism` vagy `false` mellett (sfdp).** A natív minden
  futáskor összeomlik: a `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`) ezeknél a
  sémáknál az `x00`-t null értéken hagyja, a `StressMajorizationSmoother_smooth` pedig olvassa.
  A port `UNSUPPORTED_FEATURE` hibát dob. A `2` és `4` séma renderelődik, de a natív maga is
  változott a futások között egyes gráfokon a legutóbbi méréskor, GTS-sel ([U13](#u13)).
- **`splines=compound` olyan éllel, amely egy másik csúcson belül indul (fdp).** A natív sosem
  ér véget: a `Pobspath` (`lib/pathplan/cvt.c`) egy előd nélküli csúcsból visszafelé lép, és a
  `dad[-1]`-et olvassa. A port befejezi ezt a visszalépést, és kirajzolja az élt.
- **Olyan élsúlyok, amelyek vágási értékei túllépik a 2147483647-et (dot).** A natív `int`-ben
  adja össze a vágási értékeket (`treeupdate`, `lib/common/ns.c`). Amikor egy ilyen összeg
  körbecsordul, a natív gyakran végtelen ciklusba kerül vagy összeomlik. A port a pontos
  összeget tartja meg, és kirajzolja a gráfot. Ahol a natív is rajzol, a kettő egyenlő volt
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` élcímkékkel `neato -n2` vagy `-n3` mellett.** A natív már felszabadított
  címkeszöveget olvas, és összeomlik. A port megtartja a címkéket.

### A 11. rész eredményei

- **Hosszú karakterláncok az `xdot` és `dot` kimenetben (lezárva).** A natív idézőjeles értéket záró fordított perjellel tör 128 oszlop után, vagy a gyökérgráf `linelength` értéke után, ha az 0 vagy legalább 60 (`lib/cgraph/write.c:160-195,670-677`). A port most ugyanígy tördeli a `_draw_` család karakterláncait, bájtra azonosan a natívval.
- **fdp `json` és `json0` klaszterekhez vezető élekkel (lezárva).** A natív a json írása előtt visszavonja a klaszterél-proxykat (`lib/common/output.c:403`); a port kiírta a `__0:` proxykat, most előbb visszavonja őket. A natív 16.1.1 fdp a `2717`-en minden formátumban 139-cel lépett ki; a 16.1.2 rendereli, és a [#303](https://github.com/knowvah/dot-engine/issues/303) óta a port `json` kimenete egyezik a natív többségi elrendezésével (a natív `2717`-e a 16.1.2-nél kettő között váltakozott; a 16.1.3 csak azt az egyet adja).
- **2-D `mode=sgd` (elfogadva, A1).** A port a macOS libm `hypot` függvényét a `lib/neatogen/sgd.c:223` helyen a `src/common/libm-hypot.ts` modellel modellezi. Az elrendezés továbbra is eltér a natívtól az `exp` (`sgd.c:216`) utolsó bitjében, a tesztelt gráfon legfeljebb 0,01 ponttal. A macOS `exp` modellje nincs tervben (#133, PR 119). Ha egy tag két csúcsa egybeesik, az elrendezés NaN, ahogyan a natívé is ([#208](https://github.com/knowvah/dot-engine/issues/208); lásd: [A6b](#a6b-degenerate-nan-layout)).
- **A gyökere előtt renderelt részgráf, fdp és osage esetén (lezárva).** A natív a tárolt attribútumértékeket írja ki (egy későbbi renderelés megtartja egy korábbi `_draw_`, `_ldraw_` és `xdotversion` értékét), az `inf` és `nan` értéket a C printf módján írja ki, és minden él spline-dobozát az oldalvágáshoz teszteli (`edge_in_box`, `lib/common/emit.c:2692`). A port most mindhármat teszi, és egyezik a natívval, kivéve egy klaszter határolódoboz-értékét az fdp saját sodródásánál (1.6e-11 a -3.3e-11 ellen). A natív fdp maga is változik a heap-címekkel (`lib/fdpgen/layout.c:466,501,637`), a `graphs-fdp` első renderelését is beleértve, ezért az összehasonlítás ezen összehasonlítások nélküli natívot használja. Mellékhatásként az `1581` svg-ként két üres `<g id="edgeN">` csoportot kap a címkézett önhurkokhoz, ahogy a natív is.

---

## Szándékosan nem portolt (nem-célok) {#intentionally-not-ported-non-goals}

Ezek szándékos hatókörhatárok, nem hibák. A könyvtár az **SVG**-t célozza
(valamint a `json` / `xdot` / `dot` / `plain` / imagemap köztes szövegformátumokat).

- **Más kimeneti formátumok.** A raszteres (PNG/JPG/GIF/WebP/BMP), a PostScript/PDF/EPS,
  és a GUI-s/interaktív háttérrendszerek hatókörön kívül vannak. Használja az SVG-kimenetet, és alakítsa át
  utólag, ha rasztert igényel.
- **`page=` lapozás SVG-hez.** A natív `dot` sem lapozza az SVG-t (az
  SVG-eszköz nem állít be lapozási jelzőt), így a `page=` ezen az úton mindkét
  implementációban hatástalan — itt csak azért dokumentáljuk, mert gyakori
  félreértés.
- **`gvpr`** (a gráffeldolgozó szkriptnyelv) — hatókörön kívül.
- **C++ kényelmi burkolók** (`cgraph++`, `gvc++`) — a C API-t portoltuk
  először; egy idiomatikus TypeScript kényelmi réteg, ha igény van rá, külön
  csomag lenne.
- **`fontnames=svg|ps` böngészős szövegmérésben.** Böngészőben a
  canvas-mérő a betűtípusát a PostScript alias
  `fontnames=native` családlistájából építi (`Times-Roman` → `Times, serif`), ugyanazt az
  arcot, amelyet az SVG-kibocsátó alapértelmezetten renderel. A `TextMeasurer` nem hordoz gráfkontextust,
  így azokat a gráfokat, amelyek `fontnames=svg` vagy `fontnames=ps` értéket állítanak, a
  natív listához mérjük, míg az SVG az svg/ps családot nevezi meg. Azokat az alias-
  súlyokat, amelyeket a CSS nem definiál (`book`, `demi`, `light`, `medium`, `roman`),
  szó szerint bocsátjuk ki, mint a C; a böngészők figyelmen kívül hagyják őket, és normál
  súlyt renderelnek, a mérő pedig az egyezés érdekében normál súlyt mér. A Node-kimenetet
  ez nem érinti (sosem használja a canvas-mérőt).
- **Többgráfos bemenet és az üres bemenet `NULL` értéke.** A `parse` és a `renderSvg`
  egyetlen DOT-sztringet olvas be úgy, ahogy a cgraph `agmemread` függvénye. Az első
  gráf záró kapcsos zárójele után az `endgraph` (`lib/cgraph/grammar.y`) meghívja az
  `aglexeof` függvényt (`lib/cgraph/scan.l`), amely egy fájlvége tokent tol vissza, így
  a zárójel után semmit sem elemez lexikálisan: a záró szöveg, a lezáratlan sztringek
  vagy megjegyzések és a további gráfok hiba vagy figyelmeztetés nélkül figyelmen kívül
  maradnak. A `dot` CLI ezzel szemben újra meghívja az `agread` függvényt, és a fájl
  minden gráfját rendereli, így egy kétgráfos fájl ott két SVG-dokumentumot ad, itt
  egyet (a port renderelése egyezik a CLI első dokumentumával a többgráfos
  korpuszfájlokon: `1845`, `2835` és `graphs-multi`, amelyek karanténban maradnak). Több
  gráf rendereléséhez bontsa fel a forrást, és gráfonként egyszer hívja a `renderSvg`
  függvényt. Üres vagy csak megjegyzést tartalmazó bemenetnél az `agmemread` `NULL`
  értéket ad, és a CLI nem ír ki semmit; a `parse` ehelyett üres irányítatlan gráfot ad
  vissza, a `renderSvg` pedig renderel, mert az API hívásonként egy `Graph`-ot és egy
  SVG-t ad vissza.
- **A renderelés kihagyása elrendezési hiba után.** A graphviz 16.1.2 óta a `dot` parancs
  semmit sem ír, és 1-es kóddal lép ki, ha az elrendezés hibát jelez. Egyetlen könyvtári
  függvény sem teszi ezt, ezért a port úgy renderel, ahogy a libgvc `gvLayout` és `gvRender`
  függvénye, és a hibát a `console.error` vagy az `agseterrf` útján jelenti ([16.1.2
  renderelési kihagyás](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Natív-csak mechanizmusok** böngészőbiztos megfelelőkkel helyettesítve: a dinamikus
  bővítménybetöltést (`dlopen`) statikus motor-/renderelő-regisztráció váltja fel;
  a fájlrendszer-olvasásokat (betűtípusok, képek, konfiguráció) a hívó által megadott
  visszahívások (pl. `setImageSizer`). A viselkedés megmarad; a mechanizmus különbözik.

- **Képtípus és `imagepath` figyelmeztetések.** A csak a `setImageSizer` útján ismert képnek (resolver-bájtok nélkül) nincs típusa, ezért nem írja ki a `No loadimage plugin` figyelmeztetést; a natív mindig beolvassa a fájlt, így mindig ismeri a típust. `GV_FILE_PATH` és a `SERVER_NAME` nem érvényesül, és a gazdát soha nem kérdezi az `imagepath` `<dir>/<name>` nevéről.

---

## Eltérés bejelentése {#reporting-a-divergence}

Ha olyan kimenetet talál, amely eltér a C-től, és **nem** a fenti elfogadott eltérés,
nincs a `PARITY-dot.md` fájlban, és nem nem-cél, az bejelentésre érdemes hiba — a C
forráskód a specifikáció, és a fel nem sorolt eltéréseket hibának tekintjük, nem
elfogadott viselkedésnek.
