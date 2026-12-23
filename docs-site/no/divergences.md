---
sourceHash: 12e049203426e13c7eb44063b32533dd79b0c4da6f11ebcabd9896a019643825
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kjente avvik fra C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine tar sikte på størst mulig troskap mot den kanoniske C-implementasjonen.
C-kildekoden er spesifikasjonen; en forskjell som ikke er oppført, behandles som en
feil, ikke som akseptert oppførsel.

> **Hva «samsvar» betyr her.** Korpusets paritetsdom `conformant`
> er en **stram deterministisk toleranse**, *ikke* bokstavelig byte-for-byte-likhet
> i SVG: numeriske koordinater og baner må stemme innenfor **±0.01**, og alt
> ikke-numerisk innhold (tagger, farger, tekst) må være nøyaktig likt
> (`compareSvg(…, 'deterministic')`). Gjennom hele dette dokumentet viser «samsvar» og
> «samsvarende» til den toleransedommen. Full definisjon:
> [Samsvar](./conformance.md).

Der utdataene *avviker*, havner de i nøyaktig én av tre klasser:

1. **Godkjente deltaer** — forskjeller vi har undersøkt, forstår helt ned til
   rotårsaken, og som vi **bevisst har valgt å ikke gjøre samsvarende**. Hver av dem er avgrenset,
   karakterisert og begrunnet nedenfor. Dette er ikke feil og vil ikke bli
   «rettet» uten en spesifikk, separat avgrenset grunn.
2. **Sporet lang hale** — kjente hull som *vil* bli lukket, hvert med en
   orakelfestet rettelse. Disse ligger med levende tall i
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Ikke-mål** — tilsiktede omfangsgrenser (formater og mekanikker vi aldri
   har hatt som mål å gjenskape).

De autoritative, kontinuerlig oppdaterte oversiktene er
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(paritetsdashbord per inndata mot innebygd `dot`) og
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(status for portering på algoritmenivå).

Den **maskinlesbare** sannhetskilden for hvilke grafer som er *godkjent* (klasse 1
nedenfor) er
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Verktøyene kobler den inn ved rapporteringstidspunktet: `PARITY-dot.md` skiller **godkjente deltaer** fra
den **sporede** restansen, og regelporten henter sin tillatelsesliste derfra. Prosaseksjonene
nedenfor forklarer hver oppføring (A1 er aktiv; A2, A3, A6b og A8 er lukket og
beholdt som historikk; A10 har ingen aktiv oppføring siden graphviz 16.1.3 tok id-ene ut av kjøringene, og er beholdt som historikk). To CI-tester
hindrer at denne listen stille råtner: `accepted-divergences.test.ts` sørger for at hver godkjent graf
fortsatt avviker, og `registry-staleness.test.ts` feiler når en oppføring i et register per motor ikke
lenger samsvarer med sin innsjekkede kjøringsrad.

---

## Godkjente deltaer (vi gjør dem bevisst ikke samsvarende) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Vi godkjenner et delta — i stedet for å jage byte-paritet — bare når **alt** av
følgende gjelder:

- Rotårsaken er en **portabilitetsbegrensning** (noe JavaScript-/nettleserkjøretiden
  ikke kan gjenskape nøyaktig), ikke en logikkfeil i porten.
- Forskjellen ligger **under persepsjonsterskelen** og er beviselig **avgrenset**.
- En rettelse ville hatt **uforholdsmessig kostnad og spredningsomfang** i forhold til
  gevinsten (typisk: den ville berørt en delt primitiv som brukes av hundrevis av
  allerede samsvarende grafer, med risiko for regresjoner for en gevinst på en
  brøkdel av en piksel).

Når vi godkjenner et delta, karakteriserer vi det her slik at forbrukere aldri blir overrasket.
Grafer som berøres av et godkjent delta, valideres mot et **strukturelt /
toleransebasert** krav i stedet for et bytekrav.

### A1. Flyttallsdeterminisme (kraftbaserte motorer) {#a1-floating-point-determinism-force-directed-engines}

**Berørt:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (de iterative
fjærmodellmotorene). *Layouten* til `dot`-motoren er **ikke** berørt av denne
iterative modelldeterminismen; de tidligere flyttallsdeltaene i `dot`s
spline-ruting (A3, A8) er lukket og beholdt nedenfor som historikk.

