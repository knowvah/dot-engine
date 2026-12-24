---
sourceHash: 12e049203426e13c7eb44063b32533dd79b0c4da6f11ebcabd9896a019643825
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Známe odchýlky od C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine sa snaží o čo najvernejšiu zhodu s kanonickou implementáciou
v C. Zdrojový kód v C je špecifikácia; neuvedený rozdiel
sa považuje za chybu, nie za akceptované správanie.

> **Čo tu znamená „zhoda“.** Verdikt parity korpusu s názvom `conformant`
> je **tesná deterministická tolerancia**, *nie* doslovná zhoda SVG bajt po
> bajte: číselné súradnice a cesty sa musia zhodovať v rámci **±0.01** a všetok
> nečíselný obsah (značky, farby, text) musí byť presne rovnaký
> (`compareSvg(…, 'deterministic')`). V celom tomto dokumente sa „zhoda“ a
> „zhodný“ vzťahujú na tento verdikt tolerancie. Úplná
> definícia: [Zhoda](./conformance.md).

Tam, kde sa výstup *skutočne* líši, spadá presne do jednej z troch tried:

1. **Akceptované odchýlky** — rozdiely, ktoré sme preskúmali, pochopili až po
   koreňovú príčinu a **zámerne sme sa rozhodli nerobiť ich zhodnými**. Každá je
   ohraničená, charakterizovaná a nižšie zdôvodnená. Nie sú to chyby a nebudú
   „opravené“ bez konkrétneho, samostatne vymedzeného dôvodu.
2. **Sledovaný dlhý chvost** — známe medzery, ktoré *budú* uzavreté, každá s
   opravou ukotvenou v orákule. Tie sa so živými počtami vedú v
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Necieľové oblasti** — zámerné hranice rozsahu (formáty a mechanizmy, ktoré sme
   nikdy nemali v úmysle reprodukovať).

Smerodajné, priebežne aktualizované záznamy sú
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(dashboard parity po jednotlivých vstupoch voči natívnemu `dot`) a
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(inventár stavu portovania na úrovni algoritmov).

**Strojovo čitateľným** zdrojom pravdy o tom, ktoré grafy sú *akceptované* (trieda 1
nižšie), je
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Nástroje ho pripájajú v čase generovania reportu: `PARITY-dot.md` oddeľuje **akceptované
odchýlky** od **sledovaného** nevybavenia a brána pravidiel z neho preberá svoj
zoznam povolených. Prózové oddiely nižšie vysvetľujú každý záznam (A1 je živý;
A2, A3, A6b a A8 sú uzavreté a ponechané ako história; A10 nemá žiadny živý záznam, odkedy graphviz 16.1.3 vyradil jeho id z prechodov, a je ponechaný ako história). Dva testy v CI bránia tomu, aby tento zoznam nepozorovane
zastaral: `accepted-divergences.test.ts` zaisťuje, že každý akceptovaný graf sa stále líši,
a `registry-staleness.test.ts` zlyhá, keď záznam v registri niektorého modulu už
nezodpovedá svojmu commitnutému riadku prechodu.

---

## Akceptované odchýlky (zámerne ich nerobíme zhodnými) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Odchýlku akceptujeme — namiesto naháňania sa za paritou na úrovni bajtov — iba vtedy, keď platia **všetky**
nasledujúce podmienky:

- Koreňovou príčinou je **obmedzenie prenosnosti** (niečo, čo runtime
  JavaScriptu/prehliadača nedokáže presne reprodukovať), nie logická chyba portu.
- Rozdiel je **nepostrehnuteľný** a preukázateľne **ohraničený**.
- Oprava by mala **neprimerané náklady a dosah** v porovnaní s
  prínosom (typicky: dotkla by sa zdieľanej primitívy používanej stovkami
  už zhodných grafov a riskovala by regresie kvôli zisku zlomku pixelu).

Keď odchýlku akceptujeme, charakterizujeme ju tu, aby spotrebitelia nikdy neboli prekvapení.
Grafy zasiahnuté akceptovanou odchýlkou sa validujú voči **štrukturálnej /
tolerančnej** laťke namiesto laťky na úrovni bajtov.

### A1. Determinizmus pohyblivej desatinnej čiarky (silovo orientované moduly) {#a1-floating-point-determinism-force-directed-engines}

**Dotknuté:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (iteratívne
moduly založené na pružinovom modeli). *Rozloženie* modulu `dot` týmto
determinizmom iteratívneho modelu **nie je** dotknuté; niekdajšie odchýlky pohyblivej
desatinnej čiarky pri vedení splinov v `dot` (A3, A8) sú uzavreté a ponechané nižšie ako história.

