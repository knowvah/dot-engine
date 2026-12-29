---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kendte afvigelser fra C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine sigter mod den størst mulige troskab mod den kanoniske
C-implementering. C-kildekoden er specifikationen; en forskel, der ikke er anført,
behandles som en fejl, ikke som accepteret adfærd.

> **Hvad „match“ betyder her.** Korpussets paritetsdom `conformant`
> er en **stram deterministisk tolerance**, *ikke* bogstavelig byte-for-byte-lighed
> i SVG: numeriske koordinater og stier skal stemme inden for **±0.01**, og alt
> ikke-numerisk indhold (tags, farver, tekst) skal være nøjagtigt ens
> (`compareSvg(…, 'deterministic')`). Overalt i dette dokument henviser „match“ og
> „conformant“ til denne tolerancedom. Fuld definition:
> [Overensstemmelse](./conformance.md).

Hvor outputtet *afviger*, falder det i præcis én af fire klasser:

1. **Accepterede afvigelser** — forskelle, vi har undersøgt, forstår helt ned til
   årsagen og **bevidst har valgt ikke at gøre conformant**. Hver af dem er afgrænset,
   karakteriseret og begrundet nedenfor. De er ikke fejl og bliver ikke
   „rettet“ uden en specifik, særskilt afgrænset grund.
2. **Sporet lang hale** — kendte huller, som *vil* blive lukket, hver med en
   orakel-forankret rettelse. De føres med aktuelle tal i
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Ikke-mål** — bevidste afgrænsninger af omfanget (formater og mekanismer, vi
   aldrig har haft til hensigt at gengive).