> **Omfang, historisk et uttestet forbehold — nå delvis målt.** Den
> **viktigste SVG-undersøkelsen for dot-motoren** (`test/corpus/survey.ts`) er fortsatt
> **kun for dot**: det innebygde orakelet kjøres under `GVBINDIR=/tmp/ghl1613-carried`, som
> lenker **bare** pluginene `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` går gjennom nøyaktig `core dot_layout`
> — ingen layoutplugin for `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` er til stede),
> og både orakel og port kjøres med `dot`-motoren. Korpus-id-er
> som `*_neato` / `*_circo` / `root_twopi` er altså *filnavn* som legges ut med
> `dot` i den undersøkelsen, ikke med sin egen motor, og A1 treffer **null**
> grafer der — ikke fordi motorene er bevist samsvarende, men fordi
> akkurat den undersøkelsen aldri bruker dem.
>
> **Men alle seks A1-motorene har nå sin egen undersøkelse med innebygd motor**, via
> `test/corpus/engine-walk.ts` + `parity-report.ts` (uavhengig av `GVBINDIR` —
> hver starter `dot -K <engine> -Txdot` direkte), på to ulike strenghetsnivåer
> som er dokumentert hver for seg nedenfor: `circo`/`twopi`/`osage` kjøres med samme
> **deterministiske ±0.01**-toleranse som dot-undersøkelsen, med rotårsaksanalyse per id
> («Godkjenning på motorsporet» nedenfor); `neato`/`fdp`/`sfdp` kjøres med en
> løsere **±0.5-karakterisering** med tilskrivning per id
> («Karakterisering av iterative motorer» nedenfor). Gjeldende tall på tvers av motorer:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Karakterisering.** Disse motorene kjører iterative numeriske layouter hvis resultater
avhenger av flyttallsavrunding — nærmere bestemt fused multiply-add (FMA) og
`Math.pow`, som kan variere mellom JavaScript-motorer og CPU-arkitekturer. Porten
følger Cs operasjonsrekkefølge der den kan (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — f.eks. låser `sfdp` seg til ~6 gjeldende siffer mot det
innebygde orakelet med en samsvarende PRNG og `fma` — men nøyaktig, identisk
gjenskaping av koordinatene er **ikke garantert på tvers av plattformer**. Topologien bevares; det
potensielle avviket ligger i de fine nodekoordinatene.

**Hvorfor godkjent.** Dette er en hard begrensning ved å kjøre i JS, ikke et designvalg
— samme familie som de (siden lukkede) `hypot`-/FMA-følsomhetene i A3/A8. Det finnes ingen måte å garantere
bit-identiske transcendente/FMA-resultater på tvers av alle målkjøretider, så et bytekrav
ville vært umulig å teste i stedet for bare dyrt. **Å vurdere A1** (i motsetning til
bare å ta forbehold) krevde et eget paritetsspor mot innebygd motor — bygget
2026-07-11 som `test/corpus/engine-walk.ts` + `parity-report.ts`, som undersøker hver
inndata under sin egen motor i stedet for `dot`. Det ærlige taket for dette arbeidet er
å **innsnevre** A1 til «ingen aktivt avvik på referanseplattformen», aldri å
fjerne forbeholdet om tvers av plattformer; resultatene så langt (nedenfor) holder seg til
det taket: `circo`/`twopi`/`osage` har hver avdekket og rotårsaksanalysert en håndfull
ekte A1/A9-tilfeller, og `neato`/`fdp`/`sfdp` ligger nå på 99.9/97.3/69.0 %
innenfor 0.5pt av innebygd over universet på 942 elementer (graphviz 16.1.3, målt før #336), noe som betyr at den portede
aritmetikken (`fma.ts`, `arm-pow.ts`, samsvarende PRNG) holder for de fleste grafer — og
hver avvikende id i universet på 942 elementer er individuelt tilskrevet ved injeksjon (løserdrift
mot portfeil) i stedet for å bli stående som uanalysert drift. Se karakteriseringen av iterative motorer nedenfor.

**Godkjenning på motorsporet: twopi-pilfamilien.** <a id="a1-twopi-arrows-family"></a>
Blokksitatet ovenfor beskriver SVG-undersøkelsen for dot-motoren, der A1 treffer null
grafer; det separate `twopi` **xdot-motorsporet** (`parity-twopi.json`, innebygd
`dot -K twopi -Txdot`-orakel, `test/corpus/engine-walk.ts`) kjøres *faktisk* under sin
egen motor og avdekker et konkret, verifisert A1-tilfelle på 9 korpus-id-er:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`,
og (lagt til 2026-07-28, nytt i universet på 905 elementer) søsteren
`tree-graphs-directed-oldarrows` i directed/ — hver avviker på én dominerende kant
(`Z->I` eller `i->Z`; 12–64 forskjeller i tegneoperasjoner). Injeksjons-A/B (beslutningsjournal, 2026-07-10, oppføringen «injection A/B verdicts:
twopi arrows family EXONERATED...») beviste mekanismen direkte:
å dumpe det innebygde `spline_edges`' inngangs-`ND_pos` og injisere det i
portens `splineEdgesShifted` gir **fullt samsvarende** utdata på
`graphs-arrows` (`Z->I` blir byte-identisk med orakelet, samme spline med 7/14 punkter)
— så avviket er 100 % nodeposisjonsdrift før rutingen ut av
`twopi`s PRISM-løser for overlappfjerning, og portens splineruting/-emisjon
er frikjent. Det synlige symptomet på 6 av de 8 id-ene er en omslag i antall
bezier-punkter (`unfilled_bezier[ptCount]: 8 vs 14`): antallet tilpassede deler fra `Proutespline`
er følsomt for hvilken side av en hindergrense den drevne nodeposisjonen
havner på, så en posisjonsforskjell under én ULP nedstrøms for PRISMs iterative
løsning slår om antallet segmenter i den tilpassede splinen (de to andre id-ene,
`graphs-arrowsize`/`nshare-arrows_dot`, viser samme drift som et mindre
rent posisjonsdelta uten omslag i antall deler). Godkjent på motorsporsnivå
via `test/corpus/accepted-divergences-engines.json`, koblet inn i
`PARITY-twopi.md` av `parity-report.ts` — den samme koblingen som `accepted.ts` utfører
for dot-sporet `PARITY-dot.md`.

`oldarrows`-RCA-en (2026-07-28) pekte ut det nøyaktige omslagspunktet for familiens
punktantallssymptom. Dens `i`–`Z`–`I`-vifte er kollineær på en ringdiameter, og
pathplan `directVis`' `intersect()` blokkerer en siktlinje når et hindertopppunkt
ligger «på» segmentet — der `wind()`s kollinearitetstoleranse på 1e-4
får selv en node 270pt unna segmentet til å telle som kollineær, og
`inBetween()` (som forutsetter kollinearitet) degenererer da til å teste bare
**x-projeksjonen**: toppunktet blokkerer hvis og bare hvis x ligger strengt innenfor
det ULP-brede intervallet mellom de to endepunktenes x-koordinater. Hvilken av de to
speilede radiale kantene som bøyer, avhenger derfor av ULP-rekkefølgen i siste bit for
tre nominelt like x-verdier fra PRISMs løsning — C bøyer `Z->I`
(nodens `i` aksetoppunkt havner innenfor intervallet sitt), porten bøyer `i->Z`
(nodens `I` toppunkt havner innenfor sitt eget). Å gjenskape `directVis` frakoblet på
hver sides dumpede hindersett reproduserer hver sides beslutning nøyaktig, og
å injisere orakelets `ND_pos` før ruting i porten gir 0 forskjeller
(`attribution-twopi.json`) — ruting og emisjon er byte-trofaste.

**Det native programmet gjentar ikke disse kantene (2026-12-13, #336).** Det native
programmet tegner `Z->I` og `i->Z` på to eller tre måter fra kjøring til kjøring, fordi
GTS ordner kanter etter allokeringsadresse. Siden #336 har porten én feil kant der den
hadde to, målt mot tegningen det native programmet oftest lager; mot en kjøring som
tegner `Z->I` rett, er porten dårligere enn før. Teksten ovenfor beskriver tilstanden
før #336. Det bes om en avgjørelse i
[#391](https://github.com/knowvah/dot-engine/issues/391).

`1855` er den radiale/stjerne-**speilvarianten** av den samme PRISM-FP-mekanismen
før ruting (godkjent 2026-07-11): de 31 bladene ligger nøyaktig på en sirkel, så
stjernelayouten er speilsymmetrisk og PRISMs overlappfjerning sitter på en
symmetri-ustabil likevekt; en forskjell på 1 ULP mellom V8 og libm i `cos`/`sin` ved 5
bladvinkler i `circleLayout`s `setAbsolutePos` velger det motsatte speilbassenget,
og hele den radiale layouten havner som det nøyaktige x-akse-speilbildet av
orakelets (maks. nodeforskyvning 6.04pt, bb bevart). Injeksjons-A/B beviste
begge retninger: å mate Cs nøyaktige `circleLayout`-posisjoner inn i portens PRISM
reproduserer orakelet node for node (3e-14), og å gjenopprette bare de 5
ULP-avvikende bladposisjonene snur hele layouten tilbake til portens
speil. Full RCA: `.agent-notes/twopi-radial-drift-rca.md` (beslutningsjournal
2026-07-11).

Den samme stjernen avviker også på `circo`-sporet (godkjent 2026-10-16, 599
draw-op-forskjeller, høyst 0.71pt). Porten etterligner clangs FMA-kontraksjon og
evalueringsrekkefølge i `circpos.c`, så 31 av de 32 posisjonene som går inn i
PRISM, er bit-eksakte. Den siste avviker med 1 ULP fordi V8 og Apple libm runder
av `cos`/`sin` ulikt ved tre barnevinkler i `positionChildren`. PRISMs
Delaunay-triangulering snur deretter én nesten kosirkulær diagonal på
speilaksen. Injeksjons-A/B: med de native `cos`/`sin`-verdiene samsvarer porten
med orakelet. Med V8s verdier gir den native builden orakelets layout i 22 av 30
kjøringer og portens layout i de øvrige 8, fordi GTS ordner kantene sine etter
allokeringsadresse.

**Karakterisering av iterative motorer: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
I motsetning til motorsporene `circo`/`twopi`/`osage` ovenfor, som holdes til ±0.01,
sammenlignes `neato`/`fdp`/`sfdp` ved ±0.5pt, og hver av deres avvikende id-er er
tilskrevet, som beskrevet nedenfor — `engine-walk.ts` registrerer et felt `tolerance: 0.5`
for disse tre, og `parity-report.ts` viser dem i en egen seksjon,
«Iterative engines (±0.5 characterization)», i
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
uttrykkelig **ikke** sammenlignbar med de deterministiske ±0.01-beståttandelene ellers
i dette dokumentet. Gjeldende tall mot graphviz 16.1.3 (univers på 942 elementer; beståttprosenten utelater
inndata C-orakelet ikke kan rendere, og inndata der nativ utdata varierer fra kjøring til
kjøring, jf. [Samsvar](./conformance.md)):

| motor | undersøkt | innenfor ±0.5pt | ikke samsvarende | portfeil / tidsavbrudd | orakelfeil | orakel ikke-deterministisk |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 942 | 939 (99.9 %) | 1 | 0 | 1 | 1 |
| `fdp`   | 942 | 907 (97.3 %) | 24 | 1 | 7 | 3 |
| `sfdp`  | 942 | 649 (69.0 %) | 292 | 0 | 0 | 1 |

De ikke-deterministiske inndataene, der nativ utdata varierer fra kjøring til kjøring, er utelatt fra hver beståttprosent: 3 på `fdp`, 1 hver på `neato` og `sfdp`. Graphviz 16.1.3 ordner nodene i fdp etter opprettelse ([#362](https://github.com/knowvah/dot-engine/issues/362)), noe som gjorde fem av de åtte til `fdp` deterministiske ved 16.1.2. Fire av dem består nå, og `2475_1` avviker på grunn av løserdrift. Portfeilen til `fdp` er `1879` (`splines=compound`: kantruting som unngår klynger er ikke portet, [#354](https://github.com/knowvah/dot-engine/issues/354)). Den kom tilbake i kjøringene da undersøkelsen ble kjørt på nytt ved 16.1.3: siden [#314](https://github.com/knowvah/dot-engine/issues/314) kjører nativ fra korpusroten, der den finner bildet sitt. `neato` og `sfdp` har ingen portfeil. `2783`, portfeilen på hver motor ved 16.1.2 ([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)), gikk ut av alle kjøringer ved 16.1.3 ([#358](https://github.com/knowvah/dot-engine/issues/358)). Fire av de sju orakelfeilene til `fdp` er [renderhoppet](#render-skip-16-1-2) på `fdp` selv.

(Universet vokste fra 933 til 942 ved graphviz 16.1.3 uten portendring. 11 id-er kom med i conformant-mengden i `dot`-undersøkelsen: `1367` (byte-tro inndata, `678646ad`), de fem id-ene fra #314 der nativ nå finner bildene, og fem inndata som #298 slapp inn. `2783` og `2784` gikk ut av den (#358).)

(Universet vokste fra 898 til 933 ved graphviz 16.1.2 uten portendring:
53 id-er som tidligere portrettinger allerede hadde gjort conformant, kom med i
kjøringene da `dot`-undersøkelsen ble kjørt på nytt, og de 18 id-ene med renderhopp falt bort.)

(Beståttprosenten for `fdp` økte fra 77.5 % fordi den tidligere innsjekkede kjøringen
var eldre enn portstatusen fra det forrige oppdraget.
Beståttprosenten for `neato` økte fra 90.5 % da de sammenslåtte stress-kjernene fra
16.1-disassemblyen nådde produksjonens kD-sti (oppfølginger etter 16.1, del 5, T15): 83
id-er som hadde avveket på grunn av solver-drift, består nå, blant dem den tidligere
godtatte resten per id `2619_2`, hvis godkjenning er trukket tilbake; ved graphviz 16.1.2 var de to `neato`-id-ene utenfor ±0.5pt `2784` (A10) og `2371` (A1-drift); ved 16.1.3 er `2784` ute av kjøringene og `2371` den eneste.)

(Den første kjøringen, 2026-07-11 med 762 elementer, målte 263/311/260 innenfor
±0.5pt — hoppet til dagens tall kom av rettelser per id som er landet siden,
først og fremst neatos uportede håndtering av `user_pos`/`P_SET`, konsolideringen av motorinitialisering,
og rettelsen av `setEdgeType` (makro mot funksjon).)

I motsetning til ved første kjøring ble hver avvikende rad i universet på 942 elementer
individuelt tilskrevet mot graphviz 16.1.3: injeksjonsverktøyet
(`test/corpus/attribute-divergence.ts`) mater det innebygde orakelets `ND_pos` før ruting
inn i porten og sammenligner på nytt, og hver gjeldende avvikende id er `drift-exonerated`
(portens ruting og emisjon reproduserer orakelet nøyaktig så snart løserdriften er
fjernet), bortsett fra fdp `2717` (en [ventende 16.1.2-portering](#pending-16-1-2-ports)),
fdp `1436` ([#211](https://github.com/knowvah/dot-engine/issues/211): sju av undergrafene har samme navn, så verktøyet kan ikke
plassere boksene deres) og sfdp `graphs-clustlabel` ([#315](https://github.com/knowvah/dot-engine/issues/315)). De seks fdp-radene `2768`,
`2768_1`, `2768_2`, `2769`, `2769_1` og `2769_2` lyder `drift-exonerated`, men
er den deterministiske feilen [#224](https://github.com/knowvah/dot-engine/issues/224); de godkjennes ikke under A1. Én er en separat godkjent rest per id: sfdp `241_0`s
host-libm-`pow`-drift (rediagnostisert av T28; injeksjonsraden lyder `drift-exonerated` siden `12dddc48`). sfdp `2556`s NaN-layout var en annen; den er lik den innebygde siden [#208](https://github.com/knowvah/dot-engine/issues/208), og godkjenningen er pensjonert ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` består siden
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (se fdp-avsnittet
under A9). fdp `2471` og sfdp
`2371` beholdt tidligere kantetikettposisjoner (`lp`) som avvek etter injeksjon, det vil
si at xlabel-plasseringen valgte en annen kandidat. `2471` ble løst da portens
`dotneato_closest` begynte å avrunde som clangs fusjonerte de Casteljau-evaluering og
DIST2: kantetikettenes ankre avvek med 1–2 ULP, noe som vippet plasseringens strenge
inneslutningstest. `2371` ble løst da portens R-tre begynte å kopiere rektangler som
verdier, slik C gjør. Den innebygde fdp-layouten for `2471` varierer fra kjøring til
kjøring, så raden registrerer én kjøring. (sfdp `42` er A1-drift, se [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
Klassegodkjenningen nedenfor formaliserer den frikjente mengden; levende tall i
dashbordene per motor
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Hvor sfdps solverdrift begynner (del 10, T2).** En instrumentert nativ sfdp, sporet mot porten på små id-er, avviker først i siste bit av `pow(dist, 1-p)` i frastøtingskraften (`lib/sfdpgen/spring_electrical.c:625,617`; porten `spring-electrical.ts:260`). På `flatedge` gir `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` `...8811p+2` nativt og `...8812p+2` i porten; `graphs-p` og `1767` begynner på samme måte. Adaptiv kjøling forsterker biten: den når `x[0]` i iterasjon 5, `max|dx|` er 2.4e-9 i iterasjon 100 og 3.9e-5 i 200, og steget snur i iterasjon 244. To kontrollerte kjøringer bekrefter det. Med nativets biter ved nøyaktig disse 8 kallene blir `flatedge`s spor på 62090 linjer identisk, og med macOS' ekte `pow` bak et Node-API-tillegg har 288 av de 292 id-ene som ikke besto, bitidentiske spor (de øvrige 4, alle `overlap=false`, skiller seg bare ved `xfinal`). Rekkefølgen på operasjoner og fusjon i solveren, multilevel, quadtree og sparse-kode er utelukket. Dette er vertens libm, akseptert under A1 (se `pow`-punktet i listen over kjente hull nedenfor); `src/` ble ikke endret, så tallene forblir 632 av 929. Eksperimentet som bare kjørte på macOS nådde omtrent 923 av 929; det måler orakelets `pow` og er ikke noe biblioteket kan gjøre på enhver vert. `Math.pow` i frastøtingskraften består 153 av de 292, men får 6 id-er som består i dag til å gå tilbake, så den ble ikke tatt i bruk. Tabellens sfdp-rad er lik den i [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 1 avvikende pluss 291 akseptert gir de 292 ved graphviz 16.1.3, og én id (`linux.x86-neatosplines_neato`) står der som ikke-deterministisk hos oraklet.

**Klassegodkjenning av A1-drift (iterative motorer, beregnet medlemskap).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
har én `"A1-drift"`-**klasse**-oppføring per iterativ motor (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — forskjellig fra
oppføringene per id som brukes av sporene `circo`/`twopi`/`osage` ovenfor (D2,
`plans/iterative-parity-campaign/decisions.md`). I motsetning til en oppføring per id
er klassemedlemskap aldri håndopplistet i registeret: `parity-report.ts`
beregner det ved rapporteringstidspunktet fra den tilhørende `attribution-<engine>.json`
(T1s injeksjonstilskrivingsverktøy, `test/corpus/attribute-divergence.ts`)
— hver avvikende id hvis innebygde `ND_pos` før ruting ble injisert i
porten og sammenlignet på nytt og samsvarer ved ±0.5, får `verdict: 'drift-exonerated'` i
den filen, noe som betyr at de to motorenes iterative løsere konvergerte mot
numerisk ulike, men hver for seg internt konsistente layouter (en forskjell i
flyttallsakkumulering i henhold til A1-karakteriseringen ovenfor, ikke en feil i portens ruting
eller emisjon). Bevis per id — bøttenes form, antall forskjeller før og etter injeksjon,
påvisning av jevn translasjon/speiling — ligger i selve tilskrivingsartefakten,
ikke duplisert i dette dokumentet eller registeret (D2). En id
som senere begynner å bestå helt, eller hvis ny tilskriving endrer dom,
faller ut av klassen automatisk ved neste regenerering av rapporten — ingen foreldet
godkjenningsredigering kreves, og ingen vaktetest feiler. Motorer der
`attribution-<engine>.json` ennå ikke er generert, viser klassen som
«attribution pending» med null medlemmer, identisk med å ikke ha noen godkjenning
i det hele tatt — klasseoppføringen kan komme før dataene sine (se
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Tekstmåling (skriftmetrikk) → etikettdrevet layout — LUKKET <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Status (2026-07-01): lukket.** Ingen korpus-id er lenger godkjent under denne klassen;
seksjonen beholdes som historisk dokumentasjon av mekanismen og av
koblingspunktet med injiserbar `TextMeasurer` som nøytraliserte den.
Påfølgende tekstmålingsrettelser (overgangen til `EstimateTextMeasurer`,
skriftbevisste vertikale metrikker, rettelsen for UTF-8-byte utenfor ASCII) løste nesten
alle etikettdrevne layoutavvik som tidligere hørte hjemme her. **`proc3d`** —
det tidligere kanoniske A2-eksemplet — er fullt **`conformant`** på alle tre
korpusmappene (`graphs-`/`share-`/`windows-proc3d`): samsvarende bbox, null
forskjeller i banedata, null forskjeller i etikettankre.

**De siste medlemmene ble pensjonert (2026-07-01).** **`NaN`-familien**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) ble ført her lenge etter at
nodegeometrien allerede samsvarte nøyaktig med C (76/76 referansepunkter). Den
virkelige resten — 8 endepunkter på rette kanter på fire motstående 2-syklus-par
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) forskjøvet 6–14 pt — ble diagnostisert på nytt og viste seg å være
**ingen skriftmetrikkeffekt overhodet**, men to portfeil i dots
multikantruting (oppdrag `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Banerekkefølge for motstående par.** Porten sorterte hver gruppe av parallelle kanter
   på nytt etter opprinnelig opprettelses-seq før Multisep-banekompensasjoner ble tildelt; C
   tildeler baner i den innsamlede edgecmp-rekkefølgen (MAINGRAPH-foroverrepresentant
   først, AUXGRAPH reversert medlem som nummer to — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). En 2-syklus der det reverserte medlemmet var
   deklarert først, tegnet hver kant i den andres 18 pt-korridor.
2. **Falsk flat-nærhet på sammenslåtte kanter mellom ranger.** `markAdjacent`
   markerte `ND_other`-oppføringer uten Cs vakt for samme rang
   (`flat.c:272-276`), slik at `groupSize`s kortslutning for flat nærhet
   svelget portcmp-gruppeskiller.

Med begge rettet trofast er familien **`conformant`** på alle tre
mapper (per element: noder 0, kanter 0 som avviker), og den samme mekanismen
lukket `42`, `clust2`, `ngk10_4` (structural-match → conformant) og flyttet
`b124` fra diverged til structural-match — alle på 2-syklus-/parallellpar.

**Begge undersøkelsessider kjører den samme estimatoren — målingen er nøytralisert.**
Det innebygde `dot`-orakelet kjøres under en hodeløs `GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) som bare lenker
pluginene `core` og `dot_layout` — ingen tekstlayoutplugin for `gd`/`pango`/`quartz`.
Når den plassen er tom, faller graphviz tilbake på sin innebygde
`estimate_textspan_size`. TypeScript-portens `EstimateTextMeasurer`
(`src/common/textmeasure.ts`) er en trofast port av den samme rutinen og er
standarden i Node, løst opp av `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Begge sider av hver
paritetssammenligning måler derfor tekst med den identiske estimatoren** — ekte
glyfbredder fra FreeType/pango kommer aldri inn i sammenligningen. Det er derfor en
domregresjon her peker på layoutkode, ikke på en skrift, og det er derfor
rettelser av estimatorens egne feil (telling av UTF-8-byte, skriftbevissthet i
vertikale metrikker) lukket det meste av denne klassen helt i stedet for bare å
innsnevre et skriftmetrikkgap.

**Koblingspunktet med injiserbar `TextMeasurer`.** Denne nøytraliseringen er bare mulig
fordi tekstmåling er et bevisst koblingspunkt, ikke fastkodet i noen av
motorene. `TextMeasurer` er et grensesnitt med én metode (`measure(text, font, size,
flags) → {w, h, …}`) som injiseres i hvert kallsted som størrelsesbestemmer etiketter —
`polyInit`, `recordInit`, `initEdgeLabels` og `makeNodeLabel` tar hver
måleren som parameter; ingenting måler tekst gjennom en global. Den
låses for tester/CI via `setTextMeasurer(...)` eller `GV_TEXT_MEASURER=estimate`.
Koblingspunktet lar oss også *bevise* at en rest bare skyldes måling: mat porten med de
nøyaktige breddene C målte (hentet fra orakelet) og kontroller om layouten
da gjenskaper C nøyaktig. Det eksperimentet var det som opprinnelig ga grunnlag for
A2-dommen for `proc3d` (se det historiske tillegget nedenfor) — teknikken
er fortsatt gyldig. Dens omvendte pensjonerte klassen: siden målingen
beviselig var nøytralisert på begge undersøkelsessider, kunne `NaN`-kantresten ikke
være en skriftmetrikkeffekt, noe som tvang frem ny diagnose som fant de to
rutingfeilene ovenfor.

::: details Historisk analyse (avløst 2026-06-30) — beholdt for ettertiden
Materialet nedenfor beskriver en tidligere tilstand for denne klassen, før
overgangen til `EstimateTextMeasurer`, skriftbevisste vertikale metrikker og
rettelsen for UTF-8-byte utenfor ASCII lukket det meste av den. Det beskriver ikke lenger gjeldende
oppførsel — det er bare beholdt slik at resonnementet som førte hit ikke går tapt. Spesielt:
(1) «innebygd C»-breddetallene i målingstabellen nedenfor er
**FreeType**-verdier fra en rendering med ekte skrift; paritetsundersøkelsen
bruker aldri den veien — begge sider kjører `estimate_textspan_size` (se
ovenfor) — så tabellen gjenspeiler ikke hvordan paritet måles i dag; (2)
overleggsfigurene og golden-/vår-renderingene nedenfor viser en **ikke-korpus**-variant av
`proc3d` (`graphs/directed/proc3d.gv`, ~2620 pt) som ikke er med i
paritetsundersøkelsen; korpusets `proc3d`-varianter er nå samsvarende uten
forskjeller, så det finnes intet overlegg å vise for dem; (3) fortellingen om
`NaN`/`ratio=compress` og node-x nedenfor er avløst — gjeldende måling viser at alle 76 nodepunkter
samsvarer nøyaktig, så kjeden breddefeil → nodeforskyvning som den beskriver
ikke lenger gjelder for `NaN`.

**`NaN` under `ratio=compress` (historisk).** Familien
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) var et
A2-tilfelle hvis dom den gang havnet på *diverged* snarere enn
*structural-match*. Compress-banen for x-nettverkssimpleks var trofast — alle
begrensningsinndata samsvarte med C (breddebegrensningsverdi, `containNodes`-minlens,
antall hjelpekanter 471/wt 1612, `lrBalance` og rangrekkefølger identiske)
*bortsett fra* halvbreddene til 9 noder, som måleren rapporterte 0.5–1.03 pt
bredere enn C. `ratio=compress`s pakking med vekt 1000 gjorde de normalt slakke
separasjonsbegrensningene fra venstre til høyre **bindende**, slik at den
breddefeilen under pikselnivå — usynlig uten compress — kom til syne som en indre
x-forskyvning på −3..−5 pt. Den forskyvningen presset den rette splinen `Target<->TThread` 0.55 pt
forbi en nodeboksvegg, så ruteren bøyde den til en ekstra bezier-del (7
punkter mot Cs 4) — et *strukturelt* delta, derfor *diverged*. Å tvinge de 9 breddene
til Cs verdier gjenskapte C nøyaktig (node-x 53/76→0/76 feil; spline 7→4 punkter),
noe som bekreftet at resten var 100 % oppstrøms skriftmetrikk, ikke compress- eller
splinekoden, **for det tidligere avviket**. Fullt bevismateriale (med en visuell
side-ved-side av golden mot vår + overlegg av deltaet på 4 mot 7 splinepunkter):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (skriftlig
fremstilling: `…/nan-compress-xcoord.md`).

**Eksempel på skriftmetrikkmåling (historisk — FreeType mot estimat).**
Innebygd Graphviz, når det kjøres med en ekte tekstlayoutplugin (ikke det hodeløse
orakelet som paritetsundersøkelsen bruker), måler tekst med glyfbredder fra FreeType/libgd.
Portens `EstimateTextMeasurer` gjenskaper ikke en glyfrasterisator.
For de fleste strenger stemmer de to nøyaktig; for noen avviker de med
en brøkdel av et punkt. Målt eksempel — Times-Roman 14 pt, strengen
`"/home/ek/work/src/lefty/lefty.c"` (31 tegn):

| | bredde |
|---|---|
| innebygd C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimat) | 176.75 pt |
| delta | **+0.75 pt (+0.43 %)** |

Samme nodes andre etikettlinje, `"93736-32246"`, målte **identisk**
(96.00 pt på begge) — feilen er strengavhengig og akkumuleres per glyf,
ikke en jevn skaleringsfaktor. Dette gapet mellom FreeType og estimat er reelt, men er
**ikke** det paritetsundersøkelsen måler (begge sider kjører `estimate`); det ville
bare betydd noe hvis utdata fra @knowvah/dot-engine ble sammenlignet med en C-rendering
med ekte skrift utenfor denne undersøkelsen.

**Nedstrøms effekt på det tidligere `proc3d`-avviket (historisk).** Etikettbredde
styrer nodestørrelse, som styrer layout:

1. En bredere etikett → en litt bredere nodeboks (for en *ellipse*-node skaleres bredden
   videre med √2, så +0.75 pt tekst → +0.53 pt halvbredde).
2. Nodenes halvbredder fastsetter separasjonsbegrensningene fra venstre til høyre i
   nettverkssimpleksen for x-koordinater; disse begrensningene `ROUND()`-avrundes til
   heltall, så en breddeendring under pikselnivå kan flytte en begrensning fra *N* til
   *N+1*.
3. Nettverkssimpleksen velger da en annen — men like optimal —
   heltallig x-tilordning, som forskyver noen nodes x-posisjoner med 1–2 enheter.

For ikke-korpus-filen `proc3d.gv` (`graphs/directed/proc3d.gv`, ~2620 pt, ikke med i
paritetsundersøkelsen) ga det en forskjell på **≤ 3.55 pt** i x-utstrekning
(**0.13 %**), lagt over nedenfor — **grønn = innebygd C `dot` (golden), rød =
@knowvah/dot-engine (vår)**:

![proc3d golden mot vår som overlegg: grønn = C, rød = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Zoomet inn viste kanten seg nesten utelukkende på de lange
filsti-ovalene:

![proc3d-overlegg, zoomet inn på de brede sti-etikett-ovalene: grønn = C, rød = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — innebygd `dot` | Vår — @knowvah/dot-engine |
|---|---|
| ![proc3d rendret av C Graphviz](/img/proc3d-golden.svg) | ![proc3d rendret av @knowvah/dot-engine](/img/proc3d-ours.svg) |

Den selvstendige fremstillingen (rotårsak, tall per måling, reproduksjonskommando)
ligger på en egen side:
[**proc3d — det kanoniske A2-avviket i skriftmetrikk (historisk)**](/no/divergences-proc3d-a2).
Den siden beskriver et løst avvik på en ikke-korpus-inndata; de gjeldende
korpusvariantene av `proc3d` er samsvarende.

**Hvorfor dette ble godkjent den gang.** Å byte-matche FreeTypes bredder per glyf
på tvers av alle skrifter og strenger ville krevd å gjenskape metrikktabellene,
hintingen og avrundingen — stort, skjørt og fortsatt ikke
garantert nøyaktig. Tekstmåleren er en delt primitiv: hver etikett i
korpuset går gjennom den, så en rettelse rettet mot én streng risikerte å regressere
andre for en gevinst under persepsjonsterskelen.
:::

### A3. `hypot`-likhetsavgjørelse i splineruting (`dot`) — LUKKET {#a3-hypot-tie-break-in-spline-routing-dot}

**Status (2026-10-12): lukket.** Ingen korpus-id er lenger godkjent under denne
klassen; seksjonen beholdes som historisk dokumentasjon av mekanismen. De
tidligere medlemmene (`2368`, `graphs-b100`, `graphs-b104`, `241_1`,
`2413_1`, `2413_2`, `graphs-decorate`, `2371`) er alle **`conformant`** i den
ferske kjøringen (`test/corpus/parity-probe.json`).

**Mekanisme, og hva som lukket den.** Splinetilpasseren (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) deler en tilpasset bezier ved det indre
rutepunktet med størst avvik. I en geometrisk symmetrisk kanal
skiller kandidatavvikene seg med ~1 ULP, så vinneren avgjøres av
aritmetikk i siste bit. Porten hadde fått tilskrevet et ureduserbart gap («Apples `hypot`
matcher ingen portabel `hypot`») og kompenserte med en tolerant,
translasjonsekvariant likhetsavgjørelse. Den tilskrivningen ble tilbakevist: likheten
avgjøres av Cs *eksakte* aritmetikk, som er reproduserbar. Commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) portet
den: libm-`hypot` for avstanden (`route.c:448`), Cs strenge `>`-sammenligning
(`route.c:139`) og clangs `fp-contract`-sammensmelting av bezier-evalueringen
(`route.c:137-138`), `mkspline`-determinantene (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) og `B23` (494). Den toleranse-baserte likhetsavgjørelsen er
borte; knuten i `241_0` er festet i Cs ruteramme, fordi C ikke er
translasjonsekvariant på slike likheter. Dette lukket `2368`, `2371`, `2413_1`,
`2413_2`, `graphs-b100`, `graphs-b104` og `graphs-decorate`. Ved graphviz 16.1.1 avvek `2368` igjen av en urelatert grunn, nativets endring av `flat_reorder` ([#158](#pending-16-1-1-ports)); den er conformant igjen nå som endringen er portert.

`241_1` var ikke en `hypot`-likhet: den ble lukket av `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
grupperer hver tilstøtende flate kant som deler en hovedkant i ett
`make_flat_adj_edges`-kall og tester for porter på tvers av hele gruppen, så et
portløst søsken til en kant med port rutes gjennom aux-grafen. Porten
delte gruppen etter portforekomst og rutet søsknet gjennom
`makeSimpleFlat`, hvis klipp lander i et annet `bezier_clip`-punkt
(54.28 mot innebygd 54.46).

Begge rettelsene ble verifisert med ferske korpuskjøringer uten regresjoner
(journalradene «T5 land» og «T6 land»,
`plans/plantuml-tracker-2/decision-journal.md`).

**Bevis før rettelsen (historisk).** `2368` var referansemedlemmet.
Dens `376->76`-bue delte mot motsatt hjørne fra C; grafen og de
Cs og portens baner for den buen før rettelsen beholdes for ordens skyld.

::: details Grafdefinisjon (`2368.dot`)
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


### A4. Orakel i en erkjent ødelagt tilstand (init_rank-/pathplan-familien) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Fra og med graphviz 16.1.2 skriver oraklet ingenting for denne familien.** `dot` hopper nå
> over renderingen når layouten melder en feil, så `1581`, `1939`, `2470`, `2471`, `2796`,
> `2825` og `graphs-structs` er orakelfeil i undersøkelsen, ikke conformant- eller
> diverged-rader; `1435` er upåvirket. Porten renderer dem fortsatt som beskrevet
> nedenfor. Se [renderhopp i 16.1.2](#render-skip-16-1-2). Teksten nedenfor beskriver
> tilstanden til og med graphviz 16.1.1.

**Berørt (graphviz 16.1-kjøring):** `1435` (structural-match, maxΔ 0.39 på
ett spline-kontrollpunkt; var 503 mot 15.x-orakelet — nedgangen ble ikke
bisektert) og `1581` (diverged: antall barn på toppnivå 39 mot 22, maxΔ 0).
Familiemedlemmene `1939` og `2825` er **samsvarende** og har ingen oppføring, og
`2470` og `graphs-structs` sluttet seg til dem 2026-07-11 (begge kollapset til samsvarende
etter at rettelsene for ortho-nærhetsoverløp/chancmpid, fmadd
`polylineMidpoint` og half-even-likhetsavrunding landet — porten gjenskaper nå orakelets
gjenopprettingsutdata nøyaktig, inkludert de identiske tapte kantene); deres
godkjenningsoppføringer er pensjonert. **`2796` og `2471` sluttet seg til dem
ved graphviz 16.1** (begge `conformant` i den ferske kjøringen, godkjenningsoppføringene
pensjonert): porten og 16.1-orakelet er nå enige om gjenopprettingsutdataene fra `init_rank`,
inkludert de tapte kantene. Årsaken ble ikke isolert med bisekt (16.1-dotgen-porten
`3cfbf55c` og rettelsen for forbruk av tapte kanter `5b6b9bfc` er
kandidatene); beskrivelsen av `init_rank` nedenfor beholdes som klassens
mekanisme, og de to id-ene er festet som samsvarende av paritetskjøringen.

`1581` og `2825` var tilfeller av krasjgjenoppretting (oppdraget fix-element-count-bucket):
fuzzer-/degenererte inndata der oppstrøms tester kun hevder
at dot ikke krasjer (`test_1581`: ingen ASan-brudd; `test_2825`: ingen
krasj når `rebuild_vlists` returnerer -1). C treffer en intern `Error:`
(`install_in_rank` / `rebuild_vlists: lead is null`), og gjenopprettingen
forkaster layoutinnhold; porten kommer frem til de **identiske beslutningene om
sletting av rangsett** (varselparitet verifisert: de samme node-/grafnavnene i
`mark_clusters`' «already in a rankset»-varsler, cluster.c:317-320).

`2825` er nå fullt lukket. Oppdraget fix-2825-rebuild-vlists (etter 1581)
lukket først gapet ett lag: porten når Cs *nøyaktige* interne feiltilstand
— byte-identisk stderr inkludert meldingsrekkefølge
(`Error: rebuild_vlists: lead is null for rank 1`, deretter den uprefiksede
fortsettelsen `agerr(AGPREV, ...)`, `concentrate=true may not work
correctly.`) — der `dotLayoutPipeline` korrekt propagerer
`dot_position`s feil for å hoppe over `dot_splines`/`dotneato_postprocess`,
i samsvar med Cs `dotLayout` (`if (r != 0) return r;` etter `dot_position`,
dotinit.c:322-325). En oppfølger (del 2) lukket deretter det gjenværende
gapet i render-laget: Cs `emit_node` vokter hver node med `node_in_box(n,
job->clip)` (emit.c:1806-1809), og på denne avbruddsveien er `job->clip` degenerert fordi `GD_bb` aldri ble satt av `set_aspect` (inne i den
overhoppede halen av `dot_position`) — så C emitterer *null* noder, bare de (også
degenererte) klyngerammene. Porten portet den samme `node_in_box`-vakten
(`src/gvc/device.ts:renderNode`, med `job.bb`/`job.pad` som
enkeltside-ekvivalenten til `job->clip`) og sluttet å omberegne en
plausibel bbox fra levende nodeposisjoner når `g.info.bb` ikke er satt
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` ordrett, i speil av
`init_gvc`s `gvc->bb = GD_bb(g)`, emit.c:3272) — hver layoutmotor
setter allerede `g.info.bb` selv før `render()` kjøres på hver vei uten avbrudd, så dette er byte-identisk på friske grafer og endrer bare utdata
på denne avbruddsveien. `2825` er nå `conformant` (utdata med 4 elementer,
byte-identisk med orakelet). Se
`.agent-notes/2825-rebuild-vlists-abort.md` for hele mekanismesporingen
av begge deler. `1581` når aldri den inkonsistente tilstanden i det hele tatt (en
*annen* oppstrøms feil i klyngevinduet, ikke `rebuild_vlists`), så den legger
ut den overlevende grafen i sin helhet — det gapet forblir åpent. Orakelets utdata
på `1581` er gjenopprettingsrusk uten oppstrøms definert semantikk. Bevis:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). På
hver av disse inndataene er det **C-orakelet** som er ødelagt, etter
graphviz' egen vurdering: `2471`, `1939` og `1435` er
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
oppstrøms (saker
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), jf.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); det eneste
rettelsesforsøket, [utkast-MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
forblir et ikke-flettet utkast (sist redigert 2026-03-20). `graphs-structs` er
den eldgamle tapsklassen for record-ruting (#102/#242/#274/#1323) som stabile
graphviz 15.0.0 rendrer korrekt — en regresjon i dev-bygg-orakelet.

**Hva C gjør.** På `init_rank`-medlemmene (`2796`, `2471`, `1939`)
lukker native dots hjelpegraf for x-koordinater en rettet syklus gjennom
klyngeveggens begrensningskanter; dens
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
kan ikke skanne hver node, skriver ut `Error: trouble in init_rank`, og
layouten fortsetter fra den gjenopprettingstilstanden — på `2471`/`2796` med slutt i
`Pshortestpath`-trianguleringsrusk og tapte kanter. På `1435` og
`graphs-structs` er det ødelagte trinnet selve pathplan (blindveier i
ear-clip-triangulering; en tapt record-port-kant).

**Inndata verifisert, deretter gjort trofaste (dette er den bærende delen).**
Oppdraget `verify-oracle-bug-family`
([brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
dumpet begrensningsgrafen som begge sider mater inn i nettverkssimpleksen, linje for linje,
for hvert familiemedlem — og fant at portens tidligere «rene» oppførsel på
denne familien skyldtes **fire ekte portfeil**, alle rettet:

1. `flatEdges` hoppet over Cs
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)-kall,
   slik at klyngenes rangvinduer ble stående foreldet etter innsetting av vnoder for flate etiketter
   (dette alene gjorde at porten mistet **9** kanter på `2471` der C
   mister 6).
2. Straffen for kanter i samme `group` slo inn på selvløkker i stedet for på
   endepunkter i samme ikke-tomme gruppe
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` brukte Cs `_WIN32`-verdi 100; orakelplattformen bruker 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. En blindvei i triangulering avbrøt `Pshortestpath` i stedet for Cs
   advar-og-fortsett + reserveløsning med rett linje
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Etter rettelsen er familiens NS-begrensningsdumper **linjeidentiske** med C
(253 rank2-kall på `2471`; alle kall på `1939`/`1435`/`graphs-structs`),
og porten følger C gjennom den erkjent ødelagte gjenopprettingen: de samme
tapte kantene (`3->16` på 2796; de identiske 6 på 2471), de samme elementtrærne.
`1939` ble fullt samsvarende. De gjenværende numeriske deltaene (og 1435s
avvikende pathplan-rusk) er oppførsel *inne i* gjenopprettingstilstanden, som
prosjektets policy bevisst ikke jager.

**`2723` (segfault; festet, ikke jaget).** Innebygd `dot` segfaulter (exit 139)
på `tests/2723.dot` (urettet, `rank=same`-grupper, etikettede kanter), så C har
ingen utdata å matche. Oppstrøms
[sak #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) er åpen, og
`tests/test_regression.py:test_2723` er `xfail`. Porten kaster
`InternalError` (`INTERNAL_ERROR`, med en `TypeError`-årsak fra
`src/layout/dot/flat.ts:flatLabelYpos`, der `rank[r-1]` er undefined). Uten
et korrekt orakel står den ærlige feilen, og porten endres ikke;
`src/layout/dot/flat-2723.test.ts` fester den. Oppdater den testen hvis oppstrøms retter
saken.

**Policymerknad.** Det tidligere A4-standpunktet («porten oppfyller sakens
forventninger; ikke gjenskap») bygde på troen på at portens
asykliske hjelpegraf kom fra en harmløs lokal variant. Det gjorde den ikke — den kom
fra feil (1), som påviselig førte til feil på `2471`. Troskap mot C-kildekoden
vant: porten gjenskaper nå Cs erkjent ødelagte utfall fra
verifisert identiske inndata, og hver oppføring her bør **måles på nytt
når oppstrøms retter den tilsvarende saken** (orakelutdataene vil
endre seg; forvent at disse id-ene lyser opp som regresjoner ved den oppgraderingen — det
er tilsiktet, ikke råte).

**Bevis.** Sammenligningssider per id (side-ved-side-renderinger + bevis-
poster):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(grunnlinjen før rettelsen er bevart i
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnoseartefakter: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Ugyldige inndatabyte (kodingsrepresentasjon) {#a5-invalid-input-bytes-encoding-representation}

**Berørt:** `1367` (diverged, maxΔ 0 — nøyaktig én strukturell forskjell).

**Hva som er forskjellig.** Inndatafilen inneholder en naken UTF-8-etterfølgerbyte (`0x80`)
inne i et nodenavn. C behandler nakne etterfølgerbyte 0x80–0xBF som «gyldige
tegn som representerer seg selv» (`lib/common/utils.c:1200-1207`, ingen
advarsel), og `<title>`-teksten til nodenavn omgår tegnsettkonvertering helt
(`agnameof`-byte flyter rett til `gvputs_xml`). Orakel-SVG-en inneholder derfor den rå byten og er **ikke gyldig UTF-8** til tross for sin deklarerte
koding. Porten dekoder inndata med ugyldig UTF-8 med latin1-reserveløsningen
(`0x80 → U+0080`) og emitterer velformet UTF-8 (`\xc2\x80`).

**Hvorfor godkjent.** Portens I/O-grense er JS-strenger (nettleserbibliotek).
En rå ugyldig byte kan ikke gå rundt gjennom `renderSvg`s returverdi som streng;
å byte-matche C ville bety å ødelegge utdatakodingen for alle
forbrukere. Latin1-reserveløsningen speiler Cs egen «behandlet som Latin-1»-gjenoppretting
(`utils.c:1249`). Dette er en begrensning under koden —
representasjonslaget — ikke en portabel oppførsel vi lot være å portere.
Alt annet i 1367 er samsvarende: elementantall (23 polyline /
103 text / 44 polygon / 24 path) og alle koordinater samsvarer etter
decorate-rettelsen (T6).

**Det samme gjelder HTML-`SIDES`-advarsler.** `sidesfn` (`lib/common/htmllex.c`)
advarer én gang for hver byte i verdien som ikke er `l`, `t`, `r` eller `b`. Den
skriver ut byten med `%c` og den fortegnsbaserte `char`-verdien med `%d`. For en
ikke-ASCII-bokstav (`é` er `0xC3 0xA9`) skriver den native versjonen to enslige
byte, så stderr er heller ikke gyldig UTF-8. Porten skriver ut de samme to
advarslene med de samme tallene (`-61`, `-87`). Fordi advarslene er JS-strenger,
viser den hver byte som tegnet med det Latin-1-kodepunktet (`Ã`, `©`).

**Det samme gjelder enkelte numeriske tegnreferanser i etiketter.** `htmlEntityUTF8` (`lib/common/utils.c`) skriver selv verdien til en referanse som én til tre byte. For `&#127;`, `&#2047;`, et surrogat (`&#55296;` til `&#57343;`) og enhver verdi over `0xFFFF` (`&#128512;` gir `FF 98 80`) er disse bytene ikke gyldig UTF-8, og den native versjonen skriver dem som de er. Porteringen skriver tegnet referansen angir. Tekstbredden estimeres per byte, så også etikettens bredde kan avvike. HTML-etiketter berøres ikke: expat dekoder referansene deres til gyldig UTF-8.

**Bevis.**
Sammenligningssiden for [`1367`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(side-ved-side-rendering + bevispost).

---

### A6. Overflyt av `unsigned int` i lerretet ved degenerert inndata {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Berørt:** ingen. sfdp `2556` (en NaN-layout) er lik den innebygde siden [#208](https://github.com/knowvah/dot-engine/issues/208); se [A6b](#a6b-degenerate-nan-layout). `1314`
— en fuzzer-utledet inndata (`fontsize="991836031967s8"`) hvis absurde skriftstørrelse
blåser opp tegningen til ~2.75e11 pt — er **samsvarende** ved graphviz 16.1 og
godkjenningen er pensjonert: porten innsnevrer nå sidestørrelsen slik den innebygde
`ROUND`-konverteringen gjør (`47f3165d`) og bygger sideklippet i rekkefølgen
til `setup_page` (`da6c4a53`). Mekanismeavsnittene nedenfor
beskriver den opprinnelige forskjellen.

**Hva som skjer.** C lagrer `job->width` / `job->height` som **`unsigned int`**
(`gvcjob.h:327-328`). `ROUND(...)` av den enorme punktstørrelsen (`emit.c:1249-1250`)
flyter over 32 bit og går rundt mod 2³², og SVG-backenden skriver den ut gjennom en
**fortegnsbehaftet** `%d` (`gvrender_core_svg.c:258-259`) — så C skriver
`height="-425618343"`. Porten beholder den matematisk konsistente (urundede)
verdien. Alle andre verdier — nodeellipsens `cx/cy/rx/ry`, rotens `translate`,
polygonet, tekstens `font-size` — er byte-identiske; bare `<svg>`-elementets
width/height på toppnivå er forskjellige.

**Hvorfor vi ikke jager det.** Å gjenskape Cs 32-biters heltallsoverflyt er ikke en
layoutoppførsel det er verdt å portere, og inndataene er degenererte. Ta det opp igjen hvis oppstrøms
retter overflyten (f.eks. ved å utvide feltet eller begrense størrelsen).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Degenerert NaN-layout (`sfdp`, patologisk `repulsiveforce`) — LUKKET {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Status (2026-11-30): lukket.** `2556` er lik den innebygde i `plain`,
`plain-ext`, `dot`, `xdot`, `svg` og `json` siden
[#208](https://github.com/knowvah/dot-engine/issues/208), og godkjenningen er
pensjonert. Seksjonen beholdes som historisk dokumentasjon.

**Klasse.** `repulsiveforce=100` (⇒ den frastøtende kraften bruker
`pow(dist, 101)`) driver fjær-elektrisk-løseren til **NaN i begge motorer**. Det
innebygde orakelet emitterer selv bare `nan` som node- og kantposisjoner og en
degenerert avgrensningsboks. Det som avvek, var bare hvordan hver side skrev ut
denne layouten.

**Mekanisme.** Denne seksjonen sa tidligere at C runder `NaN` til `int`. Det var
feil. `compute_bb` starter boksen sin på `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) og utvider den med `fmin` /
`fmax` (`expandbp` og `expandbbf`, `lib/common/geomprocs.h:45-66`), som returnerer
den andre operanden når én er NaN. Ingen nodeboks og ingen splinepunkter kommer
inn i boksen, så den beholder startverdiene, og forskyvningen med nedre venstre
hjørne gir `bb="0,0,-4.295e+09,-4.295e+09"`. Porten startet på ±Infinity, utvidet
boksen med `Math.min` / `Math.max` (som returnerer NaN) og falt tilbake til en
nullboks.

**Lukket ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Portens to
kopier av `compute_bb` bruker C-ens startverdier og `fmin` / `fmax`, og
sammenligner for etiketter slik `addLabelBB` gjør (`src/common/compute-bb.ts`);
`plain` skriver ut `nan`, `inf` og `-0` slik C-ens `%.5g` gjør
(`lib/common/output.c:71`). Tegneoperasjonene for kanter som denne seksjonen også
listet, avvek ikke lenger da #208 startet: `xdot` avvek bare i `bb` og
bakgrunnspolygonet. Den samme endringen gir det innebygdes NaN-layout for neato
`mode=sgd` når to noder i et ledd faller sammen (`lib/neatogen/sgd.c:223-225` har
ingen nulltest; porten hoppet tidligere over leddet).
Én forskjell på en slik layout er åpen og ikke akseptert: når hvert punkt på en kant
med etikett er NaN, avbryter den innebygde i `polylineMidpoint`
(`lib/common/splines.c:1224`), og porten returnerer utdata
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Portrettelser som gjorde dette nåbart (ikke bortjaget — ekte feil).** Før
disse kunne ikke porten engang nå den degenererte tilstanden: (1) `armPow`
(`src/common/arm-pow.ts`) kastet ved ethvert argument utenfor hurtigveien; den portet nå ARM
`pow.c`s fulle spesialtilfellegren slik at `pow(NaN, y) = NaN` som i libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) gikk i evig løkke på NaN-kontrollpunkter
fordi konvergenstesten var den naive negasjonen av Cs `while (ABS > .5)`
(ekvivalent for endelige verdier, ikke for NaN); den speiler nå C nøyaktig og
terminerer på NaN. Begge er C-trofaste og påvirker bare NaN-inndata.

---

### A7. Avrundingsgrense for boksvegg ved `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Berørt:** `graphs-honda-tokoro` og (lagt til 2026-07-28, nytt i universet på 905
elementer) søsteren i `graphs/directed/`, `tree-graphs-directed-honda-tokoro`
(begge structural-match, maxΔ ≈ 1 pt på den enkelte kanten `n012->n011`). Søsteren
skiller seg bare med `samearrowhead`-attributter, som ikke berører rutingen til dette paret
— dens `n012->n011`-geometri er byte-identisk med den godkjente id-en på
både port- og orakelsiden, så mekanismen nedenfor gjelder ordrett.

**Hva som er forskjellig.** `maximal_bbox`s boksvegg for hodekorridoren lander på intern
x=90 i C mot x=89 i porten for den delte `samehead`-porten til de to
parallelle `n012->n011`. Konstruksjonen av delt port (`buildSharedPort`) og
grupperingen av parallelle er begge byte-samsvarende med C; gapet på 1 px er rent et
artefakt av `round()`-avrundingsgrensen — ~1e-14 oppstrøms flyttallsstøy
tipper en verdi som ligger nøyaktig på en `.5`-grense over til nabo-heltallet.
Portens `maximal_bbox`-formel speiler allerede Cs nøyaktig.

**Hvorfor vi ikke jager det.** `round()` er en primitiv som hver rutet kant i
korpuset går gjennom; å skyve på grenseoppførselen for å matche dette ene tilfellet er en
korpusomfattende regresjonsrisiko for 1 px på 2 kanter — den samme begrensningen med delt primitiv
som avrundingen av kontrollskroget notert i
`bbox-class-control-hull-vs-curve`. Full diagnose:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA-avrunding mot streng IEEE (`dot`) — LUKKET {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Status (2026-10-12): lukket.** Ingen korpus-id er lenger godkjent under denne
klassen; seksjonen beholdes som historisk dokumentasjon. Begge kjente
tilfeller er **`conformant`**: `2620` (2026-07-11) og `2646` (2026-10-12).

**Avgjort på hvert sted (2026-12-13, #336).** Orakelets egen kompilatorutdata lister opp
hver multiplikasjon-addisjon som clang trekker sammen. For hver av dem i en C-funksjon
porten har, sier en oversikt (`plans/issue-336-fma-contraction/harness/ledger/`) hva
porten gjør: den fusjonerer den gjennom `fma()` (`src/common/fma.ts`), lar den være
vanlig fordi produktet er eksakt, eller lar den være ufusjonert der orakelets
vektoriserte hovedløkke gjør det. Kall til `fmin`/`fmax` går gjennom
`src/common/libm-fminmax.ts`. `poly_init` var fusjonert før #336. Det som følger er
historikk.

**Klasse.** clang arm64 kompilerer orakelbinærfilen med `-ffp-contract=on`,
som smelter sammen utvalgte multipliser-addér-sekvenser til enkelt-FMA-instruksjoner; porten
kjører på V8, som utfører streng IEEE-754-avrunding. På bit-identiske
inndata er de to uenige med 1-2 ULP i det uttrykket
kompilatoren valgte å kontrahere. To tilfeller var kjent, på to ulike steder, med
to ulike forsterkningsmekanismer:

- **2646** — ULP-en oppsto inne i `Proutespline`s `points2coeff`/`solve3`-
  kubikkløsning og snudde direkte antallet røtter i splinetilpasseren.
- **2620** — ULP-en oppsto i `poly_init`s løkke for polygontoppunkters utstrekning
  (nodestørrelse) og ble forsterket nedstrøms av `ortho`s trofaste heltallsavkorting per relax
  til en likhetsvending for en labyrintkorridor med lik kostnad.

**Lukket: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Tre smode-ledd for lange kanter (`edge2575`, `edge3905`,
`edge15467`) ender på en barrierevegg med parallell tangent, så
skjæringskubikken i `splinefits` har en nesten-dobbel rot. `points2coeff`
bygger den kubikken gjennom katastrofal kansellering; orakelet smelter sammen
`route.c:397-398` og `solvers.c:43`, så porten med streng IEEE fikk et annet
antall røtter i `solve3`, en falsk kryssing og én ekstra `a`-halvering (maxΔ
42.09). Den tidligere konklusjonen om at dette var ureduserbart («programvare-FMA-emulering
over hele splinetilpasseren», med en tilbakevist delvis rettelse) ble
tilbakevist: kontraksjonspunktene er endelige og kan telles opp. Porten
speiler nå hver kontraksjon i `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3`
(`solvers.c:41, 43, 46`) og den innebygde `solve2` (80, 85), og
`solve3`/`solve2`/`solve1` er portet på nytt til Cs form. Alle 42 432 registrerte
`Proutespline`-kall for `2646` er bit-identiske med orakelet (journalrad
«T7 land»). Opprinnelig diagnose (fortsatt gyldig for mekanismen):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Berørt (historisk):** `2620` (var structural-match, maxΔ 585; 423 forskjeller
på 24 kantbaner + 22 pilspisser). **Kollapset til samsvarende 2026-07-11**:
den trofaste porten av `sgraph`-nærhetsbufferoverløp + toveis
inneslutning i `chancmpid` (se `.agent-notes/ortho-maze-circo-rca.md`) fjernet
avviket; godkjenningsoppføringen er pensjonert, og denne seksjonen beholdes som
dokumentasjon av A8-klassen.

**Hva som er forskjellig.** `ortho`-pipelinen (`splines=ortho`) er byte-samsvarende
med C gitt identiske inndata — bevist ved å injisere Cs eksakte labyrintinndata
(koordinater, `xsize`/`ysize`) i portens ortho-trinn: 378/378 rutede
segmenter kommer ut byte-identiske, så ingenting i `src/ortho` er skyld i det.
Det faktiske avviket er 1-2 ULP i labyrintens *inndata*: nodens `ysize` (og, ved
akkumulering innenfor rang, `ND_coord.y`) beregnet i Cs `poly_init`-løkke for
polygontoppunkters utstrekning (`shapes.c`), som under
`-ffp-contract=on` slår sammen `R.x += sidelength*cosx` til en FMA som er ~1
ULP større enn portens strenge IEEE-aritmetikk (begge sider implementerer det
aritmetisk identiske uttrykket). `2620` har 173 polygonnoder med brøkbredde;
alle viser C ≥ port med 1-2 ULP. Den ULP-en forsterkes — ikke
introduseres — av `ortho`s Dijkstra-relax, som trofast avkorter sin
løpende avstand per steg (`sgraph.c:165`, speilet av porten som
`Math.trunc`) over vekter utledet fra rå celleutstrekninger
(`maze.c:257`). Den ULP-forskjøvne geometrien snur en likhet mellom korridorer med lik kostnad
for 4 rutede kanter (baner + pilspissene deres); de gjenværende forskjellene er
omnummerering av ±1 spor som følgevirkning av de 4 vendingene.

**Hvorfor det den gangen ble godtatt (vist ved et kontrollert eksperiment; historikk).** En
frittstående C-testrigg som bare varierte `-ffp-contract` gjenskapte begge sider
på det avvikende sekskantstoppunktet: `-ffp-contract=on` → `310.29250168188713`
(samsvarer med orakelet), `-ffp-contract=off` → `310.29250168188707` (samsvarer med
porten), der den avvikende operasjonen er isolert til toppunkt `i=3`
(`R.x=-0.50000000000000011` fusjonert mot `-0.5` ufusjonert). Et andre
inndatainjeksjonseksperiment (eneste variabel: ortho-inndataverdier) bekreftet
forsterkeren: å mate portens egen `orthoEdges` med Cs eksakte
`coord`/`xsize`/`ysize` kollapser alle 4 korridoravvik til 0 — ortho-koden
har ingen feil, den er bare følsom (som Cs egen kostnadsbaserte labyrintruting) for et skift på 1-2 ULP i
inndataene.
Den gangen ble dette godtatt som et kompilert artefakt; nå fusjonerer porten det også.
Full diagnose: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Emulert unntak (ikke godkjent): `triang.c:ccw`.** Ett kontraksjonssted
reproduseres bit for bit i stedet for å godkjennes: pathplans `ccw`
kompileres til `fnmul`+`fmadd` (eksakt første produkt − avrundet andre), så et
spørringspunkt som er bit-likt et segmentendepunkt, testes som ISCW/ISCCW i stedet for
ISON. `shortest.c:pointintri` avviser da endepunkter som er polygontoppunkter
(«destination point not in any triangle»), og `makeMultiSpline` faller tilbake
på vanlig ruting for hver sammenslått 2-syklus — en stor, diskret, korpusomfattende
oppførsel porten må matche. I motsetning til stedene `solve3`/`poly_init`
ovenfor (dypt inne i kompilerte uttrykkstrær, rettelse tilbakevist) er `ccw`
en enkelt frittstående kompilert funksjon med ren semantikk, så
`src/pathplan/triang.ts` emulerer den: en rask vei med vanlige double og
en konservativ feilgrense der vanlige og fusjonerte fortegn beviselig stemmer, og
en eksakt vei med Dekker-produkt + dyadisk BigInt for tilfellene nær null.

---

### A9. libm-trig 1-ULP → vending av likhet i CDT ved kosirkularitet (`circo`/`twopi`-multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Klasse.** V8s `Math.sin`/`Math.cos` er ikke bit-identiske med Apples libm-
`sin`/`cos` (bevist: 1-ULP-uenighet ved `2π·4.5/8`, en av de åtte
hjørnevinklene for ellipsehindre). V8s trigonometriavrunding avhenger også av CPU-en og Node-versjonen: ved den vinkelen returnerer Node 22–26 på arm64 verdien som er 1 ULP feil, mens Node 26 på x64 og Node 20 på arm64 returnerer den korrekt avrundede. Gjennomgangene og RCA-ene i denne oversikten kjørte ved siden av orakelet på dets macOS arm64-vert. `makeObstacle`s omskrevne 8-kant-hjørner
arver den ULP-en, så trekantruterens inndatakoordinater avviker fra
orakelets med ≤6e-14. Symmetriske layouter (like store noder på en rang/ring) gjør
ruterens firkanter **eksakt kosirkulære** i reell aritmetikk, så det eksakte
incircle-predikatet sitter på en knivsegg: inndata-ULP-en snur fortegnet,
den begrensede Delaunay-diagonalen snur, og korridorpolygonet som feiler
`Pshortestpath` i orakelet («destination point not in any triangle» →
reserveløsning med vanlig spline) lykkes i porten (eller omvendt). De resulterende
splinene avviker med ~0.2–0.5pt. Søsken til de (nå lukkede) **A3**/**A8**: en ureduserbar
flyttallsportabilitetsbegrensning under C-kildens semantikk — å matche
ville kreve å gjenskape Apples libm-avrunding av `sin`/`cos` nøyaktig i JS.

**Re-baselining på 16.1.** Multispline-korridorgeometrien manglet clangs FMA-
kontraksjon (radikanden for ellipsehjørnet, `mkCtrlPts`, `DIST` = sqrt(fmadd),
prikkproduktet i `line_intersect`); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) speilet den. twopi- og neato-`241_0` — som denne klassen
hadde tilskrevet den kosirkulære likheten nedenfor — ble **samsvarende**
(godkjenninger pensjonert), og sfdp `42` viste seg å ikke ha noen likhet i det hele tatt (det er A1-
drift, se [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp-`241_0` ble senere
**samsvarende**, etter en ny rettelse på portsiden i trianguleringen (rekkefølgen på
flatenes hjørner etter et kantbytte; se fdp-avsnittet nedenfor). circo-`241_0` ble **samsvarende** med `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: på arm64 ligger V8s `Math.sin(9π/8)` 1 ULP fra den korrekt avrundede
libm-verdien, noe som flyttet ett hjørne av hvert ellipseobstakel og vendte korridoren
(godkjenningen pensjonert). Porten leser nå alle ni hjørneverdiene fra en host-libm-tabell, slik at resultatet ikke lenger avhenger av kjøremiljøets `Math.sin`. sfdp-`241_0` ble rediagnostisert av den samme oppgaven og er
nå A1 (se sfdp-avsnittet nedenfor).

**Berørt:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
1–2 forskjeller i etikettposisjon hver — libm-1-ULP oppstår i
`poly_init`s enhetstoppunkt-trig (`hypot`/`atan2`/`sin`), setter én nodes
beregnede høyde en ULP forbi minstestørrelsesbegrensningen orakelet lander
på nøyaktig, og kaskaderer gjennom `floor()` i R-tre-lastingen for xlabel til en
enkelt vending av etikettkandidat. En rettelse med korrekt avrundet hypot ble forsøkt og
TILBAKEVIST: den rettet `2343` men regresserte `2168_3`, hvis åttekantstørrelse
går gjennom det samme kallet der orakelets verdi IKKE er den korrekt
avrundede — ingen deterministisk hypot-policy matcher orakelet på begge).
`2168_1` hørte opprinnelig hjemme i denne klassen, men ble
samsvarende da porten emulerte orakelets fp-kontraherte `ccw`
(pathplan `triang.ts`): korridorfeilen styres av den FMA-behandlede
avvisningen av toppunktendepunkter i `pointintri`, som porten nå reproduserer
bit for bit, så CDT-diagonalens ULP-likhet ikke lenger dukker opp der.

**Hvorfor godkjent (ureduserbarhet bevist ved et kontrollert eksperiment).** Selve
CDT-en er frikjent: portens `mkSurface` er en trofast port av GTS
0.7.6s inkrementelle innsetting (`cdt.c`: 1→3-deling + rekursiv
`swap_if_in_circle`, begrensningskanter forhåndsopprettet og ubyttbare,
`remove_intersected_*` + `triangulate_polygon` for håndheving av begrensninger), og
en frittstående C-testrigg som lenker mot det **ekte GTS-biblioteket** og mates med portens
bit-eksakte ruterinndata, gjenskaper portens triangulering flate for flate
(2168_1: 22/22; 241_0: 185/185). Eksakt rasjonal evaluering av incircle-
determinanten på de to inndatasettene bekrefter fortegnsvendingen (+1 med
portens inndata, −1 med orakelets). Den gjenværende variabelen — 1-ULP-
trigforskjellen — ble isolert ved å sammenligne bitmønstrene til `Math.sin`/`sin`
direkte.

**Godkjenning på motorsporet (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> **xdot-motorsporene** for twopi/circo
(`parity-twopi.json` / `parity-circo.json`, innebygd `dot -K <engine>
-Txdot`-orakel, `test/corpus/engine-walk.ts`, semantisk sammenligning av tegneoperasjoner ved
±0.01 — se `test/golden/compare-xdot.ts`) avdekker denne samme mekanismen
uavhengig av SVG-undersøkelsen for dot-motoren som er nevnt ovenfor: twopi `2239` (1
forskjell i tegneoperasjon — vendingen av tekstposisjonen for `_ldraw_`-kantetiketten, den samme
trig-ULP-en for enhetstoppunkt i `poly_init` som kaskaderer gjennom `floor()`-
R-tre-kjeden for xlabel; `2343`, `share-b29` og `windows-b29`, opprinnelig godkjent
under denne oppføringen, ble *rettet* 2026-07-11 av den trofaste fmadd-kontraksjonen
i `polylineMidpoint` — se b29-familieavsnittet nedenfor) og circo `241_0` (41
forskjeller i tegneoperasjoner, Δ≈0.2pt på bezieren til kanten `1->2` — den samme
vendingen av CDT-diagonalen i korridoren; beslutningsjournal, 2026-07-10, oppføringen «CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed»; **pensjonert 2026-10-23** — samsvarende siden porten bruker host-libm-ens
`cos`/`sin` for obstakelets 8-kant, se re-baseliningen på 16.1 ovenfor). Godkjent på motorsporsnivå via
`test/corpus/accepted-divergences-engines.json`, koblet inn i
`PARITY-twopi.md`/`PARITY-circo.md` av `parity-report.ts` — den samme koblingen
`accepted.ts` utfører for dot-sporet `PARITY-dot.md`.

**circo `2475_2` og `2095_1` — kosirkulær closestNode-hypot-likhet (rettet).** I
én komponent med 28 noder i denne grafen på 10762 noder velger circos
`getRotation` (`circpos.c:73-92`) blokknoden nærmest layoutens origo via `hypot`
for å avgjøre underblokkens rotasjon. To kosirkulære noder er i praksis like
langt unna; V8s korrekt avrundede `Math.hypot` og Apples libm-`hypot` runder den
avstanden 2 ULP fra hverandre, noe som snur det strenge `<`, velger en annen
node og roterer/speiler underblokken ~20° (18 noder flyttes, maks. 296.7pt; de
andre 10744 nodene er bit-identiske, det samme er blokktreet, sirkelrekkefølgen
og hver `centerAngle`). `2095_1` traff den samme likheten (2197
draw-op-forskjeller, tre stive blokkrotasjoner). Begge var godkjent fram til
2026-10-16, da søket etter nærmeste node gikk over til portens bit-eksakte
modell av Apples `hypot` (`src/common/libm-hypot.ts`); begge er nå konforme.
Frittstående repro: `.agent-notes/circo-2475-590-repro.dot`; full RCA:
`.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — radialkoordinat-ULP forsterket av R-treet for xlabel.**
(Historikk siden graphviz 16.1.2: `2470` forlot hver motorgjennomgang med
[renderhoppet](#render-skip-16-1-2), og registeroppføringene er trukket tilbake.
Nativ `twopi` renderer den fortsatt.)
2470 er en graf med 140 kanter der HTML-`<table>`-kantetiketter klynger seg
på nesten sammenfallende radiale ankre. I neato-familien plasseres kantetiketter
som eksterne etiketter av den grådige xlabel-plasseringen (`label/xlabels.c`),
som velger hjørnekandidaten med minst overlapp via et Hilbert-ordnet R-tre.
Portens spliner og nodekoordinater samsvarer med orakelet til
emisjonspresisjon (null forskjeller i spline/node/bbox selv ved 1e-7), men én nodes radiale
`ND_coord.y` er forskjellig med ~2 ULP (Apples libm-`sin`/`cos` mot V8s `Math`) — langt
under samsvarskravet, men den ligger på tvers av grensen `floor(pos.y − sz.y/2)`
nøyaktig ved 0 i `objplpmks`, og snur dermed R-tre-rektangelet til det objektet med
én enhet. Endringen i Hilbert-rekkefølge/tregruppering får `RTreeSearch` til å beskjære
en annen gren, så ~140 etiketter hver hopper til den naboliggende kandidathjørnet
(hver forskjell er et fast steg (+bredde, −linjehøyde)). Plasseringen, objektrekkefølgen,
rektangelavrundingen, `CombineRect` (som trofast speiler Cs min-min-
egenhet) og int32-Hilbert-nøkkelen ble hver for seg verifisert trofaste; avviket
er oppstrøms radial-trig-ULP, ureduserbar av samme grunn
som twopi `1855`. Godkjent 2026-07-11; full RCA:
`.agent-notes/twopi-2470-rca.md` (som også dokumenterer at id-ens
«bestått» om morgenen var et artefakt av en foreldet orakelbinærfil, ikke en
portregresjon).

**osage `1855` — utsmøring av toppunkter i hindre ved fp-contract.** Forskjellig fra twopi-
oppføringen `1855` med radialt speil ovenfor: under osage er nodesentrene bit-eksakte
mot orakelet, og de 110 forskjellene i tegneoperasjoner er tre hindrerutede kanter
plassert på speilsiden av en noderad (X bit-eksakt, Y speilet). Åttekantens
hindertoppunkter fra
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) avviker
fra C med 3–4 ULP fordi clangs `-ffp-contract=on` slår sammen `a·b±c`-
kjedene i `ellipse_tangent_slope`/`line_intersection` til FMA-er med én avrunding,
mens V8 runder hver operasjon: Cs fusjonerte avrunding kollapser en renne-
kolonne av hjørne-x-verdier til én bit-identisk double (nøyaktig kollineær),
mens portens deler den i to verdier 1 ULP fra hverandre. Det snur synlighetens
`clear()`-tangenstest — rennen er ikke lenger blokkert — og legger til ~20
synlighetskanter, og Dijkstra løser likheten i opp/ned-homotopi mot
speilsiden. Kontrollert eksperiment: å injisere Cs eksakte hinderkoordinater i den ellers urørte porten gir **null** avvikende
kanter, noe som frikjenner kjeden med lovlig arrangement, synlighet, Dijkstra og spline
helt; å injisere Cs libm-`cos`/`sin` alene er uten virkning. Godkjent
2026-07-11; full RCA: `.agent-notes/osage-spline-family-rca.md`.

**b29-familien (twopi, rettet).** De fire b29-variantene delte én knivsegg:
`EqmtTyp`-kantetiketten (`Node14732->Node14731`) lå på en eksakt likhet i
placeLabels-sidevalg hvis utfall avhang av 1-ULP-drift i twopi-layouten i de
omkringliggende objektene. Med den trofaste fmadd-kontraksjonen i `polylineMidpoint`
(states-familierettelse, 2026-07-11) ble portens etikettanker bit-identisk med
orakelets, men likheten ble likevel løst motsatt på to av de fire variantene
(`graphs-b29`, `linux.i386-b29`), mens de to andre (`share-b29`, `windows-b29`)
samsvarte — og `2343`s godkjente A9- etikettforskjell forsvant helt. Grense: 1
tegneoperasjon, Δ12pt etikett-y. Den 2026-10-20 begynte hver Bézier-evaluering i porten
å gå gjennom én sammenslått `bezier()`, ettersom clang kontraherer graphvizs `Bezier`
(`e37e72f0`). Det fjernet oppstrøms drift: `graphs-b29` og `linux.i386-b29` samsvarer nå
også, og godkjenningene deres er trukket tilbake. Full RCA:
`.agent-notes/twopi-states-rca.md`.

Den samme placeLabels-kniveggen dukket opp på **osage**-sporet (godkjent 2026-07-11,
full RCA: `.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29` og `share-b29` (2
forskjeller i tegneoperasjoner hver — én kantetiketts x-anker lander på 878.28 mot
841.06, plassert symmetrisk om det bit-identiske splinemidtpunktet 859.67, dvs. ±halve
etikettbredden; de to variantene speiler hverandre) og `1652` (2 forskjeller i
tegneoperasjoner — to kanter hver snur ett etikettanker om et identisk midtpunkt, ett i
x og ett i y, med bit-identiske spliner og pilspisser; orakelet rendrer fullstendig, så
dette er ikke den kjente tilfeldige feilen med tidsavbrudd i det innebygde). I hvert
tilfelle var kantgeometrien bit-eksakt, og bare likheten i valg av etikettside ble løst
motsatt i omgivelser med 1-ULP-drift. Den sammenslåtte `bezier()` fra 2026-10-20
(`e37e72f0`) fjernet også den driften: alle tre samsvarer nå, det samme gjør den ikke
godkjente osage-`2371`, og godkjenningene deres er trukket tilbake.

Osage-sporet har `polypoly`-trioen (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; godkjent 2026-07-11, full RCA i
`.agent-notes/patchwork-tail-rca.md`): den eneste avvikende operasjonen er den
nakne transcendente `cos(π+θ)` ved et toppunkt med orientering 180 i en forvrengt firkant —
V8s `Math.cos` er korrekt avrundet mens Apples libm-`cos` har en
argumentavhengig feil på ±1 ULP (så bare under libm er `|cos(π+θ)| ≠
|cos(θ)|`); nodestørrelsesdeltaet på 1 ULP mates inn i packs `GRID`/`ceil`, snur en
omkretslikhet, og qsort plasserer to komponenter i hverandres pakkeceller
— et stivt bytte av hele noder uten form- eller rutingfeil. Ingen
deterministisk omskriving kan gjenskape en ikke-korrekt-avrundet libm-
transcendental, den typiske A9-formen.

Den samme mekanismen ble bekreftet 2026-07-28 på den større søsteren
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, ny i
universet på 905 elementer; 112 forskjeller i tegneoperasjoner, bare osage). Den avvikende operasjonen
er det identiske `cos(π+θ)`-stedet med 1 ULP for node `9004` — C- og port-`bb.x`-
verdiene samsvarer med den opprinnelige RCA-en byte for byte — men på denne inndataen med 76 noder
går propagasjonen i stedet gjennom osages `arrayRects`: `acmpf` sorterer pakkeceller
etter den rå summen `width+height`, og libms bredde som er 1 ULP høy gjør at
`9004` sorteres strengt foran sine roterte søsken `9000/9002/9006`, mens
V8s korrekt avrundede verdi etterlater en eksakt 4-veis likhet som den ustabile
qsort ordner annerledes — andre radvise celler, et `9002`/`9006`-
bytte og en kaskade av kolonnebredde-`fmax` som forskyver 8 naboer i x.
Å mate portens egen `arrayRects` med C-nodestørrelsene mot portens nodestørrelser
reproduserer kjøringens 10 flyttede noder med byte-samsvarende x-deltaer,
og lukker dermed årsakskjeden.

To ytterligere tilfeller på motorsporet ble rotårsaksanalysert og godkjent 2026-07-11
(full RCA: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 forskjeller i tegneoperasjoner,
den gang tilskrevet den samme kosirkulære CDT-incircle-likheten som circo-
oppføringen ovenfor; **pensjonert ved graphviz 16.1** — den er samsvarende siden
`f66ac638`, så korridorvendingen 14 punkter mot 8 punkter var den ikke-speilede FMA-
kontraksjonen, ikke en likhet) og circo
`windows-tree` (10 forskjeller i tegneoperasjoner på én viftekant — circos plasserings-trig
lander `node2.y` én enkelt ULP over `node8.y` rundt den nøyaktig symmetriske
verdien 18.0, og `closestSide`s dyna-valg av hodeport snur TOP/BOTTOM ved
akkurat den likheten; nodeposisjoner og bokser er ellers bit-identiske med
orakelet; **trukket tilbake 2026-10-18** — den er konform siden portens DIST2 bruker clangs fusjonerte form, som avgjør nettopp denne likheten slik C gjør).

**sfdp-motorsporet — `241_0` (omklassifisert A9 → A1, 2026-10-23).**
<a id="a9-sfdp-fp-ties"></a> sfdps xdot-motorspor (`parity-sfdp.json`,
innebygd `dot -Ksfdp -Txdot`, ±0.5) oppførte her `241_0` som den kosirkulære
CDT-incircle-likheten. `fix(T28)` rediagnostiserte den med en instrumentert innebygd sfdp:

- `241_0` — 7 forskjeller i tegneoperasjoner på kant 1->2 (`ptCount 8 vs 20`). Layouten
  driver bort fra det første frastøtende kraftleddet, der macOS-libms `pow(dist, 2)`
  returnerer 1 ULP under korrekt avrunding (groveste nivå, iterasjon 22; se oppføringen om
  host-libm-`pow` under hull i layouttroskap), og adaptiv avkjøling forsterker det til
  posisjoner på knivseggen der kant 1->2 rutes annerledes. Injeksjon av innebygde
  `pow`-verdier gjør hver sporlinje og den endelige xdot identiske. Rutingresten som ble
  sett med injiserte posisjoner var delvis en injeksjonsartefakt og delvis V8s
  `Math.sin(9π/8)` (1 ULP feil på arm64) i obstakelets 8-kant, som porten nå henter fra host-libm (rettelsen som
  også gjorde circo `241_0` samsvarende). Det som gjenstår er A1-drift.

> **sfdp `42` omklassifisert A9 → A1-drift (graphviz 16.1-synkronisering).** Den var oppført
> her som en CDT-/libm-incircle-likhet. Oppdraget fant noe annet
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): den tidligere korridorvendingen
> var en FMA-feilportering på portsiden i multispline-korridorgeometrien,
> rettet av `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`); med innebygde posisjoner injisert gjenskaper porten nå
> innebygd xdot nøyaktig. Resten (nodeforskyvninger på 0.06-0.65 pt) er
> iterativ drift, sådd av én 1-ULP-uenighet mellom Apple-libms
> `pow(dist, 2)` og portens ARM-`pow` på det grovste nivået, forsterket
> av de finere nivåene — A1 (se [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` omklassifisert A9 → A1-drift (2026-07-22).** Den var tidligere oppført
> her som «hypot-søsknet» (drift under 0.7pt på kantene til en node
> med tomt navn `""->"4"`). Den resten var et **testriggartefakt**: tilskrivningsinjektorens
> `GVTS_POS`-regex krevde ≥1 navnetegn, så noden med navnet `""` ble aldri
> injisert og dro med seg sine to tilstøtende kanter. Med injektoren rettet til å matche
> tomme navn (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`) injiserer sfdp `2095`
> til **0 rest** — ren kraftdrift, dekket av den beregnede A1-driftklassen, ikke
> en FP-likhet i rutingen. Dens godkjenning per id ble fjernet fra
> `accepted-divergences-engines.json`. (Samme funn som fdp `2095` nedenfor.)

**Nytt kontrollert eksperiment (2026-07-21).** En probe av innebygd mot V8-`hypot`
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): å kompilere
systemets C-`hypot` og sammenligne med Nodes `Math.hypot` på representative
avviksinndata for flate kanter viser 1-ULP-uenighet på 2 av 6 (Δ 7.1e-15 og
5.7e-14) — deleterskelens knivsegg som snur delingsantallet.
Ureduserbar: ingen portabel hypot gjenskaper Apples libm (presedensen `arm-pow.ts`
for den samme grensen). `sfdp.241_0`, en gang godkjent under denne klassen,
er A1-drift siden T28 (se ovenfor).
`sfdp.42` er **ikke** en del av denne klassen: registeroppføringen er A1 (`comparisons/sfdp-42.md`), og
sonden ovenfor forklarte den ikke.

**fdp**-xdot-motorsporet (`parity-fdp.json`, innebygd `dot -Kfdp -Txdot`,
±0.5) viste tidligere den samme grafen, `241_0`, som denne klassen: med orakelets
eksakte posisjoner før ruting injisert gjensto 11 numeriske
`unfilled_bezier`-forskjeller på én kant (`0->1#0`, maxΔ 3.39pt), og de ble tilskrevet
den kosirkulære incircle-likheten. Den tilskrivningen var feil.
`fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) fant en feilportering på
portsiden: GTS `swap_if_in_circle` bygger sine to nye flater som
`gts_face_new(en, e5, e2)` og `gts_face_new(en, e3, e4)` (`cdt.c:509-511`), og
`gts_triangle_vertices` leser en flate fra kantrekkefølgen, så innebygd lister den dem som
(v3, v4, v2) og (v4, v3, v1); porten lagret begge rotert ett steg, og
`triCenter` i multispline-ruteren summerte hjørnene i den rekkefølgen. Med rekkefølgen
rettet samsvarer fdp `241_0` med innebygd på alle spor (xdot pass, json samsvarende,
plain og stderr like), og oppføringene i `accepted-divergences-engines.json` og
`accepted-divergences-json.json` er pensjonert. fdps `2095` er derimot **A1-drift, ikke A9**: å injisere den
ene noden med tomt navn (etter at tilskrivningsinjektoren ble rettet til å matche
noder med navnet `""`) kollapser resten til null — den tidligere «A9-halen» var
den ikke-injiserte tomme noden som dro med seg sine tilstøtende kanter. Godkjenningen av sfdp `2095` var
den samme blindsonen — en ny regenerering av sfdp-tilskrivingen (2026-07-22) med den rettede
injektoren bekreftet at den også injiserer til 0, og godkjenningen ble fjernet (se
merknaden om `2095` omklassifisert ovenfor).

**sfdp `2168_3` — Apple-libm-`sin` 1 ULP i `poly_init` (lukket, ikke reduserbart).** **Berørt:** sfdp `2168_3` (kun stderr: porten skriver ut en ekstra `Pshortestpath`-advarsel; gjennomkjøringen av xdot-motorsporet består, fordi begge sider faller tilbake til rette linjer). **Hva som avviker:** `shapes.c:2329` beregner `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); for gamma = 1.0092081171617377 gir macOS-libm 0.8464104077694533, V8 den korrekt avrundede verdien 0.8464104077694532 (1 ULP). Forskjellen når multispline-ruteren (`neatosplines.c:428,444` → `multispline.c:598`) som ruterpunkt 10/18, y 28.391789367446776 mot …78; det kosirkulære trapeset (punktene 9, 10, 15, 16) trianguleres da med en annen Delaunay-diagonal, slik at kantens 1 korridorpolygon avviker og `Pshortestpath` feiler på portens polygon. **Hvorfor akseptert:** et kontrollert eksperiment som bare injiserer den `sin`-verdien gjør stderr, trekanter, polygoner og xdot identiske med nativ (`atan2` alene gjør det ikke); sfdp-posisjonene er bitidentiske, og incircle-predikatet, pathplan, `makeObstacle`-hypot og aritmetikkrekkefølgen i konturringen er utelukket. Å matche det krever en bitnøyaktig modell av Apples `sin`, hvis kildekode ikke er offentlig; ingen portabel kode kan gjengi det (samme grense som presedensen `arm-pow.ts`). **Dokumentasjon:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), raden 2026-10-20 T13.

---

### A10. V8 `Map`-størrelsesgrense i polyomino-pakking (`2784`, fem pakkebaserte motorer) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Status ved graphviz 16.1.3: ingen aktiv oppføring.** Endringen i 16.1.3 av sideinndelingen ([#358](https://github.com/knowvah/dot-engine/issues/358), `lib/common/emit.c:init_job_pagination`) gjør `2783` og `2784` til structural match i `dot`-undersøkelsen, så de falt ut av conformant-mengden og alle kjøringer, og registeroppføringene deres er trukket tilbake. Selve grensen er uendret og gjelder igjen hvis de kommer tilbake i kjøringene. Resten av denne seksjonen beskriver graphviz 16.1.2.

**Berørt:** `2784` og `2783` på `circo`, `twopi`, `neato`, `fdp` og `sfdp`. Porten
kaster feil i xdot-, `json`- og imagemap-kjøringene for alle fem motorene. I
`plain`-kjøringene blir det innebygde orakelet selv ikke ferdig innenfor kjøringens
budsjett på 300 s, så disse radene er orakelfeil (`2783` på `sfdp` `plain-ext` er
unntaket: nativ blir ferdig og porten kaster feil). Nativ bruker 180 til 410 s på
disse inndataene, så en `json`- eller imagemap-rad kan også lyde som en orakelfeil
når maskinen er belastet. På `dot`, `osage` og `patchwork` består begge.

`2783` har samme form som `2784` og kom med i kjøringene ved graphviz 16.1.2. Dets 15
portfeilrader har ennå ingen registeroppføring, så dashbordene viser dem som
ikke godkjente portfeil; det samme gjelder `json`-radene til `2784` på `twopi`, `neato`,
`fdp` og `sfdp`.

**Hva som skjer.** `lib/pack/pack.c` registrerer cellene en komponent opptar i
et `PointSet`. For `2784` (én enkelt node på 3e16 pt i høyden, `splines="ortho"`) trenger den
trofaste heltallsaritmetikken for `step`/plassering 2 011 656 764 celler; innebygd
16.1.0 fullfører på 482 s med 67,3 GB resident (101 GB topp). Portens `PointSet`
er et JavaScript-`Map`, som V8 begrenser til 2^24 oppføringer, så den kaster
`Map maximum size exceeded`.

**Hvorfor godkjent.** En kjøretidsgrense under koden, ikke et logisk gap; årsaken er
den trofaste aritmetikken fra `97fcccd8` (før den beregnet porten en liten,
feil layout og nådde aldri grensen). Det godkjente utfallet er en kastet
feil i stedet for en `diverged`-dom, så oppføringene i
`accepted-divergences-engines.json`, `accepted-divergences-json.json` og
`accepted-divergences-map.json` deklarerer `verdict: "port-error"` med
`errIncludes: "Map maximum size exceeded"`: de godkjenner en portfeil bare når
den bærer den meldingen. En annen feil på `2784` ville dukket opp som en ikke-godkjent
feil, og `registry-staleness.test.ts` ville flagget oppføringen som utdatert. Bevis:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

### A11. Rekkefølgen på GTS Delaunay-flater ved degenerert inndata — irreduserbar {#a11-gts-delaunay-face-order-on-degenerate-input}

**Berørt:** Layouter som trianguleres via GTS (`lib/neatogen/delaunay.c`; 16.1-orakelet linker GTS 0.7.6) ved degenerert inndata: punkter på kanter eller kosirkulære rutenett.

**Hva som avviker.** Porten nummererer Delaunay-flater og ordner hver flates naboer (`neigh`) etter opprettelsesrekkefølge. Nativ GTS nummererer flater i `GHashTable`-rekkefølge: `closest_face` itererer en tabell med pekere som nøkler, slik at flate-ID-er og naborekkefølge avhenger av heap-adresser og varierer mellom kjøringer. Alt som er utledet av flaterekkefølgen kan derfor avvike fra en gitt nativ kjøring.

**Hvorfor godkjent.** Det finnes intet deterministisk mål. 60 kjøringer av den native binærfilen på én degenerert inndata ga 22 ulike utdata, selv med ASLR av og `MallocNanoZone=0`; variasjonen er en egenskap ved orakelet under koden, ikke en feil i porten. Sammenlign flater etter hjørnemengde, ikke ID. Belegg: GTS-notater fra del 3 (`.agent-notes/post-16-1-followups-3.md`, «GTS face vertex order and nondeterminism»).

### A12. Ingen `<stdin>: `-prefiks på lexer-feil {#a12-no-stdin-prefix-on-lexer-errors}

**Berørt:** DOT-syntaksfeil rapportert av lexeren (`aagerror`) på stderr.

**Hva som avviker.** Den native `dot`-CLI-en som leser standard inndata skriver `<stdin>: syntax error in line N …`; porten skriver samme melding uten prefikset `<stdin>: `.

**Hvorfor godkjent.** `aagerror` (`lib/cgraph/scan.l:157`) legger til `InputFile: ` bare når `InputFile` er satt. CLI-en setter den til `<stdin>` ved lesing av standard inndata; bibliotekinngangen `agmemread`, som porten speiler, lar den stå usatt og skriver ikke prefiks. Porten har ingen CLI, så det er ingenting å rapportere. stderr-proben normaliserer prefikset ved sammenligning.

### A13. Frigitt fyllfarge i `_background`-avspillingen (svg) {#a13-freed-fill-in-the-background-replay}

**Berørt:** svg-utdata for en inndata med en håndskrevet `_background` (eller grafens `_draw_`) der den første fylte operasjonen ikke har egen fyllfarge, på en graf med gradient-`bgcolor` som `bgcolor="red:blue"`.

**Hva som avviker.** Native skriver ut `fill=""` på den operasjonen; porten skriver ut gradientens første stopp. xdot løses til RGBA og stemmer med porten, så bare svg avviker.

**Hvorfor godkjent.** `emit_background` frigir `clrs[0]` (`lib/common/emit.c:1518`) mens svg sin fyllstatus fortsatt peker på den (`gvrender_resolve_color` beholder `color->u.string = name`, `lib/gvc/gvrender.c:193`), så native utdata er frigitt minne, ikke en farge; det var `fill=""` i 8 av 8 målte kjøringer. Porten skriver ut fargen C mente. Ingen korpusinndata når hit; `src/gvc/emit-xdot.test.ts` fastholder det.

### A14. Én hjelpekant for hvert par av søskenklynger (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Berørt:** `2475_1` på `dot`, en graf med 5 711 søskenklynger. Under V8s standard-heap (4 192 MB på referansemaskinen) ender portens rendering i `JavaScript heap out of memory`, så dot-undersøkelsen gir denne ene id-en en større heap (`PORT_HEAP_MB` i `test/corpus/survey.ts`).

**Hva som skjer.** `separate_subclust` (`lib/dotgen/position.c:454`) legger til én hjelpekant i begrensningsgrafen for x-koordinaten for hvert par av søskenklynger der `rank`-intervallene overlapper, og alle forblir allokert til `remove_aux_edges`. I `2475_1` overlapper hvert par: 16 304 905 kanter. Innebygd 16.1.0 bruker omtrent 423 B på hver og topper på 8,41 GB resident. Porten bygger de samme kantene i samme rekkefølge (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Hvorfor godkjent.** Veksten er C-algoritmens egen, kvadratisk i antallet søskenklynger, og toppen til den innebygde alene er det dobbelte av V8s standard-heap. Portens egen andel er borte: en hjelpekant kostet tidligere 995 B, fordi hver også bar to `Port`-objekter og et tomt attributt-`Map`; nå koster den 458 B. I tabellen er `cN` de første N klyngene i `2475_1`, og hver celle oppgir toppen i resident minne og kjøretiden.

| Inndata | Klyngepar | Innebygd 16.1.0 | Porten før rettelsen | Porten |
|---|---:|---|---|---|
| c400 | 79 800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319 600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1 279 200 | 844 MB, 35 s | 2 424 MB, 131 s | 1 621 MB, 131 s |
| `2475_1` | 16 304 905 | 8,41 GB, 1 412 s | `JavaScript heap out of memory` | 10,15 GB, 4 197 s, `conformant` |

Bevis: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Fargestrenger escapet i svg `fill=` og `stroke=` {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Berørt:** svg-utdata for en fargeliste der det første elementet er et kjent fargenavn og de senere elementene inneholder `"`, `&`, `<` eller `>`, på fyllet til en punktnode eller fyllet til en pilspiss, for eksempel `fillcolor="red:\" onclick=\"x"`.

**Hva som avviker.** For svg beholder et kjent fargenavn hele listestrengen, og native skriver den rå inn i attributtet (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), slik at `"` avslutter attributtet og `onclick="x"` blir et eget attributt: `<ellipse fill="red:" onclick="x" …>`. Porten XML-escaper strengen: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Tekstfyllet (`svg_textspan`) escapes på samme måte. En fargestreng uten disse fire tegnene skrives byte for byte slik native skriver den.

**Hvorfor godkjent.** Dette er en sikkerhetsrettelse, gjort etter vedlikeholderens avgjørelse (#319, 2026-12-11) i stedet for ADR-0003-regelen om at bare en medbrakt upstream-rettelse kan endre portens oppførsel: nativs utdata lar upålitelig DOT legge til attributter, som hendelseshåndterere, i SVG-en. Upstream-issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` fester den escapede utdataen for proben `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

---

## Ventende 16.1.1-porteringer {#pending-16-1-1-ports}

Oraklet har flyttet seg fra graphviz 16.1.0 til 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Hver upstream-endring nedenfor flytter noen id-er bort fra porten, som der fortsatt følger 16.1.0, til endringen er portert. Tallene kommer fra klassifiseringen av re-baselinen (`plans/graphviz-16-1-1-rebaseline/classification/`), som sporet hver dommendring mellom de to oraklene til en årsak. Dette er ikke godkjente avvik: hvert av dem er åpent arbeid i sin issue.

| issue | upstream-endring | id-er som flyttet seg ved 16.1.1 | motorer |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` hopper over en rank der de innkommende flate kantene er begrenset | 34 undersøkelses-id-er conformant → diverged (23) eller structural-match (11), blant dem `2368` og `2592`; `2854_1` og `2855` henger ikke lenger nativt og er nå conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` og 10 `pt-issue-*` fixtures (`test/golden/known-failing.json`) | `dot`; de 34 id-ene forlater også hver motorgjennomgang, som tar undersøkelsens conformant id-er |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho-segmentpermutasjon fra libc `rand()` | 6: circo `1658` (nå en orakelfeil), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` skriver kanter etter en kropps noder, i opprettelsesrekkefølge | 2: `1514`, `1581` | `-Tdot`, `-Txdot` utdata |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | la layouten feile når en hjelpekant er for lang | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` teller merkede ikke-tilstøtende `other`-kanter for abomination-ranken | 1: `2723` (nativt krasjet ved 16.1.0; det avslutter nå med 1 og en SVG, som porten ennå ikke produserer) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | avvis en sti der alle boksene er degenererte | 1: `2778` (samme mønster som `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | det udokumenterte `compact`-attributtet fjernes | ingen korpus-id; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | resten av 16.1.1s atferdsendringer | ingen i korpuset eller goldens | — |

Input som når hver endring, spores i [#148](https://github.com/knowvah/dot-engine/issues/148).

**Status ved graphviz 16.1.2:** hver issue i denne tabellen er lukket og endringen er
portert. Tabellen beholdes som historikk. De 34 id-ene i #158, de 4 i #160, `2783`
(#164) og 14 inndata som 16.1.1 la til er conformant på `dot` igjen og tilbake i hver
kjøring.

## Ventende 16.1.2-porteringer {#pending-16-1-2-ports}

Oraklet har flyttet seg fra graphviz 16.1.1 til 16.1.2 ([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Klassifiseringen av re-baselinen (`plans/graphviz-16-1-2-rebaseline/classification/`)
sporet hvert resultat som endret seg til en årsak. Bare to upstream-endringer flytter et
korpusresultat: renderhoppet, beskrevet i neste avsnitt, og `mapc`-endringen nedenfor.
Dette er ikke godkjente avvik: hvert av dem er åpent arbeid i sin issue.

| issue | upstream-endring | id-er som flyttet seg ved 16.1.2 | motorer |
|---|---|---|---|
| [#303](https://github.com/knowvah/dot-engine/issues/303) | `mapc` avgjør med `is_a_cluster` om en undergraf er en klynge, ikke ut fra navneprefikset `cluster` | 1: `2717`. Nativ krasjet ved 16.1.1 og renderer ved 16.1.2; porten legger fortsatt til en node `domestic_cats` og avviker i xdot-, `json`- og `plain`-kjøringene (imagemap er conformant) | `fdp` |
| [#299](https://github.com/knowvah/dot-engine/issues/299) | `dot` hopper over renderingen når layouten melder en feil | 34 undersøkelses-id-er, 5 motor-id-er og 3 goldens: se [renderhopp i 16.1.2](#render-skip-16-1-2) | alle |
| [#300](https://github.com/knowvah/dot-engine/issues/300) | `flat_edges` hopper over selvløkker i `other`-skanningen | ingen i det kjørte korpuset | `dot` |
| [#301](https://github.com/knowvah/dot-engine/issues/301) | `conc_slope` faller tilbake når en node ikke har inn- eller utkanter | ingen i det kjørte korpuset | `dot` |
| [#302](https://github.com/knowvah/dot-engine/issues/302) | `reallyroutespline` feiler når det ikke finnes noe delepunkt | ingen i det kjørte korpuset (den karantenesatte inndataen `2746` krasjer ikke lenger nativt; den er nå et renderhopp) | alle |

De sju inndataene som 16.1.2 legger til (`2745`, `2760`, `2762`, `2762_1`, `2764`, `2764_1`,
`2870_3`) er satt i karantene som `pending-input` og kjøres ikke før
[#298](https://github.com/knowvah/dot-engine/issues/298) slipper dem inn.

**Status ved graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303) og [#314](https://github.com/knowvah/dot-engine/issues/314) er lukket og portet, og [#299](https://github.com/knowvah/dot-engine/issues/299) er lukket som ikke portet (renderhoppet, neste seksjon).

## Porteringer i 16.1.3 {#pending-16-1-3-ports}

Oraklet gikk fra graphviz 16.1.2 til 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Klassifiseringen fra ombaselinjen (`plans/graphviz-16-1-3-rebaseline/classification/`) sporet hvert resultat som endret seg til en årsak: en endring i 16.1.3, en portcommit på main, et utdatert register eller nativ variasjon. To upstream-endringer flytter et korpusresultat. Ingen av dem er en godkjent delta; hver er åpent arbeid på sin issue, sporet fra [#363](https://github.com/knowvah/dot-engine/issues/363).

| issue | upstream-endring | id-er som flyttet seg ved 16.1.3 | motorer |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` og `init_job_pagination` metter (`f9c0849b3`, `9602a6669`) | 2: `2783` og `2784`, conformant → structural-match i `dot`-undersøkelsen. Begge faller ut av alle kjøringer (56 rader) | `dot`; alle motorkjøringer mister dem |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` og `genPorts` i fdp ordner noder etter `ND_id` (`eb0eda57c`, upstream 2879) | 10 rader på 7 id-er, alle orakel-ikke-deterministiske ved 16.1.2 og deterministiske nå. `1652`, `2108`, `2371` og `2475_2` består; `2475_1` avviker på grunn av løserdrift; på `json` er `share-b124` conformant og `tree-doc-infosrc-plugins` godkjent. Porten ordner allerede etter opprettelse, som 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | metning av vekt i `basic_merge`; tekstoperasjoner i `_background`; escapede omvendte skråstreker i `parseString`; `pack` leser `sortv` som uten fortegn | ingen i korpuskjøringene eller goldens | `dot`; xdot; xdot; `pack` |

Graphviz 16.1.3 legger til sju inndata. De er satt i karantene som `pending-input`
inntil [#357](https://github.com/knowvah/dot-engine/issues/357) slipper dem inn.

## Renderhopp i 16.1.2 (venter på #299) {#render-skip-16-1-2}

Graphviz 16.1.3 beholder hoppet.

Siden graphviz 16.1.2 renderer ikke `dot`-kommandoen når layouten meldte en feil
(upstream-commit `19b33b581`, `cmd/dot/dot.c:main`): den avslutter med 1 og skriver
ingenting. Graphviz 16.1.1 avsluttet også med 1, men skrev det halvferdig utlagte
dokumentet. Porten renderer fortsatt disse inndataene, slik 16.1.1 gjorde.
Om porten følger etter, er [#299](https://github.com/knowvah/dot-engine/issues/299), som venter på en avgjørelse fra vedlikeholderen; inntil videre
endres ingenting i biblioteket for dette.

Uten et nativt dokument er det ingenting å sammenligne, så hver rad nedenfor er en
orakelfeil, ikke et avvik og ikke et godkjent avvik.

**`dot`-undersøkelsen, 34 id-er** (alle var conformant ved 16.1.1 unntatt `2781` og
`2781_1`, som var structural matches), etter den første feilen layouten melder:

| første feil | id-er |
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
| `No or improper image file` | `2619_1`, `2619_2`, og `1879`, `2619`, `2821_0`, `2821_1`, `2821_2` |

De fem siste (`1879` til `2821_2`) feiler bare fordi kjøringene kjører nativ fra
depotets rotkatalog, der bildefilene etikettene deres nevner ikke blir funnet
([#314](https://github.com/knowvah/dot-engine/issues/314)); kjørt fra sin egen katalog renderer begge graphviz-versjonene dem.

**Hver annen kjøring.** Kjøringene `-Tdot`, xdot, `json`, imagemap og `plain` og alle sju
motorkjøringene tar id-ene sine fra conformant-mengden i undersøkelsen, så de 18 av disse
id-ene som var i den mengden kjøres ikke lenger på noen motor eller i noe format:
`1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1879`,
`1939`, `2470`, `2471`, `2516`, `2619`, `2619_1`, `2619_2`, `2796`, `2825` og
`graphs-structs`. De godkjente oppføringene deres i registrene per motor er
trukket tilbake. De fleste av dem renderer fortsatt nativt på de andre motorene (89 av de
126 parene av id og motor), så motorene mister dekning de kunne beholdt.

**På selve motoren, 5 id-er** (xdot-, `json`-, imagemap- og `plain`-rader, alle bestått
ved 16.1.1):

| motor | id-er | feil |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (porten skriver ikke ut denne ennå, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Orakelfeilregistrene merker disse fem `native-crash`, fordi klassifisereren ikke har noen
annen klasse for «hvert forsøk feilet»; nativ avslutter med 1 uten utdata og krasjer ikke.

**Goldens, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` og
`pt-issue-31-zuduxu` beholder graphviz 16.1.1-referansen sin, fordi 16.1.2 og 16.1.3
ikke skriver noen (`test/golden/inputs/PROVENANCE.md`).

## Sporet lang hale (`dot`-attributter og kanttilfeller) {#tracked-long-tail-dot-attribute-edge-case}

Ved **standardinnstillinger** samsvarer `dot`-motoren med C-binærfilen innenfor en stram deterministisk
toleranse på golden-korpuset (`conformant`-dommen; se merknaden øverst).
De gjenværende forskjellene er **den lange halen av attributter og
kanttilfeller** — den historisk vanskelige delen av enhver Graphviz-port. I motsetning til
de godkjente deltaene ovenfor *vil* disse bli lukket; de spores live, med
tall, i
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Kategori | Hva som er forskjellig |
|---|---|
| **path-structure** | Splineruting av kanter i bestemte konfigurasjoner (f.eks. noen tilfeller med flate kanter og tette korridorer). |
| **element-count** | En funksjon som emitterer flere/færre SVG-elementer enn C i visse grafer. |
| **color-stroke** | Forskjeller i emisjon av strek/fyll for bestemte stilattributter. |
| **parser-gap** | Et lite antall DOT-inndata som parseren ennå ikke aksepterer fullt ut. |

Hvis grafen din bare bruker vanlige attributter og `dot`-motoren, er du nesten
helt sikkert på veien med deterministisk toleransesamsvar. Hvis en layout ser feil ut, sjekk `PARITY-dot.md` for
den inndataklassen — det er sannsynligvis et sporet punkt med et orakelfestet rettelsesoppdrag,
ikke et ukjent.

> **Merknad om etikettdrevne tilfeller.** Tekstmålingsklassen (A2) er lukket —
> ingen `dot`-graf er lenger godkjent under den. En graf som i dag ligger på
> structural-match er et sporet gap, ikke et skriftmetrikkdelta.

### Pilspisser på motstående kanter ved `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Når `concentrate=true` slår sammen et antiparallelt par (`A->B; B->A`) til én
gjenlevende kant, må den kanten tegne en pilspiss i **begge** ender. Dette er nå
portet (grenen `conc_opp_flag` i `arrow_flags`; se
`src/common/splines-clip.ts:arrowFlags`), så `graphs-b135`, `167` og `2087`
samsvarer (`element-count`-avviket med manglende pilspiss og dets bivirkning på uklippet spline-`@d`
er begge borte).

Noen concentrate-grafer **beholder en separat, allerede eksisterende rest** som
pilspissrettelsen **ikke** tar tak i — det er et delta i nodens **x-koordinat**
(x-nettverkssimpleks / kompassport), ikke en pilspissfeil:

- **`graphs-b15`, `graphs-b69`** — de store record-/klyngegrafene av «heis»-typen.
  Concentrate aktiveres og slår korrekt sammen; resten er et node-x-delta på ~1pt
  som forsterkes til en forskjell i `element-count`/spline-`@d`. Selve pilspissemisjonen
  er nå korrekt (b69 får sine manglende pilspisspolygoner). Se
  agentnotatet `b69-concentrate-undermerge` for rotårsaken i x-koordinaten.
- **`1453`** — avviker fortsatt på en `element-count`-årsak på toppnivå uten tilknytning
  til conc_opp_flag-pilspissen.
- **`2825`** — på tidspunktet for denne pilspissrettelsen avvek den på en `element-count`-
  årsak på toppnivå uten tilknytning til conc_opp_flag (ingen sammenslåing av motstående par
  utløses der); siden lukket av oppdraget fix-2825-rebuild-vlists,
  se A4 ovenfor.

Dette er sporede punkter for x-koordinat / struktur, **ikke** pilspissfeil.

### Hull i layouttroskap fra 2.0-troskapsoppdraget (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

2.0-troskapsoppdraget fikk uportede attributtverdier til å feile høylytt (se
tabellen `UNSUPPORTED_FEATURE` i
[Feil og unntak](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Det etterlot følgende, registrert i `plans/v2-fidelity/decision-journal.md`.

**Høylytt, uportet.** `overlap=voronoi` med overlappende noder kaster fortsatt
`UNSUPPORTED_FEATURE` i neato, twopi, circo og sfdp: selve Voronoi-justereren
(`vAdjust`s algoritme) er ikke portet. Overlappstesten som avgjør
om det skal kastes, er Cs egen (`countOverlap` over `poly.c`-nodepolygoner).

**Kjente hull, fortsatt stille.** Porten rendrer disse uten feil og
avviker fra innebygd Graphviz. Funnet av oppdraget `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); ikke godkjente deltaer.

- **Advarselen «Unrecognized overlap value» fra `getAdjustMode` emitteres ikke.**
- **Roterte polygontoppunkter kan avvike fra innebygd i de siste bitene
  (ureduserbart: vertens matematikkbibliotek).** `poly_init` orienterer hvert toppunkt med
  `atan2`, `hypot`, `sin` og `cos`. Med bit-identiske inndata returnerer macOS-libm og
  V8 ulike siste bit (f.eks. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` ved neste toppunkt:
  libm `…fffd`, V8 `…fffe`), så en boks med `orientation=20` får toppunkt-y
  `-18` i porten og `-17.999999999999996` i innebygd. Innebygd Graphviz selv
  varierer med plattformens libm, og en nettleser kan ikke kalle den. Portens egen
  aritmetikk samsvarer med C (`RADIANS`-rekkefølgen er fastsatt; 776 av 1664 utvalgte
  toppunktkoordinater er bit-identiske, resten avviker bare gjennom libm). Effekt:
  `polyOverlap`-dommer ved eksakt berøring kan snu; med innebygde toppunkter samsvarer
  hver dom.
- **sfdp kan avvike fra innebygd på macOS (ureduserbart: vertens libm-`pow`).**
  Diagnostisert med en instrumentert innebygd sfdp: posisjonene forblir bit-identiske
  inntil ett frastøtingskraftledd, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1` så `pow(x, 2)`), returnerer 1 ulp mindre enn `x*x` fra macOS-libm
  (`pow(1.4116727416983157, 2)`: libm `1.9928198986540394`, korrekt avrundet
  `…396`; macOS `pow(v, 2) != v*v` for 20 av 16201 utvalgte `v`). Det endrer
  iterasjonens `Fnorm` i siste bit; sfdps adaptive avkjøling forsterker det
  til en annen (ofte speilet) layout. Portens `armPow` er ARMs
  optimized-routines-`pow` (glibc ≥ 2.28), dvs. det Graphviz på Linux beregner;
  macOS-orakelet er avviker. Utelukket: seeding (eksplisitte `start=`-verdier
  samsvarer), `pcp_rotate` (samme inndata gir samme utdata), posisjoner og
  det tiltrekkende leddet (bit-identiske). Eksempel: en enslig trekant `a--b; a--c; b--c`
  med standard seed.
- **fdp kan avvike fra innebygd gjennom vertens libm-`cos`/`sin`.** fdp følger
  Graphviz etter 15.0.0 (frastøtning etter hypot-avstand, `Mlimit`), med vertens
  libm-`hypot` gjengitt bit for bit (`src/common/libm-hypot.ts`, 0 avvik på 400k
  stikkprøver). `atan2` på klyngeportstedene (`layout.c:getEdgeList`,
  `tlayout.c:initPositions`) beregnes korrekt avrundet
  (`src/common/libm-atan2.ts`, 0 bom på 100k stikkprøver), noe som samsvarer med
  macOS' libm unntatt på de sjeldne inndataene der macOS ikke avrunder korrekt
  (omtrent 0,4 % av tilfeldige inndata; `windows-KW91` og `share-b106` treffer
  ett). dots `conc_slope` (`splines.c`, under `concentrate=true`; i porten
  `concSlope`) kaller den samme modellen for sine fire `atan2`-kall siden
  [#370](https://github.com/knowvah/dot-engine/issues/370); alle andre
  `atan2`-kall bruker `Math.atan2`. `cos`/`sin` ved portplasseringen
  (`T_Wd * cos(alpha)`) modelleres ikke
  (avgjørelse på #209), og et avvik på 1 ulp der mellom macOS' libm og V8s
  `Math.cos`/`Math.sin` flytter fortsatt oppsettet: på macOS ligger
  `cos(-2.3840764867756761)` 1 ulp fra V8s verdi, og fdps kraftløkke forsterker
  det til omtrent 3 tommer. Golden-inndataen `parallel-cluster-ldbxtried` og
  korpusradene `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`,
  `share-ldbxtried`, `graphs-b15`, `graphs-b51`, `2796`,
  `tree-doc-infosrc-plugins` og `tree-doc-dotguide-compound` (én klynge-`bb`
  forskjøvet 1.6e-14) avviker bare av den grunn: med macOS' verdier satt inn er
  de lik innebygd (graphviz 16.1.3).
- **Innebygde krasj som porten definerer.** Native Graphviz avslutter med 139 ved neato `mode=KK` med `model=mds` og en kant med `len` i nesten hver kjøring (1 overlevende av omtrent 1500; `mds_model` indekserer `GD_dist` med et 1-basert sekvensnummer: heap-overskridelse). Porten dropper celler utenfor området, og resultatet stemmer med den overlevende innenfor 0,01. `circuit_model` indekserer med det 1-baserte `AGSEQ` (`circuit.c:46`), så rad 0 i matrisen skrives aldri, og matrisen er singulær for enhver graf, sammenhengende eller ikke: native `mode=KK` med `model=circuit` gir aldri en circuit-layout. Når prosessen overlever, skriver den ut `Warning: graph <name> is disconnected. Hence, the circuit model` og faller tilbake til korteste veier; den samme feilen leser forbi radpekerarrayet når den sist opprettede noden har en kant, så native avslutter vanligvis med 139 (omtrent 3 kjøringer av 4 på prøvegrafen). Porten tar alltid den overlevende veien: advarselen og deretter korteste veier, sammenhengende graf eller ikke. Med `pack=true` krasjet native i hver kjøring (0 overlevende av over 3000 på hver av to grafer); etter beslutning advarer porten per komponent under eget navn (`_neato_cc0`, `_neato_cc1`, ...), bruker korteste veier og pakker. Det finnes ingen native utdata for den kombinasjonen; layouten tilsvarer natives `model=shortpath` for samme graf.
- **VPSC-likheter følger opprettelsesrekkefølge, ikke heap-adresse.** Native `IncVPSC::splitBlocks` går gjennom en `std::set<Block*>` ordnet etter heap-adresse mens den setter inn i den, og `CmpNodePos` avgjør like posisjoner etter adresse, så native utdata for `overlap=vpsc|ipsep` og begrenset `mode=ipsep` varierer fra kjøring til kjøring ved like posisjoner (ett tilfelle ga 21 ulike resultater på 300 kjøringer). Porten ordner like posisjoner etter opprettelsesrekkefølge og besøker alltid nye blokker, så utdataen er deterministisk. Like hendelser i sveipet følger libc++: porten inneholder en port av dens `std::sort`, så rekkefølgen ved likhet tilsvarer native. Den tilsvarer en utvalgt native kjøring i de undersøkte tilfellene med like posisjoner. Tilfellet med 40 noder (`dir1 n40`), som tidligere ikke samsvarte med noen av 29 utvalgte native resultater, er forklart: i 332 native kjøringer ga orakelets `libvpsc.a` 17 ulike utdata, mens en native kopi som bare ordner `Blocks` etter opprettelsesindeks ga 1 på 332, og porten er bit for bit lik den. Adresserekkefølgen til blokkene er hele forskjellen i det tilfellet; påstanden er bare målt på `dir1 n40` (oppfølging 110).

### `dim`, `dimen` og `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato og sfdp legger ut i `dim` dimensjoner i alle moduser, begrenset til Cs `MAXDIM` (10). `dim=3` alene legger ut i 3-D, men skriver 2 koordinater; `dimen=3` alene setter `dim` til 3 og skriver 3; `dim=11 dimen=11` skriver 10. Z-koordinaten er bare tilgjengelig gjennom attributtene `pos` og `z`; `getLayout` er uendret. fdp, circo, twopi, osage og patchwork forblir 2-D, slik C tvinger. `mode=hier` over 2-D starter fra et (`dim`-1)-D-oppsett via `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), som er portert; en `mode=hier`-graf uten rettet kant eller uten hierarki blir nå rendret i stedet for å kaste en feil. `mode=major start=self` kaster fortsatt en feil. Rendererens gren `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) er ikke portert: den krever en enhet som tegner z, og ingen her gjør det.

### Native krasj og variasjon med heapadresser (del 10) {#native-crashes-and-heap-address-variation-part-10}

Hvert punkt oppgir hva nativt gjør og hva porten gjør.

- **`mode=hier dim=4` på to noder.** Nativt skriver forbi `directions` (`lib/neatogen/stress.c:514`) og avbryter i noen kjøringer (exit 133 i 5 av 16 kjøringer). Porten rendrer.
- **`mode=hier dim=3` med `len=0.001`.** Nativt dør av signal: 3 av 8 kjøringer ved 19 noder (SIGBUS) og 8 av 8 ved 27 noder (SIGBUS, SIGSEGV, SIGTRAP). Stakken er `mfm_alloc` under `stress_majorization_kD_mkernel`, noe som viser heapkorrupsjon; det nøyaktige stedet er ikke bevist. Porten rendrer, og der nativt overlever (19 noder, 5 av 8 kjøringer) er den byte-lik.
- **fdps andre oppsett på én graf varierer med heapadresser i nativt.** `deriveGraph` og `genPorts` sammenligner nodepekere (`lib/fdpgen/layout.c:466,501,637`). Over 12 native kjøringer hver faller rendering 2 av `graphs-fdp` som `plain` i 2 klasser (1 og 11 kjøringer) og `1581` som `dot` i 2 klasser (8 og 4 kjøringer); porten er byte-lik med 1-kjøringsklassen for `plain` og innenfor 5e-13 av 4-kjøringsklassen for `dot`. Et nativt bygg med de tre sammenligningene på `ND_id` gjentar seg 8 av 8 og er byte-likt porten på `plain`. Et valg bare i porten: nativt `attach_attrs` slutter med `undoClusterEdges` (`lib/common/output.c:403-404`). Portens `json`- og `json0`-skrivere angrer proxyene før skriving, slik C gjør; `dot`- og `xdot`-skriverne leser `__0:`-proxyene, så for dem kjører angringen ved neste layout, ikke ved rendering.
- **neato på en undergraf.** Nativt avsluttet med 139 ved oppsett av begge undergrafene i den ene testede grafen, en vanlig undergraf og en klynge. Porten returnerer utdata.
- **`sep` eller `esep` uten et tall.** For en tom verdi, mellomrom eller en enslig `+`
  returnerer `sscanf` EOF, som `parseFactor` (`lib/neatogen/adjust.c:1019`) tar for
  vellykket: det native programmet fortsetter med to uinitialiserte tall. Porten leser
  ingen marg fra attributtet, så standardmargen gjelder.

### Resultater fra del 11

- **Lange strenger i `xdot`- og `dot`-utdata (lukket).** Nativ bryter en sitert verdi med en avsluttende omvendt skråstrek etter 128 kolonner, eller etter rotgrafens `linelength` når den er 0 eller minst 60 (`lib/cgraph/write.c:160-195,670-677`). Porten bryter nå strenger i `_draw_`-familien på samme måte, byte-lik nativ.
- **fdp `json` og `json0` med kanter til klynger (lukket).** Nativ angrer klyngekant-proxyene før json skrives (`lib/common/output.c:403`); porten skrev ut `__0:`-proxyene og angrer dem nå først. Nativ fdp avslutter med 139 på `2717` i alle formater, så den har ingen referanse.
- **2-D `mode=sgd` (godtatt, A1).** Porten modellerer macOS' libm `hypot` ved `lib/neatogen/sgd.c:223` med `src/common/libm-hypot.ts`. Layouten avviker fortsatt fra nativ i siste bit av `exp` (`sgd.c:216`), med høyst 0,01 punkter på den testede grafen. En macOS-modell av `exp` er ikke planlagt (#133, PR 119). Når to noder i et ledd faller sammen, er layouten NaN, slik den innebygdes er ([#208](https://github.com/knowvah/dot-engine/issues/208); se [A6b](#a6b-degenerate-nan-layout)).
- **En undergraf rendret før roten, på fdp og osage (lukket).** Nativ skriver ut lagrede attributtverdier (en senere rendering beholder en tidligere renderings `_draw_`, `_ldraw_` og `xdotversion`), skriver `inf` og `nan` som Cs printf og tester hver kants splineboks mot sideklippet (`edge_in_box`, `lib/common/emit.c:2692`). Porten gjør nå alle tre og er lik nativ, bortsett fra én bounding-boks-verdi for en klynge ved fdps egen drift (1.6e-11 mot -3.3e-11). Nativ fdp varierer selv med heap-adresser (`lib/fdpgen/layout.c:466,501,637`), også ved første rendering av `graphs-fdp`, så sammenligningen bruker nativ uten disse sammenligningene. Som bieffekt får `1581` som svg to tomme `<g id="edgeN">`-grupper for selvløkker med etikett, slik nativ har dem.

---

## Bevisst ikke portert (ikke-mål) {#intentionally-not-ported-non-goals}

Dette er bevisste omfangsgrenser, ikke feil. Biblioteket retter seg mot **SVG**
(pluss de mellomliggende tekstformatene `json` / `xdot` / `dot` / `plain` / imagemap).

- **Andre utdataformater.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  og GUI-/interaktive backender er utenfor omfang. Bruk SVG-utdata og konverter
  nedstrøms hvis du trenger raster.
- **`page=`-paginering for SVG.** Innebygd `dot` paginerer heller ikke SVG (
  SVG-enheten setter ingen pagineringsflagg), så `page=` er en no-op på denne veien i begge
  implementasjonene — dokumentert her bare fordi det er et vanlig
  forvirringspunkt.
- **`gvpr`** (skriptspråket for grafbehandling) — utenfor omfang.
- **C++-bekvemmelighetsomslag** (`cgraph++`, `gvc++`) — C-APIet portes
  først; et idiomatisk TypeScript-bekvemmelighetslag, hvis det er ønsket, ville være en
  egen pakke.
- **`fontnames=svg|ps` i tekstmåling i nettleseren.** I en nettleser bygger
  canvas-måleren skriften sin fra PostScript-aliasets
  `fontnames=native`-familieliste (`Times-Roman` → `Times, serif`), den samme
  skriften SVG-emitteren rendrer som standard. `TextMeasurer` bærer ingen grafkontekst,
  så grafer som setter `fontnames=svg` eller `fontnames=ps` måles
  mot den innebygde listen mens SVG-en navngir svg-/ps-familien. Aliasvekter
  som CSS ikke definerer (`book`, `demi`, `light`, `medium`, `roman`)
  emitteres ordrett, som i C; nettlesere ignorerer dem og rendrer normal
  vekt, og måleren måler normal vekt for å samsvare. Node-utdata
  er upåvirket (den bruker aldri canvas-måleren).
- **Inndata med flere grafer og `NULL` for tom inndata.** `parse` og `renderSvg` leser
  én DOT-streng slik cgraphs `agmemread` gjør. Etter den første grafens avsluttende
  krøllparentes kaller `endgraph` (`lib/cgraph/grammar.y`) `aglexeof`
  (`lib/cgraph/scan.l`), som skyver et filslutt-token tilbake, slik at ingenting etter
  den parentesen leksses: etterfølgende tekst, uavsluttede strenger eller kommentarer og
  flere grafer ignoreres uten feil eller advarsel. `dot`-CLI-en kaller i stedet `agread`
  på nytt og rendrer hver graf i en fil, så en fil med to grafer gir der to
  SVG-dokumenter og her ett (portens rendering stemmer med CLI-ens første dokument på
  korpusfilene med flere grafer `1845`, `2835` og `graphs-multi`, som forblir i
  karantene). For å rendre flere grafer deler du kilden og kaller `renderSvg` én gang
  per graf. For tom inndata eller inndata med bare kommentarer returnerer `agmemread`
  `NULL`, og CLI-en skriver ikke ut noe; `parse` returnerer i stedet en tom urettet
  graf, og `renderSvg` rendrer den, fordi API-et returnerer én `Graph` og én SVG per
  kall.
- **Innebygde mekanikker** erstattet med nettleserikre ekvivalenter: dynamisk
  plugin-lasting (`dlopen`) er erstattet av statisk registrering av motorer/rendere;
  filsystemlesing (skrifter, bilder, konfigurasjon) er erstattet av tilbakekall levert av kalleren
  (f.eks. `setImageSizer`). Oppførselen er bevart; mekanismen er forskjellig.

- **Bildetype og `imagepath`-advarsler.** Et bilde som bare er kjent via `setImageSizer` (uten resolver-byte), har ingen type og skriver derfor ikke ut advarselen `No loadimage plugin`; native leser alltid filen og kjenner derfor alltid typen. `GV_FILE_PATH` og `SERVER_NAME` respekteres ikke, og verten blir aldri spurt om `imagepath`s `<dir>/<name>`-navn.

---

## Å melde et avvik {#reporting-a-divergence}

Hvis du finner utdata som avviker fra C og **ikke** er et godkjent delta ovenfor,
ikke står i `PARITY-dot.md` og ikke er et ikke-mål, er det en feil som er verdt å melde — C-
kildekoden er spesifikasjonen, og uoppførte avvik behandles som feil, ikke som
akseptert oppførsel.
