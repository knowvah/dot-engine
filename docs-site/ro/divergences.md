---
sourceHash: 12e049203426e13c7eb44063b32533dd79b0c4da6f11ebcabd9896a019643825
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Divergențe cunoscute față de C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine urmărește cea mai mare fidelitate posibilă față de implementarea C
canonică. Sursa C este specificația; o diferență nelistată este tratată ca defect, nu ca
un comportament acceptat.

> **Ce înseamnă „potrivire” aici.** Verdictul de paritate al corpusului numit `conformant`
> este o **toleranță deterministă strânsă**, *nu* egalitate literală, octet cu octet, a SVG-ului:
> coordonatele numerice și traseele trebuie să coincidă în limita **±0.01**, iar tot
> conținutul nenumeric (etichete, culori, text) trebuie să fie exact egal
> (`compareSvg(…, 'deterministic')`). În tot acest document, „potrivire” și
> „conform” se referă la acest verdict de toleranță. Definiția completă:
> [Conformitate](./conformance.md).

Acolo unde ieșirea *chiar* diferă, ea se încadrează în exact una dintre trei clase:

1. **Diferențe acceptate** — deosebiri pe care le-am investigat, le-am înțeles până la
   cauza rădăcină și am ales **în mod deliberat să nu le facem conforme**. Fiecare este
   delimitată, caracterizată și justificată mai jos. Acestea nu sunt defecte și nu vor fi
   „remediate” fără un motiv specific, cu un domeniu separat.
2. **Coada lungă urmărită** — lacune cunoscute care *vor* fi închise, fiecare cu o
   remediere ancorată în oracol. Ele se află, cu numărători live, în
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Non-obiective** — limite intenționate ale domeniului (formate și mecanisme pe care
   nu ne-am propus niciodată să le reproducem).

Evidențele autoritative, actualizate continuu, sunt
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(panoul de paritate pe fiecare intrare față de `dot` nativ) și
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(inventarul stării portării la nivel de algoritm).

Sursa de adevăr **citibilă de mașină** privind care grafuri sunt *acceptate* (clasa 1
de mai jos) este
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Instrumentele o îmbină în momentul generării raportului: `PARITY-dot.md` separă **diferențele
acceptate** de restanța **urmărită**, iar poarta de reguli își ia lista de permisiuni din ea.
Secțiunile în proză de mai jos explică fiecare intrare (A1 este activă; A2, A3, A6b și A8 sunt închise
și păstrate ca istorie; A10 nu mai are nicio intrare activă de când graphviz 16.1.3 a scos id-urile sale din parcurgeri și este păstrată ca istorie). Două teste CI împiedică această listă să putrezească pe tăcute:
`accepted-divergences.test.ts` impune ca fiecare graf acceptat să mai divergă încă,
iar `registry-staleness.test.ts` eșuează atunci când o intrare dintr-un registru pe motor nu
mai corespunde rândului său de parcurgere înregistrat.

---

## Diferențe acceptate (nu le facem conforme în mod deliberat) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Acceptăm o diferență — în loc să urmărim paritatea octet cu octet — doar când **toate**
condițiile următoare sunt îndeplinite:

- Cauza rădăcină este o **constrângere de portabilitate** (ceva ce mediul de execuție
  JavaScript/browser nu poate reproduce exact), nu o eroare de logică a portării.
- Diferența este **sub pragul perceptibil** și demonstrabil **mărginită**.
- O remediere ar avea un **cost și o rază de impact disproporționate** față de
  câștig (de regulă: ar atinge o primitivă comună folosită de sute de grafuri deja
  conforme, riscând regresii pentru un câștig de o fracțiune de pixel).

Când acceptăm o diferență, o caracterizăm aici, ca utilizatorii să nu fie niciodată surprinși.
Grafurile afectate de o diferență acceptată sunt validate după un prag **structural /
de toleranță**, în loc de unul pe octeți.

### A1. Determinismul în virgulă mobilă (motoare bazate pe forțe) {#a1-floating-point-determinism-force-directed-engines}

**Afectate:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (motoarele iterative,
cu model de tip arc). *Aranjarea* motorului `dot` **nu** este afectată de acest
determinism al modelelor iterative; fostele diferențe de virgulă mobilă
în rutarea spline-urilor din `dot` (A3, A8) sunt închise și păstrate mai jos ca istorie.