4. **Medtagne upstream-rettelser (U-serien)** — en upstream-defekt i oraklet, som vi
   har rettet og oprettet som en graphviz merge request. Orakelbuildet medtager
   rettelsen som en patch, så porten og oraklet er enige. Se
   [Medtagne upstream-rettelser](#u-series).

De autoritative, løbende opdaterede optegnelser er
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(paritets-dashboard pr. input mod den native `dot`) og
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(opgørelse over portstatus på algoritmeniveau).

Den **maskinlæsbare** sandhedskilde for, hvilke grafer der er *accepteret* (klasse 1
nedenfor), er
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Værktøjerne forbinder den ved rapporttidspunktet: `PARITY-dot.md` adskiller **accepterede
afvigelser** fra den **sporede** efterslæbskø, og regel-gaten henter sin
tilladelsesliste derfra. Prosaafsnittene nedenfor forklarer hver post (A1 er aktiv;
A2, A3, A6b og A8 er lukkede og bevaret som historik; A10 har ingen aktiv post, siden graphviz 16.1.3 tog
dets id'er ud af kørslerne). To CI-tests forhindrer, at denne liste stille
rådner op: `accepted-divergences.test.ts` sikrer, at hver accepteret graf stadig
afviger, og `registry-staleness.test.ts` fejler, når en post i et register pr.
motor ikke længere stemmer overens med sin committede kørselsrække.

---

## Accepterede afvigelser (vi gør dem bevidst ikke conformant) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Vi accepterer en afvigelse — frem for at jagte byte-paritet — kun, når **alle**
følgende gælder:

- Grundårsagen er en **portabilitetsbegrænsning** (noget, JavaScript-/
  browser-kørselsmiljøet ikke kan gengive nøjagtigt), ikke en logikfejl i porten.
- Forskellen er **umærkelig** og beviseligt **afgrænset**.
- En rettelse ville have en **uforholdsmæssig pris og sprængradius** i forhold til
  gevinsten (typisk: den ville røre en delt primitiv, som hundredvis af
  allerede conformante grafer bruger, med risiko for regressioner for en
  gevinst på en brøkdel af en pixel).

Når vi accepterer en afvigelse, karakteriserer vi den her, så forbrugere aldrig bliver overrasket.
Grafer, der er berørt af en accepteret afvigelse, valideres mod et **strukturelt /
tolerancebaseret** krav i stedet for et bytekrav.

### A1. Kommatals-determinisme (kraftbaserede motorer) {#a1-floating-point-determinism-force-directed-engines}

**Berørt:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (de iterative
fjedermodelmotorer). `dot`-motorens *layout* er **ikke** berørt af denne
iterative models determinisme; de tidligere kommatalsafvigelser i `dot`'s
spline-føring (A3, A8) er lukkede og bevaret nedenfor som historik.

> **Omfang, historisk et ikke-målt forbehold — nu delvist målt.** Den
> **primære SVG-undersøgelse af dot-motoren** (`test/corpus/survey.ts`) er stadig
> **kun dot**: det native orakel kører under `GVBINDIR=/tmp/ghl1613-carried`, som
> kun symlinker plugin'erne `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` gennemløber netop `core dot_layout`
> — der er ingen layoutplugin til `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp`),
> og både orakel og port kaldes med `dot`-motoren. Korpus-id'er
> som `*_neato` / `*_circo` / `root_twopi` er derfor *filnavne*, der er lagt ud med
> `dot` i den undersøgelse, ikke med deres native motor, og A1 matcher **nul**
> grafer dér — ikke fordi motorerne er bevist conformante, men fordi
> netop den undersøgelse aldrig bruger dem.
>
> **Men alle seks A1-motorer har nu deres egen native-motor-undersøgelse**, via
> `test/corpus/engine-walk.ts` + `parity-report.ts` (uafhængig af `GVBINDIR` —
> hver kalder `dot -K <engine> -Txdot` direkte), på to forskellige stringensniveauer,
> dokumenteret hver for sig nedenfor: `circo`/`twopi`/`osage` kører med samme
> **±0.01 deterministiske** tolerance som dot-undersøgelsen med årsagstriage pr. id
> („Accept på motorsporet“ nedenfor); `neato`/`fdp`/`sfdp` kører med en
> løsere **±0.5-karakteriserende** tolerance med tilskrivning pr. id
> („Karakterisering af de iterative motorer“ nedenfor). Aktuelle tal på tværs af motorer:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Karakterisering.** Disse motorer kører iterative numeriske layouts, hvis resultater
afhænger af kommatalsafrunding — specifikt fused multiply-add (FMA) og
`Math.pow`, som kan variere mellem JavaScript-motorer og CPU-arkitekturer. Porten
følger C's operationsrækkefølge, hvor det er muligt (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — fx fastlåser `sfdp` sig til ~6 betydende cifre mod det
native orakel med en matchet PRNG og `fma` — men præcis, koordinatidentisk
gengivelse er **ikke garanteret på tværs af platforme**. Topologien bevares; den
potentielle afvigelse ligger i de fine knudekoordinater.

**Hvorfor accepteret.** Dette er en hård begrænsning ved at køre i JS, ikke et designvalg
— samme familie som de (siden lukkede) `hypot`/FMA-følsomheder i A3/A8. Der er ingen måde at garantere
bit-identiske transcendente/FMA-resultater på tværs af alle målkørselsmiljøer, så et bytekrav
ville være utestbart og ikke blot dyrt. At **vurdere A1** (frem for blot
at tage forbehold) krævede et separat native-motor-paritetsspor — bygget
2026-07-11 som `test/corpus/engine-walk.ts` + `parity-report.ts`, der undersøger hvert
input under sin egen motor i stedet for `dot`. Det ærlige loft for dette arbejde er
at **indsnævre** A1 til „ingen aktiv afvigelse på referenceplatformen“ og aldrig at
fjerne forbeholdet om tværplatform; resultaterne indtil videre (nedenfor) holder sig under
det loft: `circo`/`twopi`/`osage` har hver afdækket og årsagsanalyseret en håndfuld
ægte A1/A9-tilfælde, og `neato`/`fdp`/`sfdp` ligger nu på 100/98,6/69,4%
inden for 0.5pt af native over de 955 elementer (graphviz 16.1.3), hvilket betyder,
at den porterede aritmetik (`fma.ts`, `arm-pow.ts`, matchet PRNG) holder for de
fleste grafer — og hvert afvigende id på universet på 955 elementer er individuelt
tilskrevet ved injektion (solver-drift mod portfejl) i stedet for at blive
efterladt som uanalyseret drift. Se karakteriseringen af de iterative motorer nedenfor.

**Accept på motorsporet: twopi-pilefamilien.** <a id="a1-twopi-arrows-family"></a>
Blokcitatet ovenfor beskriver dot-motorens SVG-undersøgelse, hvor A1 matcher nul
grafer; det separate `twopi` **xdot-motorspor** (`parity-twopi.json`, native
`dot -K twopi -Txdot`-orakel, `test/corpus/engine-walk.ts`) kører *under*
sin native motor og afdækker et konkret, verificeret A1-tilfælde på 9 korpus-id'er:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
og (tilføjet 2026-07-28, nyt i de 905 elementer) søsteren i directed/
`tree-graphs-directed-oldarrows` — hver afviger på én dominerende kant
(`Z->I` eller `i->Z`; 12–64 draw-op-forskelle). Injektions-A/B (beslutningsjournalen, 2026-07-10, indlægget „injection A/B verdicts:
twopi arrows family EXONERATED...“) beviste mekanismen direkte:
at dumpe den native `spline_edges`'s indgangs-`ND_pos` og injicere den i
portens `splineEdgesShifted` giver **fuldt conformant** output på
`graphs-arrows` (`Z->I` bliver byte-identisk med oraklet, samme 7/14-punkts
spline) — så afvigelsen er 100% knudepositionsdrift før føringen ud af
`twopi`'s PRISM-overlapfjernelsessolver, og portens splineføring/-emission
er frikendt. Det synlige symptom på 6 af de 8 id'er er et bezier-punktantal, der
vipper (`unfilled_bezier[ptCount]: 8 vs 14`): `Proutespline`'s tilpassede stykketal
er følsomt over for, hvilken side af en forhindringsgrænse den afdrevne knudeposition
lander på, så en position, der er under én ULP forskellig efter PRISM's iterative
løsning, vipper den tilpassede splines segmentantal (de øvrige 2 id'er,
`graphs-arrowsize`/`nshare-arrows_dot`, viser den samme drift som et mindre
rent positionsdelta uden vip i stykketallet). Accepteret på motorsporniveau
via `test/corpus/accepted-divergences-engines.json`, forbundet i
`PARITY-twopi.md` af `parity-report.ts` — den samme forbindelse, som `accepted.ts` udfører
for dot-sporets `PARITY-dot.md`. Alle ni id'er lyder nu `oracle-nondeterministic`
på twopi's xdot-spor, fordi det native program selv varierer på dem: se afsnittet om
afgørelsen nedenfor.

`oldarrows`-RCA'en (2026-07-28) udpegede det præcise vippested for familiens
punktantalssymptom. Dens `i`–`Z`–`I`-vifte er kollineær på en ringdiameter, og
pathplan `directVis`'s `intersect()` blokerer en sigtelinje, når et forhindringshjørne
ligger „på“ segmentet — hvor `wind()`'s kollinearitetstolerance på 1e-4
får selv en knude 270pt fra segmentet til at tælle som kollineær, og
`inBetween()` (som antager kollinearitet) derefter degenererer til kun at teste
**x-projektionen**: hjørnet blokerer, hvis og kun hvis dets x ligger strengt inden for det
ULP-brede interval mellem de to endepunkters x-koordinater. Hvilken af de to
spejlede radiale kanter, der bøjer, afhænger derfor af sidste-ULP-rækkefølgen af
tre nominelt ens x-værdier fra PRISM's løsning — C bøjer `Z->I`
(knude `i`'s akshjørne lander inden for dens interval), porten bøjer `i->Z`
(knude `I`'s hjørne lander inden for sit eget). At gengive `directVis` offline på
hver sides dumpede forhindringssæt reproducerer hver sides beslutning nøjagtigt,
og at injicere oraklets `ND_pos` før føring i porten giver 0 forskelle
(`attribution-twopi.json`) — føring og emission er byte-tro.

**Det native program gentager disse kanter siden [U13](#u13) (2026-12-26).** Før det
tegnede det native program `Z->I` og `i->Z` på to eller tre måder fra kørsel til kørsel,
fordi GTS ordner kanter efter allokeringsadresse, og twopi's overlapfjernelse
triangulerer gennem `lib/neatogen/overlap.c:call_tri`. De ni id'er lyder derfor
`oracle-nondeterministic` på twopi's xdot-spor, fem af dem ved en fastlåsning i
`test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Nu giver 40 af 40 kørsler
ét output for hvert id. Porten tegner `i->Z`, som det native program gør siden #336, og
fører `Z->I`, hvor det native program tegner den lige: 10, 20 eller 36
draw-op-forskelle, alle på den kant. At injicere natives positioner før føring giver 0
forskelle på alle ni (`attribution-twopi.json`), så mekanismen ovenfor gælder stadig;
kun den kant, der afviger, og den side, der bøjer den, har ændret sig. Fastlåsningerne
er væk, og de ni poster i `accepted-divergences-engines.json` accepterer rækkerne.

**Fastlåsninger.** Listen over fastlåsninger er tom. En fastlåsning markerer en række,
hvis native output varierer på en måde, som gennemgangens tre ekstra kørsler ofte
overser; filens kommentar siger, hvordan man måler en. Gennemgangens egen registrering
af sådanne kørsler gemmes pr. native build (`oracle-env.ts:oracleBuildSig`), fordi en
medtaget patch kan få variationen til at ophøre.

<a id="a1-fdp-b143-json"></a>`graphs-b143` på fdp `json` var også fastlåst: det native
program gav to sæt positioner for kantetiketter. Det giver ét siden [U13](#u13) (40 af
40 kørsler), og porten er lig med det.

`1855` er den radiale/stjerneformede **spejl**variant af den samme
PRISM-FP-mekanisme før føring (accepteret 2026-07-11): dens 31 blade er præcis cocirkulære, så
stjernelayoutet er spejlingssymmetrisk, og PRISM's overlapfjernelse sidder på en
symmetri-ustabil ligevægt; en V8-mod-libm `cos`/`sin`-forskel på 1 ULP ved 5
bladvinkler i `circleLayout`'s `setAbsolutePos` vælger det modsatte spejlbassin,
og hele det radiale layout lander som det nøjagtige x-akse-spejl af
oraklets (største knudeforskydning 6.04pt, bb bevaret). Injektions-A/B beviste
begge retninger: at fodre C's nøjagtige `circleLayout`-positioner ind i portens PRISM
reproducerer oraklet knude for knude (3e-14), og at gendanne kun de 5
ULP-afvigende bladpositioner vipper hele layoutet tilbage til portens
spejl. Fuld RCA: `.agent-notes/twopi-radial-drift-rca.md` (beslutningsjournal
2026-07-11).

Den samme stjerne afveg på `circo`-sporet (accepteret 2026-10-16, 599
draw-op-forskelle, højst 0.71pt) indtil [U13](#u13) og består siden:
trianguleringen afhænger ikke længere af allokeringsadresser. Herefter følger
optegnelsen. Porten efterligner clangs FMA-kontraktion og
evalueringsrækkefølge i `circpos.c`, så 31 af de 32 positioner, der går ind i
PRISM, er bit-eksakte. Den sidste afviger med 1 ULP, fordi V8 og Apple libm
afrunder `cos`/`sin` forskelligt ved tre barnevinkler i `positionChildren`.
PRISM's Delaunay-triangulering vender derefter én næsten cocirkulær diagonal på
spejlaksen. Injection A/B: med de native `cos`/`sin`-værdier matcher porten
oraklet. Med V8's værdier giver den native build oraklets layout i 22 af 30
kørsler og portens layout i de øvrige 8, fordi GTS ordner sine kanter efter
allokeringsadresse.

**Karakterisering af de iterative motorer: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
I modsætning til motorsporene `circo`/`twopi`/`osage` ovenfor, som holdes til ±0.01,
sammenlignes `neato`/`fdp`/`sfdp` ved ±0.5pt, og hvert af deres afvigende id'er er
tilskrevet, som beskrevet nedenfor — `engine-walk.ts` registrerer et felt `tolerance: 0.5`
for disse tre, og `parity-report.ts` viser dem i et separat afsnit,
„Iterative engines (±0.5 characterization)“, i
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
udtrykkeligt **ikke** sammenligneligt med de deterministiske beståprocenter på ±0.01 andre steder
i dette dokument. Aktuelle tal mod graphviz 16.1.3 (955 elementer; beståprocenten
udelader inputs, som C-oraklet ikke kan rendere, og inputs, hvor nativt output
varierer fra kørsel til kørsel, jf. [Overensstemmelse](./conformance.md)):

| motor | undersøgt | inden for ±0.5pt | ikke-conformant | porteringsfejl / timeout | orakelfejl | orakel ikke-deterministisk |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98,6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69,4%) | 292 | 0 | 0 | 0 |

Ingen input er længere ikke-deterministiske. Nativt output varierede fra kørsel til
kørsel, indtil graphviz begyndte at triangulere uden GTS ([U13](#u13)). `share-b51` og
`graphs-b143` på `fdp` og `linux.x86-neatosplines_neato1` på `sfdp` læses nu ens ved
hver kørsel og består. `2620` og `windows-proc3d` på `fdp` gør det også (40 af 40
kørsler, 2026-12-26) og afviger på grund af solver-drift. `1879` på `fdp`
(`splines=compound`) var en porteringsfejl, indtil kantføring, der undgår clustere,
blev porteret ([#354](https://github.com/knowvah/dot-engine/issues/354)); den afviger nu
alene på grund af solver-drift. Fire af `fdp`'s seks orakelfejl er
[render-springet](#render-skip-16-1-2) på `fdp` selv.

(Universet skrumpede fra 957 til 955 den 2026-12-25: `2783` og `2784` forlod
kørslerne for disse motorer, `circo` og `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Nativ fdp plejede at gå ned på `2239` og i nogle kørsler på `2620`. Patch `0011`
([U8](#u8)) afslutter begge nedbrud. `2239` renderes nu på samme måde hver gang, og
porten afviger kun på grund af solver-drift; det samme gør `2620` siden [U13](#u13).)

(Universet voksede fra 942 til 957 med de fulde gennemløb 2026-12-16 til 12-18:
15 id'er kom med i conformant-mængden i `dot`-undersøgelsen, blandt dem `2783` og
`2784`.)

(Universet voksede fra 933 til 942 ved graphviz 16.1.3 uden en ændring i porten. 11 id'er kom med i conformant-mængden i `dot`-undersøgelsen: `1367` (bytetro input, `678646ad`), de fem #314-id'er, hvis billeder native nu finder, og fem input, som #298 lod komme med. `2783` og `2784` forlod den.)

(Universet voksede fra 898 til 933 ved graphviz 16.1.2 uden en ændring i porten: 53 id'er, som tidligere portingsrettelser allerede havde gjort conformant, kom med i kørslerne, da `dot`-undersøgelsen blev kørt igen, og de 18 id'er med render-spring forlod dem.)

(Beståprocenten for `fdp` steg fra 77.5%, fordi den
tidligere committede kørsel gik forud for portens tilstand fra den forrige
mission.
Beståprocenten for `neato` steg fra 90.5%, da de sammensmeltede stress-kerner fra
16.1-disassemblyen nåede den produktive kD-sti (post-16.1-opfølgninger del 5, T15): 83
id'er, der afveg på grund af solver-drift, består nu, blandt dem den tidligere
accepterede rest pr. id `2619_2`, hvis accept er trukket tilbage; ved graphviz 16.1.2 var de to `neato`-id'er uden for ±0.5pt `2784` (A10) og `2371` (A1-drift); ved 16.1.3 er `2784` ude af kørslerne indtil næste `dot`-undersøgelse (#358), og `2371` er den eneste.)

(Den første kørsel, 2026-07-11 ved 762 elementer, målte 263/311/260 inden for
±0.5pt — springet til de nuværende rater kom fra rettelser pr. id, som er landet siden,
især neatos uportede `user_pos`/`P_SET`-håndtering, konsolideringen af motorinit
og rettelsen af `setEdgeType` makro-mod-funktion.)

I modsætning til ved første kørsel er de afvigende rækker i universet på 955 elementer
alle individuelt tilskrevet mod graphviz 16.1.3: injektionsværktøjet
(`test/corpus/attribute-divergence.ts`) fodrer det native orakels `ND_pos` før
føring ind i porten og sammenligner igen, og hvert afvigende id er
`drift-exonerated` (portens føring og emission reproducerer oraklet nøjagtigt, når
solver-driften er fjernet). De sidste, der blev tilskrevet, var sfdp-nykommerne `2753`
og `2754` ([#257](https://github.com/knowvah/dot-engine/issues/257)) og `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)) den 2026-12-26. fdp `1436`
var en undtagelse indtil [#211](https://github.com/knowvah/dot-engine/issues/211), og
fdp `2717`, indtil [#303](https://github.com/knowvah/dot-engine/issues/303) porterede
16.1.2's `mapc` (se [16.1.2-porteringer](#pending-16-1-2-ports)): porten giver nu
natives flertalslayout. Ved graphviz 16.1.2 varierede natives eget output for `2717`
mellem to layouts (flertallet i 13 til 18 af 20 kørsler, efter format); 16.1.3 giver
kun flertalslayoutet, og `2717` består i hver gennemgang. fdp `1436`, `2760`, `2768`,
`2768_1`, `2768_2`, `2769`, `2769_1` og `2769_2` var én deterministisk defekt
([#224](https://github.com/knowvah/dot-engine/issues/224)) og består i hver gennemgang,
siden den blev rettet: to clustere, eller et cluster og en knude, med samme navn deler
en afledt knude i nativ `deriveGraph`, og porten byggede to. Hvis en kant udgår fra det
første af to søskendeclustere med samme navn, går native ned med segfault (`agedge` på
en knude i en anden graf); porten tegner grafen og ignorerer den kant, mens den placerer
clusterets knuder. Én var en separat accepteret rest pr. id: sfdp `241_0`'s
host-libm-`pow`-drift (gendiagnosticeret af T28; dens injektionsrække lyder
`drift-exonerated` siden `12dddc48`). Den er under 0,01 pt siden
[#450](https://github.com/knowvah/dot-engine/issues/450), og dens accept er
pensioneret. sfdp `2556`'s NaN-layout var en anden; det er lig med native siden
[#208](https://github.com/knowvah/dot-engine/issues/208), og dets accept er
pensioneret ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` består siden
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (se fdp-afsnittet under A9). fdp
`2471` og sfdp `2371` beholdt tidligere positioner for kantetiketter (`lp`), der afveg
efter injektion, dvs. xlabel-placeren valgte en anden kandidat. `2471` blev løst, da
portens `dotneato_closest` begyndte at afrunde som clangs fusionerede de
Casteljau-evaluering og DIST2: kantetiketternes ankre afveg før med 1–2 ULP, hvilket
vippede placerens strenge indeslutningstest. `2371` blev løst, da portens R-træ begyndte
at kopiere rektangler som værdier, som C gør. Det native fdp-layout af `2471` varierer
fra kørsel til kørsel, så dens række registrerer én kørsel. (sfdp `42` er
A1-drift, se
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
Klasseaccepten nedenfor formaliserer den frikendte mængde; aktuelle tal i
dashboards pr. motor
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Hvor sfdp's solverdrift begynder (del 10, T2).** En instrumenteret nativ sfdp, sporet mod porten på små id'er, afviger første gang i sidste bit af `pow(dist, 1-p)` i frastødningskraften (`lib/sfdpgen/spring_electrical.c:625,617`; porten `spring-electrical.ts:260`). På `flatedge` giver `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` `...8811p+2` nativt og `...8812p+2` i porten; `graphs-p` og `1767` begynder på samme måde. Adaptiv køling forstærker bitten: den når `x[0]` i iteration 5, `max|dx|` er 2.4e-9 i iteration 100 og 3.9e-5 i 200, og trinnet vipper i iteration 244. To kontrollerede kørsler bekræfter det. Med nativets bit ved netop disse 8 kald bliver `flatedge`s spor på 62090 linjer identisk, og med macOS' rigtige `pow` bag et Node-API-tilføjelsesmodul har 288 af de 292 id'er, der ikke bestod, bit-identiske spor (de øvrige 4, alle `overlap=false`, adskiller sig kun ved `xfinal`). Rækkefølge af operationer og fusion i solveren, multilevel, quadtree og sparse-kode er udelukket. Det er værtens libm, accepteret under A1 (se `pow`-punktet i listen over kendte huller nedenfor); `src/` blev ikke ændret, så tallene forbliver 632 af 929. Eksperimentet, der kun kørte på macOS, nåede cirka 923 af 929; det måler orakelets `pow` og er ikke noget, biblioteket kan på enhver vært. `Math.pow` i frastødningskraften består 153 af de 292, men får 6 id'er, der består i dag, til at gå tilbage, så den blev ikke anvendt. Tabellens sfdp-række er lig med den i [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 3 afvigende plus 291 accepterede giver de 294 ved graphviz 16.1.3, og ét id (`linux.x86-neatosplines_neato1`) står der som ikke-deterministisk hos oraklet.

**Klasseaccept af A1-drift (iterative motorer, beregnet medlemskab).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
indeholder én `"A1-drift"`-**klasse**-post pr. iterativ motor (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — adskilt fra de
poster pr. id, som sporene `circo`/`twopi`/`osage` ovenfor bruger (D2,
`plans/iterative-parity-campaign/decisions.md`). I modsætning til en post pr. id
opregnes klassemedlemskab aldrig i hånden i registret: `parity-report.ts`
beregner det ved rapporttidspunktet ud fra den matchende `attribution-<engine>.json`
(T1's injektionstilskrivningsværktøj, `test/corpus/attribute-divergence.ts`)
— hvert afvigende id, hvis native `ND_pos` før føring blev injiceret i
porten og sammenlignet igen, og som er conformant ved ±0.5, får `verdict: 'drift-exonerated'` i
den fil, hvilket betyder, at de to motorers iterative solvere konvergerede til
numerisk forskellige, men hver for sig internt konsistente layouts (en forskel i
kommatalsakkumulering iht. A1-karakteriseringen ovenfor, ikke en fejl i portens føring
eller emission). Evidens pr. id — bucket-form, antal forskelle for base mod injiceret,
detektering af ensartet translation/spejling — findes i selve
tilskrivningsartefakten, ikke duplikeret i dette dokument eller i registret (D2). Et id,
der senere begynder at bestå helt, eller hvis gentilskrivning ændrer dom,
falder automatisk ud af klassen ved næste regenerering af rapporten — ingen forældet
accept-redigering er nødvendig, og ingen fejl i vagttesten. Motorer, hvis
`attribution-<engine>.json` endnu ikke er genereret, viser klassen som
„attribution pending“ med nul medlemmer, identisk med slet ingen accept —
klassens post må gå forud for sine data (se
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Tekstmåling (skrifttypemetrik) → layout drevet af labels — LUKKET <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Status (2026-07-01): lukket.** Intet korpus-id accepteres længere under denne klasse;
afsnittet bevares som historisk dokumentation af mekanismen og af den
injicerbare `TextMeasurer`-snitflade, der neutraliserede den.
Efterfølgende rettelser af tekstmåling (overgangen til `EstimateTextMeasurer`,
skrifttypebevidste lodrette metrikker, rettelsen af ikke-ASCII UTF-8-bytes) løste næsten
alle labeldrevne layoutafvigelser, som tidligere hørte hjemme her. **`proc3d`** —
det tidligere kanoniske A2-eksempel — er fuldt **`conformant`** i alle tre
korpusmapper (`graphs-`/`share-`/`windows-proc3d`): matchende bbox, nul
forskelle i stidata, nul forskelle i label-ankre.

**De sidste medlemmer blev pensioneret (2026-07-01).** **`NaN`-familien**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) blev ført her længe efter, at dens
knudegeometri allerede matchede C nøjagtigt (76/76 referencepunkter). Dens reelle
rest — 8 endepunkter på rette kanter i fire modsatrettede 2-cyklus-par
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) forskudt 6–14 pt — blev diagnosticeret påny og viste sig at være
**slet ikke en skrifttypemetrik-effekt**, men to portfejl i dot's
føring af multikanter (mission `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Banerækkefølge for modsatrettede par.** Porten sorterede hver gruppe af parallelle kanter
   om efter oprindeligt oprettelsesløbenummer, før Multisep-banernes forskydninger blev tildelt; C
   tildeler baner i den indsamlede edgecmp-rækkefølge (MAINGRAPH-fremadrepræsentant
   først, AUXGRAPH-omvendt medlem som nummer to — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). En 2-cyklus, hvis omvendte medlem blev erklæret først,
   tegnede hver kant i den andens 18 pt-korridor.
2. **Falsk flat-adjacency på sammenfletede kanter på tværs af rang.** `markAdjacent`
   markerede `ND_other`-poster uden C's vagt for samme rang
   (`flat.c:272-276`), så `groupSize`'s kortslutning for flat-adjacent
   slugte portcmp-gruppebrud.

Med begge rettet tro mod C er familien **`conformant`** i alle tre
mapper (pr. element: knuder 0, kanter 0 afvigende), og den samme mekanisme
lukkede `42`, `clust2`, `ngk10_4` (structural-match → conformant) og flyttede
`b124` fra diverged til structural-match — alt sammen på 2-cyklus-/parallelpar.

**Begge undersøgelsessider kører den samme estimator — målingen er neutraliseret.**
Det native `dot`-orakel kører under en headless `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`), som kun symlinker
plugin'erne `core` og `dot_layout` — intet tekstlayout-plugin `gd`/`pango`/`quartz`.
Når den plads er tom, falder graphviz tilbage på sin indbyggede
`estimate_textspan_size`. TypeScript-portens `EstimateTextMeasurer`
(`src/common/textmeasure.ts`) er en tro port af den samme rutine og er
Node-standarden, fundet af `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Begge sider af enhver paritetssammenligning
måler derfor tekst med den identiske estimator** — ægte
FreeType-/pango-glyfbredder indgår aldrig i sammenligningen. Derfor peger en
domsregression her på layoutkode, ikke på en skrifttype, og derfor lukkede
rettelsen af estimatorens egne fejl (UTF-8-bytetælling, skrifttypebevidsthed i lodrette metrikker)
det meste af denne klasse helt i stedet for blot at indsnævre et skrifttypemetrikgab.

**Den injicerbare `TextMeasurer`-snitflade.** Denne neutralisering er kun mulig,
fordi tekstmåling er en bevidst snitflade og ikke hårdkodet ind i nogen af
motorerne. `TextMeasurer` er en grænseflade med én metode (`measure(text, font, size,
flags) → {w, h, …}`), som dependency-injiceres i hvert sted, der dimensionerer labels —
`polyInit`, `recordInit`, `initEdgeLabels` og `makeNodeLabel` tager hver
måleren som parameter; intet måler tekst via en global. Den fastlåses til tests/CI via
`setTextMeasurer(...)` eller `GV_TEXT_MEASURER=estimate`.
Snitfladen gør det også muligt at *bevise*, at en rest kun er måling: fodr porten med de
nøjagtige bredder, C målte (indfanget fra oraklet), og kontrollér, om layoutet
derefter reproducerer C nøjagtigt. Det eksperiment var oprindeligt det, der gav grundlag for
A2-dommen for `proc3d` (se det historiske appendiks nedenfor) — teknikken
er stadig gyldig. Dens omvendte pensionerede klassen: fordi målingen
beviseligt var neutraliseret på begge undersøgelsessider, kunne `NaN`-kantresten ikke
være en skrifttypemetrik-effekt, hvilket tvang den nye diagnose, der fandt de to
føringsfejl ovenfor.

::: details Historisk analyse (forældet 2026-06-30) — bevaret af hensyn til optegnelsen
Materialet nedenfor beskriver en tidligere tilstand af denne klasse, før
overgangen til `EstimateTextMeasurer`, skrifttypebevidste lodrette metrikker og
rettelsen af ikke-ASCII UTF-8-bytes lukkede det meste af den. Det beskriver ikke længere
den nuværende adfærd — det er kun bevaret, så ræsonnementet, der førte hertil, ikke går tabt. Navnlig:
(1) tallene for „native C“-bredde i målingstabellen nedenfor er
**FreeType**-værdier fra en rendering med ægte skrifttype; paritetsundersøgelsen
bruger aldrig den sti — begge sider kører `estimate_textspan_size` (se
ovenfor) — så tabellen afspejler ikke, hvordan paritet måles i øjeblikket; (2)
overlejringsfigurerne og golden-/vores-renderingerne nedenfor viser en **ikke-korpus**-
`proc3d` (`graphs/directed/proc3d.gv`, ~2620 pt), som ikke er en del af
paritetsundersøgelsen; korpussets `proc3d`-varianter er nu conformante med nul
forskelle, så der er ingen overlejring at vise for dem; (3) fortællingen om knude-x for
`NaN`/`ratio=compress` nedenfor er forældet — den nuværende måling viser, at alle 76 knudepunkter
matcher nøjagtigt, så kæden breddefejl → knudeforskydning, som den beskriver, ikke
længere holder for `NaN`.

**`NaN` under `ratio=compress` (historisk).** Familien
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) var et
A2-tilfælde, hvis dom dengang landede på *diverged* frem for
*structural-match*. Compress-stien med x-netværkssimpleks var tro mod C — hvert
betingelsesinput matchede C (breddebetingelsens værdi, `containNodes`-minlens,
antal hjælpekanter 471/vægt 1612, `lrBalance` og alle rangrækkefølger identiske)
*bortset fra* de halve bredder for 9 knuder, som måleren rapporterede 0.5–1.03 pt
bredere end C. `ratio=compress`'s pakning med vægt 1000 gjorde de normalt slappe
venstre-til-højre-separationsbetingelser **bindende**, så den fejl i bredde under en pixel — usynlig uden compress — viste sig som en indre
x-forskydning på −3..−5 pt. Den forskydning vippede den rette `Target<->TThread`-spline 0.55 pt
forbi en knudeboksvæg, så føringen bøjede den til et ekstra bezier-stykke (7
punkter mod C's 4) — et *strukturelt* delta, derfor *diverged*. At tvinge de 9 bredder
til C's værdier reproducerede C nøjagtigt (knude-x 53/76→0/76 forkerte; spline 7→4 punkter),
hvilket bekræftede, at resten var 100% opstrøms skrifttypemetrik, ikke compress- eller
splinekoden, **for den tidligere afvigelse**. Fuld evidens (med en visuel
golden-mod-vores-sammenligning side om side + overlejringen af 4-mod-7-punkts-spline-deltaet):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (skriftlig
gennemgang: `…/nan-compress-xcoord.md`).

**Eksempel på måling af skrifttypemetrik (historisk — FreeType mod estimat).**
Native Graphviz måler, når det kører med et ægte tekstlayout-plugin (ikke det headless
orakel, paritetsundersøgelsen bruger), tekst med FreeType-/libgd-glyfbredder.
Portens `EstimateTextMeasurer` replikerer ikke en glyf-rasterizer. For de fleste strenge
er de to enige nøjagtigt; for nogle afviger de med
en brøkdel af et punkt. Målt eksempel — Times-Roman 14 pt, strengen
`"/home/ek/work/src/lefty/lefty.c"` (31 tegn):

| | bredde |
|---|---|
| native C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimat) | 176.75 pt |
| delta | **+0.75 pt (+0.43%)** |

Den samme knudes anden labellinje, `"93736-32246"`, blev målt **identisk**
(96.00 pt begge steder) — fejlen er strengafhængig og akkumuleres pr. glyf,
ikke en ensartet skaleringsfaktor. Dette gab mellem FreeType og estimat er reelt, men er
**ikke** det, paritetsundersøgelsen måler (begge sider kører `estimate`); det ville
kun have betydning, hvis @knowvah/dot-engines output blev sammenlignet med en C-rendering
med ægte skrifttype uden for denne undersøgelse.

**Nedstrømseffekt på den tidligere `proc3d`-afvigelse (historisk).** Labelbredde
afgør knudestørrelse, som afgør layout:

1. En bredere label → en lidt bredere knudeboks (for en *ellipse*-knude skaleres bredden
   yderligere med √2, så +0.75 pt tekst → +0.53 pt halv bredde).
2. Knudernes halve bredder fastsætter venstre-til-højre-separationsbetingelserne for
   x-koordinat-netværkssimplekset; disse betingelser afrundes med `ROUND()` til
   heltal, så en breddeændring under en pixel kan vippe en betingelse fra *N* til
   *N+1*.
3. Netværkssimplekset vælger derefter en anden — men lige så optimal —
   heltallig x-tildeling, hvilket forskyder nogle knudes x-positioner med 1–2 enheder.

For den ikke-korpus-`proc3d.gv` (`graphs/directed/proc3d.gv`, ~2620 pt, ikke
medlem af paritetsundersøgelsen) gav det en forskel på **≤ 3.55 pt** i x-udstrækning
(**0.13%**), lagt oven på hinanden nedenfor — **grøn = native C `dot` (golden), rød =
@knowvah/dot-engine (vores)**:

![proc3d golden mod vores som overlejring: grøn = C, rød = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Forstørret optrådte kanten næsten udelukkende på de lange ovale
filsti-labels:

![proc3d-overlejring forstørret på de brede ovale sti-labels: grøn = C, rød = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — native `dot` | Vores — @knowvah/dot-engine |
|---|---|
| ![proc3d renderet af C Graphviz](/img/proc3d-golden.svg) | ![proc3d renderet af @knowvah/dot-engine](/img/proc3d-ours.svg) |

Den selvstændige gennemgang (årsag, tal pr. måling, reproduktionskommando)
findes på sin egen side:
[**proc3d — den kanoniske A2-afvigelse i skrifttypemetrik (historisk)**](/da/divergences-proc3d-a2).
Den side beskriver en løst afvigelse på et ikke-korpus-input; de nuværende
korpus-`proc3d`-varianter er conformante.

**Hvorfor dette blev accepteret dengang.** At byte-matche FreeType's glyfbredder pr. glyf
på tværs af alle skrifttyper og strenge ville have krævet, at man replikerede dets
metriktabeller, hinting og afrunding — stort, skrøbeligt og stadig ikke
garanteret nøjagtigt. Tekstmåleren er en delt primitiv: hver label i
korpusset går gennem den, så en rettelse rettet mod én streng risikerede at give regression
for andre for en umærkelig gevinst.
:::

### A3. `hypot`-uafgjort i splineføring (`dot`) — LUKKET {#a3-hypot-tie-break-in-spline-routing-dot}

**Status (2026-10-12): lukket.** Intet korpus-id accepteres længere under denne
klasse; afsnittet bevares som historisk dokumentation af mekanismen. De tidligere
medlemmer (`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`,
`graphs-decorate`, `2371`) er alle **`conformant`** i den friske kørsel
(`test/corpus/parity-probe.json`).

**Mekanisme, og hvad der lukkede den.** Splinetilpasseren (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) deler en tilpasset bezier ved det indre
rutepunkt med størst afvigelse. På en geometrisk symmetrisk kanal adskiller
kandidaternes afvigelser sig med ~1 ULP, så vinderen afgøres af aritmetik i
sidste bit. Porten var blevet tilskrevet et uløseligt hul („Apple `hypot`
matcher ingen portabel `hypot`“) og kompenserede med en tolerant,
translationsekvivariant uafgjort-regel. Den tilskrivning blev modbevist:
uafgjorten afgøres af C's *eksakte* aritmetik, som kan reproduceres. Commit
`cdf597bc` (`fix(pathplan): split splines at C's max-deviation point bit for bit`)
portede den: libm `hypot` til afstanden (`route.c:448`), C's strenge `>`-sammenligning
(`route.c:139`) og clangs `fp-contract`-fusion af bezier-evalueringen
(`route.c:137-138`), `mkspline`-determinanterne (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) og `B23` (494). Den tolerante
uafgjort-regel er væk; splinens knudepunkt for `241_0` er fastlåst i C's
føringsramme, fordi C ikke er translationsekvivariant ved sådanne uafgjorte.
Det lukkede `2368`, `2371`, `2413_1`, `2413_2`, `graphs-b100`, `graphs-b104` og
`graphs-decorate`. Ved graphviz 16.1.1 afveg `2368` igen af en urelateret årsag, nativets ændring af `flat_reorder` ([#158](#pending-16-1-1-ports)); den er conformant igen, nu da ændringen er porteret.

`241_1` var ikke en `hypot`-uafgjort: den blev lukket af `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
grupperer alle tilstødende flade kanter, der deler en hovedkant, i ét kald til
`make_flat_adj_edges` og tester for porte på tværs af hele gruppen, så en
søskendekant uden port til en kant med port føres gennem hjælpegrafen. Porten
delte gruppen efter tilstedeværelsen af porte og førte søskendekanten gennem
`makeSimpleFlat`, hvis klip lander i et andet `bezier_clip`-punkt (54.28 mod
native 54.46).

Begge rettelser blev verificeret med friske korpuskørsler uden regressioner
(journalrækkerne „T5 land“ og „T6 land“,
`plans/plantuml-tracker-2/decision-journal.md`).

**Evidens før rettelsen (historisk).** `2368` var referencemedlemmet. Dens
`376->76`-bue deltes mod det modsatte hjørne i forhold til C; grafen og de
tidligere C- og portstier for den bue bevares til optegnelsen.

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

### A4. Orakel i en anerkendt defekt tilstand (familien init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Siden graphviz 16.1.2 skriver oraklet intet for denne familie.** `dot`
> springer nu rendering over, når layoutet melder en fejl, så `1939`, `2470`, `2471`
> og `2796` er orakelfejl i undersøgelsen, ikke conformant- eller
> diverged-rækker; `1435` er upåvirket. Porten renderer dem stadig som beskrevet
> nedenfor. Se [16.1.2 render-spring](#render-skip-16-1-2). Teksten nedenfor
> beskriver tilstanden til og med graphviz 16.1.1.
>
> **`graphs-structs` er ikke længere et medlem.** En afrundingsfejl lagde
> endepunktet for dens record-port-kant uden for føringspolygonen. Det patchede
> orakel tager det punkt siden graphviz!5265 ([U12](#u12)): det fører kanten, og
> porten er lig med det siden [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` og `2825` er ikke længere medlemmer.** Hver har en knude i et cluster og
> i et ranksæt, og det patchede orakel kører ranksættene før clusterne siden
> graphviz!5195 ([U2](#u2)). Det native program renderer begge, og porten er lig
> med det siden [#376](https://github.com/knowvah/dot-engine/issues/376). Teksten
> nedenfor om dem er historik.

**Berørt (graphviz 16.1-kørsel):** `1435` (structural-match, maxΔ 0.39 på ét
spline-kontrolpunkt; var 503 mod 15.x-oraklet — faldet blev ikke bisekteret) og
`1581` (diverged: antal børn på øverste niveau 39 mod 22, maxΔ 0). Familiens
medlemmer `1939` og `2825` er **conformante** og har ingen post, og `2470`
og `graphs-structs` sluttede sig til dem 2026-07-11 (begge kollapsede til conformant,
efter at rettelserne af ortho-adjacency-spill/chancmpid, fmadd `polylineMidpoint`
og half-even-tiebreak-afrunding landede — porten reproducerer nu oraklets
genoprettelsesoutput nøjagtigt, inklusive de identiske tabte kanter); deres
accept-poster er pensioneret. **`2796` og `2471` sluttede sig til dem ved
graphviz 16.1** (begge `conformant` i den friske kørsel, accept-poster
pensioneret): porten og 16.1-oraklet er nu enige om `init_rank`-genoprettelsens
output, inklusive de tabte kanter. Årsagen blev ikke isoleret med en bisekt (16.1-
dotgen-porten `3cfbf55c` og rettelsen af forbruget af tabte kanter `5b6b9bfc` er
kandidaterne); beskrivelsen af `init_rank` nedenfor bevares som klassens
mekanisme, og de to id'er er fastholdt som conformant af paritetskørslen.

`1581` og `2825` var nedbrudsgenoprettelsestilfælde (fix-element-count-bucket-
missionen): fuzzer-/degenererede inputs, hvor de opstrøms tests **kun** hævder,
at dot ikke går ned (`test_1581`: ingen ASan-overtrædelse; `test_2825`: intet
nedbrud, når `rebuild_vlists` returnerer -1). C rammer en intern `Error:`
(`install_in_rank` / `rebuild_vlists: lead is null`), og dens genoprettelse
kasserer layoutindhold; porten når de **identiske beslutninger om sletning af ranksæt**
(advarselsparitet verificeret: de samme knude-/grafnavne i
`mark_clusters`' „already in a rankset“-advarsler, cluster.c:317-320).

`2825` er nu helt lukket. Missionen fix-2825-rebuild-vlists (efter 1581)
lukkede først gabet ét lag: porten når C's *nøjagtige* interne fejltilstand
— byte-identisk stderr inklusive meddelelsesrækkefølge
(`Error: rebuild_vlists: lead is null for rank 1` og derefter den upræfikserede
`agerr(AGPREV, ...)`-fortsættelse `concentrate=true may not work
correctly.`) — idet `dotLayoutPipeline` korrekt propagerer
`dot_position`'s fejl for at springe `dot_splines`/`dotneato_postprocess` over,
svarende til C's `dotLayout` (`if (r != 0) return r;` efter `dot_position`,
dotinit.c:322-325). En opfølgning (del 2) lukkede derefter det resterende
gab i render-laget: C's `emit_node` portstyrer hver knude med `node_in_box(n,
job->clip)` (emit.c:1806-1809), og på denne afbrydelsessti er `job->clip`
degenereret, fordi `GD_bb` aldrig blev sat af `set_aspect` (inde i den
oversprungne `dot_position`-hale) — så C udsender *nul* knuder, kun de (også
degenererede) klyngerammer. Porten portede den samme `node_in_box`-port
(`src/gvc/device.ts:renderNode`, med `job.bb`/`job.pad` som
enkeltside-ækvivalenten til `job->clip`) og holdt op med at genberegne en
plausibel bbox ud fra levende knudepositioner, når `g.info.bb` er usat
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` ordret, svarende til
`init_gvc`'s `gvc->bb = GD_bb(g)`, emit.c:3272) — hver layoutmotor
sætter allerede selv `g.info.bb`, før `render()` kører på enhver ikke-afbrydelsessti, så
dette er byte-identisk på sunde grafer og ændrer kun output
på denne afbrydelsessti. `2825` er nu `conformant` (output med 4 elementer,
byte-identisk med oraklet). Se
`.agent-notes/2825-rebuild-vlists-abort.md` for det fulde mekanismespor
for begge dele. `1581` når slet aldrig den inkonsistente tilstand (en
*anden* opstrøms fejl i klyngevinduet, ikke `rebuild_vlists`), så den
lægger sin overlevende graf ud i sin helhed; det hul blev lukket med
[#376](https://github.com/knowvah/dot-engine/issues/376). Oraklets output
for `1581` er genoprettelsesaffald uden opstrøms-defineret semantik. Evidens:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). På
hvert af disse inputs er det **C-oraklet**, der er defekt, efter
graphviz' egen vurdering: `2471`, `1939` og `1435` er
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
opstrøms (issues
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), jf.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); det eneste
rettelsesforsøg, [kladde-MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
er stadig en ikke-flettet kladde (sidst redigeret 2026-03-20). `graphs-structs` var
den gamle klasse med tab af record-føring (#102/#242/#274/#1323), som stabil
graphviz 15.0.0 renderer korrekt — en regression i et dev-build-orakel, rettet af
graphviz!5265 ([U12](#u12)).

**Hvad C gør.** På `init_rank`-medlemmerne (`2796`, `2471`, `1939`) lukker
native dot's x-koordinat-hjælpegraf en rettet cyklus gennem
klyngevægbetingelseskanter; dens
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
kan ikke scanne hver knude, udskriver `Error: trouble in init_rank`, og
layoutet fortsætter fra den genoprettelsestilstand — på `2471`/`2796` med slutning i
`Pshortestpath`-trianguleringsaffald og tabte kanter. På `1435` og
`graphs-structs` er det pathplan selv, der er det ødelagte trin (blindgyder i
ear-clip-triangulering; en tabt record-port-kant).

**Inputs verificeret og derefter gjort tro (dette er den bærende del).**
Missionen `verify-oracle-bug-family`
([brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
dumpede den betingelsesgraf, som begge sider fodrer netværkssimplekset, linje for linje,
for hvert familiemedlem — og fandt, at portens tidligere „rene“ adfærd på
denne familie skyldtes **fire ægte portfejl**, alle rettet:

1. `flatEdges` sprang C's
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)-
   kald over, så klyngers rangvinduer blev forældede efter indsættelse af vnoder for flade labels
   (alene dette fik porten til at miste **9** kanter på `2471`, hvor C
   mister 6).
2. Straffen for kanter i samme `group` blev udløst på selvløkker i stedet for
   på endepunkter i samme ikke-tomme gruppe
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` brugte C's `_WIN32`-værdi 100; orakelplatformen bruger 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. En blindgyde i triangulering afbrød `Pshortestpath` i stedet for C's
   advar-og-fortsæt + reserveløsning med ret linje
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Efter rettelsen er familiens NS-betingelsesdumps **linjeidentiske** med C
(253 rank2-kald på `2471`; alle kald på `1939`/`1435`/`graphs-structs`),
og porten følger C gennem den anerkendt ødelagte genoprettelse: samme
tabte kanter (`3->16` på 2796; de identiske 6 på 2471), samme elementtræer.
`1939` blev fuldt conformant. De resterende numeriske deltaer (og 1435's
afvigende pathplan-affald) er adfærd *inde i* genoprettelsestilstanden, som
projektets politik bevidst ikke jager.

**`2723` (segfault; fastlåst, ikke jagtet).** Native `dot` segfaulter (exit 139)
på `tests/2723.dot` (urettet, `rank=same`-grupper, labelede kanter), så C har
intet output at matche. Opstrøms
[issue #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) er åbent, og
`tests/test_regression.py:test_2723` er `xfail`. Porten kaster
`InternalError` (`INTERNAL_ERROR`, med en `TypeError`-årsag fra
`src/layout/dot/flat.ts:flatLabelYpos`, hvor `rank[r-1]` er undefined). Uden
korrekt orakel står den ærlige fejl ved magt, og porten ændres ikke;
`src/layout/dot/flat-2723.test.ts` fastlåser den. Opdatér den test, hvis opstrøms retter
problemet.

**Note om politik.** Den tidligere A4-holdning („porten opfylder issuets
forventninger; undlad at replikere“) byggede på den antagelse, at portens
acykliske hjælpegraf stammede fra en harmløs lokal variant. Det gjorde den ikke — den
stammede fra fejl (1), som påviseligt fejlplacerede `2471`. Troskab mod C-
kildekoden vandt: porten reproducerer nu C's anerkendt ødelagte udfald ud fra
verificeret identiske inputs, og hver post her bør **måles igen,
når opstrøms retter det tilsvarende issue** (oraklets output vil
ændre sig; forvent, at disse id'er lyser op som regressioner ved den opgradering — det
er tilsigtet, ikke råd).

**Evidens.** Sammenligningssider pr. id (renderinger side om side + evidens-
optegnelser):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(baseline før rettelsen bevaret i
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnoseartefakter: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Ugyldige inputbytes (kodningsrepræsentation) {#a5-invalid-input-bytes-encoding-representation}

**Berørt:** ingen i undersøgelsen siden #207. `1367` var den ene post
(diverged, maxΔ 0, én strukturel forskel); den er nu **conformant**, og dens
accept er pensioneret. Det, der bliver under A5, er streng-API'ets egen grænse og
de to afsnit under den.

**Hvad der afveg.** `1367` indeholder en nøgen UTF-8-hale-byte (`0x80`) inde i et
knudenavn. C behandler nøgne halebytes 0x80–0xBF som „gyldige tegn, der
repræsenterer sig selv“ (`lib/common/utils.c:htmlEntityUTF8`, ingen advarsel), og
`<title>`-teksten for knudenavne omgår tegnsætkonvertering helt
(`agnameof`-bytes flyder direkte til `gvputs_xml`). Orakel-SVG'en indeholder derfor
den rå byte og er **ikke gyldig UTF-8** trods sin erklærede kodning.
Korpusværktøjet plejede at afkode en sådan fil som Latin-1 (`0x80 → U+0080`), så
porten udsendte velformet UTF-8 (`\xc2\x80`).

**Hvordan det blev lukket.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
giver porten C's bytemodel. `parse` tager filens bytes som en `Uint8Array`; en
byte, der ikke indgår i nogen velformet UTF-8-sekvens, føres med som ét uparret
lavt surrogat (U+DC00 + byten), måles som én byte og skrives tilbage som den byte
af `encodeBytes`. Korpusworkerne læser og skriver nu bytes, så den samme ændring
lukkede resten af familien: `1472` (etiketbredder, xdot's `T`-byteantal, begge
advarsler om Latin-1-reserveløsningen; byte-lig med native på `-Tdot` og
`-Txdot`), `plain`-rækkerne for `graphs-b56` på syv motorer og `json`-rækkerne for
`share-Latin1` og `windows-Latin1`.

**Hvad en streng stadig ikke kan.** `renderSvg`, `tryRenderSvg` og
`renderSvgAsync` tager en streng, og det gør `parse(string)` også. En streng har
ingen måde at sige „byten `0x80`“: U+0080 er den gyldige tobytesekvens `C2 80`,
og det er den, porten måler og skriver for den. En kalder, der har brug for natives
resultat for en fil, der ikke er gyldig UTF-8, giver `parse` bytene. Det er API'ets
kontrakt, ikke en afvigelse på nogen korpusrække. De øvrige resterende tilfælde er
opført i ADR-0005: en velformet multibytesekvens i et byte-input med
`charset=latin1` (C konverterer den byte for byte, porten beholder tegnet) og
HTML-lignende etiketter, der indeholder ugyldige bytes.

**HTML-`SIDES`-advarsler viser en byte som et tegn.** `sidesfn`
(`lib/common/htmllex.c`) advarer én gang for hver byte i værdien, der ikke er `l`,
`t`, `r` eller `b`. Den udskriver byten med `%c` og dens fortegnsbehæftede
`char`-værdi med `%d`. For et ikke-ASCII-bogstav (`é` er `0xC3 0xA9`) skriver den
native version to enlige bytes, så dens stderr heller ikke er gyldig UTF-8. Porten
udskriver de samme to advarsler med de samme tal (`-61`, `-87`). Fordi dens
advarsler er JS-strenge, viser den hver byte som tegnet med det Latin-1-kodepunkt
(`Ã`, `©`). #207 lod dette være, som det var (uden for dens omfang).

**Nogle numeriske tegnreferencer i etiketter beholder deres tegn.**
`htmlEntityUTF8` (`lib/common/utils.c`) skriver selv en references værdi som én til
tre bytes. For `&#127;`, `&#2047;`, et surrogat (`&#55296;` til `&#57343;`) og
enhver værdi over `0xFFFF` (`&#128512;` giver `FF 98 80`) er disse bytes ikke
gyldig UTF-8, og den native version skriver dem, som de er. Porten skriver det
tegn, referencen angiver (U+FFFD for et surrogat). Tekstbredden estimeres pr. byte,
så etikettens bredde kan også afvige. HTML-etiketter berøres ikke: expat afkoder
deres referencer til gyldig UTF-8. Bytemodellen kunne nu rumme natives bytes, men
at skrive dem ville ændre outputtet for strenginput, hvilket afgørelsen om #207
udelukkede; spørgsmålet er
[#339](https://github.com/knowvah/dot-engine/issues/339).

**Et råt DEL under `charset=latin1` beholder sin ene byte.** `latin1ToUTF8`
(`lib/common/utils.c`) skriver kun en værdi som én byte, når den er under `0x7F`, så
i en `charset=latin1`-graf skriver det native program byten `7F` som `C1 BF`, som
ikke er gyldig UTF-8. Porten beholder U+007F, som den gør for `&#127;`, på streng-
og byte-input ens; det er det samme spørgsmål, #339.

**Evidens.** For `1367`, tilstanden før #207:
[sammenligningsside](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(rendering side om side + evidensoptegnelse). For lukningen: tabellen over
rækkevidde i
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
og de 45 orakelprober, der genafspilles af `src/common/html-entities.bytes.test.ts`.

---

### A6. Overløb af lærredet i `unsigned int` ved degenereret input {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Berørt:** ingen. sfdp `2556` (et NaN-layout) er lig med native siden [#208](https://github.com/knowvah/dot-engine/issues/208); se [A6b](#a6b-degenerate-nan-layout). `1314` — et
fuzzer-afledt input (`fontsize="991836031967s8"`), hvis absurde skriftstørrelse
puster tegningen op til ~2.75e11 pt — er **conformant** ved graphviz 16.1, og dens
accept er pensioneret: porten indsnævrer nu sidestørrelsen på samme måde som den
native `ROUND`-konvertering (`47f3165d`) og opbygger sideklippet i
`setup_page`-rækkefølge (`da6c4a53`). Mekanismeafsnittene nedenfor
beskriver den oprindelige forskel.

**Hvad der sker.** C gemmer `job->width` / `job->height` som **`unsigned int`**
(`gvcjob.h:327-328`). `ROUND(...)` af den enorme punktstørrelse (`emit.c:1249-1250`)
løber over i 32 bit og ombrydes mod 2³², og SVG-backenden udsender den gennem et
**fortegnsbehæftet** `%d` (`gvrender_core_svg.c:258-259`) — så C udskriver
`height="-425618343"`. Porten beholder den matematisk konsistente (uomsluttede)
værdi. Alle andre værdier — knudeellipsens `cx/cy/rx/ry`, rodens `translate`,
polygonen, tekstens `font-size` — er byte-identiske; kun den øverste `<svg>`'s
width/height afviger.

**Hvorfor vi ikke jager det.** At replikere C's 32-bit heltalsoverløb er ikke en
layoutadfærd, der er værd at porte, og inputtet er degenereret. Tag det op igen, hvis opstrøms
retter overløbet (fx ved at udvide feltet eller begrænse størrelsen).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Degenereret NaN-layout (`sfdp`, patologisk `repulsiveforce`) — LUKKET {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Status (2026-11-30): lukket.** `2556` er lig med native i `plain`, `plain-ext`,
`dot`, `xdot`, `svg` og `json` siden
[#208](https://github.com/knowvah/dot-engine/issues/208), og dens accept er
pensioneret. Afsnittet bevares som historisk dokumentation.

**Klasse.** `repulsiveforce=100` (⇒ den frastødende kraft bruger `pow(dist, 101)`)
driver fjeder-elektrisk-solveren til **NaN i begge motorer**. Selve det native
orakel udsender `nan` for alle knude- og kantpositioner og en degenereret
afgrænsningsboks. Det, der afveg, var kun, hvordan hver side skrev dette layout
ud.

**Mekanisme.** Dette afsnit plejede at sige, at C runder `NaN` til `int`. Det var
forkert. `compute_bb` starter sin boks i `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) og udvider den med `fmin` /
`fmax` (`expandbp` og `expandbbf`, `lib/common/geomprocs.h:45-66`), som returnerer
den anden operand, når én er NaN. Ingen knudeboks og intet splinepunkt kommer ind
i boksen, så den beholder sine startværdier, og translationen med det nederste
venstre hjørne giver `bb="0,0,-4.295e+09,-4.295e+09"`. Porten startede ved
±Infinity, udvidede boksen med `Math.min` / `Math.max` (som returnerer NaN) og
faldt tilbage til en nulboks.

**Lukket ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Portens to
kopier af `compute_bb` bruger C's startværdier og `fmin` / `fmax` og sammenligner
for labels, som `addLabelBB` gør (`src/common/compute-bb.ts`); `plain` udskriver
`nan`, `inf` og `-0`, som C's `%.5g` gør (`lib/common/output.c:71`). De draw-ops
for kanter, som dette afsnit også oplistede, afveg ikke længere, da #208 begyndte:
`xdot` afveg kun i `bb` og baggrundspolygonen. Den samme ændring giver natives
NaN-layout for neato `mode=sgd`, når de to knuder i et led falder sammen
(`lib/neatogen/sgd.c:223-225` har ingen nultest; porten plejede at springe leddet
over).
Én forskel på et sådant layout er åben og ikke accepteret: når hvert punkt på en
kant med etiket er NaN, afbryder native i `polylineMidpoint`
(`lib/common/splines.c:1224`), og porten returnerer output
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Portrettelser, der gjorde dette nåeligt (ikke bortjagede — ægte fejl).** Før
disse kunne porten end ikke nå den degenererede tilstand: (1) `armPow`
(`src/common/arm-pow.ts`) kastede ved ethvert argument uden for hurtigstien; den porterer nu ARM
`pow.c`'s fulde specialtilfældegren, så `pow(NaN, y) = NaN` ligesom i libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) løb i det uendelige på NaN-kontrolpunkter,
fordi dens konvergenstest var den naive negation af C's `while (ABS > .5)`
(ækvivalent for endelige værdier, ikke for NaN); den afspejler nu C nøjagtigt og
terminerer på NaN. Begge er C-tro og påvirker kun NaN-inputs.

---

### A7. Afrundingsgrænse for boksvæg ved `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Berørt:** `graphs-honda-tokoro` og (tilføjet 2026-07-28, nyt i de 905
elementer) dens søster i `graphs/directed/`, `tree-graphs-directed-honda-tokoro`
(begge structural-match, maxΔ ≈ 1 pt på den enkelte kant `n012->n011`).
Søsteren afviger kun i `samearrowhead`-attributter, som ikke rører dette pars
føring — dens `n012->n011`-geometri er byte-identisk med det accepterede id på
både port- og orakelsiden, så mekanismen nedenfor overføres ordret.

**Hvad der afviger.** `maximal_bbox`'s boksvæg i hovedkorridoren lander ved intern
x=90 i C mod x=89 i porten for den delte `samehead`-port for de to
parallelle `n012->n011`. Konstruktionen af den delte port (`buildSharedPort`) og
den parallelle gruppering er begge byte-conformante med C; forskellen på 1 px er udelukkende
en `round()`-afrundingsgrænsekunstighed — ~1e-14 opstrøms kommatalsstøj
vipper en værdi, der ligger præcis på en `.5`-grænse, over på det nabo-heltal. Portens
`maximal_bbox`-formel afspejler allerede C's nøjagtigt.

**Hvorfor vi ikke jager det.** `round()` er en primitiv, som hver ført kant i
korpusset går igennem; at justere dens grænseadfærd for at matche dette ene tilfælde er en
regressionsrisiko for hele korpusset for 1 px på 2 kanter — den samme begrænsning for delt primitiv
som afrundingen af kontrolskroget, der er nævnt i
`bbox-class-control-hull-vs-curve`. Fuld diagnose:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA-afrunding mod streng IEEE (`dot`) — LUKKET {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Status (2026-10-12): lukket.** Intet korpus-id accepteres længere under denne
klasse; afsnittet bevares som historisk dokumentation. Begge kendte tilfælde er
**`conformant`**: `2620` (2026-07-11) og `2646` (2026-10-12).

**Afgjort på hvert sted (2026-12-13, #336).** Oraklets eget compiler-output opregner
hver multiplikation-addition, som clang kontraherer. For hver af dem i en C-funktion,
porten har, angiver en fortegnelse (`plans/issue-336-fma-contraction/harness/ledger/`),
hvad porten gør: den fusionerer den via `fma()` (`src/common/fma.ts`), lader den være
almindelig, fordi produktet er eksakt, eller lader den være ufusioneret, hvor oraklets
vektoriserede hovedløkke gør det. Kald til `fmin`/`fmax` går gennem
`src/common/libm-fminmax.ts`. `poly_init` var fusioneret før #336. Det følgende er
historik.

**Klasse.** clang arm64 kompilerer orakelbinæren med `-ffp-contract=on`,
hvilket smelter udvalgte multiplicer-addér-sekvenser sammen til enkelte FMA-instruktioner;
porten kører på V8, som udfører streng IEEE-754-afrunding. På bit-identiske
inputs er de to uenige med 1-2 ULP i det udtryk, som kompileren valgte at
kontrahere. To tilfælde var kendt, på to forskellige steder, med to forskellige
forstærkningsmekanismer:

- **2646** — ULP'en opstod inde i `Proutespline`'s kubiske løsning
  med `points2coeff`/`solve3` og vippede direkte et rodantal i splinetilpasseren.
- **2620** — ULP'en opstod i `poly_init`'s løkke for polygonhjørneudstrækning
  (knudedimensionering) og blev forstærket nedstrøms af `ortho`'s trofaste heltalsafkortning
  pr. relax til en uafgjort-vipning mellem lige dyre labyrintkorridorer.

**Lukket: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Tre smode-lange kantled (`edge2575`, `edge3905`,
`edge15467`) ender på en barrierevæg med parallel tangent, så
`splinefits`-skæringskubikken har en næsten dobbelt rod. `points2coeff`
opbygger den kubik gennem katastrofal udslettelse; oraklet fusionerer
`route.c:397-398` og `solvers.c:43`, så den strengt-IEEE-baserede port fik et
andet rodantal i `solve3`, et falsk skæringspunkt og én ekstra `a`-halvering
(maxΔ 42.09). Den tidligere konklusion om, at dette var uløseligt
(„software-FMA-emulering gennem hele splinetilpasseren“, med en afkræftet delvis
rettelse), blev modbevist: kontraktionsstederne er endelige og kan opregnes.
Porten spejler nu hver kontraktion i `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3`
(`solvers.c:41, 43, 46`) og dens inlinede `solve2` (80, 85), og
`solve3`/`solve2`/`solve1` er portet om til C's form. Alle 42 432 indfangede
`Proutespline`-kald for `2646` er bit-identiske med oraklet (journalrækken
„T7 land“). Oprindelig diagnose (stadig gyldig for mekanismen):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Berørt (historisk):** `2620` (var structural-match, maxΔ 585; 423 forskelle
på 24 kantstier + 22 pilespidser). **Kollapsede til conformant 2026-07-11**:
den trofaste port af `sgraph`-adjacensbufferens spill + `chancmpid`'s tovejs-
indeslutning (se `.agent-notes/ortho-maze-circo-rca.md`) fjernede
afvigelsen; accept-posten er pensioneret, og dette afsnit bevares som
dokumentation af A8-klassen.

**Hvad der afviger.** `ortho`-pipelinen (`splines=ortho`) er byte-conformant
med C givet identiske inputs — bevist ved at injicere C's nøjagtige labyrintinput
(koordinater, `xsize`/`ysize`) i portens ortho-trin: 378/378 førte
segmenter kommer ud byte-identiske, så intet i `src/ortho` er skyld i det.
Den egentlige afvigelse er 1-2 ULP i labyrintens *input*: knudens `ysize` (og, ved
akkumulering inden for rang, `ND_coord.y`) beregnet i C's `poly_init`-
løkke for polygonhjørneudstrækning (`shapes.c`), som under
`-ffp-contract=on` smelter `R.x += sidelength*cosx` sammen til en FMA, der er ~1
ULP større end portens strenge IEEE-aritmetik (begge sider implementerer det
aritmetisk identiske udtryk). `2620` har 173 polygonknuder med brøkbredde;
alle viser C ≥ port med 1-2 ULP. Den ULP forstærkes — ikke
introduceres — af `ortho`'s Dijkstra-relax, som trofast afkorter sin
løbende afstand pr. trin (`sgraph.c:165`, afspejlet af porten som
`Math.trunc`) over vægte afledt af rå celleudstrækninger
(`maze.c:257`). Den ULP-forskudte geometri vipper en uafgjort mellem lige dyre korridorer
for 4 førte kanter (stier + deres pilespidser); de resterende forskelle er
følgevirkninger af ±1-sporomnummerering fra de 4 vip.

**Hvorfor det dengang blev accepteret (vist ved et kontrolleret eksperiment; historik).** En
selvstændig C-harness, der kun varierede `-ffp-contract`, reproducerede begge sider
på det afvigende sekskanthjørne: `-ffp-contract=on` → `310.29250168188713`
(matcher oraklet), `-ffp-contract=off` → `310.29250168188707` (matcher
porten), med den afvigende operation isoleret til hjørne `i=3`
(`R.x=-0.50000000000000011` fusioneret mod `-0.5` ufusioneret). Et andet
input-injektionseksperiment (eneste variabel: ortho-inputværdier) bekræftede
forstærkeren: at fodre portens egen `orthoEdges` med C's nøjagtige
`coord`/`xsize`/`ysize` kollapser alle 4 korridorafvigelser til 0 — ortho-
koden har ingen fejl, den er bare følsom (som C's egen labyrintomkostningsføring)
over for et skift på 1-2 ULP i sit input.
Dengang blev det accepteret som en kompileret artefakt; nu fusionerer porten det.
Fuld diagnose: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Emuleret undtagelse (ikke accepteret): `visibility.c:area2`.** Ét kontraktionssted
ER reproduceret bit for bit i stedet for accepteret: pathplans `area2`
kompileres til `fnmul`+`fmadd` (eksakt første produkt − afrundet andet), så dens
fortegn ikke er 0 for ethvert punkt på et segment, end ikke for et
forespørgselspunkt, der er bit-lig med et segmentendepunkt.
`src/pathplan/visibility.ts` fusionerer det samme produkt, og
`src/pathplan/triang.ts:area2Sign` tager fortegnet: den almindelige differens
afgør det, hvor almindelige og fusionerede fortegn beviseligt stemmer overens, og
den fusionerede værdi gør det i de næsten-nul-tilfælde. Indtil graphviz!5265
([U12](#u12)) hed funktionen `triang.c:ccw`, og `Pshortestpath` fejlede, når det
fortegn lagde et endepunkt uden for hver trekant („destination point not in any
triangle“): `makeMultiSpline` faldt så tilbage på almindelig føring for hver
sammensmeltet 2-cyklus. Siden [#450](https://github.com/knowvah/dot-engine/issues/450)
tager et endepunkt, der ligger mindre end 1e-6 udenfor, den nærmeste trekant, på
begge sider.

---

### A9. libm-trigonometri på 1 ULP → vip i CDT's cocirkulære uafgjort (`circo`/`twopi`-multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Klasse.** V8's `Math.sin`/`Math.cos` er ikke bit-identiske med Apple libm's
`sin`/`cos` (bevist: uenighed på 1 ULP ved `2π·4.5/8`, en af de otte
ellipseforhindringers hjørnevinkler). V8's trigonometriafrunding afhænger også af CPU'en og Node-versionen: ved den vinkel returnerer Node 22–26 på arm64 den værdi, der er 1 ULP forkert, mens Node 26 på x64 og Node 20 på arm64 returnerer den korrekt afrundede. Gennemgangene og RCA'erne i dette register kørte side om side med oraklet på dets macOS arm64-vært. `makeObstacle`'s omskrevne 8-kants-hjørner
arver den ULP, så trekantføringens inputkoordinater afviger fra
oraklets med ≤6e-14. Symmetriske layouts (lige store knuder på en rang/ring) gør
førerens firkanter **præcis cocirkulære** i reel aritmetik, så det eksakte
incircle-prædikat sidder på en knivsæg: input-ULP'en vipper dets fortegn,
den begrænsede Delaunay-diagonal vipper, og den korridorpolygon, der fejlede
`Pshortestpath` i oraklet („destination point not in any triangle“ →
reserveløsning med almindelig spline), lykkedes i porten (eller omvendt). De resulterende
splines afveg med ~0.2–0.5pt. Siden graphviz!5265 ([U12](#u12)) fejler en korridor ikke
længere, fordi afrunding lægger et hjørne udenfor, så denne virkning af klassen er væk;
en vippet diagonal kan stadig vælge en anden korridor. Søster til de (nu lukkede) **A3**/**A8**: en uløselig
kommatalsportabilitetsbegrænsning under C-kildesemantik — at matche
ville kræve at gengive Apple libm's nøjagtige `sin`/`cos`-afrunding i JS.

**16.1-genberegning af udgangspunktet.** Multispline-korridorens geometri manglede
clangs FMA-kontraktion (radikanden til ellipsehjørnet, `mkCtrlPts`, `DIST` =
sqrt(fmadd), prikproduktet i `line_intersect`); `f66ac638` (`fix(neato): mirror
fma contraction in multispline routing geometry`) spejlede den. twopi og neato
`241_0` — som denne klasse havde tilskrevet den cocirkulære uafgjort nedenfor —
blev **conformant** (accepter pensioneret), og sfdp `42` viste sig slet ikke at
have nogen uafgjort (den er A1-drift, se
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp `241_0` blev senere **conformant** efter en anden rettelse af trianguleringen i porten (flademes hjørnerækkefølge efter et kantbyt; se fdp-afsnittet nedenfor). circo `241_0` blev **conformant** med `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: på arm64 ligger V8's `Math.sin(9π/8)` 1 ULP fra den korrekt afrundede
libm-værdi, hvilket flyttede ét hjørne af hver ellipse-forhindring og vippede korridoren
(accepten pensioneret). Porten læser nu alle ni hjørneværdier fra en host-libm-tabel, så resultatet ikke længere afhænger af runtimens `Math.sin`. sfdp `241_0` blev gendiagnosticeret af samme opgave og er nu A1
(se sfdp-afsnittet nedenfor).

**Berørt:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
1–2 afvigelser i label-position pr. stk. — libm-1-ULP'en opstår i
`poly_init`'s trigonometri for enhedshjørner (`hypot`/`atan2`/`sin`), lægger én knudes
beregnede højde en ULP forbi minimumsstørrelsesbegrænsningen, som oraklet lander på
nøjagtigt, og kaskaderer gennem `floor()` i xlabel-R-træets indlæsning til ét
vip af labelkandidat. En rettelse med korrekt afrundet hypot blev prøvet og
AFKRÆFTET: den rettede `2343`, men gav regression for `2168_3`, hvis ottekantdimensionering
går gennem det samme kald, hvor oraklets værdi IKKE er den korrekt
afrundede — ingen deterministisk hypot-politik matcher oraklet på begge).
`2168_1` hørte oprindeligt til i denne klasse, men blev
conformant, da porten emulerede oraklets fp-kontraherede `ccw`
(pathplan `triang.ts`): dens korridorfejl blev styret af den FMA'ede
afvisning af `pointintri`-hjørneendepunkter, som porten reproducerede
bit for bit, så CDT-diagonalens ULP-uafgjort ikke længere dukkede op dér. Siden
graphviz!5265 ([U12](#u12)) fejler korridoren ikke på nogen af siderne, og
`2168_1` er lig med native på neato, circo, fdp og sfdp.

**Hvorfor accepteret (uløselighed bevist ved et kontrolleret eksperiment).** Selve
CDT'en er frikendt: portens `mkSurface` er en tro port af GTS
0.7.6's inkrementelle indsættelse (`cdt.c`: 1→3-opdeling + rekursiv
`swap_if_in_circle`, begrænsningskanter oprettet på forhånd og ubyttelige,
`remove_intersected_*` + `triangulate_polygon` til håndhævelse af begrænsninger), og
en selvstændig C-harness, der linker det **rigtige GTS-bibliotek** og fodres med portens
bit-nøjagtige førerinputs, reproducerer portens triangulering flade for flade
(2168_1: 22/22; 241_0: 185/185). Eksakt rationel evaluering af incircle-
determinanten på de to inputsæt bekræfter fortegnsvippet (+1 med
portens inputs, −1 med oraklets). Den resterende variabel — forskellen på 1 ULP
i trigonometri — blev isoleret ved direkte at sammenligne bitmønstre for `Math.sin`/`sin`.

**Accept på motorsporet (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> **xdot-motorsporene** for twopi/circo
(`parity-twopi.json` / `parity-circo.json`, native `dot -K <engine>
-Txdot`-orakel, `test/corpus/engine-walk.ts`, semantisk draw-op-sammenligning ved
±0.01 — se `test/golden/compare-xdot.ts`) afdækker den samme mekanisme
uafhængigt af den dot-motor-SVG-undersøgelse, der er nævnt ovenfor: twopi `2239` (1
draw-op-forskel — vippet i tekstposition for `_ldraw_`-kantlabelen, den samme
`poly_init`-enhedshjørne-trigonometri-ULP, der kaskaderer gennem `floor()`-xlabel-
R-træ-kæden; `2343`, `share-b29` og `windows-b29`, oprindeligt accepteret
under denne post, blev *rettet* 2026-07-11 ved den trofaste fmadd-kontraktion i
`polylineMidpoint` — se afsnittet om b29-familien nedenfor) og circo `241_0` (41
draw-op-forskelle, Δ≈0.2pt på kanten `1->2`'s førte bezier — det samme
CDT-diagonal-korridorvip; beslutningsjournal, 2026-07-10, indlægget „CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed“; **pensioneret 2026-10-23** — conformant, siden porten tager host-libm's
`cos`/`sin` til forhindringens 8-kant, se 16.1-genberegningen ovenfor). Accepteret på motorsporniveau via
`test/corpus/accepted-divergences-engines.json`, forbundet i
`PARITY-twopi.md`/`PARITY-circo.md` af `parity-report.ts` — den samme forbindelse, som
`accepted.ts` udfører for dot-sporets `PARITY-dot.md`.

**circo `2475_2` og `2095_1` — cocirkulær `hypot`-uafgjort for closestNode
(rettet).** I én komponent med 28 knuder i denne graf med 10762 knuder vælger
circos `getRotation` (`circpos.c:73-92`) blokknuden, der er tættest på layoutets
origo, via `hypot` for at afgøre underblokkens rotation. To cocirkulære knuder
er reelt lige langt væk; V8's korrekt afrundede `Math.hypot` og Apple libm's
`hypot` runder den afstand 2 ULP forskelligt, hvilket vipper det strenge `<`,
vælger en anden knude og roterer/spejler underblokken ~20° (18 knuder flytter
sig, maks. 296.7pt; de øvrige 10744 knuder er bit-identiske, ligesom bloktræet,
cirkelrækkefølgen og hver `centerAngle`). `2095_1` ramte det samme uafgjorte
tilfælde (2197 draw-op-forskelle, tre stive blokrotationer). Begge var
accepteret indtil 2026-10-16, hvor søgningen efter nærmeste knude skiftede til
portens bit-eksakte model af Apples `hypot` (`src/common/libm-hypot.ts`); begge
er nu konforme. Selvstændig repro: `.agent-notes/circo-2475-590-repro.dot`; fuld
RCA: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — radial-koordinat-ULP forstærket af xlabel-R-træet.**
(Historik siden graphviz 16.1.2: `2470` forlod alle motorkørsler sammen med
[render-springet](#render-skip-16-1-2), og dets registerposter er trukket tilbage.
Den native `twopi` renderer den stadig.)

2470 er en graf med 140 kanter, hvis HTML-`<table>`-kantlabels klynger sig om
næsten sammenfaldende radiale ankre. I neato-familien placeres kantlabels
som eksterne labels af den grådige xlabel-placerer (`label/xlabels.c`),
som vælger det mindst overlappende kandidathjørne via et Hilbert-ordnet R-træ.
Portens splines og knudekoordinater matcher oraklet til emissionspræcision
(nul forskelle i spline/knude/bbox selv ved 1e-7), men én knudes radiale
`ND_coord.y` afviger med ~2 ULP (Apple libm `sin`/`cos` mod V8 `Math`) — langt
under overensstemmelseskravet, men den ligger på tværs af grænsen `floor(pos.y − sz.y/2)`
ved præcis 0 i `objplpmks`, så det objekts R-træ-rektangel vippes med
én enhed. Ændringen i Hilbert-rækkefølge/trægruppering får `RTreeSearch` til at beskære
en anden gren, så ~140 labels hver især knipser til det nabokandidathjørne
(hver forskel et fast trin på (+bredde, −linjehøjde)). Placereren, objekt-
rækkefølgen, rektangelafrundingen, `CombineRect` (som trofast afspejler C's min-min-
særhed) og Hilbert-nøglen i int32 blev hver verificeret trofaste; afvigelsen
er den opstrøms radiale trigonometri-ULP, uløselig af samme grund
som twopi `1855`. Accepteret 2026-07-11; fuld RCA:
`.agent-notes/twopi-2470-rca.md` (som også dokumenterer, at id'ets
„bestået“ om morgenen var en artefakt af en forældet orakelbinær, ikke en
portregression).

**osage `1855` — udtværing af fp-contract i forhindringshjørner (osage, rettet).** Adskilt fra twopi-
`1855`'s radiale spejlpost ovenfor: under osage er knudecentrene bit-nøjagtige
med oraklet, og de 110 draw-op-forskelle er tre forhindringsførte kanter,
placeret på spejlsiden af en knuderække (X bit-nøjagtig, Y spejlet). Ottekantforhindringens hjørner fra
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) afviger
fra C med 3–4 ULP, fordi clangs `-ffp-contract=on` smelter `a·b±c`-
kæderne i `ellipse_tangent_slope`/`line_intersection` sammen til FMA'er med enkelt afrunding,
mens V8 runder hver operation: C's fusionerede afrunding kollapser en rendekolonne
af hjørne-x-værdier til ét bit-identisk double (præcis kollineær),
portens splitter den i to værdier 1 ULP fra hinanden. Det vipper synlighedens
`clear()`-tangenstest — renden er ikke længere blokeret — og tilføjer ~20
synlighedskanter, og Dijkstra afgør op/ned-homotopiuafgjorten til
spejlsiden. Kontrolleret eksperiment: at injicere C's nøjagtige forhindringskoordinater
i den ellers urørte port giver **nul** afvigende
kanter, hvilket frikender kæden af lovlig arrangering, synlighed, Dijkstra og spline
fuldstændigt; at injicere C's libm `cos`/`sin` alene er en no-op. Accepteret
2026-07-11; fuld RCA: `.agent-notes/osage-spline-family-rca.md`. Rettet af `af7e291b`, som
modellerer oraklets fusionerede multiply-adds: gennemløbet 2026-12-16 har osage
`1855` bestået på xdot, json og plain, så dens poster for motorer, json og plain er
pensioneret. Samme gennemløb pensionerer json-posterne for fdp `2183`, `56` og
`graphs-viewport`, som nu er conformant.

**b29-familien (twopi, rettet).** De fire b29-varianter delte én knivsæg:
`EqmtTyp`-kantlabelen (`Node14732->Node14731`) sad på en eksakt uafgjort ved
placeLabels' valg af side, hvis udfald afhang af 1-ULP-drift i twopi-layoutet i de
omgivende objekter. Med den trofaste fmadd-kontraktion i `polylineMidpoint` (rettelsen
for states-familien, 2026-07-11) blev portens labelanker bit-identisk med oraklets, men
uafgjorten blev alligevel løst modsat på to af de fire varianter (`graphs-b29`,
`linux.i386-b29`), mens de to andre (`share-b29`, `windows-b29`) var conformante — og
`2343`'s accepterede A9- labelforskel forsvandt helt. Grænse: 1 draw-op, Δ12pt label-y.
Den 2026-10-20 begyndte hver Bézier-evaluering i porten at gå gennem én sammensmeltet
`bezier()`, da clang kontraherer graphvizs `Bezier` (`e37e72f0`). Det fjernede den
opstrøms drift: `graphs-b29` og `linux.i386-b29` er nu også conformante, og deres
accepter er trukket tilbage. Fuld RCA: `.agent-notes/twopi-states-rca.md`.

Den samme knivsæg i placeLabels optrådte på **osage**-sporet (accepteret 2026-07-11,
fuld RCA: `.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29` og `share-b29` (2
draw-op-forskelle hver — én kantlabels x-anker lander på 878.28 mod 841.06, placeret
symmetrisk om det bit-identiske splinemidtpunkt 859.67, dvs. ±halvdelen af labelbredden;
de to varianter spejler hinanden) og `1652` (2 draw-op-forskelle — to kanter vipper hver
et labelanker om et identisk midtpunkt, én i x og én i y, med bit-identiske splines og
pilespidser; oraklet renderer fuldstændigt, så dette er ikke den kendte native
timeout-flake). I alle tilfælde var kantgeometrien bit-nøjagtig, og kun uafgjorten i
valg af labelside blev løst modsat i omgivelser med 1-ULP-drift. Den sammensmeltede
`bezier()` fra 2026-10-20 (`e37e72f0`) fjernede også den drift: alle tre er nu
conformante, ligesom den uaccepterede osage-`2371`, og deres accepter er trukket
tilbage.

Osage-sporet har `polypoly`-tripletten (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; accepteret 2026-07-11, fuld RCA i
`.agent-notes/patchwork-tail-rca.md`): den eneste afvigende operation er
den nøgne transcendente `cos(π+θ)` ved et orientering-180-hjørne i en forvrænget firkant —
V8's `Math.cos` er korrekt afrundet, mens Apple libm's `cos` har en
argumentafhængig fejl på ±1 ULP (så kun under libm er `|cos(π+θ)| ≠
|cos(θ)|`); deltaet på 1 ULP i knudestørrelse fodres ind i packs `GRID`/`ceil`, vipper en
omkredsuafgjort, og qsort placerer to komponenter i hinandens pakkeceller —
et stift ombytning af hele knuder uden form- eller føringsfejl. Ingen
deterministisk omskrivning kan reproducere en ikke-korrekt-afrundet libm-
transcendental, den klassiske A9-form.

Den samme mekanisme blev bekræftet 2026-07-28 på den større søster
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, ny i de
905 elementer; 112 draw-op-forskelle, kun osage). Den afvigende operation
er det identiske sted for knude `9004`'s `cos(π+θ)` på 1 ULP — C's og portens `bb.x`-
værdier matcher den oprindelige RCA byte for byte — men på dette input med 76 knuder
løber udbredelsen i stedet gennem osages `arrayRects`: `acmpf` sorterer pakkeceller
efter den rå sum `width+height`, og libm's bredde, der er 1 ULP for høj, får
`9004` til at sortere strengt foran sine roterede søskende `9000/9002/9006`, mens
V8's korrekt afrundede værdi efterlader en eksakt uafgjort mellem 4, som den ustabile
qsort ordner anderledes — andre rækkemajor-celler, en ombytning af `9002`/`9006`
og en `fmax`-kaskade i kolonnebredde, der forskyder 8 naboer i x.
At fodre portens egen `arrayRects` med C's knudestørrelser mod portens knudestørrelser
reproducerer de 10 flyttede knuder fra kørslen med byte-matchende x-deltaer
og lukker dermed den kausale kæde.

To yderligere tilfælde på motorsporene blev årsagsanalyseret og accepteret 2026-07-11
(fuld RCA: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 draw-op-
forskelle, dengang tilskrevet den samme cocirkulære CDT-incircle-uafgjort som
circo-posten ovenfor; **pensioneret ved graphviz 16.1** — den er conformant siden
`f66ac638`, så korridorvippet mellem 14 og 8 punkter var den uspejlede
FMA-kontraktion og ikke en uafgjort) og circo
`windows-tree` (10 draw-op-forskelle på én viftekant — circos placeringstrigonometri
lander `node2.y` præcis én ULP over `node8.y` omkring den præcist symmetriske
værdi 18.0, og `closestSide`'s valg af dyna-hovedport vipper TOP/BOTTOM ved
den præcise uafgjort; knudepositioner og bokse er ellers bit-identiske med
oraklet; **udgået 2026-10-18** — det er konformt, siden portens DIST2 bruger clangs fusionerede form, som afgør netop denne uafgjorthed som C).

**sfdp-motorsporet — `241_0` (omklassificeret A9 → A1, 2026-10-23; pensioneret
2026-12-24).** Den har ingen forskel over 0,01 pt siden graphviz!5265
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)): driften
nedenfor er der stadig og flytter kun de sidste cifre, fordi begge sider nu fører
hver korridor i grafen (det native program tager fire endepunkter gennem den nye
gren). Resten af dette afsnit er historik.
<a id="a9-sfdp-fp-ties"></a> Sfdp's xdot-motorspor (`parity-sfdp.json`,
native `dot -Ksfdp -Txdot`, ±0.5) anførte her `241_0` som den cocirkulære
CDT-incircle-uafgjort. `fix(T28)` gendiagnosticerede den med et instrumenteret native sfdp:

- `241_0` — 7 draw-op-forskelle på kant 1->2 (`ptCount 8 vs 20`). Layoutet driver fra det
  første frastødende kraftled, hvor macOS-libm's `pow(dist, 2)` returnerer 1 ULP under
  korrekt afrunding (groveste niveau, iteration 22; se posten om host-libm-`pow` under
  Huller i layouttroskab), og adaptiv afkøling forstærker det til knivsæg-positioner, hvor
  kant 1->2 føres anderledes. Når native `pow`-værdier injiceres, bliver hver trace-linje
  og den endelige xdot identiske. Føringsresten set med injicerede positioner var dels
  et injektionsartefakt og dels V8's `Math.sin(9π/8)` (1 ULP forkert på arm64) i forhindringens 8-kant, som porten
  nu tager fra host-libm (rettelsen, der også gjorde circo `241_0` conformant). Det, der var tilbage, var A1-drift.

> **sfdp `42` omklassificeret A9 → A1-drift (graphviz 16.1-synkronisering).** Den
> blev anført her som en CDT/libm-incircle-uafgjort. Missionen fandt noget andet
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): det tidligere
> korridorvip var en port-side FMA-fejlportering i multispline-korridorens
> geometri, rettet af `f66ac638` (`fix(neato): mirror fma contraction in
> multispline routing geometry`); med native positioner injiceret reproducerer
> porten nu nativets xdot nøjagtigt. Den resterende rest (knudeforskydninger
> 0.06-0.65 pt) er iterativ drift, sat i gang af én 1-ULP-uenighed mellem Apple
> libm's `pow(dist, 2)` og portens ARM-`pow` på det groveste niveau og forstærket
> af de finere niveauer — A1 (se
> [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` omklassificeret A9 → A1-drift (2026-07-22).** Det blev tidligere anført
> her som „hypot-søsteren“ (drift under 0.7pt på kanterne af en knude med tomt navn
> `""->"4"`). Den rest var en **harness-artefakt**: attributionsinjektorens
> `GVTS_POS`-regex krævede ≥1 navnetegn, så knuden med navnet `""` aldrig
> blev injiceret og trak sine to tilstødende kanter med. Med injektoren rettet til at matche
> tomme navne (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`) injicerer sfdp `2095`
> til **0 rest** — ren kraftdrift, dækket af den beregnede A1-drift-
> klasse, ikke en FP-uafgjort i føringen. Dens accept pr. id blev fjernet fra
> `accepted-divergences-engines.json`. (Samme fund som fdp `2095` nedenfor.)

**Frisk kontrolleret eksperiment (2026-07-21).** En probe af native mod V8 `hypot`
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): at kompilere
systemets C-`hypot` og sammenligne med Nodes `Math.hypot` på repræsentative
afvigelsesinputs for flade kanter viser en uenighed på 1 ULP på 2 af 6 (Δ 7.1e-15 og
5.7e-14) — knivsæggen ved opdelingstærsklen, der vipper antallet af underinddelinger.
Uløselig: ingen portabel hypot reproducerer Apple libm (præcedensen med `arm-pow.ts`
for den samme grænse). `sfdp.241_0`, engang accepteret under denne klasse,
var A1-drift siden T28 og er pensioneret (se ovenfor). `sfdp.42` er **ikke** en del af denne klasse:
dens registerpost er A1 (`comparisons/sfdp-42.md`), og sonden ovenfor forklarede
den ikke.

**fdp**-xdot-motorsporet (`parity-fdp.json`, native `dot -Kfdp -Txdot`,
±0.5) viste tidligere den samme graf, `241_0`, som denne klasse: med oraklets
nøjagtige positioner før føring injiceret var der stadig 11 numeriske
`unfilled_bezier`-forskelle på én kant (`0->1#0`, maxΔ 3.39pt), og de blev
tilskrevet den cocirkulære incircle-uafgjort. Den tilskrivning var forkert.
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (2026-10-22) fandt en fejlportering i porten: GTS'
`swap_if_in_circle` bygger sine to nye flader som `gts_face_new(en, e5, e2)` og
`gts_face_new(en, e3, e4)` (`cdt.c:509-511`), og `gts_triangle_vertices` læser en
flade ud fra dens kantrækkefølge, så native angiver dem som (v3, v4, v2) og
(v4, v3, v1); porten gemte begge roteret ét trin, og multispline-routerens
`triCenter` summerede hjørnerne i den rækkefølge. Med rækkefølgen rettet matcher
fdp `241_0` native på alle spor (xdot består, json conformant, plain og stderr
ens), og dens poster i `accepted-divergences-engines.json` og
`accepted-divergences-json.json` er pensioneret. fdp's `2095` er derimod **A1-drift, ikke A9**: at injicere den
ene knude med tomt navn (efter at attributionsinjektoren blev rettet til at matche
knuder med navnet `""`) kollapser dens rest til nul — den tidligere „A9-hale“ var
den uinjicerede tomme knude, der trak sine tilstødende kanter med. Sfdp's `2095`-accept var
den samme blinde vinkel — en frisk regenerering af sfdp-attributionen (2026-07-22) med den rettede
injektor bekræftede, at den også injicerer til 0, og dens accept blev fjernet (se
noten `2095 reclassified` ovenfor).

**sfdp `2168_3` — Apple-libm-`sin` 1 ULP i `poly_init` (løst 2026-12-24).** Siden graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) fører begge sider kanten og udskriver intet, og xdot er byte-lig; `sin`-forskellen er der stadig og ændrer intet output. Resten af dette afsnit er historik. **Berørt:** sfdp `2168_3` (kun stderr: porten udskriver en ekstra `Pshortestpath`-advarsel; xdot-motorsporets gennemløb består, fordi begge sider falder tilbage til rette linjer). **Hvad der afviger:** `shapes.c:2329` beregner `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); for gamma = 1.0092081171617377 giver macOS-libm 0.8464104077694533, V8 den korrekt afrundede værdi 0.8464104077694532 (1 ULP). Forskellen når multispline-routeren (`neatosplines.c:428,444` → `multispline.c:598`) som routerpunkt 10/18, y 28.391789367446776 mod …78; det kocirkulære trapez (punkterne 9, 10, 15, 16) trianguleres derefter med en anden Delaunay-diagonal, så kant 1's korridorpolygon afviger, og `Pshortestpath` fejler på portens polygon. **Hvorfor accepteret:** et kontrolleret eksperiment, der kun injicerer den `sin`-værdi, gør stderr, trekanter, polygoner og xdot identiske med nativ (`atan2` alene gør det ikke); sfdp-positionerne er bitidentiske, og incircle-prædikatet, pathplan, `makeObstacle`-hypot og aritmetikrækkefølgen i konturringen er udelukket. At matche det kræver en bitnøjagtig model af Apples `sin`, hvis kildekode ikke er offentlig; ingen portabel kode kan gengive det (samme grænse som præcedensen `arm-pow.ts`). **Dokumentation:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), rækken 2026-10-20 T13.

---

### A10. V8 `Map`-størrelsesgrænse i polyomino-pakning (`2784`, fem pakningsbaserede motorer) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Status ved graphviz 16.1.3: aktiv, men ude af kørslerne og uden poster siden
2026-12-25** (sidste afsnit i dette punkt). 16.1.3 mætter sidestørrelsen
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), og det gør porten også, så `2783` og `2784`
er conformant i `dot`-undersøgelsen. Selve grænsen er uændret. Porten kaster
`Map maximum size exceeded` på begge id'er, på alle fem motorer, i xdot, `json` og
imagemap (30 af 30 kørsler, 2026-12-14). Det patchede 16.1.3-orakel gennemfører: på
`2783` med `circo` udskriver det step 2147483647 og 2 011 656 764 celler, de samme tal
som porten når, ved 68,4 GB resident (2026-12-15).

Resten af dette afsnit beskriver graphviz 16.1.2.

**Berørt:** `2784` og `2783` på `circo`, `twopi`, `neato`, `fdp` og `sfdp`.
Porten kaster fejl i xdot-, `json`- og imagemap-kørslerne for alle fem motorer. I
`plain`-kørslerne bliver det native orakel ikke selv færdigt inden for kørslens
budget på 300 s, så de rækker er orakelfejl (undtagelsen er `2783` på `sfdp`
`plain-ext`: nativt bliver færdigt, og porten kaster fejl). Nativt tager 180 til 410 s
på disse input, så en `json`- eller imagemap-række kan også læses som en orakelfejl,
når maskinen er belastet. På `dot`, `osage` og `patchwork` består begge.

`2783` har samme form som `2784` og kom med i kørslerne ved graphviz 16.1.2. Ved
16.1.2 havde dets 15 porteringsfejl-rækker ingen registerpost, så dashboards viste
dem som uaccepterede porteringsfejl; det samme gjorde de `2784`'s `json`-rækker på
`twopi`, `neato`, `fdp` og `sfdp`. Fra `1ac8efd5` og indtil 16.1.3-posterne ovenfor
havde ingen af de 30 rækker en.

**Hvad der sker.** `lib/pack/pack.c` registrerer de celler, en komponent optager,
i et `PointSet`. For `2784` (en enkelt knude, 3e16 pt høj, `splines="ortho"`)
kræver den trofaste heltalsaritmetik for `step`/placering 2 011 656 764 celler;
native 16.1.0 gennemfører på 482 s med 67.3 GB resident (101 GB spids). Portens
`PointSet` er et JavaScript-`Map`, som V8 begrænser til 2^24 poster, så det kaster
`Map maximum size exceeded`.

**Hvorfor accepteret.** En kørselsmiljøbegrænsning under koden, ikke et
logikhul; årsagen er den trofaste aritmetik i `97fcccd8` (før den beregnede
porten et lille, forkert layout og nåede aldrig grænsen). Det accepterede udfald
er en kastet fejl frem for en `diverged`-dom, så indtil 2026-12-26 erklærede
posterne i `accepted-divergences-engines.json`, `accepted-divergences-json.json` og
`accepted-divergences-map.json` `verdict: "port-error"` med
`errIncludes: "Map maximum size exceeded"`. Evidens:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Udelukket fra kørslerne siden 2026-12-25.** Begge id'er står i
`test/corpus/engine-exclusions.json` for disse fem motorer: det native program bruger
minutter og cirka 65 GB hver gang for at bekræfte denne grænse. Deres registerposter
er pensioneret. En anden fejl på disse id'er ville ikke længere dukke op i kørslerne.

### A11. GTS-Delaunay-fladerækkefølge ved degenereret input — LUKKET {#a11-gts-delaunay-face-order-on-degenerate-input}

Lukket af [U13](#u13): oraklet triangulerer uden GTS og giver sine flader i én fast
rækkefølge, som porten følger ([#433](https://github.com/knowvah/dot-engine/issues/433)).
GTS nummererede flader i rækkefølgen af en tabel med pointere som nøgler, så natives
egen rækkefølge skiftede mellem kørsler: 60 kørsler på ét degenereret input gav 22
output. `test/triangulation/oracle.test.ts` sammenligner fladerne med C's, i
rækkefølge.

### A12. Intet `<stdin>: `-præfiks på lexer-fejl {#a12-no-stdin-prefix-on-lexer-errors}

**Berørt:** Syntaksfejl i DOT rapporteret af lexeren (`aagerror`) på stderr.

**Hvad der adskiller sig.** Den native `dot`-CLI, der læser standard input, udskriver `<stdin>: syntax error in line N …`; porten udskriver samme meddelelse uden præfikset `<stdin>: `.

**Hvorfor accepteret.** `aagerror` (`lib/cgraph/scan.l:157`) tilføjer `InputFile: ` kun når `InputFile` er sat. CLI'en sætter den til `<stdin>` ved læsning af standard input; biblioteksindgangen `agmemread`, som porten afspejler, lader den være usat og udskriver intet præfiks. Porten har ingen CLI, så der er ingen `InputFile` at rapportere. stderr-proben normaliserer præfikset ved sammenligning.

### A13. Frigivet udfyldningsfarve i `_background`-genafspilningen (svg) — LUKKET {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 frigiver stopfarverne i en gradient-`bgcolor`, efter at `emit_xdot` har
genafspillet grafens tegneoperationer, ikke før (upstream-issue
[2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). En operation uden egen
udfyldningsfarve udskriver nu gradientens første stop også i native output, sådan som
porten altid har gjort. `src/gvc/emit-xdot.test.ts` og `draw-replay-a13` sammenligner de
to nøjagtigt.

### A14. Én hjælpekant for hvert par af søskendeklynger (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Berørt:** `2475_1` på `dot`, en graf med 5 711 søskendeklynger. Under V8's standard-heap (4 192 MB på referenceværten) ender portens rendering i `JavaScript heap out of memory`, så dot-undersøgelsen giver dette ene id en større heap (`PORT_HEAP_MB` i `test/corpus/survey.ts`).

**Hvad der sker.** `separate_subclust` (`lib/dotgen/position.c:454`) tilføjer én hjælpekant til begrænsningsgrafen for x-koordinaten for hvert par af søskendeklynger, hvis `rank`-intervaller overlapper, og de forbliver alle allokeret indtil `remove_aux_edges`. I `2475_1` overlapper hvert par: 16 304 905 kanter. Native 16.1.0 bruger omkring 423 B på hver og topper ved 8,41 GB resident. Porten bygger de samme kanter i samme rækkefølge (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Hvorfor accepteret.** Væksten er C-algoritmens egen, kvadratisk i antallet af søskendeklynger, og alene natives spids er det dobbelte af V8's standard-heap. Portens egen andel er væk: en hjælpekant kostede før 995 B, fordi hver også bar to `Port`-objekter og et tomt attribut-`Map`; nu koster den 458 B. I tabellen er `cN` de første N klynger i `2475_1`, og hver celle angiver spidsen i resident hukommelse og køretiden.

| Input | Klyngepar | Native 16.1.0 | Porten før rettelsen | Porten |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319 600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8,41 GB, 1 412 s | `JavaScript heap out of memory` | 10,15 GB, 4 197 s, `conformant` |

Evidens: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Farvestrenge escapet i svg `fill=` og `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Berørt:** svg-output for en farveliste, hvis første element er et kendt farvenavn, og hvis senere elementer indeholder `"`, `&`, `<` eller `>`, på et punktknudes udfyldning eller en pilespids' udfyldning, for eksempel `fillcolor="red:\" onclick=\"x"`.

**Hvad der adskiller sig.** For svg beholder et kendt farvenavn hele listestrengen, og native skriver den rå ind i attributten (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), så `"` afslutter attributten, og `onclick="x"` bliver en attribut for sig: `<ellipse fill="red:" onclick="x" …>`. Porten XML-escaper strengen: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Tekstudfyldningen (`svg_textspan`) escapes på samme måde. En farvestreng uden disse fire tegn skrives byte for byte, som native skriver den.

**Hvorfor accepteret.** Dette er en sikkerhedsrettelse, foretaget ved vedligeholderens afgørelse (#319, 2026-12-11) i stedet for ADR-0003-reglen om, at kun en medført upstream-rettelse må ændre portens adfærd: nativs output lader ubetroet DOT tilføje attributter, såsom hændelseshandlere, til SVG'en. Upstream-issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` fastlåser det escapede output for proben `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. Et ufuldstændigt tegn i slutningen af en xdot-streng droppes {#a16-partial-character-in-an-xdot-string}

**Berørt:** xdot-tekst skrevet i hånden eller af et andet værktøj, når en strengs byteantal slutter inde i et flerbytetegn. Sådan tekst kommer tre steder fra: `_background`, en gemt tegneattribut, som `-Tjson` læser tilbage (for eksempel `_tldraw_`), og en, som `getDrawOps` læser, fordi rendereren ikke erstattede den (for eksempel `_draw_` på en usynlig knude). Graphviz skriver aldrig et sådant antal. Intet korpusinput vides at indeholde et.

**Hvad der afviger.** Strengen slutter ved sit sidste hele tegn. Det native program (`lib/xdot/xdot.c:parseString`) beholder også de første bytes af det næste, som ikke er gyldig UTF-8: `T 1 2 0 5 1 -ÿ` har teksten `""` i porten og den ene byte `C3` nativt. En meddelelse, der nævner strengen, ændrer sig med den: for `S 5 -bold中` advarer det native program om, at stilen `bold` + `E4` ikke understøttes, og porten læser den understøttede stil `bold` og udskriver intet. Antallet af operationer og parsefejlflaget er de samme: begge stopper ved antallet og dropper operationerne efter det uden advarsel.

**Hvorfor accepteret.** Vedligeholderens afgørelse om [#330](https://github.com/knowvah/dot-engine/issues/330): operationsstrømmen følger C, og det ufuldstændige tegn droppes. `src/xdot/parse-string-bytes.test.ts` fastlåser det mod libxdot's output.

### A17. Topologisk fiskeøje: endelige positioner, hvor C dividerer med nul {#a17-topological-fisheye}

**Berørt:** kun `@knowvah/dot-engine/topfish`, for en graf med én knude, en, hvis knuder alle ligger på ét sted eller på én linje, eller en med så mange knuder på ét sted, at et helt nabolag (op til 41 elementer) ingen udstrækning har.

**Hvad der afviger.** Smyrnas `rescale_layout_polar` (`lib/topfish/rescale_layout.c`) dividerer med layoutets højde og med den gennemsnitlige kantlængde omkring hvert element og giver NaN eller uendelig, når en af dem er 0. Porten giver altid endelige positioner inden for området. Den viser også fokus som et element for sig, når flere end `fineNodes` knuder ligger på det, hvor C kan flette det sammen. Fire ting har ingen betydning for, hvilke billeder der er rigtige, men får portens til at afvige fra en given kørsel af Smyrna: rækkefølgen af naboer (C's følger hukommelsesadresser), valget mellem to diagonaler for punkter på en cirkel, de tilfældige tal (faste her) og området, som ikke skæres til hele tal.

**Hvorfor accepteret.** En viser kan ikke tegne en knude på NaN. [ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) opfører hver forskel med dens begrundelse. `test/topfish/oracle.test.ts` sammenligner hvert trin med C's og fastlåser, for hvilke grafer C ikke giver nogen endelig position; `src/topfish/topfish.test.ts` tjekker portens på de samme grafer.

### A18. Overlapfjernelse: Delaunay-kanterne for punkter på én cirkel — LUKKET {#a18-delaunay-edges}

Lukket af [U13](#u13): oraklet følger nu de samme regler som porten ([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)), og alle 14 accepterede xdot-rækker består, ligesom deres `json`-, imagemap- og `plain`-rækker. Ingen post er tilbage. Fra 2026-12-23 ([#430](https://github.com/knowvah/dot-engine/issues/430)) og indtil da tog porten diagonalen fra det lavest nummererede af fire punkter på en cirkel, hvor det native program tog den, GTS tilfældigvis nåede, og porten beholdt kanter i det konvekse hylster, som GTS udelod. [Sammenligningssiden](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) bevarer optegnelsen.

---

## Medtagne upstream-rettelser (U-serien) {#u-series}

Overensstemmelsesoraklet er graphviz 16.1.3 plus patcherne i
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
U1's rettelse blev flettet upstream efter 16.1.3-tagget, som `e0c59b69a` (graphviz 17.0.0).
Den medtagne patch er nu den flettede commit, cherry-picked over på 16.1.3-tagget.
En række kommer først med i U-serien, når dens upstream merge request er oprettet
(ADR-0003, D2); patchen er medtaget fra da af, og porten følger C-rettelsen. En
rettelse, der kun findes som en gren eller et issue i forken, bliver, hvor den er
(for eksempel under A15 eller del 10). En post i U-serien er ikke et accepteret delta:
porten og det patchede orakel er enige, og patchen droppes, når rettelsen når en
udgivelse, vi fastlåser.

U2 til U4 blev medtaget 2026-12-12, forud for porten
([#374](https://github.com/knowvah/dot-engine/issues/374)). Porten følger U2 siden
[#376](https://github.com/knowvah/dot-engine/issues/376), U3 siden
[#377](https://github.com/knowvah/dot-engine/issues/377) og U4 siden
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Rettelse | Upstream (MR/issue) | Patch | Status | Droppes når |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` i `-Tplain` og `-Tplain-ext` læser ikke længere frigivet hukommelse, når den udskriver en etiket, der ikke skal i anførselstegn ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | flettet upstream (17.0.0), medtaget på 16.1.3 | når pin flyttes til en udgivelse, der indeholder `e0c59b69a` |
| U2 {#u2} | En knude i både et cluster og et ranksæt forlader clusteret, uanset hvilket af de to der kommer først i inputtet, så clustere og ranksæt ikke længere slås sammen: `rank.c:collapse_sets` kører ranksættene før clusterne. Ændrer 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 og 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | flettet upstream, medtaget på 16.1.3; porten følger den siden [#376](https://github.com/knowvah/dot-engine/issues/376) | når pin flyttes til en udgivelse, der indeholder den flettede rettelse |
| U3 {#u3} | Et sæt, der er begrænset til både den første og den sidste rang, bliver på den første, med en advarsel, i stedet for at skabe en cyklus (`trouble in init_rank`): `rank.c:minmax_edges`. Et sæt er på den første rang som `min` eller `source` og på den sidste som `max` eller `sink`. Ændrer 1328 og 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | flettet upstream, medtaget på 16.1.3; porten følger den siden [#377](https://github.com/knowvah/dot-engine/issues/377) | når pin flyttes til en udgivelse, der indeholder den flettede rettelse |
| U4 {#u4} | `concentrate=true`: hovederne på sammenflettede kanter klippes til deres egen knude, gentagne kanter til og fra clustere tegnes én gang, og kanter til forskellige porte på en knude droppes ikke længere. Ændrer 2764, 2764_1, 2765, 2765_1 og graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | flettet upstream, medtaget på 16.1.3; porten følger den siden [#378](https://github.com/knowvah/dot-engine/issues/378) | når pin flyttes til en udgivelse, der indeholder den flettede rettelse |
| U5 {#u5} | neato frigiver ikke længere en polygon to gange eller lækker, når føringen af en enkelt kant fejler: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` uden dens hævning af pluginrevisionen, `842a7cf1f`, `54fcdfaab`) | flettet upstream, medtaget på 16.1.3; kun hukommelse, intet at portere | når pin flyttes til en udgivelse, der indeholder den flettede rettelse |
| U6 {#u6} | `mode=hier` med flere dimensioner end knuder skriver ikke længere forbi retningsvektorerne: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | flettet upstream, medtaget på 16.1.3; porten følger den | når pin flyttes til en udgivelse, der indeholder den flettede rettelse |
| U7 {#u7} | `mode=KK` med `model=circuit` eller `model=mds` indekserer sine matricer efter knude-id, ikke efter sekvensnummer. `model=circuit` giver nu et circuit-layout på en sammenhængende graf; før advarede den altid og brugte korteste veje: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | flettet upstream, medtaget på 16.1.3; porten følger den | når pin flyttes til en udgivelse, der indeholder den flettede rettelse |
| U8 {#u8} | fdp rydder pointerne til de afledte knuder, når den frigiver den afledte graf, og frigiver den, når et clusterlayout fejler: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | flettet upstream, medtaget på 16.1.3; porten rydder dem også, uden ændring i outputtet | når pin flyttes til en udgivelse, der indeholder den flettede rettelse |
| U9 {#u9} | `gvpack` holder sine clusterkloner ude af inputrecords og stopper kun ved fejl, ikke advarsler | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | flettet upstream, medtaget på 16.1.3; `gvpack` er ikke porteret | når pin flyttes til en udgivelse, der indeholder den flettede rettelse |
| U10 {#u10} | `TB_balance` summerer kantvægte i 64 bit: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | flettet upstream, medtaget på 16.1.3; intet at portere: porten lægger vægte sammen som doubles, der ikke løber over | når pin flyttes til en udgivelse, der indeholder den flettede rettelse |
| U11 {#u11} | Prism-overlapfjernelse regner kun to knuder for overlappende, når de gør det. Siden Graphviz 12.0.0 talte alle to knuder i nogenlunde samme højde, uanset hvor langt fra hinanden de var, så prism holdt dem adskilt og kunne ikke skrumpe et layout, der havde plads. En NaN-position får ikke længere sweepet til at gå ned: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | oprettet | en udgivelse, der indeholder den, er fastlåst |
| U12 {#u12} | Et kantendepunkt, som en afrundingsfejl lægger lige uden for føringspolygonen (mindre end 1e-6), får ikke længere `Pshortestpath` til at fejle: den nærmeste trekant tager det. Før mistede dot kanten, og de andre motorer tegnede den, og eventuelle parallelle kanter, ad én reservevej: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` bliver til `area2`. Ændrer graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record og tree-graphs-directed-structs på dot og nogle af 2168_1 til 2168_4, 241_0, 241_1, 42 og tree-graphs-undirected-ngk10_4 på circo, twopi, neato, fdp og sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | oprettet; porten følger den siden [#450](https://github.com/knowvah/dot-engine/issues/450) | en udgivelse, der indeholder den, er fastlåst |
| U13 {#u13} | Delaunay-trianguleringen bruger ikke længere GTS. Den er eksakt, tager diagonalen fra det lavest nummererede af punkter på én cirkel og giver det samme resultat ved hver kørsel. Den tjener prism-overlapfjernelse, sfdp's `smoothing` og kantføring uden om forhindringer, hvor andre trekanter kan give en anden rute: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; nye `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Afslutter A11 og A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` til `0036` | oprettet (de sidste tre som kladder); porten følger den siden [#433](https://github.com/knowvah/dot-engine/issues/433) | en udgivelse, der indeholder den, er fastlåst |

**U1's historik.** Indtil patch 0001 var den frigivne etiket en accepteret orakelfejl
(klasse A4, "canon() use-after-free"). `canon` (`lib/common/output.c`) frigav den
`agstrdup`'ede reference, før den returnerede strengen, så det native program
udskrev en tom eller ubrugelig etiket for tekst som `\N` efterfulgt af anden tekst.
Porten udskrev den korrekte tekst. Det patchede orakel udskriver også den tekst. Af
de 64 accepterede `plain`-poster, der hvilede på den, er 57 pensioneret: hvert id på
hver motor undtagen `graphs-b56`. De 7 `graphs-b56`-poster blev, med en ny
begrundelse: det native program skriver den etikets rå Latin-1-byte under
`charset=latin1`, og porten udskrev UTF-8. #207 pensionerede også de 7: med
byte-input skriver porten den samme rå byte
([A5](#a5-invalid-input-bytes-encoding-representation)). Upstream rettede defekten
ved kilden: den flettede `e0c59b69a` får `agstrcanon` (`lib/cgraph/write.c`) til
altid at returnere kalderens buffer, og ved 16.1.3 erstattede den commit den
oprindelige `output.c`-patch.

## Ventende 16.1.1-porteringer {#pending-16-1-1-ports}

Oraklet er flyttet fra graphviz 16.1.0 til 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Hver upstream-ændring nedenfor flytter nogle id'er væk fra porten, som her stadig følger 16.1.0, indtil ændringen er porteret. Tallene stammer fra re-baselinens klassifikation (`plans/graphviz-16-1-1-rebaseline/classification/`), som sporede hver ændring af dom mellem de to orakler til en årsag. Det er ikke accepterede deltaer: hver enkelt er åbent arbejde i sit issue.

| issue | upstream-ændring | id'er der flyttede sig ved 16.1.1 | motorer |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` springer en rank over, hvis indgående flade kanter er begrænsede | 34 undersøgelses-id'er conformant → diverged (23) eller structural-match (11), blandt dem `2368` og `2592`; `2854_1` og `2855` hænger ikke længere nativt og er nu conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` og 10 `pt-issue-*` fixtures (`test/golden/known-failing.json`) | `dot`; de 34 id'er forlader også hver motorgennemgang, som tager undersøgelsens conformant id'er |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho-segmentpermutation fra libc `rand()` | 6: circo `1658` (nu en orakelfejl), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` skriver kanter efter et legemes noder, i oprettelsesrækkefølge | 2: `1514`, `1581` | `-Tdot`, `-Txdot` output |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | lad layoutet fejle, når en hjælpekant er for lang | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` tæller mærkede ikke-tilstødende `other`-kanter for abomination-ranken | 1: `2723` (nativt styrtede ned ved 16.1.0; det afslutter nu med 1 og en SVG, som porten endnu ikke producerer) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | afvis en sti, hvis bokse alle er degenererede | 1: `2778` (samme mønster som `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | den udokumenterede `compact`-attribut fjernes | intet korpus-id; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | resten af 16.1.1's adfærdsændringer | ingen i korpusset eller goldens | — |


Input, der rammer hver ændring, spores i [#148](https://github.com/knowvah/dot-engine/issues/148).

**Status ved graphviz 16.1.2:** hvert issue i denne tabel er lukket, og dets ændring er porteret. Tabellen bevares som historik. De 34 id'er fra #158, de 4 fra #160, `2783` (#164) og 14 input, som 16.1.1 tilføjede, er conformant på `dot` igen og tilbage i hver kørsel.

## 16.1.2-porteringer {#pending-16-1-2-ports}

Oraklet er flyttet fra graphviz 16.1.1 til 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Re-baselinens klassifikation (`plans/graphviz-16-1-2-rebaseline/classification/`)
sporede hvert resultat, der ændrede sig, til en årsag. Kun to upstream-ændringer
flytter et korpusresultat: render-springet, beskrevet i næste afsnit, og
`mapc`-ændringen. Ingen af dem er et accepteret delta. `mapc`-ændringen er porteret
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` slår nu et
kantendepunkts navn op i clusterkortet og beholder clusteret, når `is_a_cluster`
holder, så et endepunkt, der navngiver et cluster med `cluster=true` eller i en anden
skrivemåde med store og små bogstaver, bliver til en clusterkant, som i native. Dens
ene korpus-id, fdp `2717` (det native program gik ned ved 16.1.1 og renderer ved
16.1.2), havde en ekstra knude `domestic_cats`; den er nu lig med natives
flertalslayout på svg, xdot, `-Tdot`, `plain` og `json`, og imagemap var allerede
conformant. Natives `2717` er ikke-deterministisk: over 20 kørsler pr. format giver
det et af to layouts, flertallet i 13 (`plain`) til 18 (`json`) af dem
(`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). Render-springet er ikke
porteret ([#299](https://github.com/knowvah/dot-engine/issues/299)): porten beholder
libgvc's adfærd og renderer efter en layoutfejl. Dens 26 `dot`-undersøgelses-id'er og
5 motor-id'er er orakelfejl, og dens 3 golden-filer beholder deres 16.1.1-reference;
se [16.1.2 render-spring](#render-skip-16-1-2).

Graphviz 16.1.2 tilføjer syv input.
[#298](https://github.com/knowvah/dot-engine/issues/298) lod seks af dem komme med i
korpusset: `2745`, `2762`, `2762_1`, `2764`, `2764_1` og `2870_3`. `2762`, `2762_1`,
`2764` og `2764_1` er conformant på svg, xdot, `-Tdot`, `plain`, `json` og imagemap;
`2745` var et render-spring, indtil det patchede orakel tog graphviz!5211
([U3](#u3)). `2764` og `2764_1` er upstreams input til reserveløsningen i
`conc_slope`, når en knude ingen ind- eller udgående kanter har, som
[#301](https://github.com/knowvah/dot-engine/issues/301) porterede: på de to input
begrænsede porten derefter endehældningen på én kant, som 16.1.2 gør, og tegningen
var den samme, fordi det kurvestykke af ruten, som den hældning former, ligger inde i
hovedknuden. Intet output flyttede sig dengang på korpussets 21
`concentrate=true`-input (126 rækker med id og format på `dot`), deres iberegnet.
Siden graphviz!5212 ([U4](#u4)) føres den gentagne kant, der nåede reserveløsningen,
ikke, så ingen af de to input når den længere. `2870_3` kastede fejl i porten, indtil
[#300](https://github.com/knowvah/dot-engine/issues/300) porterede den ændring, der
rettede det nativt (`flat_edges` springer selvløkker over i `other`-gennemløbet, så en
rang-0-løkke med etiket ikke længere tilføjer en tom rang); den er nu conformant på de
samme seks formater. Den syvende, `2760`, blev sat i karantæne som `oracle-crash`:
native 16.1.2 går ned med en segmentation fault på den, og upstream markerer dens test
som en forventet fejl. Det patchede 16.1.3-orakel renderer den ([U2](#u2)), og porten
er lig med det på de samme seks formater siden
[#376](https://github.com/knowvah/dot-engine/issues/376), så
[#357](https://github.com/knowvah/dot-engine/issues/357) lod den komme med. Uændret
16.1.3 går stadig ned med en segmentation fault på den.

[#298](https://github.com/knowvah/dot-engine/issues/298) lod også seks input komme
med, som var i karantæne som `oracle-crash`, men ikke får oraklet til at gå ned:
`2746`, `2761`, `2761_1` og tre filer uden for `tests/`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` og `tree-graphs-directed-structs`. Native 16.1.2 afslutter
med 1 på hver med en layoutfejl, så alle seks var render-spring; `2761` og `2761_1`
renderes, siden oraklet medtager [U2](#u2), og de tre `tree-*`-id'er, siden det
medtager [U12](#u12).

**Status ved graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303) og [#314](https://github.com/knowvah/dot-engine/issues/314) er lukkede og porteret, og [#299](https://github.com/knowvah/dot-engine/issues/299) er lukket som ikke porteret (render-springet, næste afsnit).

## 16.1.3-porteringer {#pending-16-1-3-ports}

Oraklet er flyttet fra graphviz 16.1.2 til 16.1.3 ([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)). Genbaselinjens klassifikation (`plans/graphviz-16-1-3-rebaseline/classification/`) sporede hvert resultat, der ændrede sig, til en årsag: en ændring i 16.1.3, en portcommit på main, et forældet register eller nativ varians. To upstream-ændringer flytter et korpusresultat. Ingen af dem er en accepteret afvigelse; hver er åbent arbejde i sit issue, fulgt fra [#363](https://github.com/knowvah/dot-engine/issues/363), medmindre dens række siger, at den er porteret.

| issue | upstream-ændring | id'er, der flyttede sig ved 16.1.3 | motorer |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` og `init_job_pagination` mættes (`f9c0849b3`, `9602a6669`) | 2: `2783` og `2784`, conformant → structural-match i `dot`-undersøgelsen. Begge forlod alle kørsler (56 rækker). Porteret: begge er lig med native på `dot` igen, og tabellerne ændres ved næste undersøgelse | `dot`; hver motorkørsel mister dem |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | fdp's `deriveGraph` og `genPorts` ordner knuder efter `ND_id` (`eb0eda57c`, upstream 2879) | 10 rækker på 7 id'er, alle orakel-ikke-deterministiske ved 16.1.2 og deterministiske nu. `1652`, `2108`, `2371` og `2475_2` består; `2475_1` afviger på grund af solver-drift; på `json` er `share-b124` conformant og `tree-doc-infosrc-plugins` accepteret. Porten ordner allerede efter oprettelse, som 16.1.3 gør | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | vægtmætning i `basic_merge` (#359: porteret, sammen med resten af `basic_merge` og `merge_oneway`. En graf, hvis sammenflettede vægte passerede INT_MAX, kastede fejl og tegnes nu. De andre vægtsummer løber over, som natives gør, siden [#403](https://github.com/knowvah/dot-engine/issues/403): `merge_chain`, `group`-faktoren og newranks `merge`. En sum, der løber over til en negativ vægt, kaster 32-bit-grænsefejlen, hvor native går ned eller afslutter med 1; se [#397](https://github.com/knowvah/dot-engine/issues/397)); `_background`-tekstoperationer; `parseString` med escapede omvendte skråstreger (#361: parsningen er porteret, sammen med [#330](https://github.com/knowvah/dot-engine/issues/330); de tekstoperationer, den fodrer i `_background`, tegnes ikke før #360); `pack` læser `sortv` som uden fortegn (#365: porteret. En negativ `sortv` løber nu over og sorterer sin komponent sidst, som native gør; porten plejede at læse den som 0 og sortere den først. Læsningen følger macOS libc, som højst læser 512 tegn af tallet, hvilket glibc ikke gør, så et orakel bygget på Linux læser en længere `sortv` anderledes. dot's komponenter får kun en `sortv` fra en `_cc_<n>`-undergraf angivet af brugeren, som porten ikke genbruger endnu, [#349](https://github.com/knowvah/dot-engine/issues/349)) | ingen i korpuskørslerne eller goldens | `dot`; xdot; xdot; `pack` |

### 16.1.3-input {#inputs-16-1-3}

Graphviz 16.1.3 tilføjer syv input: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` og `xdot_slash_span`. De var i karantæne som `pending-input`, indtil
[#357](https://github.com/knowvah/dot-engine/issues/357) lod dem komme med, sammen
med `2760` (forrige afsnit).

- **Conformant på `dot`:** seks af dem og `2760` er lig med det patchede native
  16.1.3 på svg, xdot, `-Tdot`, `plain`, `json` og imagemap.
  - `2753` og `2754` er ét input to gange: `flat_edges` med `nslimit1=0`.
  - `2880` bruger `splines=ortho`.
  - `xdot_span` og `xdot_slash_span` tegner ingen `T`-operation på nogen af siderne.
    Upstreams andet trin for `xdot_slash_span` (`neato -n1`) venter på
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` på `dot`:** det native program afslutter med 1 uden output. Afslutningen
  kommer fra biblioteket, ikke fra `dot`-kommandoens render-spring (næste afsnit):
  `lib/common/ns.c:x_cutval` melder `Error: overflow when computing edge weight sum`
  og afslutter. Porten udskriver den samme linje og kaster en `RenderError`
  (`src/layout/dot/ns-range.ts:cutvalOverflow`). Derfor lyder dens
  undersøgelsesrække `oracle-error`.
- **Andre motorer:** på de syv andre motorer er alle otte id'er lig med native på de
  samme seks formater, undtagen disse:

| id'er | motor | forskel | årsag | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | trekanten tegnes i en anden orientering | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` i `spring_electrical_embedding` afrunder en næsten-uafgjort forskelligt i macOS libm og portens `pow`; `pcp_rotate` gør driften til en rotation | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | positioner driver højst 0,037 pt | A1, den samme næsten-uafgjorte `pow` | [#257](https://github.com/knowvah/dot-engine/issues/257) |

De otte id'er har endnu ingen rækker i undersøgelsen eller kørslerne. De kommer med i
undersøgelsen og kørslerne ved vedligeholderens næste fulde kørsel. Klassifikationen
er `plans/issue-357-corpus-1613-inputs/classification.md`.

## 16.1.2 render-spring (ikke porteret, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 beholder springet; tallene i dette afsnit er ved 16.1.3.

Siden graphviz 16.1.2 renderer kommandoen `dot` ikke, når layoutet har meldt en fejl
(upstream-commit `19b33b581`, `cmd/dot/dot.c:main`): den afslutter med 1 og skriver
intet. Graphviz 16.1.1 afsluttede også med 1, men skrev det halvt lagte dokument. Porten
renderer stadig disse input, som 16.1.1 gjorde.

Vedligeholderen har afgjort [#299](https://github.com/knowvah/dot-engine/issues/299):
ikke porteret. Ved en layoutfejl (`agerr` på fejlniveau) skriver native `dot` 16.1.2
intet og afslutter med 1. Porten renderer tegningen og melder fejlen gennem
`console.error` eller til en handler, der er sat med `agseterrf`, sådan som libgvc's
`gvLayout` efterfulgt af `gvRender` gør. En tegning, der renderes efter en meldt fejl,
kommer fra et layout, der fejlede undervejs, så den kan være ufuldstændig.

Et program, der vil have `dot`s spring, kan bygge det ud fra fejlmeldingen: installér
en handler med `agseterrf`, renderér, gendan den forrige handler (kaldet returnerer
den), og kassér tegningen, når handleren har modtaget stykket `"Error"`. Hver
meddelelse når handleren i stykker: niveauet (`"Error"` eller `"Warning"`), derefter
`": "` og så teksten. Handleren gælder for hele processen, ikke pr. rendering, og
erstatter konsollen: uden handler går fejl til `console.error` og advarsler til
`console.warn`.

- Upstream-ændringen ligger i kommandoen, ikke i biblioteket. I `cmd/dot/dot.c:main`
  (linje 70-77 ved 16.1.2) kalder løkken over inputgrafer `agreseterrors()` efter
  `gvLayoutJobs` og kalder kun `gvRenderJobs`, når den returnerer 0. `-P`-grenen
  (`gvPluginsGraph`, linje 61-63) lægger stadig ud og renderer uden tjekket.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) returnerer det højeste fejlniveau,
  `agerr` har set siden sidste nulstilling, og rydder det, så en advarsel ikke
  springer renderingen over, og en fejl gør det.
- Ingen biblioteksfunktion kalder `agreseterrors`. Ved 16.1.2 er dens kaldere `dot`
  (`cmd/dot/dot.c:71` og `:75`) og Qt-GUI'en `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), to programmer.
- Derfor får et program, der linker libgvc og kalder `gvLayout` og derefter
  `gvRender`, stadig tegningen efter en layoutfejl. Porten er et bibliotek og gør det,
  libgvc gør.

Proben er `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| build | exit | output | fejlmelding |
|---|---|---|---|
| native `dot` 16.1.2 patchet, `-Tsvg` | 1 | 0 byte | stderr `Error: ordering 'bogus' not recognized.` |
| native `dot` 16.1.1 patchet, `-Tsvg` | 1 | 1306 byte | den samme linje |
| porten, `renderSvg(src, 'dot')` | n/a | 1294 byte, 2 knuder | `console.error`: `Error: ordering 'bogus' not recognized.` |
| porten, med en handler sat af `agseterrf` | n/a | tegningen | handleren modtager `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Uden et nativt dokument er der intet at sammenligne, så hver række nedenfor er en
orakelfejl, ikke en afvigelse og ikke et accepteret delta. Ikke hver
`oracle-error`-række er et render-spring: natives afslutning på `2750` kommer fra
biblioteket ([16.1.3-input](#inputs-16-1-3)), så den er ikke i denne tabel.

**`dot`-undersøgelsen, 26 id'er**, efter den første fejl, layoutet melder. 25 var i
undersøgelsen ved 16.1.1 (alle conformant undtagen `2781` og `2781_1`, som var
structural-match). Den anden 1 kom med ved
[#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. Den nye kørsel af
undersøgelsen ved 16.1.3 registrerer den som en orakelfejl.

| første fejl | id'er |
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

Fire id'er mere, `1581`, `2761`, `2761_1` og `2825`, stod i tabellen
(`install_in_rank` og `rebuild_vlists: lead is null for rank 1`), indtil det patchede
orakel tog graphviz!5195 ([U2](#u2)). Det native program renderer nu alle fire, og
porten er lig med det siden [#376](https://github.com/knowvah/dot-engine/issues/376).
Deres undersøgelsesrækker forbliver orakelfejl indtil næste fulde undersøgelse. På
`2761` og `2761_1` plejede porten at kaste fejl, fordi layoutet af en pakket komponent
ignorerer et fejlet trin til minimering af krydsninger
([#235](https://github.com/knowvah/dot-engine/issues/235)). Det hul er stadig åbent i
koden, men intet kendt input når det længere.

To id'er mere, `1328` og `2745`, stod i rækken `trouble in init_rank`, indtil det
patchede orakel tog graphviz!5211 ([U3](#u3)). Det native program renderer nu begge,
med en advarsel, og porten er lig med det siden
[#377](https://github.com/knowvah/dot-engine/issues/377). Deres undersøgelsesrækker
forbliver orakelfejl indtil næste fulde undersøgelse.

Fire id'er mere, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` og `tree-graphs-directed-structs`, stod i rækken
`Pshortestpath failed`, indtil det patchede orakel tog graphviz!5265 ([U12](#u12)).
Det native program fører nu deres record-port-kant, og porten er lig med det siden
[#450](https://github.com/knowvah/dot-engine/issues/450). Deres undersøgelsesrækker
forbliver orakelfejl indtil næste fulde undersøgelse. `1332` og `2470` fejler stadig,
på begge sider: `triangulation failed` kommer først, og de trekanter, der er lavet
indtil da, ligger 9,8 og 450 pt fra endepunktet.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Siden [#302](https://github.com/knowvah/dot-engine/issues/302) melder porten `2746`'s
`in routesplines, Proutespline failed` og `lost 00 1 edge`, som det native program
gør, og skriver stadig et dokument, hvor det native program ikke skriver noget
(render-springet, ikke porteret,
[#299](https://github.com/knowvah/dot-engine/issues/299)); testen er
`src/layout/dot/proutespline-fail-2746.test.ts`.

Fem id'er mere, `1879`, `2619`, `2821_0`, `2821_1` og `2821_2`, stod i billedrækken
indtil [#314](https://github.com/knowvah/dot-engine/issues/314): værktøjet kørte
native fra repositoriets rod, hvor de billeder, deres input nævner, ikke findes.
Native kører nu fra korpusroden, sådan som upstreams testsuite gør, og portens
workers måler billeder, som native gør (`test/corpus/corpus-image-sizer.ts`). Den nye
kørsel af undersøgelsen ved 16.1.3 fandt alle fem conformant, og de kom tilbage i alle
kørsler.

**Hver anden kørsel.** Kørslerne `-Tdot`, xdot, `json`, imagemap og `plain` og alle
syv motorkørsler henter deres id'er fra undersøgelsens conformant-mængde. Af de 29
undersøgte id'er, der holdt op med at blive renderet ved 16.1.2 (de 25 ovenfor og
`1328`, `1581`, `2825` og `graphs-structs`, som renderes igen), var 16 i den mængde, så
de 16 gennemgås ikke længere på nogen motor eller i noget format: `1213-1`, `1213-2`,
`1323`, `1323_1`, `1328`, `1332`, `1581`, `1939`, `2470`, `2471`, `2516`, `2619_1`,
`2619_2`, `2796`, `2825` og `graphs-structs`. Deres accepterede poster i motorernes
registre er trukket tilbage. De fleste af dem renderer stadig nativt på de andre
motorer (89 af 112 par af id og motor), så motorerne mister dækning, de kunne beholde.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` og `2619` var også ude af kørslerne indtil #314 og kom tilbage ved den nye
kørsel ved 16.1.3; `1328`, `1581`, `2825` og `graphs-structs` kommer tilbage ved næste
fulde undersøgelse.

**På motoren selv, 5 id'er** (xdot-, `json`-, imagemap- og `plain`-rækker, alle
bestået ved 16.1.1):

| motor | id'er | fejl |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (porten udskriver ikke denne endnu, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Orakelfejl-registrene mærker disse fem `native-crash`, fordi klassifikatoren ikke har
nogen anden klasse for „hvert forsøg fejlede“; det native program afslutter med 1 uden
output og går ikke ned.

**Golden-filer, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` og
`pt-issue-31-zuduxu` beholder deres graphviz 16.1.1-reference, fordi 16.1.2 og 16.1.3
ikke skriver nogen (`test/golden/inputs/PROVENANCE.md`).

## Sporet lang hale (`dot`-attributter og kanttilfælde) {#tracked-long-tail-dot-attribute-edge-case}

Ved **standardindstillinger** matcher `dot`-motoren C-binæren inden for en stram deterministisk
tolerance på golden-korpusset (dommen `conformant`; se noten øverst).
De resterende forskelle er den **lange hale af attributter og
kanttilfælde** — den historisk svære del af enhver Graphviz-port. I modsætning til de
accepterede afvigelser ovenfor *vil* disse blive lukket; de spores live, med
tal, i
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Kategori | Hvad der afviger |
|---|---|
| **path-structure** | Kantsplineføring i bestemte konfigurationer (fx nogle tilfælde med flade kanter og tætte korridorer). |
| **element-count** | En funktion, der udsender flere/færre SVG-elementer end C i visse grafer. |
| **color-stroke** | Forskelle i emission af streg/udfyldning for bestemte stilattributter. |
| **parser-gap** | Et lille antal DOT-inputs, som parseren endnu ikke accepterer fuldt ud. |

Hvis din graf kun bruger almindelige attributter og `dot`-motoren, er du næsten
helt sikkert på den deterministiske tolerance-match-sti. Hvis et layout ser forkert ud, så tjek `PARITY-dot.md` for
den inputklasse — det er sandsynligvis et sporet punkt med en orakelfastlåst rettelsesmission,
ikke et ukendt.

> **Note om labeldrevne tilfælde.** Tekstmålingsklassen (A2) er lukket —
> ingen `dot`-graf accepteres længere under den. En graf, der i dag ligger på
> structural-match, er et sporet hul, ikke et skrifttypemetrik-delta.

### Pilespidser på modsatrettede kanter ved `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Når `concentrate=true` fletter et antiparallelt par (`A->B; B->A`) sammen til én
overlevende kant, skal den kant tegne en pilespids i **begge** ender. Det er nu
porteret (grenen `conc_opp_flag` i `arrow_flags`; se
`src/common/splines-clip.ts:arrowFlags`), så `graphs-b135`, `167` og `2087`
matcher (`element-count`-afvigelsen med den manglende pilespids og dens bivirkning
med uklippet spline-`@d` er begge væk).

Nogle concentrate-grafer **beholder en separat, allerede eksisterende rest**, som
pilespidsrettelsen **ikke** adresserer — det er en forskel i knudens **x-koordinat**-
position (x-netværkssimpleks / kompasport), ikke en pilespidsfejl:

- **`graphs-b15`, `graphs-b69`** — de store record-/klyngegrafer af „elevator“-typen.
  Concentrate aktiveres og fletter korrekt; resten er et knude-x-delta på ~1pt,
  der forstærkes til en `element-count`-/spline-`@d`-forskel. Selve pilespidsemissionen
  er nu korrekt (b69 får sine manglende pilespidspolygoner). Se
  agentnoten `b69-concentrate-undermerge` for årsagen til x-koordinaten.
- **`1453`** — afviger stadig på en `element-count`-årsag på øverste niveau, som er urelateret
  til pilespidsen i conc_opp_flag.
- **`2825`** — afveg på tidspunktet for denne pilespidsrettelse på en `element-count`-
  årsag på øverste niveau, urelateret til conc_opp_flag (ingen sammenfletning af
  modsatrettede par udløses dér); siden lukket af missionen fix-2825-rebuild-vlists,
  se A4 ovenfor. Den lægges ud uden fejl siden #376.

Det er sporede x-koordinat-/strukturelle punkter, **ikke** pilespidsfejl.

### Huller i layouttroskab fra fidelity-missionen 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

Fidelity-missionen 2.0 fik uporterede attributværdier til at fejle højlydt (se
tabellen `UNSUPPORTED_FEATURE` i
[Fejl og undtagelser](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Den efterlod følgende, registreret i `plans/v2-fidelity/decision-journal.md`.

**Højlydt.** Kun sfdp's `label_scheme=1` og `3` med `overlap=prism` eller `false`, som
får det native program til at gå ned ([nedenfor](#native-crashes-port-gaps)).

**Kendte huller, stadig tavse.** Porten renderer disse uden fejl og
afviger fra native Graphviz. Fundet af missionen `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); ikke accepterede afvigelser.

- **`getAdjustMode`'s advarsel „Unrecognized overlap value“ udsendes ikke.**
- **Roterede polygonhjørner kan afvige fra native i de sidste bit
  (uløselig: værtens matematikbibliotek).** `poly_init` orienterer hvert hjørne med
  `atan2`, `hypot`, `sin` og `cos`. Med bit-identiske inputs returnerer macOS libm og
  V8 forskellige sidste bit (fx `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` ved det næste hjørne:
  libm `…fffd`, V8 `…fffe`), så en boks med `orientation=20` får hjørne-y
  `-18` i porten og `-17.999999999999996` native. Native Graphviz selv
  varierer med platformens libm, og en browser kan ikke kalde den. Portens egen
  aritmetik matcher C (rækkefølgen i `RADIANS` rettet; 776 af 1664 stikprøvede hjørne-
  koordinater er bit-identiske, resten afviger kun gennem libm). Effekt:
  `polyOverlap`-afgørelser ved præcis berøring kan vippe; med native hjørner matcher hver
  afgørelse.
- **sfdp kan afvige fra native på macOS (uløselig: værtens libm-`pow`).**
  Diagnosticeret med en instrumenteret native sfdp: positionerne forbliver bit-identiske,
  indtil ét frastødningskrafts-led, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, altså `pow(x, 2)`), returnerer 1 ulp mindre end `x*x` fra macOS libm
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, korrekt afrundet
  `…396`; macOS `pow(v, 2) != v*v` for 20 af 16201 stikprøvede `v`). Det ændrer
  iterationens `Fnorm` i den sidste bit; sfdp's adaptive afkøling forstærker det
  til et anderledes (ofte spejlet) layout. Portens `armPow` er ARM's
  optimized-routines-`pow` (glibc ≥ 2.28), dvs. det, Linux-Graphviz beregner;
  macOS-oraklet er den afvigende. Udelukket: seeding (eksplicitte `start=`-værdier
  matcher), `pcp_rotate` (samme input giver samme output), positioner og
  det tiltrækkende led (bit-identiske). Eksempel: en enkelt trekant `a--b; a--c; b--c`
  ved standard-seed.
- **fdp kan afvige fra native gennem værtens libm-`cos`/`sin`.** fdp følger
  Graphviz efter 15.0.0 (frastødning efter hypot-afstand, `Mlimit`), med værtens
  libm-`hypot` gengivet bit for bit (`src/common/libm-hypot.ts`, 0 afvigelser på
  400k stikprøver). `atan2` på klyngeportstederne (`layout.c:getEdgeList`,
  `tlayout.c:initPositions`) beregnes korrekt afrundet
  (`src/common/libm-atan2.ts`, 0 fejl på 100k stikprøver), hvilket svarer til
  macOS' libm undtagen på de sjældne input, hvor macOS ikke afrunder korrekt
  (omkring 0,4 % af tilfældige input; `windows-KW91` og `share-b106` rammer et).
  dots `conc_slope` (`splines.c`, under `concentrate=true`; i porten
  `concSlope`) kalder den samme model for sine fire `atan2`-kald siden
  [#370](https://github.com/knowvah/dot-engine/issues/370); alle andre
  `atan2`-kald bruger `Math.atan2`.
  `cos`/`sin` ved portplaceringen (`T_Wd * cos(alpha)`) modelleres ikke
  (afgørelse på #209), og en forskel på 1 ulp dér mellem macOS' libm og V8's
  `Math.cos`/`Math.sin` flytter stadig layoutet: på macOS ligger
  `cos(-2.3840764867756761)` 1 ulp fra V8's værdi, og fdp's kraftløkke
  forstærker det til omkring 3 tommer. Golden-inputtet
  `parallel-cluster-ldbxtried` og korpusrækkerne `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` og
  `tree-doc-dotguide-compound` (én klynge-`bb` forskudt 1.6e-14) afviger alene
  af den grund: med macOS' værdier indsat er de lig native (graphviz 16.1.3).
- **VPSC-uafgjorte følger oprettelsesrækkefølge, ikke heap-adresse.** Native `IncVPSC::splitBlocks` gennemløber et `std::set<Block*>` sorteret efter heap-adresse, mens der indsættes i det, og `CmpNodePos` afgør uafgjorte positioner efter adresse, så native output for `overlap=vpsc|ipsep` og begrænset `mode=ipsep` varierer fra kørsel til kørsel ved lige positioner (ét tilfælde gav 21 forskellige resultater i 300 kørsler). Porten ordner uafgjorte efter oprettelsesrækkefølge og besøger altid nye blokke, så dens output er deterministisk. Uafgjorte sweep-hændelser følger libc++: porten indeholder en port af dens `std::sort`, så rækkefølgen ved uafgjorte svarer til native. Den svarer til en udtrukket native kørsel i de undersøgte tilfælde med uafgjorte. Tilfældet med 40 knuder (`dir1 n40`), der tidligere ikke matchede nogen af 29 udtrukne native resultater, er forklaret: i 332 native kørsler gav oraklets `libvpsc.a` 17 forskellige output, mens en native kopi, der kun ordnede `Blocks` efter oprettelsesindeks, gav 1 i 332, og porten er bit for bit lig med det. Blokkenes adresserækkefølge er hele forskellen i det tilfælde; påstanden er kun målt på `dir1 n40` (opfølgning 110).

### `dim`, `dimen` og `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato og sfdp lægger ud i `dim` dimensioner i alle tilstande, begrænset til Cs `MAXDIM` (10). `dim=3` alene lægger ud i 3-D, men skriver 2 koordinater; `dimen=3` alene sætter `dim` til 3 og skriver 3; `dim=11 dimen=11` skriver 10. Z-koordinaten er kun tilgængelig gennem attributterne `pos` og `z`; `getLayout` er uændret. fdp, circo, twopi, osage og patchwork forbliver 2-D, som C gennemtvinger. `mode=hier` over 2-D starter fra et (`dim`-1)-D-layout via `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), som er portet; en `mode=hier`-graf uden rettet kant eller uden hierarki bliver nu renderet i stedet for at kaste en fejl. `mode=major start=self` kaster stadig en fejl. Rendererens gren `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) er ikke portet: den kræver en enhed, der tegner z, og ingen her gør det.

### Native nedbrud og variation med heapadresser (del 10) {#native-crashes-and-heap-address-variation-part-10}

Hvert punkt angiver, hvad nativt gør, og hvad porten gør.

- **`mode=hier dim=3` med `len=0.001`.** Nativt dør af signal: 3 af 8 kørsler ved 19 knuder (SIGBUS) og 8 af 8 ved 27 knuder (SIGBUS, SIGSEGV, SIGTRAP). Stakken er `mfm_alloc` under `stress_majorization_kD_mkernel`, hvilket viser heapkorruption; det præcise sted er ikke bevist. Porten renderer, og hvor nativt overlever (19 knuder, 5 af 8 kørsler) er den byte-ens.
- **fdp's andet layout på én graf varierer med heapadresser i nativt.** `deriveGraph` og `genPorts` sammenligner knudepegere (`lib/fdpgen/layout.c:466,501,637`). Over 12 native kørsler hver falder rendering 2 af `graphs-fdp` som `plain` i 2 klasser (1 og 11 kørsler) og `1581` som `dot` i 2 klasser (8 og 4 kørsler); porten er byte-ens med 1-kørselsklassen for `plain` og inden for 5e-13 af 4-kørselsklassen for `dot`. Et nativt build med de tre sammenligninger på `ND_id` gentager sig 8 af 8 og er byte-ens med porten på `plain`. Et valg kun i porten: nativt `attach_attrs` slutter med `undoClusterEdges` (`lib/common/output.c:403-404`). Portens `json`- og `json0`-skrivere fortryder proxyerne før skrivning, som C gør; dens `dot`- og `xdot`-skrivere læser `__0:`-proxyerne, så for dem kører fortrydelsen ved næste layout, ikke ved rendering.
  Fork-issue: https://gitlab.com/knowvah/graphviz/-/work_items/4 (gren `fix/fdp-pointer-compare`).
- **neato på en undergraf.** Nativt sluttede med 139 ved layout af begge undergrafer i den ene testede graf, en almindelig undergraf og en cluster. Porten returnerer output.
- **`sep` eller `esep` uden et tal.** For en tom værdi, mellemrum eller et enligt `+`
  returnerer `sscanf` EOF, som `parseFactor` (`lib/neatogen/adjust.c:1019`) tager for
  succes: det native program fortsætter med to uinitialiserede tal. Porten læser ingen
  margen fra attributten, så standardmargenen gælder.

### Native nedbrud og hængninger i 2026-12-porteringerne {#native-crashes-port-gaps}

- **`label_scheme=1` eller `3` med `overlap=prism` eller `false` (sfdp).** Det native
  program går ned ved hver kørsel: `get_edge_label_matrix`
  (`lib/sfdpgen/post_process.c`) lader `x00` være null for disse skemaer, og
  `StressMajorizationSmoother_smooth` læser den. Porten kaster
  `UNSUPPORTED_FEATURE`. Skema `2` og `4` renderer, men det native program selv
  varierede mellem kørsler på nogle grafer, da det sidst blev målt, med GTS
  ([U13](#u13)).
- **`splines=compound` med en kant, der starter inde i en anden knude (fdp).** Det
  native program slutter aldrig: `Pobspath` (`lib/pathplan/cvt.c`) går tilbage fra en
  knude, der ingen forgænger har, og læser `dad[-1]`. Porten afslutter den vandring og
  tegner kanten.
- **Kantvægte, hvis snitværdier passerer 2147483647 (dot).** Det native program lægger
  snitværdier sammen i en `int` (`treeupdate`, `lib/common/ns.c`). Når en sådan sum
  løber over, går det native program ofte i uendelig løkke eller går ned. Porten
  beholder den eksakte sum og tegner grafen. Hvor det native program også tegner en,
  var de to ens ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` med kantetiketter under `neato -n2` eller `-n3`.** Det native program
  læser etikettekst, det allerede har frigivet, og går ned. Porten beholder
  etiketterne.

### Resultater fra del 11

- **Lange strenge i `xdot`- og `dot`-output (lukket).** Nativt bryder en citeret værdi med en afsluttende omvendt skråstreg efter 128 kolonner, eller efter rodgrafens `linelength`, når den er 0 eller mindst 60 (`lib/cgraph/write.c:160-195,670-677`). Porten ombryder nu `_draw_`-familiens strenge på samme måde, byte-ens med nativt.
- **fdp `json` og `json0` med kanter til clusters (lukket).** Nativt fortryder klyngekant-proxyerne, før json skrives (`lib/common/output.c:403`); porten udskrev `__0:`-proxyerne og fortryder dem nu først. Native 16.1.1 fdp afsluttede med 139 på `2717` i alle formater; 16.1.2 renderer den, og siden [#303](https://github.com/knowvah/dot-engine/issues/303) er portens `json` lig med natives flertalslayout (natives `2717` varierede mellem to ved 16.1.2; 16.1.3 giver kun det ene).
- **2-D `mode=sgd` (accepteret, A1).** Porten modellerer macOS' libm `hypot` ved `lib/neatogen/sgd.c:223` med `src/common/libm-hypot.ts`. Layoutet afviger stadig fra nativt i sidste bit af `exp` (`sgd.c:216`), med højst 0,01 punkter på den testede graf. En macOS-model af `exp` er ikke planlagt (#133, PR 119). Når de to knuder i et led falder sammen, er layoutet NaN, som natives er ([#208](https://github.com/knowvah/dot-engine/issues/208); se [A6b](#a6b-degenerate-nan-layout)).
- **En undergraf renderet før sin rod, på fdp og osage (lukket).** Nativt udskriver gemte attributværdier (en senere rendering beholder en tidligere renderings `_draw_`, `_ldraw_` og `xdotversion`), udskriver `inf` og `nan` som Cs printf og tester hver kants spline-boks mod sideklippet (`edge_in_box`, `lib/common/emit.c:2692`). Porten gør nu alle tre og er lig nativt, bortset fra én bounding-box-værdi for en cluster ved fdp's egen drift (1.6e-11 mod -3.3e-11). Nativ fdp varierer selv med heapadresser (`lib/fdpgen/layout.c:466,501,637`), også den første rendering af `graphs-fdp`, så sammenligningen bruger nativt med disse sammenligninger fjernet. Som bivirkning får `1581` som svg to tomme `<g id="edgeN">`-grupper for selvløkker med label, som nativt har dem.

---

## Bevidst ikke porteret (ikke-mål) {#intentionally-not-ported-non-goals}

Det er bevidste afgrænsninger af omfanget, ikke fejl. Biblioteket retter sig mod **SVG**
(plus de mellemliggende tekstformater `json` / `xdot` / `dot` / `plain` / imagemap).

- **Andre outputformater.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  og GUI-/interaktive backends er uden for omfanget. Brug SVG-outputtet og konvertér
  efterfølgende, hvis du har brug for et raster.
- **`page=`-paginering for SVG.** Native `dot` paginerer heller ikke SVG (SVG-
  enheden sætter intet pagineringsflag), så `page=` er en no-op på denne sti i begge
  implementeringer — dokumenteret her kun fordi det er et almindeligt punkt for
  forvirring.
- **`gvpr`** (grafbehandlingsscriptsproget) — uden for omfanget.
- **C++-bekvemmelighedswrappere** (`cgraph++`, `gvc++`) — C-API'et porteres
  først; et idiomatisk TypeScript-bekvemmelighedslag ville, hvis ønsket, være
  en separat pakke.
- **`fontnames=svg|ps` i tekstmåling i browseren.** I en browser bygger
  canvas-måleren sin skrifttype ud fra PostScript-aliassets
  `fontnames=native`-familieliste (`Times-Roman` → `Times, serif`), det samme
  skriftsnit, som SVG-emitteren renderer som standard. `TextMeasurer` bærer ingen
  grafkontekst, så grafer, der sætter `fontnames=svg` eller `fontnames=ps`, måles
  mod den native liste, mens SVG'en navngiver svg/ps-familien. Aliasvægte,
  som CSS ikke definerer (`book`, `demi`, `light`, `medium`, `roman`),
  udsendes ordret, som i C; browsere ignorerer dem og renderer normal
  vægt, og måleren måler normal vægt for at matche. Node-output
  er upåvirket (det bruger aldrig canvas-måleren).
- **Input med flere grafer og tomt-input-`NULL`.** `parse` og `renderSvg` læser én
  DOT-streng på samme måde som cgraphs `agmemread`. Efter den første grafs afsluttende
  tuborgklamme kalder `endgraph` (`lib/cgraph/grammar.y`) `aglexeof`
  (`lib/cgraph/scan.l`), som skubber et filslut-token tilbage, så intet efter den klamme
  bliver lekset: efterfølgende tekst, uafsluttede strenge eller kommentarer og
  yderligere grafer ignoreres uden fejl eller advarsel. `dot`-CLI'en kalder i stedet
  `agread` igen og renderer hver graf i en fil, så en fil med to grafer giver to
  SVG-dokumenter dér og ét her (portens rendering matcher CLI'ens første dokument på
  korpusfilerne med flere grafer `1845`, `2835` og `graphs-multi`, som forbliver i
  karantæne). For at rendere flere grafer skal kilden deles op, og `renderSvg` kaldes én
  gang pr. graf. For tomt input eller input med kun kommentarer returnerer `agmemread`
  `NULL`, og CLI'en udskriver intet; `parse` returnerer i stedet en tom urettet graf, og
  `renderSvg` renderer den, fordi API'et returnerer én `Graph` og ét SVG pr. kald.
- **At springe renderingen over efter en layoutfejl.** Siden graphviz 16.1.2 skriver
  `dot`-kommandoen intet og afslutter med 1, når layoutet melder en fejl. Ingen
  biblioteksfunktion gør det, så porten renderer, som libgvc's `gvLayout` og
  `gvRender` gør, og melder fejlen gennem `console.error` eller `agseterrf`
  ([16.1.2 render-spring](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Kun-native mekanikker** erstattet af browsersikre ækvivalenter: dynamisk
  plugin-indlæsning (`dlopen`) erstattes af statisk motor-/rendererregistrering;
  filsystemlæsninger (skrifttyper, billeder, konfiguration) erstattes af callbacks leveret af kalderen
  (fx `setImageSizer`). Adfærden bevares; mekanismen er en anden.

- **Billedtype og `imagepath`-advarsler.** Et billede, der kun er kendt via `setImageSizer` (uden resolver-bytes), har ingen type og udskriver derfor ikke advarslen `No loadimage plugin`; native læser altid filen og kender derfor altid typen. `GV_FILE_PATH` og `SERVER_NAME` respekteres ikke, og værten bliver aldrig spurgt om `imagepath`s `<dir>/<name>`-navn.

---

## Meld en afvigelse {#reporting-a-divergence}

Hvis du finder output, der afviger fra C og **ikke** er en accepteret afvigelse ovenfor,
ikke står i `PARITY-dot.md` og ikke er et ikke-mål, er det en fejl, det er værd at melde — C-
kildekoden er specifikationen, og ikke-anførte afvigelser behandles som fejl, ikke som
accepteret adfærd.
