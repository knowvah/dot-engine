---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kända avvikelser från C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine strävar efter största möjliga trohet mot den kanoniska
C-implementationen. C-källkoden är specifikationen; en ej listad skillnad
behandlas som en defekt, inte som godkänt beteende.

> **Vad ”matchar” betyder här.** Korpusens paritetsutlåtande `conformant`
> är en **snäv deterministisk tolerans**, *inte* bokstavlig byte-för-byte-likhet
> hos SVG: numeriska koordinater och banor måste stämma inom **±0.01** och allt
> icke-numeriskt innehåll (taggar, färger, text) måste vara exakt lika
> (`compareSvg(…, 'deterministic')`). I hela det här dokumentet syftar ”matchar”
> och ”konform” på det toleransutlåtandet. Fullständig definition:
> [Överensstämmelse](./conformance.md).

Där utdata *faktiskt* skiljer sig faller det i exakt en av tre klasser:

1. **Godkända avvikelser** — skillnader som vi har undersökt, förstått ned till
   grundorsaken och **medvetet valt att inte göra konforma**. Var och en är
   avgränsad, karakteriserad och motiverad nedan. Det här är inga buggar och de
   kommer inte att ”fixas” utan en specifik, separat avgränsad anledning.
2. **Spårad lång svans** — kända luckor som *kommer* att täppas till, var och en med
   en orakelförankrad rättning. De finns med aktuella antal i
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Icke-mål** — avsiktliga omfångsgränser (format och mekanismer som vi aldrig
   avsåg att återge).
