---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Bekende afwijkingen van C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine streeft naar de grootst mogelijke getrouwheid aan de canonieke
C-implementatie. De C-broncode is de specificatie; een niet-vermeld verschil wordt
behandeld als een defect, niet als geaccepteerd gedrag.

> **Wat „overeenkomen” hier betekent.** Het corpus-pariteitsoordeel met de naam
> `conformant` is een **strakke deterministische tolerantie**, *niet* letterlijke
> byte-voor-byte-gelijkheid van de SVG: numerieke coördinaten en paden moeten binnen
> **±0.01** overeenkomen en alle niet-numerieke inhoud (tags, kleuren, tekst) moet
> exact gelijk zijn (`compareSvg(…, 'deterministic')`). In dit hele document verwijzen
> „overeenkomen” en „conform” naar dat toleranties-oordeel. Volledige definitie:
> [Conformiteit](./conformance.md).

Waar de uitvoer *wel* verschilt, valt dat in precies een van vier klassen:

1. **Geaccepteerde afwijkingen** — verschillen die we hebben onderzocht, tot op de
   grondoorzaak begrijpen en **bewust niet conform hebben gemaakt**. Elk is begrensd,
   gekarakteriseerd en hieronder gerechtvaardigd. Dit zijn geen bugs en ze worden niet
   „verholpen” zonder een specifieke, afzonderlijk afgebakende reden.
2. **Gevolgde long tail** — bekende hiaten die *wel* worden gedicht, elk met een
   door het orakel vastgepinde oplossing. Deze staan met actuele aantallen in
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Niet-doelen** — bewuste afbakeningen van de scope (formaten en mechanismen die we
   nooit hebben willen reproduceren).