> **Rozsah, historicky nezmeraná výhrada — teraz čiastočne zmeraná.**
> **Hlavný prieskum SVG pre modul dot** (`test/corpus/survey.ts`) je stále
> **iba pre dot**: natívne orákulum beží pod `GVBINDIR=/tmp/ghl1613-carried`, ktorý
> symbolicky prepája **iba** pluginy `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` prechádza presne `core dot_layout`
> — nie je prítomný žiadny plugin rozloženia `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp`),
> a orákulum aj port sa spúšťajú s modulom `dot`. Takže id korpusu
> ako `*_neato` / `*_circo` / `root_twopi` sú v tomto prieskume *názvy súborov* rozložené
> modulom `dot`, nie ich natívnym modulom, a A1 sa tam zhoduje s **nulou**
> grafov — nie preto, že by moduly boli preukázateľne zhodné, ale preto, že
> tento konkrétny prieskum ich nikdy nepoužíva.
>
> **Všetkých šesť modulov A1 však má teraz vlastný prieskum natívneho modulu** cez
> `test/corpus/engine-walk.ts` + `parity-report.ts` (nezávislý od `GVBINDIR` —
> každý spúšťa priamo `dot -K <engine> -Txdot`), na dvoch rôznych úrovniach prísnosti
> zdokumentovaných samostatne nižšie: `circo`/`twopi`/`osage` bežia s rovnakou
> **deterministickou toleranciou ±0.01** ako prieskum dot s triážou koreňovej príčiny po jednotlivých id
> („Akceptácia na úrovni stopy modulu“ nižšie); `neato`/`fdp`/`sfdp` bežia s
> voľnejšou **charakterizačnou toleranciou ±0.5** s priradením po jednotlivých id
> („Charakterizácia iteratívnych modulov“ nižšie). Aktuálne čísla naprieč modulmi:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Charakterizácia.** Tieto moduly spúšťajú iteratívne numerické rozloženia, ktorých výsledky
závisia od zaokrúhľovania pohyblivej desatinnej čiarky — konkrétne od fused multiply-add (FMA) a
`Math.pow`, ktoré sa môžu líšiť medzi enginmi JavaScriptu a architektúrami procesorov. Port
zodpovedá poradiu operácií v C, kde sa to dá (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — napr. `sfdp` sa viaže na ~6 platných číslic voči
natívnemu orákulu so zhodným PRNG a `fma` — ale presná reprodukcia identických súradníc
**nie je zaručená naprieč platformami**. Topológia sa zachová; potenciálna
odchýlka je v jemných súradniciach uzlov.

**Prečo akceptované.** Toto je tvrdé obmedzenie behu v JS, nie dizajnové rozhodnutie
— z tej istej rodiny ako (odvtedy uzavreté) citlivosti A3/A8 na `hypot`/FMA. Neexistuje spôsob, ako zaručiť
bitovo identické výsledky transcendentných funkcií/FMA vo všetkých cieľových runtimoch, takže laťka
na úrovni bajtov by bola skôr netestovateľná než len drahá. **Posúdenie A1** (na rozdiel od
pouhého upozornenia naň) si vyžiadalo samostatnú stopu parity natívnych modulov — vytvorenú
2026-07-11 ako `test/corpus/engine-walk.ts` + `parity-report.ts`, ktorá skúma každý
vstup pod jeho vlastným modulom namiesto `dot`. Úprimným stropom tejto práce je
**zúžiť** A1 na „žiadna aktívna odchýlka na referenčnej platforme“, nikdy neodstrániť
medziplatformovú výhradu; doterajšie výsledky (nižšie) tento
strop spĺňajú: `circo`/`twopi`/`osage` odhalili a vyriešili po koreňovú príčinu niekoľko
skutočných prípadov A1/A9 a `neato`/`fdp`/`sfdp` sú teraz na 99.9/97.3/69.0 %
v rámci 0.5pt od natívneho na univerze 942 položiek (graphviz 16.1.3, merané pred #336), čo znamená, že
portovaná aritmetika (`fma.ts`, `arm-pow.ts`, zhodný PRNG) pre väčšinu grafov drží —
a každé odchýlené id z univerza 942 položiek je individuálne priradené injekciou (drift
solvera vs. chyba portu), a nie ponechané ako netriedený drift. Pozri charakterizáciu iteratívnych modulov nižšie.

**Akceptácia na úrovni stopy modulu: rodina šípok twopi.** <a id="a1-twopi-arrows-family"></a>
Citovaný blok vyššie opisuje prieskum SVG pre modul dot, kde sa A1 zhoduje s nulou
grafov; samostatná **stopa xdot modulu** `twopi` (`parity-twopi.json`, natívne
orákulum `dot -K twopi -Txdot`, `test/corpus/engine-walk.ts`) *beží* pod svojím
natívnym modulom a odhaľuje konkrétny, overený prípad A1 na 9 id korpusu:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
a (pridané 2026-07-28, nové vo vesmíre 905 položiek) súrodenec z directed/
`tree-graphs-directed-oldarrows` — pričom každé sa odchyľuje na jedinej dominantnej hrane
(`Z->I` alebo `i->Z`; 12–64 rozdielov kresliacich operácií). Injekcia A/B (žurnál rozhodnutí, 2026-07-10, záznam „injection A/B verdicts:
twopi arrows family EXONERATED...“) preukázala mechanizmus priamo:
výpis vstupného `ND_pos` natívneho `spline_edges` a jeho vstreknutie do
`splineEdgesShifted` portu vytvára **plne zhodný** výstup pre
`graphs-arrows` (`Z->I` sa stane bajt po bajte identickou s orákulom, rovnaký 7/14-bodový
spline) — takže odchýlka je na 100 % drift polohy uzlov pred vedením hrán zo solvera PRISM
na odstraňovanie prekryvov v `twopi` a vedenie splinov/emisia portu sú
očistené. Viditeľným príznakom pri 6 z 8 id je preklopenie počtu bodov beziéra
(`unfilled_bezier[ptCount]: 8 vs 14`): počet fitovaných kusov
`Proutespline` je citlivý na to, na ktorú stranu hranice prekážky
dopadne odchýlená poloha uzla, takže rozdiel polohy pod úrovňou ULP po
iteratívnom riešení PRISM preklopí počet segmentov fitovaného splinu (ďalšie 2 id,
`graphs-arrowsize`/`nshare-arrows_dot`, vykazujú ten istý drift ako menší
rozdiel iba v polohe bez preklopenia počtu kusov). Akceptované na úrovni stopy
modulu cez `test/corpus/accepted-divergences-engines.json`, pripojené do
`PARITY-twopi.md` nástrojom `parity-report.ts` — rovnaké pripojenie, aké vykonáva `accepted.ts`
pre stopu dot v `PARITY-dot.md`.

Analýza príčiny `oldarrows` (2026-07-28) určila presné miesto preklopenia
príznaku počtu bodov v tejto rodine. Jeho vejár `i`–`Z`–`I` je kolineárny na priemere
kruhu a `intersect()` v pathplan `directVis` blokuje zorný lúč, keď
vrchol prekážky leží „na“ úsečke — kde tolerancia kolinearity 1e-4 vo `wind()`
spôsobí, že aj uzol vzdialený 270pt od úsečky sa počíta ako kolineárny, a
`inBetween()` (ktoré predpokladá kolinearitu) potom degeneruje na testovanie iba
**projekcie x**: vrchol blokuje práve vtedy, keď jeho x leží striktne vnútri
intervalu šírky ULP medzi súradnicami x dvoch koncových bodov. To, ktorá z dvoch
zrkadlových radiálnych hrán sa ohne, teda závisí od poradia posledného ULP
troch nominálne rovnakých hodnôt x z riešenia PRISM — C ohýba `Z->I`
(osový vrchol uzla `i` dopadne do jeho intervalu), port ohýba `i->Z`
(vrchol uzla `I` dopadne do jeho vlastného). Replikácia `directVis` offline na
vypísanej množine prekážok každej strany reprodukuje rozhodnutie každej strany presne
a vstreknutie `ND_pos` z orákula pred vedením hrán do portu dáva 0 rozdielov
(`attribution-twopi.json`) — vedenie a emisia sú bajt po bajte verné.

**Natívny program tieto hrany neopakuje (2026-12-13, #336).** Natívny program kreslí
`Z->I` a `i->Z` medzi behmi dvoma až tromi spôsobmi, pretože GTS zoraďuje hrany podľa
adresy alokácie. Od #336 má port chybnú jednu hranu namiesto dvoch, merané voči kresbe,
ktorú natívny program vytvára najčastejšie; voči behu, ktorý kreslí `Z->I` rovno, je
port horší než predtým. Text vyššie opisuje stav pred #336. O rozhodnutie sa žiada v
[#391](https://github.com/knowvah/dot-engine/issues/391).

`1855` je radiálny/hviezdicový **zrkadlový** variant toho istého mechanizmu FP v PRISM
pred vedením hrán (akceptované 2026-07-11): jeho 31 listov je presne kokruhových, takže
hviezdicové rozloženie je zrkadlovo symetrické a odstraňovanie prekryvov v PRISM sedí na
symetricky nestabilnej rovnováhe; rozdiel 1 ULP medzi V8 a libm v `cos`/`sin` pri 5
uhloch listov v `setAbsolutePos` z `circleLayout` zvolí opačnú zrkadlovú
panvu a celé radiálne rozloženie dopadne ako presné zrkadlo orákula podľa osi x
(maximálny posun uzla 6.04pt, bb zachovaný). Injekcia A/B preukázala
oba smery: vloženie presných pozícií `circleLayout` z C do PRISM v porte
reprodukuje orákulum uzol po uzle (3e-14) a obnovenie iba 5
listových pozícií s rozdielom ULP preklopí celé rozloženie späť do zrkadla
portu. Úplná RCA: `.agent-notes/twopi-radial-drift-rca.md` (žurnál rozhodnutí
2026-07-11).

Tá istá hviezda sa rozchádza aj na stope `circo` (akceptované 2026-10-16, 599
rozdielov v kresliacich operáciách, najviac 0.71pt). Port napodobňuje FMA
kontrakciu a poradie vyhodnocovania clangu v `circpos.c`, takže 31 z 32 pozícií
vstupujúcich do PRISM je bitovo presných. Posledná sa líši o 1 ULP, pretože V8 a
Apple libm zaokrúhľujú `cos`/`sin` odlišne pri troch uhloch potomkov v
`positionChildren`. Delaunayova triangulácia PRISM potom preklopí jednu takmer
kokruhovú uhlopriečku na osi zrkadlenia. Injekcia A/B: s natívnymi hodnotami
`cos`/`sin` port zodpovedá orákulu. S hodnotami z V8 dáva natívny build
rozloženie orákula v 22 z 30 behov a rozloženie portu vo zvyšných 8, pretože GTS
radí svoje hrany podľa adries alokácie.

**Charakterizácia iteratívnych modulov: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Na rozdiel od stôp modulov `circo`/`twopi`/`osage` vyššie, pre ktoré platí tolerancia ±0.01,
sa `neato`/`fdp`/`sfdp` porovnávajú s toleranciou ±0.5pt a každé ich odchýlené id je priradené,
ako je opísané nižšie — `engine-walk.ts` zaznamenáva pre tieto tri pole
`tolerance: 0.5` a `parity-report.ts` ich vykresľuje v samostatnej
sekcii „Iterative engines (±0.5 characterization)“ súboru
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
výslovne **nie je porovnateľná** s deterministickou mierou úspešnosti ±0.01 inde
v tomto dokumente. Aktuálne počty voči graphviz 16.1.3 (univerzum 942 položiek; percento úspešnosti vynecháva
vstupy, ktoré orákulum v C nedokáže vykresliť, a vstupy, pri ktorých sa natívny výstup medzi behmi
mení, podľa [Zhody](./conformance.md)):

| modul | preskúmané | v rámci ±0.5pt | nezhodné | chyba portu / timeout | chyba orákula | orákulum nedeterministické |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 942 | 939 (99.9%) | 1 | 0 | 1 | 1 |
| `fdp`   | 942 | 907 (97.3%) | 24 | 1 | 7 | 3 |
| `sfdp`  | 942 | 649 (69.0%) | 292 | 0 | 0 | 1 |

Nedeterministické vstupy, pri ktorých sa natívny výstup medzi behmi mení, sú vynechané
z percenta úspešnosti každého modulu: 3 pri `fdp`, po jednom pri `neato` a `sfdp`. Graphviz
16.1.3 radí uzly fdp podľa vzniku
([#362](https://github.com/knowvah/dot-engine/issues/362)), čo urobilo päť z ôsmich
vstupov `fdp` v 16.1.2 deterministickými. Štyri z nich teraz prechádzajú a `2475_1`
sa odchyľuje kvôli driftu riešiča. Chyba portu `fdp` je `1879` (`splines=compound`:
vedenie hrán obchádzajúce klastre nie je naportované,
[#354](https://github.com/knowvah/dot-engine/issues/354)). Do prechodov sa
vrátilo, keď sa prieskum znova spustil v 16.1.3: od
[#314](https://github.com/knowvah/dot-engine/issues/314) sa natívna verzia spúšťa z
koreňa korpusu, kde sa jej obrázok nájde. `neato` a `sfdp` nemajú chybu portu.
`2783`, chyba portu pri každom module v 16.1.2
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)),
opustilo každý prechod v 16.1.3
([#358](https://github.com/knowvah/dot-engine/issues/358)). Štyri zo siedmich chýb orákula
`fdp` sú [preskočenie vykreslenia](#render-skip-16-1-2) pri samotnom `fdp`.

(Univerzum vzrástlo z 933 na 942 pri graphviz 16.1.3 bez zmeny portu.
11 id vstúpilo do conformant množiny prieskumu `dot`: `1367` (vstup verný po bajtoch,
`678646ad`), päť id z #314, ktorých obrázky natívna verzia už nájde, a päť vstupov,
ktoré pripustilo #298. `2783` a `2784` z nej odišli (#358).)

(Univerzum vzrástlo z 898 na 933 pri graphviz 16.1.2 bez zmeny portu:
53 id, ktoré skoršie opravy portu už urobili conformant, vstúpilo do prechodov,
keď sa prieskum `dot` znova spustil, a 18 id s preskočeným vykreslením odišlo.)

(Miera úspešnosti `fdp` vzrástla zo 77.5 %, pretože skorší commitnutý prechod
predchádzal stavu portu z predchádzajúcej misie.
Miera úspešnosti `neato` vzrástla z 90.5 %, keď zlúčené stress jadrá z disassembly 16.1
dosiahli produkčnú cestu kD (nadväzujúce práce po 16.1, časť 5, T15): 83 id, ktoré sa
líšili kvôli driftu riešiča, teraz prechádza, medzi nimi predtým akceptovaný zvyšok pre
jednotlivé id `2619_2`, ktorého akceptácia je zrušená; pri graphviz 16.1.2 boli dve id `neato` mimo ±0.5pt `2784` (A10) a `2371` (drift A1); pri 16.1.3 je `2784` mimo prechodov a `2371` je jediné.)

(Prvý prieskum, 2026-07-11 pri 762 položkách, nameral 263/311/260 v rámci
±0.5pt — skok na súčasné miery spôsobili opravy po jednotlivých id pristáté odvtedy,
najmä neportované spracovanie `user_pos`/`P_SET` v neato, konsolidácia
inicializácie modulov a oprava `setEdgeType` makro-vs-funkcia.)

Na rozdiel od prvého prieskumu je každý odchýlený riadok univerza 942 položiek individuálne
priradený voči graphviz 16.1.3: injekčný nástroj (`test/corpus/attribute-divergence.ts`) vkladá
`ND_pos` z natívneho orákula pred vedením hrán do portu a znovu porovnáva, a každé súčasné odchýlené
id je `drift-exonerated` (vedenie a emisia portu reprodukujú orákulum presne, keď sa drift solvera
odstráni), okrem fdp `2717` ([čakajúci port z 16.1.2](#pending-16-1-2-ports)), fdp `1436`
([#211](https://github.com/knowvah/dot-engine/issues/211): sedem jeho podgrafov má rovnaký názov, takže nástroj nevie umiestniť
ich boxy) a sfdp `graphs-clustlabel` ([#315](https://github.com/knowvah/dot-engine/issues/315)). Šesť riadkov fdp `2768`,
`2768_1`, `2768_2`, `2769`, `2769_1` a `2769_2` znie `drift-exonerated`, ale
sú deterministickou chybou [#224](https://github.com/knowvah/dot-engine/issues/224); pod A1 nie sú akceptované. Jeden je samostatne akceptovaný zvyšok po jednotlivom id: drift `pow` z libm hostiteľa pri
sfdp `241_0` (znovu diagnostikovaný v T28; jeho injekčný riadok znie `drift-exonerated` od `12dddc48`). NaN rozloženie sfdp `2556` bolo druhým zvyškom; od [#208](https://github.com/knowvah/dot-engine/issues/208) sa zhoduje s natívnym a jeho akceptácia je vyradená ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` prechádza od
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (pozri odsek
o fdp v A9). fdp `2471` a sfdp `2371` si
predtým po injekcii zachovávali odlišné pozície popisiek hrán (`lp`), t. j. umiestňovač
xlabel vyberal iného kandidáta. `2471` sa vyriešil, keď `dotneato_closest` v porte začal
zaokrúhľovať ako fúzované vyhodnotenie de Casteljau a DIST2 v clangu: kotvy popisiek
hrán sa líšili o 1–2 ULP, čo zvrátilo striktný test obsiahnutia v umiestňovači. `2371`
sa vyriešil, keď R-strom portu začal kopírovať obdĺžniky hodnotou, ako to robí C.
Natívne rozloženie fdp pre `2471` sa líši od behu k behu, takže jeho riadok zaznamenáva
jeden beh. (sfdp `42` je drift A1,
pozri
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
Akceptácia triedy nižšie formalizuje množinu očistených; živé počty v
dashboardoch jednotlivých modulov
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Kde začína odchýlka riešiča sfdp (časť 10, T2).** Inštrumentovaný natívny sfdp, sledovaný proti portu na malých idoch, sa prvýkrát líši v poslednom bite `pow(dist, 1-p)` v odpudivej sile (`lib/sfdpgen/spring_electrical.c:625,617`; port `spring-electrical.ts:260`). Pri `flatedge` dáva `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` natívne `...8811p+2` a v porte `...8812p+2`; `graphs-p` a `1767` začínajú rovnako. Adaptívne chladenie tento bit zosilňuje: dosiahne `x[0]` v iterácii 5, `max|dx|` je 2.4e-9 v iterácii 100 a 3.9e-5 v 200 a krok sa preklopí v iterácii 244. Potvrdzujú to dva kontrolované behy. S bitmi natívu presne pri týchto 8 volaniach je 62090-riadková stopa `flatedge` zhodná a so skutočným `pow` z macOS za doplnkom Node-API má 288 z 292 idov, ktoré neprešli, bitovo zhodné stopy (zvyšné 4, všetky `overlap=false`, sa líšia len pri `xfinal`). Poradie operácií a fúzia v riešiči, multileveli, quadtree a riedkom kóde boli vylúčené. Ide o libm hostiteľa, prijatú v rámci A1 (pozri položku `pow` v zozname známych medzier nižšie); `src/` sa nezmenil, počty teda ostávajú na 632 z 929. Experiment len na macOS dosiahol približne 923 z 929; meria `pow` orákula a nie je to nič, čo by knižnica zvládla na každom hostiteľovi. `Math.pow` v odpudivej sile prejde 153 z 292, ale zhorší 6 idov, ktoré dnes prechádzajú, preto nebol použitý. Riadok sfdp v tabuľke sa rovná riadku v [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 0 odlišných plus 286 prijatých dáva 286 pri graphviz 16.1.1 a žiadne id tam nie je vedené ako nedeterministické pri orákule.

**Akceptácia triedy A1-drift (iteratívne moduly, vypočítané členstvo).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
obsahuje pre každý iteratívny modul (`neato`,
`fdp`, `sfdp`) jeden záznam **triedy** `"A1-drift"` — `{ class: true, attributionFile, ref }` — odlišný od
záznamov po jednotlivých id používaných stopami `circo`/`twopi`/`osage` vyššie (D2,
`plans/iterative-parity-campaign/decisions.md`). Na rozdiel od záznamu po jednotlivých id sa
členstvo v triede v registri nikdy neenumeruje ručne: `parity-report.ts`
ho vypočíta v čase generovania reportu z príslušného `attribution-<engine>.json`
(injekčný atribučný nástroj T1, `test/corpus/attribute-divergence.ts`)
— každé odchýlené id, ktorého natívne `ND_pos` pred vedením hrán bolo vstreknuté do
portu a znovu porovnané a zhoduje sa pri ±0.5, dostane v tom súbore `verdict: 'drift-exonerated'`,
čo znamená, že iteratívne solvery oboch modulov skonvergovali k
numericky odlišným, ale každé samo o sebe konzistentným rozloženiam (rozdiel v akumulácii
pohyblivej desatinnej čiarky podľa charakterizácie A1 vyššie, nie chyba vedenia hrán
alebo emisie v porte). Dôkazy po jednotlivých id — tvar koša, počet rozdielov základu vs. po injekcii,
detekcia rovnomerného posunu/zrkadlenia — žijú v samotnom atribučnom
artefakte, nie sú duplikované do tohto dokumentu ani do registra (D2). Id,
ktoré neskôr začne prechádzať úplne, alebo ktorého re-atribúcia zmení verdikt,
vypadne z triedy automaticky pri ďalšom pregenerovaní reportu — netreba žiadnu úpravu zastaranej
akceptácie a nezlyhá žiadny stráž-test. Moduly, ktorých
`attribution-<engine>.json` ešte nebol vygenerovaný, vykreslia triedu ako
„attribution pending“ s nulou členov, identicky, ako keby nemali žiadnu akceptáciu
— záznam triedy smie predchádzať svojim údajom (pozri
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Meranie textu (fontové metriky) → rozloženie riadené popiskami — UZAVRETÉ <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Stav (2026-07-01): uzavreté.** Pod touto triedou už nie je akceptované žiadne id
korpusu; oddiel sa ponecháva ako historická dokumentácia mechanizmu a
zásuvného bodu `TextMeasurer`, ktorý ho neutralizoval.
Postupné opravy merania textu (prechod na `EstimateTextMeasurer`,
vertikálne metriky citlivé na font, oprava bajtov UTF-8 mimo ASCII) vyriešili takmer
každú odchýlku rozloženia riadeného popiskami, ktorá tu kedysi bývala. **`proc3d`** —
bývalý kanonický príklad A2 — je plne **`conformant`** vo všetkých troch
adresároch korpusu (`graphs-`/`share-`/`windows-proc3d`): zhodný bbox, nula
rozdielov v údajoch ciest, nula rozdielov v kotvách popiskov.

**Posledné členy vyradené (2026-07-01).** **Rodina `NaN`**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) sa tu viedla ešte dlho po tom, ako jej
geometria uzlov už presne zodpovedala C (76/76 referenčných bodov). Jej skutočný
zvyšok — 8 koncových bodov priamych hrán na štyroch protiľahlých dvojiciach 2-cyklov
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) posunutých o 6–14 pt — bol znovu diagnostikovaný a ukázalo sa, že
**nejde vôbec o efekt fontových metrík**, ale o dve chyby portu vo vedení
viacnásobných hrán v dot (misia `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Poradie pruhov protiľahlých dvojíc.** Port prerádil každú skupinu
   paralelných hrán podľa pôvodnej poradovej hodnoty vytvorenia pred priradením posunov pruhov Multisep; C
   priraďuje pruhy v zozbieranom poradí edgecmp (dopredný reprezentant MAINGRAPH
   prvý, spätný člen AUXGRAPH druhý — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). 2-cyklus, ktorého spätný člen bol
   deklarovaný ako prvý, kreslil každú hranu v 18pt koridore tej druhej.
2. **Falošná plochá susednosť pri zlúčených hranách medzi radmi.** `markAdjacent`
   označoval záznamy `ND_other` bez stráže na rovnaký rad z C
   (`flat.c:272-276`), čo dovolilo skratu plochej susednosti v `groupSize`
   pohltiť zlomy skupín portcmp.

Po verných opravách oboch je rodina **`conformant`** vo všetkých troch
adresároch (po elementoch: uzly 0, hrany 0 sa líšia) a rovnaký mechanizmus
uzavrel `42`, `clust2`, `ngk10_4` (structural-match → conformant) a posunul
`b124` z diverged na structural-match — všetko na dvojiciach 2-cyklov/paralelných hrán.

**Obe strany prieskumu používajú ten istý odhadca — meranie je neutralizované.**
Natívne orákulum `dot` beží pod bezhlavým `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`), ktorý symbolicky prepája iba
pluginy `core` a `dot_layout` — žiadny textový plugin `gd`/`pango`/`quartz`.
Keď je tento slot prázdny, graphviz sa vráti k svojmu vstavanému
`estimate_textspan_size`. `EstimateTextMeasurer` v porte v TypeScripte
(`src/common/textmeasure.ts`) je verný port tej istej rutiny a je
predvolený pre Node, rozhoduje o ňom `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Obe strany každého porovnania parity
teda merajú text identickým odhadcom** — skutočné posuny glyfov z FreeType/pango
do porovnania nikdy nevstupujú. Preto regresia verdiktu tu ukazuje na kód
rozloženia, nie na font, a preto oprava vlastných chýb odhadcu (počítanie bajtov UTF-8,
citlivosť vertikálnych metrík na font) uzavrela väčšinu tejto triedy úplne, a nie iba
zúžila medzeru vo fontových metrikách.

**Zásuvný bod `TextMeasurer`.** Táto neutralizácia je možná len preto,
že meranie textu je zámerný zásuvný bod, nie pevne zadrôtované do žiadneho
z modulov. `TextMeasurer` je rozhranie s jednou metódou (`measure(text, font, size,
flags) → {w, h, …}`) vstrekované závislosťou do každého miesta, ktoré určuje veľkosť popiskov —
`polyInit`, `recordInit`, `initEdgeLabels` a `makeNodeLabel` preberajú
merač ako parameter; nič nemeria text cez globál. Pre testy/CI sa pripína cez
`setTextMeasurer(...)` alebo `GV_TEXT_MEASURER=estimate`.
Zásuvný bod tiež umožňuje *dokázať*, že zvyšok je čisto meraním: podajte portu
presné šírky, ktoré nameralo C (zachytené z orákula), a skontrolujte, či rozloženie
potom reprodukuje C presne. Tento pokus pôvodne oprávnil
verdikt A2 pre `proc3d` (pozri historickú prílohu nižšie) — technika
zostáva platná. Jej inverzia triedu vyradila: keďže meranie bolo
preukázateľne neutralizované na oboch stranách prieskumu, zvyšok hrán `NaN` nemohol
byť efektom fontových metrík, čo vynútilo opätovnú diagnostiku, ktorá našla dve
chyby vedenia hrán vyššie.

::: details Historická analýza (prekonaná 2026-06-30) — ponechaná pre záznam
Materiál nižšie popisuje skorší stav tejto triedy, predtým než ju
väčšinou uzavreli prechod na `EstimateTextMeasurer`, vertikálne metriky citlivé na font a
oprava bajtov UTF-8 mimo ASCII. Už nepopisuje súčasné
správanie — ponechané iba preto, aby sa nestratila úvaha, ktorá nás sem priviedla. Konkrétne:
(1) čísla šírok „natívneho C“ v tabuľke merania nižšie sú
hodnoty **FreeType** z cesty vykresľovania so skutočným fontom; prieskum parity
túto cestu nikdy nepoužíva — obe strany spúšťajú `estimate_textspan_size` (pozri
vyššie) — takže tabuľka neodráža, ako sa parita v súčasnosti meria; (2)
obrázky s prekrytím a vykreslenia golden/naše nižšie zobrazujú `proc3d` **mimo korpusu**
 (`graphs/directed/proc3d.gv`, ~2620 pt), ktorý nie je súčasťou
prieskumu parity; varianty `proc3d` z korpusu sú teraz zhodné s nulou
rozdielov, takže pre ne niet prekrytia, ktoré by sa dalo ukázať; (3) rozprávanie
o posune x uzlov `NaN`/`ratio=compress` nižšie je prekonané — súčasné meranie ukazuje, že všetkých 76 bodov uzlov
sa zhoduje presne, takže reťaz chyba šírky → posun uzla, ktorú opisuje,
pre `NaN` už neplatí.

**`NaN` pri `ratio=compress` (historické).** Rodina
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) bola
prípadom A2, ktorého verdikt vtedy pristál na *diverged* namiesto
*structural-match*. Cesta compress pre x v sieťovom simplexe bola verná — každý
vstup obmedzení zodpovedal C (hodnota obmedzenia šírky, minlen pre `containNodes`,
počty pomocných hrán 471/wt 1612, `lrBalance` aj poradia v rade boli všetky identické)
*okrem* polovičných šírok 9 uzlov, ktoré merač hlásil o 0.5–1.03 pt
širšie než C. Balenie `ratio=compress` s váhou 1000 spravilo normálne voľné
ľavo-pravé separačné obmedzenia **viažucimi**, takže tá podpixelová chyba šírky
— bez compress neviditeľná — vyplávala ako vnútorný posun x o −3..−5 pt. Tento posun prevážil
priamy spline `Target<->TThread` o 0.55 pt
za stenu rámčeka uzla, takže smerovač ho ohol do ďalšieho kusa beziéra (7
bodov oproti 4 v C) — *štrukturálny* rozdiel, teda *diverged*. Vynútenie 9 šírok
na hodnoty z C reprodukovalo C presne (uzol-x 53/76→0/76 mimo; spline 7→4 body),
čo potvrdilo, že zvyšok bol na 100 % z fontových metrík na vstupe (upstream), nie z kódu compress ani
splinov, **pre túto bývalú odchýlku**. Úplné dôkazy (s vizuálnym porovnaním
golden vs. naše vedľa seba + prekrytím rozdielu splinu 4 vs. 7 bodov):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (prózový
rozbor: `…/nan-compress-xcoord.md`).

**Príklad merania fontových metrík (historické — FreeType vs. odhad).**
Natívny Graphviz, keď beží so skutočným textovým pluginom (nie s bezhlavým
orákulom použitým prieskumom parity), meria text posunmi glyfov FreeType/libgd.
`EstimateTextMeasurer` v porte nereplikuje rasterizér glyfov. Pri väčšine reťazcov
sa obe zhodujú presne; pri niektorých sa líšia o zlomok bodu. Zmeraný príklad — Times-Roman 14 pt, reťazec
`"/home/ek/work/src/lefty/lefty.c"` (31 znakov):

| | šírka |
|---|---|
| natívne C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (odhad) | 176.75 pt |
| rozdiel | **+0.75 pt (+0.43%)** |

Druhý riadok popisku toho istého uzla, `"93736-32246"`, sa zmeral **identicky**
(96.00 pt na oboch stranách) — chyba závisí od reťazca a hromadí sa po jednotlivých glyfoch,
nie je to rovnomerný mierkový faktor. Tento rozdiel FreeType vs. odhad je skutočný, ale
**nie je** tým, čo meria prieskum parity (obe strany používajú `estimate`); záležal by
iba vtedy, keby sa výstup @knowvah/dot-engine porovnával so
skutočným vykreslením v C so skutočným fontom mimo tohto prieskumu.

**Následný efekt na bývalú odchýlku `proc3d` (historické).** Šírka popisku
určuje veľkosť uzla, ktorá určuje rozloženie:

1. Širší popisok → o niečo širší rámček uzla (pri uzle typu *elipsa* sa šírka
   ďalej násobí √2, takže +0.75 pt textu → +0.53 pt polovičnej šírky).
2. Polovičné šírky uzlov určujú ľavo-pravé separačné obmedzenia sieťového simplexu
   pre súradnicu x; tieto obmedzenia sa zaokrúhľujú `ROUND()` na
   celé čísla, takže podpixelová zmena šírky môže prevážiť obmedzenie z *N* na
   *N+1*.
3. Sieťový simplex potom zvolí iné — ale rovnako optimálne —
   celočíselné priradenie x, čím posunie niektoré polohy x uzlov o 1–2 jednotky.

Pre `proc3d.gv` mimo korpusu (`graphs/directed/proc3d.gv`, ~2620 pt, nie člen
prieskumu parity) to vyvolalo rozdiel **≤ 3.55 pt** v rozsahu x
(**0.13%**), prekrytý nižšie — **zelená = natívny C `dot` (golden), červená =
@knowvah/dot-engine (naše)**:

![Prekrytie proc3d golden vs. naše: zelená = C, červená = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Pri priblížení sa lem objavoval takmer výlučne na dlhých ovalových
popiskoch s cestami k súborom:

![Prekrytie proc3d priblížené na široké ovály s popiskami ciest: zelená = C, červená = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — natívny `dot` | Naše — @knowvah/dot-engine |
|---|---|
| ![proc3d vykreslený cez C Graphviz](/img/proc3d-golden.svg) | ![proc3d vykreslený cez @knowvah/dot-engine](/img/proc3d-ours.svg) |

Samostatný rozbor (koreňová príčina, čísla po jednotlivých metrikách, príkaz na reprodukciu)
je na vlastnej stránke:
[**proc3d — kanonická odchýlka A2 vo fontových metrikách (historická)**](/sk/divergences-proc3d-a2).
Táto stránka opisuje vyriešenú odchýlku na vstupe mimo korpusu; súčasné
varianty `proc3d` z korpusu sú zhodné.

**Prečo to bolo vtedy akceptované.** Zhoda posunov jednotlivých glyfov FreeType
bajt po bajte pre každý font a reťazec by si vyžadovala replikovať jeho
tabuľky metrík, hinting a zaokrúhľovanie — veľké, krehké a stále
nezaručene presné. Merač textu je zdieľaná primitíva: každý popisok
v korpuse ňou prechádza, takže oprava zameraná na jeden reťazec riskovala regresiu
iných kvôli nepostrehnuteľnému prínosu.
:::

### A3. Rozhodovanie remízy pri `hypot` vo vedení splinov (`dot`) — UZAVRETÉ {#a3-hypot-tie-break-in-spline-routing-dot}

**Stav (2026-10-12): uzavreté.** Žiadne id korpusu už nie je akceptované pod touto
triedou; oddiel je ponechaný ako historická dokumentácia mechanizmu. Niekdajší
členovia (`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`,
`graphs-decorate`, `2371`) sú všetci **`conformant`** v novom prechode
(`test/corpus/parity-probe.json`).

**Mechanizmus a čo ho uzavrelo.** Fitter splinov (`Proutespline` -> `findMaxDev`,
`src/pathplan/route.ts`) rozdelí preloženú bézierovu krivku vo vnútornom bode
trasy s maximálnou odchýlkou. V geometricky symetrickom kanáli sa odchýlky kandidátov
líšia o ~1 ULP, takže víťaza určí posledný bit aritmetiky. Portu bola pripísaná
neredukovateľná medzera („`hypot` od Apple sa nezhoduje so žiadnym prenosným
`hypot`“) a kompenzoval ju tolerantným rozhodovaním remízy ekvivariantným voči
posunu. Toto pripísanie bolo vyvrátené: remízu určuje *presná* aritmetika C, ktorú
možno reprodukovať. Commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) ju portoval:
`hypot` z libm pre vzdialenosť (`route.c:448`), striktné porovnanie `>` z C
(`route.c:139`) a zlučovanie `fp-contract` v clangu pri vyhodnotení bézierovej krivky
(`route.c:137-138`), determinanty `mkspline` (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) a `B23` (494). Tolerantné rozhodovanie remízy
je preč; uzol `241_0` je pripnutý v smerovacom rámci C, pretože C nie je
ekvivariantné voči posunu pri takýchto remízach. Tým sa uzavreli `2368`, `2371`,
`2413_1`, `2413_2`, `graphs-b100`, `graphs-b104` a `graphs-decorate`. V graphviz 16.1.1 sa `2368` znova rozchádzal z nesúvisiaceho dôvodu, kvôli zmene `flat_reorder` v natívnej verzii ([#158](#pending-16-1-1-ports)); teraz je znova conformant, keďže je zmena naportovaná.

`241_1` nebola remíza `hypot`: uzavrel ju `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
zoskupí každú susednú plochú hranu zdieľajúcu hlavnú hranu do jedného volania
`make_flat_adj_edges` a skúša porty v celej skupine, takže súrodenec bez portu
hrany s portom sa vedie cez pomocný graf. Port rozdelil skupinu podľa prítomnosti
portu a súrodenca viedol cez `makeSimpleFlat`, ktorého orezanie dopadne do iného
bodu `bezier_clip` (54.28 oproti natívnemu 54.46).

Obe opravy boli overené novými prechodmi korpusu bez regresií
(riadky žurnálu „T5 land“ a „T6 land“,
`plans/plantuml-tracker-2/decision-journal.md`).

**Dôkaz pred opravou (historický).** `2368` bol referenčným členom.
Jeho oblúk `376->76` sa rozdelil k opačnému rohu než v C; graf a
cesty tohto oblúka z C a z portu spred opravy sú ponechané pre záznam.

::: details Definícia grafu (`2368.dot`)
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


### A4. Orákulum v uznanom pokazenom stave (rodina init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Od graphviz 16.1.2 orákulum pre túto rodinu nezapíše nič.** `dot` teraz
> preskočí vykreslenie, keď rozloženie hlási chybu, takže `1581`, `1939`, `2470`,
> `2471`, `2796`, `2825` a `graphs-structs` sú v prieskume chyby orákula,
> nie riadky conformant ani diverged; `1435` sa to netýka. Port ich stále vykresľuje
> tak, ako je opísané nižšie. Pozri [preskočenie vykreslenia v 16.1.2](#render-skip-16-1-2). Text
> nižšie opisuje stav do graphviz 16.1.1.

**Dotknuté (prechod graphviz 16.1):** `1435` (structural-match, maxΔ 0.39 na
jednom riadiacom bode splinu; oproti orákulu 15.x to bolo 503 — pokles nebol
bisekovaný) a `1581` (diverged: počet potomkov najvyššej úrovne 39 oproti 22, maxΔ 0). Členovia
rodiny `1939` a `2825` sú **conformant** a nemajú záznam, a `2470`
a `graphs-structs` sa k nim pridali 2026-07-11 (obe sa zrútili na conformant
po pristátí opráv ortho adjacency-spill/chancmpid, fmadd `polylineMidpoint` a
half-even zaokrúhľovania remíz — port teraz reprodukuje výstup obnovy orákula
presne, vrátane identických stratených hrán); ich
akceptačné záznamy sú vyradené. **`2796` a `2471` sa k nim pridali
vo verzii graphviz 16.1** (oba `conformant` v novom prechode, akceptačné záznamy
vyradené): port a orákulum 16.1 sa teraz zhodujú vo výstupe obnovy `init_rank`
vrátane stratených hrán. Príčina nebola izolovaná bisekciou (kandidátmi sú
portácia dotgen 16.1 `3cfbf55c` a oprava spotreby stratených hrán `5b6b9bfc`);
opis `init_rank` nižšie sa ponecháva ako mechanizmus triedy a obe id sú prechodom
parity pripnuté ako conformant.

`1581` a `2825` boli prípady obnovy po páde (misia fix-element-count-bucket):
vstupy z fuzzera/degenerované vstupy, kde upstreamové testy tvrdia **iba**,
že dot nespadne (`test_1581`: žiadne porušenie ASan; `test_2825`: žiadny
pád, keď `rebuild_vlists` vráti -1). C narazí na interné `Error:`
(`install_in_rank` / `rebuild_vlists: lead is null`) a jeho obnova
zahodí obsah rozloženia; port dospeje k **identickým rozhodnutiam o vymazaní
rankset** (parita varovaní overená: rovnaké názvy uzlov/grafov vo
varovaniach „already in a rankset“ z `mark_clusters`, cluster.c:317-320).

`2825` je teraz úplne uzavreté. Misia fix-2825-rebuild-vlists (po 1581)
najprv uzavrela medzeru o jednu vrstvu: port dosiahne *presný* interný stav chyby C
— bajt po bajte identický stderr vrátane poradia správ
(`Error: rebuild_vlists: lead is null for rank 1`, potom bezpredponové
pokračovanie `agerr(AGPREV, ...)` `concentrate=true may not work
correctly.`) — pričom `dotLayoutPipeline` správne šíri zlyhanie
`dot_position` tak, že preskočí `dot_splines`/`dotneato_postprocess`,
čo zodpovedá `dotLayout` v C (`if (r != 0) return r;` po `dot_position`,
dotinit.c:322-325). Nadväzujúci krok (časť 2) potom uzavrel zostávajúcu
medzeru vo vrstve vykresľovania: `emit_node` v C podmieňuje každý uzol cez `node_in_box(n,
job->clip)` (emit.c:1806-1809) a na tejto ceste prerušenia je `job->clip`
degenerovaný, pretože `GD_bb` nikdy nenastavil `set_aspect` (vnútri
preskočeného chvosta `dot_position`) — takže C vydá *nula* uzlov, iba (tiež
degenerované) rámce klastrov. Port portoval tú istú bránu `node_in_box`
(`src/gvc/device.ts:renderNode`, s použitím `job.bb`/`job.pad` ako
ekvivalentu jednej stránky pre `job->clip`) a prestal prepočítavať
hodnoverný bbox z živých polôh uzlov, keď `g.info.bb` nie je nastavené
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` doslovne, zrkadliac
`gvc->bb = GD_bb(g)` z `init_gvc`, emit.c:3272) — každý modul rozloženia
už nastavuje `g.info.bb` sám pred spustením `render()` na každej ceste bez prerušenia,
takže je to na zdravých grafoch bajt po bajte identické a mení výstup
iba na tejto ceste prerušenia. `2825` je teraz `conformant` (výstup so 4 elementmi,
bajt po bajte identický s orákulom). Úplnú stopu mechanizmu
oboch častí nájdete v `.agent-notes/2825-rebuild-vlists-abort.md`. `1581` sa do
nekonzistentného stavu vôbec nedostane (*iná* upstreamová chyba
okna klastra, nie `rebuild_vlists`), takže rozloží svoj prežívajúci graf celý —
táto medzera zostáva otvorená. Výstup orákula
pre `1581` je odpad z obnovy bez upstreamom definovanej sémantiky. Dôkazy:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). Pri
každom z týchto vstupov je pokazené **orákulum v C**, podľa vlastných slov
graphviz: `2471`, `1939` a `1435` sú
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
upstream (issues
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), por.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); jediný pokus
o opravu, [draft MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
zostáva nezlúčeným konceptom (naposledy upravený 2026-03-20). `graphs-structs` je
prastará trieda straty vedenia záznamových uzlov (#102/#242/#274/#1323), ktorú
stabilný graphviz 15.0.0 vykresľuje správne — regresia orákula vo vývojárskom builde.

**Čo robí C.** Pri členoch `init_rank` (`2796`, `2471`, `1939`)
pomocný graf súradníc x v natívnom dot uzatvára orientovaný cyklus cez
hrany obmedzení stien klastrov; jeho
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
nedokáže prejsť každý uzol, vypíše `Error: trouble in init_rank` a
rozloženie pokračuje z tohto stavu obnovy — pri `2471`/`2796` končí
odpadom z triangulácie `Pshortestpath` a stratenými hranami. Pri `1435` a
`graphs-structs` je pokazenou fázou samotný pathplan (slepé uličky triangulácie
orezávaním uší; stratená hrana portu záznamu).

**Vstupy overené, potom urobené vernými (toto je nosná časť).**
Misia `verify-oracle-bug-family`
([zadanie](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
vypísala graf obmedzení, ktorý obe strany podávajú sieťovému simplexu, riadok po riadku,
pre každého člena rodiny — a zistila, že skoršie „čisté“ správanie portu pri
tejto rodine pochádzalo zo **štyroch skutočných chýb portu**, všetky opravené:

1. `flatEdges` preskakoval volanie
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   z C, čím nechával okná radov klastrov zastarané po vložení vnodov
   plochých popiskov (samo toto spôsobilo, že port stratil pri `2471` **9** hrán, kde C
   stratí 6).
2. Penalizácia hrán s rovnakým `group` sa uplatňovala na slučky namiesto
   koncových bodov s rovnakou neprázdnou skupinou
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` používal hodnotu `_WIN32` z C, 100; platforma orákula používa 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Slepá ulička triangulácie prerušila `Pshortestpath` namiesto postupu C
   upozorni-a-pokračuj + záložná priama čiara
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Po oprave sú výpisy obmedzení NS tejto rodiny **riadok po riadku identické** s C
(253 volaní rank2 pri `2471`; všetky volania pri `1939`/`1435`/`graphs-structs`)
a port nasleduje C cez uznanú pokazenú obnovu: rovnaké
stratené hrany (`3->16` pri 2796; identických 6 pri 2471), rovnaké stromy elementov.
`1939` sa stal plne conformant. Zvyškové číselné rozdiely (a odlišný odpad pathplan
pri 1435) sú správanie *vnútri* stavu obnovy, ktoré politika
projektu zámerne nenaháňa.

**`2723` (segfault; pripnuté, nenaháňané).** Natívny `dot` spadne so segfaultom (exit 139)
na `tests/2723.dot` (neorientovaný, skupiny `rank=same`, označené hrany), takže C nemá
žiadny výstup, s ktorým by sa dalo zhodovať. Upstreamový
[issue #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) je otvorený a
`tests/test_regression.py:test_2723` je `xfail`. Port vyhodí
`InternalError` (`INTERNAL_ERROR`, s príčinou `TypeError` z
`src/layout/dot/flat.ts:flatLabelYpos`, kde je `rank[r-1]` nedefinované). Bez
správneho orákula zostáva čestné zlyhanie a port sa nemení;
`src/layout/dot/flat-2723.test.ts` ho pripína. Ak upstream problém opraví, aktualizujte
ten test.

**Poznámka k politike.** Skoršie stanovisko A4 („port spĺňa očakávania
issue; nereplikovať“) vychádzalo z presvedčenia, že acyklický pomocný graf portu
pochádzal z neškodného lokálneho variantu. Nepochádzal — pochádzal
z chyby (1), ktorá preukázateľne zle umiestnila `2471`. Vernosť zdroju v C
zvíťazila: port teraz reprodukuje uznané pokazené výsledky C z
overene identických vstupov a každý záznam tu by sa mal **znovu zmerať,
keď upstream opraví zodpovedajúci issue** (výstup orákula
sa zmení; očakávajte, že tieto id sa pri tom upgrade rozsvietia ako regresie — to
je zámer, nie hniloba).

**Dôkazy.** Stránky porovnania po jednotlivých id (vykreslenia vedľa seba + záznamy
dôkazov):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(základ pred opravou je zachovaný v
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnostické artefakty: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Neplatné vstupné bajty (reprezentácia kódovania) {#a5-invalid-input-bytes-encoding-representation}

**Dotknuté:** `1367` (diverged, maxΔ 0 — presne jeden štrukturálny rozdiel).

**V čom sa líši.** Vstupný súbor obsahuje holý koncový bajt UTF-8 (`0x80`)
v názve uzla. C zaobchádza s holými koncovými bajtmi 0x80–0xBF ako s „platnými
znakmi reprezentujúcimi seba samých“ (`lib/common/utils.c:1200-1207`, bez
varovania) a text `<title>` s názvom uzla úplne obchádza konverziu znakovej sady
(bajty `agnameof` tečú priamo do `gvputs_xml`). SVG z orákula teda
obsahuje surový bajt a **nie je platným UTF-8** napriek deklarovanému
kódovaniu. Port dekóduje vstup s neplatným UTF-8 záložným režimom latin1
(`0x80 → U+0080`) a vydáva správne tvarované UTF-8 (`\xc2\x80`).

**Prečo akceptované.** Hranicou I/O portu sú reťazce JS (knižnica pre prehliadač).
Surový neplatný bajt nemôže prejsť okružnou cestou cez návratovú hodnotu typu reťazec
z `renderSvg`; zhoda s C bajt po bajte by znamenala poškodenie kódovania výstupu pre
každého spotrebiteľa. Záložný režim latin1 zrkadlí vlastnú sémantiku obnovy C
„spracované ako Latin-1“ (`utils.c:1249`). Je to obmedzenie pod kódom —
vrstvou reprezentácie — nie prenosné správanie, ktoré sme odmietli portovať.
Všetko ostatné v 1367 je conformant: počty elementov (23 polyline /
103 text / 44 polygon / 24 path) a všetky súradnice sa zhodujú po oprave
decorate (T6).

**To isté platí pre varovania HTML `SIDES`.** `sidesfn` (`lib/common/htmllex.c`)
varuje raz pre každý bajt hodnoty, ktorý nie je `l`, `t`, `r` ani `b`. Bajt vypíše
cez `%c` a jeho znamienkovú hodnotu `char` cez `%d`. Pri písmene mimo ASCII (`é` je
`0xC3 0xA9`) natívna verzia zapíše dva osamotené bajty, takže ani jej stderr nie je
platné UTF-8. Port vypíše tie isté dve varovania s rovnakými číslami (`-61`, `-87`).
Keďže jeho varovania sú reťazce JS, zobrazí každý bajt ako znak s týmto kódovým
bodom Latin-1 (`Ã`, `©`).

**To isté platí pre niektoré číselné odkazy na znaky v popisoch.** `htmlEntityUTF8` (`lib/common/utils.c`) zapisuje hodnotu odkazu sám ako jeden až tri bajty. Pre `&#127;`, `&#2047;`, náhradný znak (`&#55296;` až `&#57343;`) a každú hodnotu nad `0xFFFF` (`&#128512;` dáva `FF 98 80`) tieto bajty nie sú platné UTF-8 a natívna verzia ich zapíše tak, ako sú. Port zapíše znak, ktorý odkaz pomenúva. Šírka textu sa odhaduje po bajtoch, takže sa môže líšiť aj šírka popisu. Popisov HTML sa to netýka: expat ich odkazy dekóduje na platné UTF-8.

**Dôkazy.**
stránka porovnania
[`1367`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(vykreslenie vedľa seba + záznam dôkazov).

---

### A6. Pretečenie plátna typu `unsigned int` pri degenerovanom vstupe {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Dotknuté:** žiadne. sfdp `2556` (rozloženie NaN) sa od [#208](https://github.com/knowvah/dot-engine/issues/208) zhoduje s natívnym; pozri [A6b](#a6b-degenerate-nan-layout). `1314`
— vstup odvodený z fuzzera (`fontsize="991836031967s8"`), ktorého absurdná veľkosť
písma nafúkne výkres na ~2.75e11 pt — je vo verzii graphviz 16.1 **conformant** a jeho
akceptácia je vyradená: port teraz zužuje veľkosť stránky tak, ako to robí
natívna konverzia `ROUND` (`47f3165d`), a zostavuje orezanie stránky v poradí
`setup_page` (`da6c4a53`). Odseky o mechanizme nižšie
opisujú pôvodný rozdiel.

**Čo sa deje.** C ukladá `job->width` / `job->height` ako **`unsigned int`**
(`gvcjob.h:327-328`). `ROUND(...)` obrovskej veľkosti v bodoch (`emit.c:1249-1250`)
pretečie 32 bitov a obalí sa modulo 2³² a backend SVG ho vydá cez
**znamienkové** `%d` (`gvrender_core_svg.c:258-259`) — takže C vytlačí
`height="-425618343"`. Port ponecháva matematicky konzistentnú (neobalenú)
hodnotu. Každá ďalšia hodnota — `cx/cy/rx/ry` elipsy uzla, koreňový `translate`,
polygón, `font-size` textu — je bajt po bajte identická; líši sa iba
width/height najvyššej úrovne `<svg>`.

**Prečo sa tým nenaháňame.** Replikovať 32-bitové celočíselné pretečenie z C nie je
správanie rozloženia, ktoré by stálo za portovanie, a vstup je degenerovaný. Vrátime sa k tomu, ak upstream
pretečenie opraví (napr. rozšíri pole alebo obmedzí veľkosť).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Degenerované rozloženie NaN (`sfdp`, patologické `repulsiveforce`) — UZAVRETÉ {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Stav (2026-11-30): uzavreté.** `2556` sa od
[#208](https://github.com/knowvah/dot-engine/issues/208) zhoduje s natívnym vo
formátoch `plain`, `plain-ext`, `dot`, `xdot`, `svg` a `json` a jeho akceptácia je
vyradená. Oddiel je ponechaný ako historická dokumentácia.

**Trieda.** `repulsiveforce=100` (⇒ odpudivá sila používa `pow(dist, 101)`)
privedie pružinovo-elektrický solver k **NaN v oboch moduloch**. Samotné natívne
orákulum vydáva všetky polohy uzlov a hrán ako `nan` a degenerovaný ohraničujúci
rámec. Líšilo sa len to, ako každá strana toto rozloženie zapísala.

**Mechanizmus.** Tento oddiel predtým tvrdil, že C zaokrúhľuje `NaN` na `int`. To
bolo nesprávne. `compute_bb` začína svoj rámec na `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) a rozširuje ho pomocou
`fmin` / `fmax` (`expandbp` a `expandbbf`, `lib/common/geomprocs.h:45-66`), ktoré
vrátia druhý operand, ak je jeden NaN. Do rámca nevstúpi žiadny rámec uzla ani bod
splinu, takže si ponechá počiatočné hodnoty a posun o ľavý dolný roh dáva
`bb="0,0,-4.295e+09,-4.295e+09"`. Port začínal na ±Infinity, rozširoval rámec
pomocou `Math.min` / `Math.max` (ktoré vracajú NaN) a vrátil sa k nulovému rámcu.

**Uzavreté ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Obe kópie
`compute_bb` v porte používajú počiatočné hodnoty z C a `fmin` / `fmax` a pri
štítkoch porovnávajú tak, ako to robí `addLabelBB` (`src/common/compute-bb.ts`);
`plain` tlačí `nan`, `inf` a `-0` tak, ako to robí `%.5g` v C
(`lib/common/output.c:71`). Kresliace operácie hrán, ktoré tento oddiel tiež
uvádzal, sa už v čase začiatku #208 nelíšili: `xdot` sa líšil len v `bb` a v
polygóne pozadia. Rovnaká zmena dáva natívne rozloženie NaN pre neato `mode=sgd`,
keď dva uzly člena splývajú (`lib/neatogen/sgd.c:223-225` nemá test nuly; port
člen predtým preskakoval).
Jeden rozdiel pri takomto rozložení zostáva otvorený a nie je akceptovaný: keď je
každý bod hrany s popisom NaN, natív sa preruší v `polylineMidpoint`
(`lib/common/splines.c:1224`) a port vráti výstup
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Opravy portu, vďaka ktorým sa to dalo dosiahnuť (nie odohnané — skutočné chyby).** Predtým
port nedokázal dosiahnuť ani degenerovaný stav: (1) `armPow`
(`src/common/arm-pow.ts`) vyhadzoval výnimku pri každom argumente mimo rýchlej cesty; teraz portuje
úplnú vetvu osobitných prípadov z ARM `pow.c`, takže `pow(NaN, y) = NaN` ako v libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) sa donekonečna točil pri riadiacich bodoch NaN,
pretože jeho test konvergencie bol naivnou negáciou `while (ABS > .5)` z C
(ekvivalentnou pre konečné hodnoty, nie pre NaN); teraz presne zrkadlí C a
na NaN skončí. Obe sú verné C a týkajú sa iba vstupov s NaN.

---

### A7. Hranica zaokrúhlenia steny boxu pri `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Dotknuté:** `graphs-honda-tokoro` a (pridané 2026-07-28, nové vo vesmíre 905
položiek) jeho súrodenec z `graphs/directed/`, `tree-graphs-directed-honda-tokoro`
(oba structural-match, maxΔ ≈ 1 pt na jedinej hrane `n012->n011`). Súrodenec
sa líši iba atribútmi `samearrowhead`, ktoré sa vedenia tejto dvojice nedotýkajú —
jeho geometria `n012->n011` je bajt po bajte identická s akceptovaným id na
strane portu aj orákula, takže nižšie uvedený mechanizmus platí doslovne.

**V čom sa líši.** Stena boxu koridoru hlavy v `maximal_bbox` pristane na internom
x=90 v C oproti x=89 v porte pri zdieľanom porte `samehead` dvoch
paralelných hrán `n012->n011`. Konštrukcia zdieľaného portu (`buildSharedPort`) a
zoskupenie paralelných hrán sú obe bajt po bajte zhodné s C; rozdiel 1 px je čisto
artefakt hranice zaokrúhlenia `round()` — ~1e-14 upstreamového šumu pohyblivej desatinnej čiarky
prevalí hodnotu ležiacu presne na hranici `.5` na susedné celé číslo.
Vzorec `maximal_bbox` v porte už presne zrkadlí C.

**Prečo sa tým nenaháňame.** `round()` je primitíva, ktorou prechádza každá vedená hrana
v korpuse; doťahovanie správania jej hranice kvôli tomuto jedinému prípadu je
riziko regresie naprieč korpusom za 1 px na 2 hranách — rovnaké obmedzenie zdieľanej primitívy
ako pri zaokrúhľovaní obalu riadiacich bodov uvedenom v
`bbox-class-control-hull-vs-curve`. Úplná diagnostika:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. Zaokrúhľovanie `fp-contract`/FMA vs. striktné IEEE (`dot`) — UZAVRETÉ {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Stav (2026-10-12): uzavreté.** Žiadne id korpusu už nie je akceptované pod touto
triedou; oddiel je ponechaný ako historická dokumentácia. Oba známe prípady sú
**`conformant`**: `2620` (2026-07-11) a `2646` (2026-10-12).

**Rozhodnuté na každom mieste (2026-12-13, #336).** Výstup kompilátora samotného orákula
vymenúva každé násobenie so sčítaním, ktoré clang kontrahuje. Pre každé z nich vo
funkcii C, ktorú port má, uvádza evidencia
(`plans/issue-336-fma-contraction/harness/ledger/`), čo port robí: zlučuje ho cez
`fma()` (`src/common/fma.ts`), necháva ho obyčajné, pretože súčin je presný, alebo ho
necháva nezlúčené tam, kde tak robí vektorová hlavná slučka orákula. Volania
`fmin`/`fmax` idú cez `src/common/libm-fminmax.ts`. `poly_init` sa zlučoval už pred
#336. Nasledujúci text je história.

**Trieda.** clang na arm64 kompiluje binárku orákula s `-ffp-contract=on`,
čím spája vybrané postupnosti násobenia a sčítania do jednotlivých inštrukcií FMA; port
beží na V8, ktorý vykonáva striktné zaokrúhľovanie IEEE-754. Pri bitovo
identických vstupoch sa obe líšia o 1-2 ULP v každom výraze, ktorý sa kompilátor
rozhodol zlúčiť. Známe boli dva prípady, na dvoch rôznych miestach, s dvoma
rôznymi zosilňovacími mechanizmami:

- **2646** — ULP vznikol vnútri kubického riešenia `points2coeff`/`solve3`
  v `Proutespline` a priamo preklopil počet koreňov fittera splinov.
- **2620** — ULP vznikol v slučke rozsahu vrcholov polygónu v `poly_init`
  (určovanie veľkosti uzlov) a nadväzne ho zosilnilo verné celočíselné orezávanie po každom relax
  v `ortho` na preklopenie remízy rovnako nákladných koridorov bludiska.

**Uzavreté: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Tri dlhé úseky hrán v režime smode (`edge2575`, `edge3905`,
`edge15467`) končia na stene bariéry s rovnobežnou dotyčnicou, takže
priesečníková kubika v `splinefits` má takmer dvojnásobný koreň. `points2coeff`
tú kubiku zostavuje cez katastrofické krátenie; orákulum zlučuje
`route.c:397-398` a `solvers.c:43`, takže port so striktným IEEE dostal iný počet
koreňov v `solve3`, falošné pretnutie a jedno zbytočné polovičenie `a` (maxΔ
42.09). Skorší záver, že išlo o neredukovateľný jav („softvérová emulácia FMA
v celom fitteri splinov“, s vyvrátenou čiastočnou opravou), bol vyvrátený: miesta zlučovania
sú konečné a vymenovateľné. Port teraz zrkadlí každé zlúčenie v
`points2coeff` (`route.c:397-398`), `splineintersectsline` (371-372, 374,
360-361, 383-384), `solve3` (`solvers.c:41, 43, 46`) a jeho inlinovanom `solve2`
(80, 85) a `solve3`/`solve2`/`solve1` sú znovu portované do tvaru C. Všetkých 42 432
zachytených volaní `Proutespline` pre `2646` je bitovo identických s orákulom (riadok
žurnálu „T7 land“). Pôvodná diagnóza (stále platná pre mechanizmus):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Dotknuté (historické):** `2620` (bolo structural-match, maxΔ 585; 423 rozdielov
na 24 cestách hrán + 22 šípkach). **Zrútilo sa na conformant 2026-07-11**:
verný port prelievania vyrovnávacej pamäte susednosti `sgraph` + obojsmerného
obsahovania `chancmpid` (pozri `.agent-notes/ortho-maze-circo-rca.md`) odstránil
odchýlku; akceptačný záznam je vyradený a tento oddiel sa ponecháva ako
dokumentácia triedy A8.

**V čom sa líši.** Pipeline `ortho` (`splines=ortho`) je bajt po bajte zhodná
s C pri identických vstupoch — dokázané vstreknutím presného vstupu bludiska z C
(súradnice, `xsize`/`ysize`) do fázy ortho v porte: 378/378 vedených
segmentov vyjde bajt po bajte identických, takže nič v `src/ortho` nie je chybné.
Skutočná odchýlka je 1-2 ULP vo *vstupe* bludiska: `ysize` uzla (a pri
akumulácii v rámci radu `ND_coord.y`) vypočítané v slučke rozsahu vrcholov
polygónu v `poly_init` z C (`shapes.c`), ktorá pod
`-ffp-contract=on` zlučuje `R.x += sidelength*cosx` do FMA, ktorý je o ~1
ULP väčší než striktná aritmetika IEEE v porte (obe strany implementujú
aritmeticky identický výraz). `2620` má 173 polygónových uzlov s
necelou šírkou; všetky vykazujú C ≥ port o 1-2 ULP. Toto ULP zosilňuje — nie
zavádza — relax Dijkstru v `ortho`, ktorý verne orezáva svoju
bežiacu vzdialenosť po každom kroku (`sgraph.c:165`, v porte zrkadlené ako
`Math.trunc`) nad váhami odvodenými zo surových rozsahov buniek
(`maze.c:257`). Geometria posunutá o ULP preklopí remízu rovnako nákladných koridorov
pri 4 vedených hranách (cesty + ich šípky); zvyšné rozdiely sú
následné prečíslovanie ±1 stopy z týchto 4 preklopení.

**Prečo to bolo vtedy akceptované (doložené kontrolovaným pokusom; história).** Samostatný
nástroj v C meniaci iba `-ffp-contract` reprodukoval obe strany na
odchýlenom vrchole šesťuholníka: `-ffp-contract=on` → `310.29250168188713`
(zodpovedá orákulu), `-ffp-contract=off` → `310.29250168188707` (zodpovedá
portu), pričom odchylná operácia bola izolovaná na vrchol `i=3`
(`R.x=-0.50000000000000011` zlúčené vs. `-0.5` nezlúčené). Druhý
pokus s injekciou vstupu (jediná premenná: vstupné hodnoty ortho) potvrdil
zosilňovač: podanie presných `coord`/`xsize`/`ysize` z C vlastnému `orthoEdges` portu
zredukuje všetky 4 odchýlky koridorov na 0 — kód ortho nemá
chybu, je len citlivý (ako aj vedenie podľa nákladov bludiska v samotnom C) na posun
vstupu o 1-2 ULP.
Vtedy to bolo akceptované ako artefakt kompilácie; teraz to port zlučuje tiež.
Úplná diagnostika: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Emulovaná výnimka (neakceptovaná): `triang.c:ccw`.** Jedno miesto
zlučovania JE reprodukované bit po bite namiesto akceptovania: `ccw` z pathplan
sa kompiluje na `fnmul`+`fmadd` (presný prvý súčin − zaokrúhlený druhý), takže
bod dotazu bitovo rovný koncovému bodu úsečky testuje ISCW/ISCCW namiesto
ISON. `shortest.c:pointintri` potom odmietne koncové body vo vrcholoch polygónu
(„destination point not in any triangle“) a `makeMultiSpline` sa vráti
k obyčajnému vedeniu pre každý zlúčený 2-cyklus — veľké, diskrétne
správanie naprieč korpusom, ktoré musí port zodpovedať. Na rozdiel od miest
`solve3`/`poly_init` vyššie (hlboko vnútri skompilovaných výrazových stromov, oprava
vyvrátená) je `ccw` jedna samostatná skompilovaná funkcia s čistou sémantikou, takže
ju `src/pathplan/triang.ts` emuluje: rýchla cesta s obyčajnými double s
konzervatívnou hranicou chyby tam, kde sa znamienka obyčajného a zlúčeného výpočtu preukázateľne zhodujú, a
presná cesta Dekkerovho súčinu + dyadického BigInt pre prípady blízke nule.

---

### A9. Trigonometria libm o 1 ULP → preklopenie kokruhovej remízy CDT (multispline `circo`/`twopi`) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Trieda.** `Math.sin`/`Math.cos` vo V8 nie sú bitovo identické s `sin`/`cos`
z libm od Apple (dokázané: nesúlad 1 ULP pri `2π·4.5/8`, jednom z ôsmich
uhlov rohov obstrukcie v tvare elipsy). Zaokrúhľovanie goniometrických funkcií vo V8 závisí aj od procesora a verzie Node: pri tomto uhle vracajú Node 22–26 na arm64 hodnotu o 1 ULP vedľa, zatiaľ čo Node 26 na x64 a Node 20 na arm64 vracajú správne zaokrúhlenú. Prechody a RCA v tomto registri bežali popri orákule na jeho hostiteľovi macOS arm64. Rohy opísaného 8-uholníka z `makeObstacle`
zdedia toto ULP, takže vstupné súradnice trojuholníkového smerovača sa líšia
od súradníc orákula o ≤6e-14. Symetrické rozloženia (uzly rovnakej veľkosti v rade/kruhu) robia
štvoruholníky smerovača **presne kokruhovými** v reálnej aritmetike, takže presný
predikát incircle sedí na ostrí noža: vstupné ULP preklopí jeho znamienko,
uhlopriečka ohraničenej Delaunayovej triangulácie sa preklopí a polygón koridoru, ktorý v orákule zlyhá
v `Pshortestpath` („destination point not in any triangle“ →
záloha na obyčajný spline), v porte uspeje (alebo naopak). Výsledné
spliny sa líšia o ~0.2–0.5pt. Súrodenec (teraz uzavretých) **A3**/**A8**: neredukovateľné
obmedzenie prenosnosti pohyblivej desatinnej čiarky pod úrovňou sémantiky zdroja C — zhoda
by si vyžadovala reprodukovať v JS presné zaokrúhľovanie `sin`/`cos` z libm od Apple.

**Nová základňa 16.1.** Geometrii koridoru multisplinu chýbalo zlučovanie FMA z clangu
(radikand rohu elipsy, `mkCtrlPts`, `DIST` = sqrt(fmadd), skalárny súčin
v `line_intersect`); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) ho zrkadlil. `241_0` pri twopi a neato — ktorý táto
trieda pripisovala kokruhovej remíze nižšie — sa stal **conformant**
(akceptácie vyradené) a sfdp `42` sa ukázal bez akejkoľvek remízy (je to
drift A1, pozri [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). `241_0` pri fdp
sa neskôr stal **conformant**, po druhej oprave na strane portu v triangulácii
(poradie vrcholov plôšok po výmene hrany; pozri odsek o fdp nižšie). `241_0` pri circo sa stal **conformant** s `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: na arm64 je `Math.sin(9π/8)` vo V8 o 1 ULP mimo správne zaokrúhlenej
hodnoty libm, čo posúvalo jeden roh každej eliptickej prekážky a preklopilo koridor
(akceptácia vyradená). Port teraz číta všetkých deväť hodnôt rohov z tabuľky libm hostiteľa, takže výsledok už nezávisí od `Math.sin` runtime. `241_0` pri sfdp bol touto istou úlohou znovu diagnostikovaný a
teraz je A1 (pozri odsek o sfdp nižšie).

**Dotknuté:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
po 1–2 rozdieloch polohy popiskov hrán — libm 1-ULP vzniká
v trigonometrii jednotkových vrcholov v `poly_init` (`hypot`/`atan2`/`sin`), posunie vypočítanú
výšku jedného uzla o ULP za hranicu minimálnej veľkosti, na ktorej orákulum
pristane presne, a kaskáduje cez `floor()` pri načítaní R-stromu xlabelov do
jediného preklopenia kandidáta popisku. Oprava so správne zaokrúhleným hypot bola vyskúšaná
a VYVRÁTENÁ: opravila `2343`, ale zregresovala `2168_3`, ktorého určovanie
veľkosti osemuholníka prechádza tým istým volaním, kde hodnota orákula NIE je správne
zaokrúhlená — žiadna deterministická politika hypot sa nezhoduje s orákulom v oboch prípadoch).
`2168_1` pôvodne patril do tejto triedy, ale stal sa
conformant, keď port emuloval fp-contracted `ccw` orákula
(pathplan `triang.ts`): jeho zlyhanie koridoru je riadené odmietnutím koncového bodu vo vrchole
v `pointintri` cez FMA, ktoré port teraz reprodukuje
bit po bite, takže remíza ULP uhlopriečky CDT sa tam už neobjavuje.

**Prečo akceptované (neredukovateľnosť preukázaná kontrolovaným pokusom).** Samotná
CDT je očistená: `mkSurface` v porte je verný port inkrementálneho vkladania
GTS 0.7.6 (`cdt.c`: rozdelenie 1→3 + rekurzívne
`swap_if_in_circle`, hrany obmedzení vytvorené vopred a nevymeniteľné,
vynucovanie obmedzení cez `remove_intersected_*` + `triangulate_polygon`)
a samostatný nástroj v C, ktorý sa linkuje s **reálnou knižnicou GTS** a dostane bitovo presné
vstupy smerovača z portu, reprodukuje triangulačné fazety portu stena po stene
(2168_1: 22/22; 241_0: 185/185). Vyhodnotenie determinantu incircle v presných racionálnych číslach
na dvoch množinách vstupov potvrdzuje preklopenie znamienka (+1 so vstupmi
portu, −1 so vstupmi orákula). Zvyšná premenná — rozdiel
trigonometrie o 1 ULP — bola izolovaná priamym porovnaním bitových vzorov `Math.sin`/`sin`.

**Akceptácia na úrovni stopy modulu (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> **Stopy xdot modulov** twopi/circo
(`parity-twopi.json` / `parity-circo.json`, natívne orákulum `dot -K <engine>
-Txdot`, `test/corpus/engine-walk.ts`, porovnanie sémantických kresliacich operácií pri
±0.01 — pozri `test/golden/compare-xdot.ts`) odhaľujú ten istý mechanizmus
nezávisle od prieskumu SVG pre modul dot citovaného vyššie: twopi `2239` (1
rozdiel kresliacej operácie — preklopenie polohy textu `_ldraw_` popisku hrany, rovnaké
ULP trigonometrie jednotkových vrcholov z `poly_init` kaskádujúce cez reťaz R-stromu xlabelov
cez `floor()`; `2343`, `share-b29` a `windows-b29`, pôvodne akceptované
pod týmto záznamom, boli *opravené* 2026-07-11 vernou kontrakciou fmadd
v `polylineMidpoint` — pozri odsek o rodine b29 nižšie) a circo `241_0` (41
rozdielov kresliacich operácií, Δ≈0.2pt na vedenom beziérovi hrany `1->2` — rovnaké
preklopenie koridoru uhlopriečkou CDT; žurnál rozhodnutí, záznam z 2026-07-10 „CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed“; **vyradené 2026-10-23** — conformant, odkedy port berie `cos`/`sin` z libm
hostiteľa pre osemuholník prekážky, pozri novú základňu 16.1 vyššie). Akceptované na úrovni stopy modulu cez
`test/corpus/accepted-divergences-engines.json`, pripojené do
`PARITY-twopi.md`/`PARITY-circo.md` nástrojom `parity-report.ts` — rovnaké pripojenie,
aké vykonáva `accepted.ts` pre stopu dot v `PARITY-dot.md`.

**circo `2475_2` a `2095_1` — remíza hypot pri kokruhovom closestNode
(opravené).** V jednom komponente s 28 uzlami tohto grafu s 10762 uzlami vyberá
`getRotation` v circo (`circpos.c:73-92`) uzol bloku najbližší k počiatku
rozloženia cez `hypot`, aby určil rotáciu podbloku. Dva kokruhové uzly sú
prakticky rovnako vzdialené; správne zaokrúhlený `Math.hypot` vo V8 a `hypot` z
libm od Apple zaokrúhlia túto vzdialenosť o 2 ULP odlišne, čo preklopí striktné
`<`, vyberie iný uzol a otočí/zrkadlí podblok o ~20° (18 uzlov sa posunie, max.
296.7pt; ostatných 10744 uzlov je bitovo identických, rovnako ako strom blokov,
poradie kruhu a každý `centerAngle`). `2095_1` narážal na tú istú remízu (2197
rozdielov v kresliacich operáciách, tri rigidné rotácie blokov). Oba boli
akceptované do 2026-10-16, keď hľadanie najbližšieho uzla prešlo na bitovo
presný model `hypot` z Apple libm v porte (`src/common/libm-hypot.ts`); teraz
oba vyhovujú. Samostatná reprodukcia: `.agent-notes/circo-2475-590-repro.dot`;
úplná RCA: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP radiálnej súradnice zosilnený R-stromom xlabelov.**
(História od graphviz 16.1.2: `2470` opustilo každý prechod modulov spolu s
[preskočením vykreslenia](#render-skip-16-1-2) a jeho záznamy v registri sú zrušené.
Natívny `twopi` ho stále vykresľuje.)
2470 je graf so 140 hranami, ktorého popisky hrán v HTML `<table>` sa zhlukujú na
takmer zhodných radiálnych kotvách. V rodine neato sa popisky hrán umiestňujú
ako externé popisky chamtivým umiestňovačom xlabelov (`label/xlabels.c`),
ktorý vyberá kandidátny roh s najmenším prekryvom cez R-strom usporiadaný Hilbertovou krivkou.
Spliny a súradnice uzlov v porte sa zhodujú s orákulom v presnosti emisie
(nula rozdielov splinov/uzlov/bbox aj pri 1e-7), ale radiálne
`ND_coord.y` jedného uzla sa líši o ~2 ULP (`sin`/`cos` z libm od Apple vs. `Math` vo V8) — hlboko
pod laťkou zhody, no prekračuje hranicu `floor(pos.y − sz.y/2)`
presne pri 0 v `objplpmks`, čím sa o jednu jednotku preklopí obdĺžnik R-stromu
daného objektu. Zmena poradia Hilbertovej krivky/zoskupenia stromu spôsobí, že `RTreeSearch` odreže
inú vetvu, takže sa ~140 popiskov prichytí k susednému kandidátnemu
rohu (každý rozdiel je pevný krok (+šírka, −výška riadka)). Umiestňovač, poradie objektov,
zaokrúhľovanie obdĺžnikov, `CombineRect` (ktorý verne zrkadlí zvláštnosť min-min z C) a
32-bitový celočíselný Hilbertov kľúč boli každé overené ako verné; odchýlka
je upstreamové ULP radiálnej trigonometrie, neredukovateľné z rovnakého dôvodu
ako twopi `1855`. Akceptované 2026-07-11; úplná RCA:
`.agent-notes/twopi-2470-rca.md` (ktorá tiež dokumentuje, že ranné
„prešlo“ pre toto id bolo artefaktom zastaranej binárky orákula, nie regresiou
portu).

**osage `1855` — rozmazanie fp-contract vo vrcholoch obstrukcií.** Odlišné od záznamu o
radiálnom zrkadle twopi `1855` vyššie: pod osage sú stredy uzlov bitovo presné
voči orákulu a 110 rozdielov kresliacich operácií sú tri hrany vedené
obstrukciami umiestnené na zrkadlovej strane radu uzlov (X bitovo presné, Y zrkadlené).
Vrcholy osemuholníkovej obstrukcie z
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) sa líšia
od C o 3–4 ULP, pretože `-ffp-contract=on` v clangu zlučuje reťazce `a·b±c`
v `ellipse_tangent_slope`/`line_intersection` do FMA s jediným zaokrúhlením,
kým V8 zaokrúhľuje každú operáciu: zlúčené zaokrúhľovanie v C zrúti stĺpec uličky
hodnôt x rohov do jedného bitovo identického double (presne kolineárne),
port ho rozdelí na dve hodnoty vzdialené 1 ULP. To preklopí test dotyčnice
viditeľnosti `clear()` — ulička už nie je blokovaná — čím pribudne ~20
hrán viditeľnosti a Dijkstra vyrieši remízu homotopie hore/dole
na zrkadlovú stranu. Kontrolovaný pokus: vstreknutie presných súradníc
obstrukcií z C do inak nedotknutého portu dáva **nula** odchýlených
hrán, čím sa úplne očisťuje reťaz legálneho usporiadania, viditeľnosti, Dijkstru a splinov;
samotné vstreknutie `cos`/`sin` z libm v C nič nezmení. Akceptované
2026-07-11; úplná RCA: `.agent-notes/osage-spline-family-rca.md`.

**Rodina b29 (twopi, opravené).** Štyri varianty b29 zdieľali jedno ostrie noža: popisok
hrany `EqmtTyp` (`Node14732->Node14731`) sedel na presnej remíze pri výbere strany v
placeLabels, ktorej výsledok závisel od driftu rozloženia twopi o 1 ULP v okolitých
objektoch. S vernou kontrakciou fmadd v `polylineMidpoint` (oprava rodiny states,
2026-07-11) sa kotva popisku v porte stala bitovo identickou s kotvou orákula, a napriek
tomu sa remíza stále rozhodovala opačne pri dvoch zo štyroch variantov (`graphs-b29`,
`linux.i386-b29`), kým ďalšie dva (`share-b29`, `windows-b29`) sa zhodovali — a
akceptovaný rozdiel popisku A9 pre `2343` úplne zmizol. Hranica: 1 kresliaca operácia,
Δ12pt y popisku. Dňa 2026-10-20 sa každé vyhodnotenie Béziera v porte začalo vykonávať
cez jedno zlúčené `bezier()`, tak ako clang kontrahuje `Bezier` z graphvizu
(`e37e72f0`). Tým sa odstránil upstreamový drift: `graphs-b29` a `linux.i386-b29` sa
teraz tiež zhodujú a ich akceptácie sú zrušené. Úplná RCA:
`.agent-notes/twopi-states-rca.md`.

To isté ostrie noža v placeLabels sa objavovalo aj na stope **osage** (akceptované
2026-07-11, úplná RCA: `.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29` a
`share-b29` (po 2 rozdieloch kresliacich operácií — kotva x jedného popisku hrany
dopadne na 878.28 oproti 841.06, umiestnená symetricky okolo bitovo identického stredu
splinu 859.67, t. j. ±polovica šírky popisku; obe varianty sa navzájom zrkadlia) a
`1652` (2 rozdiely kresliacich operácií — dve hrany každá preklopí kotvu jedného popisku
okolo identického stredu, jedna v x a jedna v y, s bitovo identickými splinmi a šípkami;
orákulum sa vykreslí kompletne, takže nejde o známu nespoľahlivosť natívneho timeoutu).
V každom prípade bola geometria hrán bitovo presná a opačne sa rozhodovala iba remíza
pri výbere strany popisku v okolí posunutom o 1 ULP. Zlúčené `bezier()` z 2026-10-20
(`e37e72f0`) odstránilo aj tento drift: všetky tri sa teraz zhodujú, rovnako ako
neakceptovaný osage `2371`, a ich akceptácie sú zrušené.

Stopa osage nesie trojicu `polypoly` (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; akceptované 2026-07-11, úplná RCA v
`.agent-notes/patchwork-tail-rca.md`): jedinou odchylnou operáciou je
holé transcendentné `cos(π+θ)` vo vrchole zdeformovaného štvoruholníka s orientáciou 180 —
`Math.cos` vo V8 je správne zaokrúhlené, kým `cos` z libm od Apple nesie
chybu ±1 ULP závislú od argumentu (takže iba v libm platí `|cos(π+θ)| ≠
|cos(θ)|`); rozdiel veľkosti uzla o 1 ULP vstupuje do `GRID`/`ceil` v pack, prevalí
remízu obvodu a qsort umiestni dva komponenty do baliacich buniek toho druhého —
tuhá výmena celých uzlov bez chyby tvaru či vedenia. Žiadne
deterministické prepísanie nedokáže reprodukovať nesprávne zaokrúhlenú transcendentnú funkciu
z libm, učebnicový tvar A9.

Rovnaký mechanizmus bol potvrdený 2026-07-28 na väčšom súrodencovi
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nové vo
vesmíre 905 položiek; 112 rozdielov kresliacich operácií, iba osage). Odchylnou operáciou
je identické miesto `cos(π+θ)` pre uzol `9004` s 1 ULP — hodnoty `bb.x` z C aj z portu
zodpovedajú pôvodnej RCA bajt po bajte — ale pri tomto vstupe so 76 uzlami
sa šírenie uberá cez `arrayRects` v osage: `acmpf` triedi baliace
bunky podľa surového súčtu `width+height` a šírka o 1 ULP vyššia v libm
spôsobí, že `9004` sa zaradí striktne pred svojich otočených súrodencov `9000/9002/9006`,
kým správne zaokrúhlená hodnota z V8 zanechá presnú 4-člennú remízu, ktorú
nestabilný qsort usporiada inak — iné bunky po riadkoch, výmena `9002`/`9006`
a kaskáda `fmax` šírky stĺpca posunie 8 susedov v x.
Podanie vlastnému `arrayRects` portu veľkostí uzlov z C oproti veľkostiam uzlov z portu
reprodukuje 10 posunutých uzlov z prieskumu s bajt po bajte zhodnými rozdielmi x,
čím sa kauzálny reťazec uzatvára.

Dva ďalšie prípady na úrovni stopy modulu boli rozobrané po koreňovú príčinu a akceptované 2026-07-11
(úplná RCA: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 rozdielov
kresliacich operácií, vtedy pripísaných tej istej kokruhovej remíze incircle v CDT ako
záznam circo vyššie; **vyradené vo verzii graphviz 16.1** — je conformant od
`f66ac638`, takže preklopenie koridoru 14 oproti 8 bodom bolo nezrkadlené zlúčenie
FMA, nie remíza) a circo
`windows-tree` (10 rozdielov kresliacich operácií na jednej hrane vejára — trigonometria umiestnenia v circo
dopadne `node2.y` o jediné ULP nad `node8.y` okolo presne symetrickej
hodnoty 18.0 a výber portu hlavy dyna v `closestSide` preklopí TOP/BOTTOM pri
tejto presnej remíze; polohy uzlov a boxy sú inak bitovo identické s
orákulom; **vyradené 2026-10-18** — zhoduje sa, odkedy DIST2 v porte používa fúzovaný tvar z clangu, ktorý túto presnú väzbu rozhodne rovnako ako C).

**Stopa modulu sfdp — `241_0` (preklasifikované A9 → A1, 2026-10-23).**
<a id="a9-sfdp-fp-ties"></a> Stopa xdot modulu sfdp (`parity-sfdp.json`,
natívne `dot -Ksfdp -Txdot`, ±0.5) tu uvádzala `241_0` ako kokruhovú remízu incircle v CDT.
`fix(T28)` ho znovu diagnostikoval s inštrumentovaným natívnym sfdp:

- `241_0` — 7 rozdielov kresliacich operácií na hrane 1->2 (`ptCount 8 vs 20`). Rozloženie
  driftuje od prvého člena odpudivej sily, kde `pow(dist, 2)` z libm v macOS vracia hodnotu
  o 1 ULP pod správnym zaokrúhlením (najhrubšia úroveň, iterácia 22; pozri záznam o `pow`
  z libm hostiteľa v častiach o medzerách vo vernosti rozloženia) a adaptívne chladenie to
  zosilní na polohy na ostrí noža, v ktorých sa hrana 1->2 vedie inak. Vstreknutie natívnych
  hodnôt `pow` urobí každý riadok trasovania aj výsledné xdot totožnými. Zvyšok vo vedení
  pozorovaný pri vstreknutých polohách bol sčasti artefaktom vstrekovania a sčasti
  `Math.sin(9π/8)` vo V8 (na arm64 o 1 ULP vedľa) v osemuholníku prekážky, ktorý port teraz berie z libm hostiteľa
  (oprava, ktorá urobila conformant aj circo `241_0`). Zostáva drift A1.

> **sfdp `42` preklasifikované A9 → drift A1 (synchronizácia graphviz 16.1).** Bolo tu uvedené
> ako remíza incircle v CDT/libm. Misia zistila inak
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): niekdajšie preklopenie
> koridoru bola chybná portácia FMA na strane portu v geometrii koridoru multisplinu,
> opravená v `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`); po vstreknutí natívnych polôh port teraz reprodukuje
> natívny xdot presne. Zostávajúci zvyšok (posuny uzlov 0.06-0.65 pt) je
> iteratívny drift naočkovaný jedným nesúladom 1 ULP v `pow(dist, 2)` z libm od Apple
> oproti `pow` pre ARM v porte na najhrubšej úrovni, zosilnený
> jemnejšími úrovňami — A1 (pozri [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` preklasifikované A9 → A1-drift (2026-07-22).** Predtým bolo tu uvedené
> ako „súrodenec hypot“ (drift pod 0.7pt na hranách uzla s prázdnym názvom
> `""->"4"`). Tento zvyšok bol **artefaktom nástroja**: regex `GVTS_POS` atribučného
> injektora vyžadoval ≥1 znak názvu, takže uzol s názvom `""` sa nikdy nevstreknul
> a ťahal so sebou dve incidentné hrany. Po oprave injektora tak, aby zodpovedal prázdnym
> názvom (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), sfdp `2095`
> injekciou dosiahne **0 zvyšku** — čistý silový drift, pokrytý vypočítanou triedou
> A1-drift, nie remízou FP vo vedení. Jeho akceptácia po jednotlivých id bola odstránená z
> `accepted-divergences-engines.json`. (Rovnaké zistenie ako pri fdp `2095` nižšie.)

**Nový kontrolovaný pokus (2026-07-21).** Sonda natívneho a V8 `hypot`
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): kompilácia
systémového `hypot` z C a porovnanie s `Math.hypot` z Node na reprezentatívnych
vstupoch odchýlky plochých hrán ukazuje nesúlad 1 ULP v 2 zo 6 (Δ 7.1e-15 a
5.7e-14) — ostrie noža prahu rozdelenia, ktoré preklopí počet delení.
Neredukovateľné: žiadny prenosný hypot nereprodukuje libm od Apple (precedens `arm-pow.ts`
pre tú istú hranicu). `sfdp.241_0`, kedysi akceptované v tejto triede,
je od T28 drift A1 (pozri vyššie). `sfdp.42` do tejto triedy **nepatrí**:
jeho záznam v registri je A1 (`comparisons/sfdp-42.md`) a vyššie uvedená sonda ho nevysvetlila.

Stopa xdot modulu **fdp** (`parity-fdp.json`, natívne `dot -Kfdp -Txdot`,
±0.5) predtým ukazovala rovnaký graf, `241_0`, ako túto triedu: keď sa vstreknú
presné polohy orákula pred vedením hrán, zostalo 11 číselných rozdielov
`unfilled_bezier` na jednej hrane (`0->1#0`, maxΔ 3.39pt) a pripisovali sa
kokruhovej remíze incircle. Toto pripísanie bolo nesprávne. `fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) našla chybný prenos na strane
portu: GTS `swap_if_in_circle` vytvára dve nové plôšky ako
`gts_face_new(en, e5, e2)` a `gts_face_new(en, e3, e4)` (`cdt.c:509-511`)
a `gts_triangle_vertices` číta plôšku z poradia jej hrán, takže natívna verzia ich vypisuje
ako (v3, v4, v2) a (v4, v3, v1); port uložil obe otočené o jedno miesto
a `triCenter` multisplinového smerovača sčítaval vrcholy v tomto poradí. Po oprave
poradia fdp `241_0` zodpovedá natívnej verzii na každej stope (xdot prechádza, json
conformant, plain a stderr rovnaké) a jeho záznamy v `accepted-divergences-engines.json`
a `accepted-divergences-json.json` sú vyradené. `2095` pri fdp je naopak **A1-drift, nie A9**: vstreknutie
jediného uzla s prázdnym názvom (po oprave atribučného injektora, aby zodpovedal uzlom
s názvom `""`) zredukuje jeho zvyšok na nulu — skorší „chvost A9“ bol
nevstreknutý prázdny uzol, ktorý ťahal incidentné hrany. Akceptácia sfdp `2095` bola
tou istou slepou škvrnou — nová regenerácia atribúcie sfdp (2026-07-22) s opraveným
injektorom potvrdila, že aj ono injekciou dosiahne 0, a jeho akceptácia bola odstránená (pozri
poznámku o preklasifikovaní `2095` vyššie).

**sfdp `2168_3` — `sin` z Apple libm o 1 ULP v `poly_init` (uzavreté, neredukovateľné).** **Dotknuté:** sfdp `2168_3` (iba stderr: port vypíše jedno navyše varovanie `Pshortestpath`; prechod xdot stopy prejde, pretože obe strany prejdú na priame čiary). **V čom sa líši:** `shapes.c:2329` počíta `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); pre gamma = 1.0092081171617377 vracia libm v macOS 0.8464104077694533, V8 správne zaokrúhlenú hodnotu 0.8464104077694532 (1 ULP). Rozdiel sa dostane do multispline routera (`neatosplines.c:428,444` → `multispline.c:598`) ako bod routera 10/18, y 28.391789367446776 vs …78; kocirkulárny lichobežník (body 9, 10, 15, 16) sa potom trianguluje inou Delaunayho uhlopriečkou, takže polygón koridoru hrany 1 sa líši a `Pshortestpath` zlyhá na polygóne portu. **Prečo prijaté:** kontrolovaný experiment vstrekujúci iba túto hodnotu `sin` urobí stderr, trojuholníky, polygóny a xdot zhodné s natívnym (samotný `atan2` nie); pozície sfdp sú bitovo zhodné a predikát incircle, pathplan, hypot v `makeObstacle` aj poradie aritmetiky obrysového prstenca boli vylúčené. Zhoda by vyžadovala bitovo presný model `sin` od Applu, ktorého zdroj nie je verejný; žiadny prenosný kód ho nereprodukuje (rovnaká hranica ako precedens `arm-pow.ts`). **Dôkaz:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), riadok 2026-10-20 T13.

---

### A10. Limit veľkosti `Map` vo V8 pri balení polyomín (`2784`, päť modulov založených na balení) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Stav pri graphviz 16.1.3: žiadny živý záznam.** Zmena stránkovania v 16.1.3
([#358](https://github.com/knowvah/dot-engine/issues/358), `lib/common/emit.c:init_job_pagination`) robí z `2783` a
`2784` structural matches v prieskume `dot`, takže opustili jeho conformant množinu
a každý prechod a ich záznamy v registroch sú zrušené. Samotný limit sa nezmenil a platí
znova, ak sa do prechodov vrátia. Zvyšok tohto oddielu opisuje graphviz 16.1.2.

**Dotknuté:** `2784` a `2783` pri `circo`, `twopi`, `neato`, `fdp` a `sfdp`.
Port vyhodí chybu pri prechodoch xdot, `json` a imagemap všetkých piatich modulov. Pri
prechodoch `plain` samotné natívne orákulum neskončí v rámci 300 s rozpočtu prechodu,
takže tieto riadky sú chyby orákula (výnimkou je `2783` pri `sfdp` `plain-ext`:
natívna verzia skončí a port vyhodí chybu). Natívna verzia potrebuje na týchto vstupoch 180 až 410 s,
takže riadok `json` alebo imagemap môže pri zaťaženom stroji tiež znieť ako chyba orákula.
Pri `dot`, `osage` a `patchwork` prechádzajú obe.

`2783` má rovnaký tvar ako `2784` a do prechodov vstúpilo pri graphviz 16.1.2. Jeho
15 riadkov s chybou portu zatiaľ nemá záznam v registri, takže ich dashboardy ukazujú
ako neakceptované chyby portu; rovnako aj riadky `json` pre `2784` pri `twopi`, `neato`, `fdp` a
`sfdp`.

**Čo sa deje.** `lib/pack/pack.c` zaznamenáva bunky, ktoré komponent zaberá, do
`PointSet`. Pre `2784` (jediný uzol vysoký 3e16 pt, `splines="ortho"`) verná
celočíselná aritmetika `step`/umiestnenia potrebuje 2 011 656 764 buniek; natívny
build 16.1.0 skončí za 482 s s 67.3 GB rezidentnej pamäte (101 GB v špičke). `PointSet`
v porte je `Map` z JavaScriptu, ktorú V8 obmedzuje na 2^24 záznamov, takže vyhodí
`Map maximum size exceeded`.

**Prečo akceptované.** Limit runtime pod úrovňou kódu, nie logická medzera; príčinou je
verná aritmetika z `97fcccd8` (pred ňou port vypočítal malé,
nesprávne rozloženie a limit nikdy nedosiahol). Akceptovaným výsledkom je vyhodená
chyba, nie verdikt `diverged`, takže záznamy v
`accepted-divergences-engines.json`, `accepted-divergences-json.json` a
`accepted-divergences-map.json` deklarujú `verdict: "port-error"` s
`errIncludes: "Map maximum size exceeded"`: akceptujú chybu portu, iba ak
nesie túto správu. Iné zlyhanie pri `2784` by sa prejavilo ako neakceptovaná chyba
a `registry-staleness.test.ts` by záznam označil za zastaraný. Dôkaz:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

### A11. Poradie Delaunayho stien v GTS pri degenerovanom vstupe — neredukovateľné {#a11-gts-delaunay-face-order-on-degenerate-input}

**Dotknuté:** Rozloženia, ktoré triangulujú cez GTS (`lib/neatogen/delaunay.c`; oracle 16.1 linkuje GTS 0.7.6) pri degenerovanom vstupe: body ležiace na hranách alebo kocirkulárne mriežky.

**Čím sa líši.** Port očísluje steny Delaunayho triangulácie a susedov každej steny (`neigh`) radí podľa poradia vytvorenia. Natívny GTS očísluje steny v poradí `GHashTable`: `closest_face` prechádza tabuľku kľúčovanú ukazovateľom, takže id stien a poradie susedov závisia od adries haldy a medzi behmi sa líšia. Všetko odvodené z poradia stien sa preto môže líšiť od konkrétneho natívneho behu.

**Prečo akceptované.** Deterministický cieľ neexistuje. 60 behov natívneho binárneho súboru na jednom degenerovanom vstupe dalo 22 rôznych výstupov, aj pri vypnutom ASLR a `MallocNanoZone=0`; variabilita je vlastnosťou oracle pod úrovňou kódu, nie chybou portu. Steny porovnávajte podľa množiny vrcholov, nie podľa id. Dôkaz: poznámky ku GTS z časti 3 (`.agent-notes/post-16-1-followups-3.md`, „GTS face vertex order and nondeterminism“).

### A12. Žiadna predpona `<stdin>: ` pri chybách lexera {#a12-no-stdin-prefix-on-lexer-errors}

**Dotknuté:** Syntaktické chyby DOT hlásené lexerom (`aagerror`) na stderr.

**Čím sa líši.** Natívne CLI `dot` čítajúce štandardný vstup vypíše `<stdin>: syntax error in line N …`; port vypíše rovnakú správu bez predpony `<stdin>: `.

**Prečo akceptované.** `aagerror` (`lib/cgraph/scan.l:157`) pridá `InputFile: ` iba vtedy, keď je `InputFile` nastavený. CLI ho pri čítaní štandardného vstupu nastaví na `<stdin>`; knižničný vstup `agmemread`, ktorý port zrkadlí, ho necháva nenastavený a predponu nevypisuje. Port nemá CLI, takže nie je čo hlásiť. Sonda stderr predponu pri porovnávaní normalizuje.

### A13. Uvoľnená farba výplne pri prehrávaní `_background` (svg) {#a13-freed-fill-in-the-background-replay}

**Dotknuté:** Výstup svg pre vstup s ručne napísaným `_background` (alebo `_draw_` grafu), ktorého prvá vyplnená operácia nemá vlastnú farbu výplne, na grafe s gradientným `bgcolor`, napríklad `bgcolor="red:blue"`.

**Čím sa líši.** Natívny výstup vypíše pri tejto operácii `fill=""`; port vypíše prvú zarážku gradientu. xdot sa prevedie na RGBA a zhoduje sa s portom, takže sa líši iba svg.

**Prečo akceptované.** `emit_background` uvoľní `clrs[0]` (`lib/common/emit.c:1518`), zatiaľ čo stav výplne svg naň stále ukazuje (`gvrender_resolve_color` ponecháva `color->u.string = name`, `lib/gvc/gvrender.c:193`), takže natívny výstup je uvoľnená pamäť, nie farba; vo všetkých 8 z 8 nameraných behov to bolo `fill=""`. Port vypíše farbu, ktorú mal C na mysli. Žiadny vstup korpusu sem nedospeje; zafixuje to `src/gvc/emit-xdot.test.ts`.

### A14. Jedna pomocná hrana na každú dvojicu súrodeneckých klastrov (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Dotknuté:** `2475_1` v module `dot`, graf s 5 711 súrodeneckými klastrami. Pri predvolenej halde V8 (4 192 MB na referenčnom stroji) sa vykreslenie portu skončí chybou `JavaScript heap out of memory`, preto prieskum dot dáva tomuto jedinému id väčšiu haldu (`PORT_HEAP_MB` v `test/corpus/survey.ts`).

**Čo sa deje.** `separate_subclust` (`lib/dotgen/position.c:454`) pridá do grafu obmedzení pre súradnicu x jednu pomocnú hranu za každú dvojicu súrodeneckých klastrov, ktorých rozsahy `rank` sa prekrývajú, a všetky zostávajú alokované až do `remove_aux_edges`. V `2475_1` sa prekrýva každá dvojica: 16 304 905 hrán. Natívny build 16.1.0 minie na každú asi 423 B a v špičke má 8.41 GB rezidentnej pamäte. Port stavia tie isté hrany v rovnakom poradí (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Prečo akceptované.** Rast je vlastný algoritmu v C, kvadratický v počte súrodeneckých klastrov, a už samotná špička natívneho buildu je dvojnásobkom predvolenej haldy V8. Vlastný podiel portu je preč: pomocná hrana predtým stála 995 B, pretože každá niesla navyše dva objekty `Port` a prázdnu `Map` atribútov; teraz stojí 458 B. V tabuľke je `cN` prvých N klastrov z `2475_1` a každá bunka udáva špičku rezidentnej pamäte a čas behu.

| Vstup | Dvojice klastrov | Natívny build 16.1.0 | Port pred opravou | Port |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319 600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8.41 GB, 1 412 s | `JavaScript heap out of memory` | 10.15 GB, 4 197 s, `conformant` |

Dôkaz: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Reťazce farieb escapované v svg `fill=` a `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Dotknuté:** Výstup svg pre zoznam farieb, ktorého prvá položka je známy názov farby a ktorého ďalšie položky obsahujú `"`, `&`, `<` alebo `>`, na výplni bodového uzla alebo výplni hrotu šípky, napríklad `fillcolor="red:\" onclick=\"x"`.

**Čím sa líši.** V svg si známy názov farby ponechá celý reťazec zoznamu a natívny výstup ho zapíše surový do atribútu (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), takže `"` atribút ukončí a `onclick="x"` sa stane samostatným atribútom: `<ellipse fill="red:" onclick="x" …>`. Port reťazec escapuje ako XML: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Výplň textu (`svg_textspan`) sa escapuje rovnako. Reťazec farby bez týchto štyroch znakov sa zapíše bajt po bajte rovnako, ako ho zapisuje natívny výstup.

**Prečo akceptované.** Ide o bezpečnostnú opravu, vykonanú rozhodnutím správcu (#319, 2026-12-11) namiesto pravidla ADR-0003, podľa ktorého môže správanie portu zmeniť iba prevzatá oprava z upstreamu: natívny výstup umožňuje nedôveryhodnému DOT pridávať do SVG atribúty, napríklad obsluhy udalostí. Upstream issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` zafixuje escapovaný výstup pre sondu `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

---

## Čakajúce porty z 16.1.1 {#pending-16-1-1-ports}

Orákulum sa presunulo z graphviz 16.1.0 na 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Každá nižšie uvedená zmena upstreamu odsúva niektoré id od portu, ktorý tam stále sleduje 16.1.0, kým sa zmena nenaportuje. Počty pochádzajú z klasifikácie nového základu (`plans/graphviz-16-1-1-rebaseline/classification/`), ktorá každú zmenu verdiktu medzi oboma orákulami vysledovala k príčine. Nejde o akceptované odchýlky: každá je otvorenou prácou v príslušnom issue.

| issue | zmena upstreamu | id, ktoré sa posunuli v 16.1.1 | enginy |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` preskakuje rank, ktorého prichádzajúce ploché hrany sú obmedzené | 34 id prieskumu conformant → diverged (23) alebo structural-match (11), medzi nimi `2368` a `2592`; `2854_1` a `2855` už v natívnej verzii nevisia a sú teraz conformant. Golden súbory: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` a 10 `pt-issue-*` fixtúr (`test/golden/known-failing.json`) | `dot`; týchto 34 id tiež opúšťa každý prechod enginov, ktorý berie conformant id prieskumu |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | permutácia ortho segmentov z `rand()` libc | 6: circo `1658` (teraz chyba orákula), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` zapisuje hrany za uzlami tela, v poradí vytvorenia | 2: `1514`, `1581` | `-Tdot`, `-Txdot` výstup |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | zlyhať rozloženie, keď je pomocná hrana príliš dlhá | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` počíta označené nesusedné hrany `other` pre rank abomination | 1: `2723` (natívna verzia v 16.1.0 spadla; teraz skončí s kódom 1 a SVG, ktoré port zatiaľ nevytvára) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | odmietnuť cestu, ktorej všetky boxy sú degenerované | 1: `2778` (rovnaký vzor ako `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | nezdokumentovaný atribút `compact` sa odstraňuje | žiadne id korpusu; golden súbory `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | zvyšok behaviorálnych zmien 16.1.1 | žiadne v korpuse ani v golden súboroch | — |

Vstupy, ktoré sa dotýkajú každej zmeny, sleduje [#148](https://github.com/knowvah/dot-engine/issues/148).

**Stav pri graphviz 16.1.2:** každé issue v tejto tabuľke je uzavreté a jeho zmena je
naportovaná. Tabuľka sa ponecháva ako história. 34 id z #158, 4 z #160, `2783` (#164) a
14 vstupov, ktoré pridala verzia 16.1.1, je opäť conformant pri `dot` a späť v každom prechode.

## Čakajúce porty z 16.1.2 {#pending-16-1-2-ports}

Orákulum sa presunulo z graphviz 16.1.1 na 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Klasifikácia nového základu
(`plans/graphviz-16-1-2-rebaseline/classification/`) vysledovala k príčine každý výsledok, ktorý
sa zmenil. Výsledok korpusu posúvajú iba dve zmeny upstreamu: preskočenie vykreslenia, opísané
v nasledujúcej časti, a zmena `mapc` nižšie. Nejde o akceptované odchýlky: každá je otvorenou
prácou v príslušnom issue.

| issue | zmena upstreamu | id, ktoré sa posunuli v 16.1.2 | enginy |
|---|---|---|---|
| [#303](https://github.com/knowvah/dot-engine/issues/303) | `mapc` rozhoduje, či je podgraf klaster, pomocou `is_a_cluster`, nie podľa predpony názvu `cluster` | 1: `2717`. Natívna verzia v 16.1.1 spadla a v 16.1.2 vykresľuje; port stále pridáva uzol `domestic_cats` a odchyľuje sa pri prechodoch xdot, `json` a `plain` (imagemap je conformant) | `fdp` |
| [#299](https://github.com/knowvah/dot-engine/issues/299) | `dot` preskočí vykreslenie, keď rozloženie hlási chybu | 34 id prieskumu, 5 id modulov a 3 golden súbory: pozri [preskočenie vykreslenia v 16.1.2](#render-skip-16-1-2) | všetky |
| [#300](https://github.com/knowvah/dot-engine/issues/300) | `flat_edges` pri skenovaní `other` preskakuje slučky | žiadne v prechádzanom korpuse | `dot` |
| [#301](https://github.com/knowvah/dot-engine/issues/301) | `conc_slope` použije náhradu, keď uzol nemá vstupné alebo výstupné hrany | žiadne v prechádzanom korpuse | `dot` |
| [#302](https://github.com/knowvah/dot-engine/issues/302) | `reallyroutespline` zlyhá, keď sa nenájde bod delenia | žiadne v prechádzanom korpuse (karanténovaný vstup `2746` už natívne nespadne; je teraz preskočením vykreslenia) | všetky |

Sedem vstupov, ktoré pridáva 16.1.2 (`2745`, `2760`, `2762`, `2762_1`, `2764`, `2764_1`,
`2870_3`), je v karanténe ako `pending-input` a neprechádzajú sa, kým ich
[#298](https://github.com/knowvah/dot-engine/issues/298) nepripustí.

**Stav pri graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
a [#314](https://github.com/knowvah/dot-engine/issues/314) sú uzavreté a naportované a [#299](https://github.com/knowvah/dot-engine/issues/299) je uzavreté ako
nenaportované (preskočenie vykreslenia, nasledujúca časť).

## Porty 16.1.3 {#pending-16-1-3-ports}

Orákulum sa presunulo z graphviz 16.1.2 na 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Klasifikácia nového základu
(`plans/graphviz-16-1-3-rebaseline/classification/`) vysledovala k príčine každý výsledok, ktorý
sa zmenil: zmena v 16.1.3, commit portu na main, zastaraný register
alebo variabilita natívnej verzie. Výsledok korpusu posúvajú dve zmeny upstreamu. Ani jedna nie je
akceptovaná odchýlka; každá je otvorenou prácou v príslušnom issue, sledovanou z
[#363](https://github.com/knowvah/dot-engine/issues/363).

| issue | zmena upstreamu | id, ktoré sa posunuli v 16.1.3 | enginy |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` a `init_job_pagination` saturujú (`f9c0849b3`, `9602a6669`) | 2: `2783` a `2784`, conformant → structural-match v prieskume `dot`. Obe opúšťajú každý prechod (56 riadkov) | `dot`; každý prechod modulu ich stráca |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` a `genPorts` v fdp radia uzly podľa `ND_id` (`eb0eda57c`, upstream 2879) | 10 riadkov na 7 id, všetky oracle-nondeterministic v 16.1.2 a teraz deterministické. `1652`, `2108`, `2371` a `2475_2` prechádzajú; `2475_1` sa odchyľuje kvôli driftu riešiča; pri `json` je `share-b124` conformant a `tree-doc-infosrc-plugins` akceptované. Port už radí podľa vzniku, ako 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | saturácia váhy v `basic_merge`; textové operácie `_background`; escapované spätné lomky v `parseString`; `pack` číta `sortv` ako bezznamienkové | žiadne v prechodoch korpusu ani v golden súboroch | `dot`; xdot; xdot; `pack` |

Graphviz 16.1.3 pridáva sedem vstupov. Sú v karanténe ako `pending-input`,
kým ich [#357](https://github.com/knowvah/dot-engine/issues/357) nepripustí.

## Preskočenie vykreslenia v 16.1.2 (čaká #299) {#render-skip-16-1-2}

Graphviz 16.1.3 preskočenie ponecháva.

Od graphviz 16.1.2 príkaz `dot` nevykresľuje, keď rozloženie hlásilo chybu
(upstreamový commit `19b33b581`, `cmd/dot/dot.c:main`): skončí s kódom 1 a nezapíše nič.
Graphviz 16.1.1 tiež skončil s kódom 1, ale zapísal napoly rozložený dokument. Port tieto
vstupy stále vykresľuje, tak ako 16.1.1.
Či ich port nasleduje, rieši [#299](https://github.com/knowvah/dot-engine/issues/299), ktoré čaká na rozhodnutie správcu; dovtedy sa
v knižnici kvôli tomu nič nemení.

Bez natívneho dokumentu nie je čo porovnávať, takže každý riadok nižšie je chyba
orákula, nie odchýlka ani akceptovaná odchýlka.

**Prieskum `dot`, 34 id** (všetky boli v 16.1.1 conformant okrem `2781` a
`2781_1`, ktoré boli structural-match), podľa prvej chyby, ktorú rozloženie hlási:

| prvá chyba | id |
|---|---|
| `trouble in init_rank` | `1213-1`, `1213-2`, `1328`, `1939`, `2471`, `2796` |
| `in checkpath, all bounding boxes are below threshold` | `2773`, `2773_1`, `2774`, `2774_1`, `2776`, `2778`, `2780` |
| `Edge length … larger than maximum … allowed` | `1314`, `2758`, `2776_1`, `2781`, `2781_1` |
| `in routesplines, Pshortestpath failed` | `1332`, `2470`, `graphs-structs` |
| `in routesplines, illegal values of prev … and next …` | `2723` |
| `lost … edge` | `1323`, `1323_1` |
| `install_in_rank` | `1581` |
| `rebuild_vlists: lead is null for rank 1` | `2825` |
| `Syntax error: non-space string used before <TABLE>` | `2516` |
| `No or improper image file` | `2619_1`, `2619_2` a `1879`, `2619`, `2821_0`, `2821_1`, `2821_2` |

Posledných päť (`1879` až `2821_2`) zlyháva iba preto, že prechody spúšťajú natívnu verziu
z koreňa repozitára, kde sa súbory obrázkov pomenované v ich popiskách nenájdu
([#314](https://github.com/knowvah/dot-engine/issues/314)); spustené z vlastného adresára ich vykreslia obe verzie graphviz.
Prieskum znova spustený v 16.1.3 našiel všetkých päť conformant a vrátili sa do každého prechodu.

**Každý ďalší prechod.** Prechody `-Tdot`, xdot, `json`, imagemap a `plain` a
všetkých sedem prechodov modulov berie svoje id z conformant množiny prieskumu, takže
18 z týchto id, ktoré v tej množine boli, sa už neprechádza pri žiadnom module ani
formáte: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1879`,
`1939`, `2470`, `2471`, `2516`, `2619`, `2619_1`, `2619_2`, `2796`, `2825` a
`graphs-structs`. Ich akceptované záznamy v registroch jednotlivých modulov sú
zrušené. Väčšina z nich sa pri ostatných moduloch stále vykresľuje natívne (89 zo
126 dvojíc id a modulu), takže moduly strácajú pokrytie, ktoré by mohli zachovať.

**Pri samotnom module, 5 id** (riadky xdot, `json`, imagemap a `plain`, všetky
prechádzali v 16.1.1):

| modul | id | chyba |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (port túto chybu zatiaľ nevypisuje, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Registre chýb orákula označujú týchto päť ako `native-crash`, pretože klasifikátor
nemá inú triedu pre „zlyhal každý pokus“; natívna verzia skončí s kódom 1 bez
výstupu a nespadne.

**Golden súbory, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` a
`pt-issue-31-zuduxu` si ponechávajú svoju referenciu z graphviz 16.1.1, pretože 16.1.2 a
16.1.3 žiadnu nezapisujú (`test/golden/inputs/PROVENANCE.md`).

## Sledovaný dlhý chvost (atribúty a hraničné prípady v `dot`) {#tracked-long-tail-dot-attribute-edge-case}

Pri **predvolených nastaveniach** sa modul `dot` zhoduje s binárkou v C v tesnej deterministickej
tolerancii na golden korpuse (verdikt `conformant`; pozri poznámku na
začiatku). Zostávajúce rozdiely sú **dlhým chvostom atribútov a
hraničných prípadov** — historicky najťažšou časťou každého portu Graphviz. Na rozdiel od
akceptovaných odchýlok vyššie tieto *budú* uzavreté; sledujú sa naživo, s
počtami, v
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Kategória | V čom sa líši |
|---|---|
| **path-structure** | Vedenie splinov hrán v konkrétnych konfiguráciách (napr. niektoré prípady plochých hrán a hustých koridorov). |
| **element-count** | Funkcia, ktorá v určitých grafoch vydáva viac/menej elementov SVG než C. |
| **color-stroke** | Rozdiely v emisii čiary/výplne pri konkrétnych atribútoch štýlu. |
| **parser-gap** | Malý počet vstupov DOT, ktoré parser zatiaľ plne neprijíma. |

Ak váš graf používa iba bežné atribúty a modul `dot`, ste takmer
určite na ceste zhody v deterministickej tolerancii. Ak rozloženie vyzerá zle, pozrite si `PARITY-dot.md` pre
danú triedu vstupov — pravdepodobne ide o sledovanú položku s misiou opravy ukotvenou v orákule,
nie o neznámu.

> **Poznámka k prípadom riadeným popiskami.** Trieda merania textu (A2) je uzavretá —
> už nie je pod ňou akceptovaný žiadny graf `dot`. Graf, ktorý dnes sedí na
> structural-match, je sledovaná medzera, nie rozdiel fontových metrík.

### Šípky protiľahlých hrán pri `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Keď `concentrate=true` zlúči antiparalelnú dvojicu (`A->B; B->A`) do jednej
zostávajúcej hrany, táto hrana musí kresliť šípku na **oboch** koncoch. Toto je teraz
portované (vetva `conc_opp_flag` v `arrow_flags`; pozri
`src/common/splines-clip.ts:arrowFlags`), takže `graphs-b135`, `167` a `2087`
sa zhodujú (odchýlka `element-count` s chýbajúcou šípkou a jej vedľajší efekt s neorezaným splinom
v `@d` sú obe preč).

Niektoré grafy s concentrate si **ponechávajú samostatný, už skôr existujúci zvyšok**, ktorý oprava
šípky **nerieši** — je to rozdiel polohy **súradnice x** uzla
(sieťový simplex pre x / port s kompasom), nie chyba šípky:

- **`graphs-b15`, `graphs-b69`** — veľké grafy so záznamami/klastrami typu „výťah“.
  Concentrate sa aktivuje a zlučuje správne; zvyškom je rozdiel ~1pt v x uzla,
  ktorý sa zosilní na rozdiel `element-count`/`@d` splinu. Samotná emisia šípok
  je teraz správna (b69 získava svoje chýbajúce polygóny šípok). Koreňovú príčinu súradnice x
  pozri v poznámke agenta `b69-concentrate-undermerge`.
- **`1453`** — stále sa odchyľuje z príčiny `element-count` na najvyššej úrovni, ktorá nesúvisí
  so šípkou `conc_opp_flag`.
- **`2825`** — v čase tejto opravy šípok sa odchyľoval z príčiny `element-count`
  na najvyššej úrovni, ktorá nesúvisela s conc_opp_flag (nespustí sa tam žiadne zlúčenie
  protiľahlej dvojice); odvtedy uzavreté misiou fix-2825-rebuild-vlists,
  pozri A4 vyššie.

Sú to sledované položky súradnice x / štruktúry, **nie** chyby šípok.

### Medzery vo vernosti rozloženia z misie vernosti 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

Misia vernosti 2.0 spôsobila, že neportované hodnoty atribútov zlyhávajú nahlas (pozri tabuľku
`UNSUPPORTED_FEATURE` v
[Chybách a výnimkách](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Nechala nasledujúce, zaznamenané v `plans/v2-fidelity/decision-journal.md`.

**Nahlas, neportované.** `overlap=voronoi` s prekrývajúcimi sa uzlami stále vyhadzuje
`UNSUPPORTED_FEATURE` v neato, twopi, circo a sfdp: samotný Voronoiov korektor
(algoritmus `vAdjust`) nie je portovaný. Test prekryvu, ktorý rozhoduje,
či sa vyhodí výnimka, je vlastný test z C (`countOverlap` nad polygónmi uzlov z `poly.c`).

**Známe medzery, stále ticho.** Port tieto vykresľuje bez chyby a
líši sa od natívneho Graphviz. Nájdené misiou `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); nie sú to akceptované odchýlky.

- **Varovanie „Unrecognized overlap value“ z `getAdjustMode` sa nevydáva.**
- **Vrcholy otočených polygónov sa môžu od natívnych líšiť v posledných bitoch
  (neredukovateľné: hostiteľská matematická knižnica).** `poly_init` orientuje každý vrchol cez
  `atan2`, `hypot`, `sin` a `cos`. Pri bitovo identických vstupoch vracajú libm z macOS a
  V8 odlišné posledné bity (napr. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` pri ďalšom vrchole:
  libm `…fffd`, V8 `…fffe`), takže box s `orientation=20` má vo vrchole y
  `-18` v porte a `-17.999999999999996` natívne. Samotný natívny Graphviz
  sa mení s libm platformy a prehliadač ho nemôže volať. Vlastná
  aritmetika portu zodpovedá C (poradie `RADIANS` pevné; 776 zo 1664 vzorkovaných súradníc
  vrcholov je bitovo identických, ostatné sa líšia iba cez libm). Dôsledok:
  verdikty `polyOverlap` pri presnom dotyku sa môžu preklopiť; s natívnymi vrcholmi sa
  každý verdikt zhoduje.
- **sfdp sa môže od natívneho líšiť na macOS (neredukovateľné: hostiteľský libm `pow`).**
  Diagnostikované inštrumentovaným natívnym sfdp: polohy zostávajú bitovo identické,
  kým jeden člen odpudivej sily, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, teda `pow(x, 2)`), nevráti z libm macOS o 1 ulp menej než `x*x`
  (`pow(1.4116727416983157, 2)`: libm `1.9928198986540394`, správne zaokrúhlené
  `…396`; macOS `pow(v, 2) != v*v` pre 20 zo 16201 vzorkovaných `v`). To mení
  `Fnorm` iterácie v poslednom bite; adaptívne chladenie sfdp ho zosilní
  do odlišného (často zrkadleného) rozloženia. `armPow` v porte je `pow` z optimized-routines
  od ARM (glibc ≥ 2.28), t. j. to, čo počíta Graphviz na Linuxe;
  orákulum z macOS je odľahlou hodnotou. Vylúčené: seedovanie (explicitné hodnoty `start=`
  sa zhodujú), `pcp_rotate` (rovnaký vstup dáva rovnaký výstup), polohy a
  príťažlivý člen (bitovo identické). Príklad: osamelý trojuholník `a--b; a--c; b--c`
  s predvoleným seedom.
- **fdp sa môže od natívneho líšiť cez hostiteľské libm `cos`/`sin`.** fdp
  nasleduje Graphviz po verzii 15.0.0 (odpudzovanie podľa vzdialenosti hypot,
  `Mlimit`), pričom `hypot` hostiteľského libm je reprodukovaný bit po bite
  (`src/common/libm-hypot.ts`, 0 nezhôd na 400k vzorkách). `atan2` v miestach
  portov klastrov (`layout.c:getEdgeList`, `tlayout.c:initPositions`) sa počíta
  správne zaokrúhlene (`src/common/libm-atan2.ts`, 0 chýb na 100k vzorkách), čo
  zodpovedá libm v macOS okrem zriedkavých vstupov, na ktorých macOS
  nezaokrúhľuje správne (asi 0,4 % náhodných vstupov; `windows-KW91` a
  `share-b106` na jeden narazia). `conc_slope` v dot (`splines.c`, pri
  `concentrate=true`; v porte `concSlope`) od
  [#370](https://github.com/knowvah/dot-engine/issues/370) volá rovnaký model
  pre svoje štyri volania `atan2`; všetky ostatné volania `atan2` používajú
  `Math.atan2`. `cos`/`sin` pri umiestňovaní portov
  (`T_Wd * cos(alpha)`) sa nemodelujú (rozhodnutie k #209) a rozdiel 1 ulp medzi
  libm v macOS a `Math.cos`/`Math.sin` vo V8 tam stále posúva rozloženie: v
  macOS je `cos(-2.3840764867756761)` 1 ulp od hodnoty V8 a silová slučka fdp to
  zosilní asi na 3 palce. Golden vstup `parallel-cluster-ldbxtried` a riadky
  korpusu `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`,
  `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`,
  `tree-doc-infosrc-plugins` a `tree-doc-dotguide-compound` (jeden `bb` klastra
  posunutý o 1.6e-14) sa líšia len z tohto dôvodu: s dosadenými hodnotami z
  macOS sa rovnajú natívnemu (graphviz 16.1.3).
- **Natívne pády, ktoré port definuje.** Natívny Graphviz končí s kódom 139 pri neato `mode=KK` s `model=mds` a hranou s `len` takmer pri každom spustení (1 prežívajúci z približne 1500; `mds_model` indexuje `GD_dist` poradovým číslom od 1: pretečenie haldy). Port zahadzuje bunky mimo rozsahu a jeho výsledok sa s týmto prežívajúcim zhoduje s toleranciou 0,01. `circuit_model` indexuje podľa `AGSEQ` od 1 (`circuit.c:46`), takže riadok 0 jeho matice sa nikdy nezapíše a matica je singulárna pri každom grafe, súvislom aj nesúvislom: natívny `mode=KK` s `model=circuit` nikdy nevytvorí rozloženie circuit. Ak proces prežije, vypíše `Warning: graph <name> is disconnected. Hence, the circuit model` a vráti sa k najkratším cestám; tá istá chyba číta za poľom ukazovateľov riadkov, keď má naposledy vytvorený uzol hranu, takže natívny program zvyčajne končí s kódom 139 (asi 3 spustenia zo 4 na skúšobnom grafe). Port vždy volí cestu, ktorá prežije: varovanie, potom najkratšie cesty, pri súvislom aj nesúvislom grafe. S `pack=true` natívny program spadol pri každom spustení (0 prežívajúcich z viac ako 3000 na každom z dvoch grafov); podľa rozhodnutia port varuje pre každú komponentu pod vlastným menom (`_neato_cc0`, `_neato_cc1`, ...), použije najkratšie cesty a zbalí ich. Pre túto kombináciu neexistuje natívny výstup; rozloženie sa rovná natívnemu `model=shortpath` pre ten istý graf.
- **Poradie zhôd vo VPSC sleduje poradie vzniku, nie adresu na halde.** Natívny `IncVPSC::splitBlocks` prechádza `std::set<Block*>` zoradenú podľa adresy na halde a zároveň do nej vkladá, a `CmpNodePos` rozhoduje zhody pozícií podľa adresy, takže natívny výstup pre `overlap=vpsc|ipsep` a viazaný `mode=ipsep` sa pri zhode pozícií medzi spusteniami líši (jeden prípad dal 21 rôznych výsledkov v 300 spusteniach). Port zoraďuje zhody podľa poradia vzniku a vždy navštívi nové bloky, takže jeho výstup je deterministický. Zhody udalostí zametacej priamky sledujú libc++: port obsahuje port jeho `std::sort`, takže poradie zhôd zodpovedá natívnemu. V skúmaných prípadoch zhôd sa rovná vzorkovanému natívnemu behu. Prípad so 40 uzlami (`dir1 n40`), ktorý sa predtým nezhodoval so žiadnym z 29 vzorkovaných natívnych výsledkov, je vysvetlený: v 332 natívnych behoch dala `libvpsc.a` orákula 17 rôznych výstupov, zatiaľ čo natívna kópia zoraďujúca iba `Blocks` podľa indexu vzniku dala 1 v 332 a port sa jej rovná bit po bite. Poradie adries blokov je v tom prípade celým rozdielom; tvrdenie je zmerané iba na `dir1 n40` (následná položka 110).

### `dim`, `dimen` a `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato a sfdp rozvrhujú v `dim` rozmeroch v každom režime, obmedzených na `MAXDIM` (10) z C. Samotné `dim=3` rozvrhne v 3-D, ale vypíše 2 súradnice; samotné `dimen=3` nastaví `dim` na 3 a vypíše 3; `dim=11 dimen=11` vypíše 10. Súradnica z je dostupná len cez atribúty `pos` a `z`; `getLayout` je bezo zmeny. fdp, circo, twopi, osage a patchwork ostávajú 2-D, ako to vynucuje C. `mode=hier` nad 2-D štartuje z rozvrhnutia s (`dim`-1) rozmermi cez `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), ktoré je portované; graf s `mode=hier` bez orientovanej hrany alebo bez hierarchie sa teraz vykreslí namiesto vyvolania chyby. `mode=major start=self` stále vyvolá chybu. Vetva renderera `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) nie je portovaná: vyžaduje zariadenie, ktoré kreslí z, a žiadne tu to nerobí.

### Natívne pády a variácie podľa adries haldy (časť 10) {#native-crashes-and-heap-address-variation-part-10}

Každá položka hovorí, čo robí natív a čo robí port.

- **`mode=hier dim=4` na dvoch uzloch.** Natív zapisuje za `directions` (`lib/neatogen/stress.c:514`) a v niektorých behoch sa preruší (návratový kód 133 v 5 zo 16 behov). Port vykreslí.
- **`mode=hier dim=3` s `len=0.001`.** Natív umiera signálom: 3 z 8 behov pri 19 uzloch (SIGBUS) a 8 z 8 pri 27 uzloch (SIGBUS, SIGSEGV, SIGTRAP). Zásobník je `mfm_alloc` pod `stress_majorization_kD_mkernel`, čo ukazuje poškodenie haldy; presné miesto nie je dokázané. Port vykreslí a tam, kde natív prežije (19 uzlov, 5 z 8 behov), je bajtovo zhodný.
- **Druhé rozvrhnutia fdp na jednom grafe sa v natíve menia podľa adries haldy.** `deriveGraph` a `genPorts` porovnávajú ukazovatele uzlov (`lib/fdpgen/layout.c:466,501,637`). Pri 12 natívnych behoch každý spadá vykreslenie 2 pri `graphs-fdp` ako `plain` do 2 tried (1 a 11 behov) a `1581` ako `dot` do 2 tried (8 a 4 behy); port je bajtovo zhodný s jednobehovou triedou `plain` a v rozmedzí 5e-13 od štvorbehovej triedy `dot`. Natív preložený s týmito tromi porovnaniami na `ND_id` sa opakuje 8 z 8 a pri `plain` je bajtovo zhodný s portom. Voľba len portu: natívny `attach_attrs` končí `undoClusterEdges` (`lib/common/output.c:403-404`). Zapisovače `json` a `json0` v porte proxy pred zápisom vrátia späť, ako to robí C; zapisovače `dot` a `xdot` proxy `__0:` čítajú, takže pre ne vrátenie prebehne pri ďalšom rozložení, nie pri vykresľovaní.
- **neato na podgrafe.** Natív skončil s kódom 139 pri rozvrhnutí oboch podgrafov jedného testovaného grafu, bežného podgrafu aj clustra. Port vráti výstup.
- **`sep` alebo `esep` bez čísla.** Pri prázdnej hodnote, medzerách alebo samotnom `+`
  vráti `sscanf` EOF, čo `parseFactor` (`lib/neatogen/adjust.c:1019`) považuje za
  úspech: natívny program pokračuje s dvoma neinicializovanými číslami. Port z atribútu
  žiadny okraj neprečíta, takže platí predvolený okraj.

### Výsledky časti 11

- **Dlhé reťazce vo výstupe `xdot` a `dot` (uzavreté).** Natív zalomí hodnotu v úvodzovkách koncovým spätným lomítkom po 128 stĺpcoch alebo po `linelength` koreňového grafu, ak je 0 alebo aspoň 60 (`lib/cgraph/write.c:160-195,670-677`). Port teraz reťazce rodiny `_draw_` zalamuje rovnako, bajt po bajte zhodne s natívom.
- **fdp `json` a `json0` s hranami ku clusterom (uzavreté).** Natív pred zápisom json vráti proxy hrán clustera späť (`lib/common/output.c:403`); port tlačil proxy `__0:` a teraz ich najprv vracia. Natívny fdp 16.1.1 na `2717` končil kódom 139 v každom formáte; 16.1.2 ho vykreslí a od [#303](https://github.com/knowvah/dot-engine/issues/303) sa `json` portu rovná väčšinovému rozloženiu natívnej verzie (natívne `2717` sa v 16.1.2 menilo medzi dvoma; 16.1.3 dáva iba toto).
- **2-D `mode=sgd` (akceptované, A1).** Port modeluje `hypot` z libm na macOS v `lib/neatogen/sgd.c:223` pomocou `src/common/libm-hypot.ts`. Rozloženie sa od natívu stále líši v poslednom bite `exp` (`sgd.c:216`), najviac o 0,01 bodu na testovanom grafe. Model `exp` pre macOS sa neplánuje (#133, PR 119). Keď dva uzly člena splývajú, rozloženie je NaN rovnako ako pri natíve ([#208](https://github.com/knowvah/dot-engine/issues/208); pozri [A6b](#a6b-degenerate-nan-layout)).
- **Podgraf vykreslený pred koreňom, pri fdp a osage (uzavreté).** Natív tlačí uložené hodnoty atribútov (neskoršie vykreslenie si ponechá `_draw_`, `_ldraw_` a `xdotversion` skoršieho), tlačí `inf` a `nan` ako printf v C a testuje box splinu každej hrany voči orezaniu strany (`edge_in_box`, `lib/common/emit.c:2692`). Port teraz robí všetky tri veci a rovná sa natívu, okrem jednej hodnoty ohraničujúceho boxu clustera pri vlastnom drifte fdp (1.6e-11 oproti -3.3e-11). Natívny fdp sám kolíše podľa adries haldy (`lib/fdpgen/layout.c:466,501,637`), vrátane prvého vykreslenia `graphs-fdp`, takže porovnanie používa natív bez týchto porovnaní. Vedľajším účinkom je, že `1581` ako svg získa dve prázdne skupiny `<g id="edgeN">` pre popísané slučky, ako ich má natív.

---

## Zámerne neportované (necieľové oblasti) {#intentionally-not-ported-non-goals}

Sú to zámerné hranice rozsahu, nie chyby. Knižnica cieli na **SVG**
(plus sprostredkujúce textové formáty `json` / `xdot` / `dot` / `plain` / imagemap).

- **Iné výstupné formáty.** Rastrové (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  a GUI/interaktívne backendy sú mimo rozsahu. Použite výstup SVG a v prípade
  potreby rastra ho následne skonvertujte.
- **Stránkovanie `page=` pre SVG.** Ani natívny `dot` SVG nestránkuje (zariadenie
  SVG nenastavuje príznak stránkovania), takže `page=` je na tejto ceste v oboch
  implementáciách bez efektu — uvedené tu iba preto, že ide o častý
  zdroj zmätku.
- **`gvpr`** (skriptovací jazyk na spracovanie grafov) — mimo rozsahu.
- **Pohodlné obaly pre C++** (`cgraph++`, `gvc++`) — najprv sa portuje API v C;
  idiomatická pohodlná vrstva v TypeScripte, ak by bola žiaduca, by bola
  samostatným balíkom.
- **`fontnames=svg|ps` pri meraní textu v prehliadači.** V prehliadači
  merač cez canvas zostavuje svoj font zo zoznamu rodín `fontnames=native`
  pre alias PostScript (`Times-Roman` → `Times, serif`), teda rovnakú
  tvár, akú emitor SVG predvolene vykresľuje. `TextMeasurer` nenesie žiadny
  kontext grafu, takže grafy, ktoré nastavujú `fontnames=svg` alebo `fontnames=ps`, sa merajú
  voči natívnemu zoznamu, kým SVG uvádza rodinu svg/ps. Váhy aliasov,
  ktoré CSS nedefinuje (`book`, `demi`, `light`, `medium`, `roman`),
  sa vydávajú doslovne ako v C; prehliadače ich ignorujú a vykresľujú normálnu
  váhu a merač meria normálnu váhu, aby to zodpovedalo. Výstup v Node
  nie je dotknutý (merač cez canvas nikdy nepoužíva).
- **Vstup s viacerými grafmi a `NULL` pre prázdny vstup.** `parse` a `renderSvg` čítajú
  jeden reťazec DOT tak, ako to robí `agmemread` z cgraph. Po zatváracej zátvorke prvého
  grafu `endgraph` (`lib/cgraph/grammar.y`) volá `aglexeof` (`lib/cgraph/scan.l`), ktorý
  vráti späť token konca súboru, takže za touto zátvorkou sa už nič nelexikalizuje:
  koncový text, neukončené reťazce či komentáre a ďalšie grafy sa ignorujú bez chyby aj
  upozornenia. CLI `dot` namiesto toho volá `agread` znova a vykreslí každý graf v
  súbore, takže súbor s dvoma grafmi tam dá dva dokumenty SVG a tu jeden (vykreslenie
  portu zodpovedá prvému dokumentu CLI na korpusových súboroch s viacerými grafmi
  `1845`, `2835` a `graphs-multi`, ktoré zostávajú v karanténe). Ak chcete vykresliť
  viac grafov, rozdeľte zdroj a zavolajte `renderSvg` raz pre každý graf. Pre prázdny
  vstup alebo vstup len s komentármi vracia `agmemread` `NULL` a CLI nič nevypíše;
  `parse` namiesto toho vracia prázdny neorientovaný graf a `renderSvg` ho vykreslí,
  pretože API vracia jeden `Graph` a jedno SVG na volanie.
- **Natívne mechanizmy** nahradené ekvivalentmi bezpečnými pre prehliadač: dynamické
  načítavanie pluginov (`dlopen`) je nahradené statickou registráciou modulov/renderérov;
  čítanie zo súborového systému (fonty, obrázky, konfigurácia) je nahradené spätnými volaniami
  dodanými volajúcim (napr. `setImageSizer`). Správanie je zachované; mechanizmus sa líši.

- **Typ obrázka a varovania `imagepath`.** Obrázok známy len cez `setImageSizer` (bez bajtov z resolvera) nemá typ, a preto nevypisuje varovanie `No loadimage plugin`; natívna verzia súbor vždy číta, a typ teda vždy pozná. `GV_FILE_PATH` a `SERVER_NAME` sa nerešpektujú a hostiteľa sa nikdy nepýta na názov `<dir>/<name>` z `imagepath`.

---

## Nahlásenie odchýlky {#reporting-a-divergence}

Ak nájdete výstup, ktorý sa líši od C a **nie je** akceptovanou odchýlkou vyššie,
nie je v `PARITY-dot.md` a nie je necieľovou oblasťou, je to chyba, ktorú stojí za to nahlásiť —
zdrojový kód v C je špecifikácia a neuvedené odchýlky sa považujú za chyby, nie za
akceptované správanie.