4. **Medtagna upstream-rättningar (U-serien)** — ett upstream-fel i oraklet som
   vi har rättat och lämnat in som en graphviz merge request. Orakelbygget tar med
   rättningen som en patch, så porteringen och oraklet är överens. Se
   [Medtagna upstream-rättningar](#u-series).

De auktoritativa, löpande uppdaterade underlagen är
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(paritetsinstrumentpanel per indata mot inbyggd `dot`) och
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(inventering av porteringsstatus på algoritmnivå).

Den **maskinläsbara** sanningskällan för vilka grafer som är *godkända* (klass 1
nedan) är
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Verktygen sammanfogar den vid rapporttillfället: `PARITY-dot.md` skiljer **godkända
avvikelser** från den **spårade** restlistan, och regelspärren hämtar sin tillåtelselista
därifrån. Prosaavsnitten nedan förklarar varje post (A1 är aktiv; A2, A3, A6b och A8 är stängda
och bevarade som historik; A10 har inte haft någon aktiv post sedan graphviz 16.1.3 tog bort
dess id ur genomgångarna). Två CI-tester hindrar den här listan från att ruttna i tysthet:
`accepted-divergences.test.ts` säkerställer att varje godkänd graf fortfarande avviker,
och `registry-staleness.test.ts` misslyckas när en post i ett register per motor inte
längre stämmer med sin incheckade genomgångsrad.

---

## Godkända avvikelser (vi gör dem medvetet inte konforma) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Vi godkänner en avvikelse — i stället för att jaga byte-paritet — bara när **alla**
följande villkor är uppfyllda:

- Grundorsaken är en **portabilitetsbegränsning** (något som JavaScript-/
  webbläsarmiljön inte kan återge exakt), inte ett logikfel i porteringen.
- Skillnaden är **omärkbar** och bevisligen **begränsad**.
- En rättning skulle ha **oproportionerlig kostnad och påverkansyta** i förhållande till
  vinsten (typiskt: den skulle röra en delad primitiv som hundratals redan konforma
  grafer använder, och riskera regressioner för en vinst på en bråkdel av en pixel).

När vi godkänner en avvikelse karakteriserar vi den här så att användare aldrig blir
överraskade. Grafer som berörs av en godkänd avvikelse valideras mot en
**strukturell / toleransbaserad** ribba i stället för en byte-ribba.

### A1. Flyttalsdeterminism (kraftbaserade motorer) {#a1-floating-point-determinism-force-directed-engines}

**Berörda:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (de iterativa
fjädermodellmotorerna). Motorn `dot` och dess *layout* **påverkas inte** av den här
iterativa modellens determinism; de tidigare flyttalsavvikelserna i
`dot`s splinedragning (A3, A8) är stängda och bevaras nedan som historik.

> **Omfång, historiskt en omätt reservation — nu delvis mätt.** Den
> **huvudsakliga SVG-undersökningen för dot-motorn** (`test/corpus/survey.ts`) är
> fortfarande **enbart dot**: det inbyggda oraklet körs under `GVBINDIR=/tmp/ghl1613-carried`,
> som symlänkar **endast** insticksmodulerna `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` loopar över exakt `core dot_layout`
> — ingen layoutmodul för `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` finns), och
> både orakel och portering anropas med motorn `dot`. Korpus-id:n
> som `*_neato` / `*_circo` / `root_twopi` är alltså *filnamn* som läggs ut med
> `dot` i den undersökningen, inte med sin egen motor, och A1 matchar **noll**
> grafer där — inte för att motorerna bevisats konforma, utan för att just den
> undersökningen aldrig använder dem.
>
> **Men alla sex A1-motorer har nu sin egen undersökning med inbyggd motor**, via
> `test/corpus/engine-walk.ts` + `parity-report.ts` (oberoende av `GVBINDIR` —
> var och en startar `dot -K <engine> -Txdot` direkt), på två olika
> stringensnivåer som dokumenteras separat nedan: `circo`/`twopi`/`osage` körs med samma
> **±0.01 deterministiska** tolerans som dot-undersökningen, med orsaksanalys per id
> (”Godkännande på motorspårsnivå” nedan); `neato`/`fdp`/`sfdp` körs med en lösare
> **±0.5-karakterisering** med tillskrivning per id (”Karakterisering av iterativa
> motorer” nedan). Aktuella siffror över alla motorer:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Karakterisering.** Dessa motorer kör iterativa numeriska layouter vars resultat
beror på flyttalsavrundning — särskilt fused multiply-add (FMA) och
`Math.pow`, som kan skilja sig mellan JavaScript-motorer och processorarkitekturer.
Porteringen följer C:s operationsordning där den kan (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — t.ex. låser `sfdp` sig vid ~6 signifikanta siffror mot det
inbyggda oraklet med en matchad PRNG och `fma` — men exakt, koordinatidentisk
återgivning är **inte garanterad mellan plattformar**. Topologin bevaras; den
potentiella avvikelsen ligger i nodernas finare koordinater.

**Varför godkänd.** Detta är en hård begränsning med att köra i JS, inte ett
designval — samma familj som de (sedan stängda) känsligheterna för `hypot`/FMA i A3/A8. Det går inte att
garantera bitidentiska transcendenta/FMA-resultat över alla målmiljöer, så ett
byte-krav vore otestbart snarare än bara dyrt. **Att bedöma A1** (i stället för att
bara förbehålla sig) krävde ett separat paritetsspår med inbyggd motor — byggt
2026-07-11 som `test/corpus/engine-walk.ts` + `parity-report.ts`, som undersöker varje
indata under sin egen motor i stället för `dot`. Det ärliga taket för det arbetet är
att **minska** A1 till ”ingen aktiv avvikelse på referensplattformen”, aldrig att
eliminera förbehållet om olika plattformar; resultaten hittills (nedan) håller sig
till det taket: `circo`/`twopi`/`osage` har var och en dragit fram och orsaksanalyserat ett
fåtal verkliga A1/A9-fall, och `neato`/`fdp`/`sfdp` ligger nu på 100/98.6/69.4%
inom 0.5pt från inbyggd över universumet på 955 poster (graphviz 16.1.3), vilket
betyder att den portade aritmetiken (`fma.ts`, `arm-pow.ts`, matchad PRNG) håller
för de flesta grafer — och varje avvikande id i universumet på 955 poster är
individuellt tillskrivet genom injektion (lösardrift mot portfel) i stället för
att lämnas som otriagerad drift. Se karakteriseringen av de iterativa motorerna nedan.

**Godkännande på motorspårsnivå: twopi-pilfamiljen.** <a id="a1-twopi-arrows-family"></a>
Blockcitatet ovan beskriver dot-motorns SVG-undersökning, där A1 matchar noll
grafer; det separata **xdot-motorspåret** för `twopi` (`parity-twopi.json`, inbyggt
`dot -K twopi -Txdot` som orakel, `test/corpus/engine-walk.ts`) körs *faktiskt* under sin
inbyggda motor och visar ett konkret, verifierat A1-fall på 9 korpus-id:n:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`,
och (tillagt 2026-07-28, nytt i universumet på 905 poster) systerposten i directed/
`tree-graphs-directed-oldarrows` — var och en avviker på en enda dominerande kant
(`Z->I` eller `i->Z`; 12–64 skillnader i ritoperationer). Injektions-A/B (beslutsjournal, 2026-07-10, posten ”injection A/B verdicts:
twopi arrows family EXONERATED...”) bevisade mekanismen direkt:
att dumpa den inbyggda `spline_edges`s ingående `ND_pos` och injicera den i
porteringens `splineEdgesShifted` ger **fullt konform** utdata för
`graphs-arrows` (`Z->I` blir byte-identisk med oraklet, samma spline med 7/14 punkter)
— så avvikelsen är till 100 % nodpositionsdrift före dragningen ur `twopi`s
PRISM-lösare för överlappsborttagning, och porteringens splinedragning/emission är
frikänd. Det synliga symptomet på 6 av 8 id:n är ett byte av antalet bezierpunkter
(`unfilled_bezier[ptCount]: 8 vs 14`): `Proutespline`s antal anpassade delar
är känsligt för vilken sida av en hindergräns den drivna nodpositionen
hamnar på, så en position som skiljer sig mindre än en ULP efter PRISM:s iterativa
lösning vänder den anpassade splinens segmentantal (de andra 2 id:na,
`graphs-arrowsize`/`nshare-arrows_dot`, visar samma drift som en mindre
enbart positionsmässig skillnad utan byte av delantal). Godkänd på motorspårsnivå
via `test/corpus/accepted-divergences-engines.json`, som `parity-report.ts` sammanfogar i
`PARITY-twopi.md` — samma sammanfogning som `accepted.ts` gör
för dot-spårets `PARITY-dot.md`. Alla nio id:n lyder nu `oracle-nondeterministic`
på twopi:s xdot-spår, eftersom det nativa programmet självt varierar på dem: se stycket
om avgörandet nedan.

Orsaksanalysen av `oldarrows` (2026-07-28) pekade ut den exakta vändplatsen för
familjens symptom med antalet punkter. Dess `i`–`Z`–`I`-solfjäder är kollinjär på en ringdiameter, och
pathplans `directVis`-funktion `intersect()` blockerar en siktlinje när en hinderspunkt
ligger ”på” segmentet — där `wind()`s kollinjäritetstolerans på 1e-4
gör att till och med en nod 270pt från segmentet räknas som kollinjär, och
`inBetween()` (som förutsätter kollinjäritet) degenererar då till att bara testa
**x-projektionen**: hörnet blockerar om och endast om dess x ligger strikt inom
det ULP-breda intervallet mellan de två ändpunkternas x-koordinater. Vilken av de två
speglade radiella kanterna som böjs hänger därför på sista-ULP-ordningen hos
tre nominellt lika x-värden ur PRISM:s lösning — C böjer `Z->I`
(nodens `i` axelhörn hamnar inom sitt intervall), porteringen böjer `i->Z`
(nodens `I` hörn hamnar inom sitt eget). Att replikera `directVis` offline på
varje sidas dumpade hinderuppsättning återger varje sidas beslut exakt, och
att injicera oraklets `ND_pos` före dragningen i porteringen ger 0 skillnader
(`attribution-twopi.json`) — dragning och emission är bytetrogna.

**Det nativa programmet upprepar dessa kanter sedan [U13](#u13) (2026-12-26).** Före det ritade det nativa
programmet `Z->I` och `i->Z` på två eller tre sätt från körning till körning, eftersom GTS ordnar kanter efter
allokeringsadress och twopi:s överlappsborttagning triangulerar genom
`lib/neatogen/overlap.c:call_tri`. De nio id:na lyder därför
`oracle-nondeterministic` på twopi:s xdot-spår, fem av dem genom en låsning (*pin*) i
`test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Nu ger 40 av 40 körningar en och samma
utdata för varje id. Porteringen ritar `i->Z` som det nativa programmet gör sedan #336, och drar `Z->I`
där det nativa ritar den rakt: 10, 20 eller 36 skillnader i ritoperationer, alla på den kanten. Att injicera
de nativa positionerna före dragningen ger 0 skillnader på alla nio (`attribution-twopi.json`), så
mekanismen ovan gäller fortfarande; bara den kant som skiljer sig, och vilken sida som böjer den,
har ändrats. Låsningarna är borta, och de nio posterna i
`accepted-divergences-engines.json` godkänner raderna.

**Låsningar.** Listan över låsningar är tom. En låsning markerar en rad vars nativa utdata varierar på ett sätt
som genomgångens tre extra dragningar ofta missar; filens kommentar säger hur man mäter en sådan.
Genomgångens egen förteckning över sådana dragningar förs per nativt bygge
(`oracle-env.ts:oracleBuildSig`), eftersom en medtagen patch kan göra slut på variationen.

<a id="a1-fdp-b143-json"></a>`graphs-b143` på fdp `json` var också låst: det nativa programmet gav två
uppsättningar positioner för kantetiketter. Det ger en sedan [U13](#u13) (40 av 40 körningar), och
porteringen är lika med den.

`1855` är radial-/stjärnvarianten, **spegelbilden**, av samma flyttalsmekanism i PRISM före
dragningen (godkänd 2026-07-11): dess 31 löv ligger exakt på en cirkel, så
stjärnlayouten är spegelsymmetrisk och PRISM:s överlappsborttagning vilar på en
symmetriinstabil jämvikt; en skillnad på 1 ULP mellan V8 och libm i `cos`/`sin` vid 5
lövvinklar i `circleLayout`s `setAbsolutePos` väljer den motsatta spegelbassängen,
och hela den radiella layouten hamnar som exakt x-axelspegling av
oraklets (största nodförskjutning 6.04pt, bb bevarad). Injektions-A/B bevisade
båda riktningarna: att mata in C:s exakta `circleLayout`-positioner i porteringens
PRISM återger oraklet nod för nod (3e-14), och att återställa enbart de 5
ULP-avvikande lövpositionerna vänder hela layouten tillbaka till porteringens
spegel. Fullständig orsaksanalys: `.agent-notes/twopi-radial-drift-rca.md` (beslutsjournal
2026-07-11).

Samma stjärna avvek på `circo`-spåret (godkänd 2026-10-16, 599
draw-op-skillnader, högst 0.71pt) fram till [U13](#u13), och klarar sig sedan dess:
trianguleringen beror inte längre på allokeringsadresser. Förteckningen följer. Porteringen efterliknar clangs FMA-kontraktion och
evalueringsordning i `circpos.c`, så 31 av de 32 positioner som går in i PRISM
är bitexakta. Den sista avviker med 1 ULP, eftersom V8 och Apples libm avrundar
`cos`/`sin` olika vid tre barnvinklar i `positionChildren`. PRISMs
Delaunay-triangulering vänder sedan en nästan kocirkulär diagonal på
spegelaxeln. Injektions-A/B: med de nativa `cos`/`sin`-värdena stämmer porteringen
med oraklet. Med V8:s värden ger den nativa builden oraklets layout i 22 av 30
körningar och porteringens layout i de övriga 8, eftersom GTS ordnar sina kanter
efter allokeringsadress.

**Karakterisering av iterativa motorer: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Till skillnad från motorspåren för `circo`/`twopi`/`osage` ovan, som hålls till ±0.01,
jämförs `neato`/`fdp`/`sfdp` vid ±0.5pt, och vart och ett av deras avvikande id är
tillskrivet, så som beskrivs nedan — `engine-walk.ts` registrerar ett fält `tolerance: 0.5`
för dessa tre och `parity-report.ts` återger dem i ett separat avsnitt,
”Iterative engines (±0.5 characterization)”, i
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
uttryckligen **inte** jämförbart med de deterministiska godkännandegraderna på ±0.01 på andra ställen
i det här dokumentet. Aktuella antal mot graphviz 16.1.3 (universum på 955 poster; godkännandeprocenten
utelämnar indata som C-oraklet inte kan rendera och indata där nativ utdata varierar från körning
till körning, enligt [Överensstämmelse](./conformance.md)):

| motor | undersökta | inom ±0.5pt | icke-konforma | portfel / timeout | orakelfel | orakel icke-deterministiskt |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Ingen indata är icke-deterministisk längre. De nativa utdata varierade från körning till körning
tills graphviz triangulerade utan GTS ([U13](#u13)). `share-b51` och
`graphs-b143` på `fdp`, och `linux.x86-neatosplines_neato1` på `sfdp`, lyder nu
likadant vid varje dragning, och klarar sig. Det gör även `2620` och `windows-proc3d` på `fdp`
(40 av 40 körningar, 2026-12-26), och de avviker genom lösardrift. `1879` på `fdp`
(`splines=compound`) var ett portfel tills kantdragning som undviker kluster porterades
([#354](https://github.com/knowvah/dot-engine/issues/354)); nu avviker den enbart genom
lösardrift. Fyra av `fdp`:s sex orakelfel är
[renderingshoppningen](#render-skip-16-1-2) på `fdp` självt.

(Universumet krympte från 957 till 955 den 2026-12-25: `2783` och `2784` lämnade
genomgångarna för dessa motorer, `circo` och `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Nativ fdp kraschade tidigare på `2239` och, i vissa körningar, på `2620`. Patch `0011`
([U8](#u8)) gör slut på båda krascherna. `2239` renderas nu likadant varje
gång och porteringen skiljer sig bara genom lösardrift; detsamma gäller `2620` sedan
[U13](#u13).)

(Universumet växte från 942 till 957 med de fullständiga genomgångarna 2026-12-16 till 12-18:
15 id kom med i `dot`-undersökningens conformant-mängd, `2783` och `2784` bland dem.)

(Universumet växte från 933 till 942 vid graphviz 16.1.3 utan någon portändring.
11 id kom med i `dot`-undersökningens conformant-mängd: `1367` (bytetrogen indata,
`678646ad`), de fem #314-id vars bilder nativt nu hittar, och fem indata
som #298 släppte in. `2783` och `2784` lämnade den.)

(Universumet växte från 898 till 933 vid graphviz 16.1.2 utan någon portändring:
53 id som tidigare portfixar redan hade gjort conformant kom med i genomgångarna
när `dot`-undersökningen kördes om, och de 18 id med hoppad rendering lämnade dem.)

(Godkännandegraden för `fdp` steg från 77.5% eftersom den tidigare incheckade
genomgången föregick porteringsläget från det föregående uppdraget.
Godkännandegraden för `neato` steg från 90.5% när de sammanslagna stress-kärnorna från
16.1-disassemblyn nådde produktionens kD-väg (uppföljningar efter 16.1, del 5, T15): 83
id som hade avvikit på grund av lösardrift godkänns nu, bland dem den tidigare
godkända residualen per id `2619_2`, vars godkännande är avvecklat; vid graphviz 16.1.2 var
de två `neato`-id:n utanför ±0.5pt `2784` (A10) och `2371` (A1-drift); vid
16.1.3 är `2784` utanför genomgångarna till nästa `dot`-undersökning (#358) och `2371`
är det enda.)

(Den första genomgången, 2026-07-11 vid 762 poster, mätte 263/311/260 inom
±0.5pt — hoppet till dagens nivåer kom från rättningar per id som landat sedan dess,
främst neatos oportade hantering av `user_pos`/`P_SET`, konsolideringen av
motorinitieringen och rättningen av `setEdgeType` (makro mot funktion).)

Till skillnad från vid första genomgången är de avvikande raderna i universumet på 955 poster
alla individuellt tillskrivna mot graphviz 16.1.3: injektionsverktyget
(`test/corpus/attribute-divergence.ts`) matar in det inbyggda oraklets
`ND_pos` före dragningen i porteringen och jämför på nytt, och varje
avvikande id är `drift-exonerated` (porteringens dragning och emission
återger oraklet exakt när lösardriften är borttagen). De sista att
tillskrivas var sfdp-nykomlingarna `2753` och `2754`
([#257](https://github.com/knowvah/dot-engine/issues/257)) och `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)), 2026-12-26. fdp `1436`
var ett undantag fram till
[#211](https://github.com/knowvah/dot-engine/issues/211), och fdp `2717`
fram till [#303](https://github.com/knowvah/dot-engine/issues/303)
porterade 16.1.2:s `mapc` (se [16.1.2-porteringar](#pending-16-1-2-ports)): porteringen
ger nu det nativa programmets majoritetslayout. Vid graphviz 16.1.2 varierade de nativa utdata för
`2717` mellan två layouter (majoriteten i 13 till 18 av 20 dragningar, beroende på
format); 16.1.3 ger bara majoritetslayouten, och `2717` klarar sig i varje
genomgång. fdp `1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` och
`2769_2` var ett och samma deterministiska fel
([#224](https://github.com/knowvah/dot-engine/issues/224)) och klarar sig i varje genomgång
sedan det rättades: två kluster, eller ett kluster och en nod, med samma namn delar en
härledd nod i nativ `deriveGraph`, och porteringen byggde två. Om en kant utgår från
det första av två syskonkluster med samma namn får det nativa programmet segmenteringsfel
(`agedge` på en nod i en annan graf); porteringen ritar grafen och bortser från den
kanten medan den placerar klustrets noder. En var en separat godkänd residual per id: sfdp `241_0`:s
drift i värdens libm-`pow` (omdiagnostiserad av T28; dess injektionsrad lyder
`drift-exonerated` sedan `12dddc48`). Den är under 0.01 pt sedan
[#450](https://github.com/knowvah/dot-engine/issues/450) och dess
godkännande är avvecklat. sfdp `2556`:s NaN-layout var en
andra; den är lika med den inbyggda sedan
[#208](https://github.com/knowvah/dot-engine/issues/208) och dess godkännande är
avvecklat ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` klarar sig sedan
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (se fdp-stycket
under A9). fdp `2471` och sfdp `2371`
behöll tidigare kantetikettpositioner (`lp`) som skilde sig efter injektion, dvs.
xlabel-placeraren valde en annan kandidat. `2471` löstes när
porteringens `dotneato_closest` började avrunda som clangs sammanslagna de Casteljau-beräkning
och DIST2: kantetiketternas ankare skilde sig med 1–2 ULP, vilket tippade
placerarens strikta inneslutningstest. `2371` löstes när porteringens R-träd kopierade
rektanglar som värden, som C gör. Den inbyggda fdp-layouten för `2471` varierar från körning
till körning, så dess rad registrerar en körning. (sfdp `42`
är A1-drift, se [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)

**Var sfdp:s solverdrift börjar (del 10, T2).** En instrumenterad nativ sfdp, spårad mot porteringen på små id:n, avviker först i sista biten av `pow(dist, 1-p)` i repulsionskraften (`lib/sfdpgen/spring_electrical.c:625,617`; porteringen `spring-electrical.ts:260`). På `flatedge` ger `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` `...8811p+2` nativt och `...8812p+2` i porteringen; `graphs-p` och `1767` börjar på samma sätt. Adaptiv kylning förstärker biten: den når `x[0]` i iteration 5, `max|dx|` är 2.4e-9 i iteration 100 och 3.9e-5 i 200, och steget slår om i iteration 244. Två kontrollerade körningar bekräftar det. Med nativets bitar vid exakt dessa 8 anrop blir `flatedge`s spår på 62090 rader identiskt, och med macOS verkliga `pow` bakom ett Node-API-tillägg har 288 av de 292 id:n som inte klarade sig bitidentiska spår (de andra 4, alla `overlap=false`, skiljer sig bara vid `xfinal`). Operationsordning och fusion i solvern, multilevel, quadtree och gles kod har uteslutits. Detta är värdens libm, accepterat under A1 (se `pow`-punkten i listan över kända luckor nedan); `src/` ändrades inte, så antalen förblir 632 av 929. Experimentet som bara gick på macOS nådde cirka 923 av 929; det mäter orakelts `pow` och är inte något biblioteket kan göra på varje värd. `Math.pow` i repulsionskraften klarar 153 av de 292 men får 6 id:n som klarar sig i dag att regrediera, så den tillämpades inte. Tabellens sfdp-rad är lika med den i [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 3 avvikande plus 291 accepterade ger 294 vid graphviz 16.1.3, och ett id
(`linux.x86-neatosplines_neato1`) står där som icke-deterministiskt hos oraklet.

Klassgodkännandet nedan formaliserar den frikända mängden; aktuella antal finns i
instrumentpanelerna per motor
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Klassgodkännande av A1-drift (iterativa motorer, beräknat medlemskap).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
innehåller en **klass**post `"A1-drift"` per iterativ motor (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — skild från de
poster per id som används i spåren för `circo`/`twopi`/`osage` ovan (D2,
`plans/iterative-parity-campaign/decisions.md`). Till skillnad från en post per id
räknas aldrig klassmedlemskapet upp för hand i registret: `parity-report.ts`
beräknar det vid rapporttillfället ur motsvarande `attribution-<engine>.json`
(T1:s injektionstillskrivningsverktyg, `test/corpus/attribute-divergence.ts`)
— varje avvikande id vars inbyggda `ND_pos` före dragningen injicerades i
porteringen och jämfördes på nytt, och som konformerar vid ±0.5, får `verdict: 'drift-exonerated'` i
den filen, vilket betyder att de två motorernas iterativa lösare konvergerade mot
numeriskt olika men var för sig internt konsekventa layouter (en skillnad i
flyttalsackumulering enligt A1-karakteriseringen ovan, inte ett fel i porteringens dragning
eller emission). Belägg per id — hinkform, antal skillnader före och efter injektion,
detektering av enhetlig translation/spegling — finns i själva
tillskrivningsartefakten, och dubbleras inte i det här dokumentet eller i registret (D2). Ett id
som senare börjar passera helt, eller vars omtillskrivning ändrar utlåtandet,
faller ut ur klassen automatiskt vid nästa omgenerering av rapporten — ingen inaktuell
godkännanderedigering krävs, och inget vaktprov faller. Motorer vars
`attribution-<engine>.json` ännu inte har genererats återger klassen som
”attribution pending” med noll medlemmar, identiskt med att inte ha något godkännande
alls — klasseposten får föregå sin data (se
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Textmätning (typsnittsmått) → etikettdriven layout — STÄNGD <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Status (2026-07-01): stängd.** Inget korpus-id är längre godkänt under den här
klassen; avsnittet bevaras som historisk dokumentation av mekanismen och av den
injicerbara kopplingspunkten `TextMeasurer` som neutraliserade den.
Successiva rättningar av textmätningen (övergången till `EstimateTextMeasurer`,
typsnittsmedvetna vertikala mått, rättningen av icke-ASCII UTF-8-byte) löste nästan
varje etikettdriven layoutavvikelse som tidigare fanns här. **`proc3d`** —
det tidigare kanoniska A2-exemplet — är helt **`conformant`** i alla tre
korpuskataloger (`graphs-`/`share-`/`windows-proc3d`): matchande bbox, noll
skillnader i banddata, noll skillnader i etikettankare.

**De sista medlemmarna drogs tillbaka (2026-07-01).** **`NaN`-familjen**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) fördes här långt efter att dess
nodgeometri redan matchade C exakt (76/76 referenspunkter). Dess verkliga
residual — 8 ändpunkter hos raka kanter på fyra motsatta tvåcykelpar
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) förskjutna 6–14 pt — diagnostiserades om och visade sig vara
**ingen typsnittsmåttseffekt alls**, utan två portfel i dots
dragning av multikanter (uppdrag `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Filordning för motsatta par.** Porteringen sorterade om varje grupp av parallella
   kanter efter ursprunglig skapandesekvens innan Multisep-filförskjutningar tilldelades; C
   tilldelar filer i den ordning edgecmp samlar dem (MAINGRAPH:s framåtriktade
   representant först, AUXGRAPH:s omvända medlem som andra — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). En tvåcykel vars omvända medlem deklarerades först
   ritade varje kant i den andras 18 pt-korridor.
2. **Falsk platt angränsning på sammanslagna kanter mellan ranker.** `markAdjacent`
   markerade `ND_other`-poster utan C:s skydd för samma rank
   (`flat.c:272-276`), så att `groupSize`s genväg för platt angränsning svalde
   gruppavbrott i portcmp.

Med båda rättade troget är familjen **`conformant`** i alla tre
kataloger (per element: 0 noder, 0 kanter som skiljer sig), och samma mekanism
stängde `42`, `clust2`, `ngk10_4` (structural-match → conformant) och flyttade
`b124` från diverged till structural-match — alla på tvåcykel-/parallellpar.

**Båda undersökningssidorna kör samma estimator — mätningen är neutraliserad.**
Det inbyggda orakel-`dot` körs under en headless `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) som endast symlänkar
insticksmodulerna `core` och `dot_layout` — ingen textlayoutmodul för `gd`/`pango`/`quartz`.
Med den platsen tom faller graphviz tillbaka på sin inbyggda
`estimate_textspan_size`. TypeScript-porteringens `EstimateTextMeasurer`
(`src/common/textmeasure.ts`) är en trogen portering av samma rutin och är
standard i Node, löst av `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Båda sidor i varje paritetsjämförelse
mäter därför text med identisk estimator** — verkliga FreeType-/pango-glyfsteg
kommer aldrig in i jämförelsen. Därför pekar en regression i utlåtandet här på
layoutkod, inte på ett typsnitt, och därför löste en rättning av estimatorns egna
buggar (räkning av UTF-8-byte, typsnittsmedvetenhet i vertikala mått) större delen av
den här klassen helt i stället för att bara minska ett glapp i typsnittsmått.

**Den injicerbara kopplingspunkten `TextMeasurer`.** Den här neutraliseringen är bara möjlig
eftersom textmätning är en avsiktlig kopplingspunkt, inte hårdkodad i någon av
motorerna. `TextMeasurer` är ett gränssnitt med en metod (`measure(text, font, size,
flags) → {w, h, …}`) som injiceras i varje anropsställe som storleksbestämmer etiketter —
`polyInit`, `recordInit`, `initEdgeLabels` och `makeNodeLabel` tar var och en
mätaren som parameter; ingenting mäter text via en global. Den låses för tester/CI via
`setTextMeasurer(...)` eller `GV_TEXT_MEASURER=estimate`.
Kopplingspunkten gör det också möjligt att *bevisa* att en residual enbart beror på mätning: mata in i porteringen de
exakta bredder som C mätte (inhämtade från oraklet) och kontrollera om layouten
då återger C exakt. Det experimentet var det som ursprungligen motiverade
A2-utlåtandet för `proc3d` (se den historiska bilagan nedan) — tekniken
är fortfarande giltig. Dess omvändning avvecklade klassen: eftersom mätningen
bevisligen var neutraliserad på båda undersökningssidorna kunde `NaN`-kantresidualen inte
vara en typsnittsmåttseffekt, vilket tvingade fram omdiagnosen som hittade de två
dragningsfelen ovan.

::: details Historisk analys (ersatt 2026-06-30) — bevarad för dokumentationens skull
Materialet nedan beskriver ett tidigare tillstånd för den här klassen, innan
övergången till `EstimateTextMeasurer`, de typsnittsmedvetna vertikala måtten och
rättningen av icke-ASCII UTF-8-byte stängde större delen av den. Det beskriver inte längre aktuellt
beteende — det behålls bara så att resonemanget som ledde hit inte går förlorat. I
synnerhet: (1) breddsiffrorna för ”inbyggd C” i mätningstabellen nedan
är **FreeType**-värden från en renderingsväg med verkliga typsnitt; paritetsundersökningen
använder aldrig den vägen — båda sidor kör `estimate_textspan_size` (se
ovan) — så tabellen speglar inte hur paritet mäts i dag; (2)
överlagringsbilderna och golden/vår-renderingarna nedan visar en **icke-korpus-**
`proc3d` (`graphs/directed/proc3d.gv`, ~2620 pt) som inte ingår i
paritetsundersökningen; korpusens `proc3d`-varianter är nu konforma med noll
skillnader, så det finns ingen överlagring att visa för dem; (3) berättelsen om
nod-x för `NaN`/`ratio=compress` nedan är ersatt — aktuell mätning visar att alla 76 nodpunkter
matchar exakt, så kedjan breddfel → nodförskjutning som den beskriver
inte längre gäller för `NaN`.

**`NaN` under `ratio=compress` (historiskt).** Familjen
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) var ett
A2-fall vars utlåtande då hamnade på *diverged* snarare än
*structural-match*. Vägen för komprimerad x-nätverkssimplex var trogen — varje
villkorsindata matchade C (breddvillkorets värde, `containNodes`-minlens,
antal hjälpkanter 471/vikt 1612, `lrBalance` och rankordningar var alla identiska)
*utom* de halva bredderna hos 9 noder, som mätaren rapporterade 0.5–1.03 pt
bredare än C. Packningen med vikt 1000 i `ratio=compress` gjorde de normalt slacka
vänster-till-höger-separationsvillkoren **bindande**, så det subpixelbreddfelet
— osynligt utan compress — kom upp till ytan som en inre x-förskjutning på −3..−5 pt. Den
förskjutningen fick den raka splinen `Target<->TThread` att hamna 0.55 pt
bortom en nodrutans vägg, så att dragningen böjde den till en extra bezierdel (7
punkter mot C:s 4) — en *strukturell* skillnad, därav *diverged*. Att tvinga de 9 bredderna
till C:s värden återgav C exakt (nod-x 53/76→0/76 avvikande; spline 7→4 punkter),
vilket bekräftade att residualen till 100 % berodde på typsnittsmått uppströms, inte på compress- eller
splinekoden, **för just den tidigare avvikelsen**. Fullständigt underlag (med en visuell
golden-mot-vår-jämförelse bredvid varandra + överlagringen av skillnaden mellan splinen med 4 och 7 punkter):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (skriftlig
genomgång: `…/nan-compress-xcoord.md`).

**Exempel på mätning av typsnittsmått (historiskt — FreeType mot estimat).**
Inbyggd Graphviz mäter, när den körs med en riktig textlayoutmodul (inte det headless
orakel som paritetsundersökningen använder), text med glyfsteg från FreeType/libgd.
Porteringens `EstimateTextMeasurer` replikerar inte en glyfrastrerare. För de flesta strängar
stämmer de två exakt överens; för vissa skiljer de sig med
en bråkdel av en punkt. Uppmätt exempel — Times-Roman 14 pt, strängen
`"/home/ek/work/src/lefty/lefty.c"` (31 tecken):

| | bredd |
|---|---|
| inbyggd C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimat) | 176.75 pt |
| delta | **+0.75 pt (+0.43%)** |

Samma nods andra etikettrad, `"93736-32246"`, mättes **identiskt**
(96.00 pt för båda) — felet är strängberoende och ackumuleras per glyf,
det är inte en enhetlig skalfaktor. Det här glappet mellan FreeType och estimat är verkligt men är
**inte** vad paritetsundersökningen mäter (båda sidor kör `estimate`); det skulle
bara spela roll om utdata från @knowvah/dot-engine jämfördes med en C-rendering med verkliga typsnitt
utanför den här undersökningen.

**Följdeffekt på den tidigare `proc3d`-avvikelsen (historiskt).** Etikettens
bredd styr nodstorleken, som styr layouten:

1. En bredare etikett → en något bredare nodruta (för en *ellips*nod skalas bredden
   dessutom med √2, så +0.75 pt text → +0.53 pt halv bredd).
2. Nodernas halva bredder sätter vänster-till-höger-separationsvillkoren i
   nätverkssimplex för x-koordinater; de villkoren `ROUND()`-as till
   heltal, så en breddändring på subpixelnivå kan välta ett villkor från *N* till
   *N+1*.
3. Nätverkssimplex väljer då en annan — men lika optimal —
   heltalstilldelning av x, vilket förskjuter vissa nodpositioner i x med 1–2 enheter.

För icke-korpus-`proc3d.gv` (`graphs/directed/proc3d.gv`, ~2620 pt, inte
medlem i paritetsundersökningen) gav det en skillnad på **≤ 3.55 pt** i utsträckning i x
(**0.13%**), överlagrad nedan — **grönt = inbyggd C-`dot` (golden), rött =
@knowvah/dot-engine (vår)**:

![proc3d, överlagring av golden och vår: grönt = C, rött = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Förstorad syntes kanten nästan helt på de långa ovala
etiketterna med filsökvägar:

![proc3d, överlagring förstorad på de breda ovala sökvägsetiketterna: grönt = C, rött = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — inbyggd `dot` | Vår — @knowvah/dot-engine |
|---|---|
| ![proc3d renderad av C Graphviz](/img/proc3d-golden.svg) | ![proc3d renderad av @knowvah/dot-engine](/img/proc3d-ours.svg) |

Den fristående genomgången (grundorsak, siffror per mått, reproduktionskommando)
finns på en egen sida:
[**proc3d — den kanoniska A2-avvikelsen i typsnittsmått (historisk)**](/sv/divergences-proc3d-a2).
Den sidan beskriver en löst avvikelse på en indata utanför korpusen; de aktuella
korpusvarianterna av `proc3d` är konforma.

**Varför den godkändes på sin tid.** Att byte-matcha FreeTypes glyfsteg
över alla typsnitt och strängar skulle ha krävt att dess
måtttabeller, hintning och avrundning replikerades — stort, ömtåligt och ändå inte
garanterat exakt. Textmätaren är en delad primitiv: varje etikett i
korpusen går genom den, så en rättning riktad mot en sträng riskerade att ge regressioner
för andra mot en omärklig vinst.
:::

### A3. `hypot`-oavgörande i splinedragning (`dot`) — STÄNGD {#a3-hypot-tie-break-in-spline-routing-dot}

**Status (2026-10-12): stängd.** Inget korpus-id godkänns längre under den här
klassen; avsnittet bevaras som historisk dokumentation av mekanismen. De tidigare
medlemmarna (`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`,
`graphs-decorate`, `2371`) är alla **`conformant`** i den nya genomgången
(`test/corpus/parity-probe.json`).

**Mekanismen, och vad som stängde den.** Splineanpassaren (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) delar en anpassad bezier vid den inre
dragningspunkt som har störst avvikelse. På en geometriskt symmetrisk kanal skiljer
sig kandidaternas avvikelser med ~1 ULP, så vinnaren avgörs av aritmetikens sista
bit. Porteringen hade tillskrivits ett oreducerbart glapp (”Apples `hypot`
matchar ingen portabel `hypot`”) och kompenserade med ett tolerant,
translationsekvivariant oavgörande. Den tillskrivningen vederlades: oavgörandet
avgörs av C:s *exakta* aritmetik, som går att återge. Commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) portade
den: libms `hypot` för avståndet (`route.c:448`), C:s strikta `>`-jämförelse
(`route.c:139`) och clangs `fp-contract`-sammanslagning av bezierevalueringen
(`route.c:137-138`), determinanterna i `mkspline` (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) och `B23` (494). Det toleranta oavgörandet är
borta; knuten för `241_0` är låst i C:s dragningsram, eftersom C inte är
translationsekvivariant vid sådana oavgjorda lägen. Detta stängde `2368`, `2371`,
`2413_1`, `2413_2`, `graphs-b100`, `graphs-b104` och `graphs-decorate`. Vid graphviz 16.1.1 avvek `2368` återigen av ett orelaterat skäl, nativets ändring av `flat_reorder` ([#158](#pending-16-1-1-ports)); den är conformant igen nu när ändringen har porterats.

`241_1` var inget `hypot`-oavgörande: den stängdes av `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
grupperar varje angränsande platt kant som delar en huvudkant i ett enda
anrop av `make_flat_adj_edges` och testar efter portar över hela gruppen, så ett
portlöst syskon till en kant med port dras genom hjälpgrafen. Porteringen
delade gruppen efter förekomst av port och drog syskonet genom
`makeSimpleFlat`, vars klippning hamnar på en annan `bezier_clip`-punkt
(54.28 mot inbyggd 54.46).

Båda rättningarna verifierades med nya korpusgenomgångar utan regressioner
(journalrader ”T5 land” och ”T6 land”,
`plans/plantuml-tracker-2/decision-journal.md`).

**Belägg före rättningen (historiskt).** `2368` var referensmedlemmen.
Dess båge `376->76` delades mot motsatt hörn jämfört med C; grafen och
de rättningsföregående banorna från C och porteringen för den bågen bevaras för
protokollet.

::: details Grafdefinition (`2368.dot`)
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


### A4. Orakel i ett erkänt trasigt tillstånd (familjen init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Sedan graphviz 16.1.2 skriver oraklet ingenting för den här familjen.** `dot`
> hoppar nu över renderingen när layouten rapporterar ett fel, så `1939`, `2470`, `2471` och
> `2796` är orakelfel i undersökningen, inte conformant- eller
> diverged-rader; `1435` påverkas inte. Porteringen renderar dem fortfarande som beskrivs
> nedan. Se [16.1.2:s renderingshoppning](#render-skip-16-1-2). Texten nedan beskriver
> tillståndet till och med graphviz 16.1.1.
>
> **`graphs-structs` ingår inte längre.** Ett avrundningsfel lade ändpunkten
> för dess kant med postport utanför dragningspolygonen. Det patchade oraklet
> tar emot den punkten sedan graphviz!5265 ([U12](#u12)): det drar kanten, och
> porteringen är lika med det sedan [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` och `2825` ingår inte längre.** Var och en har en nod i ett kluster och
> i en rankgrupp som deklareras efter det, vilket förstörde klustrets ranger.
> graphviz!5195 rättade den orsaken ([U2](#u2)). Det patchade oraklet har rättningen och
> porteringen följer den sedan [#376](https://github.com/knowvah/dot-engine/issues/376): båda
> graferna läggs ut utan fel, och porteringen är lika med det nativa programmet. Det som sägs
> om dem nedan är läget före den rättningen.

**Berörda (graphviz 16.1-genomgång):** `1435` (structural-match, maxΔ 0.39 på
en spline-kontrollpunkt; var 503 mot 15.x-oraklet — nedgången bisekterades inte) och
`1581` (diverged: antal barn på toppnivå 39 mot 22, maxΔ 0). Familjemedlemmarna
`1939` och `2825` är **conformant** och har ingen post, och `2470`
och `graphs-structs` anslöt sig till dem 2026-07-11 (båda kollapsade till conformant
sedan ortho-rättningarna för adjacency-spill/chancmpid, fmadd `polylineMidpoint` och
half-even-avrundning av oavgjorda värden landat — porteringen återger nu oraklets
återhämtningsutdata exakt, inklusive de identiska förlorade kanterna); deras
godkännandeposter är avvecklade. **`2796` och `2471` anslöt sig till dem
vid graphviz 16.1** (båda `conformant` i den nya genomgången, godkännandeposterna
avvecklade): porteringen och 16.1-oraklet är nu överens om återhämtningsutdata för
`init_rank`, inklusive de förlorade kanterna. Orsaken isolerades inte med bisektion
(16.1-porteringen av dotgen `3cfbf55c` och rättningen av konsumtionen av förlorade
kanter `5b6b9bfc` är kandidaterna); beskrivningen av `init_rank` nedan bevaras som
klassens mekanism, och de två id:na är fastlåsta som conformant av paritetsgenomgången.

`1581` och `2825` var återhämtningsfall efter krasch (uppdraget fix-element-count-bucket):
fuzzer-/degenererade indata där uppströmstesterna hävdar **enbart**
att dot inte kraschar (`test_1581`: ingen ASan-överträdelse; `test_2825`: ingen
krasch när `rebuild_vlists` returnerar -1). C råkar ut för ett internt `Error:`
(`install_in_rank` / `rebuild_vlists: lead is null`) och dess återhämtning
kastar bort layoutinnehåll; porteringen når de **identiska besluten om
borttagning av ranksets** (varningsparitet verifierad: samma nod-/grafnamn i
`mark_clusters`-varningarna ”already in a rankset”, cluster.c:317-320).

`2825` är nu helt stängd. Uppdraget fix-2825-rebuild-vlists (efter 1581)
stängde först glappet ett lager: porteringen når C:s *exakta* interna felläge
— byte-identisk stderr inklusive meddelandeordning
(`Error: rebuild_vlists: lead is null for rank 1` därefter den oprefixade
fortsättningen `agerr(AGPREV, ...)`, `concentrate=true may not work
correctly.`) — där `dotLayoutPipeline` korrekt propagerar
`dot_position`s misslyckande för att hoppa över `dot_splines`/`dotneato_postprocess`,
som i C:s `dotLayout` (`if (r != 0) return r;` efter `dot_position`,
dotinit.c:322-325). En uppföljning (del 2) stängde sedan det återstående glappet i
renderingslagret: C:s `emit_node` spärrar varje nod med `node_in_box(n,
job->clip)` (emit.c:1806-1809), och på den här avbrottsvägen är `job->clip` degenererad eftersom
`GD_bb` aldrig sattes av `set_aspect` (inne i den överhoppade
svansen av `dot_position`) — så C emitterar *noll* noder, bara de (likaså
degenererade) klusterramarna. Porteringen portade samma `node_in_box`-spärr
(`src/gvc/device.ts:renderNode`, med `job.bb`/`job.pad` som
motsvarighet för en enda sida till `job->clip`) och slutade räkna om en
rimlig bbox ur levande nodpositioner när `g.info.bb` inte är satt
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` ordagrant, som
`init_gvc`s `gvc->bb = GD_bb(g)`, emit.c:3272) — varje layoutmotor
sätter redan `g.info.bb` själv innan `render()` körs på varje väg utan avbrott, så detta är byte-identiskt på friska grafer och ändrar bara utdata
på den här avbrottsvägen. `2825` är nu `conformant` (utdata med 4 element,
byte-identiska med oraklet). Se
`.agent-notes/2825-rebuild-vlists-abort.md` för det fullständiga mekanismspåret
för båda delarna. `1581` når aldrig det inkonsekventa tillståndet alls (en
*annan* uppströmsbugg i klusterfönster, inte `rebuild_vlists`), så den
lade ut sin överlevande graf i sin helhet; det glappet stängdes med
[#376](https://github.com/knowvah/dot-engine/issues/376). Oraklets utdata
för `1581` är återhämtningsskräp utan uppströmsdefinierad semantik. Belägg:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). På
var och en av dessa indata är det **C-oraklet** som är trasigt, enligt
graphviz egen bedömning: `2471`, `1939` och `1435` är
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
uppströms (ärenden
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), jfr
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); det enda
rättningsförsöket, [utkast-MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
är fortfarande ett osammanfogat utkast (senast redigerat 2026-03-20). `graphs-structs` var
den urgamla förlustklassen för postruttning (#102/#242/#274/#1323) som stabila
graphviz 15.0.0 renderar korrekt — en regression i orakel byggt från utvecklingsgrenen,
rättad av graphviz!5265 ([U12](#u12)).

**Vad C gör.** På `init_rank`-medlemmarna (`2796`, `2471`, `1939`)
sluter native dots hjälpgraf för x-koordinater en riktad cykel genom
klustrens väggvillkorskanter; dess
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
kan inte skanna alla noder, skriver ut `Error: trouble in init_rank`, och
layouten fortsätter från det återhämtningstillståndet — på `2471`/`2796` slutar den i
skräp från `Pshortestpath`-triangulering och förlorade kanter. På `1435` och
`graphs-structs` är det trasiga steget pathplan självt (återvändsgränder i
triangulering med örklippning; en förlorad postportkant).

**Indata verifierade, därefter gjorda trogna (det här är den bärande delen).**
Uppdraget `verify-oracle-bug-family`
([brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
dumpade villkorsgrafen som båda sidor matar in i nätverkssimplex, rad för rad,
för varje familjemedlem — och fann att porteringens tidigare ”rena” beteende på
den här familjen kom från **fyra verkliga portfel**, alla rättade:

1. `flatEdges` hoppade över C:s
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)-
   anrop, vilket lämnade klustrens rankfönster inaktuella efter infogning av vnoder för platta etiketter
   (enbart detta fick porteringen att förlora **9** kanter på `2471` där C
   förlorar 6).
2. Straffet för kanter i samma `group` utlöstes på självloopar i stället för på
   ändpunkter i samma icke-tomma grupp
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` använde C:s `_WIN32`-värde 100; orakelplattformen använder 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. En återvändsgränd i trianguleringen avbröt `Pshortestpath` i stället för C:s
   varna-och-fortsätt + reservväg med rak linje
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Efter rättningarna är familjens NS-villkorsdumpar **radidentiska** med C
(253 rank2-anrop på `2471`; alla anrop på `1939`/`1435`/`graphs-structs`),
och porteringen följer C genom den erkänt trasiga återhämtningen: samma
förlorade kanter (`3->16` på 2796; de identiska 6 på 2471), samma elementträd.
`1939` blev helt konform. De återstående numeriska deltana (och 1435:s
avvikande pathplan-skräp) är beteende *inne i* återhämtningstillståndet, som
projektets policy medvetet inte jagar.

**`2723` (segmenteringsfel; fastnaglad, inte jagad).** Inbyggd `dot` får segmenteringsfel (exit 139)
på `tests/2723.dot` (oriktad, grupper med `rank=same`, märkta kanter), så C har
ingen utdata att matcha. Uppströmsärende
[#2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) är öppet och
`tests/test_regression.py:test_2723` är `xfail`. Porteringen kastar
`InternalError` (`INTERNAL_ERROR`, med en `TypeError` som orsak från
`src/layout/dot/flat.ts:flatLabelYpos`, där `rank[r-1]` är odefinierad). Utan
korrekt orakel står det ärliga misslyckandet kvar och porteringen ändras inte;
`src/layout/dot/flat-2723.test.ts` låser det. Uppdatera det testet om uppströms rättar
ärendet.

**Policyanmärkning.** Den tidigare hållningen för A4 (”porteringen uppfyller ärendets
förväntningar; replikera inte”) byggde på tron att porteringens
acykliska hjälpgraf kom från en harmlös lokal variant. Så var det inte — den kom
från defekt (1), som bevisligen förfelade `2471`. Trohet mot C-källkoden
vann: porteringen återger nu C:s erkänt trasiga utfall från
verifierat identiska indata, och varje post här bör **mätas om
när uppströms rättar motsvarande ärende** (oraklets utdata
kommer att ändras; räkna med att dessa id:n lyser upp som regressioner vid den uppgraderingen — det
är avsikten, inte röta).

**Belägg.** Jämförelsesidor per id (renderingar bredvid varandra + beläggsposter):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`tillägg efter rättning för 2796`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(baslinjen före rättning bevarad i
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnosartefakter: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Ogiltiga indatabyte (teckenkodningsrepresentation) {#a5-invalid-input-bytes-encoding-representation}

**Berörda:** inga i undersökningen sedan #207. `1367` var den enda posten
(diverged, maxΔ 0, en strukturell skillnad); den är **conformant** nu och dess
godkännande är avvecklat. Det som blir kvar under A5 är sträng-API:ets egen begränsning och
de två styckena nedanför den.

**Vad som skilde sig.** `1367` innehåller en naken UTF-8-fortsättningsbyte (`0x80`) i ett
nodnamn. C behandlar nakna fortsättningsbyte 0x80–0xBF som ”giltiga tecken
som representerar sig själva” (`lib/common/utils.c:htmlEntityUTF8`, ingen varning),
och `<title>`-texten för nodnamn förbigår teckenuppsättningskonverteringen helt (`agnameof`-byte
flödar rakt till `gvputs_xml`). Orakel-SVG:n innehåller därför
råbyten och är **inte giltig UTF-8** trots sin deklarerade kodning. Korpusverktyget
brukade avkoda en sådan fil som Latin-1 (`0x80 → U+0080`), så
porteringen avgav välformad UTF-8 (`\xc2\x80`).

**Hur den stängdes.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
ger porteringen C:s bytemodell. `parse` tar emot filens byte som en
`Uint8Array`; en byte som inte ingår i någon välformad UTF-8-sekvens förs vidare
som ett oparat lågt surrogat (U+DC00 + byten), mäts som en byte och
skrivs tillbaka som den byten av `encodeBytes`. Korpusarbetarna läser och
skriver nu byte, så samma ändring stängde resten av familjen: `1472`
(etikettbredder, byteantalet för xdot-`T`, båda Latin-1-reservvarningarna; bytelika
med det nativa programmet på `-Tdot` och `-Txdot`), `plain`-raderna för `graphs-b56` på
sju motorer och `json`-raderna för `share-Latin1` och `windows-Latin1`.

**Vad en sträng fortfarande inte kan.** `renderSvg`, `tryRenderSvg` och
`renderSvgAsync` tar emot en sträng, och det gör även `parse(string)`. En sträng har inget
sätt att säga ”byten `0x80`”: U+0080 är den giltiga tvåbytesekvensen
`C2 80`, och det är den som porteringen mäter och skriver för den. En anropare som
behöver det nativa programmets resultat för en fil som inte är giltig UTF-8 ger `parse`
byten. Detta är API:ets kontrakt, inte en avvikelse på någon korpusrad. De
övriga återstående fallen listas i ADR-0005: en välformad flerbytesekvens
i byteindata med `charset=latin1` (C konverterar den byte för byte,
porteringen behåller tecknet), och HTML-liknande etiketter som innehåller ogiltiga byte.

**Varningar för HTML-`SIDES` visar en byte som ett tecken.** `sidesfn`
(`lib/common/htmllex.c`) varnar en gång för varje byte i värdet som inte är
`l`, `t`, `r` eller `b`. Den skriver ut byten med `%c` och dess teckenbärande `char`-värde
med `%d`. För en icke-ASCII-bokstav (`é` är `0xC3 0xA9`) skriver den inbyggda versionen
två ensamma byte, så dess stderr är inte heller giltig UTF-8. Porteringen skriver ut samma
två varningar med samma tal (`-61`, `-87`). Eftersom dess varningar
är JS-strängar visar den varje byte som tecknet med den Latin-1-kodpunkten
(`Ã`, `©`). #207 lämnade detta som det var (utanför dess omfång).

**Vissa numeriska teckenreferenser i etiketter behåller sitt tecken.**
`htmlEntityUTF8` (`lib/common/utils.c`) skriver själv en referens värde som en till
tre byte. För `&#127;`, `&#2047;`, ett surrogat (`&#55296;` till
`&#57343;`) och varje värde över `0xFFFF` (`&#128512;` ger `FF 98 80`)
är dessa byte inte giltig UTF-8, och den native versionen skriver dem som de är.
Porteringen skriver det tecken som referensen anger (U+FFFD för ett surrogat).
Textbredden uppskattas per byte, så även etikettens bredd kan skilja sig.
HTML-etiketter påverkas inte: expat avkodar deras referenser till giltig UTF-8.
Bytemodellen skulle nu kunna hålla det nativa programmets byte, men att skriva dem skulle ändra
utdata för stränginmatning, vilket avgörandet om #207 uteslöt; frågan
är [#339](https://github.com/knowvah/dot-engine/issues/339).

**En rå DEL under `charset=latin1` behåller sin enda byte.** `latin1ToUTF8`
(`lib/common/utils.c`) skriver ett värde som en byte bara när det är under
`0x7F`, så i en graf med `charset=latin1` skriver det nativa programmet byten `7F` som
`C1 BF`, vilket inte är giltig UTF-8. Porteringen behåller U+007F, som den gör för
`&#127;`, både för sträng- och byteindata; det är samma fråga, #339.

**Belägg.** För `1367`, läget före #207:
[jämförelsesidan](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(rendering bredvid varandra + beläggspost). För stängningen: tabellen över
nådda rader i
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
och de 45 orakelproven som spelas upp av `src/common/html-entities.bytes.test.ts`.

---

### A6. Överflöd i `unsigned int` för ritytan vid degenererad indata {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Berörda:** inga. sfdp `2556` (en NaN-layout) är lika med den inbyggda sedan [#208](https://github.com/knowvah/dot-engine/issues/208); se [A6b](#a6b-degenerate-nan-layout). `1314`
— en fuzzer-härledd indata (`fontsize="991836031967s8"`) vars absurda
typsnittsstorlek blåser upp teckningen till ~2.75e11 pt — är **conformant** vid
graphviz 16.1 och dess godkännande är avvecklat: porteringen avkortar nu sidstorleken på
samma sätt som den inbyggda `ROUND`-konverteringen (`47f3165d`) och bygger sidklippet i
ordningen från `setup_page` (`da6c4a53`). Mekanismstyckena nedan beskriver den
ursprungliga skillnaden.

**Vad som händer.** C lagrar `job->width` / `job->height` som **`unsigned int`**
(`gvcjob.h:327-328`). `ROUND(...)` av den enorma punktstorleken (`emit.c:1249-1250`)
svämmar över 32 bitar och slår runt modulo 2³², och SVG-bakänden skriver ut det genom en
**signerad** `%d` (`gvrender_core_svg.c:258-259`) — så C skriver
`height="-425618343"`. Porteringen behåller det matematiskt konsekventa (icke-runtslagna)
värdet. Alla andra värden — nodellipsens `cx/cy/rx/ry`, rotens `translate`,
polygonen, textens `font-size` — är byte-identiska; bara den översta `<svg>`s
width/height skiljer sig.

**Varför vi inte jagar det.** Att replikera C:s 32-bitars heltalsöverflöd är inget
layoutbeteende som är värt att portera, och indatan är degenererad. Ta upp det igen om uppströms
rättar överflödet (t.ex. genom att vidga fältet eller begränsa storleken).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Degenererad NaN-layout (`sfdp`, patologisk `repulsiveforce`) — STÄNGD {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Status (2026-11-30): stängd.** `2556` är lika med den inbyggda i `plain`,
`plain-ext`, `dot`, `xdot`, `svg` och `json` sedan
[#208](https://github.com/knowvah/dot-engine/issues/208), och dess godkännande är
avvecklat. Avsnittet bevaras som historisk dokumentation.

**Klass.** `repulsiveforce=100` (⇒ den repulsiva kraften använder `pow(dist, 101)`)
driver fjäder-elektrisk-lösaren till **NaN i båda motorerna**. Det inbyggda
oraklet avger självt `nan` för alla nod- och kantpositioner och en degenererad
omslutande ruta. Det som skilde var bara hur varje sida skrev ut den layouten.

**Mekanism.** Det här avsnittet sa tidigare att C avrundar `NaN` till `int`. Det
var fel. `compute_bb` startar sin ruta på `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) och utvidgar den med `fmin`
/ `fmax` (`expandbp` och `expandbbf`, `lib/common/geomprocs.h:45-66`), som
returnerar den andra operanden när en är NaN. Ingen nodruta och ingen splinepunkt
kommer in i rutan, så den behåller sina startvärden, och förskjutningen med det
nedre vänstra hörnet ger `bb="0,0,-4.295e+09,-4.295e+09"`. Porteringen startade på
±Infinity, utvidgade rutan med `Math.min` / `Math.max` (som returnerar NaN) och
föll tillbaka på en nollruta.

**Stängd ([#208](https://github.com/knowvah/dot-engine/issues/208)).**
Porteringens två kopior av `compute_bb` använder C:s startvärden och `fmin` /
`fmax`, och jämför för etiketter som `addLabelBB` gör (`src/common/compute-bb.ts`);
`plain` skriver ut `nan`, `inf` och `-0` som C:s `%.5g` gör
(`lib/common/output.c:71`). Kanternas ritoperationer som det här avsnittet också
listade skilde sig inte längre när #208 startade: `xdot` skilde sig bara i `bb`
och bakgrundspolygonen. Samma ändring ger den inbyggdas NaN-layout för neato
`mode=sgd` när de två noderna i en term sammanfaller (`lib/neatogen/sgd.c:223-225`
har inget nolltest; porteringen hoppade tidigare över termen).
En skillnad på en sådan layout är öppen och inte godkänd: när varje punkt på en kant
med etikett är NaN avbryter den inbyggda i `polylineMidpoint`
(`lib/common/splines.c:1224`), och porteringen returnerar utdata
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Rättningar i porteringen som gjorde detta nåbart (inte bortjagade — verkliga buggar).** Innan
dessa kunde porteringen inte ens nå det degenererade tillståndet: (1) `armPow`
(`src/common/arm-pow.ts`) kastade fel på varje argument utanför snabbvägen; den portar nu ARM
`pow.c`s fullständiga specialfallsgren så att `pow(NaN, y) = NaN` som i libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) loopade oändligt på NaN-kontrollpunkter
eftersom dess konvergenstest var den naiva negationen av C:s `while (ABS > .5)`
(ekvivalent för ändliga värden, men inte för NaN); den speglar nu C exakt och
terminerar på NaN. Båda är C-trogna och påverkar bara NaN-indata.

---

### A7. Avrundningsgräns för boxvägg med `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Berörda:** `graphs-honda-tokoro` och (tillagt 2026-07-28, nytt i universumet på 905
poster) dess syskon i `graphs/directed/`, `tree-graphs-directed-honda-tokoro`
(båda structural-match, maxΔ ≈ 1 pt på den enda kanten `n012->n011`). Syskonet
skiljer sig bara genom attributen `samearrowhead`, som inte rör det här parets
dragning — dess geometri för `n012->n011` är byte-identisk med det godkända id:t på
både porteringens och oraklets sida, så mekanismen nedan gäller ordagrant även där.

**Vad som skiljer sig.** `maximal_bbox`s boxvägg för huvudkorridoren hamnar vid internt
x=90 i C mot x=89 i porteringen för den delade `samehead`-porteringen hos de två
parallella `n012->n011`. Konstruktionen av den delade porteringen (`buildSharedPort`) och
grupperingen av parallella är båda bytekonforma med C; glappet på 1 px är enbart en
artefakt av avrundningsgränsen för `round()` — ~1e-14 flyttalsbrus uppströms
välter ett värde som ligger exakt på en `.5`-gräns till det angränsande heltalet.
Porteringens `maximal_bbox`-formel speglar redan C:s exakt.

**Varför vi inte jagar det.** `round()` är en primitiv som varje dragen kant i
korpusen går genom; att putta på dess gränsbeteende för att matcha just det här fallet är en
korpusövergripande regressionsrisk för 1 px på 2 kanter — samma begränsning med delad primitiv
som avrundningen av kontrollhöljet som noteras i
`bbox-class-control-hull-vs-curve`. Fullständig diagnos:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA-avrundning mot strikt IEEE (`dot`) — STÄNGD {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Status (2026-10-12): stängd.** Inget korpus-id godkänns längre under den här
klassen; avsnittet bevaras som historisk dokumentation. Båda kända fallen är
**`conformant`**: `2620` (2026-07-11) och `2646` (2026-10-12).

**Avgjort på varje ställe (2026-12-13, #336).** Oraklets egen kompilatorutdata räknar
upp varje multiplikation-addition som clang drar samman. För var och en av dem i en
C-funktion som porteringen har anger en förteckning
(`plans/issue-336-fma-contraction/harness/ledger/`) vad porteringen gör: den slår ihop
den via `fma()` (`src/common/fma.ts`), låter den vara vanlig eftersom produkten är
exakt, eller låter den vara osammanslagen där oraklets vektoriserade huvudslinga gör
det. Anrop till `fmin`/`fmax` går via `src/common/libm-fminmax.ts`. `poly_init` var
sammanslagen redan före #336. Det som följer är historik.

**Klass.** clang arm64 kompilerar orakelbinären med `-ffp-contract=on`,
vilket slår ihop utvalda multiplicera-addera-sekvenser till enskilda FMA-instruktioner;
porteringen körs på V8, som utför strikt IEEE-754-avrundning. På bitidentiska
indata skiljer de sig åt med 1–2 ULP i det uttryck som kompilatorn valde att
kontrahera. Två fall var kända, på två olika ställen, med två olika
förstärkningsmekanismer:

- **2646** — ULP:n uppstod inne i `Proutespline`s kubiska lösning med `points2coeff`/`solve3`
  och vände direkt antalet rötter i splineanpassaren.
- **2620** — ULP:n uppstod i `poly_init`s slinga för polygonens hörnutsträckning
  (nodstorlek) och förstärktes längre fram av `ortho`s trogna avkortning till heltal vid varje relax
  till en vändning av ett oavgjort läge med lika kostnad i labyrintkorridoren.

**Stängd: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Tre långa kantben i smode (`edge2575`, `edge3905`,
`edge15467`) slutar vid en barriärvägg med parallell tangent, så
skärningskubiken i `splinefits` har en nästan dubbelrot. `points2coeff`
bygger den kubiken genom katastrofal utplåning; oraklet slår ihop
`route.c:397-398` och `solvers.c:43`, så den strikta IEEE-porteringen fick ett annat
antal rötter i `solve3`, en falsk korsning och en extra halvering av `a` (maxΔ
42.09). Den tidigare slutsatsen att detta var oreducerbart (”programvaru-FMA-emulering
över hela splineanpassaren”, med en delrättning som vederlagts) vederlades: kontraktionsplatserna
är ändliga och går att räkna upp. Porteringen speglar nu varje kontraktion i
`points2coeff` (`route.c:397-398`), `splineintersectsline` (371-372, 374,
360-361, 383-384), `solve3` (`solvers.c:41, 43, 46`) och dess inlinade `solve2`
(80, 85), och `solve3`/`solve2`/`solve1` är omportade till C:s form. Alla 42 432
fångade anrop av `Proutespline` för `2646` är bitidentiska med oraklet (journalrad
”T7 land”). Ursprunglig diagnos (fortfarande giltig för mekanismen):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Berörda (historiskt):** `2620` (var structural-match, maxΔ 585; 423 skillnader
på 24 kantbanor + 22 pilspetsar). **Kollapsade till conformant 2026-07-11**:
den trogna porteringen av `sgraph`-spill i angränsningsbufferten + dubbelriktad
inneslutning i `chancmpid` (se `.agent-notes/ortho-maze-circo-rca.md`) tog bort
avvikelsen; godkännandeposten är avvecklad och det här avsnittet behålls som
dokumentation av A8-klassen.

**Vad som skiljer sig.** Pipelinen `ortho` (`splines=ortho`) är bytekonform
med C givet identiska indata — bevisat genom att injicera C:s exakta labyrintindata
(koordinater, `xsize`/`ysize`) i porteringens ortho-steg: 378/378 dragna
segment kommer ut byte-identiska, så ingenting i `src/ortho` är felaktigt.
Den faktiska avvikelsen är 1–2 ULP i labyrintens *indata*: nodens `ysize` (och, genom
ackumulering inom ranken, `ND_coord.y`) som beräknas i C:s slinga för polygonens
hörnutsträckning i `poly_init` (`shapes.c`), där `-ffp-contract=on`
slår ihop `R.x += sidelength*cosx` till en FMA som är ~1
ULP större än porteringens strikta IEEE-aritmetik (båda sidor implementerar det
aritmetiskt identiska uttrycket). `2620` har 173 polygonnoder med bråkbredd;
alla visar C ≥ port med 1–2 ULP. Den ULP:n förstärks — inte
införs — av `ortho`s Dijkstra-relax, som troget avkortar sitt
löpande avstånd steg för steg (`sgraph.c:165`, speglat av porteringen som
`Math.trunc`) över vikter härledda ur råa cellutsträckningar
(`maze.c:257`). Den ULP-förskjutna geometrin vänder ett oavgjort läge med lika kostnad i en korridor
för 4 dragna kanter (banor + deras pilspetsar); de återstående skillnaderna är
följdeffekter i form av omnumrering med ±1 spår från de 4 vändningarna.

**Varför det då godkändes (visat med ett kontrollerat experiment; historik).** En
fristående C-testrigg som varierade enbart `-ffp-contract` återgav båda sidor
på det avvikande hexagonhörnet: `-ffp-contract=on` → `310.29250168188713`
(matchar oraklet), `-ffp-contract=off` → `310.29250168188707` (matchar
porteringen), med den avvikande operationen isolerad till hörn `i=3`
(`R.x=-0.50000000000000011` sammanslagen mot `-0.5` osammanslagen). Ett andra
experiment med indatainjektion (enda variabel: ortho-indatavärdena) bekräftade
förstärkaren: att mata porteringens egen `orthoEdges` med C:s exakta
`coord`/`xsize`/`ysize` kollapsar alla 4 korridoravvikelser till 0 — ortho-koden
har ingen defekt, den är bara känslig (liksom C:s egen kostnadsbaserade labyrintdragning) för en
förskjutning på 1–2 ULP i sin indata.
Då godkändes detta som en kompilerad artefakt; nu slår porteringen ihop även detta.
Fullständig diagnos: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Emulerat undantag (inte godkänt): `visibility.c:area2`.** En kontraktionsplats
återges bit för bit i stället för att godkännas: pathplans `area2`
kompileras till `fnmul`+`fmadd` (exakt första produkt − avrundad andra), så dess
tecken är inte 0 för varje punkt på ett segment, inte ens för en frågepunkt som är
bitlika med en segmentändpunkt. `src/pathplan/visibility.ts` slår ihop samma
produkt, och `src/pathplan/triang.ts:area2Sign` tar tecknet: den vanliga
differensen avgör där vanliga och sammanslagna tecken bevisligen stämmer överens, och det sammanslagna
värdet gör det för fall nära noll. Fram till graphviz!5265 ([U12](#u12)) var
funktionen `triang.c:ccw`, och `Pshortestpath` misslyckades när det tecknet lade en
ändpunkt utanför varje triangel (”destination point not in any triangle”):
`makeMultiSpline` föll då tillbaka på vanlig dragning för varje sammanslagen tvåcykel.
Sedan [#450](https://github.com/knowvah/dot-engine/issues/450) tar en ändpunkt som ligger mindre än 1e-6 utanför den närmaste
triangeln, på båda sidor.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm-trigonometri med 1 ULP → vändning av CDT:s kocirkulära oavgjorda läge (`circo`/`twopi`-multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Klass.** V8:s `Math.sin`/`Math.cos` är inte bitidentiska med Apples libm-
`sin`/`cos` (bevisat: oenighet på 1 ULP vid `2π·4.5/8`, en av de åtta
ellipshindrens hörnvinklar). V8:s trigonometriska avrundning beror också på CPU:n och Node-versionen: vid den vinkeln returnerar Node 22–26 på arm64 värdet som är 1 ULP fel, medan Node 26 på x64 och Node 20 på arm64 returnerar det korrekt avrundade. Genomgångarna och RCA:erna i denna logg kördes bredvid oraklet på dess macOS arm64-värd. `makeObstacle`s omskrivna 8-hörningars hörn
ärver den ULP:n, så triangeldragarens indatakoordinater skiljer sig från
oraklets med ≤6e-14. Symmetriska layouter (lika stora noder på en rank/ring) gör
dragarens fyrhörningar **exakt kocirkulära** i verklig aritmetik, så
det exakta incircle-predikatet ligger på en knivsegg: indata-ULP:n vänder dess tecken,
den begränsade Delaunay-diagonalen vänder, och korridorpolygonen som misslyckades i
`Pshortestpath` i oraklet (”destination point not in any triangle” →
reservväg med vanlig spline) lyckades i porteringen (eller tvärtom). De resulterande
splinerna skilde sig med ~0.2–0.5pt. Sedan graphviz!5265 ([U12](#u12)) misslyckas en korridor inte
längre för att avrundningen lägger ett hörn utanför, så den effekten av klassen
är borta; en vänd diagonal kan fortfarande välja en annan korridor. Syskon till de (nu stängda) **A3**/**A8**: en oreducerbar
flyttalsportabilitetsbegränsning under C:s källsemantik — att matcha
skulle kräva att återge Apples libm:s exakta avrundning av `sin`/`cos` i JS.

**16.1-omläggning av utgångsläget.** Geometrin i multisplinekorridoren saknade clangs
FMA-kontraktion (radikanden för ellipshörnet, `mkCtrlPts`, `DIST` = sqrt(fmadd),
punktprodukten i `line_intersect`); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) speglade den. twopi- och neato-`241_0` — som den här
klassen hade tillskrivit det kocirkulära oavgjorda läget nedan — blev **conformant**
(godkännandena avvecklade), och sfdp `42` visade sig inte ha något oavgjort läge alls
(det är A1-drift, se [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp-`241_0`
blev **conformant** senare, efter en andra rättning på porteringssidan i trianguleringen
(hörnordningen för ytor efter en kantvändning; se fdp-stycket nedan). circo-`241_0` blev **conformant** med `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: på arm64 ligger V8:s `Math.sin(9π/8)` 1 ULP från det korrekt avrundade
libm-värdet, vilket flyttade ett hörn på varje ellipshinder och vände korridoren
(godkännandet avvecklat). Porteringen läser nu alla nio hörnvärden från en värd-libm-tabell, så resultatet beror inte längre på körmiljöns `Math.sin`. sfdp-`241_0` omdiagnostiserades av samma uppgift och är nu A1
(se sfdp-stycket nedan).

**Berörda:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
1–2 skillnader i etikettposition vardera — libm-ULP:n på 1 uppstår i
`poly_init`s enhetshörnstrigonometri (`hypot`/`atan2`/`sin`), lägger en nods
beräknade höjd en ULP förbi minimistorleksgränsen som oraklet landar på
exakt, och kaskaderar genom `floor()` i R-trädsladdningen för xlabel till en
enda vändning av etikettkandidat. En rättning med korrekt avrundad hypot provades och
VEDERLADES: den rättade `2343` men gav regression för `2168_3`, vars oktagonstorlek
går genom samma anrop där oraklets värde INTE är det korrekt
avrundade — ingen deterministisk hypot-policy matchar oraklet på båda).
`2168_1` hörde ursprungligen till den här klassen men blev
konform när porteringen emulerade oraklets fp-kontraherade `ccw`
(pathplan `triang.ts`): dess korridormisslyckande styrdes av den FMA-bearbetade
`pointintri`-avvisningen av hörn som ändpunkter, som porteringen återgav
bit för bit, så CDT-diagonalens ULP-oavgjorda läge dök inte längre upp där. Sedan
graphviz!5265 ([U12](#u12)) misslyckas korridoren inte på någon sida, och
`2168_1` är lika med det nativa programmet på neato, circo, fdp och sfdp.

**Varför godkänd (oreducerbarhet bevisad med ett kontrollerat experiment).**
CDT självt är frikänd: porteringens `mkSurface` är en trogen portering av GTS
0.7.6:s inkrementella insättning (`cdt.c`: delning 1→3 + rekursiv
`swap_if_in_circle`, villkorskanter skapade i förväg och obytbara,
`remove_intersected_*` + `triangulate_polygon` som upprätthåller villkoren), och
en fristående C-testrigg som länkar det **verkliga GTS-biblioteket** och matas med porteringens
bitexakta dragarindata återger porteringens triangulering yta för yta
(2168_1: 22/22; 241_0: 185/185). Exakt rationell utvärdering av incircle-
determinanten på de två indatamängderna bekräftar teckenvändningen (+1 med
porteringens indata, −1 med oraklets). Den återstående variabeln — skillnaden på 1 ULP
i trigonometrin — isolerades genom att jämföra bitmönster för `Math.sin`/`sin`
direkt.

**Godkännande på motorspårsnivå (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> **xdot-motorspåren** för twopi/circo
(`parity-twopi.json` / `parity-circo.json`, inbyggt `dot -K <engine>
-Txdot` som orakel, `test/corpus/engine-walk.ts`, semantisk jämförelse av ritoperationer vid
±0.01 — se `test/golden/compare-xdot.ts`) visar samma mekanism
oberoende av SVG-undersökningen för dot-motorn som nämns ovan: twopi `2239` (1
skillnad i ritoperation — vändningen av textpositionen för etiketten `_ldraw_` på kanten, samma
ULP i enhetshörnstrigonometrin i `poly_init` som kaskaderar genom
R-trädskedjan för xlabel med `floor()`; `2343`, `share-b29` och `windows-b29`, som ursprungligen godkändes
under den här posten, *rättades* 2026-07-11 genom den trogna fmadd-kontraktionen
i `polylineMidpoint` — se stycket om b29-familjen nedan) och circo `241_0` (41
skillnader i ritoperationer, Δ≈0.2pt på bezierkurvan som dragits för kanten `1->2` — samma
vändning av CDT-diagonalens korridor; beslutsjournal, 2026-07-10, posten ”CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed”; **avvecklad 2026-10-23** — conformant sedan porteringen tar värdens libm-`cos`/`sin`
för hindrets 8-hörning, se 16.1-omläggningen ovan). Godkänd på motorspårsnivå via
`test/corpus/accepted-divergences-engines.json`, som `parity-report.ts` sammanfogar i
`PARITY-twopi.md`/`PARITY-circo.md` — samma sammanfogning som
`accepted.ts` gör för dot-spårets `PARITY-dot.md`.

**circo `2475_2` och `2095_1` — kocirkulärt oavgjort läge för hypot i
closestNode (åtgärdat).** I en komponent med 28 noder i den här grafen på 10762
noder väljer circos `getRotation` (`circpos.c:73-92`) den blocknod som ligger
närmast layoutens origo med `hypot` för att avgöra delblockets rotation. Två
kocirkulära noder är i praktiken lika långt bort; V8:s korrekt avrundade
`Math.hypot` och Apples libm-`hypot` avrundar det avståndet 2 ULP från varandra,
vilket vänder det strikta `<`, väljer en annan nod och roterar/speglar
delblocket ~20° (18 noder flyttas, max 296.7pt; de andra 10744 noderna är
bitidentiska, liksom blockträdet, cirkelordningen och varje `centerAngle`).
`2095_1` träffade samma oavgjorda läge (2197 draw-op-skillnader, tre stela
blockrotationer). Båda var godkända fram till 2026-10-16, då sökningen efter
närmaste nod gick över till porteringens bitexakta modell av Apples `hypot`
(`src/common/libm-hypot.ts`); båda är nu konforma. Fristående reproduktion:
`.agent-notes/circo-2475-590-repro.dot`; fullständig orsaksanalys:
`.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP i radiella koordinater förstärkt av R-trädet för xlabel.**
(Historik sedan graphviz 16.1.2: `2470` lämnade varje motorgenomgång med
[renderingshoppningen](#render-skip-16-1-2), och dess registerposter är avförda.
Nativ `twopi` renderar den fortfarande.)
2470 är en graf med 140 kanter vars HTML-`<table>`-etiketter på kanter klustrar sig vid
nästan sammanfallande radiella ankare. I neato-familjen placeras kantetiketter
som externa etiketter av den giriga xlabel-placeraren (`label/xlabels.c`),
som väljer det hörnkandidat som överlappar minst via ett Hilbert-ordnat R-träd.
Porteringens splines och nodkoordinater matchar oraklet ned till emissionsprecisionen
(noll skillnader i spline/nod/bbox även vid 1e-7), men en nods radiella
`ND_coord.y` skiljer sig med ~2 ULP (Apples libm-`sin`/`cos` mot V8:s `Math`) — långt
under överensstämmelseribban, men det ligger på vardera sidan om gränsen `floor(pos.y − sz.y/2)`
vid exakt 0 i `objplpmks`, och vänder det objektets R-trädsrektangel med
en enhet. Ändringen av Hilbert-ordning/trädgruppering gör att `RTreeSearch` beskär
en annan gren, så att ~140 etiketter vardera hoppar till det angränsande kandidathörnet
(varje skillnad är ett fast steg (+bredd, −radhöjd)). Placeraren, objektordningen,
rektangelavrundningen, `CombineRect` (som troget speglar C:s min-min-egenhet) och
Hilbert-nyckeln i int32 verifierades var och en som trogna; avvikelsen
är ULP:n i radiell trigonometri uppströms, oreducerbar av samma skäl
som twopi `1855`. Godkänd 2026-07-11; fullständig orsaksanalys:
`.agent-notes/twopi-2470-rca.md` (som också dokumenterar att id:ts
”godkänt” på morgonen var en artefakt av en inaktuell orakelbinär, inte en regression
i porteringen).

**osage `1855` — fp-contract-smetning av hindrens hörn (osage, rättad).** Skilt från twopi-
`1855`-posten om radiell spegling ovan: under osage är nodcentrum bitexakta
mot oraklet, och de 110 skillnaderna i ritoperationer är tre hinderdragna kanter
placerade på spegelsidan av en nodrad (X bitexakt, Y speglat). Oktagonhindrens hörn
från `circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) skiljer sig
från C med 3–4 ULP eftersom clangs `-ffp-contract=on` slår ihop kedjorna `a·b±c`
i `ellipse_tangent_slope`/`line_intersection` till FMA:er med en enda avrundning
medan V8 avrundar varje operation: C:s sammanslagna avrundning kollapsar en ränndalskolumn av
hörn-x-värden till en enda bitidentisk double (exakt kollinjär),
porteringens delar den i två värden som ligger 1 ULP isär. Det vänder
tangeringstestet `clear()` för sikt — ränndalen är inte längre blockerad — vilket lägger till ~20
siktkanter, och Dijkstra löser det oavgjorda läget i homotopin upp/ned åt
spegelsidan. Kontrollerat experiment: att injicera C:s exakta hinderkoordinater
i den i övrigt orörda porteringen ger **noll** avvikande
kanter, vilket frikänner kedjan med laglig arrangering, sikt, Dijkstra och spline
helt; att injicera enbart C:s libm-`cos`/`sin` gör ingenting. Godkänd
2026-07-11; fullständig orsaksanalys: `.agent-notes/osage-spline-family-rca.md`. Rättad av
`af7e291b`, som modellerar oraklets sammanslagna multiplicera-addera: genomgången
2026-12-16 har osage `1855` godkänd på xdot, json och plain, så dess poster för motorer, json
och plain är avvecklade. Samma genomgång avvecklar json-posterna för
fdp `2183`, `56` och `graphs-viewport`, som nu är konforma.

**b29-familjen (twopi, åtgärdad).** De fyra b29-varianterna delade en knivsegg:
etiketten `EqmtTyp` på en kant (`Node14732->Node14731`) låg på ett exakt oavgjort läge i
sidval i placeLabels, vars utfall berodde på layoutdrift på 1 ULP i twopi i de omgivande
objekten. Med den trogna fmadd-kontraktionen i `polylineMidpoint` (rättning för
states-familjen, 2026-07-11) blev porteringens etikettankare bitidentiskt med oraklets,
men det oavgjorda läget avgjordes ändå åt motsatt håll på två av de fyra varianterna
(`graphs-b29`, `linux.i386-b29`) medan de andra två (`share-b29`, `windows-b29`)
konformerade — och `2343`s godkända A9- etikettskillnad försvann helt. Gräns: 1
ritoperation, Δ12pt i etikettens y. Den 2026-10-20 började varje Bézier-evaluering i
porteringen gå via en enda sammanslagen `bezier()`, eftersom clang kontraherar graphvizs
`Bezier` (`e37e72f0`). Det eliminerade driften uppströms: `graphs-b29` och
`linux.i386-b29` konformerar nu också, och deras godkännanden är återkallade.
Fullständig orsaksanalys: `.agent-notes/twopi-states-rca.md`.

Samma knivsegg i placeLabels dök upp på **osage**-spåret (godkänd 2026-07-11,
fullständig orsaksanalys: `.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29` och
`share-b29` (2 skillnader i ritoperationer vardera — en kantetiketts x-ankare hamnar på
878.28 mot 841.06, placerat symmetriskt kring den bitidentiska splinemittpunkten 859.67,
dvs. ±halva etikettens bredd; de två varianterna speglar varandra) och `1652` (2
skillnader i ritoperationer — två kanter vänder vardera ett etikettankare kring en
identisk mittpunkt, en i x och en i y, med bitidentiska splines och pilspetsar; oraklet
renderar fullständigt, så detta är inte det kända timeout-flaket hos den inbyggda). I
varje fall var kantgeometrin bitexakt och bara det oavgjorda läget i etikettens sidval
avgjordes åt motsatt håll på omgivningar med 1 ULP drift. Den sammanslagna `bezier()`
från 2026-10-20 (`e37e72f0`) eliminerade även den driften: alla tre konformerar nu,
liksom det ogodkända osage-`2371`, och deras godkännanden är återkallade.

Osage-spåret har tripletten `polypoly` (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; godkänd 2026-07-11, fullständig orsaksanalys i
`.agent-notes/patchwork-tail-rca.md`): den enda avvikande operationen är
den nakna transcendenta `cos(π+θ)` vid ett förvridet fyrhörnings hörn med orientering 180 —
V8:s `Math.cos` är korrekt avrundad medan Apples libm-`cos` har ett
argumentberoende fel på ±1 ULP (så bara under libm är `|cos(π+θ)| ≠
|cos(θ)|`); nodstorleksdeltat på 1 ULP matas in i packs `GRID`/`ceil`, välter ett
oavgjort läge i omkretsen, och qsort placerar två komponenter i varandras packningsceller —
ett stelt byte av hela noder utan form- eller dragningsfel. Ingen
deterministisk omskrivning kan återge en inte korrekt avrundad libm-
transcendent, den typiska formen för A9.

Samma mekanism bekräftades 2026-07-28 på det större syskonet
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nytt i
universumet på 905 poster; 112 skillnader i ritoperationer, enbart osage). Den avvikande operationen
är samma ULP-plats på 1 i `cos(π+θ)` för nod `9004` — C:s och porteringens `bb.x`-
värden matchar den ursprungliga orsaksanalysen byte för byte — men på den här indatan med 76 noder
går propageringen i stället genom osages `arrayRects`: `acmpf` sorterar packceller
efter den råa summan `width+height`, och libms för höga bredd på 1 ULP gör att
`9004` sorteras strikt före sina roterade syskon `9000/9002/9006` medan
V8:s korrekt avrundade värde lämnar ett exakt oavgjort läge mellan fyra för den instabila
qsort att ordna annorlunda — olika radvisa celler, ett byte mellan `9002`/`9006`
och en kaskad av `fmax` på kolumnbredd som förskjuter 8 grannar i x.
Att mata porteringens egen `arrayRects` med C:s nodstorlekar jämfört med porteringens nodstorlekar
återger genomgångens 10 flyttade noder med byte-matchande x-deltan,
vilket sluter orsakskedjan.

Ytterligare två fall på motorspåret orsaksanalyserades och godkändes 2026-07-11
(fullständig orsaksanalys: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 skillnader i ritoperationer,
då tillskrivna samma CDT-kocirkulära incircle-oavgjorda läge som circo-posten ovan;
**avvecklad vid graphviz 16.1** — den är conformant sedan
`f66ac638`, så vändningen av korridoren mellan 14 och 8 punkter var den ospeglade
FMA-kontraktionen, inte ett oavgjort läge) och circo
`windows-tree` (10 skillnader i ritoperationer på en solfjäderkant — circos placeringstrigonometri
lägger `node2.y` en enda ULP ovanför `node8.y` kring det exakt symmetriska
värdet 18.0, och `closestSide`s val av dyna-huvudport vänder TOP/BOTTOM vid
just det oavgjorda läget; nodpositioner och rutor är i övrigt bitidentiska med
oraklet; **avförd 2026-10-18** — den är konform sedan porteringens DIST2 använder clangs sammanslagna form, som avgör just denna oavgjorda jämförelse som C).

**sfdp-motorspåret — `241_0` (omklassificerad A9 → A1, 2026-10-23; avvecklad
2026-12-24).** Den har ingen skillnad över 0.01 pt sedan graphviz!5265
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)): driften nedan finns kvar och
flyttar bara de sista siffrorna, eftersom båda sidor nu drar varje korridor i
grafen (det nativa programmet tar fyra ändpunkter genom den nya grenen). Resten av det här
stycket är historik.
<a id="a9-sfdp-fp-ties"></a> sfdp:s xdot-motorspår (`parity-sfdp.json`,
inbyggt `dot -Ksfdp -Txdot`, ±0.5) förde här upp `241_0` som CDT:s kocirkulära
incircle-oavgjorda läge. `fix(T28)` omdiagnostiserade det med en instrumenterad inbyggd sfdp:

- `241_0` — 7 skillnader i ritoperationer på kant 1->2 (`ptCount 8 vs 20`). Layouten driver
  från den första repulsiva kraftermen, där macOS libm:s `pow(dist, 2)` returnerar 1 ULP
  under korrekt avrundning (grövsta nivån, iteration 22; se posten om värdens libm-`pow`
  under luckor i layouttrohet), och adaptiv kylning förstärker det till positioner på
  knivseggen där kant 1->2 dras annorlunda. Injektion av inbyggda `pow`-värden gör varje
  spårrad och den slutliga xdot identiska. Dragningsresidualen som sågs med injicerade
  positioner var dels en injektionsartefakt och dels V8:s `Math.sin(9π/8)` (1 ULP fel på arm64) i hindrets
  8-hörning, som porteringen nu tar från värdens libm (rättningen som även gjorde
  circo-`241_0` conformant). Det som återstod var A1-drift.

> **sfdp `42` omklassificerad från A9 till A1-drift (graphviz 16.1-synk).** Den fördes upp
> här som ett CDT/libm-incircle-oavgjort läge. Uppdraget fann något annat
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): den tidigare
> korridorvändningen var en FMA-felportering på portsidan i multisplinekorridorens geometri,
> rättad av `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`); med inbyggda positioner injicerade återger porteringen nu
> den inbyggda xdot exakt. Den återstående residualen (nodförskjutningar 0.06-0.65 pt) är
> iterativ drift som seedas av en oenighet på 1 ULP i Apples libm-
> `pow(dist, 2)` mot porteringens ARM-`pow` på den grövsta nivån, förstärkt av
> de finare nivåerna — A1 (se [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` omklassificerad från A9 till A1-drift (2026-07-22).** Den fördes tidigare
> upp här som ”hypot-syskonet” (drift under 0.7pt på kanterna hos en nod
> med tomt namn `""->"4"`). Den residualen var en **artefakt i verktyget**: attribueringsinjektorns
> regex `GVTS_POS` krävde ≥1 namntecken, så noden med namnet `""` injicerades aldrig
> och drog med sig sina två anslutna kanter. Med injektorn rättad att matcha
> tomma namn (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`) injiceras sfdp `2095`
> till **0 residual** — ren kraftdrift, täckt av den beräknade klassen A1-drift,
> inte ett oavgjort flyttalsläge i dragningen. Dess godkännande per id togs bort från
> `accepted-divergences-engines.json`. (Samma fynd som för fdp `2095` nedan.)

**Nytt kontrollerat experiment (2026-07-21).** En sond för `hypot`, inbyggd mot V8
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): att kompilera
systemets C-`hypot` och jämföra med Nodes `Math.hypot` på representativa
avvikelseindata för platta kanter visar en oenighet på 1 ULP för 2 av 6 (Δ 7.1e-15 och
5.7e-14) — knivseggen vid delningströskeln som vänder antalet delningar.
Oreducerbar: ingen portabel hypot återger Apples libm (precedensfallet
`arm-pow.ts` för samma gräns). `sfdp.241_0`, en gång godkänd under den här klassen,
var A1-drift sedan T28 och är avvecklad (se ovan). `sfdp.42` ingår **inte** i den här
klassen: dess registerpost är A1 (`comparisons/sfdp-42.md`), och sonden ovan
förklarade den inte.

**fdp**-xdot-motorspåret (`parity-fdp.json`, inbyggt `dot -Kfdp -Txdot`,
±0.5) visade tidigare samma graf, `241_0`, som den här klassen: med
oraklets exakta positioner före dragningen injicerade återstod 11 numeriska
skillnader i `unfilled_bezier` på en kant (`0->1#0`, maxΔ 3.39pt), och de
tillskrevs det kocirkulära incircle-läget. Den tillskrivningen var fel. `fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) hittade ett fel i
porteringen: GTS `swap_if_in_circle` bygger sina två nya ytor som
`gts_face_new(en, e5, e2)` och `gts_face_new(en, e3, e4)` (`cdt.c:509-511`),
och `gts_triangle_vertices` läser en yta utifrån dess kantordning, så den inbyggda
listar dem som (v3, v4, v2) och (v4, v3, v1); porteringen lagrade båda roterade ett steg,
och multisplineroutens `triCenter` summerade hörnen i den ordningen. Med
ordningen rättad stämmer fdp `241_0` med den inbyggda på varje spår (xdot klarar, json
conformant, plain och stderr lika), och dess poster i `accepted-divergences-engines.json`
och `accepted-divergences-json.json` är avvecklade. fdp:s `2095` är däremot **A1-drift, inte A9**: att injicera den
enda noden med tomt namn (efter att attribueringsinjektorn rättats att matcha
noder med namnet `""`) kollapsar dess residual till noll — den tidigare ”A9-svansen” var
den oinjicerade noden med tomt namn som drog med sig sina anslutna kanter. Godkännandet
för sfdp `2095` hade samma blinda fläck — en ny omgenerering av sfdp-attribueringen (2026-07-22) med den rättade
injektorn bekräftade att även den injiceras till 0, och dess godkännande togs bort (se
notisen `2095 omklassificerad` ovan).

**sfdp `2168_3` — Apple-libm-`sin` 1 ULP i `poly_init` (löst 2026-12-24).** Sedan graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) drar båda sidor kanten och skriver inget, och xdot är bytelika; skillnaden i `sin` finns kvar och ändrar ingen utdata. Resten av det här stycket är historik. **Berörda:** sfdp `2168_3` (endast stderr: porteringen skriver ut en extra `Pshortestpath`-varning; xdot-motorspårets genomgång passerar, eftersom båda sidor faller tillbaka på raka linjer). **Vad som skiljer sig:** `shapes.c:2329` beräknar `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); för gamma = 1.0092081171617377 ger macOS-libm 0.8464104077694533, V8 det korrekt avrundade värdet 0.8464104077694532 (1 ULP). Skillnaden når multispline-routern (`neatosplines.c:428,444` → `multispline.c:598`) som routerpunkt 10/18, y 28.391789367446776 mot …78; den kocirkulära trapetsen (punkterna 9, 10, 15, 16) trianguleras då med en annan Delaunay-diagonal, så kantens 1 korridorpolygon skiljer sig och `Pshortestpath` misslyckas på porteringens polygon. **Varför accepterat:** ett kontrollerat experiment som endast injicerar det `sin`-värdet gör stderr, trianglar, polygoner och xdot identiska med nativ (`atan2` ensamt gör det inte); sfdp-positionerna är bitidentiska, och incircle-predikatet, pathplan, `makeObstacle`-hypot och aritmetikordningen i konturringen har uteslutits. Att matcha det kräver en bitexakt modell av Apples `sin`, vars källkod inte är offentlig; ingen portabel kod kan reproducera det (samma gräns som prejudikatet `arm-pow.ts`). **Belägg:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), raden 2026-10-20 T13.

---

### A10. V8:s `Map`-storleksgräns vid polyominopackning (`2784`, fem pack-baserade motorer) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Status vid graphviz 16.1.3: aktiv, men utanför genomgångarna och utan poster sedan
2026-12-25** (sista stycket i det här avsnittet). 16.1.3 mättar sidstorleken
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), och det gör porteringen också, så `2783` och `2784`
är conformant i `dot`-undersökningen. Själva gränsen är oförändrad. Porteringen kastar
`Map maximum size exceeded` på båda id:na, på alla fem motorerna, i xdot, `json` och
imagemap (30 av 30 körningar, 2026-12-14). Det patchade 16.1.3-oraklet blir klart: på `2783`
med `circo` skriver det ut steget 2147483647 och 2 011 656 764 celler, samma tal som
porteringen når, vid 68.4 GB resident (2026-12-15).

Resten av det här avsnittet beskriver graphviz 16.1.2.

**Berörda:** `2784` och `2783` på `circo`, `twopi`, `neato`, `fdp` och `sfdp`.
Porteringen kastar fel i xdot-, `json`- och imagemap-genomgångarna för alla fem motorerna. I
`plain`-genomgångarna blir det inbyggda oraklet självt inte klart inom genomgångens
budget på 300 s, så de raderna är orakelfel (`2783` på `sfdp` `plain-ext` är
undantaget: nativt blir klart och porteringen kastar fel). Nativt tar 180 till 410 s
på de här indata, så en `json`- eller imagemap-rad kan också lyda som ett orakelfel
när maskinen är belastad. På `dot`, `osage` och `patchwork` går båda igenom.

`2783` har samma form som `2784` och kom med i genomgångarna vid graphviz 16.1.2. Vid
16.1.2 hade dess 15 portfelsrader ingen registerpost, så dashboards visade dem som
icke godkända portfel, och det gjorde de även med `2784`:s `json`-rader på `twopi`,
`neato`, `fdp` och `sfdp`. Från `1ac8efd5` fram till 16.1.3-posterna ovan
hade ingen av de 30 raderna någon.

**Vad som händer.** `lib/pack/pack.c` registrerar de celler som en komponent upptar i
en `PointSet`. För `2784` (en enda nod som är 3e16 pt hög, `splines="ortho"`) kräver den
trogna heltalsaritmetiken för `step`/placering 2 011 656 764 celler; inbyggd
16.1.0 blir klar på 482 s med 67.3 GB resident (101 GB som mest). Porteringens
`PointSet` är en JavaScript-`Map`, som V8 begränsar till 2^24 poster, så den kastar
`Map maximum size exceeded`.

**Varför godkänd.** En körmiljögräns under koden, inte ett logiskt glapp; orsaken är
den trogna aritmetiken i `97fcccd8` (före den räknade porteringen fram en liten,
felaktig layout och nådde aldrig gränsen). Det godkända utfallet är ett kastat
fel snarare än ett utlåtande `diverged`, så fram till 2026-12-26 deklarerade posterna i
`accepted-divergences-engines.json`, `accepted-divergences-json.json` och
`accepted-divergences-map.json` `verdict: "port-error"` med
`errIncludes: "Map maximum size exceeded"`. Belägg:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Utanför genomgångarna sedan 2026-12-25.** Båda id:na finns i
`test/corpus/engine-exclusions.json` för dessa fem motorer: det nativa programmet behöver minuter
och omkring 65 GB varje gång för att bekräfta den här gränsen. Deras registerposter är
avförda. Ett annat fel på dessa id skulle
inte längre synas i genomgångarna.

### A11. Ordningen på GTS Delaunay-ytor vid degenererad indata — STÄNGD {#a11-gts-delaunay-face-order-on-degenerate-input}

Stängd av [U13](#u13): oraklet triangulerar utan GTS och ger sina ytor i en fast ordning som porteringen följer ([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS numrerade ytor i ordningen för en tabell med pekare som nycklar, så det nativa programmets egen ordning ändrades mellan körningar: 60 körningar på en degenererad indata gav 22 utdata. `test/triangulation/oracle.test.ts` jämför ytorna med C:s, i ordning.

### A12. Inget `<stdin>: `-prefix på lexerfel {#a12-no-stdin-prefix-on-lexer-errors}

**Berörda:** DOT-syntaxfel som lexern (`aagerror`) rapporterar på stderr.

**Vad som skiljer sig.** Den native `dot`-CLI:n som läser standardindata skriver `<stdin>: syntax error in line N …`; porteringen skriver samma meddelande utan prefixet `<stdin>: `.

**Varför godkänd.** `aagerror` (`lib/cgraph/scan.l:157`) lägger bara till `InputFile: ` när `InputFile` är satt. CLI:n sätter den till `<stdin>` vid läsning av standardindata; biblioteksingången `agmemread`, som porteringen speglar, lämnar den osatt och skriver inget prefix. Porteringen har ingen CLI, så det finns ingen `InputFile` att rapportera. stderr-proben normaliserar prefixet vid jämförelse.

### A13. Frigjord fyllnadsfärg i `_background`-uppspelningen (svg) — STÄNGD {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 frigör stoppfärgerna för en gradient-`bgcolor` efter att `emit_xdot` har spelat upp grafens ritoperationer, inte före (upstream-issue [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). En operation utan egen fyllnadsfärg skriver nu ut gradientens första stopp även i nativ utdata, som porteringen alltid gjort. `src/gvc/emit-xdot.test.ts` och `draw-replay-a13` jämför de två exakt.

### A14. En hjälpkant per par av syskonkluster (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Berörda:** `2475_1` på `dot`, en graf med 5 711 syskonkluster. Med V8:s standard-heap (4 192 MB på referensmaskinen) slutar porteringens rendering i `JavaScript heap out of memory`, så dot-undersökningen ger detta enda id en större heap (`PORT_HEAP_MB` i `test/corpus/survey.ts`).

**Vad som händer.** `separate_subclust` (`lib/dotgen/position.c:454`) lägger till en hjälpkant i villkorsgrafen för x-koordinaten för varje par av syskonkluster vars `rank`-intervall överlappar, och alla förblir allokerade fram till `remove_aux_edges`. I `2475_1` överlappar varje par: 16 304 905 kanter. Inbyggd 16.1.0 lägger omkring 423 B på varje och når som mest 8.41 GB resident. Porteringen bygger samma kanter i samma ordning (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Varför godkänd.** Tillväxten är C-algoritmens egen, kvadratisk i antalet syskonkluster, och enbart den inbyggdas topp är det dubbla av V8:s standard-heap. Porteringens egen andel är borta: en hjälpkant kostade tidigare 995 B, eftersom var och en också bar två `Port`-objekt och en tom attribut-`Map`; nu kostar den 458 B. I tabellen är `cN` de första N klustren i `2475_1`, och varje cell anger toppen i resident minne och körtiden.

| Indata | Klusterpar | Inbyggd 16.1.0 | Porteringen före rättningen | Porteringen |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0.8 s | 539 MB, 6.0 s | 374 MB, 5.4 s |
| c800 | 319 600 | 257 MB, 4.8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8.41 GB, 1 412 s | `JavaScript heap out of memory` | 10.15 GB, 4 197 s, `conformant` |

Belägg: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Färgsträngar escapade i svg `fill=` och `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Berörda:** svg-utdata för en färglista vars första element är ett känt färgnamn och vars senare element innehåller `"`, `&`, `<` eller `>`, på fyllningen hos en punktnod eller fyllningen hos en pilspets, till exempel `fillcolor="red:\" onclick=\"x"`.

**Vad som skiljer sig.** För svg behåller ett känt färgnamn hela liststrängen, och native skriver den rå i attributet (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), så `"` avslutar attributet och `onclick="x"` blir ett eget attribut: `<ellipse fill="red:" onclick="x" …>`. Porteringen XML-escapar strängen: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Textfyllningen (`svg_textspan`) escapas på samma sätt. En färgsträng utan de fyra tecknen skrivs byte för byte som native skriver den.

**Varför godkänd.** Detta är en säkerhetsfix, gjord genom underhållarens beslut (#319, 2026-12-11) i stället för ADR-0003-regeln att bara en medburen upstream-fix får ändra porteringens beteende: natives utdata låter ej betrodd DOT lägga till attribut, till exempel händelsehanterare, i SVG:n. Upstream-issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` låser den escapade utdatan för proben `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

---

### A16. Ett ofullständigt tecken i slutet av en xdot-sträng släpps {#a16-partial-character-in-an-xdot-string}

**Berörda:** xdot-text som skrivits för hand eller av ett annat verktyg, när en strängs byteantal slutar inuti ett flerbytestecken. Sådan text kommer från tre ställen: `_background`, ett lagrat ritattribut som `-Tjson` läser tillbaka (till exempel `_tldraw_`) och ett som `getDrawOps` läser eftersom renderaren inte ersatte det (till exempel `_draw_` på en osynlig nod). Graphviz skriver aldrig ett sådant antal. Ingen korpusindata är känd för att innehålla något.

**Vad som skiljer sig.** Strängen slutar vid sitt sista hela tecken. Det nativa programmet (`lib/xdot/xdot.c:parseString`) behåller även de första byten av nästa, som inte är giltig UTF-8: `T 1 2 0 5 1 -ÿ` har texten `""` i porteringen och den ensamma byten `C3` nativt. Ett meddelande som nämner strängen ändras med den: för `S 5 -bold中` varnar det nativa programmet för att stilen `bold` + `E4` inte stöds, och porteringen läser den stödda stilen `bold` och skriver ingenting. Antalet operationer och flaggan för tolkningsfel är desamma: båda stannar vid antalet och släpper operationerna efter det, utan varning.

**Varför godkänd.** Underhållarens beslut om [#330](https://github.com/knowvah/dot-engine/issues/330): strömmen av operationer följer C, och det ofullständiga tecknet släpps. `src/xdot/parse-string-bytes.test.ts` låser det mot libxdots utdata.

### A17. Topologiskt fisköga: ändliga positioner där C dividerar med noll {#a17-topological-fisheye}

**Berörda:** endast `@knowvah/dot-engine/topfish`, för en graf med en nod, en vars alla noder ligger på ett ställe eller på en linje, eller en med så många noder på ett ställe att ett helt grannskap (upp till 41 objekt) saknar utsträckning.

**Vad som skiljer sig.** Smyrnas `rescale_layout_polar` (`lib/topfish/rescale_layout.c`) dividerar med layoutens höjd och med den genomsnittliga kantlängden runt varje objekt, och ger NaN eller oändligheten när någon är 0. Porteringen ger alltid ändliga positioner inom området. Den visar också fokus som ett eget objekt när fler än `fineNodes` noder ligger på det, där C kan slå ihop det. Fyra saker påverkar inte vilka bilder som är riktiga, men gör att porteringens skiljer sig från en viss körning av Smyrna: ordningen på grannar (C:s följer minnesadresser), valet mellan två diagonaler för punkter på en cirkel, slumptalen (fasta här) och området, som inte avkortas till heltal.

**Varför godkänd.** Ett visningsprogram kan inte rita en nod vid NaN. [ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) listar varje skillnad med dess skäl. `test/topfish/oracle.test.ts` jämför varje steg med C:s och låser för vilka grafer C inte ger någon ändlig position; `src/topfish/topfish.test.ts` kontrollerar porteringens på samma grafer.

### A18. Överlappsborttagning: Delaunay-kanterna för punkter på en cirkel — STÄNGD {#a18-delaunay-edges}

Stängd av [U13](#u13): oraklet följer nu samma regler som porteringen ([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)), och alla 14 godkända xdot-rader klarar sig, liksom deras `json`-, imagemap- och `plain`-rader. Ingen post är kvar. Från 2026-12-23 ([#430](https://github.com/knowvah/dot-engine/issues/430)) fram till dess tog porteringen diagonalen från den lägst numrerade av fyra punkter på en cirkel, där det nativa programmet tog den som GTS råkade nå, och porteringen behöll kanter på det konvexa höljet som GTS utelämnade. [Jämförelsesidan](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) bevarar förteckningen.

---

## Medtagna upstream-rättningar (U-serien) {#u-series}

Överensstämmelseoraklet är graphviz 16.1.3 plus patcharna i
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
U1:s rättning slogs ihop upstream efter taggen 16.1.3, som `e0c59b69a` (graphviz 17.0.0).
Den medtagna patchen är nu den sammanslagna commiten, cherry-pickad till taggen
16.1.3.
En rad kommer med i U-serien först när dess merge request upstream är inlämnad
(ADR-0003, D2); patchen tas med från och med då, och porteringen följer C-rättningen.
En rättning som bara finns som en gren eller ett ärende i en fork stannar där den är
(till exempel under A15 eller del 10). En post i U-serien är inte en godkänd avvikelse:
porteringen och det patchade oraklet är överens, och patchen släpps när rättningen
når en version som vi låser.

U2 till U4 togs med 2026-12-12, före porteringen
([#374](https://github.com/knowvah/dot-engine/issues/374)). Porteringen följer U2
sedan [#376](https://github.com/knowvah/dot-engine/issues/376), U3 sedan
[#377](https://github.com/knowvah/dot-engine/issues/377) och U4 sedan
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Rättning | Upstream (MR/issue) | Patch | Status | Släpps när |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` i `-Tplain` och `-Tplain-ext` läser inte längre frigjort minne när den skriver ut en etikett som inte behöver citeras ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | sammanslagen upstream (17.0.0), medtagen på 16.1.3 | när låsningen flyttas till en version som innehåller `e0c59b69a` |
| U2 {#u2} | En nod som ligger både i ett kluster och i en rankgrupp lämnar klustret vilken av de två som än kommer först i indata, så att kluster och rankgrupper inte längre slås samman: `rank.c:collapse_sets` kör rankgrupperna före klustren. Ändrar 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 och 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | sammanslagen upstream, medtagen på 16.1.3; porteringen följer den sedan [#376](https://github.com/knowvah/dot-engine/issues/376) | när låsningen flyttas till en version som innehåller den sammanslagna rättningen |
| U3 {#u3} | En grupp som är begränsad till både den första och den sista rangen stannar på den första, med en varning, i stället för att skapa en cykel (`trouble in init_rank`): `rank.c:minmax_edges`. En grupp ligger på den första rangen som `min` eller `source`, och på den sista som `max` eller `sink`. Ändrar 1328 och 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | sammanslagen upstream, medtagen på 16.1.3; porteringen följer den sedan [#377](https://github.com/knowvah/dot-engine/issues/377) | när låsningen flyttas till en version som innehåller den sammanslagna rättningen |
| U4 {#u4} | `concentrate=true`: huvuden på sammanslagna kanter klipps till sin egen nod, upprepade kanter till och från kluster ritas en gång, och kanter till olika portar på en nod släpps inte längre. Ändrar 2764, 2764_1, 2765, 2765_1 och graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | sammanslagen upstream, medtagen på 16.1.3; porteringen följer den sedan [#378](https://github.com/knowvah/dot-engine/issues/378) | när låsningen flyttas till en version som innehåller den sammanslagna rättningen |
| U5 {#u5} | neato frigör inte längre en polygon två gånger, och läcker inte, när dragningen av en enskild kant misslyckas: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` utan dess höjning av insticksmodulens revision, `842a7cf1f`, `54fcdfaab`) | sammanslagen upstream, medtagen på 16.1.3; bara minne, inget att portera | när låsningen flyttas till en version som innehåller den sammanslagna rättningen |
| U6 {#u6} | `mode=hier` med fler dimensioner än noder skriver inte längre förbi riktningsvektorerna: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | sammanslagen upstream, medtagen på 16.1.3; porteringen följer den | när låsningen flyttas till en version som innehåller den sammanslagna rättningen |
| U7 {#u7} | `mode=KK` med `model=circuit` eller `model=mds` indexerar sina matriser med nod-id, inte med sekvensnummer. `model=circuit` ger nu en circuit-layout för en sammanhängande graf; förut varnade den alltid och använde kortaste vägar: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | sammanslagen upstream, medtagen på 16.1.3; porteringen följer den | när låsningen flyttas till en version som innehåller den sammanslagna rättningen |
| U8 {#u8} | fdp nollställer pekarna till härledda noder när den frigör den härledda grafen, och frigör den när en klusterlayout misslyckas: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | sammanslagen upstream, medtagen på 16.1.3; porteringen nollställer dem också, utan någon ändring i utdata | när låsningen flyttas till en version som innehåller den sammanslagna rättningen |
| U9 {#u9} | `gvpack` håller sina klusterkloner utanför indataposterna, och stannar bara vid fel, inte vid varningar | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | sammanslagen upstream, medtagen på 16.1.3; `gvpack` är inte porterad | när låsningen flyttas till en version som innehåller den sammanslagna rättningen |
| U10 {#u10} | `TB_balance` summerar kantvikter i 64 bitar: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | sammanslagen upstream, medtagen på 16.1.3; inget att portera: porteringen adderar vikter som doubles, som inte slår runt | när låsningen flyttas till en version som innehåller den sammanslagna rättningen |
| U11 {#u11} | Prisms överlappsborttagning anser att två noder överlappar bara när de gör det. Sedan Graphviz 12.0.0 räknades vilka två noder som helst på ungefär samma höjd, hur långt ifrån varandra de än låg, så prism höll isär dem och kunde inte krympa en layout som hade plats. En NaN-position kraschar inte längre svepet: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | inlämnad | när en version som innehåller den låses |
| U12 {#u12} | En kantändpunkt som ett avrundningsfel lägger strax utanför dragningspolygonen (mindre än 1e-6) får inte längre `Pshortestpath` att misslyckas: den närmaste triangeln tar emot den. Förut tappade dot kanten, och de andra motorerna ritade den, och eventuella parallella kanter, längs en och samma reservväg: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` blir `area2`. Ändrar graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record och tree-graphs-directed-structs på dot, och några av 2168_1 till 2168_4, 241_0, 241_1, 42 och tree-graphs-undirected-ngk10_4 på circo, twopi, neato, fdp och sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | inlämnad; porteringen följer den sedan [#450](https://github.com/knowvah/dot-engine/issues/450) | när en version som innehåller den låses |
| U13 {#u13} | Delaunay-trianguleringen använder inte längre GTS. Den är exakt, tar diagonalen från den lägst numrerade av punkterna på en cirkel och ger samma resultat vid varje körning. Den används för prisms överlappsborttagning, sfdp:s `smoothing` och kantdragning runt hinder, där andra trianglar kan ge en annan väg: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; nya `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Gör slut på A11 och A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` till `0036` | inlämnad (de tre sista som utkast); porteringen följer den sedan [#433](https://github.com/knowvah/dot-engine/issues/433) | när en version som innehåller den låses |

**U1:s historia.** Fram till patch 0001 var den frigjorda etiketten en godkänd orakelbugg
(klass A4, ”canon() use-after-free”). `canon` (`lib/common/output.c`) släppte
referensen från `agstrdup` innan den returnerade strängen, så det nativa programmet skrev ut en
tom eller skräpig etikett för text som `\N` följt av annan text. Porteringen
skrev ut den rätta texten. Det patchade oraklet skriver också ut den texten. Av de 64
godkända `plain`-poster som vilade på det är 57 avvecklade: varje id på varje
motor utom `graphs-b56`. De 7 posterna för `graphs-b56` blev kvar, med ett nytt skäl:
det nativa programmet skriver etikettens råa Latin-1-byte under `charset=latin1`, och porteringen
skrev UTF-8. #207 avvecklade även de 7: med byteindata skriver porteringen
samma råa byte ([A5](#a5-invalid-input-bytes-encoding-representation)).
Upstream rättade felet vid källan: det sammanslagna `e0c59b69a` gör att
`agstrcanon` (`lib/cgraph/write.c`) alltid returnerar anroparens buffert, och vid
16.1.3 ersatte den commiten den ursprungliga patchen av `output.c`.

## Väntande 16.1.1-porteringar {#pending-16-1-1-ports}

Oraklet har gått från graphviz 16.1.0 till 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Varje uppströmsändring nedan flyttar vissa id bort från porteringen, som där fortfarande följer 16.1.0, tills ändringen har porterats. Antalen kommer från omgrundlinjens klassificering (`plans/graphviz-16-1-1-rebaseline/classification/`), som spårade varje domsändring mellan de två oraklen till en orsak. Det här är inte accepterade avvikelser: var och en är öppet arbete i sitt ärende.

| ärende | uppströmsändring | id som flyttades vid 16.1.1 | motorer |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` hoppar över en rank vars inkommande platta kanter är begränsade | 34 id i undersökningen conformant → diverged (23) eller structural-match (11), bland dem `2368` och `2592`; `2854_1` och `2855` hänger sig inte längre nativt och är nu conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` och 10 `pt-issue-*` fixtures (`test/golden/known-failing.json`) | `dot`; de 34 id:na lämnar också varje motorgenomgång, som tar undersökningens conformant-id |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho-segmentpermutation från libc `rand()` | 6: circo `1658` (nu ett orakelfel), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` skriver kanter efter en kropps noder, i skapandeordning | 2: `1514`, `1581` | `-Tdot`, `-Txdot` utdata |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | låt layouten misslyckas när en hjälpkant är för lång | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` räknar märkta icke-angränsande `other`-kanter för abomination-ranken | 1: `2723` (nativt kraschade vid 16.1.0; det avslutas nu med 1 och en SVG, som porteringen ännu inte producerar) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | avvisa en bana vars lådor alla är degenererade | 1: `2778` (samma mönster som `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | det odokumenterade attributet `compact` tas bort | inget korpus-id; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | resten av 16.1.1:s beteendeändringar | inga i korpusen eller goldens | — |

Indata som når varje ändring spåras i [#148](https://github.com/knowvah/dot-engine/issues/148).

**Status vid graphviz 16.1.2:** varje ärende i den här tabellen är stängt och dess
ändring är porterad. Tabellen behålls som historik. De 34 id:na i #158, de 4 i
#160, `2783` (#164) och 14 indata som 16.1.1 lade till är conformant på `dot`
igen och tillbaka i varje genomgång.

## 16.1.2-porteringar {#pending-16-1-2-ports}

Oraklet har gått från graphviz 16.1.1 till 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Omgrundlinjens klassificering
(`plans/graphviz-16-1-2-rebaseline/classification/`) spårade varje resultat som
ändrades till en orsak. Bara två uppströmsändringar flyttar ett korpusresultat: renderingshoppningen,
som beskrivs i nästa avsnitt, och `mapc`-ändringen. Ingen av dem är en
godkänd avvikelse. `mapc`-ändringen är porterad
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` slår nu upp namnet på en
kantändpunkt i klusterkartan och behåller klustret när
`is_a_cluster` gäller, så en ändpunkt som nämner ett kluster med `cluster=true` eller med
annan skiftläge blir en klusterkant, som i det nativa programmet. Dess enda korpus-id, fdp `2717`
(det nativa programmet kraschade vid 16.1.1 och renderar vid 16.1.2), hade en extra nod
`domestic_cats`; det är nu lika med det nativa programmets majoritetslayout på svg, xdot, `-Tdot`,
`plain` och `json`, och imagemap var redan konform. Det nativa programmets `2717` är
icke-deterministiskt: över 20 dragningar per format ger det en av två layouter, majoriteten
i 13 (`plain`) till 18 (`json`) av dem
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). Renderingshoppningen är
inte porterad ([#299](https://github.com/knowvah/dot-engine/issues/299)): porteringen
behåller libgvc:s beteende och renderar efter ett layoutfel. Dess 26 `dot`-id i
undersökningen och 5 motor-id är orakelfel, och dess 3 goldens behåller sin
16.1.1-referens; se [16.1.2:s renderingshoppning](#render-skip-16-1-2).

Graphviz 16.1.2 lägger till sju indata. [#298](https://github.com/knowvah/dot-engine/issues/298)
släppte in sex av dem i korpusen: `2745`, `2762`, `2762_1`, `2764`, `2764_1`
och `2870_3`. `2762`, `2762_1`, `2764` och `2764_1` är konforma på svg, xdot,
`-Tdot`, `plain`, `json` och imagemap; `2745` var en renderingshoppning tills det
patchade oraklet tog graphviz!5211 ([U3](#u3)). `2764` och
`2764_1` är uppströms indata för reservvägen i `conc_slope` när en nod saknar
in- eller utkanter, som [#301](https://github.com/knowvah/dot-engine/issues/301)
porterade: på dessa två indata begränsade porteringen då ändlutningen för en kant
som 16.1.2 gör, och ritningen var densamma, eftersom den bit av banan
som den lutningen formar ligger inuti huvudnoden. Ingen utdata flyttades då på korpusens
21 indata med `concentrate=true` (126 rader per id och format på `dot`), deras
inräknade. Sedan graphviz!5212 ([U4](#u4)) dras inte den upprepade kant som nådde
reservvägen, så ingen av indata når den längre.
`2870_3` kastade fel i porteringen tills [#300](https://github.com/knowvah/dot-engine/issues/300)
porterade ändringen som rättade det nativt (`flat_edges` hoppar över självloopar i
`other`-genomsökningen, så en märkt loop på rang 0 lägger inte längre till en tom rang); det är
nu konformt på samma sex format. Den sjunde, `2760`, var
satt i karantän som `oracle-crash`: nativ 16.1.2 dör av ett segmenteringsfel på
den, och uppströms märker dess test som förväntat misslyckande. Det patchade 16.1.3-
oraklet renderar den ([U2](#u2)), och porteringen är lika med det på samma sex format
sedan [#376](https://github.com/knowvah/dot-engine/issues/376), så
[#357](https://github.com/knowvah/dot-engine/issues/357) släppte in den.
Orörd 16.1.3 dör fortfarande av ett segmenteringsfel på den.

[#298](https://github.com/knowvah/dot-engine/issues/298) släppte också in sex
indata som var satta i karantän som `oracle-crash` men inte kraschar oraklet:
`2746`, `2761`, `2761_1` och tre filer utanför
`tests/`, `tree-doc-infosrc-record`, `tree-doc-dotguide-structs` och
`tree-graphs-directed-structs`. Nativ 16.1.2 avslutas med 1 på var och en med ett
layoutfel, så alla sex var renderingshoppningar; `2761` och `2761_1` renderas sedan oraklet
tar med [U2](#u2), och de tre `tree-*`-id:na sedan det tar med [U12](#u12).

**Status vid graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
och [#314](https://github.com/knowvah/dot-engine/issues/314) är stängda och porterade, och [#299](https://github.com/knowvah/dot-engine/issues/299) är stängt som
inte porterat (renderingshoppningen, nästa avsnitt).

## 16.1.3-porteringar {#pending-16-1-3-ports}

Oraklet har gått från graphviz 16.1.2 till 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Omräkningens klassificering
(`plans/graphviz-16-1-3-rebaseline/classification/`) spårade varje resultat som
ändrades till en orsak: en ändring i 16.1.3, en portcommit på main, ett inaktuellt register
eller nativ variation. Två uppströmsändringar flyttar ett korpusresultat. Ingen av dem är en
godkänd avvikelse; var och en är öppet arbete i sitt ärende, följt från
[#363](https://github.com/knowvah/dot-engine/issues/363), om inte dess rad säger
att den är porterad.

| ärende | uppströmsändring | id som flyttades vid 16.1.3 | motorer |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` och `init_job_pagination` mättar (`f9c0849b3`, `9602a6669`) | 2: `2783` och `2784`, conformant → structural-match i `dot`-undersökningen. Båda lämnade varje genomgång (56 rader). Porterad: båda är lika med det nativa programmet på `dot` igen, och tabellerna ändras vid nästa undersökning | `dot`; varje motorgenomgång förlorar dem |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | fdp:s `deriveGraph` och `genPorts` ordnar noder efter `ND_id` (`eb0eda57c`, upstream 2879) | 10 rader på 7 id, alla oracle-nondeterministic vid 16.1.2 och deterministiska nu. `1652`, `2108`, `2371` och `2475_2` godkänns; `2475_1` avviker genom lösardrift; på `json` är `share-b124` conformant och `tree-doc-infosrc-plugins` godkänd. Porteringen ordnar redan efter skapande, som 16.1.3 gör | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | viktmättnad i `basic_merge` (#359: porterad, med resten av `basic_merge` och `merge_oneway`. En graf vars sammanslagna vikter passerade INT_MAX kastade fel och ritas nu. De andra viktsummorna slår runt som det nativa programmets gör sedan [#403](https://github.com/knowvah/dot-engine/issues/403): `merge_chain`, faktorn för `group` och newranks `merge`. En summa som slår runt till en negativ vikt kastar 32-bitarsgränsfelet, där det nativa programmet kraschar eller avslutas med 1; se [#397](https://github.com/knowvah/dot-engine/issues/397)); textoperationerna `_background`; escapade omvända snedstreck i `parseString` (#361: tolkningen är porterad, med [#330](https://github.com/knowvah/dot-engine/issues/330); de textoperationer den matar i `_background` ritas inte förrän #360); `pack` läser `sortv` som osignerat (#365: porterad. Ett negativt `sortv` slår nu runt och sorterar sin komponent sist, som det nativa programmet gör; porteringen brukade läsa det som 0 och sortera den först. Läsningen följer macOS libc, som läser högst 512 tecken av talet vilket glibc inte gör, så ett orakel byggt på Linux läser ett längre `sortv` annorlunda. dots komponenter får ett `sortv` bara från en användares delgraf `_cc_<n>`, som porteringen ännu inte återanvänder, [#349](https://github.com/knowvah/dot-engine/issues/349)) | inga i korpusgenomgångarna eller goldens | `dot`; xdot; xdot; `pack` |

### 16.1.3-indata {#inputs-16-1-3}

Graphviz 16.1.3 lägger till sju indata: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` och `xdot_slash_span`. De var satta i karantän som `pending-input`
tills [#357](https://github.com/knowvah/dot-engine/issues/357) släppte in dem,
tillsammans med `2760` (föregående avsnitt).

- **Konforma på `dot`:** sex av dem och `2760` är lika med det nativa patchade 16.1.3
  på svg, xdot, `-Tdot`, `plain`, `json` och imagemap.
  - `2753` och `2754` är samma indata två gånger: `flat_edges` med `nslimit1=0`.
  - `2880` använder `splines=ortho`.
  - `xdot_span` och `xdot_slash_span` ritar ingen `T`-operation på någon sida.
    Uppströms andra steg för `xdot_slash_span` (`neato -n1`) väntar på
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` på `dot`:** det nativa programmet avslutas med 1 utan utdata. Avslutet kommer från
  biblioteket, inte från `dot`-kommandots renderingshoppning (nästa avsnitt):
  `lib/common/ns.c:x_cutval` rapporterar `Error: overflow when computing edge
  weight sum` och avslutar. Porteringen skriver ut samma rad och kastar ett
  `RenderError` (`src/layout/dot/ns-range.ts:cutvalOverflow`). Därför lyder dess
  rad i undersökningen `oracle-error`.
- **Andra motorer:** på de sju andra motorerna är alla åtta id lika med det nativa programmet
  på samma sex format, utom dessa:

| id | motor | skillnad | orsak | ärende |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | triangeln ritas i en annan orientering | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` i `spring_electrical_embedding` avrundar ett nästan oavgjort läge olika i macOS libm och porteringens `pow`; `pcp_rotate` gör driften till en rotation | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | positionerna driver med högst 0.037 pt | A1, samma nästan oavgjorda läge i `pow` | [#257](https://github.com/knowvah/dot-engine/issues/257) |

De åtta id:na har inga rader i undersökningen eller genomgångarna ännu. De kommer med i undersökningen och
genomgångarna vid underhållarens nästa fullständiga körning. Klassificeringen finns i
`plans/issue-357-corpus-1613-inputs/classification.md`.

## 16.1.2:s renderingshoppning (inte porterad, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 behåller hoppningen; antalen i det här avsnittet gäller 16.1.3.

Sedan graphviz 16.1.2 renderar kommandot `dot` inte när layouten rapporterade ett
fel (uppströmscommit `19b33b581`, `cmd/dot/dot.c:main`): det avslutas med 1 och skriver
ingenting. Graphviz 16.1.1 avslutades också med 1, men skrev det halvlagda dokumentet.
Porteringen renderar fortfarande de här indata, som 16.1.1 gjorde.

Underhållaren har avgjort [#299](https://github.com/knowvah/dot-engine/issues/299):
inte porterad. Vid ett layoutfel (`agerr` på felnivå) skriver nativ `dot` 16.1.2
ingenting och avslutas med 1. Porteringen renderar ritningen och rapporterar felet
genom `console.error`, eller till en hanterare satt med `agseterrf`, så som libgvc:s
`gvLayout` följt av `gvRender` gör. En ritning som renderats efter ett rapporterat
fel kommer från en layout som misslyckades halvvägs, så den kan vara ofullständig.

Ett program som vill ha `dot`:s hoppning kan bygga den utifrån felrapporten:
installera en hanterare med `agseterrf`, rendera, återställ den tidigare hanteraren (anropet
returnerar den) och kasta ritningen när hanteraren fick delen
`"Error"`. Varje meddelande når hanteraren i delar: nivån (`"Error"`
eller `"Warning"`), sedan `": "` och därefter texten. Hanteraren gäller hela processen,
inte per rendering, och ersätter konsolen: utan hanterare går fel till
`console.error` och varningar till `console.warn`.

- Uppströmsändringen ligger i kommandot, inte i biblioteket. I
  `cmd/dot/dot.c:main` (raderna 70-77 vid 16.1.2) anropar slingan över indatagrafer
  `agreseterrors()` efter `gvLayoutJobs` och anropar `gvRenderJobs` bara
  när den returnerar 0. Grenen `-P` (`gvPluginsGraph`, raderna 61-63) lägger fortfarande
  ut och renderar utan kontrollen.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) returnerar den högsta felnivå
  som `agerr` har sett sedan den senaste nollställningen och nollställer den, så en varning hoppar inte över
  renderingen men ett fel gör det.
- Ingen biblioteksfunktion anropar `agreseterrors`. Vid 16.1.2 anropas den av `dot`
  (`cmd/dot/dot.c:71` och `:75`) och Qt-gränssnittet `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), två program.
- Ett program som länkar libgvc och anropar `gvLayout` och sedan `gvRender` får alltså fortfarande
  ritningen efter ett layoutfel. Porteringen är ett bibliotek och gör det som
  libgvc gör.

Provet är `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| bygge | avslut | utdata | felrapport |
|---|---|---|---|
| nativ `dot` 16.1.2 patchad, `-Tsvg` | 1 | 0 byte | stderr `Error: ordering 'bogus' not recognized.` |
| nativ `dot` 16.1.1 patchad, `-Tsvg` | 1 | 1306 byte | samma rad |
| porteringen, `renderSvg(src, 'dot')` | n/a | 1294 byte, 2 noder | `console.error`: `Error: ordering 'bogus' not recognized.` |
| porteringen, med en hanterare satt med `agseterrf` | n/a | ritningen | hanteraren får `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Utan nativt dokument finns inget att jämföra, så varje rad nedan är ett
orakelfel, inte en avvikelse och inte en godkänd avvikelse. Inte varje
rad med `oracle-error` är en renderingshoppning: för `2750` kommer det nativa avslutet från
biblioteket ([16.1.3-indata](#inputs-16-1-3)), så den står inte i den här tabellen.

**`dot`-undersökningen, 26 id**, efter det första fel som layouten rapporterar. 25 fanns i
undersökningen vid 16.1.1 (alla konforma utom `2781` och `2781_1`, som var
structural-match). Den 1 andra släpptes in av
[#298](https://github.com/knowvah/dot-engine/issues/298): `2746`.
Undersökningen som kördes om vid 16.1.3 registrerar den som orakelfel.

| första fel | id |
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

Ytterligare fyra id, `1581`, `2761`, `2761_1` och `2825`, stod i tabellen
(`install_in_rank` och `rebuild_vlists: lead is null for rank 1`) tills det
patchade oraklet tog graphviz!5195 ([U2](#u2)). Det nativa programmet renderar alla fyra nu, och
porteringen är lika med det sedan [#376](https://github.com/knowvah/dot-engine/issues/376). Deras rader
i undersökningen förblir orakelfel till nästa fullständiga undersökning. På `2761` och `2761_1`
brukade porteringen kasta fel, eftersom layouten av en packad komponent bortser från ett
misslyckat steg för korsningsminimering ([#235](https://github.com/knowvah/dot-engine/issues/235)). Den
luckan finns fortfarande i koden, men ingen känd indata når den längre.

Ytterligare två id, `1328` och `2745`, stod i raden `trouble in init_rank` tills
det patchade oraklet tog graphviz!5211 ([U3](#u3)). Det nativa programmet renderar båda nu, med
en varning, och porteringen är lika med det sedan
[#377](https://github.com/knowvah/dot-engine/issues/377). Deras rader i undersökningen förblir
orakelfel till nästa fullständiga undersökning.

Ytterligare fyra id, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` och `tree-graphs-directed-structs`, stod i raden
`Pshortestpath failed` tills det patchade oraklet tog graphviz!5265
([U12](#u12)). Det nativa programmet drar deras kant med postport nu, och porteringen är lika med det
sedan [#450](https://github.com/knowvah/dot-engine/issues/450). Deras rader i undersökningen
förblir orakelfel till nästa fullständiga undersökning. `1332` och `2470` misslyckas fortfarande, på
båda sidor: `triangulation failed` kommer först, och de trianglar som gjorts fram till
dess ligger 9.8 och 450 pt från ändpunkten.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Sedan
[#302](https://github.com/knowvah/dot-engine/issues/302) rapporterar porteringen för `2746`
`in routesplines, Proutespline failed` och `lost 00 1 edge` som det nativa programmet gör, och
skriver fortfarande ett dokument där det nativa programmet inte skriver något (renderingshoppningen, inte
porterad, [#299](https://github.com/knowvah/dot-engine/issues/299));
testet är `src/layout/dot/proutespline-fail-2746.test.ts`.

Ytterligare fem id, `1879`, `2619`, `2821_0`, `2821_1` och `2821_2`, stod i
bildraden fram till
[#314](https://github.com/knowvah/dot-engine/issues/314): verktyget körde det nativa programmet
från repositoriets rot, där de bilder som deras indata nämner inte hittas.
Det nativa programmet körs nu från korpusroten, som uppströms testsvit gör, och
porteringens arbetare dimensionerar bilder som det nativa programmet gör
(`test/corpus/corpus-image-sizer.ts`). Undersökningen som kördes om vid 16.1.3 fann
alla fem konforma, och de kom tillbaka i varje genomgång.

**Alla andra genomgångar.** Genomgångarna `-Tdot`, xdot, `json`, imagemap och `plain` samt
alla sju motorgenomgångarna hämtar sina id från undersökningens conformant-mängd. Av de
29 undersökta id som slutade renderas vid 16.1.2 (de 25 ovan, och `1328`,
`1581`, `2825` och `graphs-structs`, som renderas igen) fanns 16 i den mängden, så de 16
genomgås inte längre på någon motor eller något format: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`,
`1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` och
`graphs-structs`. Deras godkända poster i motorregistren är
avförda. De flesta av dem renderas fortfarande nativt på de andra motorerna (89 av de
112 paren av id och motor), så motorerna förlorar täckning som de skulle kunna behålla.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` och `2619` var också utanför genomgångarna fram till #314, och kom tillbaka vid
omkörningen vid 16.1.3; `1328`, `1581`, `2825` och `graphs-structs` kommer tillbaka vid
nästa fullständiga undersökning.

**På själva motorn, 5 id** (xdot-, `json`-, imagemap- och `plain`-rader, alla
godkända vid 16.1.1):

| motor | id | fel |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (porteringen skriver ännu inte ut det här, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Orakelfelsregistren märker dessa fem `native-crash`, eftersom klassificeraren
inte har någon annan klass för ”varje försök misslyckades”; det nativa programmet avslutas med 1 utan
utdata och kraschar inte.

**Goldens, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` och
`pt-issue-31-zuduxu` behåller sin graphviz 16.1.1-referens, eftersom 16.1.2 och
16.1.3 inte skriver någon (`test/golden/inputs/PROVENANCE.md`).

## Spårad lång svans (`dot`-attribut & specialfall) {#tracked-long-tail-dot-attribute-edge-case}

Vid **standardvärden** matchar motorn `dot` C-binären inom en snäv deterministisk
tolerans på golden-korpusen (utlåtandet `conformant`; se noten överst).
De återstående skillnaderna är den **långa svansen av attribut och
specialfall** — den historiskt svåra delen av varje Graphviz-portering. Till skillnad från
de godkända avvikelserna ovan *kommer* dessa att täppas till; de spåras live, med
antal, i
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Kategori | Vad som skiljer sig |
|---|---|
| **path-structure** | Splinedragning för kanter i vissa konfigurationer (t.ex. vissa fall med platta kanter och täta korridorer). |
| **element-count** | En funktion som avger fler/färre SVG-element än C i vissa grafer. |
| **color-stroke** | Skillnader i emission av linje/fyllning för specifika stilattribut. |
| **parser-gap** | Ett litet antal DOT-indata som tolken ännu inte helt accepterar. |

Om din graf bara använder vanliga attribut och motorn `dot` är du nästan
säkert på matchningsvägen med deterministisk tolerans. Om en layout ser fel ut, kontrollera `PARITY-dot.md` för
den indataklassen — det är sannolikt en spårad post med ett orakelförankrat
rättningsuppdrag, inte en okänd.

> **Notering om etikettdrivna fall.** Klassen för textmätning (A2) är stängd —
> ingen `dot`-graf är längre godkänd under den. En graf som i dag ligger på
> structural-match är en spårad lucka, inte en avvikelse i typsnittsmått.

### Pilspetsar på motsatta kanter med `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

När `concentrate=true` slår ihop ett antiparallellt par (`A->B; B->A`) till en
enda överlevande kant måste den kanten rita en pilspets i **båda** ändar. Detta är nu
portat (grenen `conc_opp_flag` i `arrow_flags`; se
`src/common/splines-clip.ts:arrowFlags`), så `graphs-b135`, `167` och `2087`
matchar (avvikelsen `element-count` med saknad pilspets och dess bieffekt på `@d` för oklippt spline
är båda borta).

Vissa concentrate-grafer **behåller en separat, sedan tidigare befintlig residual** som
rättningen av pilspetsar **inte** åtgärdar — det är en skillnad i nodens **x-koordinat**
(x-nätverkssimplex / kompassport), inte en defekt i pilspetsen:

- **`graphs-b15`, `graphs-b69`** — de stora postgraferna/klustergraferna av ”hiss”-typ.
  Concentrate aktiveras och slår ihop korrekt; residualen är ett x-delta på ~1pt i noden
  som förstärks till en skillnad i `element-count`/spline-`@d`. Själva emissionen av pilspetsen
  är nu korrekt (b69 får sina saknade pilspetspolygoner). Se
  agentanteckningen `b69-concentrate-undermerge` för grundorsaken i x-koordinaten.
- **`1453`** — avviker fortfarande på en `element-count`-orsak på toppnivå som inte har med
  pilspetsen i conc_opp_flag att göra.
- **`2825`** — avvek vid tidpunkten för den här pilspetsrättningen på en `element-count`-orsak
  på toppnivå som inte har med conc_opp_flag att göra (ingen sammanslagning av motsatta par
  utlöses där); sedan dess stängd av uppdraget fix-2825-rebuild-vlists,
  se A4 ovan. Den läggs ut utan fel sedan #376.

Det här är spårade poster om x-koordinater / struktur, **inte** buggar i pilspetsar.

### Luckor i layouttrohet från fidelity-uppdraget 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

Fidelity-uppdraget 2.0 gjorde oportade attributvärden till högljudda fel (se tabellen
`UNSUPPORTED_FEATURE` i
[Fel och undantag](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Det lämnade följande kvar, antecknat i `plans/v2-fidelity/decision-journal.md`.

**Högljudd.** Bara sfdp:s `label_scheme=1` och `3` med `overlap=prism` eller `false`, där
det nativa programmet kraschar ([nedan](#native-crashes-port-gaps)).

**Kända luckor, fortfarande tysta.** Porteringen renderar dessa utan fel och
skiljer sig från inbyggd Graphviz. Funna av uppdraget `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); inte godkända avvikelser.

- **Varningen ”Unrecognized overlap value” från `getAdjustMode` avges inte.**
- **Roterade polygonhörn kan skilja sig från inbyggd i de sista bitarna
  (oreducerbart: värdens matematikbibliotek).** `poly_init` orienterar varje hörn med
  `atan2`, `hypot`, `sin` och `cos`. Med bitidentiska indata returnerar libm på macOS och
  V8 olika sista bitar (t.ex. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` vid nästa hörn:
  libm `…fffd`, V8 `…fffe`), så en ruta med `orientation=20` får hörnets y
  `-18` i porteringen och `-17.999999999999996` i den inbyggda. Inbyggd Graphviz självt
  varierar med plattformens libm, och en webbläsare kan inte anropa den. Porteringens egen
  aritmetik matchar C (ordningen i `RADIANS` fixerad; 776 av 1664 samplade hörn-
  koordinater är bitidentiska, resten skiljer sig enbart genom libm). Effekt:
  utlåtanden från `polyOverlap` för exakt beröring kan vända; med inbyggda hörn matchar varje
  utlåtande.
- **sfdp kan skilja sig från inbyggd på macOS (oreducerbart: värdens libm-`pow`).**
  Diagnostiserat med en instrumenterad inbyggd sfdp: positionerna förblir bitidentiska
  tills en term i den repulsiva kraften, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1` så `pow(x, 2)`), returnerar 1 ulp mindre än `x*x` från macOS libm
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, korrekt avrundat
  `…396`; macOS `pow(v, 2) != v*v` för 20 av 16201 samplade `v`). Det ändrar
  iterationens `Fnorm` i sista biten; sfdp:s adaptiva avkylning förstärker det
  till en annan (ofta speglad) layout. Porteringens `armPow` är ARM:s
  optimerade `pow` ur optimized-routines (glibc ≥ 2.28), dvs. det som Graphviz på Linux beräknar;
  orakelt på macOS är undantaget. Uteslutet: seedning (explicita `start=`-värden
  matchar), `pcp_rotate` (samma indata ger samma utdata), positioner och
  den attraktiva termen (bitidentiska). Exempel: en ensam triangel `a--b; a--c; b--c`
  med standardseed.
- **fdp kan skilja sig från inbyggd genom värdens libm-`cos`/`sin`.** fdp följer
  Graphviz efter 15.0.0 (repulsion efter hypot-avstånd, `Mlimit`), med värdens
  libm-`hypot` återgiven bit för bit (`src/common/libm-hypot.ts`, 0 avvikelser
  på 400k stickprov). `atan2` vid klusterportplatserna (`layout.c:getEdgeList`,
  `tlayout.c:initPositions`) beräknas korrekt avrundad
  (`src/common/libm-atan2.ts`, 0 missar på 100k stickprov), vilket stämmer med
  macOS libm utom på de sällsynta indata där macOS inte avrundar korrekt
  (omkring 0,4 % av slumpmässiga indata; `windows-KW91` och `share-b106` träffar
  ett). dots `conc_slope` (`splines.c`, under `concentrate=true`; i porteringen
  `concSlope`) anropar samma modell för sina fyra `atan2`-anrop sedan
  [#370](https://github.com/knowvah/dot-engine/issues/370); alla andra
  `atan2`-anrop använder `Math.atan2`. `cos`/`sin` vid portplaceringen
  (`T_Wd * cos(alpha)`) modelleras inte
  (beslut i #209), och en skillnad på 1 ulp där mellan macOS libm och V8:s
  `Math.cos`/`Math.sin` flyttar fortfarande layouten: på macOS ligger
  `cos(-2.3840764867756761)` 1 ulp från V8:s värde, och fdp:s kraftslinga
  förstärker det till omkring 3 tum. Golden-indatat `parallel-cluster-ldbxtried`
  och korpusraderna `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`,
  `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`,
  `tree-doc-infosrc-plugins` och `tree-doc-dotguide-compound` (en kluster-`bb`
  förskjuten 1.6e-14) skiljer sig enbart av det skälet: med macOS värden
  injicerade är de lika med inbyggd (graphviz 16.1.3).
- **VPSC-lika följer skapandeordning, inte heap-adress.** Native `IncVPSC::splitBlocks` går igenom en `std::set<Block*>` ordnad efter heap-adress medan den infogar i den, och `CmpNodePos` avgör lika positioner efter adress, så native utdata för `overlap=vpsc|ipsep` och begränsad `mode=ipsep` varierar från körning till körning vid lika positioner (ett fall gav 21 olika resultat på 300 körningar). Porteringen ordnar lika positioner efter skapandeordning och besöker alltid nya block, så dess utdata är deterministisk. Lika händelser i svepet följer libc++: porteringen innehåller en portering av dess `std::sort`, så ordningen vid lika motsvarar native. Den motsvarar en provtagen native körning i de kontrollerade fallen med lika positioner. Fallet med 40 noder (`dir1 n40`), som tidigare inte matchade något av 29 provtagna native resultat, är förklarat: i 332 native körningar gav orakelets `libvpsc.a` 17 olika utdata, medan en native kopia som bara ordnar `Blocks` efter skapandeindex gav 1 på 332, och porteringen är bit för bit lika med den. Blockens adressordning är hela skillnaden i det fallet; påståendet är bara uppmätt på `dir1 n40` (uppföljning 110).

### `dim`, `dimen` och `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato och sfdp lägger ut i `dim` dimensioner i varje läge, begränsat till Cs `MAXDIM` (10). Enbart `dim=3` lägger ut i 3-D men skriver 2 koordinater; enbart `dimen=3` sätter `dim` till 3 och skriver 3; `dim=11 dimen=11` skriver 10. Z-koordinaten finns bara via attributen `pos` och `z`; `getLayout` är oförändrad. fdp, circo, twopi, osage och patchwork förblir 2-D, som C tvingar. `mode=hier` över 2-D startar från en (`dim`-1)-D-layout via `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), som är portad; en `mode=hier`-graf utan riktad kant eller utan hierarki renderas nu i stället för att kasta fel. `mode=major start=self` kastar fortfarande fel. Renderargrenen `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) är inte portad: den kräver en enhet som ritar z, och ingen här gör det.

### Nativa krascher och variation med heapadresser (del 10) {#native-crashes-and-heap-address-variation-part-10}

Varje punkt anger vad nativt gör och vad porteringen gör.

- **`mode=hier dim=3` med `len=0.001`.** Nativt dör av signal: 3 av 8 körningar vid 19 noder (SIGBUS) och 8 av 8 vid 27 noder (SIGBUS, SIGSEGV, SIGTRAP). Stacken är `mfm_alloc` under `stress_majorization_kD_mkernel`, vilket visar heapkorruption; den exakta platsen är inte bevisad. Porteringen renderar, och där nativt överlever (19 noder, 5 av 8 körningar) är den byte-lika.
- **fdp:s andra layouter på en graf varierar med heapadresser i nativt.** `deriveGraph` och `genPorts` jämför nodpekare (`lib/fdpgen/layout.c:466,501,637`). Över 12 nativa körningar vardera hamnar rendering 2 av `graphs-fdp` som `plain` i 2 klasser (1 och 11 körningar) och `1581` som `dot` i 2 klasser (8 och 4 körningar); porteringen är byte-lik med 1-körningsklassen för `plain` och inom 5e-13 från 4-körningsklassen för `dot`. Ett nativt bygge med de tre jämförelserna på `ND_id` upprepar sig 8 av 8 och är byte-likt porteringen på `plain`. Ett val bara i porteringen: nativa `attach_attrs` slutar med `undoClusterEdges` (`lib/common/output.c:403-404`). Porteringens `json`- och `json0`-skrivare ångrar proxyerna före skrivning, som C gör; `dot`- och `xdot`-skrivarna läser `__0:`-proxyerna, så för dem körs ångrandet vid nästa layout, inte vid rendering.
  Fork-ärende: https://gitlab.com/knowvah/graphviz/-/work_items/4 (gren `fix/fdp-pointer-compare`).
- **neato på en delgraf.** Nativt avslutades med 139 vid layout av båda delgraferna i den enda testade grafen, en vanlig delgraf och ett kluster. Porteringen returnerar utdata.
- **`sep` eller `esep` utan ett tal.** För ett tomt värde, blanksteg eller ett ensamt
  `+` returnerar `sscanf` EOF, vilket `parseFactor` (`lib/neatogen/adjust.c:1019`) tar
  för framgång: det nativa programmet fortsätter med två oinitierade tal. Porteringen
  läser ingen marginal från attributet, så standardmarginalen gäller.

### Nativa krascher och hängningar i porteringarna från 2026-12 {#native-crashes-port-gaps}

- **`label_scheme=1` eller `3` med `overlap=prism` eller `false` (sfdp).** Det nativa programmet
  kraschar vid varje körning: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`)
  lämnar `x00` som null för dessa scheman, och `StressMajorizationSmoother_smooth`
  läser den. Porteringen kastar `UNSUPPORTED_FEATURE`. Schema `2` och `4` renderar, men
  det nativa programmet självt varierade mellan körningar på vissa grafer när det senast mättes, med GTS
  ([U13](#u13)).
- **`splines=compound` med en kant som börjar inuti en annan nod (fdp).**
  Det nativa programmet tar aldrig slut: `Pobspath` (`lib/pathplan/cvt.c`) går bakåt från en
  nod som inte har någon föregångare och läser `dad[-1]`. Porteringen avslutar den vandringen och
  ritar kanten.
- **Kantvikter vars snittvärden överstiger 2147483647 (dot).** Det nativa programmet adderar snittvärden
  i en `int` (`treeupdate`, `lib/common/ns.c`). När en sådan summa slår runt
  loopar det nativa programmet ofta för evigt eller kraschar. Porteringen behåller den exakta summan och ritar
  grafen. Där det nativa programmet också ritar en var de två lika
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` med kantetiketter under `neato -n2` eller `-n3`.** Det nativa programmet läser etikettext
  som det redan har frigjort, och kraschar. Porteringen behåller etiketterna.

### Resultat från del 11

- **Långa strängar i `xdot`- och `dot`-utdata (stängt).** Nativt bryter ett citerat värde med ett avslutande omvänt snedstreck efter 128 kolumner, eller efter rotgrafens `linelength` när den är 0 eller minst 60 (`lib/cgraph/write.c:160-195,670-677`). Porteringen bryter nu strängar i `_draw_`-familjen på samma sätt, byte-lika med nativt.
- **fdp `json` och `json0` med kanter till kluster (stängt).** Nativt ångrar klusterkant-proxyerna innan json skrivs (`lib/common/output.c:403`); porteringen skrev ut `__0:`-proxyerna och ångrar dem nu först. Nativt fdp 16.1.1 avslutades med 139 på `2717` i alla format; 16.1.2 renderar det, och sedan [#303](https://github.com/knowvah/dot-engine/issues/303) är porteringens `json` lika med nativts majoritetslayout (nativt `2717` varierade mellan två vid 16.1.2; 16.1.3 ger bara den).
- **2-D `mode=sgd` (godkänt, A1).** Porteringen modellerar macOS libm `hypot` vid `lib/neatogen/sgd.c:223` med `src/common/libm-hypot.ts`. Layouten avviker fortfarande från nativt i sista biten av `exp` (`sgd.c:216`), med högst 0,01 punkter på den testade grafen. En macOS-modell av `exp` är inte planerad (#133, PR 119). När de två noderna i en term sammanfaller är layouten NaN, liksom den inbyggdas ([#208](https://github.com/knowvah/dot-engine/issues/208); se [A6b](#a6b-degenerate-nan-layout)).
- **En undergraf renderad före sin rot, på fdp och osage (stängt).** Nativt skriver ut lagrade attributvärden (en senare rendering behåller en tidigare renderings `_draw_`, `_ldraw_` och `xdotversion`), skriver `inf` och `nan` som Cs printf och testar varje kants splinelåda mot sidklippet (`edge_in_box`, `lib/common/emit.c:2692`). Porteringen gör nu alla tre och är lika med nativt, utom ett bounding-box-värde för ett kluster vid fdp:s egen drift (1.6e-11 mot -3.3e-11). Nativt fdp varierar självt med heapadresser (`lib/fdpgen/layout.c:466,501,637`), även vid första renderingen av `graphs-fdp`, så jämförelsen använder nativt utan dessa jämförelser. Som bieffekt får `1581` som svg två tomma `<g id="edgeN">`-grupper för märkta självslingor, som nativt har dem.

---

## Avsiktligt inte portat (icke-mål) {#intentionally-not-ported-non-goals}

Det här är medvetna omfångsgränser, inte buggar. Biblioteket riktar sig mot **SVG**
(plus de mellanliggande textformaten `json` / `xdot` / `dot` / `plain` / imagemap).

- **Andra utdataformat.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  och GUI-/interaktiva bakändar ligger utanför omfånget. Använd SVG-utdata och konvertera
  vidare om du behöver raster.
- **Sidindelning med `page=` för SVG.** Inbyggd `dot` delar inte heller upp SVG på sidor (SVG-
  enheten sätter ingen sidindelningsflagga), så `page=` är verkningslöst på den här vägen i båda
  implementationerna — dokumenterat här bara för att det är ett vanligt
  förvirringsmoment.
- **`gvpr`** (skriptspråket för grafbearbetning) — utanför omfånget.
- **C++-bekvämlighetsomslag** (`cgraph++`, `gvc++`) — C-API:t portas
  först; ett idiomatiskt TypeScript-bekvämlighetslager, om det önskas, skulle vara ett
  separat paket.
- **`fontnames=svg|ps` i textmätning i webbläsare.** I en webbläsare bygger
  canvas-mätaren sitt typsnitt av PostScript-aliasets
  familjelista för `fontnames=native` (`Times-Roman` → `Times, serif`), samma
  typsnitt som SVG-emittern renderar som standard. `TextMeasurer` bär inget
  grafsammanhang, så grafer som sätter `fontnames=svg` eller `fontnames=ps` mäts
  mot den inbyggda listan medan SVG anger svg-/ps-familjen. Aliasvikter
  som CSS inte definierar (`book`, `demi`, `light`, `medium`, `roman`)
  emitteras ordagrant, som i C; webbläsare ignorerar dem och renderar normal
  vikt, och mätaren mäter normal vikt för att matcha. Utdata i Node
  påverkas inte (den använder aldrig canvas-mätaren).
- **Indata med flera grafer och `NULL` för tom indata.** `parse` och `renderSvg` läser
  en DOT-sträng på samma sätt som cgraphs `agmemread`. Efter den första grafens
  avslutande klammer anropar `endgraph` (`lib/cgraph/grammar.y`) `aglexeof`
  (`lib/cgraph/scan.l`), som skjuter tillbaka en filslutstoken, så att inget efter den
  klammern lexas: efterföljande text, oavslutade strängar eller kommentarer och
  ytterligare grafer ignoreras utan fel eller varning. `dot`-CLI:t anropar i stället
  `agread` igen och renderar varje graf i en fil, så en fil med två grafer ger där två
  SVG-dokument och här ett (porteringens rendering matchar CLI:ts första dokument på
  korpusfilerna med flera grafer `1845`, `2835` och `graphs-multi`, som förblir i
  karantän). För att rendera flera grafer delar man upp källan och anropar `renderSvg`
  en gång per graf. För tom indata eller indata med bara kommentarer returnerar
  `agmemread` `NULL`, och CLI:t skriver inte ut något; `parse` returnerar i stället en
  tom oriktad graf och `renderSvg` renderar den, eftersom API:t returnerar en `Graph`
  och en SVG per anrop.
- **Att hoppa över renderingen efter ett layoutfel.** Sedan graphviz 16.1.2 skriver
  kommandot `dot` ingenting och avslutas med 1 när layouten rapporterar ett fel. Ingen biblioteksfunktion
  gör det, så porteringen renderar så som libgvc:s `gvLayout` och
  `gvRender` gör och rapporterar felet genom `console.error` eller `agseterrf`
  ([16.1.2:s renderingshoppning](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Enbart inbyggda mekanismer** ersatta av webbläsarsäkra motsvarigheter: dynamisk
  inläsning av insticksmoduler (`dlopen`) ersätts av statisk registrering av motorer/renderare;
  filsystemsläsningar (typsnitt, bilder, konfiguration) ersätts av återanrop som anroparen tillhandahåller
  (t.ex. `setImageSizer`). Beteendet bevaras; mekanismen skiljer sig.

- **Bildtyp och `imagepath`-varningar.** En bild som bara är känd via `setImageSizer` (utan resolver-byte) saknar typ och skriver därför inte ut varningen `No loadimage plugin`; den inbyggda läser alltid filen och känner därför alltid typen. `GV_FILE_PATH` och `SERVER_NAME` respekteras inte, och värden tillfrågas aldrig om `imagepath`s `<dir>/<name>`-namn.

---

## Rapportera en avvikelse {#reporting-a-divergence}

Om du hittar utdata som skiljer sig från C och som **inte** är en godkänd avvikelse ovan,
inte finns i `PARITY-dot.md` och inte är ett icke-mål, är det en bugg som är värd att rapportera — C-
källkoden är specifikationen, och ej listade avvikelser behandlas som defekter, inte som
godkänt beteende.