4. **Meegenomen upstream-fixes (U-serie)** — een upstream-defect in het orakel dat wij
   hebben verholpen en als merge request voor graphviz hebben ingediend. De orakelbuild
   neemt de fix als patch mee, zodat de port en het orakel overeenkomen. Zie
   [Meegenomen upstream-fixes](#u-series).

De gezaghebbende, continu bijgewerkte registers zijn
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(pariteitsdashboard per invoer t.o.v. native `dot`) en
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(inventaris van de port-status op algoritmeniveau).

De **machineleesbare** bron van waarheid over welke grafen *geaccepteerd* zijn (klasse 1
hieronder) is
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
De tooling voegt die samen bij het genereren van het rapport: `PARITY-dot.md` scheidt
**geaccepteerde afwijkingen** van de **gevolgde** backlog, en de regels-gate haalt zijn
toelatingslijst eruit. De proza-secties hieronder lichten elke vermelding toe (A1 is actueel; A2, A3, A6b en A8 zijn gesloten en
bewaard als geschiedenis; A10 heeft geen actuele vermelding meer sinds graphviz 16.1.3 zijn id's uit de doorlopen haalde). Twee
CI-tests voorkomen dat deze lijst ongemerkt veroudert: `accepted-divergences.test.ts` dwingt af dat elke
geaccepteerde graaf nog steeds afwijkt, en `registry-staleness.test.ts` faalt wanneer een vermelding in een
register per engine niet meer overeenkomt met haar vastgelegde sweep-rij.

---

## Geaccepteerde afwijkingen (we maken ze bewust niet conform) {#accepted-deltas-we-deliberately-do-not-make-conformant}

We accepteren een afwijking — in plaats van byte-pariteit na te jagen — alleen als **aan
alles** hieronder is voldaan:

- De grondoorzaak is een **portabiliteitsbeperking** (iets wat de JavaScript-/
  browser-runtime niet exact kan reproduceren), geen logische fout in de port.
- Het verschil is **niet waarneembaar** en aantoonbaar **begrensd**.
- Een oplossing zou **onevenredig veel kosten en een onevenredig grote impact** hebben ten
  opzichte van de opbrengst (typisch: ze zou een gedeeld primitief raken dat door honderden
  reeds conforme grafen wordt gebruikt, met regressierisico's voor winst van een fractie
  van een pixel).

Wanneer we een afwijking accepteren, karakteriseren we haar hier, zodat gebruikers nooit
voor verrassingen komen te staan. Grafen die door een geaccepteerde afwijking worden
geraakt, worden gevalideerd tegen een **structurele/tolerantie**-lat in plaats van een
byte-lat.

### A1. Drijvendekomma-determinisme (krachtgestuurde engines) {#a1-floating-point-determinism-force-directed-engines}

**Getroffen:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (de iteratieve,
veermodel-engines). De *lay-out* van de `dot`-engine wordt **niet** getroffen door dit
iteratieve-model-determinisme; de voormalige drijvendekomma-afwijkingen in de spline-routering van `dot`
(A3, A8) zijn gesloten en worden hieronder als geschiedenis bewaard.

> **Reikwijdte, historisch een ongemeten kanttekening — nu gedeeltelijk gemeten.** De
> **hoofd-SVG-survey van de dot-engine** (`test/corpus/survey.ts`) is nog steeds
> **alleen voor dot**: het native orakel draait onder `GVBINDIR=/tmp/ghl1613-carried`, dat
> **alleen** de plug-ins `core` + `dot_layout` symlinkt
> (`test/corpus/gen-headless-gvbindir.sh` doorloopt precies `core dot_layout`
> — er is geen lay-outplug-in voor `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp`
> aanwezig), en zowel orakel als port worden met de `dot`-engine aangeroepen. Corpus-id's
> als `*_neato` / `*_circo` / `root_twopi` zijn in die survey dus *bestandsnamen* die met
> `dot` zijn ingedeeld, niet met hun native engine, en A1 raakt daar **nul**
> grafen — niet omdat de engines bewezen conform zijn, maar omdat die specifieke survey
> ze nooit gebruikt.
>
> **Maar alle zes de A1-engines hebben nu hun eigen survey met de native engine**, via
> `test/corpus/engine-walk.ts` + `parity-report.ts` (onafhankelijk van `GVBINDIR` —
> elk start rechtstreeks `dot -K <engine> -Txdot`), op twee verschillende
> striktheidsniveaus die hieronder apart worden beschreven: `circo`/`twopi`/`osage` draaien
> op dezelfde **deterministische tolerantie van ±0.01** als de dot-survey met
> grondoorzaakanalyse per id („Engine-spoor-acceptatie” hieronder); `neato`/`fdp`/`sfdp`
> draaien op een ruimere **karakteriseringstolerantie van ±0.5** met toeschrijving per
> id („Karakterisering van de iteratieve engines” hieronder). Actuele cijfers over alle
> engines heen:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Karakterisering.** Deze engines voeren iteratieve numerieke lay-outs uit waarvan de
resultaten afhangen van drijvendekomma-afronding — in het bijzonder fused multiply-add
(FMA) en `Math.pow`, die per JavaScript-engine en CPU-architectuur kunnen verschillen. De
port volgt de bewerkingsvolgorde van C waar dat kan (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — bijv. komt `sfdp` met een overeenkomende PRNG en `fma` op ~6
significante cijfers overeen met het native orakel — maar exacte reproductie met
identieke coördinaten is **niet gegarandeerd over platforms heen**. De topologie blijft
behouden; de mogelijke afwijking zit in de fijne knoopcoördinaten.

**Waarom geaccepteerd.** Dit is een harde beperking van het draaien in JS, geen
ontwerpkeuze — uit dezelfde familie als de (inmiddels gesloten) `hypot`-/FMA-gevoeligheden van A3/A8. Er is geen
manier om bit-identieke resultaten van transcendente functies/FMA over alle doel-runtimes
te garanderen, dus een byte-lat zou ontestbaar zijn in plaats van alleen duur. Om A1 te
**beoordelen** (in plaats van er alleen een kanttekening bij te maken) was een apart
pariteitsspoor met de native engine nodig — op 2026-07-11 gebouwd als
`test/corpus/engine-walk.ts` + `parity-report.ts`, dat elke invoer onder zijn eigen engine
doorlicht in plaats van onder `dot`. Het eerlijke plafond van dat werk is A1 te
**beperken** tot „geen actieve afwijking op het referentieplatform”, nooit om de
kanttekening over platforms heen weg te nemen; de resultaten tot nu toe (hieronder)
blijven binnen dat plafond: `circo`/`twopi`/`osage` hebben elk een handvol echte
A1/A9-gevallen blootgelegd en tot de grondoorzaak herleid, en `neato`/`fdp`/`sfdp` zitten
nu op 100/98,6/69,4% binnen 0.5pt van native over het universum van 955 items (graphviz 16.1.3), wat
betekent dat de geporteerde rekenkunde (`fma.ts`, `arm-pow.ts`, overeenkomende PRNG) voor
de meeste grafen standhoudt — en elk afwijkend id van het universum van 955 items wordt afzonderlijk door
injectie toegeschreven (solverdrift vs. portdefect) in plaats van als niet-geanalyseerde
drift te worden achtergelaten. Zie de karakterisering van de iteratieve engines hieronder.

**Engine-spoor-acceptatie: twopi-pijlenfamilie.** <a id="a1-twopi-arrows-family"></a>
De bovenstaande blockquote beschrijft de SVG-survey van de dot-engine, waar A1 nul
grafen raakt; het afzonderlijke **xdot-enginespoor** van `twopi` (`parity-twopi.json`,
native `dot -K twopi -Txdot`-orakel, `test/corpus/engine-walk.ts`) draait *wel* onder
zijn native engine en legt een concreet, geverifieerd A1-geval bloot bij 9 corpus-id's:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`,
en (toegevoegd 2026-07-28, nieuw in het universum van 905 items) de directed/-zus
`tree-graphs-directed-oldarrows` — elk afwijkend op één dominante kant
(`Z->I` of `i->Z`; 12–64 draw-op-verschillen). Injectie-A/B (beslissingsjournaal, 2026-07-10, vermelding „injection A/B verdicts:
twopi arrows family EXONERATED...”) bewees het mechanisme rechtstreeks:
het dumpen van de `ND_pos` bij binnenkomst in de native `spline_edges` en dat injecteren
in `splineEdgesShifted` van de port levert **volledig conforme** uitvoer op
`graphs-arrows` (`Z->I` wordt byte-identiek aan het orakel, dezelfde spline van 7/14
punten) — de afwijking is dus voor 100% knooppositiedrift vóór de routering, afkomstig uit
de PRISM-overlapverwijderingssolver van `twopi`, en de spline-routering/-uitvoer van de
port is vrijgesproken. Het zichtbare symptoom bij 6 van de 8 id's is een omslag van het
aantal bezierpunten (`unfilled_bezier[ptCount]: 8 vs 14`): het aantal passtukken van
`Proutespline` is gevoelig voor aan welke kant van een obstakelgrens de afgedreven
knooppositie terechtkomt, zodat een positieverschil onder één ULP stroomafwaarts van de
iteratieve PRISM-oplossing het aantal segmenten van de gefitte spline laat omslaan (de
andere 2 id's, `graphs-arrowsize`/`nshare-arrows_dot`, tonen dezelfde drift als een kleiner
verschil in alleen positie, zonder omslag van het aantal passtukken). Geaccepteerd op
enginespoor-niveau via `test/corpus/accepted-divergences-engines.json`, door
`parity-report.ts` samengevoegd in `PARITY-twopi.md` — dezelfde samenvoeging die
`accepted.ts` uitvoert voor het dot-spoor `PARITY-dot.md`. Alle negen id's luiden nu
`oracle-nondeterministic` op het xdot-spoor van twopi, omdat native er zelf op varieert:
zie de alinea over de uitspraak hieronder.

De `oldarrows`-RCA (2026-07-28) wees de exacte omslagplek van het
puntaantal-symptoom van de familie aan. Zijn `i`–`Z`–`I`-waaier ligt collineair op een
ringdiameter, en de `intersect()` van pathplan-`directVis` blokkeert een zichtlijn wanneer
een obstakelhoekpunt „op” het segment ligt — waarbij de collineariteitstolerantie van 1e-4
in `wind()` zelfs een knoop op 270pt van het segment als collineair laat tellen, en
`inBetween()` (dat collineariteit aanneemt) vervolgens degenereert tot het testen van
alleen de **x-projectie**: het hoekpunt blokkeert dan en slechts dan als zijn x strikt
binnen het ULP-brede interval tussen de x-coördinaten van de twee eindpunten valt. Welke
van de twee gespiegelde radiale kanten buigt, hangt dus af van de ULP-volgorde van drie
nominaal gelijke x-waarden uit de PRISM-oplossing — C buigt `Z->I` (het asvertex van
knoop `i` valt binnen zijn interval), de port buigt `i->Z` (het vertex van knoop `I` valt
binnen zijn eigen interval). Het offline nabootsen van `directVis` op de gedumpte
obstakelverzameling van elke kant reproduceert de beslissing van elke kant exact, en het
injecteren van de pre-routerings-`ND_pos` van het orakel in de port levert 0 verschillen
op (`attribution-twopi.json`) — routering en uitvoer zijn byte-getrouw.

**Native herhaalt deze kanten sinds [U13](#u13) (2026-12-26).** Daarvoor tekende native
`Z->I` en `i->Z` van run tot run op twee of drie manieren, omdat GTS kanten op
allocatieadres ordent en de overlapverwijdering van twopi trianguleert via
`lib/neatogen/overlap.c:call_tri`. De negen id's luiden daarom `oracle-nondeterministic`
op het xdot-spoor van twopi, vijf ervan door een vastzetting (*pin*) in
`test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Nu geven 40 van 40 runs voor
elk id één uitvoer. De port tekent `i->Z` sinds #336 zoals native, en routeert `Z->I`
waar native hem recht tekent: 10, 20 of 36 tekenbewerkingsverschillen, alle op die kant.
Het injecteren van de pre-routeringsposities van native geeft 0 verschillen bij alle negen
(`attribution-twopi.json`), dus het bovenstaande mechanisme geldt nog steeds; alleen de
kant die verschilt, en de zijde die hem buigt, zijn veranderd. De vastzettingen zijn weg,
en de negen vermeldingen in `accepted-divergences-engines.json` accepteren de rijen.

**Vastzettingen.** De lijst met vastzettingen is leeg. Een vastzetting markeert een rij
waarvan de native uitvoer varieert op een manier die de drie extra trekkingen van de
doorloop vaak missen; het commentaar in het bestand zegt hoe u er een meet. Het eigen
verslag van de doorloop van zulke trekkingen wordt per native build bewaard
(`oracle-env.ts:oracleBuildSig`), omdat een meegenomen patch de variatie kan beëindigen.

<a id="a1-fdp-b143-json"></a>`graphs-b143` op fdp `json` was ook vastgezet: native gaf twee
verzamelingen posities van kantlabels. Sinds [U13](#u13) geeft het er één (40 van 40
runs), en de port is er gelijk aan.

`1855` is de radiale/ster-**spiegel**variant van hetzelfde pre-routerings-FP-mechanisme
van PRISM (geaccepteerd 2026-07-11): zijn 31 bladeren liggen exact op één cirkel, zodat de
sterlay-out spiegelsymmetrisch is en de overlapverwijdering van PRISM op een
symmetrie-instabiel evenwicht zit; een verschil van 1 ULP tussen V8 en libm in `cos`/`sin`
bij 5 bladhoeken in `setAbsolutePos` van `circleLayout` kiest het tegenovergestelde
spiegelbassin, en de hele radiale lay-out landt als de exacte x-spiegel van die van het
orakel (maximale knoopverplaatsing 6.04pt, bb behouden). Injectie-A/B bewees beide
richtingen: de exacte `circleLayout`-posities van C in de PRISM van de port voeren
reproduceert het orakel knoop voor knoop (3e-14), en alleen de 5 ULP-afwijkende
bladposities terugzetten laat de hele lay-out terugslaan naar de spiegel van de port.
Volledige RCA: `.agent-notes/twopi-radial-drift-rca.md` (beslissingsjournaal
2026-07-11).

Dezelfde ster week ook af op het `circo`-spoor (geaccepteerd 2026-10-16, 599
draw-op-verschillen, hooguit 0.71pt) tot [U13](#u13), en slaagt sindsdien: de
triangulatie hangt niet meer af van allocatieadressen. Het verslag volgt. De port volgt clangs FMA-contractie en
evaluatievolgorde in `circpos.c`, zodat 31 van de 32 posities die PRISM ingaan
bit-exact zijn. De laatste wijkt 1 ULP af, omdat V8 en Apples libm `cos`/`sin`
bij drie kindhoeken in `positionChildren` verschillend afronden. De
Delaunay-triangulatie van PRISM klapt daarna één bijna cocirculaire diagonaal op
de spiegelas om. Injectie-A/B: met de native `cos`/`sin`-waarden komt de port
overeen met het orakel. Met de waarden van V8 levert de native build in 22 van
30 runs de layout van het orakel en in de overige 8 die van de port, omdat GTS
zijn kanten op allocatieadres ordent.

**Karakterisering van de iteratieve engines: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Anders dan de enginesporen `circo`/`twopi`/`osage` hierboven, waarvoor ±0.01 geldt,
worden `neato`/`fdp`/`sfdp` vergeleken op ±0.5pt, en elk van hun afwijkende id's is
toegeschreven, zoals hieronder beschreven — `engine-walk.ts` legt voor deze drie een veld
`tolerance: 0.5` vast en `parity-report.ts` toont ze in een aparte sectie
„Iteratieve engines (karakterisering ±0.5)” van
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
uitdrukkelijk **niet** vergelijkbaar met de deterministische slagingspercentages van ±0.01
elders in dit document. Actuele aantallen ten opzichte van graphviz 16.1.3 (universum van 955 items; het slagings-% laat
invoer weg die het C-orakel niet kan renderen en invoer waarvan de native uitvoer van run tot run
verschilt, volgens [Conformiteit](./conformance.md)):

| engine | surveyed | binnen ±0.5pt | niet-conform | port-fout / timeout | orakelfout | orakel niet-deterministisch |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Geen enkele invoer is nog niet-deterministisch. De uitvoer van native varieerde van run
tot run totdat graphviz zonder GTS ging trianguleren ([U13](#u13)). `share-b51` en
`graphs-b143` op `fdp`, en `linux.x86-neatosplines_neato1` op `sfdp`, luiden nu bij elke
trekking hetzelfde en slagen. `2620` en `windows-proc3d` op `fdp` ook (40 van 40 runs,
2026-12-26), en ze wijken af door solverdrift. `1879` op `fdp` (`splines=compound`) was
een portfout totdat kantroutering die clusters vermijdt werd geport
([#354](https://github.com/knowvah/dot-engine/issues/354)); nu wijkt het alleen nog af
door solverdrift. Vier van de zes orakelfouten van `fdp` zijn de
[renderskip](#render-skip-16-1-2) op `fdp` zelf.

(Het universum kromp op 2026-12-25 van 957 naar 955: `2783` en `2784` verlieten de
doorlopen van deze engines, `circo` en `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Native fdp crashte vroeger op `2239` en, in sommige runs, op `2620`. Patch `0011`
([U8](#u8)) beëindigt beide crashes. `2239` rendert nu elke keer op dezelfde manier en
de port verschilt alleen door solverdrift; `2620` ook sinds [U13](#u13).)

(Het universum groeide van 942 naar 957 met de volledige doorlopen van 2026-12-16 tot
12-18: 15 id's kwamen in de conformant-verzameling van de `dot`-survey, waaronder `2783`
en `2784`.)

(Het universum groeide bij graphviz 16.1.3 van 933 naar 942 zonder portwijziging. 11 id's kwamen in de conformant-verzameling van de `dot`-survey: `1367` (byte-getrouwe invoer, `678646ad`), de vijf id's van #314 waarvan native de afbeeldingen nu vindt, en vijf invoeren die #298 toeliet. `2783` en `2784` verlieten die verzameling.)

(Het universum groeide bij graphviz 16.1.2 van 898 naar 933 zonder portwijziging:
53 id's die eerdere portcorrecties al conformant hadden gemaakt, kwamen in de doorlopen
toen de `dot`-survey opnieuw werd gedraaid, en de 18 id's met renderskip vielen weg.)

(Het slagingspercentage van `fdp` steeg van 77.5% omdat de eerdere vastgelegde sweep
voorafging aan de portstatus van de vorige missie.
Het slagingspercentage van `neato` steeg van 90.5% toen de samengevoegde stress-kernels
van de 16.1-disassemblage het kD-productiepad bereikten (post-16.1-vervolgwerk, deel 5,
T15): 83 id's die door solverdrift afweken, slagen nu, onder meer het eerder
geaccepteerde residu per id `2619_2`, waarvan de acceptatie is ingetrokken; bij graphviz 16.1.2 waren de twee `neato`-id's buiten ±0.5pt `2784` (A10) en `2371` (A1-drift); bij 16.1.3 is `2784` uit de doorlopen tot de volgende `dot`-survey (#358) en is `2371` de enige.)

(De eerste sweep, 2026-07-11 bij 762 items, mat 263/311/260 binnen
±0.5pt — de sprong naar de huidige percentages kwam door sindsdien doorgevoerde
correcties per id, voornamelijk de niet-geporteerde `user_pos`/`P_SET`-afhandeling van
neato, de consolidatie van de engine-initialisatie en de correctie van `setEdgeType`
als macro vs. functie.)

Anders dan bij de eerste sweep zijn de afwijkende rijen van het universum van 955 items
alle afzonderlijk toegeschreven ten opzichte van graphviz 16.1.3: het injectietestharnas
(`test/corpus/attribute-divergence.ts`) voert de pre-routerings-`ND_pos` van het native
orakel in de port in en vergelijkt opnieuw, en elk afwijkend id is `drift-exonerated`
(routering en uitvoer van de port reproduceren het orakel exact zodra de solverdrift is
weggenomen). De laatste die werden toegeschreven, waren de sfdp-nieuwkomers `2753` en
`2754` ([#257](https://github.com/knowvah/dot-engine/issues/257)) en `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)), op 2026-12-26. fdp `1436` was
een uitzondering tot [#211](https://github.com/knowvah/dot-engine/issues/211), en fdp
`2717` totdat [#303](https://github.com/knowvah/dot-engine/issues/303) de `mapc` van
16.1.2 porte (zie [16.1.2-porteringen](#pending-16-1-2-ports)): de port geeft nu de
meerderheidslay-out van native. Bij graphviz 16.1.2 varieerde de eigen uitvoer van native
voor `2717` tussen twee lay-outs (de meerderheid in 13 tot 18 van 20 trekkingen, per
formaat); 16.1.3 geeft alleen de meerderheidslay-out, en `2717` slaagt in elke doorloop.
fdp `1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` en `2769_2` waren één
deterministisch defect ([#224](https://github.com/knowvah/dot-engine/issues/224)) en
slagen in elke doorloop sinds het is verholpen: twee clusters, of een cluster en een
knoop, met één naam delen in de native `deriveGraph` een afgeleide knoop, en de port
bouwde er twee. Als een kant het eerste van twee zusterclusters met één naam verlaat,
krijgt native een segfault (`agedge` op een knoop van een andere graaf); de port tekent de
graaf en negeert die kant terwijl hij de knopen van het cluster plaatst. Eén was een
afzonderlijk geaccepteerd restgeval per id: de host-libm-`pow`-drift van sfdp `241_0`
(opnieuw gediagnosticeerd door T28; de injectierij luidt sinds `12dddc48`
`drift-exonerated`). Ze ligt sinds [#450](https://github.com/knowvah/dot-engine/issues/450)
onder 0,01 pt en de acceptatie ervan is ingetrokken. De NaN-lay-out van sfdp `2556` was
een tweede; die komt sinds [#208](https://github.com/knowvah/dot-engine/issues/208)
overeen met native en de acceptatie ervan is ingetrokken
([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` slaagt sinds
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (zie de fdp-alinea
onder A9). fdp `2471` en sfdp `2371` hielden na injectie eerder
afwijkende posities van kantlabels (`lp`), dat wil zeggen dat de xlabel-plaatser een
andere kandidaat koos. `2471` is opgelost sinds de `dotneato_closest` van de port
afrondt zoals de gefuseerde de Casteljau-evaluatie en DIST2 van clang: de ankers van
kantlabels verschilden 1–2 ULP, wat de strikte omsluitingstest van de plaatser deed
omslaan. `2371` is opgelost sinds de R-tree van de port rechthoeken als waarde kopieert,
zoals C doet. De native fdp-lay-out van `2471` varieert van run tot run, dus zijn rij
legt één run vast.
(sfdp `42` is A1-drift, zie [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)

**Waar de solverdrift van sfdp begint (deel 10, T2).** Een geïnstrumenteerde native sfdp, op kleine ids naast de port getraceerd, wijkt voor het eerst af in het laatste bit van `pow(dist, 1-p)` in de afstotingskracht (`lib/sfdpgen/spring_electrical.c:625,617`; port `spring-electrical.ts:260`). Bij `flatedge` geeft `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` native `...8811p+2` en in de port `...8812p+2`; `graphs-p` en `1767` beginnen op dezelfde manier. Adaptieve afkoeling versterkt het bit: het bereikt `x[0]` in iteratie 5, `max|dx|` is 2.4e-9 in iteratie 100 en 3.9e-5 in 200, en de stap kantelt in iteratie 244. Twee gecontroleerde runs bevestigen het. Met de bits van native bij precies die 8 aanroepen is de trace van 62090 regels van `flatedge` identiek, en met de echte `pow` van macOS achter een Node-API-addon hebben 288 van de 292 ids die niet slaagden bitidentieke traces (de andere 4, alle `overlap=false`, verschillen alleen bij `xfinal`). Volgorde van bewerkingen en fusie in de solver, multilevel, quadtree en sparse code zijn uitgesloten. Dit is de libm van de host, geaccepteerd onder A1 (zie het `pow`-punt in de lijst met bekende hiaten hieronder); `src/` is niet gewijzigd, dus de aantallen blijven 632 van 929. Het experiment dat alleen op macOS draaide, haalde ongeveer 923 van 929; dat meet de `pow` van het orakel en is niet iets wat de bibliotheek op elke host kan. `Math.pow` in de afstotingskracht slaagt voor 153 van de 292 maar laat 6 ids die nu slagen terugvallen, en is daarom niet toegepast. De sfdp-rij van de tabel is gelijk aan die van [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 3 afwijkend plus 291 geaccepteerd geeft de 294 bij graphviz 16.1.3, en één id (`linux.x86-neatosplines_neato1`) staat daar als niet-deterministisch bij het orakel.

De klasse-acceptatie hieronder formaliseert de vrijgesproken verzameling; actuele aantallen
in de dashboards per engine
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**A1-drift-klasse-acceptatie (iteratieve engines, berekend lidmaatschap).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
bevat per iteratieve engine (`neato`,
`fdp`, `sfdp`) één `"A1-drift"`-**klasse**-vermelding — `{ class: true, attributionFile, ref }` — anders dan de
vermeldingen per id die de sporen `circo`/`twopi`/`osage` hierboven gebruiken (D2,
`plans/iterative-parity-campaign/decisions.md`). Anders dan bij een vermelding per id wordt
klasselidmaatschap nooit met de hand in het register opgesomd: `parity-report.ts`
berekent het bij het genereren van het rapport uit het bijbehorende `attribution-<engine>.json`
(de injectie-attributietestharnas van T1, `test/corpus/attribute-divergence.ts`)
— elk afwijkend id waarvan de native pre-routerings-`ND_pos` in de
port is geïnjecteerd en bij hernieuwde vergelijking op ±0.5 conform blijkt, krijgt `verdict: 'drift-exonerated'` in
dat bestand, wat betekent dat de iteratieve solvers van de twee engines
convergeerden naar numeriek verschillende maar elk intern consistente lay-outs (een
verschil in drijvendekomma-accumulatie volgens de A1-karakterisering hierboven, geen
routerings- of uitvoerbug in de port). Het bewijs per id — vorm van de bucket, aantal verschillen basis vs. geïnjecteerd,
detectie van uniforme translatie/spiegeling — staat in het attributieartefact
zelf, niet gedupliceerd in dit document of het register (D2). Een id
dat later zonder meer gaat slagen, of waarvan de heratribuering van oordeel verandert,
valt bij de volgende regeneratie van het rapport automatisch uit de klasse — geen verouderde
acceptatie om aan te passen en geen falende bewakingstest. Engines waarvan
`attribution-<engine>.json` nog niet is gegenereerd, tonen de klasse als
„attribution pending” met nul leden, identiek aan helemaal geen acceptatie
— de klassevermelding mag aan haar gegevens voorafgaan (zie
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Tekstmeting (lettertypemetriek) → door labels bepaalde lay-out — GESLOTEN <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Status (2026-07-01): gesloten.** Onder deze klasse wordt geen corpus-id meer
geaccepteerd; de sectie blijft behouden als historische documentatie van het mechanisme
en van het injecteerbare koppelpunt `TextMeasurer` dat het heeft geneutraliseerd.
Opeenvolgende correcties in de tekstmeting (de omschakeling naar `EstimateTextMeasurer`,
lettertypebewuste verticale metriek, de correctie voor niet-ASCII-UTF-8-bytes) losten
vrijwel elke door labels bepaalde lay-outafwijking op die hier vroeger stond. **`proc3d`** —
het voormalige canonieke A2-voorbeeld — is volledig **`conformant`** in alle drie de
corpusmappen (`graphs-`/`share-`/`windows-proc3d`): overeenkomende bbox, nul
verschillen in padgegevens, nul verschillen in labelankers.

**De laatste leden zijn afgevoerd (2026-07-01).** De **`NaN`-familie**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) werd hier nog lang meegedragen terwijl haar
knoopgeometrie al exact met C overeenkwam (76/76 referentiepunten). Haar werkelijke
restverschil — 8 eindpunten van rechte kanten bij vier tegengestelde 2-cyclusparen
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) die 6–14 pt verschoven waren — werd opnieuw gediagnosticeerd en bleek
**helemaal geen lettertypemetriekeffect**, maar twee portdefecten in de
multi-kantroutering van dot (missie `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Rijvolgorde bij tegengestelde paren.** De port sorteerde elke groep parallelle kanten
   opnieuw op oorspronkelijke aanmaakvolgorde (seq) voordat de Multisep-baanoffsets werden toegekend; C
   kent banen toe in de door edgecmp verzamelde volgorde (voorwaartse MAINGRAPH-rep
   eerst, omgekeerd AUXGRAPH-lid als tweede — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). Bij een 2-cyclus waarvan het omgekeerde lid eerst was
   gedeclareerd, werd elke kant op de 18 pt-corridor van de ander getekend.
2. **Valse platte aangrenzendheid bij samengevoegde kanten tussen rangen.** `markAdjacent`
   markeerde `ND_other`-vermeldingen zonder de same-rank-bewaking van C
   (`flat.c:272-276`), waardoor de kortsluiting voor plat-aangrenzend in `groupSize`
   de groepsgrenzen van portcmp opslokte.

Met beide getrouw gecorrigeerd is de familie **`conformant`** in alle drie de
mappen (per element: knopen 0, kanten 0 afwijkend), en hetzelfde mechanisme
sloot `42`, `clust2`, `ngk10_4` (structural-match → conformant) en verplaatste
`b124` van diverged naar structural-match — allemaal bij 2-cyclus-/parallelle paren.

**Beide survey-kanten gebruiken dezelfde schatter — de meting is geneutraliseerd.**
Het native `dot`-orakel draait onder een headless `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) dat alleen de plug-ins
`core` en `dot_layout` symlinkt — geen tekstlay-outplug-in `gd`/`pango`/`quartz`.
Met die lege plek valt graphviz terug op zijn ingebouwde
`estimate_textspan_size`. De `EstimateTextMeasurer` van de TypeScript-port
(`src/common/textmeasure.ts`) is een getrouwe port van dezelfde routine en is
de Node-standaard, opgelost door `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Beide kanten van elke pariteitsvergelijking
meten tekst dus met exact dezelfde schatter** — echte FreeType-/pango-glyphbreedtes
komen nooit in de vergelijking voor. Daarom wijst een oordeelsregressie hier naar
lay-outcode en niet naar een lettertype, en daarom loste het repareren van de eigen bugs
van de schatter (UTF-8-bytetelling, lettertypebewustheid van de verticale metriek) het grootste deel van deze klasse
volledig op in plaats van alleen een lettertypemetriekkloof te verkleinen.

**Het injecteerbare koppelpunt `TextMeasurer`.** Deze neutralisatie is alleen mogelijk
omdat tekstmeting een bewust koppelpunt is en niet vast in een van beide
engines is verweven. `TextMeasurer` is een interface met één methode (`measure(text, font, size,
flags) → {w, h, …}`) die via dependency injection aan elke plek wordt doorgegeven die labels afmeet —
`polyInit`, `recordInit`, `initEdgeLabels` en `makeNodeLabel` krijgen elk de
meter als parameter; niets meet tekst via een globale. Voor tests/CI wordt hij
vastgepind met `setTextMeasurer(...)` of `GV_TEXT_MEASURER=estimate`.
Het koppelpunt maakt het ook mogelijk een restverschil als louter meetgerelateerd te *bewijzen*: geef de port de
exacte breedtes die C heeft gemeten (vastgelegd uit het orakel) en controleer of de lay-out
dan C exact reproduceert. Dat experiment gaf oorspronkelijk de grondslag voor het
A2-oordeel over `proc3d` (zie de historische bijlage hieronder) — de techniek
blijft geldig. Haar omgekeerde sloot de klasse: omdat de meting aantoonbaar aan beide
survey-kanten was geneutraliseerd, kon het `NaN`-kantrestverschil geen
lettertypemetriekeffect zijn, wat de herdiagnose afdwong die de twee
routeringsdefecten hierboven vond.

::: details Historische analyse (achterhaald sinds 2026-06-30) — bewaard voor het archief
Het onderstaande materiaal beschrijft een eerdere toestand van deze klasse, voordat de
omschakeling naar `EstimateTextMeasurer`, de lettertypebewuste verticale metriek en de
correctie voor niet-ASCII-UTF-8-bytes het grootste deel ervan sloten. Het beschrijft niet langer het huidige
gedrag — het wordt alleen bewaard zodat de redenering die hier toe leidde niet verloren gaat. In het
bijzonder: (1) de „native C”-breedtegetallen in de onderstaande meettabel
zijn **FreeType**-waarden uit een echt-lettertype-renderpad; de pariteitssurvey
gebruikt dat pad nooit — beide kanten draaien `estimate_textspan_size` (zie
hierboven) — dus de tabel weerspiegelt niet hoe pariteit nu wordt gemeten; (2)
de overlay-figuren en golden-/ours-renders hieronder tonen een **niet-corpus**-`proc3d`
(`graphs/directed/proc3d.gv`, ~2620 pt) die geen deel uitmaakt van de
pariteitssurvey; de corpus-varianten van `proc3d` zijn nu conform met nul
verschillen, dus er is voor hen geen overlay om te tonen; (3) het
`NaN`/`ratio=compress`-knoop-x-verhaal hieronder is achterhaald — de huidige meting toont dat alle 76 knoop-
punten exact overeenkomen, dus de keten van breedtefout → knoopverschuiving die het beschrijft
geldt niet meer voor `NaN`.

**`NaN` onder `ratio=compress` (historisch).** De
`NaN.gv`-familie (`orientation=landscape; ratio=compress; size="16,10"`) was een
A2-geval waarvan het oordeel destijds op *diverged* uitkwam in plaats van op
*structural-match*. Het compress-x-netwerksimplexpad was getrouw — elke
beperkingsinvoer kwam overeen met C (breedtebeperkingswaarde, `containNodes`-minlens,
aantallen hulpkanten 471/wt 1612, `lrBalance` en rangvolgordes allemaal identiek)
*behalve* de halve breedtes van 9 knopen, die de meter 0.5–1.03 pt
breder rapporteerde dan C. Het packen met gewicht 1000 van `ratio=compress` maakte de normaal ruime
links-naar-rechts-scheidingsbeperkingen **bindend**, zodat die subpixel-breedtefout
— zonder compress onzichtbaar — naar boven kwam als een inwendige x-verschuiving van −3..−5 pt. Die verschuiving bracht de rechte spline
`Target<->TThread` 0.55 pt voorbij een knoopboxwand, zodat de router hem in een extra bezierstuk boog (7
punten tegenover de 4 van C) — een *structureel* verschil, dus *diverged*. De 9 breedtes forceren
naar de waarden van C reproduceerde C exact (knoop-x 53/76→0/76 afwijkend; spline 7→4 punten),
wat bevestigde dat het restverschil voor 100% uit lettertypemetriek stroomopwaarts kwam, niet uit de compress- of
splinecode, **voor die voormalige afwijking**. Volledig bewijs (met een visuele
golden-vs-ours-vergelijking naast elkaar + de overlay van het 4-vs-7-punten-splineverschil):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (proza-
verslag: `…/nan-compress-xcoord.md`).

**Voorbeeld van lettertypemetriekmeting (historisch — FreeType vs. schatting).**
Native Graphviz meet, wanneer het met een echte tekstlay-outplug-in draait (niet het headless
orakel dat de pariteitssurvey gebruikt), tekst met FreeType-/libgd-glyphbreedtes.
De `EstimateTextMeasurer` van de port repliceert geen glyph-rasterizer. Voor de meeste strings komen de twee exact overeen; voor sommige verschillen ze
een fractie van een punt. Gemeten voorbeeld — Times-Roman 14 pt, de string
`"/home/ek/work/src/lefty/lefty.c"` (31 tekens):

| | breedte |
|---|---|
| native C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (schatting) | 176.75 pt |
| verschil | **+0.75 pt (+0.43%)** |

De andere labelregel van dezelfde knoop, `"93736-32246"`, mat **identiek**
(beide 96.00 pt) — de fout is afhankelijk van de string en stapelt zich per glyph op,
het is geen uniforme schaalfactor. Deze FreeType-vs-schatting-kloof is echt maar is
**niet** wat de pariteitssurvey meet (beide kanten draaien `estimate`); ze zou
alleen van belang zijn als de uitvoer van @knowvah/dot-engine zou worden vergeleken met een C-rendering met een echt lettertype
buiten deze survey.

**Doorwerking op de voormalige `proc3d`-afwijking (historisch).** Labelbreedte
bepaalt de knoopgrootte, die de lay-out bepaalt:

1. Een breder label → een iets bredere knoopbox (bij een *ellips*-knoop wordt de breedte
   verder met √2 geschaald, dus +0.75 pt tekst → +0.53 pt halve breedte).
2. Halve knoopbreedtes bepalen de links-naar-rechts-scheidingsbeperkingen van het
   netwerksimplex voor x-coördinaten; die beperkingen worden met `ROUND()` op
   gehele getallen afgerond, zodat een subpixel-breedteverandering een beperking van *N* naar
   *N+1* kan doen omslaan.
3. Het netwerksimplex kiest dan een andere — maar even optimale —
   gehele x-toewijzing, waardoor sommige knoop-x-posities 1–2 eenheden verschuiven.

Voor de niet-corpus-`proc3d.gv` (`graphs/directed/proc3d.gv`, ~2620 pt, geen
lid van de pariteitssurvey) gaf dat een verschil van **≤ 3.55 pt** in x-uitgestrektheid
(**0.13%**), hieronder over elkaar gelegd — **groen = native C-`dot` (golden), rood =
@knowvah/dot-engine (ours)**:

![Overlay proc3d golden vs. ours: groen = C, rood = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Ingezoomd zat de rand vrijwel volledig op de lange ovale labels met bestandspaden:

![Overlay proc3d, ingezoomd op de brede ovalen met padlabels: groen = C, rood = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — native `dot` | Ours — @knowvah/dot-engine |
|---|---|
| ![proc3d gerenderd door C Graphviz](/img/proc3d-golden.svg) | ![proc3d gerenderd door @knowvah/dot-engine](/img/proc3d-ours.svg) |

Het zelfstandige verslag (grondoorzaak, cijfers per metriek, reproductieopdracht)
staat op een eigen pagina:
[**proc3d — de canonieke A2-lettertypemetriekafwijking (historisch)**](/nl/divergences-proc3d-a2).
Die pagina beschrijft een opgeloste afwijking op een niet-corpusinvoer; de huidige
corpus-varianten van `proc3d` zijn conform.

**Waarom dit destijds werd geaccepteerd.** Het byte-voor-byte evenaren van de per-glyph-
breedtes van FreeType voor elk lettertype en elke string had vereist dat de metriektabellen,
hinting en afronding werden gerepliceerd — groot, kwetsbaar en nog steeds niet
gegarandeerd exact. De tekstmeter is een gedeeld primitief: elk label in
het corpus loopt erdoorheen, dus een correctie gericht op één string riskeerde
andere te laten regresseren voor een niet-waarneembare opbrengst.

:::

### A3. `hypot`-gelijkstandsbeslissing in de spline-routering (`dot`) — GESLOTEN {#a3-hypot-tie-break-in-spline-routing-dot}

**Status (2026-10-12): gesloten.** Onder deze klasse wordt geen corpus-id meer
geaccepteerd; de sectie blijft bewaard als historische documentatie van het
mechanisme. De voormalige leden (`2368`, `graphs-b100`, `graphs-b104`, `241_1`,
`2413_1`, `2413_2`, `graphs-decorate`, `2371`) zijn in de verse sweep allemaal
**`conformant`** (`test/corpus/parity-probe.json`).

**Mechanisme, en wat het sloot.** De splinefitter (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) splitst een gefitte bezier op het inwendige
routepunt met maximale afwijking. Bij een geometrisch symmetrisch kanaal verschillen
de kandidaat-afwijkingen ~1 ULP, dus de winnaar wordt bepaald door rekenkunde op de laatste bit.
De port had een onherleidbaar gat toegeschreven gekregen („Apple-`hypot`
komt met geen enkele draagbare `hypot` overeen”) en compenseerde dat met een tolerante,
translatie-equivariante gelijkstandsbeslissing. Die toeschrijving werd weerlegd: de gelijkstand wordt
bepaald door de *exacte* rekenkunde van C, en die is reproduceerbaar. Commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) heeft
die geport: libm-`hypot` voor de afstand (`route.c:448`), de strikte `>`-vergelijking van C
(`route.c:139`) en de `fp-contract`-samenvoeging van clang bij de bezier-evaluatie
(`route.c:137-138`), de `mkspline`-determinanten (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) en `B23` (494). De tolerante gelijkstandsbeslissing is
verdwenen; de knoop van `241_0` is vastgepind in het routeringsframe van C, omdat C op
zulke gelijkstanden niet translatie-equivariant is. Dit sloot `2368`, `2371`, `2413_1`,
`2413_2`, `graphs-b100`, `graphs-b104` en `graphs-decorate`. Bij graphviz 16.1.1 week `2368` opnieuw af, om een niet-gerelateerde reden, de `flat_reorder`-wijziging van native ([#158](#pending-16-1-1-ports)); het is weer conformant nu de wijziging is geport.

`241_1` was geen `hypot`-gelijkstand: het werd gesloten door `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
groepeert elke aangrenzende platte kant die een hoofdkant deelt in één
`make_flat_adj_edges`-aanroep en test op ports over de hele groep, dus een
port-loze zus van een kant met port wordt via de aux-graaf gerouteerd. De port
splitste de groep op port-aanwezigheid en routeerde de zus via
`makeSimpleFlat`, waarvan de clip op een ander `bezier_clip`-punt landt
(54.28 vs native 54.46).

Beide correcties zijn geverifieerd met verse corpus-sweeps zonder regressies
(journaalrijen „T5 land” en „T6 land”,
`plans/plantuml-tracker-2/decision-journal.md`).

**Bewijs vóór de correctie (historisch).** `2368` was het referentielid.
Zijn boog `376->76` splitste naar de tegenovergestelde hoek ten opzichte van C; de graaf en de
paden van C en de port voor de correctie van die boog worden voor het archief bewaard.

::: details Graafdefinitie (`2368.dot`)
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


### A4. Orakel in een erkend defecte toestand (de familie init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Sinds graphviz 16.1.2 schrijft het orakel niets voor deze familie.** `dot` slaat het
> renderen nu over wanneer de lay-out een fout meldt, dus `1939`, `2470`, `2471` en
> `2796` zijn orakelfouten in de survey, geen rijen met
> conformant of diverged; `1435` blijft ongemoeid. De port rendert ze nog steeds zoals
> hieronder beschreven. Zie [16.1.2-renderskip](#render-skip-16-1-2). De tekst hieronder
> beschrijft de toestand tot en met graphviz 16.1.1.
>
> **`graphs-structs` is geen lid meer.** Een afrondingsfout zette het eindpunt van zijn
> record-port-kant buiten de routeringsveelhoek. Het gepatchte orakel neemt dat punt
> sinds graphviz!5265 ([U12](#u12)): het routeert de kant, en de port is er sinds
> [#450](https://github.com/knowvah/dot-engine/issues/450) gelijk aan.
>
> **`1581` en `2825` zijn geen leden meer.** Elk heeft een knoop in een cluster en in een
> rankset die erna is gedeclareerd, wat de rangen van het cluster brak.
> graphviz!5195 heeft die oorzaak verholpen ([U2](#u2)). Het gepatchte orakel heeft de fix
> en de port volgt die sinds [#376](https://github.com/knowvah/dot-engine/issues/376):
> beide grafen krijgen zonder fout een lay-out, en de port is gelijk aan native. Wat hieronder
> over ze wordt gezegd, is de toestand van vóór die fix.

**Getroffen (graphviz 16.1-sweep):** `1435` (structural-match, maxΔ 0.39 op
één spline-controlepunt; was 503 ten opzichte van het 15.x-orakel — de daling is niet
gebisecteerd) en `1581` (diverged: aantal kinderen op topniveau 39 vs 22, maxΔ 0).
De familieleden `1939` en `2825` zijn **conformant** en hebben geen vermelding, en
`2470` en `graphs-structs` voegden zich daar op 2026-07-11 bij (beide werden conformant
nadat de correcties voor ortho-aangrenzendheidsoverloop/chancmpid, fmadd-
`polylineMidpoint` en half-even-gelijkstandsafronding waren doorgevoerd — de port reproduceert nu de herstel-uitvoer van het orakel
exact, inclusief de identieke verloren kanten); hun
acceptatievermeldingen zijn ingetrokken. **`2796` en `2471` voegden zich daar
bij graphviz 16.1 bij** (beide `conformant` in de verse sweep, acceptatievermeldingen
ingetrokken): de port en het 16.1-orakel komen nu overeen over de herstel-uitvoer van `init_rank`
inclusief de verloren kanten. De oorzaak is niet met een bisect geïsoleerd (de
16.1-dotgen-port `3cfbf55c` en de correctie voor het verbruik van verloren kanten `5b6b9bfc` zijn
de kandidaten); de beschrijving van `init_rank` hieronder blijft bewaard als het mechanisme van
de klasse, en de twee id's zijn door de pariteitssweep als conformant vastgepind.

`1581` en `2825` waren crashherstelgevallen (missie fix-element-count-bucket):
fuzzer-/gedegenereerde invoer waarbij de upstream-tests **alleen** controleren
dat dot niet crasht (`test_1581`: geen ASan-overtreding; `test_2825`: geen
crash wanneer `rebuild_vlists` -1 teruggeeft). C loopt tegen een interne `Error:` aan
(`install_in_rank` / `rebuild_vlists: lead is null`) en zijn herstel
gooit lay-outinhoud weg; de port komt tot **identieke beslissingen om ranksets te verwijderen**
(waarschuwingspariteit geverifieerd: dezelfde knoop-/graafnamen in de
„already in a rankset”-waarschuwingen van `mark_clusters`, cluster.c:317-320).

`2825` is nu volledig gesloten. De missie fix-2825-rebuild-vlists (na 1581)
sloot eerst de kloof één laag: de port bereikt de *exacte* interne-fouttoestand van C
— byte-identieke stderr inclusief berichtvolgorde
(`Error: rebuild_vlists: lead is null for rank 1` en daarna de niet-geprefixte
`agerr(AGPREV, ...)`-voortzetting `concentrate=true may not work
correctly.`) — waarbij `dotLayoutPipeline` het falen van
`dot_position` correct doorgeeft om `dot_splines`/`dotneato_postprocess` over te slaan,
overeenkomstig de `dotLayout` van C (`if (r != 0) return r;` na `dot_position`,
dotinit.c:322-325). Een vervolg (deel 2) sloot daarna de resterende
kloof in de renderlaag: de `emit_node` van C bewaakt elke knoop met `node_in_box(n,
job->clip)` (emit.c:1806-1809), en op dit afbreekpad is `job->clip`
gedegenereerd omdat `GD_bb` nooit door `set_aspect` is gezet (binnen de
overgeslagen staart van `dot_position`) — dus C geeft *nul* knopen uit, alleen de (eveneens
gedegenereerde) clusterkaders. De port heeft dezelfde `node_in_box`-bewaking geport
(`src/gvc/device.ts:renderNode`, met `job.bb`/`job.pad` als het
eenpagina-equivalent van `job->clip`) en is gestopt met het herberekenen van een
aannemelijke bbox uit levende knoopposities wanneer `g.info.bb` niet is gezet
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` letterlijk, overeenkomstig
`gvc->bb = GD_bb(g)` van `init_gvc`, emit.c:3272) — elke lay-outengine
zet `g.info.bb` zelf al voordat `render()` draait op elk niet-afbreekpad, dus dit is byte-identiek
op gezonde grafen en verandert alleen de uitvoer
op dit afbreekpad. `2825` is nu `conformant` (uitvoer van 4 elementen,
byte-identiek aan het orakel). Zie
`.agent-notes/2825-rebuild-vlists-abort.md` voor de volledige mechanismetrace
van beide delen. `1581` bereikt de inconsistente toestand helemaal niet (een
*andere* upstream-clustervensterbug, niet `rebuild_vlists`), dus hij legt
zijn overlevende graaf volledig uit; die kloof is gedicht met
[#376](https://github.com/knowvah/dot-engine/issues/376). De orakel-uitvoer
op `1581` was herstelpuin zonder upstream-gedefinieerde semantiek. Bewijs:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). Bij
elk van deze invoeren is het volgens graphviz zelf het **C-orakel** dat defect is: `2471`, `1939` en `1435` zijn
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
upstream (issues
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), vgl.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); de enige
oplossingspoging, [concept-MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
blijft een ongemergd concept (laatst bewerkt 2026-03-20). `graphs-structs` was de
oeroude klasse van record-routeringsverlies (#102/#242/#274/#1323) die stabiele
graphviz 15.0.0 correct rendert — een regressie van het dev-build-orakel, verholpen door
graphviz!5265 ([U12](#u12)).

**Wat C doet.** Bij de `init_rank`-leden (`2796`, `2471`, `1939`) sluit
de hulpgraaf voor x-coördinaten van native dot een gerichte cyclus via
clusterwandbeperkingskanten; zijn
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
kan niet elke knoop doorlopen, drukt `Error: trouble in init_rank` af, en de
lay-out gaat verder vanuit die herstelstoestand — bij `2471`/`2796` eindigend in
`Pshortestpath`-triangulatiepuin en verloren kanten. Bij `1435` en
`graphs-structs` is de defecte fase pathplan zelf (doodlopende wegen in de ear-clip-
triangulatie; een verloren record-portkant).

**Invoer geverifieerd en daarna getrouw gemaakt (dit is het dragende deel).**
De missie `verify-oracle-bug-family`
([brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
dumpte regel voor regel de beperkingsgraaf die beide kanten aan het netwerksimplex voeren,
voor elk familielid — en ontdekte dat het eerdere „schone” gedrag van de port bij
deze familie voortkwam uit **vier echte portdefecten**, alle gecorrigeerd:

1. `flatEdges` sloeg de aanroep van
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   van C over, waardoor de rangvensters van clusters verouderd bleven na het invoegen van vnodes voor platte labels
   (alleen dit liet de port **9** kanten verliezen op `2471` waar C er 6
   verliest).
2. De kantstraf voor dezelfde `group` werd op self-loops toegepast in plaats van op
   eindpunten met dezelfde niet-lege groep
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` gebruikte de `_WIN32`-waarde 100 van C; het orakelplatform gebruikt 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Een doodlopende weg in de triangulatie brak `Pshortestpath` af in plaats van de
   waarschuw-en-ga-door + rechte-lijn-terugval van C
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Na de correctie zijn de NS-beperkingsdumps van de familie **regel voor regel identiek** aan C
(253 rank2-aanroepen bij `2471`; alle aanroepen bij `1939`/`1435`/`graphs-structs`),
en de port volgt C door het erkend defecte herstel: dezelfde
verloren kanten (`3->16` bij 2796; dezelfde 6 bij 2471), dezelfde elementenbomen.
`1939` werd volledig conformant. De resterende numerieke verschillen (en het
afwijkende pathplan-puin van 1435) zijn gedrag *binnen* de herstelstoestand, dat
het projectbeleid bewust niet najaagt.

**`2723` (segfault; vastgepind, niet nagejaagd).** Native `dot` segfault (exit 139)
op `tests/2723.dot` (ongericht, `rank=same`-groepen, gelabelde kanten), dus C heeft
geen uitvoer om mee te vergelijken. Upstream-
[issue #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) staat open en
`tests/test_regression.py:test_2723` is `xfail`. De port gooit
`InternalError` (`INTERNAL_ERROR`, met een `TypeError`-oorzaak uit
`src/layout/dot/flat.ts:flatLabelYpos`, waar `rank[r-1]` undefined is). Zonder
correct orakel blijft het eerlijke falen staan en wordt de port niet gewijzigd;
`src/layout/dot/flat-2723.test.ts` pint het vast. Werk die test bij als upstream
het issue verhelpt.

**Beleidsnotitie.** Het eerdere A4-standpunt („de port voldoet aan de verwachtingen van het issue; niet repliceren”)
was gebaseerd op de overtuiging dat de acyclische hulpgraaf van de port uit een goedaardige
lokale variant kwam. Dat was niet zo — hij kwam
uit defect (1), dat `2471` aantoonbaar verkeerd heeft geplaatst. Getrouwheid aan de C-
broncode won: de port reproduceert nu de erkend defecte uitkomsten van C uit
geverifieerd identieke invoer, en elke vermelding hier moet **opnieuw worden gemeten
wanneer upstream het bijbehorende issue verhelpt** (de orakel-uitvoer zal
veranderen; verwacht dat deze id's bij die upgrade als regressies oplichten — dat
is bedoeld, geen verval).

**Bewijs.** Vergelijkingspagina's per id (renders naast elkaar + bewijs-
records):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(basislijn van vóór de correctie bewaard in
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnose-artefacten: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Ongeldige invoerbytes (representatie van codering) {#a5-invalid-input-bytes-encoding-representation}

**Getroffen:** geen in de survey sinds #207. `1367` was de enige vermelding (diverged,
maxΔ 0, één structureel verschil); het is nu **conformant** en de acceptatie ervan is
ingetrokken. Wat onder A5 blijft, is de eigen beperking van de string-API en de twee
alinea's daaronder.

**Wat verschilde.** `1367` bevat een kale UTF-8-vervolgbyte (`0x80`) in een knoopnaam. C
behandelt kale vervolgbytes 0x80–0xBF als „geldige tekens die zichzelf vertegenwoordigen”
(`lib/common/utils.c:htmlEntityUTF8`, geen waarschuwing), en de `<title>`-tekst van
knoopnamen omzeilt tekenset-conversie volledig (`agnameof`-bytes stromen rechtstreeks naar
`gvputs_xml`). De orakel-SVG bevat dus de ruwe byte en is **geen geldige UTF-8** ondanks de
gedeclareerde codering. Het corpus-testharnas decodeerde zo’n bestand vroeger als Latin-1
(`0x80 → U+0080`), dus de port gaf welgevormde UTF-8 uit (`\xc2\x80`).

**Hoe het is gesloten.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
geeft de port het bytemodel van C. `parse` neemt de bytes van het bestand als `Uint8Array`;
een byte die niet tot een welgevormde UTF-8-reeks behoort, wordt meegedragen als één
ongepaarde lage surrogaat (U+DC00 + byte), gemeten als één byte en door `encodeBytes` weer
als die byte geschreven. De corpus-workers lezen en schrijven nu bytes, dus dezelfde
wijziging sloot de rest van de familie: `1472` (labelbreedtes, het aantal bytes van xdot
`T`, beide waarschuwingen over de Latin-1-terugval; byte-gelijk aan native op `-Tdot` en
`-Txdot`), de `plain`-rijen van `graphs-b56` op zeven engines, en de `json`-rijen van
`share-Latin1` en `windows-Latin1`.

**Wat een string nog steeds niet kan.** `renderSvg`, `tryRenderSvg` en `renderSvgAsync`
nemen een string aan, en `parse(string)` ook. Een string kan niet zeggen „de byte `0x80`”:
U+0080 is de geldige reeks van twee bytes `C2 80`, en dat is wat de port ervoor meet en
schrijft. Een aanroeper die het resultaat van native nodig heeft voor een bestand dat geen
geldige UTF-8 is, geeft `parse` de bytes. Dit is het contract van de API, geen afwijking op
enige corpusrij. De andere restgevallen staan in ADR-0005: een welgevormde reeks van
meerdere bytes in byte-invoer met `charset=latin1` (C zet die byte voor byte om, de port
behoudt het teken), en HTML-achtige labels die ongeldige bytes bevatten.

**HTML-`SIDES`-waarschuwingen tonen een byte als een teken.** `sidesfn`
(`lib/common/htmllex.c`) waarschuwt eenmaal voor elke byte van de waarde die niet `l`, `t`,
`r` of `b` is. Het drukt de byte af met `%c` en de ondertekende `char`-waarde ervan met
`%d`. Bij een niet-ASCII-letter (`é` is `0xC3 0xA9`) schrijft native twee losse bytes, dus
ook de stderr daarvan is geen geldige UTF-8. De port drukt dezelfde twee waarschuwingen af
met dezelfde getallen (`-61`, `-87`). Omdat de waarschuwingen JS-strings zijn, toont hij
elke byte als het teken met dat Latin-1-codepoint (`Ã`, `©`). #207 heeft dit zo gelaten
(buiten de scope ervan).

**Sommige numerieke tekenverwijzingen in labels behouden hun teken.** `htmlEntityUTF8`
(`lib/common/utils.c`) schrijft de waarde van een verwijzing zelf als één tot drie bytes.
Voor `&#127;`, `&#2047;`, een surrogaat (`&#55296;` tot `&#57343;`) en elke waarde boven
`0xFFFF` (`&#128512;` geeft `FF 98 80`) zijn die bytes geen geldige UTF-8, en native
schrijft ze ongewijzigd. De port schrijft het teken dat de verwijzing aanduidt (U+FFFD voor
een surrogaat). De tekstbreedte wordt per byte geschat, dus ook de breedte van het label
kan afwijken. HTML-labels worden niet geraakt: expat decodeert hun verwijzingen naar
geldige UTF-8. Het bytemodel zou de bytes van native nu kunnen bevatten, maar die
schrijven zou de uitvoer van string-invoer veranderen, wat de uitspraak over #207
uitsloot; de vraag is [#339](https://github.com/knowvah/dot-engine/issues/339).

**Een ruwe DEL onder `charset=latin1` behoudt zijn ene byte.** `latin1ToUTF8`
(`lib/common/utils.c`) schrijft een waarde alleen als één byte wanneer die onder `0x7F`
ligt, dus in een graaf met `charset=latin1` schrijft native de byte `7F` als `C1 BF`, wat
geen geldige UTF-8 is. De port behoudt U+007F, zoals bij `&#127;`, bij string- en
byte-invoer; het is dezelfde vraag, #339.

**Bewijs.** Voor `1367`, de toestand vóór #207:
[vergelijkingspagina](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(render naast elkaar + bewijsrecord). Voor de sluiting: de tabel met reach-rijen in
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
en de 45 orakelprobes die `src/common/html-entities.bytes.test.ts` opnieuw afspeelt.

---

### A6. Overloop van het canvas bij `unsigned int` bij gedegenereerde invoer {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Getroffen:** geen. sfdp `2556` (een NaN-lay-out) komt sinds [#208](https://github.com/knowvah/dot-engine/issues/208) overeen met native; zie [A6b](#a6b-degenerate-nan-layout). `1314`
— een van een fuzzer afgeleide invoer (`fontsize="991836031967s8"`) waarvan de absurde
lettergrootte de tekening opblaast tot ~2.75e11 pt — is bij graphviz 16.1 **conformant** en
de acceptatie ervan is ingetrokken: de port vernauwt de paginagrootte nu zoals de
native `ROUND`-conversie dat doet (`47f3165d`) en bouwt de paginaclip in de
volgorde van `setup_page` (`da6c4a53`). De mechanismealinea's hieronder
beschrijven het oorspronkelijke verschil.

**Wat er gebeurt.** C slaat `job->width` / `job->height` op als **`unsigned int`**
(`gvcjob.h:327-328`). De `ROUND(...)` van de enorme puntgrootte (`emit.c:1249-1250`)
loopt over 32 bits over en wikkelt modulo 2³², en de SVG-backend voert die uit via een
**getekende** `%d` (`gvrender_core_svg.c:258-259`) — dus C drukt
`height="-425618343"` af. De port behoudt de wiskundig consistente (niet-gewikkelde)
waarde. Elke andere waarde — de ellips `cx/cy/rx/ry` van de knoop, de root-`translate`, de
polygoon, de tekst-`font-size` — is byte-identiek; alleen de width/height van de
`<svg>` op het hoogste niveau verschillen.

**Waarom we het niet najagen.** Het repliceren van de 32-bits-gehele-getal-overloop van C is geen
lay-outgedrag dat het porten waard is, en de invoer is gedegenereerd. Heroverweeg als upstream
de overloop verhelpt (bijv. door het veld te verbreden of de grootte te begrenzen).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Gedegenereerde NaN-lay-out (`sfdp`, pathologische `repulsiveforce`) — GESLOTEN {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Status (2026-11-30): gesloten.** `2556` komt sinds
[#208](https://github.com/knowvah/dot-engine/issues/208) in `plain`, `plain-ext`,
`dot`, `xdot`, `svg` en `json` overeen met native, en de acceptatie ervan is
ingetrokken. De sectie blijft bewaard als historische documentatie.

**Klasse.** `repulsiveforce=100` (⇒ de afstotende kracht gebruikt `pow(dist, 101)`)
laat de veer-elektrische solver in **beide engines op NaN** uitkomen. Het native
orakel zelf geeft overal `nan` als knoop- en kantposities uit en een
gedegenereerde bounding box. Wat verschilde, was alleen hoe elke kant die lay-out
uitschreef.

**Mechanisme.** Deze sectie zei vroeger dat C `NaN` afrondt naar `int`. Dat was
onjuist. `compute_bb` begint zijn box bij `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) en laat die groeien met
`fmin` / `fmax` (`expandbp` en `expandbbf`, `lib/common/geomprocs.h:45-66`), die
de andere operand teruggeven wanneer er één NaN is. Geen enkele knoopbox en geen
enkel splinepunt komt in de box, dus die behoudt zijn beginwaarden, en de
verschuiving met de linkeronderhoek geeft `bb="0,0,-4.295e+09,-4.295e+09"`. De
port begon bij ±Infinity, liet de box groeien met `Math.min` / `Math.max` (die NaN
teruggeven) en viel terug op een nulbox.

**Gesloten ([#208](https://github.com/knowvah/dot-engine/issues/208)).** De twee
kopieën van `compute_bb` in de port gebruiken de beginwaarden van C en `fmin` /
`fmax`, en vergelijken voor labels zoals `addLabelBB` dat doet
(`src/common/compute-bb.ts`); `plain` drukt `nan`, `inf` en `-0` af zoals `%.5g`
van C dat doet (`lib/common/output.c:71`). De kanttekenbewerkingen die deze sectie
ook noemde, verschilden niet meer toen #208 begon: `xdot` verschilde alleen in
`bb` en de achtergrondpolygoon. Dezelfde wijziging geeft de NaN-lay-out van native
voor neato `mode=sgd` wanneer de twee knopen van een term samenvallen
(`lib/neatogen/sgd.c:223-225` heeft geen nultest; de port sloeg de term vroeger
over).
Eén verschil bij zo'n lay-out staat nog open en is niet geaccepteerd: wanneer elk
punt van een edge met label NaN is, breekt native af in `polylineMidpoint`
(`lib/common/splines.c:1224`) en geeft de port uitvoer terug
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Portcorrecties die dit bereikbaar maakten (niet weggejaagd — echte bugs).** Daarvoor
kon de port de gedegenereerde toestand niet eens bereiken: (1) `armPow`
(`src/common/arm-pow.ts`) gooide bij elk argument buiten het snelle pad; het port nu de volledige
bijzonderheden-tak van ARM-`pow.c`, zodat `pow(NaN, y) = NaN` zoals in libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) liep eindeloos bij NaN-controlepunten
omdat zijn convergentietest de naïeve negatie van de `while (ABS > .5)` van C was
(gelijkwaardig voor eindige waarden, niet voor NaN); hij spiegelt C nu exact en
eindigt bij NaN. Beide zijn C-getrouw en raken alleen NaN-invoer.

---

### A7. Rondingsgrens van de boxwand bij `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Getroffen:** `graphs-honda-tokoro` en (toegevoegd 2026-07-28, nieuw in het universum van
905 items) zijn `graphs/directed/`-zus `tree-graphs-directed-honda-tokoro`
(beide structural-match, maxΔ ≈ 1 pt op de enkele kant `n012->n011`). De
zus verschilt alleen in `samearrowhead`-attributen, die de routering van dit paar niet raken
— zijn `n012->n011`-geometrie is byte-identiek aan het geaccepteerde id aan
zowel port- als orakelzijde, dus het onderstaande mechanisme is er letterlijk op van toepassing.

**Wat verschilt.** De kopcorridor-boxwand van `maximal_bbox` komt in C op interne
x=90 uit tegenover x=89 in de port voor de gedeelde `samehead`-port van de twee
parallelle `n012->n011`-kanten. De gedeelde-portconstructie (`buildSharedPort`) en de
parallelgroepering zijn beide byte-conform aan C; het gat van 1 px is puur een
artefact van de `round()`-rondingsgrens — ~1e-14 aan upstream-drijvendekomma-ruis
laat een waarde die precies op een `.5`-grens zit naar het naburige gehele getal omslaan. De
formule `maximal_bbox` van de port spiegelt die van C al exact.

**Waarom we het niet najagen.** `round()` is een primitief waar elke gerouteerde kant in het
corpus doorheen loopt; het gedrag op de grens ervan bijstellen om dit ene geval te evenaren is een
corpusbrede regressierisico voor 1 px bij 2 kanten — dezelfde gedeeld-primitief-
beperking als de afronding van de controlehull genoteerd in
`bbox-class-control-hull-vs-curve`. Volledige diagnose:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA-afronding vs. strikte IEEE (`dot`) — GESLOTEN {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Status (2026-10-12): gesloten.** Onder deze klasse wordt geen corpus-id meer
geaccepteerd; de sectie blijft bewaard als historische documentatie. Beide bekende
gevallen zijn **`conformant`**: `2620` (2026-07-11) en `2646` (2026-10-12).

**Op elke plaats beslist (2026-12-13, #336).** De compileruitvoer van het orakel zelf
somt elke vermenigvuldiging-optelling op die clang samentrekt. Voor elk daarvan in een
C-functie die de port heeft, vermeldt een register
(`plans/issue-336-fma-contraction/harness/ledger/`) wat de port doet: hij voegt haar
samen via `fma()` (`src/common/fma.ts`), laat haar gewoon omdat het product exact is, of
laat haar onsamengevoegd waar de vectoriële hoofdlus van het orakel dat doet. Aanroepen
van `fmin`/`fmax` lopen via `src/common/libm-fminmax.ts`. `poly_init` was al vóór #336
samengevoegd. Wat volgt is geschiedenis.

**Klasse.** clang arm64 compileert de orakel-binary met `-ffp-contract=on`,
waarbij geselecteerde vermenigvuldig-optelreeksen tot enkele FMA-instructies worden samengevoegd; de
port draait op V8, dat strikte IEEE-754-afronding toepast. Bij bit-identieke
invoer verschillen de twee 1-2 ULP bij welke expressie de compiler ook koos
samen te voegen. Twee gevallen waren bekend, op twee verschillende plaatsen, met
twee verschillende versterkingsmechanismen:

- **2646** — de ULP ontstond binnen de kubische oplossing `points2coeff`/`solve3` van
  `Proutespline` en liet rechtstreeks het aantal wortels van de splinefitter omslaan.
- **2620** — de ULP ontstond in de polygoon-hoekpuntomvanglus van `poly_init`
  (knoopgrootte) en werd stroomafwaarts versterkt door de getrouwe per-relax-
  int-afkapping van `ortho` tot een omslag van een gelijkwaardige doolhofcorridor-gelijkstand.

**Gesloten: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Drie smode-eindstukken van lange kanten (`edge2575`, `edge3905`,
`edge15467`) eindigen op een barrièrewand met een evenwijdige raaklijn, zodat de
snijdingskubiek van `splinefits` een bijna-dubbele wortel heeft. `points2coeff`
bouwt die kubiek via catastrofale cancellatie; het orakel voegt
`route.c:397-398` en `solvers.c:43` samen, dus de port met strikte IEEE kreeg een ander
aantal wortels in `solve3`, een valse kruising en één extra `a`-halvering (maxΔ
42.09). De eerdere conclusie dat dit onherleidbaar was („software-FMA-emulatie
in de hele splinefitter”, met een weerlegde gedeeltelijke oplossing) werd
weerlegd: de samenvoegplaatsen zijn eindig en opsombaar. De port
spiegelt nu elke samenvoeging in `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3`
(`solvers.c:41, 43, 46`) en de ingebedde `solve2` (80, 85), en
`solve3`/`solve2`/`solve1` zijn opnieuw naar de vorm van C geport. Alle 42 432 vastgelegde
`Proutespline`-aanroepen van `2646` zijn bit-identiek aan het orakel (journaalrij
„T7 land”). Oorspronkelijke diagnose (nog steeds geldig voor het mechanisme):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Getroffen (historisch):** `2620` (was structural-match, maxΔ 585; 423 verschillen
bij 24 kantpaden + 22 pijlpunten). **Conformant geworden op 2026-07-11**:
de getrouwe port van het overlopen van de `sgraph`-aangrenzendheidsbuffer + de bidirectionele
insluiting in `chancmpid` (zie `.agent-notes/ortho-maze-circo-rca.md`) nam de
afwijking weg; de acceptatievermelding is ingetrokken en deze sectie blijft behouden als
documentatie van de A8-klasse.

**Wat verschilt.** De pijplijn `ortho` (`splines=ortho`) is byte-conform
aan C bij identieke invoer — bewezen door de exacte doolhofinvoer van C
(coördinaten, `xsize`/`ysize`) in de ortho-fase van de port te injecteren: 378/378 gerouteerde
segmenten komen byte-identiek uit, dus niets in `src/ortho` is de schuldige.
De werkelijke afwijking is 1-2 ULP in de doolhof-*invoer*: de knoop-`ysize` (en, door
accumulatie binnen de rang, `ND_coord.y`) berekend in de polygoon-hoekpuntomvanglus
`poly_init` van C (`shapes.c`), die onder
`-ffp-contract=on` `R.x += sidelength*cosx` samenvoegt tot een FMA die ~1
ULP groter is dan de strikte-IEEE-rekenkunde van de port (beide kanten implementeren de
rekenkundig identieke expressie). `2620` heeft 173 polygoonknopen met fractionele breedte;
allemaal tonen C ≥ port met 1-2 ULP. Die ULP wordt versterkt — niet
geïntroduceerd — door de Dijkstra-relax van `ortho`, die getrouw zijn
lopende afstand per stap afkapt (`sgraph.c:165`, door de port gespiegeld als
`Math.trunc`) over gewichten afgeleid van ruwe celomvang
(`maze.c:257`). De door ULP verschoven geometrie laat een gelijkwaardige corridor-gelijkstand omslaan
bij 4 gerouteerde kanten (paden + hun pijlpunten); de overige verschillen zijn
heropnummering van ±1 spoor als uitvloeisel van die 4 omslagen.

**Waarom het toen geaccepteerd werd (aangetoond met een gecontroleerd experiment; geschiedenis).** Een
zelfstandig C-testharnas dat alleen `-ffp-contract` varieerde, reproduceerde beide kanten op het
afwijkende zeshoekhoekpunt: `-ffp-contract=on` → `310.29250168188713`
(komt overeen met het orakel), `-ffp-contract=off` → `310.29250168188707` (komt overeen met
de port), met de afwijkende bewerking geïsoleerd tot hoekpunt `i=3`
(`R.x=-0.50000000000000011` samengevoegd vs. `-0.5` niet samengevoegd). Een tweede
invoerinjectie-experiment (enige variabele: ortho-invoerwaarden) bevestigde
de versterker: het voeren van de exacte
`coord`/`xsize`/`ysize` van C aan de eigen `orthoEdges` van de port laat alle 4 corridorafwijkingen tot 0 instorten — de
ortho-code heeft geen defect, hij is slechts gevoelig (zoals de eigen doolhofkostenroutering van C)
voor een verschuiving van 1-2 ULP in zijn invoer.
Destijds werd dit als gecompileerd artefact geaccepteerd; nu voegt de port ook dit
samen.
Volledige diagnose: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Geëmuleerde uitzondering (niet geaccepteerd): `visibility.c:area2`.** Eén samenvoegplek
wordt wél bit-voor-bit gereproduceerd in plaats van geaccepteerd: de `area2` van pathplan
compileert tot `fnmul`+`fmadd` (exact eerste product − afgerond tweede), zodat het teken
ervan niet voor elk punt op een segment 0 is, zelfs niet voor een querypunt dat bit-gelijk
is aan een segmenteindpunt. `src/pathplan/visibility.ts` voegt hetzelfde product samen, en
`src/pathplan/triang.ts:area2Sign` bepaalt het teken: het gewone verschil beslist waar het
gewone en het samengevoegde teken aantoonbaar overeenkomen, en de samengevoegde waarde
doet dat voor de bijna-nulgevallen. Tot graphviz!5265 ([U12](#u12)) heette de functie
`triang.c:ccw`, en `Pshortestpath` faalde wanneer dat teken een eindpunt buiten elke
driehoek plaatste („destination point not in any triangle”): `makeMultiSpline` viel dan
terug op gewone routering voor elke samengevoegde 2-cyclus. Sinds
[#450](https://github.com/knowvah/dot-engine/issues/450) neemt een eindpunt dat minder dan
1e-6 buiten ligt de dichtstbijzijnde driehoek, aan beide kanten.

---

### A9. libm-trigonometrie 1 ULP → omslag van de CDT-gelijkstand bij cocirculariteit (`circo`/`twopi`-multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Klasse.** `Math.sin`/`Math.cos` van V8 zijn niet bit-identiek aan `sin`/`cos` van
Apple-libm (bewezen: 1-ULP-verschil bij `2π·4.5/8`, een van de acht
hoeken van de ellips-obstakels). De trigonometrische afronding van V8 hangt ook af van de CPU en de Node-versie: bij die hoek geven Node 22–26 op arm64 de waarde die 1 ULP afwijkt, terwijl Node 26 op x64 en Node 20 op arm64 de correct afgeronde waarde geven. De walks en RCA's in dit register liepen naast het orakel op diens macOS-arm64-host. De hoeken van de omgeschreven 8-hoek van `makeObstacle`
erven die ULP, zodat de invoercoördinaten van de driehoeksrouter met ≤6e-14 van die
van het orakel verschillen. Symmetrische lay-outs (even grote knopen op een rang/ring) maken
de vierhoeken van de router in reële rekenkunde **exact cocirculair**, zodat het exacte
incircle-predicaat op een mesrand staat: de invoer-ULP laat zijn teken omslaan,
de diagonaal van de constrained-Delaunay slaat om, en de corridorpolygoon die in het orakel
`Pshortestpath` liet falen („destination point not in any triangle” →
terugval op gewone spline) slaagde in de port (of omgekeerd). De resulterende
splines verschilden ~0.2–0.5pt. Sinds graphviz!5265 ([U12](#u12)) faalt een corridor niet
meer doordat afronding een hoekpunt erbuiten zet, dus dit effect van de klasse is
verdwenen; een omgeklapte diagonaal kan nog steeds een andere corridor kiezen. Zus van de (inmiddels gesloten) **A3**/**A8**: een onherleidbare
drijvendekomma-portabiliteitsbeperking onder de bronsemantiek van C — evenaren
zou vereisen dat de exacte `sin`/`cos`-afronding van Apple-libm in JS wordt gereproduceerd.

**Herijking op 16.1.** De corridorgeometrie van de multispline miste de FMA-samenvoeging van clang
(radicand van de ellipshoek, `mkCtrlPts`, `DIST` = sqrt(fmadd), het
`line_intersect`-inproduct); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) heeft die gespiegeld. twopi- en neato-`241_0` — die door
deze klasse aan de cocirculaire gelijkstand hieronder waren toegeschreven — werden **conformant**
(acceptaties ingetrokken), en sfdp `42` bleek helemaal geen gelijkstand te hebben (het is A1-
drift, zie [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp-`241_0` werd later
**conformant**, na een tweede port-zijdige fix aan de triangulatie (volgorde van de
hoekpunten van vlakken na een kantwissel; zie de fdp-alinea hieronder). circo-`241_0` werd **conformant** met `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: op arm64 zit V8's `Math.sin(9π/8)` 1 ULP naast de correct afgeronde
libm-waarde, wat één hoek van elk ellipsobstakel verschoof en de corridor liet omslaan
(acceptatie ingetrokken). De port leest nu alle negen hoekwaarden uit een host-libm-tabel, zodat het resultaat niet meer afhangt van de `Math.sin` van de runtime. sfdp-`241_0` werd door dezelfde taak opnieuw gediagnosticeerd en
is nu A1 (zie de sfdp-alinea hieronder).

**Getroffen:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
elk 1–2 verschillen in de positie van kantlabels — de libm-1-ULP ontstaat in
de eenheidshoekpunt-trigonometrie van `poly_init` (`hypot`/`atan2`/`sin`), zet de
berekende hoogte van één knoop een ULP voorbij de minimumgrootte-begrenzing waar het orakel
exact op uitkomt, en werkt via `floor()` in de xlabel-R-tree-lading door tot een
enkele omslag van een labelkandidaat. Een oplossing met correct afgeronde hypot werd geprobeerd en
WEERLEGD: ze loste `2343` op maar liet `2168_3` regresseren, waarvan de achthoekgrootte
via dezelfde aanroep loopt waar de waarde van het orakel NIET de correct
afgeronde is — geen enkel deterministisch hypot-beleid komt bij beide met het orakel overeen).
`2168_1` zat oorspronkelijk in deze klasse maar werd
conformant zodra de port de fp-gecontraheerde `ccw` van het orakel emuleerde
(pathplan `triang.ts`): zijn corridorfalen werd bepaald door de met FMA samengevoegde
verwerping van eindpunten die hoekpunten zijn in `pointintri`, wat de port
bit-voor-bit reproduceerde, zodat de ULP-gelijkstand van de CDT-diagonaal daar niet meer naar boven kwam. Sinds
graphviz!5265 ([U12](#u12)) faalt de corridor aan geen van beide kanten, en is `2168_1`
gelijk aan native op neato, circo, fdp en sfdp.

**Waarom geaccepteerd (onherleidbaarheid bewezen met een gecontroleerd experiment).** De
CDT zelf is vrijgesproken: de `mkSurface` van de port is een getrouwe port van de incrementele
invoeging van GTS 0.7.6 (`cdt.c`: 1→3-splitsing + recursieve
`swap_if_in_circle`, constraint-kanten vooraf aangemaakt en niet verwisselbaar,
afdwinging van beperkingen via `remove_intersected_*` + `triangulate_polygon`), en
een zelfstandig C-testharnas dat de **echte GTS-bibliotheek** linkt en de bit-exacte routerinvoer van de port
kreeg, reproduceert de triangulatie van de port vlak voor vlak
(2168_1: 22/22; 241_0: 185/185). Exacte rationale evaluatie van de incircle-determinant
op de twee invoerverzamelingen bevestigt de tekenomslag (+1 met de
invoer van de port, −1 met die van het orakel). De resterende variabele — het 1-ULP-
trigonometrieverschil — werd geïsoleerd door de bitpatronen van `Math.sin`/`sin`
rechtstreeks te vergelijken.

**Engine-spoor-acceptatie (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> De **xdot-enginesporen** voor twopi/circo
(`parity-twopi.json` / `parity-circo.json`, native `dot -K <engine>
-Txdot`-orakel, `test/corpus/engine-walk.ts`, semantische tekenbewerkingsvergelijking op
±0.01 — zie `test/golden/compare-xdot.ts`) leggen datzelfde mechanisme bloot,
onafhankelijk van de hierboven genoemde SVG-survey van de dot-engine: twopi `2239` (1
tekenbewerkingsverschil — de omslag van de tekstpositie van het kantlabel `_ldraw_`, dezelfde
trigonometrie-ULP van het eenheidshoekpunt in `poly_init` die via de `floor()`-xlabel-
R-tree-keten doorwerkt; `2343`, `share-b29` en `windows-b29`, oorspronkelijk geaccepteerd
onder deze vermelding, werden op 2026-07-11 *opgelost* door de getrouwe fmadd-samenvoeging
in `polylineMidpoint` — zie de alinea over de b29-familie hieronder) en circo `241_0` (41
tekenbewerkingsverschillen, Δ≈0.2pt op de gerouteerde bezier van kant `1->2` — dezelfde
omslag van de CDT-diagonaal in de corridor; beslissingsjournaal, 2026-07-10, vermelding „CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed”; **ingetrokken 2026-10-23** — conformant sinds de port de host-libm-`cos`/`sin`
neemt voor de 8-hoek van het obstakel, zie de herijking op 16.1 hierboven). Geaccepteerd op enginespoor-niveau via
`test/corpus/accepted-divergences-engines.json`, door `parity-report.ts` samengevoegd in
`PARITY-twopi.md`/`PARITY-circo.md` — dezelfde samenvoeging die
`accepted.ts` uitvoert voor het dot-spoor `PARITY-dot.md`.

**circo `2475_2` en `2095_1` — cocirculaire closestNode-hypot-gelijkstand
(opgelost).** In één component van 28 knopen van deze graaf met 10762 knopen
kiest de `getRotation` van circo (`circpos.c:73-92`) via `hypot` de blokknoop
die het dichtst bij de lay-outoorsprong ligt, om de rotatie van het deelblok te
bepalen. Twee cocirculaire knopen liggen vrijwel even ver; de correct afgeronde
`Math.hypot` van V8 en de `hypot` van Apple-libm ronden die afstand 2 ULP uiteen
af, wat de strikte `<` laat omslaan, een andere knoop kiest en het deelblok ~20°
roteert/spiegelt (18 knopen verplaatsen, max 296.7pt; de andere 10744 knopen
zijn bit-identiek, evenals de bloktree, cirkelvolgorde en elke `centerAngle`).
`2095_1` liep tegen dezelfde gelijkstand aan (2197 draw-op-verschillen, drie
starre blokrotaties). Beide waren geaccepteerd tot 2026-10-16, toen het zoeken
naar de dichtstbijzijnde knoop overstapte op het bit-exacte model van Apples
`hypot` in de port (`src/common/libm-hypot.ts`); beide zijn nu conform.
Zelfstandige reproductie: `.agent-notes/circo-2475-590-repro.dot`; volledige
RCA: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP in radiale coördinaat versterkt door de xlabel-R-tree.**
(Geschiedenis sinds graphviz 16.1.2: `2470` verliet elke engine-doorloop met
[de renderskip](#render-skip-16-1-2), en zijn registervermeldingen zijn ingetrokken.
Native `twopi` rendert het nog steeds.)
2470 is een graaf met 140 kanten waarvan de HTML-`<table>`-kantlabels clusteren
op bijna samenvallende radiale ankers. In de neato-familie worden kantlabels geplaatst
als externe labels door de hebzuchtige xlabel-plaatser (`label/xlabels.c`), die
de kandidaathoek met de minste overlap kiest via een Hilbert-geordende R-tree.
De splines en knoopcoördinaten van de port komen met het orakel overeen tot op
uitvoerprecisie (nul spline-/knoop-/bbox-verschillen zelfs bij 1e-7), maar de radiale
`ND_coord.y` van één knoop verschilt ~2 ULP (Apple-libm `sin`/`cos` vs. V8-`Math`) — ver
onder de conformiteitslat, maar hij ligt precies op 0 aan weerszijden van de grens
`floor(pos.y − sz.y/2)` in `objplpmks`, waardoor de R-tree-rechthoek van dat object
één eenheid omslaat. De verandering in Hilbert-volgorde/boomgroepering laat `RTreeSearch`
een andere tak snoeien, zodat ~140 labels elk naar de naburige kandidaathoek springen
(elk verschil een vaste stap van (+breedte, −regelhoogte)). De plaatser, objectvolgorde, rechthoekafronding, `CombineRect` (dat de min-min-eigenaardigheid van C
getrouw spiegelt) en de int32-Hilbert-sleutel werden elk getrouw bevonden; de
afwijking is de upstream-radiale-trigonometrie-ULP, onherleidbaar om dezelfde reden
als bij twopi `1855`. Geaccepteerd 2026-07-11; volledige RCA:
`.agent-notes/twopi-2470-rca.md` (die ook vastlegt dat de „slaging” van dit id
die ochtend een artefact was van een verouderde orakel-binary, geen port-
regressie).

**osage `1855` — uitsmering van de fp-contract bij obstakelhoekpunten (osage, verholpen).** Anders dan de twopi-
`1855`-vermelding voor radiale spiegeling hierboven: onder osage zijn de knoopmiddelpunten bit-exact
gelijk aan het orakel, en de 110 tekenbewerkingsverschillen zijn drie door obstakels gerouteerde kanten
die aan de spiegelzijde van een knooprij zijn geplaatst (X bit-exact, Y gespiegeld). De
achthoekige obstakelhoekpunten uit
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) wijken
3–4 ULP van C af omdat de `-ffp-contract=on` van clang de `a·b±c`-
ketens in `ellipse_tangent_slope`/`line_intersection` samenvoegt tot FMA's met enkele afronding
terwijl V8 elke bewerking afrondt: de samengevoegde afronding van C laat een goot-
kolom van hoekpunt-x-waarden instorten tot één bit-identieke double (exact collineair),
terwijl die van de port hem in twee waarden splitst die 1 ULP uit elkaar liggen. Dat laat de zichtbaarheids-
`clear()`-raaklijntest omslaan — de goot is niet langer geblokkeerd — waardoor ~20
zichtbaarheidskanten bijkomen, en Dijkstra de gelijkstand van de op/neer-homotopie naar de
spiegelzijde oplost. Gecontroleerd experiment: de exacte obstakelcoördinaten van C in de
verder onaangeroerde port injecteren levert **nul** afwijkende
kanten op, wat de keten van legale schikking, zichtbaarheid, Dijkstra en spline
volledig vrijspreekt; alleen de libm-`cos`/`sin` van C injecteren is een no-op. Geaccepteerd
2026-07-11; volledige RCA: `.agent-notes/osage-spline-family-rca.md`. Verholpen door
`af7e291b`, dat de samengevoegde multiply-adds van het orakel modelleert: in de sweep van
2026-12-16 slaagt osage `1855` op xdot, json en plain, dus de vermeldingen voor engines,
json en plain zijn ingetrokken. Dezelfde sweep trekt de json-vermeldingen in voor fdp
`2183`, `56` en `graphs-viewport`, die nu conform zijn.

**b29-familie (twopi, opgelost).** De vier b29-varianten deelden één mesrand: het
kantlabel `EqmtTyp` (`Node14732->Node14731`) zat op een exacte gelijkstand bij de
zijkeuze van placeLabels waarvan de uitkomst afhing van 1-ULP-drift van de twopi-lay-out
in de omringende objecten. Met de getrouwe fmadd-samenvoeging in `polylineMidpoint`
(correctie voor de states-familie, 2026-07-11) werd het labelanker van de port
bit-identiek aan dat van het orakel, maar de gelijkstand werd bij twee van de vier
varianten (`graphs-b29`, `linux.i386-b29`) nog steeds tegengesteld opgelost terwijl de
andere twee (`share-b29`, `windows-b29`) conform waren — en het geaccepteerde A9-
labelverschil van `2343` verdween volledig. Grens: 1 tekenbewerking, Δ12pt label-y. Op
2026-10-20 ging elke Bézier-evaluatie in de port via één samengevoegde `bezier()`, net
zoals clang `Bezier` van graphviz contraheert (`e37e72f0`). Dat nam de upstream-drift
weg: `graphs-b29` en `linux.i386-b29` zijn nu ook conform en hun acceptaties zijn
ingetrokken. Volledige RCA: `.agent-notes/twopi-states-rca.md`.

Dezelfde mesrand van placeLabels kwam naar boven op het **osage**-spoor (geaccepteerd
2026-07-11, volledige RCA: `.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29` en
`share-b29` (elk 2 tekenbewerkingsverschillen — het x-anker van één kantlabel landt op
878.28 tegenover 841.06, symmetrisch geplaatst rond het bit-identieke splinemidden
859.67, d.w.z. ±de halve labelbreedte; de twee varianten spiegelen elkaar) en `1652` (2
tekenbewerkingsverschillen — twee kanten slaan elk één labelanker om rond een identiek
midden, één in x en één in y, met bit-identieke splines en pijlpunten; het orakel
rendert volledig, dus dit is niet de bekende native-timeout-flake). In elk geval was de
kantgeometrie bit-exact en werd alleen de gelijkstand bij de zijkeuze van het label
tegengesteld opgelost bij een omgeving met 1 ULP drift. De samengevoegde `bezier()` van
2026-10-20 (`e37e72f0`) nam ook die drift weg: alle drie zijn nu conform, net als het
niet-geaccepteerde osage-`2371`, en hun acceptaties zijn ingetrokken.

Het osage-spoor draagt het `polypoly`-drietal (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; geaccepteerd 2026-07-11, volledige RCA in
`.agent-notes/patchwork-tail-rca.md`): de enige afwijkende bewerking is de
kale transcendente `cos(π+θ)` op een hoekpunt met oriëntatie 180 van een vervormde vierhoek —
de `Math.cos` van V8 is correct afgerond terwijl de `cos` van Apple-libm een
van het argument afhankelijke fout van ±1 ULP heeft (dus alleen onder libm is `|cos(π+θ)| ≠
|cos(θ)|`); het 1-ULP-verschil in knoopgrootte voedt `GRID`/`ceil` van pack, laat een
omtrekgelijkstand omslaan, en de qsort plaatst twee componenten in elkaars pakkings-
cellen — een rigide verwisseling van hele knopen zonder vorm- of routeringsfout. Geen
deterministische herschrijving kan een niet-correct-afgeronde libm-
transcendente reproduceren, de schoolboekvorm van A9.

Hetzelfde mechanisme werd op 2026-07-28 bevestigd bij de grotere zus
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nieuw in het
universum van 905 items; 112 tekenbewerkingsverschillen, alleen osage). De afwijkende bewerking
is dezelfde 1-ULP-plek `cos(π+θ)` van knoop `9004` — de `bb.x`-waarden van C en port
komen byte voor byte overeen met de oorspronkelijke RCA — maar bij deze invoer van 76 knopen
loopt de voortplanting via `arrayRects` van osage: `acmpf` sorteert pakkings-
cellen op de ruwe som `width+height`, en de 1-ULP-hogere breedte van libm laat
`9004` strikt vóór zijn geroteerde zussen `9000/9002/9006` sorteren terwijl
de correct afgeronde waarde van V8 een exacte 4-voudige gelijkstand laat die de onstabiele
qsort anders ordent — andere rij-na-rij-cellen, een verwisseling van `9002`/`9006`,
en een `fmax`-cascade in kolombreedte die 8 buren in x verschuift.
Het voeren van de knoopgroottes van C versus die van de port aan de eigen `arrayRects` van de port
reproduceert de 10 verplaatste knopen van de sweep met byte-overeenkomende x-verschuivingen,
waarmee de oorzakelijke keten sluit.

Twee verdere gevallen op enginespoor-niveau werden op 2026-07-11 tot de grondoorzaak herleid en geaccepteerd
(volledige RCA: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 tekenbewerkings-
verschillen, destijds toegeschreven aan dezelfde cocirculaire CDT-incircle-gelijkstand als bij de circo-
vermelding hierboven; **ingetrokken bij graphviz 16.1** — het is conformant sinds
`f66ac638`, dus de corridoromslag 14-punts-vs-8-punts was de niet-gespiegelde FMA-
samenvoeging, geen gelijkstand) en circo
`windows-tree` (10 tekenbewerkingsverschillen op één waaierkant — de plaatsingstrigonometrie van circo
legt `node2.y` een enkele ULP boven `node8.y` rond de exact symmetrische
waarde 18.0, en de dyna-kop-portselectie van `closestSide` slaat TOP/BOTTOM om bij
die exacte gelijkstand; knoopposities en boxen zijn verder bit-identiek aan het
orakel; **ingetrokken 2026-10-18** — conform sinds de DIST2 van de port de gefuseerde vorm van clang gebruikt, die die exacte gelijkstand beslist zoals C).

**sfdp-enginespoor — `241_0` (geherclassificeerd A9 → A1, 2026-10-23; ingetrokken
2026-12-24).** Sinds graphviz!5265
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) heeft het geen
verschil boven 0,01 pt: de drift hieronder is er nog en verschuift alleen de laatste
cijfers, omdat beide kanten nu elke corridor van de graaf routeren (native leidt vier
eindpunten door de nieuwe tak). De rest van deze alinea is geschiedenis.
<a id="a9-sfdp-fp-ties"></a> Het xdot-enginespoor van sfdp (`parity-sfdp.json`,
native `dot -Ksfdp -Txdot`, ±0.5) vermeldde `241_0` hier als de cocirculaire
CDT-incircle-gelijkstand. `fix(T28)` diagnosticeerde het opnieuw met een geïnstrumenteerde
native sfdp:

- `241_0` — 7 tekenbewerkingsverschillen op kant 1->2 (`ptCount 8 vs 20`). De lay-out driftt
  weg vanaf de eerste afstotende-krachtterm, waar de macOS-libm `pow(dist, 2)` 1 ULP onder
  de correcte afronding teruggeeft (grofste niveau, iteratie 22; zie de vermelding over de
  host-libm-`pow` onder de hiaten in de lay-outgetrouwheid), en adaptieve koeling versterkt
  dat tot posities op het mesrandje waarop kant 1->2 anders wordt gerouteerd. Het
  injecteren van native `pow`-waarden maakt elke tracerregel en de uiteindelijke xdot
  identiek. Het routeringsrestverschil dat met geïnjecteerde posities zichtbaar was, was
  deels een injectieartefact en deels V8's `Math.sin(9π/8)` (op arm64 1 ULP ernaast) in de 8-hoek van het obstakel,
  die de port nu uit de host-libm neemt (de fix die ook circo `241_0` conformant maakte).
  Wat overbleef was A1-drift.

> **sfdp `42` geherclassificeerd van A9 → A1-drift (graphviz 16.1-sync).** Het stond
> hier vermeld als een CDT-/libm-incircle-gelijkstand. De missie vond iets anders
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): de voormalige corridoromslag
> was een port-zijdige FMA-misport in de corridorgeometrie van de multispline,
> gecorrigeerd door `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`); met geïnjecteerde native posities reproduceert de port nu
> de xdot van native exact. Het resterende verschil (knoopverschuivingen 0.06-0.65 pt) is
> iteratieve drift, gezaaid door één 1-ULP-verschil tussen Apple-libm-
> `pow(dist, 2)` en de ARM-`pow` van de port op het grofste niveau, versterkt
> door de fijnere niveaus — A1 (zie [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` geherclassificeerd van A9 → A1-drift (2026-07-22).** Het stond eerder
> hier vermeld als „de hypot-zus” (drift onder 0.7pt op de kanten van een knoop
> met lege naam `""->"4"`). Dat restverschil was een **artefact van het testharnas**: de
> regex `GVTS_POS` van de attributie-injector eiste ≥1 naamteken, dus de knoop met naam `""`
> werd nooit geïnjecteerd en sleepte zijn twee aangrenzende kanten mee. Nu de injector zo is gecorrigeerd dat hij lege
> namen herkent (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), injecteert sfdp `2095`
> tot **0 restverschil** — pure krachtdrift, gedekt door de berekende A1-drift-
> klasse, geen FP-gelijkstand in de routering. De acceptatie per id is verwijderd uit
> `accepted-divergences-engines.json`. (Dezelfde bevinding als bij fdp `2095` hieronder.)

**Vers gecontroleerd experiment (2026-07-21).** Een native-vs-V8-`hypot`-sonde
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): het compileren van de
C-`hypot` van het systeem en vergelijken met Node-`Math.hypot` op representatieve
afwijkingsinvoer voor platte kanten toont een 1-ULP-verschil bij 2 van 6 (Δ 7.1e-15 en
5.7e-14) — de mesrand van de splitsdrempel die het aantal onderverdelingen laat omslaan.
Onherleidbaar: geen enkele draagbare hypot reproduceert Apple-libm (het precedent `arm-pow.ts`
voor dezelfde grens). `sfdp.241_0`, ooit onder deze klasse geaccepteerd,
was sinds T28 A1-drift en is ingetrokken (zie hierboven). `sfdp.42` maakt **geen** deel uit van deze
klasse: zijn registervermelding is A1 (`comparisons/sfdp-42.md`), en de sonde hierboven
verklaarde die niet.

Het **fdp**-xdot-enginespoor (`parity-fdp.json`, native `dot -Kfdp -Txdot`,
±0.5) toonde dezelfde graaf, `241_0`, als deze klasse: met de exacte
pre-routeringsposities van het orakel geïnjecteerd bleven 11 numerieke
`unfilled_bezier`-verschillen over op één kant (`0->1#0`, maxΔ 3.39pt), en die werden
toegeschreven aan de cocirculaire incircle-gelijkstand. Die toeschrijving was onjuist.
`fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) vond een fout in de port:
GTS `swap_if_in_circle` bouwt zijn twee nieuwe vlakken als `gts_face_new(en, e5, e2)` en
`gts_face_new(en, e3, e4)` (`cdt.c:509-511`), en `gts_triangle_vertices` leest een vlak uit
de volgorde van zijn kanten, dus native somt het ze op als (v3, v4, v2) en (v4, v3, v1);
de port sloeg beide één positie geroteerd op, en `triCenter` van de multispline-router
sommeerde de hoekpunten in die volgorde. Met de volgorde hersteld komt fdp `241_0` op elk
spoor overeen met native (xdot pass, json conformant, plain en stderr gelijk), en de
vermeldingen in `accepted-divergences-engines.json` en `accepted-divergences-json.json`
zijn ingetrokken. `2095` van fdp daarentegen is **A1-drift, geen A9**: het injecteren van de
enkele knoop met lege naam (nadat de attributie-injector was gecorrigeerd om knopen met naam
`""` te herkennen) laat zijn restverschil tot nul instorten — de eerdere „A9-staart” was de
niet-geïnjecteerde lege knoop die zijn aangrenzende kanten meesleepte. De sfdp-`2095`-acceptatie was
dezelfde blinde vlek — een verse regeneratie van de sfdp-attributie (2026-07-22) met de gecorrigeerde
injector bevestigde dat ook die tot 0 injecteert, en de acceptatie ervan is verwijderd (zie de
notitie `2095 reclassified` hierboven).

**sfdp `2168_3` — Apple-libm-`sin` 1 ULP in `poly_init` (opgelost 2026-12-24).** Sinds graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) routeren beide kanten de kant en drukken ze niets af, en de xdot is byte-gelijk; het `sin`-verschil is er nog en verandert geen uitvoer. De rest van deze alinea is geschiedenis. **Betrokken:** sfdp `2168_3` (alleen stderr: de port geeft één extra `Pshortestpath`-waarschuwing; de xdot-enginespoorrun slaagt, omdat beide kanten terugvallen op rechte lijnen). **Wat verschilt:** `shapes.c:2329` berekent `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); voor gamma = 1.0092081171617377 geeft macOS-libm 0.8464104077694533, V8 de correct afgeronde waarde 0.8464104077694532 (1 ULP). Het verschil bereikt de multispline-router (`neatosplines.c:428,444` → `multispline.c:598`) als routerpunt 10/18, y 28.391789367446776 tegenover …78; het cocirculaire trapezium (punten 9, 10, 15, 16) wordt dan met een andere Delaunay-diagonaal getrianguleerd, waardoor het corridorpolygoon van kant 1 verschilt en `Pshortestpath` faalt op het polygoon van de port. **Waarom geaccepteerd:** een gecontroleerd experiment dat alleen die `sin`-waarde injecteert maakt stderr, driehoeken, polygonen en xdot identiek aan native (`atan2` alleen niet); de sfdp-posities zijn bitgelijk, en het incircle-predicaat, pathplan, de hypot in `makeObstacle` en de rekenvolgorde van de outline-ring zijn uitgesloten. Overeenkomen vereist een bitexact model van Apples `sin`, waarvan de broncode niet openbaar is; geen enkele draagbare code kan het reproduceren (dezelfde grens als het precedent `arm-pow.ts`). **Bewijs:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), rij 2026-10-20 T13.

---

### A10. V8 `Map`-groottelimiet bij polyomino-pakking (`2784`, vijf op pakking gebaseerde engines) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Stand bij graphviz 16.1.3: actueel, maar buiten de doorlopen en zonder vermeldingen
sinds 2026-12-25** (laatste alinea van deze sectie). 16.1.3 verzadigt de paginagrootte
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), en de port ook, dus `2783` en `2784` zijn
conformant in de `dot`-survey. De limiet zelf is ongewijzigd. De port gooit
`Map maximum size exceeded` op beide id's, op alle vijf engines, in xdot, `json` en
imagemap (30 van 30 runs, 2026-12-14). Het gepatchte 16.1.3-orakel voltooit: op `2783`
met `circo` drukt het stap 2147483647 en 2 011 656 764 cellen af, dezelfde getallen die de
port bereikt, met 68,4 GB resident (2026-12-15).

De rest van deze sectie beschrijft graphviz 16.1.2.

**Getroffen:** `2784` en `2783` op `circo`, `twopi`, `neato`, `fdp` en `sfdp`. De port
gooit een fout in de xdot-, `json`- en imagemap-sweeps van alle vijf engines. In de
`plain`-sweeps wordt het native orakel zelf niet binnen het budget van 300 s van de
sweep klaar, dus die rijen zijn orakelfouten (`2783` op `sfdp` `plain-ext` is de
uitzondering: native wordt klaar en de port gooit een fout). Native doet er 180 tot 410 s
over op deze invoeren, dus een `json`- of imagemap-rij kan ook als orakelfout luiden
wanneer de machine belast is. Op `dot`, `osage` en `patchwork` slagen beide.

`2783` heeft dezelfde vorm als `2784` en kwam bij graphviz 16.1.2 in de sweeps. Bij
16.1.2 hadden zijn 15 port-foutrijen geen registervermelding, dus de dashboards toonden ze
als niet-geaccepteerde portfouten; dat gold ook voor de `json`-rijen van `2784` op `twopi`,
`neato`, `fdp` en `sfdp`. Van `1ac8efd5` tot de 16.1.3-vermeldingen hierboven had geen van
de 30 rijen er een.

**Wat er gebeurt.** `lib/pack/pack.c` legt de cellen die een component inneemt vast in
een `PointSet`. Voor `2784` (een enkele knoop van 3e16 pt hoog, `splines="ortho"`) heeft de
getrouwe gehele-getal-rekenkunde voor `step`/plaatsing 2 011 656 764 cellen nodig; native
16.1.0 voltooit in 482 s met 67,3 GB resident (101 GB piek). De `PointSet` van de port
is een JavaScript-`Map`, die door V8 op 2^24 items is begrensd, dus hij gooit
`Map maximum size exceeded`.

**Waarom geaccepteerd.** Een runtime-limiet onder de code, geen logische leemte; de oorzaak is
de getrouwe rekenkunde van `97fcccd8` (daarvoor berekende de port een kleine,
onjuiste lay-out en bereikte de limiet nooit). De geaccepteerde uitkomst is een gegooide
fout in plaats van een `diverged`-oordeel, dus tot 2026-12-26 declareerden de
vermeldingen in `accepted-divergences-engines.json`, `accepted-divergences-json.json` en
`accepted-divergences-map.json` `verdict: "port-error"` met
`errIncludes: "Map maximum size exceeded"`. Bewijs:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Sinds 2026-12-25 uitgesloten van de doorlopen.** Beide id's staan voor deze vijf engines
in `test/corpus/engine-exclusions.json`: native heeft elke keer minuten en ongeveer 65 GB
nodig om deze limiet te bevestigen. Hun registervermeldingen zijn ingetrokken. Een andere
mislukking op deze id's zou niet meer in de doorlopen verschijnen.

### A11. Volgorde van Delaunay-vlakken in GTS bij gedegenereerde invoer — GESLOTEN {#a11-gts-delaunay-face-order-on-degenerate-input}

Gesloten door [U13](#u13): het orakel trianguleert zonder GTS en geeft zijn vlakken in één
vaste volgorde die de port volgt
([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS nummerde vlakken in de
volgorde van een tabel met pointers als sleutel, dus de eigen volgorde van native
veranderde tussen runs: 60 runs op één gedegenereerde invoer gaven 22 uitvoeren.
`test/triangulation/oracle.test.ts` vergelijkt de vlakken met die van C, op volgorde.

### A12. Geen voorvoegsel `<stdin>: ` bij lexerfouten {#a12-no-stdin-prefix-on-lexer-errors}

**Getroffen:** DOT-syntaxisfouten die de lexer (`aagerror`) op stderr meldt.

**Wat afwijkt.** De native `dot`-CLI die standaardinvoer leest, drukt `<stdin>: syntax error in line N …` af; de port drukt hetzelfde bericht af zonder het voorvoegsel `<stdin>: `.

**Waarom geaccepteerd.** `aagerror` (`lib/cgraph/scan.l:157`) voegt `InputFile: ` alleen toe als `InputFile` is gezet. De CLI zet het op `<stdin>` bij het lezen van standaardinvoer; het bibliotheekingangspunt `agmemread`, dat de port spiegelt, laat het ongezet en drukt geen voorvoegsel af. De port heeft geen CLI, dus er is geen `InputFile` om te melden. De stderr-sonde normaliseert het voorvoegsel bij vergelijking.

### A13. Vrijgegeven vulkleur in de `_background`-weergave (svg) — GESLOTEN {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 geeft de stopkleuren van een kleurverloop-`bgcolor` vrij nadat `emit_xdot`
de tekenbewerkingen van de graaf heeft afgespeeld, niet ervoor (upstream-issue
[2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Een bewerking zonder eigen
vulkleur drukt nu ook in de native uitvoer de eerste stop van het verloop af, zoals de
port altijd deed. `src/gvc/emit-xdot.test.ts` en `draw-replay-a13` vergelijken de twee
exact.

### A14. Eén hulprand per paar zusterclusters (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Getroffen:** `2475_1` op `dot`, een graaf met 5 711 zusterclusters. Onder de standaard-heap van V8 (4 192 MB op de referentiemachine) eindigt het renderen van de port in `JavaScript heap out of memory`; de dot-survey geeft daarom dit ene id een grotere heap (`PORT_HEAP_MB` in `test/corpus/survey.ts`).

**Wat er gebeurt.** `separate_subclust` (`lib/dotgen/position.c:454`) voegt aan de constraintgraaf van de x-coördinaat één hulprand toe voor elk paar zusterclusters waarvan de `rank`-bereiken overlappen, en ze blijven allemaal gealloceerd tot `remove_aux_edges`. In `2475_1` overlapt elk paar: 16 304 905 randen. Native 16.1.0 besteedt ongeveer 423 B aan elke rand en piekt op 8,41 GB resident. De port bouwt dezelfde randen in dezelfde volgorde (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Waarom geaccepteerd.** De groei is die van het C-algoritme zelf, kwadratisch in het aantal zusterclusters, en de piek van native alleen al is het dubbele van de standaard-heap van V8. Het eigen aandeel van de port is weg: een hulprand kostte eerst 995 B, omdat elke rand ook twee `Port`-objecten en een lege attribuut-`Map` droeg; nu kost hij 458 B. In de tabel is `cN` de eerste N clusters van `2475_1`, en elke cel geeft de piek van het residente geheugen en de looptijd.

| Invoer | Clusterparen | Native 16.1.0 | Port vóór de correctie | Port |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319 600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8,41 GB, 1 412 s | `JavaScript heap out of memory` | 10,15 GB, 4 197 s, `conformant` |

Bewijs: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Kleurstrings geëscaped in svg `fill=` en `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Getroffen:** svg-uitvoer voor een kleurenlijst waarvan het eerste item een bekende kleurnaam is en waarvan latere items `"`, `&`, `<` of `>` bevatten, op de vulling van een puntknoop of de vulling van een pijlpunt, bijvoorbeeld `fillcolor="red:\" onclick=\"x"`.

**Wat afwijkt.** Voor svg behoudt een bekende kleurnaam de hele lijststring, en native schrijft die ongewijzigd in het attribuut (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), zodat de `"` het attribuut beëindigt en `onclick="x"` een eigen attribuut wordt: `<ellipse fill="red:" onclick="x" …>`. De port XML-escaped de string: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. De tekstvulling (`svg_textspan`) wordt op dezelfde manier geëscaped. Een kleurstring zonder die vier tekens wordt byte voor byte geschreven zoals native hem schrijft.

**Waarom geaccepteerd.** Dit is een beveiligingsfix, genomen op beslissing van de maintainer (#319, 2026-12-11) in plaats van de ADR-0003-regel dat alleen een meegedragen upstream-fix het gedrag van de port mag wijzigen: de uitvoer van native laat niet-vertrouwde DOT attributen, zoals event handlers, aan de SVG toevoegen. Upstream-issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` legt de geëscapete uitvoer vast voor de probe `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. Een onvolledig teken aan het einde van een xdot-string vervalt {#a16-partial-character-in-an-xdot-string}

**Getroffen:** xdot-tekst die met de hand of door een ander hulpmiddel is geschreven,
wanneer het aantal bytes van een string binnen een teken van meerdere bytes eindigt. Zulke
tekst komt uit drie bronnen: `_background`, een opgeslagen tekenattribuut dat `-Tjson`
terugleest (bijvoorbeeld `_tldraw_`), en een attribuut dat `getDrawOps` leest omdat de
renderer het niet heeft vervangen (bijvoorbeeld `_draw_` op een onzichtbare knoop).
Graphviz schrijft zo’n aantal nooit. Van geen corpusinvoer is bekend dat hij er een bevat.

**Wat afwijkt.** De string eindigt bij zijn laatste volledige teken. Native
(`lib/xdot/xdot.c:parseString`) houdt ook de eerste bytes van het volgende teken, die geen
geldige UTF-8 zijn: `T 1 2 0 5 1 -ÿ` heeft in de port de tekst `""` en in native de ene
byte `C3`. Een melding die de string noemt, verandert mee: voor `S 5 -bold中` waarschuwt
native dat de stijl `bold` + `E4` niet wordt ondersteund, en de port leest de ondersteunde
stijl `bold` en drukt niets af. Het aantal bewerkingen en de parsefoutvlag zijn gelijk:
beide stoppen bij het aantal en laten de bewerkingen erna vallen, zonder waarschuwing.

**Waarom geaccepteerd.** Uitspraak van de maintainer over
[#330](https://github.com/knowvah/dot-engine/issues/330): de stroom bewerkingen volgt C,
en het onvolledige teken vervalt. `src/xdot/parse-string-bytes.test.ts` legt het vast
tegenover de uitvoer van libxdot.

### A17. Topologische fisheye: eindige posities waar C door nul deelt {#a17-topological-fisheye}

**Getroffen:** alleen `@knowvah/dot-engine/topfish`, voor een graaf van één knoop, een
graaf waarvan alle knopen op één plaats of op één lijn liggen, of een graaf met zoveel
knopen op één plaats dat een hele omgeving (tot 41 items) geen uitgestrektheid heeft.

**Wat afwijkt.** De `rescale_layout_polar` van Smyrna (`lib/topfish/rescale_layout.c`)
deelt door de hoogte van de lay-out en door de gemiddelde kantlengte rond elk item, en
geeft NaN of oneindig wanneer een daarvan 0 is. De port geeft altijd eindige posities
binnen het gebied. Hij toont de focus ook als een eigen item wanneer er meer dan
`fineNodes` knopen op liggen, waar C die kan samenvoegen. Vier dingen hebben geen effect op
welke beelden juist zijn, maar maken dat die van de port verschillen van een gegeven
uitvoering van Smyrna: de volgorde van buren (die van C volgt geheugenadressen), de keuze
tussen twee diagonalen van punten op een cirkel, de willekeurige getallen (hier vast), en
het gebied, dat niet op gehele getallen wordt afgekapt.

**Waarom geaccepteerd.** Een viewer kan geen knoop op NaN tekenen.
[ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md)
noemt elk verschil met de reden. `test/topfish/oracle.test.ts` vergelijkt elke stap met die
van C en legt vast voor welke grafen C geen eindige positie geeft;
`src/topfish/topfish.test.ts` controleert die van de port op dezelfde grafen.

### A18. Overlapverwijdering: de Delaunay-kanten van punten op één cirkel — GESLOTEN {#a18-delaunay-edges}

Gesloten door [U13](#u13): het orakel volgt nu dezelfde regels als de port
([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)),
en alle 14 geaccepteerde xdot-rijen slagen, net als hun `json`-, imagemap- en
`plain`-rijen. Er is geen vermelding over. Van 2026-12-23
([#430](https://github.com/knowvah/dot-engine/issues/430)) tot dan nam de port de diagonaal
vanuit het laagst genummerde van vier punten op een cirkel, waar native die nam die GTS
toevallig bereikte, en behield de port kanten van het convexe omhulsel die GTS wegliet. De
[vergelijkingspagina](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md)
bewaart het verslag.

---

## Meegenomen upstream-fixes (U-serie) {#u-series}

Het conformiteitsorakel is graphviz 16.1.3 plus de patches in
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
De fix van U1 is na de tag 16.1.3 upstream gemerged, als `e0c59b69a` (graphviz 17.0.0). De
meegenomen patch is nu die gemergede commit, met cherry-pick op de tag 16.1.3 gezet.
Een rij komt pas in de U-serie zodra haar upstream merge request is ingediend (ADR-0003,
D2); de patch wordt vanaf dan meegenomen, en de port volgt de C-fix. Een fix die alleen als
fork-branch of fork-issue bestaat, blijft waar hij is (bijvoorbeeld onder A15 of deel 10).
Een vermelding in de U-serie is geen geaccepteerde delta: de port en het gepatchte orakel
komen overeen, en de patch vervalt wanneer de fix een release bereikt die wij vastpinnen.

U2 tot U4 werden op 2026-12-12 meegenomen, vóór de port
([#374](https://github.com/knowvah/dot-engine/issues/374)). De port volgt U2 sinds
[#376](https://github.com/knowvah/dot-engine/issues/376), U3 sinds
[#377](https://github.com/knowvah/dot-engine/issues/377) en U4 sinds
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Fix | Upstream (MR/issue) | Patch | Status | Verwijderen wanneer |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` in `-Tplain` en `-Tplain-ext` leest geen vrijgegeven geheugen meer wanneer het een label afdrukt dat geen aanhalingstekens nodig heeft ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | upstream gemerged (17.0.0), overgezet op 16.1.3 | bij de verplaatsing van de pin naar een release die `e0c59b69a` bevat |
| U2 {#u2} | Een knoop in zowel een cluster als een rankset verlaat het cluster, welke van de twee ook eerst in de invoer staat, zodat clusters en ranksets niet meer worden samengevoegd: `rank.c:collapse_sets` verwerkt de ranksets vóór de clusters. Verandert 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 en 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | upstream gemerged, overgezet op 16.1.3; de port volgt het sinds [#376](https://github.com/knowvah/dot-engine/issues/376) | bij de verplaatsing van de pin naar een release die de gemergede fix bevat |
| U3 {#u3} | Een verzameling die zowel op de eerste als op de laatste rang is vastgelegd, blijft op de eerste, met een waarschuwing, in plaats van een cyclus te maken (`trouble in init_rank`): `rank.c:minmax_edges`. Een verzameling staat op de eerste rang als `min` of `source`, en op de laatste als `max` of `sink`. Verandert 1328 en 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | upstream gemerged, overgezet op 16.1.3; de port volgt het sinds [#377](https://github.com/knowvah/dot-engine/issues/377) | bij de verplaatsing van de pin naar een release die de gemergede fix bevat |
| U4 {#u4} | `concentrate=true`: koppen van samengevoegde kanten worden op hun eigen knoop afgesneden, herhaalde kanten van en naar clusters worden één keer getekend, en kanten naar verschillende poorten van een knoop vallen niet meer weg. Verandert 2764, 2764_1, 2765, 2765_1 en graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | upstream gemerged, overgezet op 16.1.3; de port volgt het sinds [#378](https://github.com/knowvah/dot-engine/issues/378) | bij de verplaatsing van de pin naar een release die de gemergede fix bevat |
| U5 {#u5} | neato geeft een veelhoek niet meer tweemaal vrij, en lekt niet meer, wanneer het routeren van een enkele kant mislukt: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` zonder de verhoging van de plugin-revisie, `842a7cf1f`, `54fcdfaab`) | upstream gemerged, overgezet op 16.1.3; alleen geheugen, niets te porten | bij de verplaatsing van de pin naar een release die de gemergede fix bevat |
| U6 {#u6} | `mode=hier` met meer dimensies dan knopen schrijft niet meer voorbij de richtingsvectoren: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | upstream gemerged, overgezet op 16.1.3; de port volgt het | bij de verplaatsing van de pin naar een release die de gemergede fix bevat |
| U7 {#u7} | `mode=KK` met `model=circuit` of `model=mds` indexeert zijn matrices op knoop-id, niet op volgnummer. `model=circuit` geeft nu een circuit-lay-out op een samenhangende graaf; daarvoor waarschuwde het altijd en gebruikte het kortste paden: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | upstream gemerged, overgezet op 16.1.3; de port volgt het | bij de verplaatsing van de pin naar een release die de gemergede fix bevat |
| U8 {#u8} | fdp wist de pointers naar afgeleide knopen wanneer het de afgeleide graaf vrijgeeft, en geeft die vrij wanneer een clusterlay-out mislukt: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | upstream gemerged, overgezet op 16.1.3; de port wist ze ook, zonder verandering in de uitvoer | bij de verplaatsing van de pin naar een release die de gemergede fix bevat |
| U9 {#u9} | `gvpack` houdt zijn clusterklonen uit de invoerrecords en stopt alleen bij fouten, niet bij waarschuwingen | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | upstream gemerged, overgezet op 16.1.3; `gvpack` is niet geport | bij de verplaatsing van de pin naar een release die de gemergede fix bevat |
| U10 {#u10} | `TB_balance` telt kantgewichten op in 64 bits: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | upstream gemerged, overgezet op 16.1.3; niets te porten: de port telt gewichten op als doubles, die niet omslaan | bij de verplaatsing van de pin naar een release die de gemergede fix bevat |
| U11 {#u11} | De overlapverwijdering van prism beschouwt twee knopen alleen als overlappend wanneer ze dat ook doen. Sinds Graphviz 12.0.0 telden twee willekeurige knopen op ongeveer dezelfde hoogte mee, hoe ver uit elkaar ook, dus prism hield ze uit elkaar en kon een lay-out die ruimte had niet inkrimpen. Een NaN-positie laat de sweep niet meer crashen: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | ingediend | een release die hem bevat is vastgepind |
| U12 {#u12} | Een eindpunt van een kant dat een afrondingsfout net buiten de routeringsveelhoek zet (minder dan 1e-6), laat `Pshortestpath` niet meer falen: de dichtstbijzijnde driehoek neemt het op. Daarvoor verloor dot de kant, en tekenden de andere engines haar, en eventuele parallelle kanten, op één terugvalpad: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` wordt `area2`. Verandert graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record en tree-graphs-directed-structs op dot, en sommige van 2168_1 tot 2168_4, 241_0, 241_1, 42 en tree-graphs-undirected-ngk10_4 op circo, twopi, neato, fdp en sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | ingediend; de port volgt het sinds [#450](https://github.com/knowvah/dot-engine/issues/450) | een release die hem bevat is vastgepind |
| U13 {#u13} | De Delaunay-triangulatie gebruikt GTS niet meer. Ze is exact, neemt de diagonaal vanuit het laagst genummerde van de punten op één cirkel, en geeft bij elke run hetzelfde resultaat. Ze dient de overlapverwijdering van prism, `smoothing` van sfdp, en de kantroutering om obstakels, waar andere driehoeken een andere route kunnen geven: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; nieuw zijn `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Maakt een einde aan A11 en A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` tot `0036` | ingediend (de laatste drie als concept); de port volgt het sinds [#433](https://github.com/knowvah/dot-engine/issues/433) | een release die hem bevat is vastgepind |

**Geschiedenis van U1.** Tot patch 0001 was het vrijgegeven label een geaccepteerde
orakelbug (klasse A4, "canon() use-after-free"). `canon` (`lib/common/output.c`) gaf de
met `agstrdup` gemaakte verwijzing vrij voordat het de string teruggaf, dus native drukte
een leeg of onzinnig label af voor tekst zoals `\N` gevolgd door andere tekst. De port
drukte de juiste tekst af. Het gepatchte orakel drukt die tekst ook af. Van de 64
geaccepteerde `plain`-vermeldingen die erop berustten, zijn er 57 ingetrokken: elk id op
elke engine behalve `graphs-b56`. De 7 vermeldingen voor `graphs-b56` bleven, met een
nieuwe reden: native schrijft de ruwe Latin-1-byte van dat label onder `charset=latin1`,
en de port drukte UTF-8 af. #207 heeft ook die 7 ingetrokken: met byte-invoer schrijft de
port dezelfde ruwe byte ([A5](#a5-invalid-input-bytes-encoding-representation)).
Upstream heeft het defect bij de bron verholpen: de gemergede `e0c59b69a` zorgt dat
`agstrcanon` (`lib/cgraph/write.c`) altijd de buffer van de aanroeper teruggeeft, en op
16.1.3 heeft die commit de oorspronkelijke patch van `output.c` vervangen.

## Openstaande 16.1.1-porteringen {#pending-16-1-1-ports}

Het orakel is van graphviz 16.1.0 naar 16.1.1 gegaan ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Elke upstream-wijziging hieronder verschuift enkele id's weg van de port, die daar nog 16.1.0 volgt, totdat de wijziging is geport. De aantallen komen uit de classificatie van de herbasislijn (`plans/graphviz-16-1-1-rebaseline/classification/`), die elke oordeelwijziging tussen de twee orakels terugvoerde op een oorzaak. Dit zijn geen geaccepteerde delta's: elk is openstaand werk in zijn issue.

| issue | upstream-wijziging | id's die bij 16.1.1 verschoven | engines |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` slaat een rank over waarvan de inkomende vlakke randen beperkt zijn | 34 survey-id's conformant → diverged (23) of structural-match (11), onder andere `2368` en `2592`; `2854_1` en `2855` blijven native niet meer hangen en zijn nu conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` en 10 `pt-issue-*` fixtures (`test/golden/known-failing.json`) | `dot`; de 34 id's verlaten ook elke engine-doorloop, die de conformant id's van de survey neemt |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho-segmentpermutatie uit libc `rand()` | 6: circo `1658` (nu een orakelfout), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` schrijft randen na de knopen van een body, in aanmaakvolgorde | 2: `1514`, `1581` | `-Tdot`, `-Txdot` uitvoer |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | laat de lay-out mislukken wanneer een hulprand te lang is | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` telt gelabelde niet-aangrenzende `other`-randen voor de abomination-rank | 1: `2723` (native crashte bij 16.1.0; het eindigt nu met 1 en een SVG, die de port nog niet produceert) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | weiger een pad waarvan alle boxen gedegenereerd zijn | 1: `2778` (hetzelfde patroon als `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | het ongedocumenteerde attribuut `compact` wordt verwijderd | geen corpus-id; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | de rest van de gedragswijzigingen van 16.1.1 | geen in het corpus of de goldens | — |

Invoer die elke wijziging bereikt, wordt gevolgd in [#148](https://github.com/knowvah/dot-engine/issues/148).

**Status bij graphviz 16.1.2:** elk issue in deze tabel is gesloten en zijn wijziging is
geport. De tabel blijft als geschiedenis staan. De 34 id's van #158, de 4 van #160, `2783`
(#164) en 14 invoeren die 16.1.1 toevoegde zijn weer conformant op `dot` en terug in elke
sweep.

## Openstaande 16.1.2-porteringen {#pending-16-1-2-ports}

Het orakel is van graphviz 16.1.1 naar 16.1.2 gegaan
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
De classificatie van de herbasislijn (`plans/graphviz-16-1-2-rebaseline/classification/`)
voerde elk resultaat dat veranderde terug op een oorzaak. Slechts twee upstream-wijzigingen
verschuiven een corpusresultaat: de renderskip, beschreven in de volgende sectie, en de
`mapc`-wijziging. Geen van beide is een geaccepteerde delta. De `mapc`-wijziging is geport
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` zoekt de naam van een
kanteindpunt nu op in de clustermap en houdt het cluster wanneer `is_a_cluster` geldt, dus
een eindpunt dat een cluster met `cluster=true` of met afwijkende hoofdletters noemt, wordt
een clusterkant, zoals in native. Zijn enige corpus-id, fdp `2717` (native crashte bij
16.1.1 en rendert bij 16.1.2), had een extra knoop `domestic_cats`; het is nu gelijk aan de
meerderheidslay-out van native op svg, xdot, `-Tdot`, `plain` en `json`, en de imagemap was
al conform. De `2717` van native is niet-deterministisch: over 20 trekkingen per formaat
geeft hij een van twee lay-outs, de meerderheid in 13 (`plain`) tot 18 (`json`) ervan
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). De renderskip is niet geport
([#299](https://github.com/knowvah/dot-engine/issues/299)): de port houdt het gedrag van
libgvc aan en rendert na een lay-outfout. Zijn 26 `dot`-survey-id's en 5 engine-id's zijn
orakelfouten, en zijn 3 goldens behouden hun 16.1.1-referentie; zie
[16.1.2-renderskip](#render-skip-16-1-2).

Graphviz 16.1.2 voegt zeven invoeren toe.
[#298](https://github.com/knowvah/dot-engine/issues/298) liet er zes toe tot het corpus:
`2745`, `2762`, `2762_1`, `2764`, `2764_1` en `2870_3`. `2762`, `2762_1`, `2764` en
`2764_1` zijn conform op svg, xdot, `-Tdot`, `plain`, `json` en de imagemap; `2745` was een
renderskip totdat het gepatchte orakel graphviz!5211 opnam ([U3](#u3)). `2764` en `2764_1`
zijn de upstream-invoeren voor de terugval van `conc_slope` wanneer een knoop geen in- of
uitgaande kanten heeft, die [#301](https://github.com/knowvah/dot-engine/issues/301) porte:
op die twee invoeren beperkte de port toen de eindhelling van één kant zoals 16.1.2 doet,
en de tekening was dezelfde, omdat het curvestuk dat die helling vormt binnen de kopknoop
ligt. Toen verschoof er geen uitvoer op de 21 `concentrate=true`-invoeren van het corpus
(126 rijen van id en formaat op `dot`), die van henzelf inbegrepen. Sinds graphviz!5212
([U4](#u4)) wordt de herhaalde kant die de terugval bereikte niet gerouteerd, dus geen van
beide invoeren bereikt hem nog.
`2870_3` wierp in de port totdat [#300](https://github.com/knowvah/dot-engine/issues/300)
de wijziging porte die het in native verhielp (`flat_edges` slaat zelflussen over in de
`other`-scan, dus een gelabelde lus op rang 0 voegt geen lege rang meer toe); het is nu
conform op dezelfde zes formaten. De zevende, `2760`, stond in quarantaine als
`oracle-crash`: native 16.1.2 sterft erop met een segmentation fault, en upstream markeert
zijn test als verwacht falend. Het gepatchte 16.1.3-orakel rendert het ([U2](#u2)), en de
port is er sinds [#376](https://github.com/knowvah/dot-engine/issues/376) op dezelfde zes
formaten gelijk aan, dus [#357](https://github.com/knowvah/dot-engine/issues/357) liet het
toe. Het ongepatchte 16.1.3 sterft er nog steeds op met een segmentation fault.

[#298](https://github.com/knowvah/dot-engine/issues/298) liet ook zes invoeren toe die als
`oracle-crash` in quarantaine stonden maar het orakel niet laten crashen: `2746`, `2761`,
`2761_1`, en drie bestanden buiten `tests/`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` en `tree-graphs-directed-structs`. Native 16.1.2 eindigt op elk
met 1 met een lay-outfout, dus alle zes waren renderskips; `2761` en `2761_1` renderen
sinds het orakel [U2](#u2) meeneemt, en de drie `tree-*`-id's sinds het [U12](#u12)
meeneemt.

**Stand bij graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303) en [#314](https://github.com/knowvah/dot-engine/issues/314) zijn gesloten en geport, en [#299](https://github.com/knowvah/dot-engine/issues/299) is gesloten als niet geport (de renderskip, volgende sectie).

## Ports van 16.1.3 {#pending-16-1-3-ports}

Het orakel is van graphviz 16.1.2 naar 16.1.3 gegaan
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
De classificatie van de herbasislijn (`plans/graphviz-16-1-3-rebaseline/classification/`) herleidde elk resultaat dat veranderde tot een oorzaak: een wijziging in 16.1.3, een port-commit op main, een verouderd register of native variantie. Twee upstream-wijzigingen verschuiven een corpusresultaat. Geen van beide is een geaccepteerde delta; elk is openstaand werk op zijn issue, gevolgd vanuit [#363](https://github.com/knowvah/dot-engine/issues/363), tenzij zijn rij zegt dat het geport is.

| issue | upstream-wijziging | id's die bij 16.1.3 verschoven | engines |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` en `init_job_pagination` verzadigen (`f9c0849b3`, `9602a6669`) | 2: `2783` en `2784`, conformant → structural-match in de `dot`-survey. Beide verdwijnen uit elke doorloop (56 rijen). Geport: beide zijn weer gelijk aan native op `dot`, en de tabellen veranderen bij de volgende survey | `dot`; elke engine-doorloop verliest ze |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` en `genPorts` van fdp ordenen knopen op `ND_id` (`eb0eda57c`, upstream 2879) | 10 rijen op 7 id's, alle orakel-niet-deterministisch bij 16.1.2 en nu deterministisch. `1652`, `2108`, `2371` en `2475_2` slagen; `2475_1` wijkt af door solverdrift; op `json` is `share-b124` conformant en `tree-doc-infosrc-plugins` geaccepteerd. De port ordent al op aanmaak, zoals 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | verzadiging van gewicht in `basic_merge` (#359: geport, met de rest van `basic_merge` en `merge_oneway`. Een graaf waarvan de samengevoegde gewichten boven INT_MAX uitkwamen, wierp en wordt nu getekend. De andere gewichtssommen slaan om zoals die van native sinds [#403](https://github.com/knowvah/dot-engine/issues/403): `merge_chain`, de factor `group` en de `merge` van newrank. Een som die omslaat naar een negatief gewicht werpt de fout van de 32-bitsgrens, waar native crasht of met 1 eindigt; zie [#397](https://github.com/knowvah/dot-engine/issues/397)); tekstbewerkingen van `_background`; ge-escapete backslashes in `parseString` (#361: het parsen is geport, met [#330](https://github.com/knowvah/dot-engine/issues/330); de tekstbewerkingen die het aan `_background` levert, worden pas met #360 getekend); `pack` leest `sortv` als zonder teken (#365: geport. Een negatieve `sortv` slaat nu om en sorteert zijn component als laatste, zoals native doet; de port las hem vroeger als 0 en sorteerde hem als eerste. Het lezen volgt de libc van macOS, die hooguit 512 tekens van het getal leest en glibc niet, dus een op Linux gebouwd orakel leest een langere `sortv` anders. De componenten van dot krijgen alleen een `sortv` uit een `_cc_<n>`-subgraaf van de gebruiker, die de port nog niet hergebruikt, [#349](https://github.com/knowvah/dot-engine/issues/349)) | geen in de corpusdoorlopen of de goldens | `dot`; xdot; xdot; `pack` |

### Invoeren van 16.1.3 {#inputs-16-1-3}

Graphviz 16.1.3 voegt zeven invoeren toe: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` en `xdot_slash_span`. Ze stonden in quarantaine als `pending-input` totdat
[#357](https://github.com/knowvah/dot-engine/issues/357) ze toeliet, met `2760` (vorige
sectie).

- **Conform op `dot`:** zes ervan en `2760` zijn gelijk aan de gepatchte native 16.1.3 op
  svg, xdot, `-Tdot`, `plain`, `json` en de imagemap.
  - `2753` en `2754` zijn twee keer dezelfde invoer: `flat_edges` met `nslimit1=0`.
  - `2880` gebruikt `splines=ortho`.
  - `xdot_span` en `xdot_slash_span` tekenen aan geen van beide kanten een
    `T`-bewerking. De tweede stap van upstream voor `xdot_slash_span` (`neato -n1`) wacht
    op [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` op `dot`:** native eindigt met 1 zonder uitvoer. De exit komt uit de
  bibliotheek, niet uit de renderskip van de opdracht `dot` (volgende sectie):
  `lib/common/ns.c:x_cutval` meldt `Error: overflow when computing edge weight sum` en
  stopt. De port drukt dezelfde regel af en werpt een `RenderError`
  (`src/layout/dot/ns-range.ts:cutvalOverflow`). Zijn surveyrij luidt dus `oracle-error`.
- **Andere engines:** op de zeven andere engines zijn alle acht id's gelijk aan native op
  dezelfde zes formaten, behalve deze:

| id's | engine | verschil | oorzaak | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | de driehoek is in een andere oriëntatie getekend | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` in `spring_electrical_embedding` rondt een bijna-gelijkstand anders af in de libm van macOS en de `pow` van de port; `pcp_rotate` maakt van de drift een rotatie | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | posities driften hooguit 0,037 pt | A1, dezelfde bijna-gelijkstand van `pow` | [#257](https://github.com/knowvah/dot-engine/issues/257) |

De acht id's hebben nog geen rijen in de survey of de doorlopen. Ze komen in de survey en de
doorlopen bij de volgende volledige uitvoering van de maintainer. De classificatie staat in
`plans/issue-357-corpus-1613-inputs/classification.md`.

## Renderskip van 16.1.2 (in afwachting van #299) {#render-skip-16-1-2}

Graphviz 16.1.3 behoudt de skip; de aantallen in deze sectie zijn die van 16.1.3.

Sinds graphviz 16.1.2 rendert de opdracht `dot` niet wanneer de lay-out een fout meldde
(upstream-commit `19b33b581`, `cmd/dot/dot.c:main`): ze eindigt met 1 en schrijft niets.
Graphviz 16.1.1 eindigde ook met 1, maar schreef het half uitgelegde document. De port
rendert deze invoeren nog steeds, zoals 16.1.1 deed.

De maintainer heeft over [#299](https://github.com/knowvah/dot-engine/issues/299) beslist:
niet geport. Bij een lay-outfout (`agerr` op foutniveau) schrijft de native `dot` 16.1.2
niets en eindigt met 1. De port rendert de tekening en meldt de fout via `console.error`,
of aan een met `agseterrf` ingestelde handler, zoals `gvLayout` gevolgd door `gvRender` van
libgvc doet. Een tekening die na een gemelde fout is gerenderd, komt uit een lay-out die
halverwege is mislukt, dus ze kan onvolledig zijn.

Een programma dat de skip van `dot` wil, kan die uit de foutmelding opbouwen: installeer
een handler met `agseterrf`, render, herstel de vorige handler (de aanroep geeft die
terug), en gooi de tekening weg wanneer de handler het stuk `"Error"` heeft ontvangen. Elk
bericht bereikt de handler in stukken: het niveau (`"Error"` of `"Warning"`), dan `": "`,
dan de tekst. De handler geldt voor het hele proces, niet per render, en vervangt de
console: zonder handler gaan fouten naar `console.error` en waarschuwingen naar
`console.warn`.

- De upstream-wijziging zit in de opdracht, niet in de bibliotheek. In
  `cmd/dot/dot.c:main` (regels 70-77 bij 16.1.2) roept de lus over de invoergrafen
  `agreseterrors()` aan na `gvLayoutJobs` en roept `gvRenderJobs` alleen aan wanneer die 0
  teruggeeft. De tak `-P` (`gvPluginsGraph`, regels 61-63) berekent nog steeds de lay-out
  en rendert zonder de controle.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) geeft het hoogste foutniveau terug dat
  `agerr` sinds de laatste reset zag en wist het, dus een waarschuwing slaat het renderen
  niet over en een fout wel.
- Geen bibliotheekfunctie roept `agreseterrors` aan. Bij 16.1.2 zijn de aanroepers `dot`
  (`cmd/dot/dot.c:71` en `:75`) en de Qt-GUI `gvedit` (`cmd/gvedit/csettings.cpp:405`),
  twee programma’s.
- Een programma dat tegen libgvc linkt en `gvLayout` en daarna `gvRender` aanroept, krijgt
  dus na een lay-outfout nog steeds de tekening. De port is een bibliotheek en doet wat
  libgvc doet.

De probe is `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| build | exit | uitvoer | foutmelding |
|---|---|---|---|
| native `dot` 16.1.2 gepatcht, `-Tsvg` | 1 | 0 bytes | stderr `Error: ordering 'bogus' not recognized.` |
| native `dot` 16.1.1 gepatcht, `-Tsvg` | 1 | 1306 bytes | dezelfde regel |
| port, `renderSvg(src, 'dot')` | n/a | 1294 bytes, 2 knopen | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port, met een door `agseterrf` ingestelde handler | n/a | de tekening | de handler ontvangt `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Zonder native document valt er niets te vergelijken, dus elke rij hieronder is een
orakelfout, geen afwijking en geen geaccepteerde delta. Niet elke `oracle-error`-rij is
een renderskip: de native exit van `2750` komt uit de bibliotheek
([invoeren van 16.1.3](#inputs-16-1-3)), dus die staat niet in deze tabel.

**`dot`-survey, 26 id's**, naar de eerste fout die de lay-out meldt. 25 zaten bij 16.1.1 in
de survey (alle conform behalve `2781` en `2781_1`, die structural matches waren). De
andere 1 werd toegelaten door
[#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. De herhaling van de
survey bij 16.1.3 legt die vast als orakelfout.

| eerste fout | id's |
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

Vier andere id's, `1581`, `2761`, `2761_1` en `2825`, stonden in de tabel
(`install_in_rank`, en `rebuild_vlists: lead is null for rank 1`) totdat het gepatchte
orakel graphviz!5195 opnam ([U2](#u2)). Native rendert ze nu alle vier, en de port is er
sinds [#376](https://github.com/knowvah/dot-engine/issues/376) gelijk aan. Hun surveyrijen
blijven orakelfouten tot de volgende volledige survey. Op `2761` en `2761_1` wierp de port
vroeger, omdat de lay-out van een ingepakt component een mislukte stap van de
kruisingsminimalisatie negeert ([#235](https://github.com/knowvah/dot-engine/issues/235)).
Dat hiaat staat nog open in de code, maar geen bekende invoer bereikt het nog.

Twee andere id's, `1328` en `2745`, stonden in de rij `trouble in init_rank` totdat het
gepatchte orakel graphviz!5211 opnam ([U3](#u3)). Native rendert beide nu, met een
waarschuwing, en de port is er sinds
[#377](https://github.com/knowvah/dot-engine/issues/377) gelijk aan. Hun surveyrijen
blijven orakelfouten tot de volgende volledige survey.

Vier andere id's, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` en `tree-graphs-directed-structs`, stonden in de rij
`Pshortestpath failed` totdat het gepatchte orakel graphviz!5265 opnam ([U12](#u12)).
Native routeert hun record-port-kant nu, en de port is er sinds
[#450](https://github.com/knowvah/dot-engine/issues/450) gelijk aan. Hun surveyrijen
blijven orakelfouten tot de volgende volledige survey. `1332` en `2470` falen nog steeds,
aan beide kanten: eerst komt `triangulation failed`, en de tot dan gemaakte driehoeken
liggen 9,8 en 450 pt van het eindpunt.

Sinds [#302](https://github.com/knowvah/dot-engine/issues/302) meldt de port de
`in routesplines, Proutespline failed` en `lost 00 1 edge` van `2746` zoals native, en
schrijft nog steeds een document waar native er geen schrijft (de renderskip, niet geport,
[#299](https://github.com/knowvah/dot-engine/issues/299)); de test is
`src/layout/dot/proutespline-fail-2746.test.ts`.

Vijf andere id's, `1879`, `2619`, `2821_0`, `2821_1` en `2821_2`, stonden in de
afbeeldingsrij tot [#314](https://github.com/knowvah/dot-engine/issues/314): het
testharnas draaide native vanuit de repositorywortel, waar de afbeeldingen die hun invoer
noemt niet worden gevonden. Native draait nu vanuit de corpuswortel, zoals de testsuite
van upstream, en de port-workers bepalen de afmetingen van afbeeldingen zoals native
(`test/corpus/corpus-image-sizer.ts`). De herhaling van de survey bij 16.1.3 vond alle vijf
conform, en ze kwamen terug in elke doorloop.

**Elke andere doorloop.** De doorlopen `-Tdot`, xdot, `json`, imagemap en `plain` en alle
zeven enginedoorlopen nemen hun id's uit de conformant-verzameling van de survey. Van de 29
surveyde id's die bij 16.1.2 niet meer renderden (de 25 hierboven, en `1328`, `1581`,
`2825` en `graphs-structs`, die weer renderen), zaten er 16 in die verzameling, dus die 16
worden niet meer doorlopen op enige engine of enig formaat: `1213-1`, `1213-2`, `1323`,
`1323_1`, `1328`, `1332`, `1581`, `1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`,
`2796`, `2825` en `graphs-structs`. Hun geaccepteerde vermeldingen in de registers per
engine zijn ingetrokken. De meeste ervan renderen native nog op de andere engines (89 van
de 112 paren van id en engine), dus de engines verliezen dekking die ze zouden kunnen
behouden.
`1879` en `2619` ontbraken ook in de doorlopen tot #314, en kwamen terug bij de herhaling
van 16.1.3; `1328`, `1581`, `2825` en `graphs-structs` komen terug bij de volgende
volledige survey.

**Op de engine zelf, 5 id's** (xdot-, `json`-, imagemap- en `plain`-rijen, alle geslaagd
bij 16.1.1):

| engine | id's | fout |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (de port drukt deze nog niet af, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

De orakelfoutregisters labelen deze vijf `native-crash`, omdat de classificeerder geen
andere klasse heeft voor „elke poging mislukt”; native eindigt met 1 zonder uitvoer en
crasht niet.

**Goldens, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` en
`pt-issue-31-zuduxu` behouden hun graphviz 16.1.1-referentie, omdat 16.1.2 en 16.1.3
er geen schrijven (`test/golden/inputs/PROVENANCE.md`).

## Gevolgde long tail (`dot`-attributen & randgevallen) {#tracked-long-tail-dot-attribute-edge-case}

Bij **standaardwaarden** komt de `dot`-engine met de C-binary overeen binnen een strakke deterministische
tolerantie op het golden-corpus (het oordeel `conformant`; zie de opmerking bovenaan).
De resterende verschillen zijn de **long tail van attributen en
randgevallen** — het historisch moeilijke deel van elke Graphviz-port. Anders dan de
geaccepteerde afwijkingen hierboven *worden* deze gedicht; ze worden live gevolgd, met
aantallen, in
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Categorie | Wat verschilt |
|---|---|
| **path-structure** | Splineroutering van kanten in specifieke configuraties (bijv. sommige gevallen met platte kanten en dichte corridors). |
| **element-count** | Een functie die in bepaalde grafen meer/minder SVG-elementen uitgeeft dan C. |
| **color-stroke** | Verschillen in de uitvoer van lijn/vulling bij specifieke stijlattributen. |
| **parser-gap** | Een klein aantal DOT-invoeren die de parser nog niet volledig accepteert. |

Als uw graaf alleen gangbare attributen en de `dot`-engine gebruikt, bevindt u zich vrijwel
zeker op het pad van overeenkomst binnen de deterministische tolerantie. Als een lay-out er verkeerd uitziet, controleer dan `PARITY-dot.md` voor
die invoerklasse — het is waarschijnlijk een gevolgd punt met een door het orakel vastgepinde oplossingsmissie,
geen onbekende.

> **Opmerking over door labels bepaalde gevallen.** De klasse tekstmeting (A2) is gesloten —
> geen enkele `dot`-graaf wordt er nog onder geaccepteerd. Een graaf die vandaag op
> structural-match staat, is een gevolgd hiaat, geen lettertypemetriekverschil.

### Pijlpunten van tegengestelde kanten bij `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Wanneer `concentrate=true` een antiparallel paar (`A->B; B->A`) samenvoegt tot één
overblijvende kant, moet die kant aan **beide** uiteinden een pijlpunt tekenen. Dit is nu
geport (de tak `conc_opp_flag` van `arrow_flags`; zie
`src/common/splines-clip.ts:arrowFlags`), zodat `graphs-b135`, `167` en `2087`
overeenkomen (de ontbrekende-pijlpunt-afwijking van `element-count` en haar bijwerking op de niet-geclipte spline
`@d` zijn beide verdwenen).

Sommige concentrate-grafen **behouden een afzonderlijk, reeds bestaand restverschil** dat de
pijlpuntcorrectie **niet** verhelpt — het is een verschil in **x-coördinaat** van knopen
(x-netwerksimplex / kompas-port), geen pijlpuntdefect:

- **`graphs-b15`, `graphs-b69`** — de grote record-/cluster-„liftschacht”-grafen.
  Concentrate wordt geactiveerd en voegt correct samen; het restverschil is een knoop-x-verschil van ~1pt
  dat uitgroeit tot een verschil in `element-count`/spline-`@d`. De pijlpuntuitvoer
  zelf is nu correct (b69 krijgt zijn ontbrekende pijlpuntpolygonen). Zie
  de agentnotitie `b69-concentrate-undermerge` voor de grondoorzaak in de x-coördinaat.
- **`1453`** — wijkt nog steeds af door een `element-count`-oorzaak op het hoogste niveau die los staat
  van de pijlpunt van conc_opp_flag.
- **`2825`** — afwijkend ten tijde van deze pijlpuntcorrectie door een `element-count`-
  oorzaak op het hoogste niveau die los staat van conc_opp_flag (er wordt daar geen samenvoeging van een tegengesteld paar
  getriggerd); inmiddels gesloten door de missie fix-2825-rebuild-vlists,
  zie A4 hierboven. Het krijgt sinds #376 zonder fout een lay-out.

Dit zijn gevolgde x-coördinaat-/structurele punten, **geen** pijlpuntbugs.

### Hiaten in de lay-outgetrouwheid uit de fidelity-missie 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

De fidelity-missie 2.0 liet niet-geporte attribuutwaarden luid falen (zie de
`UNSUPPORTED_FEATURE`-tabel in
[Fouten en uitzonderingen](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Ze liet het volgende achter, vastgelegd in `plans/v2-fidelity/decision-journal.md`.

**Luid.** Alleen `label_scheme=1` en `3` van sfdp met `overlap=prism` of `false`, waarop
native crasht ([hieronder](#native-crashes-port-gaps)).

**Bekende hiaten, nog steeds stil.** De port rendert deze zonder fout en
wijkt af van native Graphviz. Gevonden door de missie `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); geen geaccepteerde afwijkingen.

- **De waarschuwing „Unrecognized overlap value” van `getAdjustMode` wordt niet uitgegeven.**
- **Geroteerde polygoonhoekpunten kunnen in de laatste bits van native afwijken
  (onherleidbaar: wiskundebibliotheek van de host).** `poly_init` oriënteert elk hoekpunt met
  `atan2`, `hypot`, `sin` en `cos`. Bij bit-identieke invoer geven macOS-libm en
  V8 verschillende laatste bits terug (bijv. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` bij het volgende hoekpunt:
  libm `…fffd`, V8 `…fffe`), zodat een box met `orientation=20` hoekpunt-y
  `-18` krijgt in de port en `-17.999999999999996` native. Native Graphviz zelf
  varieert met de libm van het platform, en een browser kan die niet aanroepen. De eigen
  rekenkunde van de port komt met C overeen (volgorde van `RADIANS` vastgelegd; 776 van 1664 getrokken hoekpunt-
  coördinaten zijn bit-identiek, de rest verschilt uitsluitend via libm). Effect:
  oordelen van `polyOverlap` bij exacte aanraking kunnen omslaan; met native hoekpunten komt elk
  oordeel overeen.
- **sfdp kan op macOS van native afwijken (onherleidbaar: libm-`pow` van de host).**
  Gediagnosticeerd met een geïnstrumenteerde native sfdp: posities blijven bit-identiek
  tot één afstotende-krachtterm, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, dus `pow(x, 2)`), 1 ulp minder teruggeeft dan `x*x` van macOS-libm
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, correct afgerond
  `…396`; macOS `pow(v, 2) != v*v` voor 20 van 16201 getrokken `v`). Dat verandert
  de `Fnorm` van de iteratie in het laatste bit; de adaptieve afkoeling van sfdp versterkt dat
  tot een andere (vaak gespiegelde) lay-out. De `armPow` van de port is de
  `pow` van ARM's optimized-routines (glibc ≥ 2.28), d.w.z. wat Linux-Graphviz berekent;
  het macOS-orakel is de uitzondering. Uitgesloten: seeding (expliciete `start=`-waarden
  komen overeen), `pcp_rotate` (dezelfde invoer geeft dezelfde uitvoer), posities en de
  aantrekkende term (bit-identiek). Voorbeeld: een alleenstaande driehoek `a--b; a--c; b--c`
  bij de standaard-seed.
- **fdp kan via libm-`cos`/`sin` van de host van native afwijken.** fdp volgt
  Graphviz na 15.0.0 (afstoting op hypot-afstand, `Mlimit`), met de `hypot` van
  de host-libm bit voor bit nagebootst (`src/common/libm-hypot.ts`, 0
  afwijkingen op 400k steekproeven). `atan2` op de clusterpoortplaatsen
  (`layout.c:getEdgeList`, `tlayout.c:initPositions`) wordt correct afgerond
  berekend (`src/common/libm-atan2.ts`, 0 missers op 100k steekproeven); dat
  komt overeen met de macOS-libm, behalve bij de zeldzame invoer waarop macOS
  niet correct afrondt (ongeveer 0,4% van willekeurige invoer; `windows-KW91` en
  `share-b106` treffen er een). De `conc_slope` van dot (`splines.c`, bij
  `concentrate=true`; in de port `concSlope`) roept sinds
  [#370](https://github.com/knowvah/dot-engine/issues/370) hetzelfde model aan
  voor zijn vier `atan2`-aanroepen; elke andere `atan2`-aanroep gebruikt
  `Math.atan2`. `cos`/`sin` bij de poortplaatsing
  (`T_Wd * cos(alpha)`) worden niet gemodelleerd (uitspraak op #209), en een
  verschil van 1 ulp daar tussen de macOS-libm en V8's `Math.cos`/`Math.sin`
  verschuift de lay-out nog steeds: op macOS ligt `cos(-2.3840764867756761)` 1
  ulp naast de waarde van V8, en de krachtenlus van fdp versterkt dat tot
  ongeveer 3 inch. De golden-invoer `parallel-cluster-ldbxtried` en de
  corpusrijen `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`,
  `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`,
  `tree-doc-infosrc-plugins` en `tree-doc-dotguide-compound` (één cluster-`bb`
  1.6e-14 verschoven) wijken alleen daardoor af: met de waarden van macOS
  ingevoegd zijn ze gelijk aan native (graphviz 16.1.3).
- **VPSC-gelijkstanden volgen aanmaakvolgorde, niet heap-adres.** Native `IncVPSC::splitBlocks` doorloopt een op heap-adres gesorteerde `std::set<Block*>` terwijl het er elementen in invoegt, en `CmpNodePos` beslist gelijke posities op adres, dus de native uitvoer voor `overlap=vpsc|ipsep` en beperkte `mode=ipsep` varieert van run tot run bij gelijke posities (één geval gaf 21 verschillende resultaten in 300 runs). De port ordent gelijkstanden op aanmaakvolgorde en bezoekt altijd nieuwe blokken, dus zijn uitvoer is deterministisch. Gelijkstanden van sweep-gebeurtenissen volgen libc++: de port bevat een port van de `std::sort` ervan, dus de volgorde bij gelijkstand komt overeen met native. Ze komt overeen met een gesamplede native run in de gecontroleerde gelijkstandgevallen. Het geval met 40 knopen (`dir1 n40`), dat eerder met geen van 29 gesamplede native resultaten overeenkwam, is verklaard: in 332 native runs gaf de `libvpsc.a` van het orakel 17 verschillende uitvoeren, terwijl een native kopie die alleen `Blocks` op aanmaakindex ordent er 1 gaf in 332, en de port is er bit voor bit aan gelijk. De adresvolgorde van blokken is in dat geval het hele verschil; de bewering is alleen gemeten op `dir1 n40` (vervolgpunt 110).

### `dim`, `dimen` en `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato en sfdp leggen in elke modus uit in `dim` dimensies, begrensd op `MAXDIM` (10) van C. `dim=3` alleen legt uit in 3-D maar schrijft 2 coördinaten; `dimen=3` alleen zet `dim` op 3 en schrijft 3; `dim=11 dimen=11` schrijft 10. De z-coördinaat is alleen beschikbaar via de attributen `pos` en `z`; `getLayout` is ongewijzigd. fdp, circo, twopi, osage en patchwork blijven 2-D, zoals C afdwingt. `mode=hier` boven 2-D start vanuit een (`dim`-1)-D-layout via `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), dat is geport; een `mode=hier`-graaf zonder gerichte kant of zonder hiërarchie wordt nu gerenderd in plaats van een fout te geven. `mode=major start=self` geeft nog steeds een fout. De rendererstap `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) is niet geport: hij vraagt een apparaat dat z tekent, en hier doet geen enkel apparaat dat.

### Native crashes en variatie door heapadressen (deel 10) {#native-crashes-and-heap-address-variation-part-10}

Elk punt zegt wat native doet en wat de port doet.

- **`mode=hier dim=3` met `len=0.001`.** Native sterft door een signaal: 3 van 8 runs bij 19 knopen (SIGBUS) en 8 van 8 bij 27 knopen (SIGBUS, SIGSEGV, SIGTRAP). De stack is `mfm_alloc` onder `stress_majorization_kD_mkernel`, wat heapcorruptie toont; de exacte plek is niet bewezen. De port rendert, en waar native overleeft (19 knopen, 5 van 8 runs) is hij byte-gelijk.
- **De tweede layouts van fdp op één graaf variëren in native met heapadressen.** `deriveGraph` en `genPorts` vergelijken knoopwijzers (`lib/fdpgen/layout.c:466,501,637`). Over elk 12 native runs valt render 2 van `graphs-fdp` als `plain` in 2 klassen (1 en 11 runs) en `1581` als `dot` in 2 klassen (8 en 4 runs); de port is byte-gelijk aan de klasse van 1 run van `plain` en binnen 5e-13 van de klasse van 4 runs van `dot`. Een native build met die drie vergelijkingen op `ND_id` herhaalt 8 van 8 en is bij `plain` byte-gelijk aan de port. Een keuze alleen van de port: het native `attach_attrs` eindigt met `undoClusterEdges` (`lib/common/output.c:403-404`). De `json`- en `json0`-schrijvers van de port maken de proxy's ongedaan voordat ze schrijven, zoals C doet; de `dot`- en `xdot`-schrijvers lezen de `__0:`-proxy's, dus voor hen vindt het ongedaan maken plaats bij de volgende layout, niet bij het renderen. Fork-issue: https://gitlab.com/knowvah/graphviz/-/work_items/4 (branch `fix/fdp-pointer-compare`).
- **neato op een subgraaf.** Native eindigde met 139 bij het uitleggen van beide subgrafen van de ene geteste graaf, een gewone subgraaf en een cluster. De port geeft uitvoer terug.
- **`sep` of `esep` zonder getal.** Bij een lege waarde, spaties of een losse `+` geeft
  `sscanf` EOF terug, wat `parseFactor` (`lib/neatogen/adjust.c:1019`) als succes opvat:
  native gaat verder met twee niet-geïnitialiseerde getallen. De port leest geen marge
  uit het attribuut, dus geldt de standaardmarge.

### Native crashes en hangs in de porteringen van 2026-12 {#native-crashes-port-gaps}

- **`label_scheme=1` of `3` met `overlap=prism` of `false` (sfdp).** Native crasht bij elke
  run: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`) laat `x00` voor deze schema’s
  null, en `StressMajorizationSmoother_smooth` leest het. De port werpt
  `UNSUPPORTED_FEATURE`. De schema’s `2` en `4` renderen, maar native zelf varieerde op
  sommige grafen van run tot run toen het voor het laatst werd gemeten, met GTS
  ([U13](#u13)).
- **`splines=compound` met een kant die binnen een andere knoop begint (fdp).** Native
  stopt nooit: `Pobspath` (`lib/pathplan/cvt.c`) loopt terug vanaf een knoop zonder
  voorganger en leest `dad[-1]`. De port beëindigt die terugloop en tekent de kant.
- **Kantgewichten waarvan de snedewaarden boven 2147483647 uitkomen (dot).** Native telt
  snedewaarden op in een `int` (`treeupdate`, `lib/common/ns.c`). Wanneer zo’n som
  omslaat, blijft native vaak eindeloos lussen of crasht. De port houdt de exacte som aan
  en tekent de graaf. Waar native er ook een tekent, waren de twee gelijk
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` met kantlabels onder `neato -n2` of `-n3`.** Native leest labeltekst die het
  al heeft vrijgegeven, en crasht. De port behoudt de labels.

### Resultaten van deel 11

- **Lange strings in `xdot`- en `dot`-uitvoer (gesloten).** Native breekt een waarde tussen aanhalingstekens af met een afsluitende backslash na 128 kolommen, of na de `linelength` van de hoofdgraaf als die 0 of minstens 60 is (`lib/cgraph/write.c:160-195,670-677`). De port breekt `_draw_`-familiestrings nu op dezelfde manier af, byte-gelijk aan native.
- **fdp `json` en `json0` met randen naar clusters (gesloten).** Native maakt de clusterrand-proxy's ongedaan voordat json wordt geschreven (`lib/common/output.c:403`); de port drukte de `__0:`-proxy's af en maakt ze nu eerst ongedaan. Native 16.1.1 fdp eindigde met 139 op `2717` in elk formaat; 16.1.2 rendert het, en sinds [#303](https://github.com/knowvah/dot-engine/issues/303) is de `json` van de port gelijk aan de meerderheidslay-out van native (de `2717` van native varieerde bij 16.1.2 tussen twee; 16.1.3 geeft alleen die ene).
- **2-D `mode=sgd` (geaccepteerd, A1).** De port modelleert macOS' libm `hypot` op `lib/neatogen/sgd.c:223` met `src/common/libm-hypot.ts`. De layout wijkt nog steeds van native af in het laatste bit van `exp` (`sgd.c:216`), met maximaal 0,01 punt op de geteste graaf. Een macOS-model van `exp` is niet gepland (#133, PR 119). Wanneer de twee knopen van een term samenvallen, is de lay-out NaN, net als die van native ([#208](https://github.com/knowvah/dot-engine/issues/208); zie [A6b](#a6b-degenerate-nan-layout)).
- **Een subgraaf gerenderd vóór zijn wortel, bij fdp en osage (gesloten).** Native drukt opgeslagen attribuutwaarden af (een latere render behoudt `_draw_`, `_ldraw_` en `xdotversion` van een eerdere), drukt `inf` en `nan` af zoals de printf van C en test de splinebox van elke rand tegen de paginaclip (`edge_in_box`, `lib/common/emit.c:2692`). De port doet nu alle drie en evenaart native, behalve één bounding-boxwaarde van een cluster bij fdp's eigen drift (1.6e-11 tegen -3.3e-11). Native fdp varieert zelf met heapadressen (`lib/fdpgen/layout.c:466,501,637`), ook bij de eerste render van `graphs-fdp`, dus de vergelijking gebruikt native zonder die vergelijkingen. Als neveneffect krijgt `1581` als svg twee lege `<g id="edgeN">`-groepen voor gelabelde zelflussen, zoals native.

---

## Bewust niet geport (niet-doelen) {#intentionally-not-ported-non-goals}

Dit zijn bewuste scope-afbakeningen, geen bugs. De bibliotheek richt zich op **SVG**
(plus de tussenliggende tekstformaten `json` / `xdot` / `dot` / `plain` / imagemap).

- **Andere uitvoerformaten.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  en GUI-/interactieve backends vallen buiten de scope. Gebruik de SVG-uitvoer en converteer
  verderop als u een raster nodig hebt.
- **`page=`-paginering voor SVG.** Native `dot` pagineert SVG ook niet (het
  SVG-device zet geen pagineringsvlag), dus `page=` doet op dit pad in beide
  implementaties niets — hier alleen gedocumenteerd omdat het een veelvoorkomend
  punt van verwarring is.
- **`gvpr`** (de scripttaal voor graafverwerking) — buiten de scope.
- **C++-gemaksomhulsels** (`cgraph++`, `gvc++`) — de C-API wordt eerst
  geport; een idiomatische TypeScript-gemakslaag zou, indien gewenst, een
  apart pakket zijn.
- **`fontnames=svg|ps` bij tekstmeting in de browser.** In een browser bouwt de
  canvas-meter zijn lettertype op uit de `fontnames=native`-familielijst van de PostScript-alias
  (`Times-Roman` → `Times, serif`), hetzelfde
  lettertype dat de SVG-uitvoerder standaard rendert. `TextMeasurer` heeft geen grafencontext,
  dus grafen die `fontnames=svg` of `fontnames=ps` zetten, worden gemeten
  tegen de native lijst terwijl de SVG de svg/ps-familie noemt. Aliasgewichten
  die CSS niet definieert (`book`, `demi`, `light`, `medium`, `roman`)
  worden letterlijk uitgegeven, zoals in C; browsers negeren ze en renderen het normale
  gewicht, en de meter meet het normale gewicht om daarbij aan te sluiten. Node-uitvoer wordt
  niet beïnvloed (die gebruikt de canvas-meter nooit).
- **Invoer met meerdere grafen en de `NULL` bij lege invoer.** `parse` en `renderSvg`
  lezen één DOT-string zoals `agmemread` van cgraph dat doet. Na de sluitaccolade van de
  eerste graaf roept `endgraph` (`lib/cgraph/grammar.y`) `aglexeof`
  (`lib/cgraph/scan.l`) aan, dat een einde-bestandstoken terugduwt, zodat na die
  accolade niets meer wordt gelext: afsluitende tekst, onafgesloten strings of
  commentaar en verdere grafen worden zonder fout of waarschuwing genegeerd. De
  `dot`-CLI roept in plaats daarvan opnieuw `agread` aan en rendert elke graaf in een
  bestand, zodat een bestand met twee grafen daar twee SVG-documenten oplevert en hier
  één (de render van de port komt overeen met het eerste document van de CLI op de
  corpusbestanden met meerdere grafen `1845`, `2835` en `graphs-multi`, die in
  quarantaine blijven). Splits de bron en roep `renderSvg` één keer per graaf aan om
  meerdere grafen te renderen. Bij lege invoer of invoer met alleen commentaar geeft
  `agmemread` `NULL` terug en print de CLI niets; `parse` geeft in plaats daarvan een
  lege ongerichte graaf terug en `renderSvg` rendert die, omdat de API per aanroep één
  `Graph` en één SVG teruggeeft.
- **Het renderen overslaan na een lay-outfout.** Sinds graphviz 16.1.2 schrijft de opdracht
  `dot` niets en eindigt ze met 1 wanneer de lay-out een fout meldt. Geen
  bibliotheekfunctie doet dit, dus de port rendert zoals `gvLayout` en `gvRender` van
  libgvc en meldt de fout via `console.error` of `agseterrf`
  ([16.1.2-renderskip](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Native-only mechanismen** vervangen door browserveilige equivalenten: dynamisch
  laden van plug-ins (`dlopen`) is vervangen door statische registratie van engines/renderers;
  bestandsleesacties (lettertypen, afbeeldingen, configuratie) zijn vervangen door door de aanroeper geleverde
  callbacks (bijv. `setImageSizer`). Het gedrag blijft behouden; het mechanisme verschilt.

- **Afbeeldingstype en `imagepath`-waarschuwingen.** Een afbeelding die alleen via `setImageSizer` bekend is (zonder resolver-bytes) heeft geen type en drukt dus de waarschuwing `No loadimage plugin` niet af; native leest het bestand altijd en kent het type dus altijd. `GV_FILE_PATH` en `SERVER_NAME` worden niet gehonoreerd, en de host wordt nooit om de `<dir>/<name>`-naam van `imagepath` gevraagd.

---

## Een afwijking melden {#reporting-a-divergence}

Als u uitvoer vindt die van C verschilt en **geen** geaccepteerde afwijking hierboven is,
niet in `PARITY-dot.md` staat en geen niet-doel is, dan is dat een bug die het melden waard is — de C-
broncode is de specificatie, en niet-vermelde afwijkingen worden behandeld als defecten, niet als
geaccepteerd gedrag.