> **Domeniu, istoric o rezervă nemăsurată — acum parțial măsurată.** **Sondajul SVG
> principal al motorului dot** (`test/corpus/survey.ts`) este în continuare
> **doar pentru dot**: oracolul nativ rulează sub `GVBINDIR=/tmp/ghl1613-carried`, care
> face legături simbolice **doar** către pluginurile `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` parcurge exact `core dot_layout`
> — nu există niciun plugin de aranjare `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp`),
> iar atât oracolul, cât și portarea sunt invocate cu motorul `dot`. Așadar id-urile din corpus
> precum `*_neato` / `*_circo` / `root_twopi` sunt *nume de fișiere* aranjate cu
> `dot` în acel sondaj, nu cu motorul lor nativ, iar A1 nu se potrivește cu **niciun**
> graf acolo — nu pentru că motoarele ar fi dovedite conforme, ci pentru că
> acel sondaj anume nu le solicită niciodată.
>
> **Dar toate cele șase motoare A1 au acum propriul sondaj cu motorul nativ**, prin
> `test/corpus/engine-walk.ts` + `parity-report.ts` (independent de `GVBINDIR` —
> fiecare lansează direct `dot -K <engine> -Txdot`), la două niveluri diferite de
> rigoare, documentate separat mai jos: `circo`/`twopi`/`osage` rulează la aceeași
> toleranță **deterministă de ±0.01** ca sondajul dot, cu triere a cauzei rădăcină pe
> fiecare id („Acceptarea pe flux de motor” mai jos); `neato`/`fdp`/`sfdp` rulează la o
> toleranță de **caracterizare de ±0.5** mai laxă, cu atribuire pe id
> („Caracterizarea motoarelor iterative” mai jos). Numerele curente între motoare:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Caracterizare.** Aceste motoare rulează aranjări numerice iterative ale căror rezultate
depind de rotunjirea în virgulă mobilă — în special de înmulțirea-adunarea fuzionată (FMA) și de
`Math.pow`, care pot diferi între motoarele JavaScript și arhitecturile CPU. Portarea
respectă ordinea operațiilor din C acolo unde poate (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — de exemplu `sfdp` se aliniază la ~6 cifre semnificative cu
oracolul nativ, cu un PRNG și un `fma` potrivite — dar reproducerea exactă, cu coordonate
identice, **nu este garantată între platforme**. Topologia este păstrată; divergența
potențială se află în coordonatele fine ale nodurilor.

**De ce este acceptată.** Aceasta este o constrângere dură a rulării în JS, nu o alegere de
design — din aceeași familie cu sensibilitățile `hypot`/FMA de la A3/A8 (între timp închise). Nu există nicio
cale de a garanta rezultate transcendente/FMA identice bit cu bit pe toate mediile de
execuție țintă, deci un prag pe octeți ar fi netestabil, nu doar costisitor. **Evaluarea lui A1**
(spre deosebire de simpla lui menționare ca rezervă) a cerut un flux separat de paritate cu motorul nativ
— construit pe 2026-07-11 ca `test/corpus/engine-walk.ts` + `parity-report.ts`, care sondează
fiecare intrare cu propriul motor, în loc de `dot`. Plafonul onest al acestei activități este
**restrângerea** lui A1 la „nicio divergență activă pe platforma de referință”, niciodată
eliminarea rezervei privind platformele multiple; rezultatele de până acum (mai jos) respectă acest
plafon: `circo`/`twopi`/`osage` au scos la iveală și au elucidat până la cauza rădăcină
câteva instanțe autentice A1/A9, iar `neato`/`fdp`/`sfdp` se situează acum la 99.9/97.3/69.0%
în limita a 0.5pt față de nativ pe universul de 942 de elemente (graphviz 16.1.3, măsurat înainte de #336), ceea ce înseamnă că aritmetica
portată (`fma.ts`, `arm-pow.ts`, PRNG potrivit) se menține pentru majoritatea grafurilor — iar
fiecare id divergent din universul de 942 de elemente este atribuit individual prin injecție (derivă a solverului față de
defect al portării), nu lăsat ca derivă netriată. Vedeți mai jos caracterizarea motoarelor iterative.

**Acceptarea pe flux de motor: familia de săgeți twopi.** <a id="a1-twopi-arrows-family"></a>
Citatul de mai sus descrie sondajul SVG al motorului dot, în care A1 nu se potrivește cu niciun
graf; **fluxul xdot de motor** separat pentru `twopi` (`parity-twopi.json`, oracol nativ
`dot -K twopi -Txdot`, `test/corpus/engine-walk.ts`) *rulează* sub
motorul nativ și scoate la iveală o instanță A1 concretă, verificată, pe 9 id-uri din corpus:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
și (adăugat pe 2026-07-28, nou în universul de 905 elemente) frate din directed/,
`tree-graphs-directed-oldarrows` — fiecare divergând pe o singură muchie dominantă
(`Z->I` sau `i->Z`; 12–64 diferențe de operații de desenare). Injecția A/B (jurnalul de decizii, intrarea din 2026-07-10 „injection A/B verdicts:
twopi arrows family EXONERATED...”) a dovedit direct mecanismul:
extragerea lui `ND_pos` de la intrarea în `spline_edges` nativ și injectarea lui în
`splineEdgesShifted` al portării produce o ieșire **complet conformă** pe
`graphs-arrows` (`Z->I` devine identic octet cu octet cu oracolul, același
spline cu 7/14 puncte) — deci divergența este 100% derivă a pozițiilor nodurilor înainte
de rutare, provenită din solverul de eliminare a suprapunerilor PRISM al lui `twopi`, iar rutarea
și emiterea spline-urilor din portare sunt exonerate. Simptomul vizibil la 6 dintre cele 8 id-uri este o
inversare a numărului de puncte ale curbei bezier (`unfilled_bezier[ptCount]: 8 vs 14`): numărul de
segmente potrivite de `Proutespline` este sensibil la partea limitei unui obstacol pe care
cade poziția nodului derivat, astfel că o diferență de poziție sub un ULP, în aval de
rezolvarea iterativă PRISM, inversează numărul de segmente al spline-ului potrivit (celelalte 2 id-uri,
`graphs-arrowsize`/`nshare-arrows_dot`, arată aceeași derivă ca o diferență de
poziție mai mică, fără inversarea numărului de piese). Acceptată la nivelul
fluxului de motor prin `test/corpus/accepted-divergences-engines.json`, îmbinat în
`PARITY-twopi.md` de `parity-report.ts` — aceeași îmbinare pe care o execută `accepted.ts`
pentru `PARITY-dot.md` al fluxului dot.

Analiza cauzei rădăcină `oldarrows` (2026-07-28) a identificat locul exact al inversării
simptomului numărului de puncte al familiei. Evantaiul `i`–`Z`–`I` este coliniar pe un diametru
al inelului, iar `intersect()` din `directVis` al pathplan blochează o linie de vizibilitate când un
vârf de obstacol se află „pe” segment — unde toleranța de coliniaritate de 1e-4 a lui `wind()`
face ca până și un nod aflat la 270pt de segment să conteze drept coliniar, iar
`inBetween()` (care presupune coliniaritate) degenerează apoi în testarea doar a
**proiecției pe x**: vârful blochează dacă și numai dacă x-ul său cade strict în interiorul
intervalului de lățime un ULP dintre coordonatele x ale celor două capete. Care dintre cele două
muchii radiale în oglindă se curbează depinde, prin urmare, de ordinea la ultimul ULP a
trei valori x nominal egale ieșite din rezolvarea PRISM — C curbează `Z->I`
(vârful de axă al nodului `i` cade în interiorul intervalului său), portarea curbează `i->Z`
(vârful nodului `I` cade în interiorul intervalului propriu). Replicarea lui `directVis` offline pe
setul de obstacole extras din fiecare parte reproduce exact decizia fiecăreia, iar
injectarea lui `ND_pos` dinaintea rutării din oracol în portare dă 0 diferențe
(`attribution-twopi.json`) — rutarea și emiterea sunt fidele octet cu octet.

**Programul nativ nu repetă aceste muchii (2026-12-13, #336).** Programul nativ
desenează `Z->I` și `i->Z` în două sau trei feluri de la o rulare la alta, deoarece GTS
ordonează muchiile după adresa de alocare. De la #336 portarea are o muchie greșită în
loc de două, măsurat față de desenul pe care programul nativ îl produce cel mai des;
față de o rulare care desenează `Z->I` drept, portarea este mai slabă decât înainte.
Textul de mai sus descrie starea dinainte de #336. O decizie este cerută în
[#391](https://github.com/knowvah/dot-engine/issues/391).

`1855` este varianta **în oglindă** radială/stea a aceluiași mecanism FP PRISM dinaintea
rutării (acceptat 2026-07-11): cele 31 de frunze ale sale sunt exact cocirculare, astfel că
aranjarea stea este simetrică prin reflexie, iar eliminarea suprapunerilor din PRISM se află pe un echilibru
instabil la simetrie; o diferență de 1 ULP între `cos`/`sin` din V8 și libm la 5
unghiuri de frunze din `setAbsolutePos` al lui `circleLayout` selectează bazinul de oglindire
opus, iar întreaga aranjare radială ajunge imaginea exactă în oglindă, pe axa x, a celei
din oracol (deplasare maximă a nodurilor 6.04pt, bb păstrat). Injecția A/B a dovedit
ambele direcții: alimentarea PRISM-ului portării cu pozițiile exacte `circleLayout` ale lui C
reproduce oracolul nod cu nod (3e-14), iar restaurarea doar a celor 5 poziții de frunze
divergente la ULP răstoarnă întreaga aranjare înapoi la oglinda portării. Analiza completă a cauzei rădăcină: `.agent-notes/twopi-radial-drift-rca.md` (jurnalul de decizii
2026-07-11).

Aceeași stea diverge și pe pista `circo` (acceptat 2026-10-16, 599 diferențe de
operații de desenare, cel mult 0.71pt). Portul reproduce contracția FMA și
ordinea de evaluare a clang din `circpos.c`, astfel încât 31 din cele 32 de
poziții care intră în PRISM sunt exacte la nivel de bit. Ultima diferă cu 1 ULP,
deoarece V8 și libm de la Apple rotunjesc `cos`/`sin` diferit la trei unghiuri
de copii în `positionChildren`. Triangularea Delaunay a PRISM inversează apoi o
diagonală aproape cocirculară pe axa de simetrie. Injecție A/B: cu valorile
native `cos`/`sin`, portul se potrivește cu oracolul. Cu valorile V8, build-ul
nativ produce aranjarea oracolului în 22 din 30 de rulări și pe cea a portului
în celelalte 8, deoarece GTS își ordonează muchiile după adresa de alocare.

**Caracterizarea motoarelor iterative: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Spre deosebire de fluxurile de motor `circo`/`twopi`/`osage` de mai sus, ținute la ±0.01,
`neato`/`fdp`/`sfdp` sunt comparate la ±0.5pt, iar fiecare id divergent al lor este atribuit,
așa cum se descrie mai jos — `engine-walk.ts` înregistrează un câmp `tolerance: 0.5`
pentru aceste trei, iar `parity-report.ts` le afișează într-o secțiune separată,
„Iterative engines (±0.5 characterization)”, din
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
în mod explicit **necomparabilă** cu ratele de reușită deterministe de ±0.01 din restul
acestui document. Numerele curente față de graphviz 16.1.3 (univers de 942 de elemente; procentul de reușită exclude
intrările pe care oracolul C nu le poate randa și intrările la care ieșirea nativă variază de la o
rulare la alta, conform [Conformitate](./conformance.md)):

| motor | sondate | în limita ±0.5pt | neconforme | eroare portare / timeout | eroare oracol | oracol nedeterminist |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 942 | 939 (99.9%) | 1 | 0 | 1 | 1 |
| `fdp`   | 942 | 907 (97.3%) | 24 | 1 | 7 | 3 |
| `sfdp`  | 942 | 649 (69.0%) | 292 | 0 | 0 | 1 |

Intrările nedeterministe, la care ieșirea nativă variază de la o rulare la alta, sunt
excluse din fiecare rată de reușită: 3 la `fdp`, câte 1 la `neato` și `sfdp`. Graphviz
16.1.3 ordonează nodurile lui fdp după crearea lor
([#362](https://github.com/knowvah/dot-engine/issues/362)), ceea ce a făcut deterministe cinci
dintre cele opt ale lui `fdp` de la 16.1.2. Patru dintre ele trec acum, iar `2475_1`
diverge prin deriva solverului. Eroarea de portare a lui `fdp` este `1879` (`splines=compound`:
rutarea muchiilor care ocolesc clusterele nu este portată,
[#354](https://github.com/knowvah/dot-engine/issues/354)). A reintrat în
parcurgeri când sondajul a fost rulat din nou la 16.1.3: de la
[#314](https://github.com/knowvah/dot-engine/issues/314), nativul rulează din
rădăcina corpusului, unde imaginea sa este găsită. `neato` și `sfdp` nu au nicio eroare de portare.
`2783`, eroarea de portare a fiecărui motor la 16.1.2
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)),
a ieșit din fiecare parcurgere la 16.1.3
([#358](https://github.com/knowvah/dot-engine/issues/358)). Patru dintre cele șapte erori de
oracol ale lui `fdp` sunt [omiterea randării](#render-skip-16-1-2) pe `fdp` însuși.

(Universul a crescut de la 933 la 942 la graphviz 16.1.3 fără nicio modificare a portării.
11 id-uri au intrat în mulțimea conformant a sondajului `dot`: `1367` (intrare fidelă la nivel de octet,
`678646ad`), cele cinci id-uri #314 ale căror imagini nativul le găsește acum și cinci intrări
pe care le-a admis #298. `2783` și `2784` au ieșit din ea (#358).)

(Universul a crescut de la 898 la 933 la graphviz 16.1.2 fără nicio modificare a portării:
53 de id-uri pe care corecturile anterioare ale portării le făcuseră deja conformant au intrat
în parcurgeri când sondajul `dot` a fost rulat din nou, iar cele 18 id-uri cu randare omisă au ieșit.)

(Rata de reușită a lui `fdp` a crescut de la 77.5% pentru că parcurgerea anterioară înregistrată
era anterioară stării portării din misiunea precedentă.
Rata de reușită a lui `neato` a crescut de la 90.5% când nucleele de stress fuzionate
din dezasamblarea 16.1 au ajuns pe calea kD de producție (continuări post-16.1, partea
5, T15): 83 de id-uri care divergeau din cauza derivei solverului trec acum, printre ele
reziduul pe id acceptat anterior `2619_2`, a cărui acceptare este retrasă; la graphviz 16.1.2 cele două id-uri `neato` din afara ±0.5pt erau `2784` (A10) și `2371` (derivă A1); la 16.1.3 `2784` este în afara parcurgerilor, iar `2371` este singurul.)

(Prima trecere, 2026-07-11, la 762 de elemente, a măsurat 263/311/260 în limita
±0.5pt — saltul la ratele actuale a venit din remedieri pe id integrate de atunci,
în principal gestionarea neportată `user_pos`/`P_SET` din neato, consolidarea
inițializării motoarelor și remedierea `setEdgeType` între macro și funcție.)

Spre deosebire de prima trecere, fiecare rând divergent din universul de 942 de elemente este
atribuit individual față de graphviz 16.1.3: instrumentul de injecție
(`test/corpus/attribute-divergence.ts`) alimentează portarea cu `ND_pos` dinaintea rutării din
oracolul nativ și compară din nou, iar fiecare id divergent curent este `drift-exonerated` (rutarea
și emiterea portării reproduc exact oracolul odată ce deriva solverului este eliminată), cu excepția lui fdp `2717` (o [portare în așteptare pentru 16.1.2](#pending-16-1-2-ports)),
fdp `1436` ([#211](https://github.com/knowvah/dot-engine/issues/211): șapte dintre subgrafurile sale au același nume, deci instrumentul nu le poate
plasa casetele) și sfdp `graphs-clustlabel` ([#315](https://github.com/knowvah/dot-engine/issues/315)). Cele șase rânduri fdp `2768`,
`2768_1`, `2768_2`, `2769`, `2769_1` și `2769_2` indică `drift-exonerated`, dar
sunt defectul determinist [#224](https://github.com/knowvah/dot-engine/issues/224); ele nu sunt acceptate la A1. Unul este un rezidu acceptat separat pe id: deriva `pow` din libm-ul gazdei a lui sfdp `241_0`
(rediagnosticată de T28; rândul său de injecție indică `drift-exonerated` din `12dddc48`). Aspectul NaN al lui sfdp `2556` a fost un al doilea; este egal cu cel nativ din [#208](https://github.com/knowvah/dot-engine/issues/208), iar acceptarea lui este retrasă ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` trece de la `fix(T9): start
swapped cdt faces at the new diagonal as gts does` (vedeți paragraful despre fdp
de la A9). fdp `2471` și sfdp `2371`
păstrau anterior poziții ale etichetelor de muchie (`lp`) care difereau după injecție,
adică plasatorul de xlabel alegea un candidat diferit. `2471` s-a rezolvat când
`dotneato_closest` din portare a început să rotunjească precum evaluarea de Casteljau
fuzionată și DIST2 ale lui clang: ancorele etichetelor de muchie difereau cu 1–2 ULP,
ceea ce înclina testul strict de incluziune al plasatorului. `2371` s-a rezolvat când
arborele R al portării a început să copieze dreptunghiurile prin valoare, așa cum face
C. Aspectul fdp nativ al lui `2471` variază de la o rulare la alta, deci rândul său
înregistrează o singură rulare. (sfdp `42` este derivă A1, vedeți
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
Acceptarea pe clasă de mai jos formalizează mulțimea exonerată; numerătorile live se află în
panourile pe motor
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Unde începe deriva solverului sfdp (partea 10, T2).** Un sfdp nativ instrumentat, urmărit față de port pe id-uri mici, diferă prima dată la ultimul bit al lui `pow(dist, 1-p)` din forța de respingere (`lib/sfdpgen/spring_electrical.c:625,617`; portul `spring-electrical.ts:260`). Pe `flatedge`, `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` dă nativ `...8811p+2` și în port `...8812p+2`; `graphs-p` și `1767` încep la fel. Răcirea adaptivă amplifică bitul: ajunge la `x[0]` în iterația 5, `max|dx|` este 2.4e-9 în iterația 100 și 3.9e-5 în 200, iar pasul se răstoarnă în iterația 244. Două rulări controlate o confirmă. Cu biții nativului la exact aceste 8 apeluri, urma de 62090 de linii a lui `flatedge` este identică, iar cu `pow`-ul real din macOS în spatele unui addon Node-API, 288 din cele 292 de id-uri care nu treceau au urme identice bit cu bit (celelalte 4, toate `overlap=false`, diferă doar la `xfinal`). Ordinea operațiilor și fuziunea din solver, multilevel, quadtree și codul rar au fost excluse. Este libm al gazdei, acceptată sub A1 (vezi elementul `pow` din lista golurilor cunoscute de mai jos); `src/` nu s-a schimbat, deci numerele rămân 632 din 929. Experimentul doar pe macOS a ajuns la aproximativ 923 din 929; măsoară `pow`-ul oracolului și nu este ceva ce biblioteca poate face pe orice gazdă. `Math.pow` în forța de respingere trece 153 din cele 292, dar regresează 6 id-uri care trec azi, așa că nu a fost aplicat. Rândul sfdp din tabel este egal cu cel din [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 1 divergent plus 291 acceptate dă 292 la graphviz 16.1.2, iar un id (`linux.x86-neatosplines_neato`) apare acolo ca nedeterminist la oracol.

**Acceptarea clasei A1-drift (motoare iterative, membri calculați).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
conține câte o intrare de **clasă** `"A1-drift"` pentru fiecare motor iterativ (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — distinctă de intrările
pe id folosite de fluxurile `circo`/`twopi`/`osage` de mai sus (D2,
`plans/iterative-parity-campaign/decisions.md`). Spre deosebire de o intrare pe id, apartenența
la clasă nu este niciodată enumerată de mână în registru: `parity-report.ts`
o calculează la generarea raportului din `attribution-<engine>.json` corespunzător
(instrumentul de atribuire prin injecție al lui T1, `test/corpus/attribute-divergence.ts`)
— fiecare id divergent al cărui `ND_pos` nativ dinaintea rutării a fost injectat în
portare și comparat din nou, conformându-se la ±0.5, primește `verdict: 'drift-exonerated'` în
acel fișier, ceea ce înseamnă că solverele iterative ale celor două motoare au convers la
aranjări diferite numeric, dar fiecare consistentă intern (o diferență de
acumulare în virgulă mobilă conform caracterizării A1 de mai sus, nu un defect de rutare
sau de emitere al portării). Dovezile pe id — forma grupului, numărul de diferențe de bază față de cel injectat,
detectarea translației uniforme/oglindirii — se află în artefactul de
atribuire însuși, nu sunt duplicate în acest document sau în registru (D2). Un id
care începe ulterior să treacă de-a dreptul, sau a cărui re-atribuire schimbă verdictul,
iese automat din clasă la următoarea regenerare a raportului — fără a fi nevoie de o modificare
a acceptării perimate și fără eșec al testului de gardă. Motoarele al căror
`attribution-<engine>.json` nu a fost încă generat afișează clasa ca
„attribution pending” cu zero membri, identic cu a nu avea nicio acceptare
— intrarea de clasă are voie să preceadă datele ei (vedeți
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Măsurarea textului (metrici de font) → aranjare dictată de etichete — ÎNCHISĂ <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Stare (2026-07-01): închisă.** Nicio id din corpus nu mai este acceptată sub această clasă;
secțiunea este păstrată ca documentație istorică a mecanismului și a
punctului de extensie `TextMeasurer` injectabil care l-a neutralizat.
Remedierile succesive ale măsurării textului (trecerea la `EstimateTextMeasurer`,
metricile verticale sensibile la font, remedierea octeților UTF-8 non-ASCII) au rezolvat aproape
fiecare divergență de aranjare dictată de etichete care locuia aici. **`proc3d`** —
fostul exemplu canonic A2 — este complet **`conformant`** pe toate cele trei
directoare din corpus (`graphs-`/`share-`/`windows-proc3d`): bbox potrivit, zero
diferențe în datele de traseu, zero diferențe la ancorele etichetelor.

**Ultimii membri retrași (2026-07-01).** **Familia `NaN`**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) a fost menținută aici mult după ce
geometria nodurilor ei se potrivea deja exact cu C (76/76 puncte de referință). Reziduul ei real —
8 capete de muchii drepte pe patru perechi opuse de cicluri de lungime 2
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) deplasate cu 6–14 pt — a fost re-diagnosticat și s-a dovedit
a nu avea **nicio legătură cu metricile fontului**, ci a fi două defecte ale portării în
rutarea muchiilor multiple din dot (misiunea `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Ordinea culoarelor la perechile opuse.** Portarea re-sorta fiecare grup de muchii paralele
   după seq-ul original de creare înainte de a atribui decalajele de culoar Multisep; C
   atribuie culoarele în ordinea colectată de edgecmp (reprezentantul MAINGRAPH înainte
   primul, membrul AUXGRAPH inversat al doilea — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). Un ciclu de lungime 2 al cărui membru inversat era
   declarat primul desena fiecare muchie pe culoarul de 18 pt al celeilalte.
2. **Adiacență plată falsă pe muchii îmbinate între ranguri.** `markAdjacent`
   marca intrările `ND_other` fără garda de același rang din C
   (`flat.c:272-276`), lăsând scurtcircuitul de adiacență plată din `groupSize`
   să înghită întreruperile de grup din portcmp.

Cu ambele remediate fidel, familia este **`conformant`** pe toate cele trei
directoare (pe element: noduri 0, muchii 0 diferite), iar același mecanism a
închis `42`, `clust2`, `ngk10_4` (structural-match → conformant) și a mutat
`b124` de la diverged la structural-match — toate pe perechi de cicluri de lungime 2/paralele.

**Ambele părți ale sondajului rulează același estimator — măsurarea este neutralizată.**
Oracolul `dot` nativ rulează sub un `GVBINDIR` fără interfață grafică
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) care face legături simbolice doar către
pluginurile `core` și `dot_layout` — niciun plugin de aranjare a textului `gd`/`pango`/`quartz`.
Cu acel slot gol, graphviz revine la `estimate_textspan_size` încorporat.
`EstimateTextMeasurer` al portării TypeScript
(`src/common/textmeasure.ts`) este o portare fidelă a aceleiași rutine și este
implicitul pentru Node, rezolvat de `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Ambele părți ale fiecărei comparații de
paritate măsoară deci textul cu estimatorul identic** — avansurile reale de glife
FreeType/pango nu intră niciodată în comparație. Din acest motiv o regresie de verdict aici
indică codul de aranjare, nu un font, și de aceea remedierea defectelor proprii ale
estimatorului (numărarea octeților UTF-8, sensibilitatea la font a metricilor verticale) a închis
cea mai mare parte a acestei clase de-a binelea, nu doar a îngustat o diferență de metrică a fontului.

**Punctul de extensie `TextMeasurer` injectabil.** Această neutralizare este posibilă doar
pentru că măsurarea textului este un punct de extensie deliberat, nu este legată rigid în
niciunul dintre motoare. `TextMeasurer` este o interfață cu o singură metodă (`measure(text, font, size,
flags) → {w, h, …}`) injectată prin dependență în fiecare loc de apel care dimensionează etichete —
`polyInit`, `recordInit`, `initEdgeLabels` și `makeNodeLabel` primesc fiecare
măsurătorul ca parametru; nimic nu măsoară text printr-un global. Este
fixat pentru teste/CI prin `setTextMeasurer(...)` sau `GV_TEXT_MEASURER=estimate`.
Punctul de extensie permite, de asemenea, ca un reziduu să fie *demonstrat* ca fiind doar de măsurare: se
alimentează portarea cu lățimile exacte măsurate de C (capturate din oracol) și se verifică dacă aranjarea
reproduce apoi exact C. Acel experiment a fost cel care a justificat inițial verdictul
A2 pentru `proc3d` (vedeți anexa istorică de mai jos) — tehnica
rămâne valabilă. Inversul ei a retras clasa: deoarece măsurarea a fost
demonstrabil neutralizată pe ambele părți ale sondajului, reziduul muchiilor `NaN` nu putea
fi un efect de metrică a fontului, ceea ce a forțat re-diagnosticarea care a găsit cele două
defecte de rutare de mai sus.

::: details Analiză istorică (depășită 2026-06-30) — păstrată pentru evidență
Materialul de mai jos descrie o stare anterioară a acestei clase, înainte ca trecerea la
`EstimateTextMeasurer`, metricile verticale sensibile la font și remedierea octeților UTF-8
non-ASCII să o închidă în mare parte. Nu mai descrie comportamentul curent
— este păstrat doar pentru ca raționamentul care ne-a adus aici să nu se piardă. În
special: (1) cifrele de lățime „C nativ” din tabelul de măsurare de mai jos
sunt valori **FreeType** dintr-o cale de randare cu font real; sondajul de paritate
nu solicită niciodată acea cale — ambele părți rulează `estimate_textspan_size` (vedeți
mai sus) — deci tabelul nu reflectă modul în care se măsoară în prezent paritatea; (2)
figurile de suprapunere și randările golden/ale noastre de mai jos înfățișează un `proc3d`
**din afara corpusului** (`graphs/directed/proc3d.gv`, ~2620 pt) care nu face parte din
sondajul de paritate; variantele `proc3d` din corpus sunt acum conforme, cu zero
diferențe, deci nu există nicio suprapunere de arătat pentru ele; (3) narațiunea despre deplasarea x a
nodurilor `NaN`/`ratio=compress` de mai jos este depășită — măsurătoarea curentă arată că toate cele 76 de puncte
de nod se potrivesc exact, deci lanțul eroare de lățime → deplasare de nod pe care îl descrie nu mai
este valabil pentru `NaN`.

**`NaN` sub `ratio=compress` (istoric).** Familia
`NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) a fost un caz
A2 al cărui verdict de la acea vreme a ajuns la *diverged*, nu la
*structural-match*. Calea x-network-simplex cu compress era fidelă — fiecare intrare
de constrângere se potrivea cu C (valoarea constrângerii de lățime, minlen-urile `containNodes`,
numărul de muchii auxiliare 471/pondere 1612, `lrBalance` și toate ordinile de rang identice)
*cu excepția* semilățimilor a 9 noduri, pe care măsurătorul le raporta cu 0.5–1.03 pt
mai late decât în C. Împachetarea cu pondere 1000 din `ratio=compress` a făcut ca
constrângerile de separare stânga-dreapta, în mod normal slabe, să devină **active**, astfel că acea eroare de
lățime sub-pixel — invizibilă fără compress — a ieșit la suprafață ca o deplasare x interioară de −3..−5 pt.
Deplasarea a împins spline-ul drept `Target<->TThread` cu 0.55 pt
dincolo de peretele unei casete de nod, astfel că rutatorul l-a curbat într-o piesă bezier în plus (7
puncte față de 4 în C) — o diferență *structurală*, deci *diverged*. Forțarea celor 9 lățimi
la valorile din C a reprodus exact C (x-nod 53/76→0/76 diferite; spline 7→4 puncte),
confirmând că reziduul provenea 100% din metricile fontului din amonte, nu din codul compress sau
al spline-urilor, **pentru acea fostă divergență**. Dovada completă (cu o comparație vizuală
golden-versus-al nostru alăturată + suprapunerea diferenței dintre spline-ul cu 4 și cel cu 7 puncte):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (descriere în proză:
`…/nan-compress-xcoord.md`).

**Exemplu de măsurare a metricilor de font (istoric — FreeType față de estimare).**
Graphviz nativ, când rulează cu un plugin real de aranjare a textului (nu oracolul fără
interfață grafică folosit de sondajul de paritate), măsoară textul cu avansurile de glife FreeType/libgd.
`EstimateTextMeasurer` al portării nu replică un rasterizator de glife. Pentru majoritatea șirurilor cele două
coincid exact; pentru unele, diferă cu
o fracțiune de punct. Exemplu măsurat — Times-Roman 14 pt, șirul
`"/home/ek/work/src/lefty/lefty.c"` (31 de caractere):

| | lățime |
|---|---|
| C nativ (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimare) | 176.75 pt |
| diferență | **+0.75 pt (+0.43%)** |

Cealaltă linie de etichetă a aceluiași nod, `"93736-32246"`, s-a măsurat **identic**
(96.00 pt la ambele) — eroarea depinde de șir și se acumulează pe glifă,
nu este un factor de scară uniform. Această diferență FreeType-versus-estimare este reală, dar
**nu** este ceea ce măsoară sondajul de paritate (ambele părți rulează `estimate`); ar conta
doar dacă ieșirea @knowvah/dot-engine ar fi comparată cu o randare C cu font real
în afara acestui sondaj.

**Efectul în aval asupra fostei divergențe `proc3d` (istoric).** Lățimea etichetei
alimentează dimensiunea nodului, care alimentează aranjarea:

1. O etichetă mai lată → o casetă de nod puțin mai lată (pentru un nod *elipsă*, lățimea este
   scalată în plus cu √2, deci +0.75 pt de text → +0.53 pt de semilățime).
2. Semilățimile nodurilor stabilesc constrângerile de separare stânga-dreapta ale
   network simplex pentru coordonata x; aceste constrângeri sunt rotunjite cu `ROUND()` la
   întregi, deci o schimbare sub-pixel a lățimii poate împinge o constrângere de la *N* la
   *N+1*.
3. Network simplex alege apoi o atribuire x întreagă diferită — dar la fel de optimă —,
   deplasând unele poziții x ale nodurilor cu 1–2 unități.

Pentru `proc3d.gv` din afara corpusului (`graphs/directed/proc3d.gv`, ~2620 pt, nu face parte din
sondajul de paritate), aceasta a produs o diferență de **≤ 3.55 pt** în extinderea pe x
(**0.13%**), suprapusă mai jos — **verde = `dot` nativ C (golden), roșu =
@knowvah/dot-engine (al nostru)**:

![proc3d golden-vs-ours overlay: green = C, red = @knowvah/dot-engine](/img/proc3d-overlay.svg)

La mărire, marginea apărea aproape în întregime pe etichetele lungi ale ovalelor cu
căi de fișiere:

![proc3d overlay, zoomed on the wide path-label ovals: green = C, red = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — `dot` nativ | Al nostru — @knowvah/dot-engine |
|---|---|
| ![proc3d rendered by C Graphviz](/img/proc3d-golden.svg) | ![proc3d rendered by @knowvah/dot-engine](/img/proc3d-ours.svg) |

Analiza de sine stătătoare (cauza rădăcină, cifre pe metrică, comanda de reproducere)
se află pe propria pagină:
[**proc3d — divergența canonică A2 de metrică a fontului (istoric)**](/ro/divergences-proc3d-a2).
Acea pagină descrie o divergență rezolvată pe o intrare din afara corpusului; variantele
`proc3d` curente din corpus sunt conforme.

**De ce a fost acceptată la acea vreme.** Potrivirea octet cu octet a avansurilor pe glifă ale FreeType
pentru fiecare font și șir ar fi cerut replicarea tabelelor sale de metrici, a hinting-ului și a rotunjirii — mare, fragil și tot
fără garanția de a fi exact. Măsurătorul de text este o primitivă comună: fiecare etichetă din
corpus trece prin el, deci o remediere vizând un singur șir risca regresii în
altele pentru un câștig sub pragul perceptibil.
:::

### A3. Departajarea `hypot` în rutarea spline-urilor (`dot`) — ÎNCHISĂ {#a3-hypot-tie-break-in-spline-routing-dot}

**Stare (2026-10-12): închisă.** Nicio id din corpus nu mai este acceptată în
această clasă; secțiunea este păstrată ca documentație istorică a mecanismului. Foștii
membri (`2368`, `graphs-b100`, `graphs-b104`, `241_1`,
`2413_1`, `2413_2`, `graphs-decorate`, `2371`) sunt toți **`conformant`** în
parcurgerea nouă (`test/corpus/parity-probe.json`).

**Mecanismul și ce l-a închis.** Potrivitorul de spline-uri (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) împarte un Bézier potrivit în punctul
interior al traseului cu deviația maximă. Pe un canal geometric simetric,
deviațiile candidate diferă cu ~1 ULP, deci câștigătorul este decis de aritmetica
ultimului bit. Portării i se atribuise o lacună ireductibilă („`hypot` din Apple
nu coincide cu niciun `hypot` portabil”) și o compensa cu o departajare tolerantă,
echivariantă la translație. Această atribuire a fost infirmată: egalitatea este
decisă de aritmetica *exactă* din C, care este reproductibilă. Commit-ul `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) a portat-o:
`hypot` din libm pentru distanță (`route.c:448`), comparația strictă `>` din C
(`route.c:139`) și fuziunea `fp-contract` a lui clang la evaluarea Bézier
(`route.c:137-138`), determinanții `mkspline` (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) și `B23` (494). Departajarea tolerantă a
dispărut; nodul lui `241_0` este fixat în cadrul de rutare al lui C, deoarece C nu este
echivariant la translație pe astfel de egalități. Aceasta a închis `2368`, `2371`, `2413_1`,
`2413_2`, `graphs-b100`, `graphs-b104` și `graphs-decorate`. La graphviz 16.1.1, `2368` a divergit din nou dintr-un motiv fără legătură, modificarea `flat_reorder` din versiunea nativă ([#158](#pending-16-1-1-ports)); este din nou conformant acum că modificarea a fost portată.

`241_1` nu era o egalitate `hypot`: a fost închis de `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). C
grupează fiecare muchie plată adiacentă care împarte o muchie principală într-un singur apel
`make_flat_adj_edges` și testează porturile pe întregul grup, deci un frate
fără port al unei muchii cu port este rutat prin graful auxiliar. Portarea
împărțea grupul după prezența portului și ruta fratele prin
`makeSimpleFlat`, a cărui decupare ajunge într-un alt punct `bezier_clip`
(54.28 față de 54.46 nativ).

Ambele remedieri au fost verificate prin parcurgeri noi ale corpusului, fără regresii
(rândurile din jurnal „T5 land” și „T6 land”,
`plans/plantuml-tracker-2/decision-journal.md`).

**Dovezi dinaintea remedierii (istoric).** `2368` era membrul de referință.
Arcul său `376->76` se împărțea spre colțul opus față de C; graful și
traseele acestui arc din C și din portare dinaintea remedierii sunt păstrate pentru evidență.

::: details Definiția grafului (`2368.dot`)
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


### A4. Oracol într-o stare recunoscută ca defectă (familia init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Începând cu graphviz 16.1.2 oracolul nu scrie nimic pentru această familie.** `dot` omite acum
> randarea când aranjarea raportează o eroare, deci `1581`, `1939`, `2470`, `2471`, `2796`,
> `2825` și `graphs-structs` sunt erori de oracol în sondaj, nu rânduri conformant sau
> diverged; `1435` nu este afectat. Portarea le randează în continuare așa cum se descrie
> mai jos. Vedeți [omiterea randării în 16.1.2](#render-skip-16-1-2). Textul de mai jos
> descrie starea până la graphviz 16.1.1 inclusiv.

**Afectate (parcurgerea graphviz 16.1):** `1435` (structural-match, maxΔ 0.39 pe
un punct de control al unui spline; era 503 față de oracolul 15.x — scăderea nu a fost
izolată prin bisecție) și `1581` (diverged: numărul de copii de la nivelul superior 39 față de 22, maxΔ 0).
Membrii familiei `1939` și `2825` sunt **conformi** și nu au nicio intrare, iar
`2470` și `graphs-structs` li s-au alăturat pe 2026-07-11 (ambele au colapsat la conforme
după ce au intrat remedierile ortho adjacency-spill/chancmpid, fmadd
`polylineMidpoint` și rotunjirea la egalitate către par — portarea reproduce acum exact ieșirea de recuperare a oracolului,
inclusiv aceleași muchii pierdute); intrările lor
de acceptare sunt retrase. **`2796` și `2471` li s-au alăturat
la graphviz 16.1** (ambele `conformant` în parcurgerea nouă, intrările de acceptare
retrase): portarea și oracolul 16.1 sunt acum de acord asupra ieșirii de recuperare `init_rank`,
inclusiv asupra muchiilor pierdute. Cauza nu a fost izolată prin bisecție (portarea dotgen 16.1
`3cfbf55c` și remedierea consumului muchiilor pierdute `5b6b9bfc` sunt
candidatele); descrierea `init_rank` de mai jos este păstrată ca mecanism al
clasei, iar cele două id-uri sunt fixate ca fiind conforme de parcurgerea de paritate.

`1581` și `2825` au fost cazuri de recuperare după prăbușire (misiunea fix-element-count-bucket):
intrări de tip fuzzer/degenerate pentru care testele upstream afirmă **doar**
că dot nu se prăbușește (`test_1581`: nicio încălcare ASan; `test_2825`: nicio
prăbușire când `rebuild_vlists` returnează -1). C întâlnește un `Error:` intern
(`install_in_rank` / `rebuild_vlists: lead is null`) și recuperarea sa
aruncă conținutul aranjării; portarea ajunge la **aceleași decizii de ștergere a rankset-urilor**
(paritatea avertismentelor verificată: aceleași nume de nod/graf în
avertismentele „already in a rankset” din `mark_clusters`, cluster.c:317-320).

`2825` este acum complet închisă. Misiunea fix-2825-rebuild-vlists (după 1581)
a închis mai întâi diferența cu un strat: portarea ajunge la starea de eroare internă *exactă* a lui C
— stderr identic octet cu octet, inclusiv ordinea mesajelor
(`Error: rebuild_vlists: lead is null for rank 1`, apoi continuarea
`agerr(AGPREV, ...)` fără prefix `concentrate=true may not work
correctly.`) — cu `dotLayoutPipeline` propagând corect
eșecul lui `dot_position` pentru a sări peste `dot_splines`/`dotneato_postprocess`,
potrivindu-se cu `dotLayout` din C (`if (r != 0) return r;` după `dot_position`,
dotinit.c:322-325). O continuare (partea 2) a închis apoi diferența rămasă
din stratul de randare: `emit_node` din C condiționează fiecare nod de `node_in_box(n,
job->clip)` (emit.c:1806-1809), iar pe această cale de abandonare `job->clip` este
degenerat pentru că `GD_bb` nu a fost niciodată setat de `set_aspect` (în
coada sărită a lui `dot_position`) — deci C emite *zero* noduri, doar cadrele de cluster
(de asemenea degenerate). Portarea a preluat aceeași poartă `node_in_box`
(`src/gvc/device.ts:renderNode`, folosind `job.bb`/`job.pad` ca echivalent pe pagină unică
al lui `job->clip`) și a încetat să recalculeze un bbox
plauzibil din pozițiile live ale nodurilor când `g.info.bb` nu este setat
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` ad litteram, oglindind
`gvc->bb = GD_bb(g)` din `init_gvc`, emit.c:3272) — fiecare motor de aranjare
își setează deja singur `g.info.bb` înainte ca `render()` să ruleze pe fiecare cale
fără abandonare, deci aceasta este identică octet cu octet pe grafurile sănătoase și schimbă ieșirea
doar pe această cale de abandonare. `2825` este acum `conformant` (ieșire cu 4 elemente,
identică octet cu octet cu oracolul). Vedeți
`.agent-notes/2825-rebuild-vlists-abort.md` pentru urmărirea completă a mecanismului
ambelor părți. `1581` nu ajunge niciodată în starea inconsistentă (un
*alt* defect upstream al ferestrei de cluster, nu `rebuild_vlists`), deci își
aranjează integral graful supraviețuitor — acea diferență rămâne deschisă. Ieșirea oracolului
pe `1581` este reziduu de recuperare, fără semantică definită upstream. Dovadă:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). Pe
fiecare dintre aceste intrări **oracolul C** este cel defect, după propria
mărturisire a graphviz: `2471`, `1939` și `1435` sunt
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
upstream (issue-urile
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), cf.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); singura încercare de
remediere, [draft MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
rămâne un draft nefuzionat (ultima editare 2026-03-20). `graphs-structs` este
vechea clasă de pierdere a rutării pentru înregistrări (#102/#242/#274/#1323) pe care
graphviz stabil 15.0.0 o randează corect — o regresie a oracolului din build-ul de dezvoltare.

**Ce face C.** Pe membrii `init_rank` (`2796`, `2471`, `1939`),
graful auxiliar al coordonatei x din dot nativ închide un ciclu orientat prin
muchiile de constrângere ale pereților de cluster; funcția sa
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
nu poate parcurge fiecare nod, afișează `Error: trouble in init_rank`, iar
aranjarea continuă din acea stare de recuperare — pe `2471`/`2796` sfârșind în
reziduuri de triangulare `Pshortestpath` și muchii pierdute. Pe `1435` și
`graphs-structs` etapa defectă este pathplan însuși (fundături ale triangulării prin
tăierea urechilor; o muchie de port de înregistrare pierdută).

**Intrări verificate, apoi făcute fidele (aceasta este partea esențială).**
Misiunea `verify-oracle-bug-family`
([brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
a extras linie cu linie graful de constrângeri pe care ambele părți îl dau lui network simplex,
pentru fiecare membru al familiei — și a constatat că comportamentul „curat” anterior al portării pe
această familie provenea din **patru defecte autentice ale portării**, toate remediate:

1. `flatEdges` sărea peste apelul din C la
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333),
   lăsând ferestrele de rang ale clusterelor învechite după inserarea vnode-urilor de etichetă plată
   (doar aceasta făcea ca portarea să piardă **9** muchii pe `2471`, unde C
   pierde 6).
2. Penalizarea de muchie cu același `group` se declanșa pe bucle proprii în loc de
   capete din același grup nevid
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` folosea valoarea `_WIN32` din C, 100; platforma oracolului folosește 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. O fundătură de triangulare întrerupea `Pshortestpath` în loc de
   avertizare-și-continuare + revenirea la linie dreaptă din C
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

După remediere, extragerile constrângerilor NS ale familiei sunt **identice linie cu linie** cu C
(253 de apeluri rank2 pe `2471`; toate apelurile pe `1939`/`1435`/`graphs-structs`),
iar portarea urmează C prin recuperarea recunoscută ca defectă: aceleași
muchii pierdute (`3->16` pe 2796; aceleași 6 pe 2471), aceleași arbori de elemente.
`1939` a devenit complet conformă. Diferențele numerice reziduale (și reziduurile pathplan diferite
ale lui 1435) sunt comportament *în interiorul* stării de recuperare, pe care politica
proiectului alege în mod deliberat să nu-l urmărească.

**`2723` (segfault; fixat, nu urmărit).** `dot` nativ face segfault (cod de ieșire 139)
pe `tests/2723.dot` (neorientat, grupuri `rank=same`, muchii cu etichete), deci C nu are
ieșire cu care să ne potrivim. [Issue-ul upstream #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) este deschis, iar
`tests/test_regression.py:test_2723` este `xfail`. Portarea aruncă
`InternalError` (`INTERNAL_ERROR`, cu o cauză `TypeError` din
`src/layout/dot/flat.ts:flatLabelYpos`, unde `rank[r-1]` este nedefinit). Fără
un oracol corect, eșecul onest rămâne, iar portarea nu este schimbată;
`src/layout/dot/flat-2723.test.ts` îl fixează. Actualizați acel test dacă upstream remediază
problema.

**Notă de politică.** Poziția anterioară pentru A4 („portarea îndeplinește
așteptările issue-ului; nu replicați”) se baza pe convingerea că graful auxiliar aciclic al portării
provenea dintr-o variantă locală benignă. Nu a fost așa — provenea
din defectul (1), care a rătăcit demonstrabil `2471`. Fidelitatea față de sursa
C a câștigat: portarea reproduce acum rezultatele recunoscute ca defecte ale lui C pornind de la
intrări verificate ca identice, iar fiecare intrare de aici trebuie **remăsurată
când upstream remediază issue-ul corespunzător** (ieșirea oracolului
se va schimba; așteptați-vă ca aceste id-uri să se aprindă ca regresii la acea actualizare — aceasta
este intenționat, nu degradare).

**Dovezi.** Pagini de comparare pe id (randări alăturate + înregistrări de dovezi):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(baza dinaintea remedierii păstrată la
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Artefacte de diagnostic: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Octeți de intrare invalizi (reprezentarea codificării) {#a5-invalid-input-bytes-encoding-representation}

**Afectate:** `1367` (diverged, maxΔ 0 — exact o singură diferență structurală).

**Ce diferă.** Fișierul de intrare conține un octet final UTF-8 gol (`0x80`)
în interiorul unui nume de nod. C tratează octeții finali goi 0x80–0xBF drept „caractere
valide care se reprezintă pe ele însele” (`lib/common/utils.c:1200-1207`, fără
avertisment), iar textul `<title>` al numelui de nod ocolește complet conversia setului de caractere
(octeții `agnameof` ajung direct la `gvputs_xml`). SVG-ul oracolului conține deci octetul brut și
**nu este UTF-8 valid**, în ciuda codificării declarate. Portarea decodează intrarea
UTF-8 invalidă cu alternativa latin1
(`0x80 → U+0080`) și emite UTF-8 bine format (`\xc2\x80`).

**De ce este acceptată.** Granița de I/O a portării o reprezintă șirurile JS (bibliotecă pentru browser).
Un octet brut invalid nu poate parcurge dus-întors valoarea șir returnată de `renderSvg`;
potrivirea octet cu octet cu C ar însemna coruperea codificării ieșirii pentru fiecare
consumator. Alternativa latin1 oglindește propria semantică de recuperare din C, „tratat ca Latin-1”
(`utils.c:1249`). Aceasta este o constrângere de sub cod — stratul de
reprezentare — nu un comportament portabil pe care am refuzat să-l portăm.
Tot restul din 1367 este conform: numărul de elemente (23 polyline /
103 text / 44 polygon / 24 path) și toate coordonatele se potrivesc după
remedierea decorate (T6).

**Același lucru se aplică avertismentelor HTML `SIDES`.** `sidesfn`
(`lib/common/htmllex.c`) avertizează o dată pentru fiecare octet al valorii care nu
este `l`, `t`, `r` sau `b`. Afișează octetul cu `%c` și valoarea sa `char` cu semn
cu `%d`. Pentru o literă non-ASCII (`é` este `0xC3 0xA9`), versiunea nativă scrie
doi octeți izolați, deci nici stderr-ul ei nu este UTF-8 valid. Portarea afișează
aceleași două avertismente cu aceleași numere (`-61`, `-87`). Fiindcă avertismentele
ei sunt șiruri JS, arată fiecare octet ca fiind caracterul cu acel punct de cod
Latin-1 (`Ã`, `©`).

**Același lucru este valabil pentru unele referințe numerice de caracter din etichete.** `htmlEntityUTF8` (`lib/common/utils.c`) scrie singur valoarea unei referințe pe unu până la trei octeți. Pentru `&#127;`, `&#2047;`, un surogat (`&#55296;` până la `&#57343;`) și orice valoare peste `0xFFFF` (`&#128512;` dă `FF 98 80`), acești octeți nu sunt UTF-8 valid, iar versiunea nativă îi scrie așa cum sunt. Portul scrie caracterul pe care îl numește referința. Lățimea textului este estimată pe octet, astfel că și lățimea etichetei poate diferi. Etichetele HTML nu sunt afectate: expat le decodează referințele în UTF-8 valid.

**Dovadă.**
Pagina de comparare [`1367`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(randare alăturată + înregistrare de dovezi).

---

### A6. Depășirea pânzei `unsigned int` pe intrare degenerată {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Afectate:** niciunul. sfdp `2556` (o aranjare NaN) este egal cu cel nativ din [#208](https://github.com/knowvah/dot-engine/issues/208); vedeți [A6b](#a6b-degenerate-nan-layout). `1314`
— o intrare derivată dintr-un fuzzer (`fontsize="991836031967s8"`) a cărei dimensiune absurdă
a fontului umflă desenul la ~2.75e11 pt — este **conformă** la graphviz 16.1, iar
acceptarea ei este retrasă: portarea îngustează acum dimensiunea paginii așa cum o face
conversia nativă `ROUND` (`47f3165d`) și construiește decuparea paginii în
ordinea din `setup_page` (`da6c4a53`). Paragrafele despre mecanism de mai jos
descriu diferența inițială.

**Ce se întâmplă.** C stochează `job->width` / `job->height` ca **`unsigned int`**
(`gvcjob.h:327-328`). `ROUND(...)` aplicat dimensiunii uriașe în puncte (`emit.c:1249-1250`)
depășește 32 de biți și se înfășoară modulo 2³², iar backend-ul SVG o emite printr-un `%d`
**cu semn** (`gvrender_core_svg.c:258-259`) — astfel C tipărește
`height="-425618343"`. Portarea păstrează valoarea consecventă matematic (neînfășurată).
Orice altă valoare — `cx/cy/rx/ry` ale elipsei nodului, `translate` rădăcină,
poligonul, `font-size` al textului — este identică octet cu octet; diferă doar
width/height ale elementului `<svg>` de nivel superior.

**De ce nu o urmărim.** Replicarea depășirii de întregi pe 32 de biți din C nu este un comportament
de aranjare care merită portat, iar intrarea este degenerată. Reluați dacă upstream
remediază depășirea (de ex. lărgește câmpul sau limitează dimensiunea).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Aranjare degenerată NaN (`sfdp`, `repulsiveforce` patologic) — ÎNCHISĂ {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Stare (2026-11-30): închisă.** `2556` este egal cu cel nativ în `plain`,
`plain-ext`, `dot`, `xdot`, `svg` și `json` din
[#208](https://github.com/knowvah/dot-engine/issues/208), iar acceptarea lui este
retrasă. Secțiunea este păstrată ca documentație istorică.

**Clasa.** `repulsiveforce=100` (⇒ forța de respingere folosește `pow(dist, 101)`)
duce solverul spring-electrical la **NaN în ambele motoare**. Oracolul nativ
însuși emite toate pozițiile nodurilor și ale muchiilor ca `nan` și o casetă de
încadrare degenerată. Diferea doar felul în care fiecare parte scria acea
aranjare.

**Mecanism.** Această secțiune spunea înainte că C rotunjește `NaN` la `int`. Era
greșit. `compute_bb` își începe caseta la `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) și o extinde cu `fmin` /
`fmax` (`expandbp` și `expandbbf`, `lib/common/geomprocs.h:45-66`), care
returnează celălalt operand când unul este NaN. Nicio casetă de nod și niciun
punct de spline nu intră în casetă, deci aceasta își păstrează valorile de
început, iar translația cu colțul din stânga jos dă
`bb="0,0,-4.295e+09,-4.295e+09"`. Portarea pornea de la ±Infinity, extindea caseta
cu `Math.min` / `Math.max` (care returnează NaN) și revenea la o casetă nulă.

**Închisă ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Cele două
copii ale `compute_bb` din portare folosesc valorile de început din C și `fmin` /
`fmax`, și compară pentru etichete așa cum o face `addLabelBB`
(`src/common/compute-bb.ts`); `plain` tipărește `nan`, `inf` și `-0` așa cum o face
`%.5g` din C (`lib/common/output.c:71`). Operațiile de desenare ale muchiilor, pe
care această secțiune le enumera de asemenea, nu mai diferiseră când a început
#208: `xdot` diferea doar în `bb` și în poligonul de fundal. Aceeași modificare dă
aranjarea NaN a nativului pentru neato `mode=sgd` când cele două noduri ale unui
termen coincid (`lib/neatogen/sgd.c:223-225` nu are test pentru zero; portarea
omitea înainte termenul).
O diferență la o astfel de aranjare rămâne deschisă și nu este acceptată: când
fiecare punct al unei muchii cu etichetă este NaN, nativul se oprește prin abort în
`polylineMidpoint` (`lib/common/splines.c:1224`), iar portarea returnează ieșire
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Remedieri ale portării care au făcut acest caz accesibil (nu eludate — defecte reale).** Înainte de
acestea, portarea nici măcar nu putea ajunge în starea degenerată: (1) `armPow`
(`src/common/arm-pow.ts`) arunca excepție la orice argument din afara căii rapide; acum portează
întreaga ramură de cazuri speciale din `pow.c` ARM, astfel că `pow(NaN, y) = NaN`, ca în libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) intra într-o buclă infinită pe puncte de control NaN
deoarece testul său de convergență era negația naivă a lui `while (ABS > .5)` din C
(echivalentă pentru valori finite, nu pentru NaN); acum oglindește exact C și
se termină pe NaN. Ambele sunt fidele lui C și afectează doar intrările NaN.

---

### A7. Limita de rotunjire `round()` a peretelui casetei (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Afectate:** `graphs-honda-tokoro` și (adăugat 2026-07-28, nou în universul de
905 elemente) fratele său din `graphs/directed/`, `tree-graphs-directed-honda-tokoro`
(ambele structural-match, maxΔ ≈ 1 pt pe singura muchie `n012->n011`). Fratele
diferă doar prin atributele `samearrowhead`, care nu ating rutarea acestei perechi —
geometria sa `n012->n011` este identică octet cu octet cu id-ul acceptat pe
ambele părți, portare și oracol, deci mecanismul de mai jos se transferă ad litteram.

**Ce diferă.** Peretele casetei coridorului de cap din `maximal_bbox` ajunge la x intern
=90 în C față de x=89 în portare pentru portul `samehead` comun al celor două
paralele `n012->n011`. Construcția portului comun (`buildSharedPort`) și
gruparea paralelelor sunt ambele conforme octet cu octet cu C; diferența de 1 px este strict un
artefact de limită de rotunjire `round()` — ~1e-14 de zgomot în virgulă mobilă din amonte
împinge o valoare aflată exact pe o limită `.5` către întregul vecin.
Formula `maximal_bbox` a portării oglindește deja exact formula din C.

**De ce nu o urmărim.** `round()` este o primitivă prin care trece fiecare muchie rutată din
corpus; ajustarea comportamentului său la limită pentru a se potrivi cu acest caz este un
risc de regresie la nivelul întregului corpus pentru 1 px pe 2 muchii — aceeași constrângere de primitivă comună
ca la rotunjirea învelișului convex al punctelor de control menționată în
`bbox-class-control-hull-vs-curve`. Diagnostic complet:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. Rotunjirea `fp-contract`/FMA față de IEEE strict (`dot`) — ÎNCHISĂ {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Stare (2026-10-12): închisă.** Nicio id din corpus nu mai este acceptată în această
clasă; secțiunea este păstrată ca documentație istorică. Ambele instanțe
cunoscute sunt **`conformant`**: `2620` (2026-07-11) și `2646` (2026-10-12).

**Decis în fiecare loc (2026-12-13, #336).** Ieșirea compilatorului oracolului însuși
enumeră fiecare înmulțire-adunare pe care clang o contractă. Pentru fiecare dintre ele
într-o funcție C pe care portarea o are, un registru
(`plans/issue-336-fma-contraction/harness/ledger/`) arată ce face portarea: o fuzionează
prin `fma()` (`src/common/fma.ts`), o lasă simplă deoarece produsul este exact sau o
lasă nefuzionată acolo unde face astfel bucla vectorială principală a oracolului.
Apelurile `fmin`/`fmax` trec prin `src/common/libm-fminmax.ts`. `poly_init` era fuzionat
dinainte de #336. Ce urmează este istorie.

**Clasa.** clang arm64 compilează binarul oracol cu `-ffp-contract=on`,
fuzionând secvențe selectate de înmulțire-adunare în instrucțiuni FMA unice; portarea
rulează pe V8, care aplică rotunjirea IEEE-754 strictă. Pe intrări
identice bit cu bit, cele două diferă cu 1-2 ULP la oricare expresie pe care
compilatorul a ales s-o contracteze. Se cunoșteau două instanțe, în două locuri diferite, cu
două mecanisme de amplificare diferite:

- **2646** — ULP-ul apărea în rezolvarea cubică `points2coeff`/`solve3` din
  `Proutespline` și inversa direct numărul de rădăcini al potrivitorului de spline-uri.
- **2620** — ULP-ul apărea în bucla de extindere a vârfurilor poligonului din `poly_init`
  (dimensionarea nodurilor) și era amplificat în aval de trunchierea fidelă la întreg, la fiecare relaxare, din `ortho`
  până la o inversare a unei egalități de coridor de labirint cu cost egal.

**Închisă: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Trei tronsoane lungi de muchii smode (`edge2575`, `edge3905`,
`edge15467`) se termină pe un perete de barieră cu tangentă paralelă, astfel încât
cubica de intersecție din `splinefits` are o rădăcină aproape dublă. `points2coeff`
construiește acea cubică prin anulare catastrofală; oracolul fuzionează
`route.c:397-398` și `solvers.c:43`, deci portarea cu IEEE strict obținea un alt număr de
rădăcini în `solve3`, o intersecție falsă și o înjumătățire suplimentară a lui `a` (maxΔ
42.09). Concluzia anterioară că acest lucru era ireductibil („emulare FMA în software
în tot potrivitorul de spline-uri”, cu o remediere parțială infirmată) a fost
infirmată: locurile de contracție sunt finite și enumerabile. Portarea
oglindește acum fiecare contracție din `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3`
(`solvers.c:41, 43, 46`) și `solve2`-ul său inclus (80, 85), iar
`solve3`/`solve2`/`solve1` au fost portate din nou la forma din C. Toate cele 42.432 de apeluri capturate
`Proutespline` ale lui `2646` sunt identice bit cu bit cu oracolul (rândul din jurnal
„T7 land”). Diagnoza inițială (încă valabilă pentru mecanism):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Afectate (istoric):** `2620` (a fost structural-match, maxΔ 585; 423 de diferențe
pe 24 de trasee de muchii + 22 de vârfuri de săgeată). **A colapsat la conformă pe 2026-07-11**:
portarea fidelă a revărsării bufferului de adiacență `sgraph` + a conținerii bidirecționale
`chancmpid` (vedeți `.agent-notes/ortho-maze-circo-rca.md`) a eliminat
divergența; intrarea de acceptare este retrasă, iar această secțiune este păstrată ca
documentație a clasei A8.

**Ce diferă.** Conducta `ortho` (`splines=ortho`) este conformă octet cu octet
cu C la intrări identice — dovedit prin injectarea intrării exacte a labirintului din C
(coordonate, `xsize`/`ysize`) în etapa ortho a portării: 378/378 segmente rutate
ies identice octet cu octet, deci nimic din `src/ortho` nu este vinovat.
Divergența reală este de 1-2 ULP în *intrarea* labirintului: `ysize` al nodului (și, prin
acumulare în interiorul rangului, `ND_coord.y`) calculat în bucla de extindere a vârfurilor poligonului
din `poly_init` al lui C (`shapes.c`), care sub
`-ffp-contract=on` fuzionează `R.x += sidelength*cosx` într-un FMA cu ~1
ULP mai mare decât aritmetica strict IEEE a portării (ambele părți implementează
expresia identică aritmetic). `2620` are 173 de noduri poligonale cu lățime
fracționară; toate arată C ≥ portare cu 1-2 ULP. Acel ULP este amplificat — nu
introdus — de relaxarea Dijkstra din `ortho`, care trunchiază fidel distanța
curentă la fiecare pas (`sgraph.c:165`, oglindită de portare ca
`Math.trunc`) peste ponderi derivate din extinderile brute ale celulelor
(`maze.c:257`). Geometria deplasată cu un ULP inversează o egalitate de coridor cu cost egal
pentru 4 muchii rutate (trasee + vârfurile lor de săgeată); diferențele rămase sunt
renumerotări ±1 de pistă, în cascadă după acele 4 inversări.

**De ce a fost acceptată atunci (arătat printr-un experiment controlat; istorie).** Un
harness C de sine stătător, variind doar `-ffp-contract`, a reprodus ambele părți pe
vârful divergent al hexagonului: `-ffp-contract=on` → `310.29250168188713`
(se potrivește cu oracolul), `-ffp-contract=off` → `310.29250168188707` (se potrivește cu
portarea), cu operația divergentă izolată la vârful `i=3`
(`R.x=-0.50000000000000011` fuzionat față de `-0.5` nefuzionat). Un al doilea
experiment de injectare a intrării (singura variabilă: valorile de intrare ortho) a confirmat
amplificatorul: alimentarea `orthoEdges` al portării cu `coord`/`xsize`/`ysize` exacte din C
reduce la 0 toate cele 4 divergențe de coridor — codul ortho
nu are defect, este doar sensibil (ca și rutarea cu cost de labirint din C) la o deplasare
de 1-2 ULP a intrării.
La vremea respectivă a fost acceptat ca artefact de compilare; acum portarea îl
fuzionează și pe acesta.
Diagnostic complet: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Excepție emulată (neacceptată): `triang.c:ccw`.** Un loc de contracție
ESTE reprodus bit cu bit în loc să fie acceptat: `ccw` din pathplan
compilează în `fnmul`+`fmadd` (primul produs exact − al doilea rotunjit), astfel că un
punct de interogare egal bit cu bit cu un capăt de segment testează ISCW/ISCCW în loc de
ISON. `shortest.c:pointintri` respinge apoi capetele aflate în vârfurile poligonului
(„destination point not in any triangle”), iar `makeMultiSpline` revine
la rutarea simplă pentru fiecare ciclu de lungime 2 coalescent — un comportament mare, discret,
la nivelul întregului corpus, pe care portarea trebuie să-l potrivească. Spre deosebire de locurile
`solve3`/`poly_init` de mai sus (adânc în arbori de expresii compilați, remediere infirmată), `ccw` este
o singură funcție compilată de sine stătătoare, cu semantică curată, deci
`src/pathplan/triang.ts` o emulează: cale rapidă în dublă precizie simplă cu o
margine de eroare conservatoare acolo unde semnele simplu și fuzionat coincid demonstrabil, și
o cale exactă cu produs Dekker + BigInt diadic pentru cazurile apropiate de zero.

---

### A9. Trigonometrie libm cu 1-ULP → inversarea egalității cocirculare CDT (multispline `circo`/`twopi`) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Clasă.** `Math.sin`/`Math.cos` din V8 nu sunt identice bit cu bit cu `sin`/`cos`
din libm Apple (dovedit: dezacord de 1 ULP la `2π·4.5/8`, unul dintre cele opt
unghiuri de colț ale obstacolului-elipsă). Rotunjirea trigonometrică din V8 depinde și de CPU și de versiunea Node: la acel unghi, Node 22–26 pe arm64 returnează valoarea cu 1 ULP greșită, în timp ce Node 26 pe x64 și Node 20 pe arm64 returnează valoarea rotunjită corect. Parcurgerile și RCA-urile din acest registru au rulat alături de oracol, pe gazda lui macOS arm64. Colțurile octogonului circumscris din `makeObstacle`
moștenesc acel ULP, astfel că de coordonatele de intrare ale rutatorului cu triunghiuri diferă de
cele ale oracolului cu ≤6e-14. Aranjările simetrice (noduri de aceeași dimensiune pe un rang/inel) fac
patrulaterele rutatorului **exact cocirculare** în aritmetica reală, deci predicatul exact de
incircle se află pe muchie de cuțit: ULP-ul de intrare îi inversează semnul,
diagonala Delaunay constrânsă se inversează, iar poligonul de coridor care eșuează la
`Pshortestpath` în oracol („destination point not in any triangle” →
revenire la spline simplu) reușește în portare (sau invers). Spline-urile rezultate
diferă cu ~0.2–0.5pt. Frate al lui **A3**/**A8** (acum închise): o constrângere ireductibilă de
portabilitate în virgulă mobilă, aflată sub semantica sursei C — potrivirea
ar cere reproducerea în JS a rotunjirii exacte `sin`/`cos` din libm Apple.

**Re-baselining la 16.1.** Geometria coridorului multispline nu avea contracția FMA a lui clang
(radicandul colțului elipsei, `mkCtrlPts`, `DIST` = sqrt(fmadd), produsul scalar din
`line_intersect`); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) a oglindit-o. `241_0` din twopi și neato — pe care această clasă
le atribuise egalității cocirculare de mai jos — au devenit **conforme**
(acceptări retrase), iar sfdp `42` s-a dovedit că nu are nicio egalitate (este derivă
A1, vedeți [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). `241_0` din fdp
a devenit **conform** mai târziu, după o a doua remediere de partea portării în triangulare
(ordinea vârfurilor fețelor după o interschimbare de muchie; vedeți paragraful despre fdp de mai jos). `241_0` din circo a devenit **conform** cu `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: pe arm64, `Math.sin(9π/8)` din V8 este la 1 ULP de valoarea libm rotunjită
corect, ceea ce muta un colț al fiecărui obstacol eliptic și inversa coridorul (acceptare
retrasă). Portarea citește acum toate cele nouă valori de colț dintr-un tabel din libm-ul gazdei, astfel că rezultatul nu mai depinde de `Math.sin` al mediului de execuție. `241_0` din sfdp a fost rediagnosticat de aceeași sarcină și acum este A1
(vedeți paragraful despre sfdp de mai jos).

**Afectate:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
câte 1–2 diferențe de poziție a etichetelor de muchie — ULP-ul libm de 1 apare în
trigonometria vârfurilor unitare din `poly_init` (`hypot`/`atan2`/`sin`), aduce înălțimea
calculată a unui nod cu un ULP dincolo de limitarea la dimensiunea minimă pe care oracolul
o atinge exact, și se propagă prin `floor()` în încărcarea R-tree pentru xlabel într-o
singură inversare de candidat de etichetă. O remediere cu hypot corect rotunjit a fost încercată și
INFIRMATĂ: a remediat `2343`, dar a regresat `2168_3`, a cărui dimensionare de octogon
trece prin același apel în care valoarea oracolului NU este cea corect
rotunjită — nicio politică deterministă de hypot nu se potrivește cu oracolul pe ambele).
`2168_1` stătea inițial în această clasă, dar a devenit
conformă odată ce portarea a emulat `ccw`-ul cu fp-contract al oracolului
(pathplan `triang.ts`): eșecul său de coridor este guvernat de respingerea cu FMA a capetelor-vârf în
`pointintri`, pe care portarea o reproduce acum
bit cu bit, deci egalitatea de ULP a diagonalei CDT nu mai apare acolo.

**De ce este acceptată (ireductibilitate dovedită printr-un experiment controlat).**
CDT-ul însuși este exonerat: `mkSurface` al portării este o portare fidelă a inserției incrementale din GTS
0.7.6 (`cdt.c`: împărțire 1→3 + `swap_if_in_circle` recursiv, muchiile de constrângere
pre-create și nepermutabile, impunerea constrângerilor prin
`remove_intersected_*` + `triangulate_polygon`), iar
un harness C de sine stătător care leagă **biblioteca GTS reală** și primește intrările
exacte bit cu bit ale rutatorului din portare reproduce triangularea portării față cu față
(2168_1: 22/22; 241_0: 185/185). Evaluarea în numere raționale exacte a determinantului
incircle pe cele două seturi de intrare confirmă inversarea semnului (+1 cu intrările
portării, −1 cu cele ale oracolului). Variabila reziduală — diferența de 1 ULP la
trigonometrie — a fost izolată prin compararea directă a tiparelor de biți `Math.sin`/`sin`.

**Acceptarea pe flux de motor (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> **Fluxurile xdot de motor** twopi/circo
(`parity-twopi.json` / `parity-circo.json`, oracol nativ `dot -K <engine>
-Txdot`, `test/corpus/engine-walk.ts`, comparație semantică a operațiilor de desenare la
±0.01 — vedeți `test/golden/compare-xdot.ts`) scot la iveală același mecanism,
independent de sondajul SVG al motorului dot citat mai sus: twopi `2239` (1
diferență de operație de desenare — inversarea poziției textului etichetei `_ldraw_` a muchiei, același
ULP de trigonometrie a vârfurilor unitare din `poly_init` propagat prin lanțul R-tree xlabel cu `floor()`;
`2343`, `share-b29` și `windows-b29`, acceptate inițial
sub această intrare, au fost *remediate* pe 2026-07-11 prin contracția fmadd fidelă din
`polylineMidpoint` — vedeți paragraful familiei b29 de mai jos) și circo `241_0` (41
de diferențe de operații de desenare, Δ≈0.2pt pe bezier-ul rutat al muchiei `1->2` — aceeași
inversare de coridor prin diagonala CDT; jurnalul de decizii, intrarea din 2026-07-10 „CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed”; **retras 2026-10-23** — conform de când portarea ia `cos`/`sin` din libm-ul gazdei
pentru octogonul obstacolului, vedeți re-baselining-ul la 16.1 de mai sus). Acceptate la nivelul fluxului de motor prin
`test/corpus/accepted-divergences-engines.json`, îmbinat în
`PARITY-twopi.md`/`PARITY-circo.md` de `parity-report.ts` — aceeași îmbinare pe care
o execută `accepted.ts` pentru `PARITY-dot.md` al fluxului dot.

**circo `2475_2` și `2095_1` — egalitate hypot cocirculară la closestNode
(corectat).** Într-o componentă de 28 de noduri a acestui graf de 10762 de
noduri, `getRotation` din circo (`circpos.c:73-92`) alege nodul blocului cel mai
apropiat de originea aranjării prin `hypot`, pentru a decide rotația
sub-blocului. Două noduri cocirculare sunt practic echidistante; `Math.hypot`
din V8, corect rotunjit, și `hypot` din libm Apple rotunjesc acea distanță la 2
ULP unul de celălalt, ceea ce inversează `<` strict, selectează alt nod și
rotește/reflectă sub-blocul cu ~20° (18 noduri se mută, maxim 296.7pt; celelalte
10744 de noduri sunt identice bit cu bit, la fel ca arborele de blocuri, ordinea
cercului și fiecare `centerAngle`). `2095_1` lovea aceeași egalitate (2197
diferențe de operații de desenare, trei rotații rigide de blocuri). Ambele au
fost acceptate până la 2026-10-16, când căutarea nodului cel mai apropiat a
trecut la modelul exact la nivel de bit al `hypot` de la Apple din port
(`src/common/libm-hypot.ts`); acum ambele sunt conforme. Reproducere de sine
stătătoare: `.agent-notes/circo-2475-590-repro.dot`; analiza completă a cauzei
rădăcină: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP la coordonata radială amplificat de R-tree-ul xlabel.**
(Istoric de la graphviz 16.1.2: `2470` a ieșit din fiecare parcurgere de motor odată cu
[omiterea randării](#render-skip-16-1-2), iar intrările sale din registre au fost retrase.
`twopi` nativ îl randează în continuare.)
2470 este un graf cu 140 de muchii ale cărui etichete de muchie HTML `<table>` se grupează
pe ancore radiale aproape coincidente. În familia neato, etichetele de muchie sunt plasate
ca etichete externe de plasatorul xlabel lacom (`label/xlabels.c`), care
alege colțul candidat cu cea mai mică suprapunere printr-un R-tree ordonat Hilbert.
Spline-urile și coordonatele nodurilor portării se potrivesc cu oracolul la precizia de emitere
(zero diferențe de spline/nod/bbox chiar și la 1e-7), dar `ND_coord.y` radial al unui nod
diferă cu ~2 ULP (`sin`/`cos` din libm Apple față de `Math` din V8) — mult
sub pragul de conformitate, dar se așază pe limita `floor(pos.y − sz.y/2)`
exact la 0 în `objplpmks`, inversând dreptunghiul R-tree al acelui obiect cu
o unitate. Schimbarea ordinii Hilbert/grupării arborelui face ca `RTreeSearch` să elagheze
o altă ramură, astfel că ~140 de etichete se așază fiecare pe colțul candidat vecin
(fiecare diferență fiind un pas fix (+lățime, −înălțime de linie)). Plasatorul, ordinea
obiectelor, rotunjirea dreptunghiurilor, `CombineRect` (care oglindește fidel particularitatea
min-min din C) și cheia Hilbert int32 au fost verificate fiecare ca fidele; divergența
este ULP-ul trigonometriei radiale din amonte, ireductibil din același motiv
ca twopi `1855`. Acceptat 2026-07-11; analiza completă a cauzei rădăcină:
`.agent-notes/twopi-2470-rca.md` (care documentează și faptul că „trecerea”
id-ului de dimineață a fost un artefact al unui binar de oracol învechit, nu o regresie
a portării).

**osage `1855` — împrăștiere fp-contract la vârfurile obstacolelor.** Distinct de intrarea twopi
`1855` cu oglindire radială de mai sus: sub osage centrele nodurilor sunt exacte bit cu bit față de
oracol, iar cele 110 diferențe de operații de desenare sunt trei muchii rutate în jurul obstacolelor
plasate pe partea în oglindă a unui rând de noduri (X exact bit cu bit, Y în oglindă). Vârfurile
octogonului-obstacol din
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) diferă
de C cu 3–4 ULP deoarece `-ffp-contract=on` din clang fuzionează lanțurile `a·b±c`
din `ellipse_tangent_slope`/`line_intersection` în FMA-uri cu o singură rotunjire,
în timp ce V8 rotunjește fiecare operație: rotunjirea fuzionată din C prăbușește o coloană de culoar
cu valori x ale colțurilor într-un singur dublu identic bit cu bit (exact coliniar),
iar cea a portării o împarte în două valori la 1 ULP distanță. Aceasta inversează testul de tangență
de vizibilitate `clear()` — culoarul nu mai este blocat — adăugând ~20
de muchii de vizibilitate, iar Dijkstra rezolvă egalitatea de homotopie sus/jos spre
partea în oglindă. Experiment controlat: injectarea coordonatelor exacte ale obstacolelor din C în
portarea altfel neatinsă dă **zero** muchii divergente, exonerând complet lanțul
aranjării legale, al vizibilității, al Dijkstra și al spline-urilor; injectarea doar a `cos`/`sin` libm din C nu are niciun efect. Acceptat
2026-07-11; analiza completă a cauzei rădăcină: `.agent-notes/osage-spline-family-rca.md`.

**Familia b29 (twopi, remediată).** Cele patru variante b29 împărțeau o singură muchie
de cuțit: eticheta de muchie `EqmtTyp` (`Node14732->Node14731`) se afla pe o egalitate
exactă la selecția laturii în placeLabels, al cărei rezultat depindea de deriva de 1 ULP
a aranjării twopi în obiectele din jur. Cu contracția fmadd fidelă din
`polylineMidpoint` (remedierea familiei states, 2026-07-11), ancora etichetei portării a
devenit identică bit cu bit cu cea a oracolului, dar egalitatea se rezolva totuși invers
pe două dintre cele patru variante (`graphs-b29`, `linux.i386-b29`), în timp ce
celelalte două (`share-b29`, `windows-b29`) erau conforme — iar diferența de etichetă A9
acceptată pentru `2343` a dispărut complet. Limită: 1 operație de desenare, Δ12pt la
y-ul etichetei. La 2026-10-20, fiecare evaluare Bézier din portare a început să treacă
printr-un singur `bezier()` fuzionat, așa cum clang contractă `Bezier` din graphviz
(`e37e72f0`). Aceasta a eliminat deriva din amonte: `graphs-b29` și `linux.i386-b29`
sunt acum conforme și ele, iar acceptările lor sunt retrase. Analiza completă a cauzei
rădăcină: `.agent-notes/twopi-states-rca.md`.

Aceeași muchie de cuțit din placeLabels apărea pe fluxul **osage** (acceptat 2026-07-11,
analiza completă a cauzei rădăcină: `.agent-notes/osage-small-tail-rca.md`):
`linux.i386-b29` și `share-b29` (câte 2 diferențe de operații de desenare — ancora x a
unei etichete de muchie ajunge la 878.28 față de 841.06, plasată simetric față de
mijlocul spline-ului identic bit cu bit 859.67, adică ±jumătate din lățimea etichetei;
cele două variante se oglindesc una pe alta) și `1652` (2 diferențe de operații de
desenare — două muchii inversează fiecare câte o ancoră de etichetă în jurul unui mijloc
identic, una pe x și una pe y, cu spline-uri și vârfuri de săgeată identice bit cu bit;
oracolul randează complet, deci nu este instabilitatea cunoscută de timeout nativ). În
fiecare caz geometria muchiilor era exactă bit cu bit și doar egalitatea de selecție a
laturii etichetei se rezolva invers, pe un mediu derivat cu 1 ULP. `bezier()` fuzionat
din 2026-10-20 (`e37e72f0`) a eliminat și această derivă: toate trei sunt acum conforme,
la fel ca `2371` din osage, neacceptat, iar acceptările lor sunt retrase.

Fluxul osage poartă tripletul `polypoly` (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; acceptat 2026-07-11, analiza completă a cauzei rădăcină în
`.agent-notes/patchwork-tail-rca.md`): singura operație divergentă este
transcendenta simplă `cos(π+θ)` la un vârf cu orientare 180 al unui patrulater distorsionat —
`Math.cos` din V8 este corect rotunjit, în timp ce `cos` din libm Apple poartă o
eroare de ±1 ULP dependentă de argument (deci doar sub libm `|cos(π+θ)| ≠
|cos(θ)|`); diferența de 1 ULP la dimensiunea nodului alimentează `GRID`/`ceil` din pack, înclină o
egalitate de perimetru, iar qsort plasează două componente în celulele de împachetare una
alteia — o schimbare rigidă a unui nod întreg, fără eroare de formă sau de rutare. Nicio
rescriere deterministă nu poate reproduce o transcendentă libm care nu este corect
rotunjită, forma de manual a lui A9.

Același mecanism a fost confirmat pe 2026-07-28 pe fratele mai mare
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nou în
universul de 905 elemente; 112 diferențe de operații de desenare, doar osage). Operația divergentă
este același loc de 1 ULP al lui `cos(π+θ)` pentru nodul `9004` — valorile `bb.x` din C și din portare
se potrivesc octet cu octet cu analiza cauzei rădăcină originală — dar pe această intrare cu 76 de noduri
propagarea trece prin `arrayRects` din osage: `acmpf` sortează celulele de împachetare
după suma brută `width+height`, iar lățimea cu 1 ULP mai mare din libm face ca
`9004` să se sorteze strict înaintea fraților săi rotiți `9000/9002/9006`, în timp ce
valoarea corect rotunjită din V8 lasă o egalitate exactă în 4 pe care qsort-ul
instabil o ordonează diferit — celule diferite pe rânduri, o
schimbare `9002`/`9006` și o cascadă `fmax` pe lățimea coloanelor care deplasează 8 vecini pe x.
Alimentarea `arrayRects` al portării cu dimensiunile nodurilor din C față de cele din portare
reproduce cele 10 noduri mutate ale sondajului cu delte x care se potrivesc octet cu octet,
închizând lanțul cauzal.

Alte două instanțe pe fluxuri de motor au fost elucidate până la cauza rădăcină și acceptate pe 2026-07-11
(analiza completă a cauzei rădăcină: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 diferențe de operații de desenare,
atribuite atunci aceleiași egalități cocirculare incircle din CDT ca la intrarea
circo de mai sus; **retras la graphviz 16.1** — este conform de la
`f66ac638`, deci inversarea coridorului de 14 puncte față de 8 puncte era contracția FMA
neoglindită, nu o egalitate) și circo
`windows-tree` (10 diferențe de operații de desenare pe o muchie de evantai — trigonometria de plasare din circo
aduce `node2.y` cu un singur ULP deasupra lui `node8.y` în jurul valorii exact simetrice 18.0, iar selecția portului de cap dyna din `closestSide` inversează TOP/BOTTOM la
acea egalitate exactă; pozițiile și casetele nodurilor sunt în rest identice bit cu bit cu
oracolul; **retras la 2026-10-18** — este conform de când DIST2 din portare folosește forma fuzionată a lui clang, care decide această egalitate exactă ca C).

**Fluxul de motor sfdp — `241_0` (reclasificat A9 → A1, 2026-10-23).**
<a id="a9-sfdp-fp-ties"></a> Fluxul xdot de motor sfdp (`parity-sfdp.json`,
`dot -Ksfdp -Txdot` nativ, ±0.5) lista aici `241_0` ca egalitate cocirculară incircle din
CDT. `fix(T28)` l-a rediagnosticat cu un sfdp nativ instrumentat:

- `241_0` — 7 diferențe de operații de desenare pe muchia 1->2 (`ptCount 8 vs 20`).
  Aranjarea derivă de la primul termen de forță repulsivă, unde `pow(dist, 2)` din libm
  macOS returnează cu 1 ULP sub rotunjirea corectă (cel mai grosier nivel, iterația 22;
  vedeți intrarea despre `pow` din libm-ul gazdei la lacunele de fidelitate a aranjării), iar
  răcirea adaptivă o amplifică în poziții pe muchia de cuțit, în care muchia 1->2 este
  rutată diferit. Injectarea valorilor native `pow` face identice fiecare linie de urmă și
  xdot-ul final. Reziduul de rutare văzut cu pozițiile injectate a fost parțial un artefact
  al injecției și parțial `Math.sin(9π/8)` din V8 (cu 1 ULP greșit pe arm64) în octogonul obstacolului, pe care
  portarea îl ia acum din libm-ul gazdei (remedierea care a făcut conform și circo
  `241_0`). Ce rămâne este deriva A1.

> **sfdp `42` reclasificat A9 → derivă A1 (sincronizarea cu graphviz 16.1).** Era listat
> aici ca o egalitate incircle din CDT/libm. Misiunea a constatat altceva
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): fosta inversare de coridor
> era o portare greșită a FMA din partea portării, în geometria coridorului multispline,
> remediată de `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`); cu pozițiile native injectate, portarea reproduce acum
> xdot-ul nativ exact. Reziduul rămas (deplasări de noduri de 0.06-0.65 pt) este
> derivă iterativă, semănată de o singură nepotrivire de 1 ULP între `pow(dist, 2)` din libm Apple
> și `pow` ARM din portare la cel mai grosier nivel, amplificată
> de nivelurile mai fine — A1 (vedeți [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` reclasificat A9 → A1-drift (2026-07-22).** Anterior era listat
> aici ca „fratele hypot” (derivă sub 0.7pt pe muchiile unui nod cu nume gol
> `""->"4"`). Acel rezidu a fost un **artefact al instrumentului**: regex-ul `GVTS_POS` al
> injectorului de atribuire cerea ≥1 caracter de nume, deci nodul cu numele `""` nu a fost niciodată
> injectat și își trăgea după el cele două muchii incidente. Cu injectorul remediat pentru a potrivi
> nume goale (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), sfdp `2095`
> se injectează la **0 rezidu** — derivă pură de forțe, acoperită de clasa A1-drift
> calculată, nu o egalitate FP de rutare. Acceptarea sa pe id a fost eliminată din
> `accepted-divergences-engines.json`. (Aceeași constatare ca la fdp `2095` mai jos.)

**Experiment controlat nou (2026-07-21).** O sondă `hypot` nativ-față-de-V8
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): compilarea
`hypot` din C-ul sistemului și compararea cu `Math.hypot` din Node pe intrări reprezentative
de deviație a muchiilor plate arată un dezacord de 1 ULP la 2 din 6 (Δ 7.1e-15 și
5.7e-14) — muchia de cuțit a pragului de împărțire care inversează numărul de subdiviziuni.
Ireductibil: niciun hypot portabil nu reproduce libm Apple (precedentul `arm-pow.ts`
pentru aceeași limită). `sfdp.241_0`, acceptat cândva în această clasă,
este derivă A1 din T28 (vedeți mai sus).
`sfdp.42` **nu** face parte din această clasă: intrarea sa din registru este A1 (`comparisons/sfdp-42.md`), iar
sonda de mai sus nu a explicat-o.

Fluxul xdot de motor **fdp** (`parity-fdp.json`, `dot -Kfdp -Txdot` nativ,
±0.5) arăta același graf, `241_0`, ca fiind din această clasă: cu pozițiile
exacte dinaintea rutării ale oracolului injectate, rămâneau 11 diferențe numerice
`unfilled_bezier` pe o singură muchie (`0->1#0`, maxΔ 3.39pt), atribuite
egalității incircle cocirculare. Această atribuire a fost greșită. `fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) a găsit o portare
greșită de partea portării: `swap_if_in_circle` din GTS își construiește cele două fețe noi ca
`gts_face_new(en, e5, e2)` și `gts_face_new(en, e3, e4)` (`cdt.c:509-511`),
iar `gts_triangle_vertices` citește o față din ordinea muchiilor ei, deci nativul le listează
ca (v3, v4, v2) și (v4, v3, v1); portarea le stoca pe ambele rotite cu o poziție,
iar `triCenter` din routerul multispline aduna vârfurile în această ordine. Cu
ordinea corectată, fdp `241_0` se potrivește cu nativul pe fiecare flux (xdot trece, json
conform, plain și stderr egale), iar intrările sale din `accepted-divergences-engines.json`
și `accepted-divergences-json.json` sunt retrase. În schimb, `2095` din fdp este **A1-drift, nu A9**: injectarea
singurului nod cu nume gol (după ce injectorul de atribuire a fost remediat pentru a potrivi
nodurile cu numele `""`) reduce rezidul la zero — „coada A9” de dinainte era
nodul gol neinjectat care își trăgea după el muchiile incidente. Acceptarea sfdp `2095` a avut
același punct orb — o regenerare nouă a atribuirii sfdp (2026-07-22) cu injectorul remediat
a confirmat că și aceasta se injectează la 0, iar acceptarea ei a fost eliminată (vedeți nota
`2095 reclassified` de mai sus).

**sfdp `2168_3` — `sin` din libm Apple cu 1 ULP în `poly_init` (închis, ireductibil).** **Afectat:** sfdp `2168_3` (doar stderr: portul emite un avertisment `Pshortestpath` în plus; parcursul pistei xdot trece, deoarece ambele părți revin la linii drepte). **Ce diferă:** `shapes.c:2329` calculează `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); pentru gamma = 1.0092081171617377, libm din macOS returnează 0.8464104077694533, V8 valoarea rotunjită corect 0.8464104077694532 (1 ULP). Diferența ajunge în routerul multispline (`neatosplines.c:428,444` → `multispline.c:598`) ca punct 10/18 al routerului, y 28.391789367446776 față de …78; trapezul cocircular (punctele 9, 10, 15, 16) este apoi triangulat cu altă diagonală Delaunay, astfel încât poligonul coridorului muchiei 1 diferă, iar `Pshortestpath` eșuează pe poligonul portului. **De ce este acceptat:** un experiment controlat care injectează doar acea valoare `sin` face stderr, triunghiurile, poligoanele și xdot identice cu cele native (`atan2` singur nu); pozițiile sfdp sunt identice bit cu bit, iar predicatul incircle, pathplan, hypot din `makeObstacle` și ordinea aritmetică a inelului de contur au fost excluse. Potrivirea cere un model exact la nivel de bit al `sin` din Apple, al cărui cod sursă nu este public; niciun cod portabil nu îl poate reproduce (aceeași limită ca precedentul `arm-pow.ts`). **Dovadă:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), rândul 2026-10-20 T13.

---

### A10. Limita de dimensiune a `Map` din V8 la împachetarea poliominourilor (`2784`, cinci motoare bazate pe împachetare) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Stare la graphviz 16.1.3: nicio intrare activă.** Modificarea de paginare din 16.1.3
([#358](https://github.com/knowvah/dot-engine/issues/358), `lib/common/emit.c:init_job_pagination`) face din `2783` și
`2784` structural matches în sondajul `dot`, așa că au ieșit din mulțimea sa conformant
și din fiecare parcurgere, iar intrările lor din registre sunt retrase. Limita în sine
nu s-a schimbat și se aplică din nou dacă ele reintră în parcurgeri. Restul acestei secțiuni
descrie graphviz 16.1.2.

**Afectate:** `2784` și `2783` pe `circo`, `twopi`, `neato`, `fdp` și `sfdp`. Portarea aruncă o eroare
în parcurgerile xdot, `json` și imagemap ale tuturor celor cinci motoare. În parcurgerile
`plain`, oracolul nativ însuși nu se termină în bugetul de 300 s al parcurgerii, așa că
acele rânduri sunt erori de oracol (`2783` pe `sfdp` `plain-ext` este excepția: nativul
se termină, iar portarea aruncă o eroare). Nativul are nevoie de 180 până la 410 s pentru
aceste intrări, deci un rând `json` sau imagemap poate apărea și ca eroare de oracol când
mașina este încărcată. Pe `dot`, `osage` și `patchwork` trec ambele.

`2783` are aceeași formă ca `2784` și a intrat în parcurgeri la graphviz 16.1.2. Cele 15
rânduri ale sale cu eroare de portare nu au încă o intrare în registru, deci tablourile de bord le arată
ca erori de portare neacceptate; la fel și rândurile `json` ale lui `2784` pe `twopi`, `neato`,
`fdp` și `sfdp`.

**Ce se întâmplă.** `lib/pack/pack.c` înregistrează celulele ocupate de o componentă într-un
`PointSet`. Pentru `2784` (un singur nod înalt de 3e16 pt, `splines="ortho"`), aritmetica
întreagă fidelă pentru `step`/plasare are nevoie de 2.011.656.764 de celule; nativul
16.1.0 se termină în 482 s, folosind 67,3 GB rezidenți (vârf de 101 GB). `PointSet`-ul portării
este un `Map` JavaScript, pe care V8 îl limitează la 2^24 intrări, așa că aruncă
`Map maximum size exceeded`.

**De ce este acceptată.** O limită de runtime aflată sub cod, nu o lacună de logică; cauza este
aritmetica fidelă din `97fcccd8` (înainte de ea, portarea calcula o aranjare mică și
greșită și nu atingea niciodată limita). Rezultatul acceptat este o eroare aruncată,
nu un verdict `diverged`, așa că intrările din
`accepted-divergences-engines.json`, `accepted-divergences-json.json` și
`accepted-divergences-map.json` declară `verdict: "port-error"` cu
`errIncludes: "Map maximum size exceeded"`: ele acceptă o eroare de portare doar atunci când
aceasta poartă acest mesaj. Un alt eșec pe `2784` ar apărea ca o eroare neacceptată,
iar `registry-staleness.test.ts` ar semnala intrarea ca perimată. Dovezi:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

### A11. Ordinea fețelor Delaunay din GTS pe intrare degenerată — ireductibilă {#a11-gts-delaunay-face-order-on-degenerate-input}

**Afectate:** Aranjamente care triangulează prin GTS (`lib/neatogen/delaunay.c`; oracolul 16.1 leagă GTS 0.7.6) când intrarea este degenerată: puncte aflate pe muchii sau grile cociclice.

**Ce diferă.** Portul numerotează fețele Delaunay și ordonează vecinii fiecărei fețe (`neigh`) după ordinea creării. GTS nativ numerotează fețele în ordinea `GHashTable`: `closest_face` parcurge un tabel indexat după pointer, deci id-urile fețelor și ordinea vecinilor depind de adresele din heap și diferă de la o rulare la alta. Tot ce derivă din ordinea fețelor poate, așadar, diferi de o anumită rulare nativă.

**De ce este acceptată.** Nu există o țintă deterministă. 60 de rulări ale binarului nativ pe o singură intrare degenerată au dat 22 de ieșiri distincte, chiar cu ASLR dezactivat și `MallocNanoZone=0`; variația este o proprietate a oracolului aflată sub cod, nu un defect al portului. Comparați fețele după mulțimea de vârfuri, nu după id. Dovadă: notele GTS din partea 3 (`.agent-notes/post-16-1-followups-3.md`, „GTS face vertex order and nondeterminism”).

### A12. Fără prefixul `<stdin>: ` la erorile lexerului {#a12-no-stdin-prefix-on-lexer-errors}

**Afectate:** Erorile de sintaxă DOT raportate de lexer (`aagerror`) pe stderr.

**Ce diferă.** CLI-ul nativ `dot` care citește intrarea standard afișează `<stdin>: syntax error in line N …`; portul afișează același mesaj fără prefixul `<stdin>: `.

**De ce este acceptată.** `aagerror` (`lib/cgraph/scan.l:157`) adaugă `InputFile: ` doar când `InputFile` este setat. CLI-ul îl setează la `<stdin>` la citirea intrării standard; punctul de intrare de bibliotecă `agmemread`, pe care portul îl oglindește, îl lasă nesetat și nu afișează prefix. Portul nu are CLI, deci nu e nimic de raportat. Sonda stderr normalizează prefixul la comparare.

### A13. Culoare de umplere eliberată în redarea `_background` (svg) {#a13-freed-fill-in-the-background-replay}

**Afectate:** Ieșirea svg pentru o intrare cu un `_background` scris de mână (sau `_draw_` al grafului) a cărui primă operație umplută nu are culoare de umplere proprie, pe un graf cu `bgcolor` în gradient, precum `bgcolor="red:blue"`.

**Ce diferă.** Nativul afișează `fill=""` pe acea operație; portul afișează prima oprire a gradientului. xdot se rezolvă în RGBA și concordă cu portul, deci diferă doar svg.

**De ce este acceptată.** `emit_background` eliberează `clrs[0]` (`lib/common/emit.c:1518`) în timp ce starea de umplere a svg încă indică spre el (`gvrender_resolve_color` păstrează `color->u.string = name`, `lib/gvc/gvrender.c:193`), deci ieșirea nativă este memorie eliberată, nu o culoare; a fost `fill=""` în 8 din 8 rulări măsurate. Portul afișează culoarea pe care a vrut-o C. Nicio intrare din corpus nu ajunge aici; `src/gvc/emit-xdot.test.ts` o fixează.

### A14. O muchie auxiliară pentru fiecare pereche de clustere surori (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Afectate:** `2475_1` pe `dot`, un graf cu 5.711 de clustere surori. Cu heap-ul implicit al V8 (4.192 MB pe mașina de referință), randarea portării se încheie cu `JavaScript heap out of memory`, așa că sondajul dot îi dă acestui singur id un heap mai mare (`PORT_HEAP_MB` în `test/corpus/survey.ts`).

**Ce se întâmplă.** `separate_subclust` (`lib/dotgen/position.c:454`) adaugă în graful de constrângeri al coordonatei x câte o muchie auxiliară pentru fiecare pereche de clustere surori ale căror intervale de `rank` se suprapun, iar toate rămân alocate până la `remove_aux_edges`. În `2475_1` se suprapune fiecare pereche: 16.304.905 de muchii. Nativul 16.1.0 consumă aproximativ 423 B pentru fiecare și atinge un vârf de 8,41 GB rezidenți. Portarea construiește aceleași muchii în aceeași ordine (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**De ce este acceptată.** Creșterea aparține algoritmului C însuși, pătratică în numărul de clustere surori, iar vârful nativului singur este dublul heap-ului implicit al V8. Partea proprie a portării a dispărut: o muchie auxiliară costa 995 B, pentru că fiecare purta în plus două obiecte `Port` și un `Map` de atribute gol; acum costă 458 B. În tabel, `cN` reprezintă primele N clustere din `2475_1`, iar fiecare celulă dă vârful memoriei rezidente și timpul de execuție.

| Intrare | Perechi de clustere | Nativ 16.1.0 | Portarea înainte de corecție | Portarea |
|---|---:|---|---|---|
| c400 | 79.800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319.600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1.279.200 | 844 MB, 35 s | 2.424 MB, 131 s | 1.621 MB, 131 s |
| `2475_1` | 16.304.905 | 8,41 GB, 1.412 s | `JavaScript heap out of memory` | 10,15 GB, 4.197 s, `conformant` |

Dovezi: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Șiruri de culoare cu escape în `fill=` și `stroke=` din svg {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Afectate:** Ieșirea svg pentru o listă de culori al cărei prim element este un nume de culoare cunoscut și ale cărei elemente ulterioare conțin `"`, `&`, `<` sau `>`, pe umplerea unui nod punct sau pe umplerea unui vârf de săgeată, de exemplu `fillcolor="red:\" onclick=\"x"`.

**Ce diferă.** Pentru svg, un nume de culoare cunoscut păstrează întregul șir al listei, iar nativul îl scrie brut în atribut (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), astfel că `"` încheie atributul și `onclick="x"` devine un atribut de sine stătător: `<ellipse fill="red:" onclick="x" …>`. Portul aplică șirului escape XML: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Umplerea textului (`svg_textspan`) primește același escape. Un șir de culoare fără aceste patru caractere este scris octet cu octet așa cum îl scrie nativul.

**De ce este acceptată.** Aceasta este o remediere de securitate, făcută prin decizia mentenanței (#319, 2026-12-11) în locul regulii ADR-0003 potrivit căreia doar o remediere upstream preluată poate schimba comportamentul portului: ieșirea nativului lasă un DOT nesigur să adauge atribute, precum gestionari de evenimente, la SVG. Issue upstream: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` fixează ieșirea cu escape pentru sonda `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

---

## Portări în așteptare pentru 16.1.1 {#pending-16-1-1-ports}

Oracolul a trecut de la graphviz 16.1.0 la 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Fiecare modificare upstream de mai jos îndepărtează unele id-uri de portare, care acolo încă urmează 16.1.0, până când modificarea este portată. Numerele provin din clasificarea re-liniei de bază (`plans/graphviz-16-1-1-rebaseline/classification/`), care a urmărit până la o cauză fiecare schimbare de verdict dintre cele două oracole. Acestea nu sunt diferențe acceptate: fiecare este muncă deschisă în issue-ul ei.

| issue | modificare upstream | id-uri mutate la 16.1.1 | motoare |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` sare peste un rang ale cărui muchii plate de intrare sunt constrânse | 34 de id-uri din sondaj conformant → diverged (23) sau structural-match (11), printre ele `2368` și `2592`; `2854_1` și `2855` nu se mai blochează în nativ și sunt acum conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` și 10 `pt-issue-*` fixture-uri (`test/golden/known-failing.json`) | `dot`; cele 34 de id-uri ies și din fiecare parcurgere de motor, care ia id-urile conformant ale sondajului |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | permutarea segmentelor ortho din `rand()` al libc | 6: circo `1658` (acum o eroare a oracolului), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` scrie muchiile după nodurile unui corp, în ordinea creării | 2: `1514`, `1581` | `-Tdot`, `-Txdot` ieșire |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | face ca aranjarea să eșueze când o muchie auxiliară este prea lungă | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` numără muchiile `other` etichetate, neadiacente, pentru rangul abomination | 1: `2723` (nativul se prăbușea la 16.1.0; acum iese cu 1 și un SVG, pe care portarea nu îl produce încă) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | respinge o cale ale cărei casete sunt toate degenerate | 1: `2778` (același tipar ca `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | atributul nedocumentat `compact` este eliminat | niciun id din corpus; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | restul modificărilor de comportament din 16.1.1 | niciunul în corpus sau în goldens | — |

Intrările care ajung la fiecare modificare sunt urmărite în [#148](https://github.com/knowvah/dot-engine/issues/148).

**Stare la graphviz 16.1.2:** fiecare issue din acest tabel este închis, iar modificarea
sa este portată. Tabelul este păstrat ca istoric. Cele 34 de id-uri din #158, cele 4 din #160,
`2783` (#164) și 14 intrări pe care 16.1.1 le-a adăugat sunt din nou conformant pe `dot`
și au revenit în fiecare parcurgere.

## Portări în așteptare pentru 16.1.2 {#pending-16-1-2-ports}

Oracolul a trecut de la graphviz 16.1.1 la 16.1.2 ([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Clasificarea re-liniei de bază (`plans/graphviz-16-1-2-rebaseline/classification/`) a urmărit
până la o cauză fiecare rezultat care s-a schimbat. Doar două modificări upstream mută un
rezultat din corpus: omiterea randării, descrisă în secțiunea următoare, și modificarea `mapc`
de mai jos. Acestea nu sunt diferențe acceptate: fiecare este muncă deschisă în issue-ul ei.

| issue | modificare upstream | id-uri mutate la 16.1.2 | motoare |
|---|---|---|---|
| [#303](https://github.com/knowvah/dot-engine/issues/303) | `mapc` decide dacă un subgraf este cluster cu `is_a_cluster`, nu după prefixul de nume `cluster` | 1: `2717`. Nativul se bloca la 16.1.1 și randează la 16.1.2; portarea adaugă în continuare un nod `domestic_cats` și diverge în parcurgerile xdot, `json` și `plain` (imagemap este conformant) | `fdp` |
| [#299](https://github.com/knowvah/dot-engine/issues/299) | `dot` omite randarea când aranjarea raportează o eroare | 34 de id-uri din sondaj, 5 id-uri de motor și 3 goldens: vedeți [omiterea randării în 16.1.2](#render-skip-16-1-2) | toate |
| [#300](https://github.com/knowvah/dot-engine/issues/300) | `flat_edges` sare peste buclele proprii în scanarea `other` | niciunul în corpusul parcurs | `dot` |
| [#301](https://github.com/knowvah/dot-engine/issues/301) | `conc_slope` folosește o variantă de rezervă când un nod nu are muchii de intrare sau de ieșire | niciunul în corpusul parcurs | `dot` |
| [#302](https://github.com/knowvah/dot-engine/issues/302) | `reallyroutespline` eșuează când nu se găsește niciun punct de împărțire | niciunul în corpusul parcurs (intrarea în carantină `2746` nu mai blochează nativul; este acum o randare omisă) | toate |

Cele șapte intrări pe care 16.1.2 le adaugă (`2745`, `2760`, `2762`, `2762_1`, `2764`, `2764_1`,
`2870_3`) sunt în carantină ca `pending-input` și nu sunt parcurse până când
[#298](https://github.com/knowvah/dot-engine/issues/298) nu le admite.

**Stare la graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
și [#314](https://github.com/knowvah/dot-engine/issues/314) sunt închise și portate, iar [#299](https://github.com/knowvah/dot-engine/issues/299) este închis ca
neportat (omiterea randării, secțiunea următoare).

## Portări 16.1.3 {#pending-16-1-3-ports}

Oracolul a trecut de la graphviz 16.1.2 la 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Clasificarea re-liniei de bază
(`plans/graphviz-16-1-3-rebaseline/classification/`) a urmărit până la o cauză fiecare rezultat care
s-a schimbat: o modificare din 16.1.3, un commit de portare pe main, un registru perimat
sau variația nativului. Două modificări upstream mută un rezultat din corpus. Niciuna nu este o
diferență acceptată; fiecare este muncă deschisă în issue-ul ei, urmărită din
[#363](https://github.com/knowvah/dot-engine/issues/363).

| issue | modificare upstream | id-uri mutate la 16.1.3 | motoare |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` și `init_job_pagination` saturează (`f9c0849b3`, `9602a6669`) | 2: `2783` și `2784`, conformant → structural-match în sondajul `dot`. Ambele ies din fiecare parcurgere (56 de rânduri) | `dot`; fiecare parcurgere de motor le pierde |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` și `genPorts` din fdp ordonează nodurile după `ND_id` (`eb0eda57c`, upstream 2879) | 10 rânduri pe 7 id-uri, toate oracol-nedeterministe la 16.1.2 și deterministe acum. `1652`, `2108`, `2371` și `2475_2` trec; `2475_1` diverge prin deriva solverului; pe `json`, `share-b124` este conformant, iar `tree-doc-infosrc-plugins` acceptat. Portarea ordonează deja după creare, ca 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | saturarea ponderii în `basic_merge`; operațiile de text `_background`; `parseString` cu bară inversă escapată; `pack` citește `sortv` ca fără semn | niciunul în parcurgerile corpusului sau în goldens | `dot`; xdot; xdot; `pack` |

Graphviz 16.1.3 adaugă șapte intrări. Sunt în carantină ca `pending-input`
până când [#357](https://github.com/knowvah/dot-engine/issues/357) le admite.

## Omiterea randării în 16.1.2 (în așteptarea #299) {#render-skip-16-1-2}

Graphviz 16.1.3 păstrează omiterea.

Începând cu graphviz 16.1.2, comanda `dot` nu randează când aranjarea a raportat o
eroare (commit upstream `19b33b581`, `cmd/dot/dot.c:main`): se oprește cu codul 1 și nu scrie
nimic. Graphviz 16.1.1 se oprea tot cu 1, dar scria documentul aranjat pe jumătate. Portarea
randează în continuare aceste intrări, ca 16.1.1.
Dacă portarea urmează este [#299](https://github.com/knowvah/dot-engine/issues/299), care așteaptă o decizie a mentenanței; până atunci
nimic din bibliotecă nu se schimbă pentru asta.

Fără un document nativ nu există nimic de comparat, deci fiecare rând de mai jos este o
eroare de oracol, nu o divergență și nu o diferență acceptată.

**Sondajul `dot`, 34 de id-uri** (toate erau conformant la 16.1.1, cu excepția `2781` și
`2781_1`, care erau structural matches), după prima eroare raportată de aranjare:

| prima eroare | id-uri |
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
| `No or improper image file` | `2619_1`, `2619_2` și `1879`, `2619`, `2821_0`, `2821_1`, `2821_2` |

Ultimele cinci (`1879` până la `2821_2`) eșuează doar pentru că parcurgerile rulează nativul
din rădăcina depozitului, unde fișierele de imagine numite de etichetele lor nu sunt găsite
([#314](https://github.com/knowvah/dot-engine/issues/314)); rulate din propriul director, ambele versiuni de graphviz le randează.
Sondajul rulat din nou la 16.1.3 le-a găsit pe toate cinci conformant, iar ele au reintrat în fiecare parcurgere.

**Fiecare altă parcurgere.** Parcurgerile `-Tdot`, xdot, `json`, imagemap și `plain` și
toate cele șapte parcurgeri de motor își iau id-urile din mulțimea conformant a sondajului,
deci cele 18 dintre aceste id-uri care erau în acea mulțime nu mai sunt parcurse pe niciun
motor și în niciun format: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1879`,
`1939`, `2470`, `2471`, `2516`, `2619`, `2619_1`, `2619_2`, `2796`, `2825` și
`graphs-structs`. Intrările lor acceptate din registrele per motor au fost
retrase. Cele mai multe dintre ele se randează în continuare nativ pe celelalte motoare (89 din
cele 126 de perechi de id și motor), deci motoarele pierd acoperire pe care ar fi putut să o păstreze.

**Pe motorul însuși, 5 id-uri** (rânduri xdot, `json`, imagemap și `plain`, toate
trecute la 16.1.1):

| motor | id-uri | eroare |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (portarea nu o tipărește încă, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Registrele de erori de oracol etichetează aceste cinci `native-crash`, deoarece
clasificatorul nu are altă clasă pentru „fiecare încercare a eșuat”; nativul se oprește cu 1 fără
ieșire și nu se blochează.

**Goldens, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` și
`pt-issue-31-zuduxu` își păstrează referința graphviz 16.1.1, deoarece 16.1.2 și
16.1.3 nu scriu niciuna (`test/golden/inputs/PROVENANCE.md`).

## Coada lungă urmărită (atribute `dot` și cazuri-limită) {#tracked-long-tail-dot-attribute-edge-case}

La **valorile implicite**, motorul `dot` se potrivește cu binarul C în limita unei toleranțe
deterministe strânse pe corpusul golden (verdictul `conformant`; vedeți nota de la
început). Diferențele rămase sunt **coada lungă a atributelor și a
cazurilor-limită** — partea istoric dificilă a oricărei portări Graphviz. Spre deosebire de
diferențele acceptate de mai sus, acestea *vor* fi închise; sunt urmărite live, cu
numărători, în
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Categorie | Ce diferă |
|---|---|
| **path-structure** | Rutarea spline-urilor muchiilor în configurații specifice (de ex. unele cazuri cu muchii plate și coridoare dense). |
| **element-count** | O funcționalitate care emite mai multe/mai puține elemente SVG decât C în anumite grafuri. |
| **color-stroke** | Diferențe de emitere a contururilor/umpluturii pentru anumite atribute de stil. |
| **parser-gap** | Un număr mic de intrări DOT pe care parserul nu le acceptă încă pe deplin. |

Dacă graful dumneavoastră folosește doar atribute uzuale și motorul `dot`, sunteți aproape
sigur pe calea de potrivire cu toleranță deterministă. Dacă o aranjare pare greșită, consultați `PARITY-dot.md` pentru
acea clasă de intrări — este probabil un element urmărit, cu o misiune de remediere ancorată în oracol,
nu o necunoscută.

> **Notă despre cazurile dictate de etichete.** Clasa de măsurare a textului (A2) este închisă —
> niciun graf `dot` nu mai este acceptat sub ea. Un graf care se află astăzi la
> structural-match este o lacună urmărită, nu o diferență de metrică a fontului.

### Vârfurile de săgeată ale muchiilor opuse la `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Când `concentrate=true` îmbină o pereche antiparalelă (`A->B; B->A`) într-o singură
muchie supraviețuitoare, acea muchie trebuie să deseneze un vârf de săgeată la **ambele** capete. Aceasta este acum
portată (ramura `conc_opp_flag` din `arrow_flags`; vedeți
`src/common/splines-clip.ts:arrowFlags`), astfel că `graphs-b135`, `167` și `2087`
se potrivesc (divergența `element-count` cu vârf de săgeată lipsă și efectul său secundar asupra
`@d` al spline-ului netăiat au dispărut ambele).

Unele grafuri concentrate **păstrează un reziduu separat, preexistent**, pe care remedierea
vârfului de săgeată **nu** îl abordează — este o diferență de poziție pe **coordonata x** a nodurilor
(x-network-simplex / port de busolă), nu un defect de vârf de săgeată:

- **`graphs-b15`, `graphs-b69`** — grafurile mari de tip „lift” cu înregistrări/clustere.
  Concentrate se activează și îmbină corect; reziduul este o diferență de ~1pt pe x a nodurilor
  care se amplifică într-o diferență `element-count`/`@d` de spline. Emiterea vârfului de săgeată
  în sine este acum corectă (b69 primește poligoanele de vârf de săgeată lipsă). Vedeți
  nota de agent `b69-concentrate-undermerge` pentru cauza rădăcină pe coordonata x.
- **`1453`** — încă diverge pe o cauză `element-count` la nivel superior, fără legătură
  cu vârful de săgeată `conc_opp_flag`.
- **`2825`** — la momentul acestei remedieri a vârfului de săgeată, diverga pe o cauză
  `element-count` la nivel superior, fără legătură cu conc_opp_flag (acolo nu se declanșează
  nicio îmbinare de pereche opusă); între timp închisă de misiunea fix-2825-rebuild-vlists,
  vedeți A4 mai sus.

Acestea sunt elemente urmărite de coordonată x / structurale, **nu** defecte de vârf de săgeată.

### Lacune de fidelitate a aranjării din misiunea de fidelitate 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

Misiunea de fidelitate 2.0 a făcut ca valorile de atribute neportate să eșueze zgomotos (vedeți tabelul
`UNSUPPORTED_FEATURE` din
[Erori și excepții](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Ea a lăsat următoarele, consemnate în `plans/v2-fidelity/decision-journal.md`.

**Zgomotos, neportat.** `overlap=voronoi` cu noduri suprapuse încă aruncă
`UNSUPPORTED_FEATURE` în neato, twopi, circo și sfdp: ajustorul Voronoi
însuși (algoritmul `vAdjust`) nu este portat. Testul de suprapunere care decide
dacă se aruncă excepția este cel propriu lui C (`countOverlap` peste poligoanele de noduri din `poly.c`).

**Lacune cunoscute, încă tăcute.** Portarea le randează fără eroare și
diferă de Graphviz nativ. Găsite de misiunea `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); nu sunt diferențe acceptate.

- **Avertismentul „Unrecognized overlap value” din `getAdjustMode` nu este emis.**
- **Vârfurile poligoanelor rotite pot diferi de nativ la ultimii biți
  (ireductibil: biblioteca matematică a gazdei).** `poly_init` orientează fiecare vârf cu
  `atan2`, `hypot`, `sin` și `cos`. La intrări identice bit cu bit, libm din macOS și
  V8 returnează ultimi biți diferiți (de ex. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` la vârful următor:
  libm `…fffd`, V8 `…fffe`), astfel că o casetă cu `orientation=20` primește y-ul vârfului
  `-18` în portare și `-17.999999999999996` nativ. Graphviz nativ însuși
  variază cu libm-ul platformei, iar un browser nu îl poate apela. Aritmetica proprie a portării
  se potrivește cu C (ordinea `RADIANS` fixată; 776 din 1664 de coordonate de vârfuri eșantionate
  sunt identice bit cu bit, restul diferă doar prin libm). Efect:
  verdictele `polyOverlap` la atingere exactă pot fi inversate; cu vârfurile native, fiecare
  verdict se potrivește.
- **sfdp poate diferi de nativ pe macOS (ireductibil: `pow` din libm-ul gazdei).**
  Diagnosticat cu un sfdp nativ instrumentat: pozițiile rămân identice bit cu bit
  până când un termen al forței de respingere, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, deci `pow(x, 2)`), returnează cu 1 ulp mai puțin decât `x*x` din libm macOS
  (`pow(1.4116727416983157, 2)`: libm `1.9928198986540394`, corect rotunjit
  `…396`; în macOS `pow(v, 2) != v*v` pentru 20 din 16201 de `v` eșantionate). Aceasta schimbă
  `Fnorm` al iterației la ultimul bit; răcirea adaptivă a sfdp o amplifică
  într-o aranjare diferită (adesea în oglindă). `armPow` al portării este `pow`-ul
  optimized-routines al ARM (glibc ≥ 2.28), adică ceea ce calculează Graphviz pe Linux;
  oracolul macOS este excepția. Excluse: însămânțarea (valorile explicite `start=`
  se potrivesc), `pcp_rotate` (aceeași intrare dă aceeași ieșire), pozițiile și
  termenul atractiv (identice bit cu bit). Exemplu: un triunghi singur `a--b; a--c; b--c`
  cu seed-ul implicit.
- **fdp poate diferi de nativ prin `cos`/`sin` din libm-ul gazdei.** fdp urmează
  Graphviz de după 15.0.0 (respingere după distanța hypot, `Mlimit`), cu `hypot`
  din libm-ul gazdă reprodus bit cu bit (`src/common/libm-hypot.ts`, 0
  nepotriviri pe 400k eșantioane). `atan2` în punctele de port ale clusterelor
  (`layout.c:getEdgeList`, `tlayout.c:initPositions`) se calculează rotunjit
  corect (`src/common/libm-atan2.ts`, 0 rateuri pe 100k eșantioane), ceea ce
  coincide cu libm-ul macOS, cu excepția intrărilor rare pe care macOS nu le
  rotunjește corect (circa 0,4% din intrările aleatoare; `windows-KW91` și
  `share-b106` întâlnesc una). `conc_slope` din dot (`splines.c`, cu
  `concentrate=true`; în port `concSlope`) apelează același model pentru cele
  patru apeluri `atan2` ale sale de la
  [#370](https://github.com/knowvah/dot-engine/issues/370); toate celelalte
  apeluri `atan2` folosesc `Math.atan2`. `cos`/`sin` la plasarea porturilor
  (`T_Wd * cos(alpha)`) nu sunt modelate (decizia din #209), iar o diferență de
  1 ulp acolo între libm-ul macOS și `Math.cos`/`Math.sin` din V8 încă mută
  aranjarea: pe macOS, `cos(-2.3840764867756761)` este la 1 ulp de valoarea din
  V8, iar bucla de forțe a fdp o amplifică la circa 3 inci. Intrarea golden
  `parallel-cluster-ldbxtried` și rândurile din corpus `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` și
  `tree-doc-dotguide-compound` (un `bb` de cluster deplasat cu 1.6e-14) diferă
  doar din acest motiv: cu valorile macOS injectate sunt egale cu nativul
  (graphviz 16.1.3).
- **Prăbușiri native pe care portarea le definește.** Graphviz nativ se încheie cu 139 la neato `mode=KK` cu `model=mds` și o muchie cu `len` în aproape fiecare rulare (1 supraviețuitor din aproximativ 1500; `mds_model` indexează `GD_dist` cu un număr de secvență în bază 1: depășire de heap). Portul elimină celulele din afara intervalului, iar rezultatul său coincide cu acel supraviețuitor la 0,01. `circuit_model` indexează cu `AGSEQ` în bază 1 (`circuit.c:46`), deci rândul 0 al matricei sale nu este scris niciodată, iar matricea este singulară pe orice graf, conex sau nu: `mode=KK` nativ cu `model=circuit` nu produce niciodată un aranjament circuit. Când procesul supraviețuiește, afișează `Warning: graph <name> is disconnected. Hence, the circuit model` și revine la drumurile cele mai scurte; aceeași eroare citește dincolo de tabloul de pointeri de rând când ultimul nod creat are o muchie, deci nativul se încheie de obicei cu 139 (aproximativ 3 rulări din 4 pe graful de probă). Portul alege întotdeauna calea supraviețuitoare: avertismentul, apoi drumurile cele mai scurte, graf conex sau nu. Cu `pack=true`, nativul s-a prăbușit la fiecare rulare (0 supraviețuitori din peste 3000 pe fiecare din două grafuri); prin decizie, portul avertizează pe componentă sub un nume propriu (`_neato_cc0`, `_neato_cc1`, ...), folosește drumurile cele mai scurte și împachetează. Nu există ieșire nativă pentru această combinație; aranjamentul este egal cu `model=shortpath` nativ pentru același graf.
- **Ordinea egalităților din VPSC urmează ordinea creării, nu adresa de heap.** `IncVPSC::splitBlocks` nativ parcurge un `std::set<Block*>` ordonat după adresa de heap în timp ce inserează în el, iar `CmpNodePos` departajează egalitățile de poziție după adresă, deci ieșirea nativă pentru `overlap=vpsc|ipsep` și `mode=ipsep` constrâns variază de la o rulare la alta când pozițiile sunt egale (un caz a dat 21 de rezultate distincte în 300 de rulări). Portul ordonează egalitățile după ordinea creării și vizitează mereu blocurile noi, deci ieșirea sa este deterministă. Egalitățile evenimentelor de baleiaj urmează libc++: portul conține un port al `std::sort`-ului său, deci ordinea egalităților coincide cu cea nativă. Este egală cu o rulare nativă eșantionată în cazurile de egalitate verificate. Cazul cu 40 de noduri (`dir1 n40`), care înainte nu coincidea cu niciunul din 29 de rezultate native eșantionate, este explicat: în 332 de rulări native, `libvpsc.a` al oracolului a dat 17 ieșiri distincte, în timp ce o copie nativă care ordonează doar `Blocks` după indexul de creare a dat 1 în 332, iar portul îi este egal bit cu bit. Ordinea adreselor blocurilor este întreaga diferență în acel caz; afirmația este măsurată doar pe `dir1 n40` (urmărire 110).

### `dim`, `dimen` și `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato și sfdp așază în `dim` dimensiuni în fiecare mod, limitate la `MAXDIM` (10) din C. `dim=3` singur așază în 3-D, dar scrie 2 coordonate; `dimen=3` singur setează `dim` la 3 și scrie 3; `dim=11 dimen=11` scrie 10. Coordonata z este disponibilă doar prin atributele `pos` și `z`; `getLayout` este neschimbat. fdp, circo, twopi, osage și patchwork rămân 2-D, cum impune C. `mode=hier` peste 2-D pornește dintr-o așezare cu (`dim`-1) dimensiuni prin `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), care este portat; un graf `mode=hier` fără muchie orientată sau fără ierarhie este acum redat în loc să arunce o eroare. `mode=major start=self` încă aruncă o eroare. Ramura de randare `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) nu este portată: cere un dispozitiv care desenează z, iar aici niciunul nu o face.

### Prăbușiri native și variație după adresele heap-ului (partea 10) {#native-crashes-and-heap-address-variation-part-10}

Fiecare element spune ce face nativul și ce face portul.

- **`mode=hier dim=4` pe două noduri.** Nativul scrie dincolo de `directions` (`lib/neatogen/stress.c:514`) și, în unele rulări, se oprește brusc (ieșire 133 în 5 din 16 rulări). Portul redă.
- **`mode=hier dim=3` cu `len=0.001`.** Nativul moare prin semnal: 3 din 8 rulări la 19 noduri (SIGBUS) și 8 din 8 la 27 de noduri (SIGBUS, SIGSEGV, SIGTRAP). Stiva este `mfm_alloc` sub `stress_majorization_kD_mkernel`, ceea ce arată corupere a heap-ului; locul exact nu este dovedit. Portul redă, iar unde nativul supraviețuiește (19 noduri, 5 din 8 rulări) este identic octet cu octet.
- **A doua așezare a lui fdp pe același graf variază în nativ cu adresele heap-ului.** `deriveGraph` și `genPorts` compară pointeri de noduri (`lib/fdpgen/layout.c:466,501,637`). Pe câte 12 rulări native, redarea 2 a lui `graphs-fdp` ca `plain` cade în 2 clase (1 și 11 rulări), iar `1581` ca `dot` în 2 clase (8 și 4 rulări); portul este identic octet cu octet cu clasa de 1 rulare a lui `plain` și în limita de 5e-13 față de clasa de 4 rulări a lui `dot`. Un nativ recompilat cu cele trei comparații pe `ND_id` se repetă 8 din 8 și este identic octet cu octet cu portul pe `plain`. O alegere doar a portului: `attach_attrs` nativ se încheie cu `undoClusterEdges` (`lib/common/output.c:403-404`). Scriitorii `json` și `json0` ai portului anulează proxy-urile înainte de scriere, ca C; scriitorii `dot` și `xdot` citesc proxy-urile `__0:`, deci pentru ei anularea rulează la următorul layout, nu la randare.
- **neato pe un subgraf.** Nativul a ieșit cu 139 la așezarea ambelor subgrafuri ale singurului graf testat, un subgraf simplu și un cluster. Portul returnează o ieșire.
- **`sep` sau `esep` fără un număr.** Pentru o valoare goală, spații sau un `+` singur,
  `sscanf` întoarce EOF, pe care `parseFactor` (`lib/neatogen/adjust.c:1019`) îl ia
  drept succes: programul nativ continuă cu două numere neinițializate. Portarea nu
  citește nicio margine din atribut, deci se aplică marginea implicită.

### Rezultatele părții 11

- **Șiruri lungi în ieșirea `xdot` și `dot` (închis).** Nativul rupe o valoare între ghilimele cu o bară inversă finală după 128 de coloane, sau după `linelength` al grafului rădăcină când acesta este 0 sau cel puțin 60 (`lib/cgraph/write.c:160-195,670-677`). Portul rupe acum șirurile familiei `_draw_` la fel, identic octet cu octet cu nativul.
- **fdp `json` și `json0` cu muchii către clustere (închis).** Nativul anulează proxy-urile muchiilor de cluster înainte de a scrie json (`lib/common/output.c:403`); portul tipărea proxy-urile `__0:` și acum le anulează mai întâi. Fdp nativ 16.1.1 se termina cu 139 pe `2717` în orice format; 16.1.2 îl randează, iar de la [#303](https://github.com/knowvah/dot-engine/issues/303) `json` al portului este egal cu aspectul majoritar al nativului (`2717` nativ varia între două la 16.1.2; 16.1.3 îl dă doar pe acesta).
- **`mode=sgd` în 2-D (acceptat, A1).** Portul modelează `hypot` din libm de pe macOS la `lib/neatogen/sgd.c:223` cu `src/common/libm-hypot.ts`. Layoutul diferă în continuare de nativ în ultimul bit al `exp` (`sgd.c:216`), cu cel mult 0,01 puncte pe graful testat. Un model al `exp` de pe macOS nu este planificat (#133, PR 119). Când cele două noduri ale unui termen coincid, aranjarea este NaN, ca a nativului ([#208](https://github.com/knowvah/dot-engine/issues/208); vezi [A6b](#a6b-degenerate-nan-layout)).
- **Un subgraf randat înaintea rădăcinii, la fdp și osage (închis).** Nativul tipărește valorile de atribut stocate (o randare ulterioară păstrează `_draw_`, `_ldraw_` și `xdotversion` ale uneia anterioare), tipărește `inf` și `nan` ca printf din C și testează caseta de spline a fiecărei muchii față de decuparea paginii (`edge_in_box`, `lib/common/emit.c:2692`). Portul face acum toate trei și egalează nativul, cu excepția unei valori a casetei de delimitare a unui cluster la deriva proprie a fdp (1.6e-11 față de -3.3e-11). Fdp nativ însuși variază cu adresele din heap (`lib/fdpgen/layout.c:466,501,637`), inclusiv la prima randare a `graphs-fdp`, deci comparația folosește nativul fără acele comparații. Ca efect secundar, `1581` ca svg primește două grupuri `<g id="edgeN">` goale pentru buclele proprii etichetate, ca nativul.

---

## Nu sunt portate în mod intenționat (non-obiective) {#intentionally-not-ported-non-goals}

Acestea sunt limite deliberate ale domeniului, nu defecte. Biblioteca vizează **SVG**
(plus formatele text intermediare `json` / `xdot` / `dot` / `plain` / imagemap).

- **Alte formate de ieșire.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  și backend-urile GUI/interactive sunt în afara domeniului. Folosiți ieșirea SVG și convertiți
  în aval dacă aveți nevoie de raster.
- **Paginarea `page=` pentru SVG.** `dot` nativ nu paginează nici el SVG (dispozitivul
  SVG nu setează niciun indicator de paginare), deci `page=` nu are niciun efect pe această cale în ambele
  implementări — documentat aici doar pentru că este un punct frecvent de
  confuzie.
- **`gvpr`** (limbajul de scripting pentru procesarea grafurilor) — în afara domeniului.
- **Wrappere C++ de conveniență** (`cgraph++`, `gvc++`) — API-ul C este portat
  primul; un strat de conveniență idiomatic TypeScript, dacă este dorit, ar fi un
  pachet separat.
- **`fontnames=svg|ps` la măsurarea textului în browser.** Într-un browser,
  măsurătorul pe canvas își construiește fontul din lista de familii `fontnames=native` a aliasului PostScript
  (`Times-Roman` → `Times, serif`), același
  fel de literă pe care emițătorul SVG îl randează implicit. `TextMeasurer` nu poartă niciun context
  de graf, deci grafurile care setează `fontnames=svg` sau `fontnames=ps` sunt măsurate
  după lista nativă, în timp ce SVG-ul indică familia svg/ps. Greutățile de alias pe care
  CSS nu le definește (`book`, `demi`, `light`, `medium`, `roman`)
  sunt emise ad litteram, ca în C; browserele le ignoră și randează greutatea
  normală, iar măsurătorul măsoară greutatea normală pentru a se potrivi. Ieșirea Node
  nu este afectată (nu folosește niciodată măsurătorul pe canvas).
- **Intrarea cu mai multe grafuri și `NULL` pentru intrarea goală.** `parse` și
  `renderSvg` citesc un singur șir DOT așa cum o face `agmemread` din cgraph. După
  acolada de închidere a primului graf, `endgraph` (`lib/cgraph/grammar.y`) apelează
  `aglexeof` (`lib/cgraph/scan.l`), care readuce un token de sfârșit de fișier, astfel
  încât nimic după acea acoladă nu mai este analizat lexical: textul rămas, șirurile sau
  comentariile neterminate și grafurile suplimentare sunt ignorate fără eroare sau
  avertisment. CLI-ul `dot` apelează în schimb din nou `agread` și randează fiecare graf
  dintr-un fișier, deci un fișier cu două grafuri produce acolo două documente SVG și
  aici unul (randarea portării se potrivește cu primul document al CLI pe fișierele de
  corpus cu mai multe grafuri `1845`, `2835` și `graphs-multi`, care rămân în
  carantină). Pentru a randa mai multe grafuri, împărțiți sursa și apelați `renderSvg` o
  dată pentru fiecare graf. Pentru intrare goală sau doar cu comentarii, `agmemread`
  returnează `NULL`, iar CLI-ul nu afișează nimic; `parse` returnează în schimb un graf
  neorientat gol, iar `renderSvg` îl randează, deoarece API-ul returnează un `Graph` și
  un SVG per apel.
- **Mecanisme exclusiv native** înlocuite cu echivalente sigure pentru browser: încărcarea dinamică
  a pluginurilor (`dlopen`) este înlocuită de înregistrarea statică a motoarelor/randatoarelor;
  citirile din sistemul de fișiere (fonturi, imagini, configurare) sunt înlocuite de
  callback-uri furnizate de apelant (de ex. `setImageSizer`). Comportamentul este păstrat; mecanismul diferă.

- **Tipul imaginii și avertismentele `imagepath`.** O imagine cunoscută doar prin `setImageSizer` (fără octeți de la resolver) nu are tip și deci nu afișează avertismentul `No loadimage plugin`; versiunea nativă citește întotdeauna fișierul și deci cunoaște întotdeauna tipul. `GV_FILE_PATH` și `SERVER_NAME` nu sunt respectate, iar gazda nu este niciodată întrebată de numele `<dir>/<name>` din `imagepath`.

---

## Raportarea unei divergențe {#reporting-a-divergence}

Dacă găsiți o ieșire care diferă de C și **nu** este o diferență acceptată de mai sus,
nu se află în `PARITY-dot.md` și nu este un non-obiectiv, este un defect care merită raportat — sursa C
este specificația, iar divergențele nelistate sunt tratate ca defecte, nu ca
un comportament acceptat.
