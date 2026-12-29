---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Bekannte Abweichungen von C Graphviz {#known-divergences-from-c-graphviz}

@knowvah/dot-engine strebt die größtmögliche Treue zur kanonischen C-Implementierung
an. Der C-Quelltext ist die Spezifikation; eine nicht aufgeführte Abweichung gilt
als Fehler, nicht als akzeptiertes Verhalten.

> **Was „Übereinstimmung“ hier bedeutet.** Das Korpus-Paritätsurteil `conformant`
> ist eine **enge deterministische Toleranz**, *nicht* buchstäbliche
> Byte-für-Byte-Gleichheit des SVG: numerische Koordinaten und Pfade müssen
> innerhalb von **±0.01** übereinstimmen, und alle nicht numerischen Inhalte
> (Tags, Farben, Text) müssen exakt gleich sein
> (`compareSvg(…, 'deterministic')`). In diesem gesamten Dokument beziehen sich
> „Übereinstimmung“ und „konform“ auf dieses Toleranzurteil. Vollständige
> Definition: [Konformität](./conformance.md).

Wo die Ausgabe *tatsächlich* abweicht, fällt sie in genau eine von vier Klassen:

1. **Akzeptierte Abweichungen** — Unterschiede, die wir untersucht, bis auf die
   Ursache verstanden und **bewusst nicht konform gemacht** haben. Jede ist
   begrenzt, charakterisiert und unten begründet. Das sind keine Fehler, und sie
   werden nicht „behoben“, es sei denn, es gibt dafür einen konkreten, eigens
   abgegrenzten Grund.
2. **Nachverfolgter Long Tail** — bekannte Lücken, die geschlossen *werden*, jeweils
   mit einer am Orakel festgemachten Korrektur. Sie werden mit aktuellen Zählwerten in
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
   geführt.
3. **Nicht-Ziele** — bewusste Abgrenzungen des Umfangs (Formate und Mechanismen, die
   wir nie nachbilden wollten).
4. **Mitgeführte Upstream-Korrekturen (U-Serie)** — ein Upstream-Defekt im Orakel, den
   wir behoben und als graphviz-Merge-Request eingereicht haben. Der Orakel-Build führt
   die Korrektur als Patch mit, sodass die Portierung und das Orakel übereinstimmen.
   Siehe [Mitgeführte Upstream-Korrekturen](#u-series).

Die maßgeblichen, laufend aktualisierten Aufzeichnungen sind
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(Paritäts-Dashboard je Eingabe gegenüber dem nativen `dot`) und
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(Inventar des Portierungsstands auf Algorithmusebene).

Die **maschinenlesbare** maßgebliche Quelle dafür, welche Graphen *akzeptiert* sind
(Klasse 1 unten), ist
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Die Werkzeuge verknüpfen sie zur Berichtszeit: `PARITY-dot.md` trennt **akzeptierte
Abweichungen** vom **nachverfolgten** Rückstand, und das Regel-Gate bezieht seine
Allowlist daraus. Die folgenden Prosa-Abschnitte erklären jeden Eintrag (A1 ist
aktiv; A2, A3, A6b und A8 sind geschlossen und als Historie aufbewahrt; A10 hat keinen aktiven Eintrag mehr, seit graphviz 16.1.3 seine IDs aus den Durchläufen genommen hat). Zwei CI-Tests
verhindern, dass diese Liste unbemerkt veraltet: `accepted-divergences.test.ts`
stellt sicher, dass jeder akzeptierte Graph weiterhin abweicht, und
`registry-staleness.test.ts` schlägt fehl, wenn ein Eintrag in einem Register je
Engine nicht mehr zu seiner eingecheckten Zeile des Durchlaufs passt.

---

## Akzeptierte Abweichungen (wir machen sie bewusst nicht konform) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Wir akzeptieren eine Abweichung — statt Byte-Parität anzustreben — nur, wenn **alle**
folgenden Bedingungen erfüllt sind:

- Die Ursache ist eine **Portabilitätsbeschränkung** (etwas, das die
  JavaScript-/Browser-Laufzeit nicht exakt reproduzieren kann), kein Logikfehler
  in der Portierung.
- Der Unterschied ist **nicht wahrnehmbar** und nachweislich **begrenzt**.
- Eine Korrektur hätte im Verhältnis zum Nutzen **unverhältnismäßige Kosten und
  einen unverhältnismäßigen Auswirkungsbereich** (typischerweise: sie würde einen
  gemeinsam genutzten Baustein berühren, den Hunderte bereits konforme Graphen
  verwenden, und für den Gewinn eines Bruchteils eines Pixels Regressionen
  riskieren).

Wenn wir eine Abweichung akzeptieren, charakterisieren wir sie hier, damit
Nutzerinnen und Nutzer nie überrascht werden. Von einer akzeptierten Abweichung
betroffene Graphen werden gegen eine **strukturelle / Toleranz-** statt einer
Byte-Latte validiert.

### A1. Gleitkomma-Determinismus (kräftebasierte Engines) {#a1-floating-point-determinism-force-directed-engines}

**Betroffen:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (die iterativen,
Federmodell-Engines). Das *Layout* der `dot`-Engine ist von diesem Determinismus
iterativer Modelle **nicht** betroffen; die früheren Gleitkomma-Abweichungen des
`dot`-Spline-Routings (A3, A8) sind geschlossen und werden unten als Historie aufbewahrt.

> **Geltungsbereich, historisch eine unvermessene Einschränkung — jetzt teilweise
> vermessen.** Der **Haupt-SVG-Survey der dot-Engine** (`test/corpus/survey.ts`) ist
> weiterhin **ausschließlich dot**: Das native Orakel läuft unter
> `GVBINDIR=/tmp/ghl1613-carried`, das **nur** die Plugins `core` + `dot_layout` verlinkt
> (`test/corpus/gen-headless-gvbindir.sh` durchläuft genau `core dot_layout` —
> es ist kein Layout-Plugin für `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp`
> vorhanden), und sowohl Orakel als auch Portierung werden mit der `dot`-Engine
> aufgerufen. Korpus-IDs wie `*_neato` / `*_circo` / `root_twopi` sind in diesem
> Survey also *Dateinamen*, die mit `dot` angeordnet werden, nicht mit ihrer
> nativen Engine, und A1 trifft dort auf **null** Graphen — nicht weil die
> Engines als konform erwiesen wären, sondern weil dieser spezielle Survey sie nie
> ausführt.
>
> **Aber alle sechs A1-Engines haben jetzt einen eigenen Survey mit der nativen
> Engine**, über `test/corpus/engine-walk.ts` + `parity-report.ts`
> (`GVBINDIR`-unabhängig — jeder startet `dot -K <engine> -Txdot` direkt), mit zwei
> unterschiedlichen Strengegraden, die unten getrennt dokumentiert sind:
> `circo`/`twopi`/`osage` laufen mit derselben **deterministischen Toleranz von
> ±0.01** wie der dot-Survey, mit Ursachen-Triage je ID („Engine-Track-Akzeptanz“
> unten); `neato`/`fdp`/`sfdp` laufen mit einer lockereren
> **Charakterisierungstoleranz von ±0.5** und mit Zuordnung je ID
> („Charakterisierung der iterativen Engines“ unten). Aktuelle Zahlen über alle
> Engines hinweg:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Charakterisierung.** Diese Engines führen iterative numerische Layouts aus, deren
Ergebnisse von der Gleitkomma-Rundung abhängen — insbesondere von Fused
Multiply-Add (FMA) und `Math.pow`, die sich zwischen JavaScript-Engines und
CPU-Architekturen unterscheiden können. Die Portierung folgt der Operationsreihenfolge
von C, wo sie kann (`src/common/fma.ts`, `src/common/arm-pow.ts`) — z. B. stimmt
`sfdp` mit einem passenden PRNG und `fma` auf ca. 6 signifikante Stellen mit dem
nativen Orakel überein —, aber eine exakte, koordinatengleiche Reproduktion ist
**plattformübergreifend nicht garantiert**. Die Topologie bleibt erhalten; die
mögliche Abweichung liegt in den feinen Knotenkoordinaten.

**Warum akzeptiert.** Das ist eine harte Randbedingung der Ausführung in JS, keine
Designentscheidung — aus derselben Familie wie die (inzwischen geschlossenen)
`hypot`-/FMA-Empfindlichkeiten von A3/A8. Es gibt keine Möglichkeit, bitidentische Ergebnisse bei transzendenten
Funktionen/FMA über alle Ziel-Laufzeiten hinweg zu garantieren; eine Byte-Latte
wäre daher nicht nur teuer, sondern untestbar. Um A1 zu **bewerten** (statt nur
mit einem Vorbehalt zu versehen), war ein eigener Paritäts-Track mit nativer
Engine nötig — am 2026-07-11 als `test/corpus/engine-walk.ts` + `parity-report.ts`
gebaut, der jede Eingabe unter ihrer eigenen Engine statt unter `dot` untersucht.
Die ehrliche Obergrenze dieser Arbeit ist, A1 auf „keine aktive Abweichung auf
der Referenzplattform“ **einzugrenzen**, niemals den plattformübergreifenden
Vorbehalt zu beseitigen; die bisherigen Ergebnisse (unten) halten diese Grenze
ein: `circo`/`twopi`/`osage` haben jeweils eine Handvoll echter A1/A9-Fälle zutage
gefördert und ihre Ursachen geklärt, und `neato`/`fdp`/`sfdp` liegen jetzt bei
100/98.6/69.4 % innerhalb von 0.5pt gegenüber dem nativen Binary über das
955-Item-Universum (graphviz 16.1.3) — die portierte Arithmetik (`fma.ts`,
`arm-pow.ts`, passender PRNG) trägt also für die meisten Graphen —, und jede
abweichende ID des 955-Item-Universums wird einzeln per Injection zugeordnet
(Solver-Drift vs. Portierungsfehler), statt als nicht triagierte Drift zu verbleiben. Siehe
die Charakterisierung der iterativen Engines unten.

**Engine-Track-Akzeptanz: twopi-Pfeilfamilie.** <a id="a1-twopi-arrows-family"></a>
Das Blockzitat oben beschreibt den SVG-Survey der dot-Engine, in dem A1
auf null Graphen trifft; der separate `twopi`-**xdot-Engine-Track**
(`parity-twopi.json`, Orakel `dot -K twopi -Txdot` nativ,
`test/corpus/engine-walk.ts`) läuft *tatsächlich* unter seiner nativen Engine und
fördert eine konkrete, verifizierte A1-Instanz bei 9 Korpus-IDs zutage:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
und (am 2026-07-28 hinzugekommen, neu im 905-Item-Universum) die Schwester-ID
`tree-graphs-directed-oldarrows` aus directed/ — jede weicht bei einer einzigen
dominanten Kante ab (`Z->I` oder `i->Z`; 12–64 Draw-Op-Unterschiede). Die
Injection-A/B-Prüfung (Entscheidungsjournal, Eintrag vom 2026-07-10 „injection A/B
verdicts: twopi arrows family EXONERATED...“) hat den Mechanismus direkt bewiesen:
Das Auslesen des `ND_pos` am Eingang von `spline_edges` des nativen Binarys und
dessen Injektion in `splineEdgesShifted` der Portierung erzeugt auf `graphs-arrows`
**vollständig konforme** Ausgabe (`Z->I` wird byte-identisch zum Orakel, derselbe
Spline mit 7/14 Punkten) — die Abweichung ist also zu 100 % eine
Knotenpositions-Drift vor dem Routing, die aus dem PRISM-Überlappungsentfernungs-Solver
von `twopi` stammt, und Spline-Routing/-Ausgabe der Portierung sind entlastet.
Das sichtbare Symptom bei 6 der 8 IDs ist ein Umkippen der Bezier-Punktzahl
(`unfilled_bezier[ptCount]: 8 vs 14`): Die Zahl der angepassten Segmente von
`Proutespline` reagiert darauf, auf welcher Seite einer Hindernisgrenze die
abgedriftete Knotenposition landet; ein Positionsunterschied unterhalb eines ULP
nach dem iterativen Solve von PRISM kippt also die Segmentzahl des angepassten
Splines (die anderen 2 IDs, `graphs-arrowsize`/`nshare-arrows_dot`, zeigen dieselbe
Drift als kleineren reinen Positionsunterschied ohne Umkippen der Segmentzahl).
Auf Engine-Track-Ebene akzeptiert über
`test/corpus/accepted-divergences-engines.json`, das `parity-report.ts` in
`PARITY-twopi.md` einbindet — dieselbe Verknüpfung, die `accepted.ts` für das
`PARITY-dot.md` des dot-Tracks vornimmt. Alle neun IDs lauten auf dem
twopi-xdot-Track jetzt `oracle-nondeterministic`, weil nativ selbst bei ihnen variiert:
siehe den Absatz zur Entscheidung unten.

Die `oldarrows`-Ursachenanalyse (2026-07-28) hat die genaue Kipp-Stelle des
Punktzahl-Symptoms der Familie bestimmt. Ihr `i`–`Z`–`I`-Fächer liegt kollinear auf
einem Ringdurchmesser, und das `intersect()` von `directVis` in pathplan blockiert
eine Sichtlinie, wenn ein Hindernis-Eckpunkt „auf“ der Strecke liegt — wobei die
Kollinearitätstoleranz von 1e-4 in `wind()` selbst einen 270pt von der Strecke
entfernten Knoten als kollinear zählt und `inBetween()` (das Kollinearität
voraussetzt) dann zum Test nur der **x-Projektion** degeneriert: Der Eckpunkt
blockiert genau dann, wenn sein x streng innerhalb des ULP-breiten Intervalls
zwischen den x-Koordinaten der beiden Endpunkte liegt. Welche der beiden
gespiegelten radialen Kanten sich biegt, hängt daher von der Reihenfolge im
letzten ULP dreier nominell gleicher x-Werte aus dem Solve von PRISM ab — C biegt
`Z->I` (der Achsen-Eckpunkt von Knoten `i` landet in seinem Intervall), die
Portierung biegt `i->Z` (der Eckpunkt von Knoten `I` landet in seinem eigenen).
Eine Offline-Nachbildung von `directVis` auf der jeweils ausgelesenen
Hindernismenge beider Seiten reproduziert die Entscheidung jeder Seite exakt, und
die Injektion des `ND_pos` des Orakels vor dem Routing in die Portierung ergibt
0 Unterschiede (`attribution-twopi.json`) — Routing und Ausgabe sind
byte-treu.

**Nativ wiederholt diese Kanten seit [U13](#u13) (2026-12-26).** Davor zeichnete nativ
`Z->I` und `i->Z` von Lauf zu Lauf auf zwei oder drei Arten, weil GTS Kanten nach
Allokationsadresse ordnet und die Überlappungsentfernung von twopi über
`lib/neatogen/overlap.c:call_tri` trianguliert. Die neun IDs lauten daher auf dem
twopi-xdot-Track `oracle-nondeterministic`, fünf davon durch eine Fixierung (*pin*) in
`test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Jetzt liefern 40 von 40
Läufen je ID eine Ausgabe. Die Portierung zeichnet `i->Z` seit #336 wie nativ und führt
`Z->I` dort gebogen, wo nativ sie gerade zeichnet: 10, 20 oder 36 Draw-Op-Unterschiede,
alle an dieser Kante. Werden die nativen Positionen vor dem Routing injiziert, ergeben
sich bei allen neun 0 Unterschiede (`attribution-twopi.json`); der Mechanismus oben gilt
also weiterhin, nur die abweichende Kante und die Seite, die sie biegt, haben sich
geändert. Die Fixierungen sind entfernt, und die neun Einträge in
`accepted-divergences-engines.json` akzeptieren die Zeilen.

**Fixierungen.** Die Liste der Fixierungen ist leer. Eine Fixierung kennzeichnet eine
Zeile, deren native Ausgabe auf eine Weise variiert, die die drei zusätzlichen Ziehungen
des Durchlaufs oft verfehlen; der Kommentar der Datei sagt, wie man eine vermisst. Die
eigene Aufzeichnung des Durchlaufs über solche Ziehungen wird je nativem Build geführt
(`oracle-env.ts:oracleBuildSig`), weil ein mitgeführter Patch die Variation beenden kann.

<a id="a1-fdp-b143-json"></a>`graphs-b143` war auf fdp `json` ebenfalls fixiert: Nativ
lieferte zwei Sätze von Positionen der Kantenlabels. Seit [U13](#u13) liefert es einen
(40 von 40 Läufen), und die Portierung entspricht ihm.

`1855` ist die radiale/sternförmige **Spiegel**-Variante desselben
FP-Mechanismus von PRISM vor dem Routing (akzeptiert am 2026-07-11): Seine 31 Blätter
liegen exakt auf einem Kreis, das Sternlayout ist daher spiegelsymmetrisch, und die
Überlappungsentfernung von PRISM sitzt in einem bezüglich der Symmetrie instabilen
Gleichgewicht; ein 1-ULP-Unterschied zwischen V8 und libm bei `cos`/`sin` an 5
Blattwinkeln in `setAbsolutePos` von `circleLayout` wählt das entgegengesetzte
Spiegelbecken, und das gesamte radiale Layout landet als exakte x-Achsen-Spiegelung
des Layouts des Orakels (maximale Knotenverschiebung 6.04pt, bb erhalten).
Die Injection-A/B-Prüfung hat beide Richtungen bewiesen: Die exakten
`circleLayout`-Positionen von C in das PRISM der Portierung zu geben, reproduziert
das Orakel Knoten für Knoten (3e-14), und die Wiederherstellung nur der 5
ULP-abweichenden Blattpositionen kippt das gesamte Layout zurück in die Spiegelung
der Portierung. Vollständige Ursachenanalyse: `.agent-notes/twopi-radial-drift-rca.md`
(Entscheidungsjournal 2026-07-11).

Derselbe Stern wich auch auf dem `circo`-Track ab (akzeptiert am 2026-10-16,
599 Draw-Op-Unterschiede, höchstens 0.71pt), bis [U13](#u13) kam, und besteht seither:
Die Triangulierung hängt nicht mehr von Allokationsadressen ab. Es folgt die
Aufzeichnung. Die Portierung bildet die FMA-Kontraktion und Auswertungsreihenfolge von
clang in `circpos.c` nach, sodass
31 der 32 Positionen, die in PRISM eingehen, bitexakt sind. Die letzte weicht um
1 ULP ab, weil V8 und die Apple-libm `cos`/`sin` an drei Kindwinkeln in
`positionChildren` unterschiedlich runden. Die Delaunay-Triangulierung von PRISM
kippt dann eine nahezu kozirkulare Diagonale auf der Spiegelachse.
Injection-A/B: Mit den nativen `cos`/`sin`-Werten stimmt die Portierung mit dem
Orakel überein. Mit den Werten von V8 liefert der native Build in 22 von 30
Läufen das Layout des Orakels und in den übrigen 8 das der Portierung, weil GTS
seine Kanten nach Allokationsadresse ordnet.

**Charakterisierung der iterativen Engines: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Anders als die oben beschriebenen Engine-Tracks für `circo`/`twopi`/`osage`, für die
±0.01 gilt, werden `neato`/`fdp`/`sfdp` bei ±0.5pt verglichen, und jede ihrer
abweichenden IDs ist zugeordnet, wie unten beschrieben — `engine-walk.ts` führt für
diese drei ein Feld `tolerance: 0.5`, und `parity-report.ts` stellt sie in einem
eigenen Abschnitt „Iterative engines (±0.5 characterization)“ von
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md)
dar, ausdrücklich **nicht** vergleichbar mit den deterministischen
±0.01-Bestehensquoten an anderer Stelle in diesem Dokument. Aktuelle Zählwerte
gegenüber graphviz 16.1.3 (955-Item-Universum; die Bestehensquote lässt Eingaben aus,
die das C-Orakel nicht rendern kann, und Eingaben, bei denen die native Ausgabe von
Lauf zu Lauf variiert, siehe [Konformität](./conformance.md)):

| Engine | untersucht | innerhalb ±0.5pt | nicht konform | Portierungsfehler / Timeout | Orakelfehler | Orakel nichtdeterministisch |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Keine Eingabe ist mehr nichtdeterministisch. Die native Ausgabe variierte von Lauf zu
Lauf, bis Graphviz ohne GTS triangulierte ([U13](#u13)). `share-b51` und `graphs-b143`
auf `fdp` sowie `linux.x86-neatosplines_neato1` auf `sfdp` lauten jetzt bei jeder
Ziehung gleich und bestehen. `2620` und `windows-proc3d` auf `fdp` tun das auch (40 von
40 Läufen, 2026-12-26) und weichen durch Solver-Drift ab. `1879` auf `fdp`
(`splines=compound`) war ein Portierungsfehler, bis das Cluster umgehende Kanten-Routing
portiert wurde ([#354](https://github.com/knowvah/dot-engine/issues/354)); jetzt weicht
es allein durch Solver-Drift ab. Vier der sechs Orakelfehler von `fdp` sind das
[Überspringen des Renderns](#render-skip-16-1-2) auf `fdp` selbst.

(Das Universum schrumpfte am 2026-12-25 von 957 auf 955: `2783` und `2784` schieden aus
den Durchläufen dieser Engines, `circo` und `twopi` aus
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(Das native fdp stürzte früher bei `2239` und in manchen Läufen bei `2620` ab. Patch
`0011` ([U8](#u8)) beendet beide Abstürze. `2239` rendert jetzt jedes Mal gleich, und
die Portierung unterscheidet sich nur durch Solver-Drift; seit [U13](#u13) gilt das auch
für `2620`.)

(Das Universum wuchs mit den vollen Durchläufen vom 2026-12-16 bis 12-18 von 942 auf
957: 15 IDs kamen in die konforme Menge des `dot`-Surveys, darunter `2783` und `2784`.)

(Das Universum wuchs bei graphviz 16.1.3 von 933 auf 942, ohne dass sich die Portierung änderte. 11 Ids kamen in die conformant-Menge des `dot`-Surveys: `1367` (byte-getreue Eingabe, `678646ad`), die fünf #314-Ids, deren Bilder nativ jetzt gefunden werden, und fünf Eingaben, die #298 zugelassen hat. `2783` und `2784` schieden aus.)

(Das Universum wuchs bei graphviz 16.1.2 von 898 auf 933, ohne dass sich die Portierung änderte: 53 Ids, die frühere Portierungskorrekturen bereits conformant gemacht hatten, kamen in die Durchläufe, als der `dot`-Survey neu lief, und die 18 Ids mit übersprungenem Rendern schieden aus.)

(Die Bestehensquote von `fdp` stieg
gegenüber 77.5 %, weil der frühere eingecheckte Durchlauf dem Portierungsstand der
vorherigen Mission vorausging.
Die Bestehensquote von `neato` stieg von 90.5 %, als die fusionierten Stress-Kernels der
16.1-Disassemblierung den Produktions-kD-Pfad erreichten (Nachfolgearbeiten zu 16.1,
Teil 5, T15): 83 IDs, die wegen Solver-Drift abwichen, bestehen jetzt, darunter der
zuvor akzeptierte Einzel-ID-Rest `2619_2`, dessen Akzeptanz aufgehoben ist; bei graphviz 16.1.2 waren die beiden `neato`-IDs außerhalb von ±0.5pt `2784` (A10) und `2371` (A1-Drift); bei 16.1.3 ist `2784` bis zum nächsten `dot`-Survey (#358) aus den Durchläufen, und `2371` ist die einzige.)

(Der erste Durchlauf am 2026-07-11 mit 762 Items maß 263/311/260 innerhalb von
±0.5pt — der Sprung auf die aktuellen Quoten kam von seither eingespielten
Korrekturen je ID, vor allem von der nicht portierten `user_pos`/`P_SET`-Behandlung
in neato, der Konsolidierung der Engine-Initialisierung und der
`setEdgeType`-Korrektur Makro vs. Funktion.)

Anders als beim ersten Durchlauf sind die abweichenden Zeilen des
955-Item-Universums alle gegen graphviz 16.1.3 einzeln zugeordnet: Das
Injection-Harness (`test/corpus/attribute-divergence.ts`) gibt das `ND_pos` des
nativen Orakels vor dem Routing in die Portierung und vergleicht neu, und jede
abweichende ID ist `drift-exonerated` (Routing und Ausgabe der Portierung
reproduzieren das Orakel exakt, sobald die Solver-Drift entfernt ist). Als letzte
zugeordnet wurden am 2026-12-26 die sfdp-Neuzugänge `2753` und `2754`
([#257](https://github.com/knowvah/dot-engine/issues/257)) und `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)). fdp `1436`
war bis [#211](https://github.com/knowvah/dot-engine/issues/211) eine Ausnahme und fdp
`2717`, bis [#303](https://github.com/knowvah/dot-engine/issues/303) das `mapc` von
16.1.2 portierte (siehe [Portierungen für 16.1.2](#pending-16-1-2-ports)): Die
Portierung liefert jetzt das Mehrheitslayout von nativ. Bei graphviz 16.1.2 schwankte
die eigene Ausgabe von nativ für `2717` zwischen zwei Layouts (das Mehrheitslayout in
13 bis 18 von 20 Ziehungen, je nach Format); 16.1.3 liefert nur das Mehrheitslayout, und
`2717` besteht in jedem Durchlauf. fdp `1436`, `2760`, `2768`, `2768_1`, `2768_2`,
`2769`, `2769_1` und `2769_2` waren ein einziger deterministischer Defekt
([#224](https://github.com/knowvah/dot-engine/issues/224)) und bestehen seit seiner
Behebung in jedem Durchlauf: Zwei Cluster, oder ein Cluster und ein Knoten, mit einem
Namen teilen sich im nativen `deriveGraph` einen abgeleiteten Knoten, und die
Portierung baute zwei. Verlässt eine Kante den ersten von zwei Geschwister-Clustern
mit einem Namen, stürzt nativ mit einem Segfault ab (`agedge` an einem Knoten eines
anderen Graphen); die Portierung zeichnet den Graphen und ignoriert diese Kante, während
sie die Knoten des Clusters platziert.
Einer war ein gesondert akzeptierter Einzel-Restfall: die Host-libm-`pow`-Drift von sfdp `241_0`
(von T28 neu diagnostiziert; seine Injektionszeile lautet seit `12dddc48` `drift-exonerated`). Sie liegt seit [#450](https://github.com/knowvah/dot-engine/issues/450) unter 0.01 pt, und ihre Akzeptanz ist aufgehoben. Das NaN-Layout von sfdp `2556` war ein zweiter Restfall; es entspricht seit [#208](https://github.com/knowvah/dot-engine/issues/208) dem nativen Binary, und seine Akzeptanz ist entfernt ([A6b](#a6b-degenerate-nan-layout)). fdp `241_0` besteht seit `fix(T9): start swapped cdt faces at the new diagonal as gts does` (siehe den fdp-Absatz unter A9). fdp `2471` und sfdp
`2371` behielten früher nach der Injection abweichende Kantenlabel-Positionen (`lp`), d.
h. der xlabel-Platzierer wählte einen anderen Kandidaten. `2471` ist behoben, seit
`dotneato_closest` der Portierung wie die fusionierte De-Casteljau-Auswertung und DIST2
von clang rundet: Die Anker der Kantenlabels wichen um 1–2 ULP ab, was den strikten
Enthaltenseinstest des Platzierers kippte. `2371` ist behoben, seit der R-Baum der
Portierung Rechtecke als Wert kopiert, wie C es tut. Das native fdp-Layout von `2471`
variiert von Lauf zu Lauf, daher hält seine Zeile einen Lauf fest. (sfdp
`42` ist A1-Drift, siehe
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
Die Klassen-Akzeptanz unten formalisiert die entlastete Menge;
aktuelle Zählwerte in den Dashboards je Engine
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Wo die Solver-Drift von sfdp beginnt (Teil 10, T2).** Ein instrumentiertes natives sfdp, an kleinen Ids gegen die Portierung verfolgt, weicht erstmals im letzten Bit von `pow(dist, 1-p)` in der Abstoßungskraft ab (`lib/sfdpgen/spring_electrical.c:625,617`; Portierung `spring-electrical.ts:260`). Bei `flatedge` liefert `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` nativ `...8811p+2` und in der Portierung `...8812p+2`; `graphs-p` und `1767` beginnen genauso. Das adaptive Abkühlen verstärkt das Bit: es erreicht `x[0]` in Iteration 5, `max|dx|` beträgt 2.4e-9 in Iteration 100 und 3.9e-5 in Iteration 200, und der Schritt kippt in Iteration 244. Zwei kontrollierte Läufe bestätigen es. Mit den nativen Bits bei genau diesen 8 Aufrufen ist der 62090-zeilige Trace von `flatedge` identisch, und mit dem echten `pow` von macOS hinter einem Node-API-Addon haben 288 der 292 nicht bestandenen Ids bitidentische Traces (die übrigen 4, alle `overlap=false`, unterscheiden sich nur bei `xfinal`). Operationsreihenfolge und Fusion im Solver, Multilevel, Quadtree und Sparse-Code wurden ausgeschlossen. Das ist die Host-libm, akzeptiert unter A1 (siehe den `pow`-Punkt in der Liste der bekannten Lücken weiter unten); `src/` hat sich nicht geändert, die Zählung bleibt daher bei 632 von 929. Das nur auf macOS durchgeführte Experiment erreichte etwa 923 von 929; das misst das `pow` des Orakels und ist nichts, was die Bibliothek auf jedem Host leisten kann. `Math.pow` in der Abstoßungskraft besteht 153 der 292, verschlechtert aber 6 heute bestandene Ids und wurde deshalb nicht übernommen. Die sfdp-Zeile der Tabelle entspricht der aus [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 3 abweichend plus 291 akzeptiert ergibt die 294 bei graphviz 16.1.3, und eine Id (`linux.x86-neatosplines_neato1`) ist dort als Orakel-nichtdeterministisch geführt.

**Klassen-Akzeptanz A1-drift (iterative Engines, berechnete Mitgliedschaft).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
enthält je iterativer Engine (`neato`, `fdp`, `sfdp`) einen **Klassen**-Eintrag
`"A1-drift"` — `{ class: true, attributionFile, ref }` — unterschieden von den
Einträgen je ID, die die Tracks für `circo`/`twopi`/`osage` oben verwenden (D2,
`plans/iterative-parity-campaign/decisions.md`). Anders als bei einem Eintrag je ID
wird die Klassenmitgliedschaft nie von Hand in der Registry aufgezählt:
`parity-report.ts` berechnet sie zur Berichtszeit aus der passenden
`attribution-<engine>.json` (dem Injection-Attributions-Harness aus T1,
`test/corpus/attribute-divergence.ts`) — jede abweichende ID, deren natives
`ND_pos` vor dem Routing in die Portierung injiziert wurde und die beim erneuten
Vergleich bei ±0.5 konform ist, erhält in dieser Datei `verdict: 'drift-exonerated'`;
das bedeutet, dass die iterativen Solver beider Engines zu numerisch
unterschiedlichen, aber jeweils in sich konsistenten Layouts konvergiert sind (ein
Unterschied in der Gleitkomma-Akkumulation gemäß der A1-Charakterisierung oben,
kein Routing- oder Ausgabefehler der Portierung). Die Belege je ID — Bucket-Form,
Anzahl der Unterschiede vor und nach der Injektion, Erkennung einheitlicher
Verschiebung/Spiegelung — stehen im Attributions-Artefakt selbst und sind weder in
diesem Dokument noch in der Registry dupliziert (D2). Eine ID, die später
vollständig besteht oder deren erneute Zuordnung das Urteil ändert, scheidet beim
nächsten Neuerzeugen des Berichts automatisch aus der Klasse aus — keine veraltete
Akzeptanz muss bearbeitet werden, und kein Guard-Test schlägt fehl. Engines, deren
`attribution-<engine>.json` noch nicht erzeugt wurde, stellen die Klasse als
„attribution pending“ mit null Mitgliedern dar, identisch zu gar keiner Akzeptanz —
der Klassen-Eintrag darf seinen Daten vorausgehen (siehe
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Textvermessung (Schriftmetriken) → textabhängiges Layout — ABGESCHLOSSEN <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Status (2026-07-01): abgeschlossen.** Unter dieser Klasse ist keine Korpus-ID mehr
akzeptiert; der Abschnitt bleibt als historische Dokumentation des Mechanismus und
der injizierbaren `TextMeasurer`-Naht erhalten, die ihn neutralisiert hat.
Aufeinanderfolgende Korrekturen der Textvermessung (die Umstellung auf
`EstimateTextMeasurer`, schriftbewusste vertikale Metriken, die Korrektur für
nicht-ASCII-UTF-8-Bytes) haben nahezu jede textabhängige Layout-Abweichung beseitigt,
die hier früher stand. **`proc3d`** — das frühere kanonische A2-Beispiel — ist in
allen drei Korpus-Verzeichnissen (`graphs-`/`share-`/`windows-proc3d`) vollständig
**`conformant`**: übereinstimmende bbox, null Pfaddaten-Unterschiede, null
Label-Anker-Unterschiede.

**Die letzten Mitglieder wurden entlassen (2026-07-01).** Die **`NaN`-Familie**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) wurde hier noch lange mitgeführt, obwohl
ihre Knotengeometrie bereits exakt mit C übereinstimmte (76/76 Referenzpunkte). Ihr
tatsächlicher Rest — 8 Endpunkte gerader Kanten an vier gegenläufigen
2-Zyklus-Paaren (`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`), um 6–14 pt verschoben — wurde neu diagnostiziert und
erwies sich als **überhaupt kein Schriftmetrik-Effekt**, sondern als zwei Fehler der
Portierung im Multi-Kanten-Routing von dot (Mission `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Spurreihenfolge gegenläufiger Paare.** Die Portierung hat jede Gruppe paralleler
   Kanten vor der Vergabe der Multisep-Spurversätze nach ursprünglicher
   Erzeugungsnummer neu sortiert; C vergibt Spuren in der von edgecmp gesammelten
   Reihenfolge (zuerst der MAINGRAPH-Vorwärtsrepräsentant, als zweites das
   umgekehrte AUXGRAPH-Mitglied — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). Bei einem 2-Zyklus, dessen umgekehrtes Mitglied
   zuerst deklariert war, wurde jede Kante auf den 18-pt-Korridor der anderen
   gezeichnet.
2. **Fälschliche flache Nachbarschaft bei rangübergreifend zusammengeführten Kanten.**
   `markAdjacent` hat `ND_other`-Einträge ohne die Gleicher-Rang-Prüfung von C
   (`flat.c:272-276`) markiert, sodass der Kurzschluss für flach benachbarte Kanten
   in `groupSize` die Gruppengrenzen von portcmp verschluckt hat.

Mit beiden originalgetreu behobenen Fehlern ist die Familie in allen drei
Verzeichnissen **`conformant`** (je Element: Knoten 0, Kanten 0 abweichend), und
derselbe Mechanismus hat `42`, `clust2`, `ngk10_4` (structural-match → conformant)
geschlossen und `b124` von diverged auf structural-match gebracht — alle an
2-Zyklus-/Parallelpaaren.

**Beide Survey-Seiten verwenden denselben Schätzer — die Vermessung ist
neutralisiert.** Das native `dot`-Orakel läuft unter einem Headless-`GVBINDIR`
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`), das nur die Plugins `core` und
`dot_layout` verlinkt — kein Textlayout-Plugin `gd`/`pango`/`quartz`. Bei leerem Slot
fällt Graphviz auf das eingebaute `estimate_textspan_size` zurück. Der
`EstimateTextMeasurer` der TypeScript-Portierung (`src/common/textmeasure.ts`) ist
eine originalgetreue Portierung derselben Routine und der Node-Standard, aufgelöst
durch `createMeasurer()` (`src/common/textmeasure-factory.ts`). **Beide Seiten jedes
Paritätsvergleichs vermessen Text daher mit demselben Schätzer** — echte
FreeType-/pango-Glyphenvorschübe gehen nie in den Vergleich ein. Deshalb deutet eine
Urteils-Regression hier auf Layout-Code und nicht auf eine Schrift, und deshalb hat
die Behebung der eigenen Fehler des Schätzers (UTF-8-Byte-Zählung,
Schriftbewusstsein der vertikalen Metriken) den Großteil dieser Klasse vollständig
geschlossen, statt nur eine Schriftmetrik-Lücke zu verkleinern.

**Die injizierbare `TextMeasurer`-Naht.** Diese Neutralisierung ist nur möglich, weil
die Textvermessung eine bewusste Naht ist und in keiner der beiden Engines fest
verdrahtet. `TextMeasurer` ist eine Ein-Methoden-Schnittstelle (`measure(text, font,
size, flags) → {w, h, …}`), die per Dependency Injection an jede Stelle übergeben
wird, an der Label-Größen bestimmt werden — `polyInit`, `recordInit`,
`initEdgeLabels` und `makeNodeLabel` nehmen den Measurer jeweils als Parameter;
nichts vermisst Text über eine globale Variable. Für Tests/CI wird er per
`setTextMeasurer(...)` oder `GV_TEXT_MEASURER=estimate` festgelegt. Die Naht erlaubt
es außerdem, einen Rest als reine Vermessungsfolge zu *beweisen*: Man gibt der
Portierung die exakten Breiten, die C gemessen hat (vom Orakel erfasst), und prüft,
ob das Layout dann C exakt reproduziert. Dieses Experiment hat ursprünglich das
A2-Urteil für `proc3d` gerechtfertigt (siehe den historischen Anhang unten) — die
Technik bleibt gültig. Ihre Umkehrung hat die Klasse abgeschlossen: Weil die
Vermessung auf beiden Survey-Seiten nachweislich neutralisiert war, konnte der
`NaN`-Kantenrest kein Schriftmetrik-Effekt sein, was die Neudiagnose erzwang, die die
beiden Routing-Fehler oben fand.

::: details Historische Analyse (überholt seit 2026-06-30) — zur Dokumentation aufbewahrt
Das Folgende beschreibt einen früheren Zustand dieser Klasse, bevor die Umstellung
auf `EstimateTextMeasurer`, schriftbewusste vertikale Metriken und die
nicht-ASCII-UTF-8-Byte-Korrektur den Großteil davon geschlossen haben. Es beschreibt
nicht mehr das aktuelle Verhalten — es bleibt nur erhalten, damit die Überlegungen,
die hierher geführt haben, nicht verloren gehen. Insbesondere: (1) Die Breitenwerte
des „nativen C“ in der Messtabelle unten sind **FreeType**-Werte aus einem
Rendering-Pfad mit echten Schriften; der Paritäts-Survey durchläuft diesen Pfad nie —
beide Seiten führen `estimate_textspan_size` aus (siehe oben) —, die Tabelle
spiegelt also nicht wider, wie Parität aktuell gemessen wird; (2) die
Überlagerungsabbildungen und die Golden-/Ours-Renderings unten zeigen ein
**Nicht-Korpus-**`proc3d` (`graphs/directed/proc3d.gv`, ~2620 pt), das nicht Teil
des Paritäts-Surveys ist; die Korpus-Varianten von `proc3d` sind jetzt ohne
Unterschiede konform, es gibt für sie also keine Überlagerung zu zeigen; (3) die
unten stehende Darstellung der Knoten-x-Werte bei `NaN`/`ratio=compress` ist
überholt — die aktuelle Messung zeigt, dass alle 76 Knotenpunkte exakt
übereinstimmen, die dort beschriebene Kette von Breitenfehler zu Knotenverschiebung
gilt für `NaN` also nicht mehr.

**`NaN` unter `ratio=compress` (historisch).** Die
`NaN.gv`-Familie (`orientation=landscape; ratio=compress; size="16,10"`) war ein
A2-Fall, dessen Urteil damals bei *diverged* statt bei *structural-match* landete.
Der Pfad des Compress-x-Netzwerk-Simplex war originalgetreu — jede
Constraint-Eingabe stimmte mit C überein (Breiten-Constraint-Wert,
`containNodes`-minlens, Anzahl der Hilfskanten 471/wt 1612, `lrBalance` und alle
Rangordnungen identisch) *außer* den Halbbreiten von 9 Knoten, die der Measurer um
0.5–1.03 pt breiter meldete als C. Das Packen mit Gewicht 1000 bei `ratio=compress`
machte die normalerweise nicht ausgereizten Links-nach-rechts-Abstands-Constraints
**bindend**, sodass dieser Breitenfehler im Subpixelbereich — ohne compress
unsichtbar — als innere x-Verschiebung von −3..−5 pt zutage trat. Diese
Verschiebung brachte den geraden Spline `Target<->TThread` um 0.55 pt über eine
Knotenboxwand hinaus, sodass der Router ihn zu einem zusätzlichen Bezier-Stück
verbog (7 Punkte gegenüber 4 bei C) — ein *struktureller* Unterschied, daher
*diverged*. Das Erzwingen der 9 Breiten auf die Werte von C reproduzierte C exakt
(Knoten-x 53/76→0/76 abweichend; Spline 7→4 Punkte) und bestätigte, dass der Rest
zu 100 % auf vorgelagerten Schriftmetriken beruhte, nicht auf dem Compress- oder
Spline-Code, **für diese frühere Abweichung**. Vollständige Belege (mit visuellem
Golden-vs-Ours-Nebeneinander und der Überlagerung des Unterschieds 4 vs. 7 Spline-Punkte):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (Prosa-Ausarbeitung:
`…/nan-compress-xcoord.md`).

**Beispiel zur Schriftmetrik-Vermessung (historisch — FreeType vs. Schätzung).**
Das native Graphviz vermisst Text, wenn es mit einem echten Textlayout-Plugin läuft
(nicht dem Headless-Orakel, das der Paritäts-Survey verwendet), mit
FreeType-/libgd-Glyphenvorschüben. Der `EstimateTextMeasurer` der Portierung
bildet keinen Glyphen-Rasterizer nach. Bei den meisten Zeichenketten stimmen beide
exakt überein; bei einigen unterscheiden sie sich um einen Bruchteil eines Punkts.
Gemessenes Beispiel — Times-Roman 14 pt, die Zeichenkette
`"/home/ek/work/src/lefty/lefty.c"` (31 Zeichen):

| | Breite |
|---|---|
| natives C (FreeType) | 176.00 pt |
| @knowvah/dot-engine (Schätzung) | 176.75 pt |
| Differenz | **+0.75 pt (+0.43%)** |

Die andere Label-Zeile desselben Knotens, `"93736-32246"`, wurde **identisch**
gemessen (96.00 pt bei beiden) — der Fehler hängt von der Zeichenkette ab und
akkumuliert je Glyphe, er ist kein einheitlicher Skalierungsfaktor. Diese
FreeType-vs.-Schätzung-Lücke ist real, ist aber **nicht**, was der Paritäts-Survey
misst (beide Seiten führen `estimate` aus); sie würde nur eine Rolle spielen, wenn
die Ausgabe von @knowvah/dot-engine außerhalb dieses Surveys mit einem C-Rendering
mit echten Schriften verglichen würde.

**Nachgelagerte Wirkung auf die frühere `proc3d`-Abweichung (historisch).** Die
Label-Breite bestimmt die Knotengröße, diese das Layout:

1. Ein breiteres Label → eine etwas breitere Knotenbox (bei einem *Ellipsen*-Knoten
   wird die Breite zusätzlich mit √2 skaliert, sodass +0.75 pt Text → +0.53 pt
   Halbbreite ergeben).
2. Die Knoten-Halbbreiten legen die Links-nach-rechts-Abstands-Constraints des
   x-Koordinaten-Netzwerk-Simplex fest; diese Constraints werden per `ROUND()` auf
   ganze Zahlen gerundet, sodass eine Breitenänderung im Subpixelbereich einen
   Constraint von *N* auf *N+1* kippen kann.
3. Der Netzwerk-Simplex wählt dann eine andere — aber gleich optimale — ganzzahlige
   x-Zuordnung und verschiebt einige Knoten-x-Positionen um 1–2 Einheiten.

Beim Nicht-Korpus-`proc3d.gv` (`graphs/directed/proc3d.gv`, ~2620 pt, kein Mitglied
des Paritäts-Surveys) ergab das einen Unterschied von **≤ 3.55 pt** in der
x-Ausdehnung (**0.13%**), unten überlagert — **grün = natives C-`dot` (Golden),
rot = @knowvah/dot-engine (Ours)**:

![Überlagerung proc3d Golden vs. Ours: grün = C, rot = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Vergrößert lag der Saum fast ausschließlich an den langen ovalen Dateipfad-Labels:

![Überlagerung proc3d, vergrößert auf die breiten ovalen Pfad-Labels: grün = C, rot = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — natives `dot` | Ours — @knowvah/dot-engine |
|---|---|
| ![proc3d, gerendert von C Graphviz](/img/proc3d-golden.svg) | ![proc3d, gerendert von @knowvah/dot-engine](/img/proc3d-ours.svg) |

Die eigenständige Ausarbeitung (Ursache, Zahlen je Metrik, Reproduktionsbefehl)
steht auf einer eigenen Seite:
[**proc3d — die kanonische A2-Schriftmetrik-Abweichung (historisch)**](/de/divergences-proc3d-a2).
Diese Seite beschreibt eine behobene Abweichung an einer Nicht-Korpus-Eingabe; die
aktuellen Korpus-Varianten von `proc3d` sind konform.

**Warum sie damals akzeptiert wurde.** Die Glyphenvorschübe von FreeType über alle
Schriften und Zeichenketten hinweg byteexakt zu treffen, hätte erfordert, seine
Metriktabellen, sein Hinting und seine Rundung nachzubilden — groß, fragil und
dennoch nicht garantiert exakt. Der Textmesser ist ein gemeinsam genutzter
Baustein: Jedes Label im Korpus läuft durch ihn, sodass eine auf eine einzelne
Zeichenkette zielende Korrektur das Risiko barg, andere für einen nicht
wahrnehmbaren Gewinn zu verschlechtern.
:::

### A3. `hypot`-Gleichstandsauflösung im Spline-Routing (`dot`) — GESCHLOSSEN {#a3-hypot-tie-break-in-spline-routing-dot}

**Status (2026-10-12): geschlossen.** Unter dieser Klasse wird keine Korpus-ID mehr
akzeptiert; der Abschnitt bleibt als historische Dokumentation des Mechanismus
erhalten. Die früheren Mitglieder (`2368`, `graphs-b100`, `graphs-b104`, `241_1`,
`2413_1`, `2413_2`, `graphs-decorate`, `2371`) sind im frischen Durchlauf alle
**`conformant`** (`test/corpus/parity-probe.json`).

**Mechanismus und was ihn geschlossen hat.** Der Spline-Fitter (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) teilt einen angepassten Bezier am inneren
Routenpunkt mit maximaler Abweichung. In einem geometrisch symmetrischen Kanal
unterscheiden sich die Abweichungen der Kandidaten um ~1 ULP, sodass die Arithmetik
des letzten Bits den Gewinner bestimmt. Der Portierung war eine nicht reduzierbare
Lücke zugeschrieben worden („Apple-`hypot` stimmt mit keinem portablen `hypot`
überein“), und sie wurde mit einer toleranten, translationsäquivarianten
Gleichstandsauflösung kompensiert. Diese Zuschreibung wurde widerlegt: Der Gleichstand
wird von der *exakten* Arithmetik von C entschieden, die reproduzierbar ist. Commit
`cdf597bc` (`fix(pathplan): split splines at C's max-deviation point bit for bit`) hat
sie portiert: libm-`hypot` für die Distanz (`route.c:448`), den strikten
`>`-Vergleich von C (`route.c:139`) und die `fp-contract`-Fusion von clang bei der
Bezier-Auswertung (`route.c:137-138`), die `mkspline`-Determinanten
(`route.c:181-183`), `dot` (459), `normv` (413), `B01` (488) und `B23` (494). Die
tolerante Gleichstandsauflösung ist entfernt; der Spline-Knoten von `241_0` ist im
Routing-Rahmen von C festgelegt, weil C bei solchen Gleichständen nicht
translationsäquivariant ist. Das hat `2368`, `2371`, `2413_1`, `2413_2`,
`graphs-b100`, `graphs-b104` und `graphs-decorate` geschlossen. Bei graphviz 16.1.1 wich `2368` aus einem unabhängigen Grund erneut ab, wegen der `flat_reorder`-Änderung der nativen Version ([#158](#pending-16-1-1-ports)); es ist wieder conformant, seit die Änderung portiert ist.

`241_1` war kein `hypot`-Gleichstand: Es wurde durch `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`) geschlossen. C
fasst alle benachbarten flachen Kanten, die eine Hauptkante teilen, in einem Aufruf von
`make_flat_adj_edges` zusammen und prüft Ports über die gesamte Gruppe, sodass eine
portlose Schwesterkante einer Kante mit Port über den Hilfsgraphen geroutet wird. Die
Portierung teilte die Gruppe nach Vorhandensein von Ports und routete die Schwesterkante
über `makeSimpleFlat`, dessen Clipping an einem anderen `bezier_clip`-Punkt landet
(54.28 vs. nativ 54.46).

Beide Korrekturen wurden mit frischen Korpus-Durchläufen ohne Regressionen verifiziert
(Journalzeilen „T5 land“ und „T6 land“,
`plans/plantuml-tracker-2/decision-journal.md`).

**Belege vor der Korrektur (historisch).** `2368` war das Referenzmitglied. Sein Bogen
`376->76` wurde zur gegenüberliegenden Ecke hin geteilt als in C; der Graph und die
Pfade von C und Portierung vor der Korrektur für diesen Bogen werden zur Dokumentation
aufbewahrt.

::: details Graphdefinition (`2368.dot`)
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

### A4. Orakel in einem anerkannt defekten Zustand (die Familie init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Seit graphviz 16.1.2 schreibt das Orakel für diese Familie nichts.** `dot`
> überspringt jetzt das Rendern, wenn das Layout einen Fehler meldet; daher sind
> `1939`, `2470`, `2471` und `2796` im Survey Orakelfehler und keine conformant-
> oder diverged-Zeilen; `1435` ist nicht betroffen. Die Portierung rendert sie
> weiterhin wie unten beschrieben. Siehe
> [Überspringen des Renderns bei 16.1.2](#render-skip-16-1-2). Der folgende Text
> beschreibt den Stand bis graphviz 16.1.1.
>
> **`graphs-structs` gehört nicht mehr dazu.** Ein Rundungsfehler legte den Endpunkt
> seiner Record-Port-Kante außerhalb des Routing-Polygons. Das gepatchte Orakel
> akzeptiert diesen Punkt seit graphviz!5265 ([U12](#u12)): Es führt die Kante, und
> die Portierung entspricht ihm seit [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` und `2825` gehören nicht mehr dazu.** Jeder hat einen Knoten in einem
> Cluster und in einem danach deklarierten Rankset, was die Ränge des Clusters
> zerstörte. graphviz!5195 hat diese Ursache behoben ([U2](#u2)). Das gepatchte
> Orakel hat die Korrektur, und die Portierung folgt ihm seit
> [#376](https://github.com/knowvah/dot-engine/issues/376): Beide Graphen berechnen das
> Layout ohne Fehler, und die Portierung entspricht nativ. Was unten über sie
> gesagt wird, ist der Stand vor dieser Korrektur.

**Betroffen (graphviz-16.1-Durchlauf):** `1435` (structural-match, maxΔ 0.39 an einem
Spline-Kontrollpunkt; war 503 gegenüber dem 15.x-Orakel — der Rückgang wurde nicht
per Bisect untersucht) und `1581` (diverged: Kinderzahl auf oberster Ebene 39 vs. 22,
maxΔ 0).
Die Familienmitglieder `1939` und `2825` sind **conformant** und haben keinen Eintrag,
und `2470` und `graphs-structs` sind ihnen am 2026-07-11 gefolgt (beide sind zu
conformant kollabiert, nachdem die Korrekturen für ortho-Adjazenz-Überlauf/chancmpid,
fmadd-`polylineMidpoint` und Half-even-Gleichstandsrundung eingespielt waren — die
Portierung reproduziert die Wiederherstellungsausgabe des Orakels jetzt exakt,
einschließlich der identischen verlorenen Kanten); ihre Akzeptanzeinträge sind
entfernt. **`2796` und `2471` sind ihnen mit graphviz 16.1 gefolgt** (beide
`conformant` im frischen Durchlauf, Akzeptanzeinträge entfernt): Die Portierung und das
16.1-Orakel stimmen jetzt in der `init_rank`-Wiederherstellungsausgabe einschließlich
der verlorenen Kanten überein. Die Ursache wurde nicht per Bisect isoliert (Kandidaten
sind der dotgen-Port von 16.1 `3cfbf55c` und die Korrektur des Verbrauchs verlorener
Kanten `5b6b9bfc`); die `init_rank`-Beschreibung unten bleibt als Mechanismus der
Klasse erhalten, und die beiden IDs sind durch den Paritäts-Durchlauf als conformant
festgeschrieben.

`1581` und `2825` waren Absturz-Wiederherstellungsfälle (Mission
fix-element-count-bucket): Fuzzer-/Degenerationseingaben, bei denen die
Upstream-Tests **nur** prüfen, dass dot nicht abstürzt (`test_1581`: keine
ASan-Verletzung; `test_2825`: kein Absturz, wenn `rebuild_vlists` -1 zurückgibt). C
stößt auf einen internen `Error:` (`install_in_rank` / `rebuild_vlists: lead is
null`), und seine Wiederherstellung verwirft Layout-Inhalt; die Portierung gelangt zu
den **identischen Rankset-Löschentscheidungen** (Warnungsparität verifiziert: dieselben
Knoten-/Graphnamen in den „already in a rankset“-Warnungen von `mark_clusters`,
cluster.c:317-320).

`2825` ist jetzt vollständig geschlossen. Die Mission fix-2825-rebuild-vlists (nach
1581) hat die Lücke zunächst eine Ebene weit geschlossen: Die Portierung erreicht
exakt den internen Fehlerzustand von C — byte-identische stderr einschließlich der
Nachrichtenreihenfolge (`Error: rebuild_vlists: lead is null for rank 1`, dann die
nicht präfigierte Fortsetzung `agerr(AGPREV, ...)` `concentrate=true may not work
correctly.`) —, wobei `dotLayoutPipeline` den Fehlschlag von `dot_position`
korrekt weiterreicht, um `dot_splines`/`dotneato_postprocess` zu überspringen, wie
das `dotLayout` von C (`if (r != 0) return r;` nach `dot_position`,
dotinit.c:322-325). Eine Folgearbeit (Teil 2) hat dann die verbleibende Lücke in der
Render-Schicht geschlossen: Das `emit_node` von C schaltet jeden Knoten hinter
`node_in_box(n, job->clip)` (emit.c:1806-1809), und auf diesem Abbruchpfad ist
`job->clip` degeneriert, weil `GD_bb` nie von `set_aspect` (im übersprungenen Ende von
`dot_position`) gesetzt wurde — C gibt also *null* Knoten aus, nur die (ebenfalls
degenerierten) Cluster-Rahmen. Die Portierung hat dasselbe `node_in_box`-Gate portiert
(`src/gvc/device.ts:renderNode`, mit `job.bb`/`job.pad` als Einzelseiten-Äquivalent
von `job->clip`) und aufgehört, aus den Live-Knotenpositionen eine plausible bbox neu
zu berechnen, wenn `g.info.bb` nicht gesetzt ist (`src/gvc/device.ts:render`,
`job.bb = g.info.bb` unverändert, entsprechend `gvc->bb = GD_bb(g)` in `init_gvc`,
emit.c:3272) — jede Layout-Engine setzt `g.info.bb` ohnehin selbst, bevor `render()`
auf jedem Nicht-Abbruchpfad läuft, sodass dies bei gesunden Graphen byte-identisch ist
und die Ausgabe nur auf diesem Abbruchpfad ändert. `2825` ist jetzt `conformant`
(Ausgabe aus 4 Elementen, byte-identisch zum Orakel). Siehe
`.agent-notes/2825-rebuild-vlists-abort.md` für die vollständige Mechanismus-Spur
beider Teile. `1581` erreicht den inkonsistenten Zustand gar nicht (ein
*anderer* Upstream-Fehler im Cluster-Fenster, nicht `rebuild_vlists`) und legt daher
seinen überlebenden Graphen vollständig aus; diese Lücke wurde mit
[#376](https://github.com/knowvah/dot-engine/issues/376) geschlossen. Die
Orakelausgabe bei `1581` ist Wiederherstellungsschrott ohne von Upstream definierte
Semantik. Beleg:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md).
Bei jeder dieser Eingaben ist es nach Graphviz' eigener Darstellung das
**C-Orakel**, das defekt ist: `2471`, `1939` und `1435` sind upstream
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
(Issues
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), vgl.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); der einzige
Korrekturversuch, der [Entwurfs-MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
bleibt ein nicht gemergter Entwurf (zuletzt bearbeitet 2026-03-20). `graphs-structs` war
die alte Klasse von Record-Routing-Verlusten (#102/#242/#274/#1323), die das stabile
Graphviz 15.0.0 korrekt rendert — eine Regression des Orakels im Dev-Build, behoben
durch graphviz!5265 ([U12](#u12)).

**Was C tut.** Bei den `init_rank`-Mitgliedern (`2796`, `2471`, `1939`) schließt der
x-Koordinaten-Hilfsgraph des nativen dot einen gerichteten Zyklus über
Cluster-Wand-Constraint-Kanten; sein
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
kann nicht jeden Knoten durchlaufen, gibt `Error: trouble in init_rank` aus, und das
Layout läuft aus diesem Wiederherstellungszustand weiter — bei `2471`/`2796` endet es
in `Pshortestpath`-Triangulationsschrott und verlorenen Kanten. Bei `1435` und
`graphs-structs` ist die defekte Stufe pathplan selbst (Sackgassen der
Ear-Clip-Triangulation; eine verlorene Record-Port-Kante).

**Eingaben verifiziert, dann originalgetreu gemacht (das ist der tragende Teil).**
Die Mission `verify-oracle-bug-family`
([Brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
hat den Constraint-Graphen, den beide Seiten an den Netzwerk-Simplex geben, zeilenweise
für jedes Familienmitglied ausgegeben — und festgestellt, dass das frühere „saubere“
Verhalten der Portierung bei dieser Familie von **vier echten Fehlern der Portierung**
herrührte, die alle behoben sind:

1. `flatEdges` hat den Aufruf von C
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   übersprungen, sodass die Cluster-Rangfenster nach dem Einfügen von Vnodes für flache
   Labels veraltet blieben (allein dadurch hat die Portierung bei `2471` **9** Kanten
   verloren, wo C 6 verliert).
2. Die Strafe für Kanten derselben `group` griff bei Selbstschleifen statt bei
   Endpunkten derselben nicht leeren Gruppe
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` verwendete den `_WIN32`-Wert 100 von C; die Orakelplattform verwendet 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Eine Sackgasse der Triangulation hat `Pshortestpath` abgebrochen, statt wie C zu
   warnen und weiterzumachen + Geradenlinien-Fallback
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Nach den Korrekturen sind die NS-Constraint-Dumps der Familie **zeilenidentisch** mit
C (253 rank2-Aufrufe bei `2471`; alle Aufrufe bei `1939`/`1435`/`graphs-structs`), und
die Portierung folgt C durch die anerkannt defekte Wiederherstellung: dieselben
verlorenen Kanten (`3->16` bei 2796; dieselben 6 bei 2471), dieselben Elementbäume.
`1939` wurde vollständig konform. Die verbleibenden numerischen Abweichungen (und der
abweichende pathplan-Schrott bei 1435) sind Verhalten *innerhalb* des
Wiederherstellungszustands, dem die Projektrichtlinie bewusst nicht nachjagt.

**`2723` (Segfault; festgehalten, nicht verfolgt).** Das native `dot` stürzt bei
`tests/2723.dot` (ungerichtet, `rank=same`-Gruppen, beschriftete Kanten) mit Segfault
ab (Exit 139), C hat also keine Ausgabe, mit der man vergleichen könnte. Das Upstream-
[Issue #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) ist offen, und
`tests/test_regression.py:test_2723` ist `xfail`. Die Portierung wirft
`InternalError` (`INTERNAL_ERROR`, mit einer `TypeError`-Ursache aus
`src/layout/dot/flat.ts:flatLabelYpos`, wo `rank[r-1]` undefined ist). Ohne korrektes
Orakel bleibt der ehrliche Fehlschlag bestehen, und die Portierung wird nicht
geändert; `src/layout/dot/flat-2723.test.ts` hält ihn fest. Dieser Test ist zu
aktualisieren, wenn Upstream das Issue behebt.

**Hinweis zur Richtlinie.** Die frühere Haltung zu A4 („die Portierung erfüllt die
Erwartungen des Issues; nicht nachbilden“) beruhte auf der Annahme, der azyklische
Hilfsgraph der Portierung stamme aus einer harmlosen lokalen Variante. Das war nicht
so — er stammte aus Fehler (1), der `2471` nachweislich fehlgeleitet hat. Die Treue
zum C-Quelltext hat gewonnen: Die Portierung reproduziert jetzt die anerkannt defekten
Ergebnisse von C aus verifiziert identischen Eingaben, und jeder Eintrag hier sollte
**neu vermessen werden, wenn Upstream das entsprechende Issue behebt** (die Ausgabe des
Orakels ändert sich; zu erwarten ist, dass diese IDs bei diesem Upgrade als Regressionen
aufleuchten — das ist Absicht, kein Verfall).

**Belege.** Vergleichsseiten je ID (Renderings nebeneinander + Beleg-Aufzeichnungen):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(die Basislinie vor der Korrektur bleibt erhalten unter
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Diagnose-Artefakte: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Ungültige Eingabebytes (Kodierungsdarstellung) {#a5-invalid-input-bytes-encoding-representation}

**Betroffen:** seit #207 nichts mehr im Survey. `1367` war der eine Eintrag
(diverged, maxΔ 0, ein struktureller Unterschied); es ist jetzt **conformant**, und
seine Akzeptanz ist aufgehoben. Unter A5 bleiben die Grenze der String-API selbst und
die beiden Absätze darunter.

**Was abwich.** `1367` enthält ein nacktes UTF-8-Folgebyte (`0x80`) in einem
Knotennamen. C behandelt nackte Folgebytes 0x80–0xBF als „gültige Zeichen, die für
sich selbst stehen“ (`lib/common/utils.c:htmlEntityUTF8`, keine Warnung), und der
`<title>`-Text von Knotennamen umgeht die Zeichensatzkonvertierung vollständig
(`agnameof`-Bytes fließen direkt in `gvputs_xml`). Das Orakel-SVG enthält daher das
rohe Byte und ist trotz seiner deklarierten Kodierung **kein gültiges UTF-8**. Das
Korpus-Harness dekodierte eine solche Datei früher als Latin-1 (`0x80 → U+0080`),
sodass die Portierung wohlgeformtes UTF-8 ausgab (`\xc2\x80`).

**Wie es geschlossen wurde.**
[ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
gibt der Portierung das Byte-Modell von C. `parse` nimmt die Bytes der Datei als
`Uint8Array` entgegen; ein Byte, das zu keiner wohlgeformten UTF-8-Sequenz gehört,
wird als ein ungepaartes Low-Surrogate (U+DC00 + Byte) geführt, als ein Byte vermessen
und von `encodeBytes` als dieses Byte zurückgeschrieben. Die Korpus-Worker lesen und
schreiben jetzt Bytes, sodass dieselbe Änderung den Rest der Familie geschlossen hat:
`1472` (Labelbreiten, die xdot-`T`-Byteanzahl, beide Warnungen zum Latin-1-Fallback;
byteweise gleich mit nativ bei `-Tdot` und `-Txdot`), die `plain`-Zeilen von
`graphs-b56` auf sieben Engines und die `json`-Zeilen `share-Latin1` und
`windows-Latin1`.

**Was eine Zeichenkette weiterhin nicht kann.** `renderSvg`, `tryRenderSvg` und
`renderSvgAsync` nehmen eine Zeichenkette entgegen, ebenso `parse(string)`. Eine
Zeichenkette kann „das Byte `0x80`“ nicht ausdrücken: U+0080 ist die gültige
Zwei-Byte-Sequenz `C2 80`, und genau das vermisst und schreibt die Portierung dafür.
Ein Aufrufer, der für eine Datei, die kein gültiges UTF-8 ist, das Ergebnis von nativ
braucht, gibt `parse` die Bytes. Das ist der Vertrag der API, keine Abweichung in
irgendeiner Korpus-Zeile. Die anderen Restfälle stehen in ADR-0005: eine wohlgeformte
Mehrbyte-Sequenz in einer Byte-Eingabe mit `charset=latin1` (C konvertiert sie Byte
für Byte, die Portierung behält das Zeichen) und HTML-artige Labels, die ungültige
Bytes enthalten.

**HTML-`SIDES`-Warnungen zeigen ein Byte als Zeichen.** `sidesfn`
(`lib/common/htmllex.c`) warnt einmal für jedes Byte des Werts, das nicht `l`, `t`,
`r` oder `b` ist. Es gibt das Byte mit `%c` und seinen vorzeichenbehafteten
`char`-Wert mit `%d` aus. Bei einem Nicht-ASCII-Buchstaben (`é` ist `0xC3 0xA9`)
schreibt nativ zwei einzelne Bytes, sodass sein stderr ebenfalls kein gültiges UTF-8
ist. Die Portierung gibt dieselben zwei Warnungen mit denselben Zahlen aus (`-61`,
`-87`). Da ihre Warnungen JS-Strings sind, zeigt sie jedes Byte als das Zeichen mit
diesem Latin-1-Codepoint (`Ã`, `©`). #207 hat das so gelassen (außerhalb seines
Umfangs).

**Manche numerischen Zeichenreferenzen in Labels behalten ihr Zeichen.**
`htmlEntityUTF8` (`lib/common/utils.c`) schreibt den Wert einer Referenz selbst als
ein bis drei Bytes. Für `&#127;`, `&#2047;`, ein Surrogat (`&#55296;` bis
`&#57343;`) und jeden Wert über `0xFFFF` (`&#128512;` ergibt `FF 98 80`) sind diese
Bytes kein gültiges UTF-8, und nativ schreibt sie unverändert. Die Portierung
schreibt das Zeichen, das die Referenz bezeichnet (U+FFFD für ein Surrogat). Die
Textbreite wird pro Byte geschätzt, daher kann auch die Breite des Labels abweichen.
HTML-Labels sind nicht betroffen: expat dekodiert ihre Referenzen zu gültigem UTF-8.
Das Byte-Modell könnte jetzt die Bytes von nativ halten, aber sie zu schreiben, würde
die Ausgabe bei String-Eingabe ändern, was die Entscheidung zu #207 ausgeschlossen
hat; die Frage ist [#339](https://github.com/knowvah/dot-engine/issues/339).

**Ein rohes DEL unter `charset=latin1` behält sein eines Byte.** `latin1ToUTF8`
(`lib/common/utils.c`) schreibt einen Wert nur dann als ein Byte, wenn er unter
`0x7F` liegt, sodass nativ in einem Graphen mit `charset=latin1` das Byte `7F` als
`C1 BF` schreibt, was kein gültiges UTF-8 ist. Die Portierung behält U+007F, wie bei
`&#127;`, bei String- wie bei Byte-Eingabe; es ist dieselbe Frage, #339.

**Beleg.** Für `1367` der Stand vor #207:
[Vergleichsseite](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(Rendering nebeneinander + Beleg-Aufzeichnung). Für den Abschluss: die
Reach-Zeilen-Tabelle in
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
und die 45 Orakel-Sonden, die `src/common/html-entities.bytes.test.ts` erneut
abspielt.

---

### A6. Überlauf der Zeichenfläche bei `unsigned int` bei degenerierter Eingabe {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Betroffen:** keine. sfdp `2556` (ein NaN-Layout) entspricht seit [#208](https://github.com/knowvah/dot-engine/issues/208) dem nativen Binary; siehe [A6b](#a6b-degenerate-nan-layout). `1314` —
eine aus einem Fuzzer stammende Eingabe (`fontsize="991836031967s8"`), deren absurde
Schriftgröße die Zeichnung auf ~2.75e11 pt aufbläht — ist mit graphviz 16.1
**conformant**, und ihre Akzeptanz ist entfernt: Die Portierung verengt die Seitengröße
jetzt wie die native `ROUND`-Konvertierung (`47f3165d`) und baut den Seiten-Clip in der
Reihenfolge von `setup_page` auf (`da6c4a53`). Die Mechanismus-Absätze unten
beschreiben den ursprünglichen Unterschied.

**Was geschieht.** C speichert `job->width` / `job->height` als **`unsigned int`**
(`gvcjob.h:327-328`). Das `ROUND(...)` der riesigen Punktgröße (`emit.c:1249-1250`)
läuft über 32 Bit über und wird modulo 2³² umgebrochen, und das SVG-Backend gibt es
über ein **vorzeichenbehaftetes** `%d` aus (`gvrender_core_svg.c:258-259`) — C druckt
also `height="-425618343"`. Die Portierung behält den mathematisch konsistenten
(nicht umgebrochenen) Wert. Jeder andere Wert — Knotenellipse `cx/cy/rx/ry`, das
Wurzel-`translate`, das Polygon, die Text-`font-size` — ist byte-identisch; nur
Breite/Höhe des obersten `<svg>` unterscheiden sich.

**Warum wir dem nicht nachjagen.** Den 32-Bit-Ganzzahlüberlauf von C nachzubilden ist
kein portierenswertes Layout-Verhalten, und die Eingabe ist degeneriert. Neu zu
bewerten, falls Upstream den Überlauf behebt (z. B. das Feld verbreitert oder die
Größe begrenzt).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Degeneriertes NaN-Layout (`sfdp`, pathologisches `repulsiveforce`) — GESCHLOSSEN {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Status (2026-11-30): geschlossen.** `2556` entspricht seit
[#208](https://github.com/knowvah/dot-engine/issues/208) in `plain`, `plain-ext`,
`dot`, `xdot`, `svg` und `json` dem nativen Binary, und seine Akzeptanz ist
entfernt. Der Abschnitt bleibt als historische Dokumentation erhalten.

**Klasse.** `repulsiveforce=100` (⇒ die abstoßende Kraft verwendet
`pow(dist, 101)`) treibt den Spring-Electrical-Solver **in beiden Engines zu
NaN**. Das native Orakel selbst gibt durchgehend `nan` als Knoten- und
Kantenpositionen und eine degenerierte Bounding Box aus. Unterschiedlich war nur,
wie jede Seite dieses Layout ausgab.

**Mechanismus.** Dieser Abschnitt behauptete früher, C runde `NaN` auf `int`. Das
war falsch. `compute_bb` startet seine Box bei `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) und erweitert sie mit `fmin`
/ `fmax` (`expandbp` und `expandbbf`, `lib/common/geomprocs.h:45-66`), die den
anderen Operanden zurückgeben, wenn einer NaN ist. Keine Knotenbox und kein
Spline-Punkt geht in die Box ein, sodass sie ihre Startwerte behält, und die
Verschiebung um die linke untere Ecke ergibt `bb="0,0,-4.295e+09,-4.295e+09"`. Die
Portierung startete bei ±Infinity, erweiterte die Box mit `Math.min` / `Math.max`
(die NaN zurückgeben) und fiel auf eine Nullbox zurück.

**Geschlossen ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Die
beiden Kopien von `compute_bb` in der Portierung verwenden die Startwerte von C
und `fmin` / `fmax` und vergleichen bei Labels so, wie es `addLabelBB` tut
(`src/common/compute-bb.ts`); `plain` gibt `nan`, `inf` und `-0` so aus wie `%.5g`
in C (`lib/common/output.c:71`). Die Kanten-Draw-Ops, die dieser Abschnitt
ebenfalls aufführte, wichen zu Beginn von #208 nicht mehr ab: `xdot` wich nur in
`bb` und im Hintergrundpolygon ab. Dieselbe Änderung liefert das NaN-Layout des
nativen Binarys für neato `mode=sgd`, wenn die beiden Knoten eines Terms
zusammenfallen (`lib/neatogen/sgd.c:223-225` hat keinen Nulltest; die Portierung
übersprang den Term früher).
Ein Unterschied bei einem solchen Layout ist offen und nicht akzeptiert: Ist jeder
Punkt einer beschrifteten Kante NaN, bricht das native Binary in `polylineMidpoint`
(`lib/common/splines.c:1224`) ab, und die Portierung liefert eine Ausgabe
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Korrekturen an der Portierung, die dies erreichbar gemacht haben (nicht
weggejagt — echte Fehler).** Davor konnte die Portierung den degenerierten Zustand gar
nicht erreichen: (1) `armPow` (`src/common/arm-pow.ts`) warf bei jedem Argument
außerhalb des schnellen Pfads eine Ausnahme; es portiert jetzt den vollständigen
Sonderfallzweig von ARM-`pow.c`, sodass `pow(NaN, y) = NaN` wie in libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) lief bei NaN-Kontrollpunkten endlos, weil
sein Konvergenztest die naive Negation von `while (ABS > .5)` in C war (für endliche
Werte äquivalent, nicht für NaN); es spiegelt C jetzt exakt und terminiert bei NaN. Beide
sind C-treu und betreffen nur NaN-Eingaben.

---

### A7. Rundungsgrenze der Boxwand bei `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Betroffen:** `graphs-honda-tokoro` und (am 2026-07-28 hinzugekommen, neu im
905-Item-Universum) sein Geschwister `tree-graphs-directed-honda-tokoro` aus
`graphs/directed/` (beide structural-match, maxΔ ≈ 1 pt an der einzelnen Kante
`n012->n011`). Das Geschwister unterscheidet sich nur durch `samearrowhead`-Attribute,
die das Routing dieses Paars nicht berühren — seine Geometrie `n012->n011` ist auf
Portierungs- wie Orakelseite byte-identisch zur akzeptierten ID, sodass der Mechanismus
unten wörtlich übertragbar ist.

**Was abweicht.** Die Boxwand des Head-Korridors in `maximal_bbox` landet bei C beim
internen x=90, in der Portierung bei x=89, für den gemeinsamen `samehead`-Port der
beiden parallelen Kanten `n012->n011`. Die Konstruktion des gemeinsamen Ports
(`buildSharedPort`) und die Gruppierung der Parallelkanten sind beide byte-konform zu C;
die Lücke von 1 px ist rein ein Artefakt der Rundungsgrenze von `round()` — ca. 1e-14
vorgelagertes Gleitkommarauschen kippt einen Wert, der genau auf einer `.5`-Grenze
liegt, auf die benachbarte ganze Zahl. Die Formel von `maximal_bbox` in der Portierung
spiegelt die von C bereits exakt.

**Warum wir dem nicht nachjagen.** `round()` ist ein Baustein, durch den jede geroutete
Kante im Korpus läuft; sein Grenzverhalten anzustoßen, um diesen einen Fall zu treffen,
ist ein korpusweites Regressionsrisiko für 1 px an 2 Kanten — dieselbe
Randbedingung des gemeinsam genutzten Bausteins wie bei der Rundung der Kontrollhülle,
die unter `bbox-class-control-hull-vs-curve` vermerkt ist. Vollständige Diagnose:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. `fp-contract`/FMA-Rundung vs. strikte IEEE (`dot`) — GESCHLOSSEN {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Status (2026-10-12): geschlossen.** Unter dieser Klasse wird keine Korpus-ID mehr
akzeptiert; der Abschnitt bleibt als historische Dokumentation erhalten. Beide bekannten
Instanzen sind **`conformant`**: `2620` (2026-07-11) und `2646` (2026-10-12).

**An jeder Stelle entschieden (2026-12-13, #336).** Die Compiler-Ausgabe des Orakels
selbst führt jedes Multiply-Add auf, das clang kontrahiert. Für jedes davon in einer
portierten C-Funktion hält ein Verzeichnis
(`plans/issue-336-fma-contraction/harness/ledger/`) fest, was die Portierung tut: Sie
fusioniert es über `fma()` (`src/common/fma.ts`), lässt es einfach, weil das Produkt
exakt ist, oder lässt es dort unfusioniert, wo die Vektor-Hauptschleife des Orakels das
tut. Aufrufe von `fmin`/`fmax` laufen über `src/common/libm-fminmax.ts`. `poly_init` war
schon vor #336 fusioniert. Das Folgende ist Historie.

**Klasse.** clang arm64 kompiliert das Orakel-Binary mit `-ffp-contract=on` und fusioniert
ausgewählte Multiply-Add-Folgen zu einzelnen FMA-Instruktionen; die Portierung läuft auf
V8, das strikte IEEE-754-Rundung durchführt. Bei bitidentischen Eingaben weichen beide
bei dem Ausdruck, den der Compiler kontrahiert hat, um 1–2 ULP voneinander ab. Bekannt
waren zwei Fälle, an zwei verschiedenen Stellen, mit zwei verschiedenen
Verstärkungsmechanismen:

- **2646** — das ULP entstand in der Kubik-Lösung `points2coeff`/`solve3` von
  `Proutespline` und kippte direkt die Wurzelzahl des Spline-Fitters.
- **2620** — das ULP entstand in der Eckpunkt-Ausdehnungsschleife von `poly_init`
  (Knotengrößenbestimmung) und wurde nachgelagert von der originalgetreuen
  Ganzzahl-Abschneidung pro Relaxation in `ortho` zu einem kostengleichen Kippen eines
  Gleichstands im Labyrinth-Korridor verstärkt.

**Geschlossen: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Drei smode-Langkanten-Abschnitte (`edge2575`, `edge3905`,
`edge15467`) enden an einer Barrierenwand mit paralleler Tangente, sodass die
`splinefits`-Schnittkubik eine fast doppelte Wurzel hat. `points2coeff` baut diese
Kubik über katastrophale Auslöschung auf; das Orakel fusioniert `route.c:397-398` und
`solvers.c:43`, sodass die Portierung mit strikter IEEE-Rundung eine andere
`solve3`-Wurzelzahl, eine unechte Kreuzung und eine zusätzliche `a`-Halbierung erhielt
(maxΔ 42.09). Der frühere Schluss, dies sei nicht reduzierbar („Software-FMA-Emulation
im gesamten Spline-Fitter“, mit einer widerlegten Teilkorrektur), wurde widerlegt: Die
Kontraktionsstellen sind endlich und aufzählbar. Die Portierung bildet jetzt jede
Kontraktion in `points2coeff` (`route.c:397-398`), `splineintersectsline` (371-372,
374, 360-361, 383-384), `solve3` (`solvers.c:41, 43, 46`) und dem darin inlinierten
`solve2` (80, 85) nach, und `solve3`/`solve2`/`solve1` sind in die Form von C neu
portiert. Alle 42.432 aufgezeichneten `Proutespline`-Aufrufe von `2646` sind bitidentisch
mit dem Orakel (Journalzeile „T7 land“). Ursprüngliche Diagnose (für den Mechanismus
weiterhin gültig): `plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Betroffen (historisch):** `2620` (war structural-match, maxΔ 585; 423 Unterschiede an
24 Kantenpfaden + 22 Pfeilspitzen). **Am 2026-07-11 zu conformant kollabiert:** Die
originalgetreue Portierung des `sgraph`-Adjazenzpuffer-Überlaufs + der bidirektionalen
Einschließung `chancmpid` (siehe `.agent-notes/ortho-maze-circo-rca.md`) hat die
Abweichung beseitigt; der Akzeptanzeintrag ist entfernt, und dieser Abschnitt bleibt
als Dokumentation der Klasse A8 erhalten.

**Was abweicht.** Die `ortho`-Pipeline (`splines=ortho`) ist bei identischen Eingaben
byte-konform zu C — bewiesen durch Injektion der exakten Labyrinth-Eingabe von C
(Koordinaten, `xsize`/`ysize`) in die Ortho-Stufe der Portierung: 378/378 geroutete
Segmente kommen byte-identisch heraus, nichts in `src/ortho` ist also schuld. Die
eigentliche Abweichung ist 1–2 ULP in der *Eingabe* des Labyrinths: Knoten-`ysize` (und,
durch Akkumulation innerhalb des Rangs, `ND_coord.y`), berechnet in der
Polygon-Eckpunkt-Ausdehnungsschleife `poly_init` von C (`shapes.c`), die unter
`-ffp-contract=on` `R.x += sidelength*cosx` zu einem FMA fusioniert, das ~1 ULP größer
ist als die strikte IEEE-Arithmetik der Portierung (beide Seiten implementieren den
arithmetisch identischen Ausdruck). `2620` hat 173 Polygonknoten mit gebrochener Breite;
alle zeigen C ≥ Portierung um 1–2 ULP. Dieses ULP wird — nicht eingeführt, sondern —
verstärkt durch das Dijkstra-Relax von `ortho`, das seine laufende Distanz
originalgetreu je Schritt abschneidet (`sgraph.c:165`, in der Portierung als
`Math.trunc` gespiegelt) über Gewichte, die aus rohen Zellausdehnungen abgeleitet sind
(`maze.c:257`). Die um ein ULP verschobene Geometrie kippt einen kostengleichen
Korridor-Gleichstand bei 4 gerouteten Kanten (Pfade + ihre Pfeilspitzen); die
verbleibenden Unterschiede sind Folgewirkungen der Neunummerierung um ±1 Spur aus diesen
4 Kippvorgängen.

**Warum es damals akzeptiert wurde (durch ein kontrolliertes Experiment gezeigt; Historie).** Ein eigenständiges C-Harness, das nur `-ffp-contract` variiert hat,
reproduzierte beide Seiten am abweichenden Sechseck-Eckpunkt: `-ffp-contract=on` →
`310.29250168188713` (entspricht dem Orakel), `-ffp-contract=off` →
`310.29250168188707` (entspricht der Portierung), wobei die abweichende Operation auf
den Eckpunkt `i=3` eingegrenzt wurde (`R.x=-0.50000000000000011` fusioniert vs. `-0.5`
nicht fusioniert). Ein zweites Experiment mit Eingabe-Injektion (einzige Variable:
die Ortho-Eingabewerte) bestätigte den Verstärker: Gibt man dem eigenen `orthoEdges`
der Portierung das exakte `coord`/`xsize`/`ysize` von C, fallen alle 4
Korridor-Abweichungen auf 0 — der Ortho-Code hat keinen Fehler, er ist nur (wie das
eigene Labyrinth-Kosten-Routing von C) empfindlich gegenüber einer Verschiebung seiner
Eingabe um 1–2 ULP.
Damals wurde das als kompiliertes Artefakt akzeptiert; inzwischen fusioniert die
Portierung auch diese Stelle.
Vollständige Diagnose:
`plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Nachgebildete Ausnahme (nicht akzeptiert): `visibility.c:area2`.** Eine
Kontraktionsstelle wird bitgenau reproduziert statt akzeptiert: Das `area2` von
pathplan kompiliert zu `fnmul`+`fmadd` (exaktes erstes Produkt − gerundetes zweites),
sodass sein Vorzeichen nicht für jeden Punkt auf einem Segment 0 ist, nicht einmal für
einen Abfragepunkt, der bitgleich mit einem Segmentendpunkt ist.
`src/pathplan/visibility.ts` fusioniert dasselbe Produkt, und
`src/pathplan/triang.ts:area2Sign` nimmt das Vorzeichen: Die einfache Differenz
entscheidet dort, wo einfache und fusionierte Vorzeichen nachweislich übereinstimmen,
und der fusionierte Wert in den Fällen nahe null. Bis graphviz!5265 ([U12](#u12)) hieß
die Funktion `triang.c:ccw`, und `Pshortestpath` scheiterte, wenn dieses Vorzeichen
einen Endpunkt außerhalb jedes Dreiecks legte („destination point not in any
triangle“): `makeMultiSpline` fiel dann bei jedem zusammengelegten 2-Zyklus auf
einfaches Routing zurück. Seit [#450](https://github.com/knowvah/dot-engine/issues/450)
nimmt ein Endpunkt, der weniger als 1e-6 außerhalb liegt, auf beiden Seiten das nächste
Dreieck.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. libm-Trigonometrie um 1 ULP → Kippen des CDT-Gleichstands bei Kozirkularität (`circo`/`twopi`-Multispline) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Klasse.** `Math.sin`/`Math.cos` von V8 sind nicht bitidentisch mit `sin`/`cos` der
Apple-libm (bewiesen: 1-ULP-Unterschied bei `2π·4.5/8`, einem der acht
Eckwinkel des Ellipsen-Hindernisses). Auch die Rundung der Trigonometrie in V8 hängt von der CPU und der Node-Version ab: bei diesem Winkel liefern Node 22–26 auf arm64 den um 1 ULP abweichenden Wert, Node 26 auf x64 und Node 20 auf arm64 dagegen den korrekt gerundeten. Die Walks und RCAs in diesem Verzeichnis liefen neben dem Orakel auf dessen macOS-arm64-Host. Die Ecken des umschriebenen 8-Ecks von
`makeObstacle` erben dieses ULP, sodass sich die Eingabekoordinaten des
Dreiecks-Routers um ≤6e-14 von denen des Orakels unterscheiden. Symmetrische Layouts
(gleich große Knoten auf einem Rang/Ring) machen die Vierecke des Routers in reeller
Arithmetik **exakt kozirkular**, sodass das exakte Incircle-Prädikat auf Messers
Schneide sitzt: Das Eingabe-ULP kippt sein Vorzeichen, die Diagonale der Constrained
Delaunay kippt, und das Korridorpolygon, das im Orakel an `Pshortestpath` scheiterte
(„destination point not in any triangle“ → Fallback auf einfachen Spline), gelang in
der Portierung (oder umgekehrt). Die resultierenden Splines unterschieden sich um
~0.2–0.5pt. Seit graphviz!5265 ([U12](#u12)) scheitert ein Korridor nicht mehr, weil
eine Rundung einen Eckpunkt nach außen legt, diese Wirkung der Klasse ist also weg; eine
gekippte Diagonale kann weiterhin einen anderen Korridor wählen. Geschwister der (inzwischen geschlossenen) **A3**/**A8**: eine nicht reduzierbare
Gleitkomma-Portabilitätsbeschränkung unterhalb der C-Quelltextsemantik — ein Treffen
würde erfordern, die exakte `sin`/`cos`-Rundung der Apple-libm in JS zu reproduzieren.

**16.1-Neubasierung.** In der Geometrie des Multispline-Korridors fehlte die
FMA-Kontraktion von clang (Radikand der Ellipsenecke, `mkCtrlPts`, `DIST` =
sqrt(fmadd), das Skalarprodukt in `line_intersect`); `f66ac638` (`fix(neato): mirror fma
contraction in multispline routing geometry`) hat sie nachgebildet. twopi- und neato-`241_0`
— die diese Klasse dem kozirkularen Gleichstand unten zugeschrieben hatte — wurden
**conformant** (Akzeptanzen entfernt), und sfdp `42` hatte sich als völlig ohne
Gleichstand erwiesen (es ist A1-Drift, siehe
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). fdp-`241_0` wurde später **conformant**, nach einer zweiten Korrektur der Triangulation auf Seiten der Portierung (Reihenfolge der Flächenecken nach einem Kantentausch; siehe den fdp-Absatz unten). circo-`241_0` wurde **conformant** mit `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: V8s `Math.sin(9π/8)` liegt auf arm64 1 ULP neben dem korrekt gerundeten
libm-Wert, was eine Ecke jedes Ellipsen-Hindernisses verschob und den Korridor kippte
(Akzeptanz ausgemustert). Die Portierung liest jetzt alle neun Eckwerte aus einer Host-libm-Tabelle, sodass das Ergebnis nicht mehr vom `Math.sin` der Laufzeit abhängt. sfdp-`241_0` wurde von derselben Aufgabe neu diagnostiziert und
ist jetzt A1 (siehe den sfdp-Absatz unten).

**Betroffen:** `2343`, `2239`, `share-b29`, `windows-b29`
(twopi, je 1–2 Unterschiede bei Kanten-Label-Positionen — das libm-1-ULP entsteht in
der Einheitseckpunkt-Trigonometrie von `poly_init` (`hypot`/`atan2`/`sin`), setzt die
berechnete Höhe eines Knotens ein ULP jenseits der Mindestgrößen-Klammer, auf der das
Orakel exakt landet, und kaskadiert über `floor()` beim Laden des xlabel-R-Baums zu
einem einzelnen Kippen eines Label-Kandidaten. Eine Korrektur mit korrekt gerundetem
hypot wurde versucht und WIDERLEGT: Sie behob `2343`, verschlechterte aber `2168_3`,
dessen Achteck-Größenbestimmung durch denselben Aufruf läuft, bei dem der Wert des
Orakels NICHT der korrekt gerundete ist — keine deterministische hypot-Richtlinie
trifft das Orakel in beiden Fällen). `2168_1` gehörte ursprünglich zu dieser Klasse,
wurde aber konform, sobald die Portierung das fp-kontrahierte `ccw` des Orakels
nachbildete (pathplan `triang.ts`): Sein Korridor-Fehlschlag wurde von der
FMA-behafteten Zurückweisung von Eckpunkt-Endpunkten in `pointintri` bestimmt, die die
Portierung bitgenau reproduzierte, sodass der ULP-Gleichstand der CDT-Diagonale
dort nicht mehr auftrat. Seit graphviz!5265 ([U12](#u12)) scheitert der Korridor auf
keiner Seite, und `2168_1` entspricht nativ auf neato, circo, fdp und sfdp.

**Warum akzeptiert (Nicht-Reduzierbarkeit durch ein kontrolliertes Experiment
bewiesen).** Die CDT selbst ist entlastet: Das `mkSurface` der Portierung ist eine
originalgetreue Portierung der inkrementellen Einfügung von GTS 0.7.6 (`cdt.c`:
1→3-Teilung + rekursives `swap_if_in_circle`, Constraint-Kanten vorab angelegt und nicht
vertauschbar, Erzwingen der Constraints per `remove_intersected_*` +
`triangulate_polygon`), und ein eigenständiges C-Harness, das die **echte GTS-Bibliothek**
linkt und mit den bitgenauen Router-Eingaben der Portierung gespeist wurde, reproduziert
die Triangulation der Portierung Fläche für Fläche (2168_1: 22/22; 241_0: 185/185).
Eine Auswertung der Incircle-Determinante in exakten rationalen Zahlen auf den beiden
Eingabemengen bestätigt das Kippen des Vorzeichens (+1 mit den Eingaben der Portierung,
−1 mit denen des Orakels). Die verbleibende Variable — der 1-ULP-Trigonometrieunterschied
— wurde durch direkten Vergleich der Bitmuster von `Math.sin`/`sin` isoliert.

**Engine-Track-Akzeptanz (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> Die **xdot-Engine-Tracks** für twopi/circo
(`parity-twopi.json` / `parity-circo.json`, natives Orakel `dot -K <engine> -Txdot`,
`test/corpus/engine-walk.ts`, semantischer Draw-Op-Vergleich bei ±0.01 — siehe
`test/golden/compare-xdot.ts`) bringen denselben Mechanismus unabhängig vom oben
genannten SVG-Survey der dot-Engine zutage: twopi `2239` (1 Draw-Op-Unterschied — das
Kippen der Textposition des Kanten-Labels `_ldraw_`, dasselbe ULP der
Einheitseckpunkt-Trigonometrie von `poly_init`, das über die `floor()`-xlabel-R-Baum-Kette
kaskadiert; `2343`, `share-b29` und `windows-b29`, ursprünglich unter diesem Eintrag
akzeptiert, wurden am 2026-07-11 durch die originalgetreue fmadd-Kontraktion in
`polylineMidpoint` *behoben* — siehe den Absatz zur b29-Familie unten) und circo `241_0`
(41 Draw-Op-Unterschiede, Δ≈0.2pt am gerouteten Bezier der Kante `1->2` — dasselbe
Kippen des CDT-Diagonal-Korridors; Entscheidungsjournal, Eintrag vom 2026-07-10 „CDT
rewritten as faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed“; **ausgemustert 2026-10-23** — konform, seit die Portierung das `cos`/`sin` der
Host-libm für das Hindernis-8-Eck nimmt, siehe die 16.1-Neubasierung oben). Auf Engine-Track-Ebene akzeptiert über
`test/corpus/accepted-divergences-engines.json`, das `parity-report.ts` in
`PARITY-twopi.md`/`PARITY-circo.md` einbindet — dieselbe Verknüpfung, die `accepted.ts`
für das `PARITY-dot.md` des dot-Tracks vornimmt.

**circo `2475_2` und `2095_1` — kozirkularer Gleichstand bei `hypot` in
closestNode (behoben).** In einer Komponente mit 28 Knoten dieses Graphen mit
10762 Knoten wählt das `getRotation` von circo (`circpos.c:73-92`) per `hypot`
den dem Layoutursprung nächsten Blockknoten, um die Rotation des Unterblocks zu
bestimmen. Zwei kozirkulare Knoten sind praktisch gleich weit entfernt; das
korrekt gerundete `Math.hypot` von V8 und das `hypot` der Apple-libm runden
diese Distanz um 2 ULP unterschiedlich, was das strikte `<` kippt, einen anderen
Knoten auswählt und den Unterblock um ~20° dreht/spiegelt (18 Knoten bewegen
sich, max. 296.7pt; die übrigen 10744 Knoten sind bitidentisch, ebenso der
Blockbaum, die Kreisreihenfolge und jedes `centerAngle`). `2095_1` traf
denselben Gleichstand (2197 Draw-Op-Unterschiede, drei starre Blockrotationen).
Beide waren bis 2026-10-16 akzeptiert; seitdem verwendet die Suche nach dem
nächsten Knoten das bitexakte Modell von Apples `hypot` in der Portierung
(`src/common/libm-hypot.ts`), und beide sind konform. Eigenständige
Reproduktion: `.agent-notes/circo-2475-590-repro.dot`; vollständige
Ursachenanalyse: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP bei Radialkoordinaten, verstärkt durch den xlabel-R-Baum.**
(Verlauf seit graphviz 16.1.2: `2470` hat mit
[dem Überspringen des Renderns](#render-skip-16-1-2) alle Engine-Durchläufe
verlassen, und seine Registry-Einträge sind zurückgezogen. Das native `twopi`
rendert es weiterhin.)
2470 ist ein Graph mit 140 Kanten, dessen HTML-`<table>`-Kanten-Labels sich an fast
zusammenfallenden radialen Ankern häufen. In der neato-Familie werden Kanten-Labels
vom gierigen xlabel-Platzierer (`label/xlabels.c`) als externe Labels gesetzt, der über
einen nach Hilbert geordneten R-Baum die am wenigsten überlappende Kandidatenecke
wählt. Splines und Knotenkoordinaten der Portierung stimmen mit dem Orakel bis zur
Ausgabepräzision überein (null Spline-/Knoten-/bbox-Unterschiede selbst bei 1e-7),
aber das radiale `ND_coord.y` eines Knotens unterscheidet sich um ~2 ULP (Apple-libm
`sin`/`cos` vs. V8-`Math`) — weit unter der Konformitätslatte, überschreitet jedoch in
`objplpmks` die Grenze `floor(pos.y − sz.y/2)` bei genau 0 und kippt das R-Baum-Rechteck
dieses Objekts um eine Einheit. Die Änderung der Hilbert-Reihenfolge/Baumgruppierung
lässt `RTreeSearch` einen anderen Zweig beschneiden, sodass ca. 140 Labels jeweils zur
benachbarten Kandidatenecke springen (jeder Unterschied ein fester Schritt von
(+Breite, −Zeilenhöhe)). Platzierer, Objektreihenfolge, Rechteckrundung, `CombineRect`
(das die Min-Min-Eigenheit von C originalgetreu spiegelt) und der int32-Hilbert-Schlüssel
wurden jeweils als originalgetreu verifiziert; die Abweichung ist das vorgelagerte
ULP der Radialtrigonometrie, aus demselben Grund nicht reduzierbar wie bei twopi `1855`.
Akzeptiert 2026-07-11; vollständige Ursachenanalyse: `.agent-notes/twopi-2470-rca.md`
(die auch dokumentiert, dass das „Bestehen“ der ID am Morgen ein Artefakt eines
veralteten Orakel-Binarys war und keine Regression der Portierung).

**osage `1855` — Verschmierung der Hindernis-Eckpunkte durch fp-contract (osage, behoben).** Zu
unterscheiden vom radialen Spiegel-Eintrag von twopi `1855` oben: Bei osage sind die
Knotenmittelpunkte bitgenau gleich dem Orakel, und die 110 Draw-Op-Unterschiede sind
drei per Hindernis gerouteten Kanten, die auf der Spiegelseite einer Knotenreihe
platziert sind (X bitgenau, Y gespiegelt). Die Achteck-Hindernis-Eckpunkte aus
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) weichen um 3–4 ULP
von C ab, weil `-ffp-contract=on` von clang die `a·b±c`-Ketten in
`ellipse_tangent_slope`/`line_intersection` zu FMAs mit einfacher Rundung fusioniert,
während V8 jede Operation rundet: Die fusionierte Rundung von C lässt eine Gassenspalte
von Eckpunkt-x-Werten zu einem einzigen bitidentischen Double kollabieren (exakt
kollinear), die der Portierung teilt sie in zwei Werte mit 1 ULP Abstand. Das kippt den
Tangentialitätstest `clear()` der Sichtbarkeit — die Gasse ist nicht mehr blockiert —,
wodurch ca. 20 Sichtbarkeitskanten hinzukommen, und Dijkstra löst den
Homotopie-Gleichstand oben/unten zur Spiegelseite hin auf. Kontrolliertes Experiment:
Die Injektion der exakten Hindernis-Koordinaten von C in die ansonsten unberührte
Portierung ergibt **null** abweichende Kanten und entlastet damit die gesamte Kette aus
Legal-Arrangement, Sichtbarkeit, Dijkstra und Spline vollständig; die Injektion allein
von `cos`/`sin` aus der libm von C bewirkt nichts. Akzeptiert 2026-07-11; vollständige
Ursachenanalyse: `.agent-notes/osage-spline-family-rca.md`. Behoben durch
`af7e291b`, das die fusionierten Multiply-Adds des Orakels modelliert: Im Durchlauf
vom 2026-12-16 besteht osage `1855` auf xdot, json und plain, daher sind seine
Einträge für Engines, json und plain entfernt. Derselbe Durchlauf entfernt die
json-Einträge für fdp `2183`, `56` und `graphs-viewport`, die jetzt konform sind.

**b29-Familie (twopi, behoben).** Die vier b29-Varianten teilten eine Messerschneide:
Das Kanten-Label `EqmtTyp` (`Node14732->Node14731`) saß auf einem exakten Gleichstand
der Seitenwahl von placeLabels, dessen Ergebnis von einer 1-ULP-Drift des twopi-Layouts
der umgebenden Objekte abhing. Mit der originalgetreuen fmadd-Kontraktion in
`polylineMidpoint` (Korrektur der states-Familie, 2026-07-11) wurde der Label-Anker der
Portierung bitidentisch mit dem des Orakels, und doch wurde der Gleichstand bei zwei der
vier Varianten (`graphs-b29`, `linux.i386-b29`) weiterhin entgegengesetzt aufgelöst,
während die anderen beiden (`share-b29`, `windows-b29`) konform waren — und die
akzeptierte A9-Label-Abweichung von `2343` ist vollständig verschwunden. Schranke: 1
Draw-Op, Δ12pt beim Label-y. Am 2026-10-20 wurde jede Bezier-Auswertung in der
Portierung auf ein einziges verschmolzenes `bezier()` umgestellt, da clang das `Bezier`
von graphviz kontrahiert (`e37e72f0`). Das beseitigte die vorgelagerte Drift:
`graphs-b29` und `linux.i386-b29` sind nun ebenfalls konform, und ihre Akzeptanzen sind
aufgehoben. Vollständige Ursachenanalyse: `.agent-notes/twopi-states-rca.md`.

Dieselbe Messerschneide von placeLabels trat im **osage**-Track auf (akzeptiert
2026-07-11, vollständige Ursachenanalyse: `.agent-notes/osage-small-tail-rca.md`):
`linux.i386-b29` und `share-b29` (je 2 Draw-Op-Unterschiede — der x-Anker eines
Kanten-Labels landet bei 878.28 statt 841.06, symmetrisch um den bitidentischen
Spline-Mittelpunkt 859.67 platziert, also ±die halbe Label-Breite; die beiden Varianten
spiegeln einander) und `1652` (2 Draw-Op-Unterschiede — zwei Kanten kippen je einen
Label-Anker um einen identischen Mittelpunkt, eine in x und eine in y, bei
bitidentischen Splines und Pfeilspitzen; das Orakel rendert vollständig, es handelt sich
also nicht um den bekannten Flake des nativen Timeouts). In jedem Fall war die
Kantengeometrie bitgenau, und nur der Gleichstand der Label-Seitenwahl wurde bei um 1
ULP abgedrifteter Umgebung entgegengesetzt aufgelöst. Das verschmolzene `bezier()` vom
2026-10-20 (`e37e72f0`) beseitigte auch diese Drift: Alle drei sind nun konform, ebenso
das nicht akzeptierte osage-`2371`, und ihre Akzeptanzen sind aufgehoben.

Der osage-Track führt das `polypoly`-Tripel (`graphs-polypoly`, `share-polypoly`,
`windows-polypoly`; akzeptiert 2026-07-11, vollständige Ursachenanalyse in
`.agent-notes/patchwork-tail-rca.md`): Die einzige abweichende Operation ist das blanke
transzendente `cos(π+θ)` an einem Eckpunkt eines verzerrten Vierecks mit Orientierung
180 — `Math.cos` von V8 ist korrekt gerundet, während `cos` der Apple-libm einen
argumentabhängigen Fehler von ±1 ULP trägt (nur unter libm ist also `|cos(π+θ)| ≠
|cos(θ)|`); das 1-ULP-Knotengrößen-Delta fließt in `GRID`/`ceil` von pack, kippt einen
Umfangs-Gleichstand, und das qsort platziert zwei Komponenten in die Packzellen der
jeweils anderen — ein starrer Austausch ganzer Knoten ohne Form- oder Routingfehler. Keine
deterministische Umschreibung kann eine nicht korrekt gerundete transzendente
libm-Funktion reproduzieren, die klassische A9-Gestalt.

Derselbe Mechanismus wurde am 2026-07-28 am größeren Geschwister
`tree-graphs-directed-polypoly` bestätigt (`graphs/directed/polypoly.gv`, neu im
905-Item-Universum; 112 Draw-Op-Unterschiede, nur osage). Die abweichende Operation ist
dieselbe 1-ULP-Stelle `cos(π+θ)` an Knoten `9004` — die `bb.x`-Werte von C und der
Portierung stimmen byteweise mit der ursprünglichen Ursachenanalyse überein —, aber bei
dieser Eingabe mit 76 Knoten läuft die Ausbreitung stattdessen über `arrayRects` von
osage: `acmpf` sortiert Packzellen nach der rohen Summe `width+height`, und die um 1 ULP
zu hohe Breite aus libm lässt `9004` strikt vor seinen rotierten Geschwistern
`9000/9002/9006` einsortieren, während der korrekt gerundete Wert von V8 einen exakten
4-fachen Gleichstand lässt, den das nicht stabile qsort anders ordnet — andere
zeilenweise angeordnete Zellen, ein Tausch `9002`/`9006` und eine
Spaltenbreiten-`fmax`-Kaskade, die 8 Nachbarn in x verschiebt. Gibt man dem eigenen
`arrayRects` der Portierung die Knotengrößen von C gegenüber den Knotengrößen der
Portierung, so reproduziert das die 10 verschobenen Knoten des Sweeps mit
byteweise übereinstimmenden x-Deltas und schließt die Kausalkette.

Zwei weitere Instanzen auf Engine-Track-Ebene wurden am 2026-07-11 in ihrer Ursache
geklärt und akzeptiert (vollständige Ursachenanalyse: `.agent-notes/circo-edge-tail-rca.md`):
twopi `241_0` (6 Draw-Op-Unterschiede, damals demselben kozirkularen CDT-Incircle-Gleichstand
zugeschrieben wie der circo-Eintrag oben; **mit graphviz 16.1 zurückgezogen** — es ist seit
`f66ac638` conformant, das Kippen des Korridors zwischen 14 und 8 Punkten war also die
nicht nachgebildete FMA-Kontraktion, kein Gleichstand) und circo `windows-tree` (10
Draw-Op-Unterschiede an einer Fächerkante — die
Platzierungstrigonometrie von circo setzt `node2.y` genau ein ULP über `node8.y` um den
exakt symmetrischen Wert 18.0, und die dyna-Head-Port-Wahl von `closestSide` kippt bei
diesem exakten Gleichstand zwischen TOP/BOTTOM; Knotenpositionen und Boxen sind sonst
bitidentisch mit dem Orakel; **ausgemustert 2026-10-18** — konform, seit DIST2 der Portierung die fusionierte Form von clang verwendet, die diesen exakten Gleichstand wie C entscheidet).

**sfdp-Engine-Track — `241_0` (umklassifiziert A9 → A1, 2026-10-23; entfernt
2026-12-24).** Seit graphviz!5265 ([U12](#u12),
[#450](https://github.com/knowvah/dot-engine/issues/450)) hat es keinen Unterschied über
0.01 pt mehr: Die Drift unten ist weiterhin da und bewegt nur die letzten Stellen, weil
jetzt beide Seiten jeden Korridor des Graphen führen (nativ nimmt vier Endpunkte durch
den neuen Zweig). Der Rest dieses Absatzes ist Historie.
<a id="a9-sfdp-fp-ties"></a> Der xdot-Engine-Track von sfdp (`parity-sfdp.json`, nativ
`dot -Ksfdp -Txdot`, ±0.5) führte `241_0` hier als kozirkularen CDT-Incircle-Gleichstand.
`fix(T28)` hat es mit einem instrumentierten nativen sfdp neu diagnostiziert:

- `241_0` — 7 Draw-Op-Unterschiede an Kante 1->2 (`ptCount 8 vs 20`). Das Layout driftet
  ab dem ersten abstoßenden Kraftterm, in dem die macOS-libm `pow(dist, 2)` 1 ULP unter
  der korrekten Rundung liefert (gröbste Ebene, Iteration 22; siehe den Eintrag zum
  Host-libm-`pow` unter den Lücken in der Layout-Treue), und adaptive Abkühlung verstärkt
  das zu Messerschneiden-Positionen, auf denen Kante 1->2 anders geroutet wird. Das
  Injizieren nativer `pow`-Werte macht jede Trace-Zeile und das finale xdot identisch.
  Der bei injizierten Positionen beobachtete Routing-Rest war teils ein
  Injection-Artefakt und teils V8s `Math.sin(9π/8)` (auf arm64 1 ULP daneben) im Hindernis-8-Eck, das die
  Portierung jetzt aus der Host-libm nimmt (die Korrektur, die auch circo `241_0`
  conformant machte). Was blieb, war A1-Drift.

> **sfdp `42` von A9 auf A1-drift umklassifiziert (graphviz-16.1-Sync).** Es war hier
> als CDT-/libm-Incircle-Gleichstand geführt. Die Mission fand etwas anderes
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): Das frühere Kippen des
> Korridors war ein portierungsseitiger FMA-Fehler in der Geometrie des
> Multispline-Korridors, behoben durch `f66ac638` (`fix(neato): mirror fma contraction in
> multispline routing geometry`); mit injizierten nativen Positionen reproduziert die
> Portierung jetzt das native xdot exakt. Der verbleibende Rest (Knotenversätze
> 0.06-0.65 pt) ist iterative Drift, ausgelöst durch eine 1-ULP-Abweichung zwischen
> `pow(dist, 2)` der Apple-libm und dem ARM-`pow` der Portierung auf der gröbsten Ebene,
> verstärkt durch die feineren Ebenen — A1 (siehe
> [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` von A9 auf A1-drift umklassifiziert (2026-07-22).** Sie war zuvor hier als
> „das hypot-Geschwister“ geführt (Drift unter 0.7pt an den Kanten eines Knotens mit
> leerem Namen `""->"4"`). Dieser Rest war ein **Harness-Artefakt**: Der reguläre
> Ausdruck `GVTS_POS` des Attributions-Injektors verlangte ≥1 Namenszeichen, sodass der
> Knoten mit dem Namen `""` nie injiziert wurde und seine beiden inzidenten Kanten
> mitzog. Nachdem der Injektor so korrigiert wurde, dass er leere Namen trifft
> (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), injiziert sich sfdp `2095` auf **0 Rest**
> — reine Kräfte-Drift, abgedeckt von der berechneten Klasse A1-drift, kein
> Routing-FP-Gleichstand. Sein Einzel-Accept wurde aus
> `accepted-divergences-engines.json` entfernt. (Gleicher Befund wie bei fdp `2095`
> unten.)

**Frisches kontrolliertes Experiment (2026-07-21).** Eine Sonde für natives vs. V8-`hypot`
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): Das Kompilieren des
`hypot` der System-C-Bibliothek und der Vergleich mit Node-`Math.hypot` an
repräsentativen Abweichungseingaben flacher Kanten zeigt eine 1-ULP-Abweichung bei 2 von 6
(Δ 7.1e-15 und 5.7e-14) — die Messerschneide der Teilungsschwelle, die die
Unterteilungszahl kippt. Nicht reduzierbar: Kein portables hypot reproduziert die
Apple-libm (der Präzedenzfall `arm-pow.ts` für dieselbe Grenze). `sfdp.241_0`, einst unter dieser Klasse akzeptiert,
war seit T28 A1-drift und ist entfernt (siehe oben). `sfdp.42` gehört
**nicht** zu dieser Klasse: Sein Registereintrag ist A1 (`comparisons/sfdp-42.md`), und die
Sonde oben hat ihn nicht erklärt.

Der xdot-Engine-Track von **fdp** (`parity-fdp.json`, nativ `dot -Kfdp -Txdot`, ±0.5)
zeigte früher denselben Graphen `241_0` wie diese Klasse: Mit injizierten exakten
Positionen des Orakels vor dem Routing blieben 11 numerische
`unfilled_bezier`-Unterschiede an einer Kante (`0->1#0`, maxΔ 3.39pt), und sie
wurden dem kozirkularen Incircle-Gleichstand zugeschrieben. Diese Zuschreibung war
falsch. `fix(T9): start swapped cdt faces at the new diagonal as gts does` (2026-10-22) fand eine
Fehlportierung auf Seiten der Portierung: GTS `swap_if_in_circle` baut seine beiden neuen
Flächen als `gts_face_new(en, e5, e2)` und `gts_face_new(en, e3, e4)`
(`cdt.c:509-511`), und `gts_triangle_vertices` liest eine Fläche aus ihrer
Kantenreihenfolge, sodass nativ (v3, v4, v2) und (v4, v3, v1) aufgeführt werden;
die Portierung speicherte beide um eins rotiert, und `triCenter` des
Multispline-Routers summierte die Ecken in dieser Reihenfolge. Mit korrigierter
Reihenfolge stimmt fdp `241_0` auf jedem Track mit nativ überein (xdot besteht,
json conformant, plain und stderr gleich), und die zugehörigen Einträge in
`accepted-divergences-engines.json` und `accepted-divergences-json.json` sind
entfernt. `2095` von fdp ist dagegen **A1-drift,
nicht A9**: Die Injektion des einen Knotens mit leerem Namen (nachdem der
Attributions-Injektor so korrigiert wurde, dass er Knoten mit dem Namen `""` trifft)
lässt seinen Rest auf null kollabieren — der frühere „A9-Tail“ war der nicht injizierte
leere Knoten, der seine inzidenten Kanten mitzog. Das Accept von sfdp `2095` war derselbe
blinde Fleck — eine frische Neuerzeugung der sfdp-Attribution (2026-07-22) mit dem
korrigierten Injektor bestätigte, dass es sich ebenfalls auf 0 injiziert, und sein Accept
wurde entfernt (siehe den Hinweis `2095 reclassified` oben).

**sfdp `2168_3` — Apple-libm-`sin` 1 ULP in `poly_init` (gelöst am 2026-12-24).** Seit graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)) führen beide Seiten die Kante und geben nichts aus, und das xdot ist byte-gleich; der `sin`-Unterschied ist noch da und ändert keine Ausgabe. Der Rest dieses Absatzes ist Historie. **Betroffen:** sfdp `2168_3` (nur stderr: der Port gibt eine zusätzliche `Pshortestpath`-Warnung aus; der xdot-Engine-Track-Lauf besteht, weil beide Seiten auf gerade Linien zurückfallen). **Was abweicht:** `shapes.c:2329` berechnet `temp = GAP / sin(gamma)` (Port `src/common/poly-sizing.ts:379`); für gamma = 1.0092081171617377 liefert macOS-libm 0.8464104077694533, V8 den korrekt gerundeten Wert 0.8464104077694532 (1 ULP). Die Differenz erreicht den Multispline-Router (`neatosplines.c:428,444` → `multispline.c:598`) als Router-Punkt 10/18, y 28.391789367446776 gegenüber …78; das kozirkulare Trapez (Punkte 9, 10, 15, 16) wird dann mit einer anderen Delaunay-Diagonale trianguliert, sodass das Korridorpolygon von Kante 1 abweicht und `Pshortestpath` auf dem Polygon des Ports fehlschlägt. **Warum akzeptiert:** Ein kontrolliertes Experiment, das nur diesen `sin`-Wert einspeist, macht stderr, Dreiecke, Polygone und xdot identisch zum Original (`atan2` allein nicht); die sfdp-Positionen sind bitgleich, und das Incircle-Prädikat, pathplan, das `makeObstacle`-hypot und die Reihenfolge der Outline-Ring-Arithmetik wurden ausgeschlossen. Eine Übereinstimmung erfordert ein bitgenaues Modell von Apples `sin`, dessen Quelltext nicht öffentlich ist; kein portabler Code kann es reproduzieren (dieselbe Grenze wie beim Präzedenzfall `arm-pow.ts`). **Nachweis:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), Zeile 2026-10-20 T13.

---

### A10. Größenlimit der V8-`Map` beim Polyomino-Packing (`2784`, fünf Pack-basierte Engines) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Stand bei graphviz 16.1.3: aktiv, aber seit 2026-12-25 aus den Durchläufen und ohne
Einträge** (letzter Absatz dieses Abschnitts). 16.1.3 sättigt die Seitengröße
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), und die Portierung ebenso, daher sind `2783`
und `2784` im `dot`-Survey conformant. Die Grenze selbst ist unverändert. Die
Portierung wirft `Map maximum size exceeded` bei beiden IDs, auf allen fünf Engines, in
xdot, `json` und Imagemap (30 von 30 Läufen, 2026-12-14). Das gepatchte 16.1.3-Orakel
läuft durch: Bei `2783` mit `circo` gibt es Schritt 2147483647 und 2.011.656.764 Zellen
aus, dieselben Zahlen, die die Portierung erreicht, bei 68,4 GB resident (2026-12-15).

Der Rest dieses Abschnitts beschreibt graphviz 16.1.2.

**Betroffen:** `2784` und `2783` auf `circo`, `twopi`, `neato`, `fdp` und `sfdp`. Die
Portierung wirft in den xdot-, `json`- und Imagemap-Durchläufen aller fünf Engines. In
den `plain`-Durchläufen wird das native Orakel selbst nicht innerhalb des
300-s-Budgets des Durchlaufs fertig, daher sind diese Zeilen Orakelfehler (`2783` auf
`sfdp` `plain-ext` ist die Ausnahme: Nativ wird fertig, und die Portierung wirft).
Nativ braucht 180 bis 410 s für diese Eingaben, sodass eine `json`- oder Imagemap-Zeile
auf einer belasteten Maschine auch als Orakelfehler erscheinen kann. Auf `dot`,
`osage` und `patchwork` bestehen beide.

`2783` hat dieselbe Form wie `2784` und kam bei graphviz 16.1.2 in die Durchläufe. Bei
16.1.2 hatten seine 15 port-error-Zeilen keinen Registereintrag, daher zeigten die
Dashboards sie als nicht akzeptierte Portierungsfehler, ebenso die `json`-Zeilen von
`2784` auf `twopi`, `neato`, `fdp` und `sfdp`. Von `1ac8efd5` bis zu den obigen
16.1.3-Einträgen hatte keine der 30 Zeilen einen.

**Was passiert.** `lib/pack/pack.c` hält die Zellen, die eine Komponente belegt, in
einem `PointSet` fest. Für `2784` (ein einzelner, 3e16 pt hoher Knoten,
`splines="ortho"`) braucht die originalgetreue ganzzahlige `step`-/Platzierungsarithmetik
2.011.656.764 Zellen; nativ 16.1.0 ist nach 482 s mit 67,3 GB resident (101 GB Spitze)
fertig. Das `PointSet` der Portierung ist eine JavaScript-`Map`, die V8 auf 2^24
Einträge begrenzt, daher wirft sie `Map maximum size exceeded`.

**Warum akzeptiert.** Eine Laufzeitgrenze unterhalb des Codes, keine Logiklücke; die
Ursache ist die originalgetreue Arithmetik von `97fcccd8` (davor berechnete die
Portierung ein kleines, falsches Layout und erreichte die Grenze nie). Das akzeptierte
Ergebnis ist ein geworfener Fehler statt eines `diverged`-Urteils, daher haben bis zum
2026-12-26 die Einträge in `accepted-divergences-engines.json`,
`accepted-divergences-json.json` und `accepted-divergences-map.json`
`verdict: "port-error"` mit `errIncludes: "Map maximum size exceeded"` deklariert.
Belege:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Seit 2026-12-25 aus den Durchläufen ausgeschlossen.** Beide IDs stehen für diese fünf
Engines in `test/corpus/engine-exclusions.json`: Nativ braucht jedes Mal Minuten und
etwa 65 GB, um diese Grenze zu bestätigen. Ihre Registereinträge sind entfernt. Ein
anderer Fehlschlag bei diesen IDs würde in den Durchläufen nicht mehr auftauchen.

### A11. GTS-Delaunay-Flächenreihenfolge bei degenerierter Eingabe — GESCHLOSSEN {#a11-gts-delaunay-face-order-on-degenerate-input}

Geschlossen durch [U13](#u13): Das Orakel trianguliert ohne GTS und gibt seine Flächen
in einer festen Reihenfolge aus, der die Portierung folgt
([#433](https://github.com/knowvah/dot-engine/issues/433)). GTS nummerierte die Flächen
in der Reihenfolge einer Tabelle mit Zeigern als Schlüssel, sodass sich die eigene
Reihenfolge von nativ von Lauf zu Lauf änderte: 60 Läufe auf einer degenerierten
Eingabe ergaben 22 Ausgaben. `test/triangulation/oracle.test.ts` vergleicht die Flächen
mit denen von C, in Reihenfolge.

### A12. Kein Präfix `<stdin>: ` bei Lexer-Fehlern {#a12-no-stdin-prefix-on-lexer-errors}

**Betroffen:** Vom Lexer (`aagerror`) auf stderr gemeldete DOT-Syntaxfehler.

**Was abweicht.** Die native `dot`-CLI gibt beim Lesen der Standardeingabe `<stdin>: syntax error in line N …` aus; die Portierung gibt dieselbe Meldung ohne das Präfix `<stdin>: ` aus.

**Warum akzeptiert.** `aagerror` (`lib/cgraph/scan.l:157`) fügt `InputFile: ` nur hinzu, wenn `InputFile` gesetzt ist. Die CLI setzt es beim Lesen der Standardeingabe auf `<stdin>`; der Bibliothekseinstieg `agmemread`, den die Portierung spiegelt, lässt es ungesetzt und gibt kein Präfix aus. Die Portierung hat keine CLI, also gibt es kein `InputFile` zu melden. Die stderr-Sonde normalisiert das Präfix beim Vergleich.

### A13. Freigegebene Füllfarbe im `_background`-Replay (svg) — GESCHLOSSEN {#a13-freed-fill-in-the-background-replay}

graphviz 16.1.3 gibt die Stoppfarben eines Verlaufs-`bgcolor` erst frei, nachdem
`emit_xdot` die Zeichenoperationen des Graphen wiedergegeben hat, nicht vorher
(Upstream-Issue [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Eine
Operation ohne eigene Füllfarbe gibt jetzt auch in der nativen Ausgabe die erste
Stoppfarbe des Verlaufs aus, wie es die Portierung schon immer tat.
`src/gvc/emit-xdot.test.ts` und `draw-replay-a13` vergleichen die beiden exakt.

### A14. Eine Hilfskante je Paar von Geschwister-Clustern (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Betroffen:** `2475_1` auf `dot`, ein Graph mit 5.711 Geschwister-Clustern. Unter dem Standard-Heap von V8 (4.192 MB auf dem Referenzrechner) endet das Rendern der Portierung mit `JavaScript heap out of memory`; der dot-Survey gibt deshalb dieser einen ID einen größeren Heap (`PORT_HEAP_MB` in `test/corpus/survey.ts`).

**Was geschieht.** `separate_subclust` (`lib/dotgen/position.c:454`) fügt dem Constraint-Graphen der x-Koordinate für jedes Paar von Geschwister-Clustern, deren `rank`-Bereiche sich überlappen, eine Hilfskante hinzu, und alle bleiben bis `remove_aux_edges` alloziert. In `2475_1` überlappt jedes Paar: 16.304.905 Kanten. Das native 16.1.0 verbraucht für jede etwa 423 B und erreicht in der Spitze 8,41 GB resident. Die Portierung baut dieselben Kanten in derselben Reihenfolge (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Warum akzeptiert.** Das Wachstum ist das des C-Algorithmus selbst, quadratisch in der Zahl der Geschwister-Cluster, und schon die Spitze des nativen Laufs ist das Doppelte des Standard-Heaps von V8. Der eigene Anteil der Portierung ist beseitigt: Eine Hilfskante kostete zuvor 995 B, weil jede zusätzlich zwei `Port`-Objekte und eine leere Attribut-`Map` trug; jetzt kostet sie 458 B. In der Tabelle steht `cN` für die ersten N Cluster von `2475_1`, und jede Zelle nennt die Spitze des residenten Speichers und die Laufzeit.

| Eingabe | Cluster-Paare | Nativ 16.1.0 | Portierung vor der Korrektur | Portierung |
|---|---:|---|---|---|
| c400 | 79.800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319.600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1.279.200 | 844 MB, 35 s | 2.424 MB, 131 s | 1.621 MB, 131 s |
| `2475_1` | 16.304.905 | 8,41 GB, 1.412 s | `JavaScript heap out of memory` | 10,15 GB, 4.197 s, `conformant` |

Belege: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Farbzeichenketten in svg `fill=` und `stroke=` maskiert {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Betroffen:** svg-Ausgabe für eine Farbliste, deren erstes Element ein bekannter Farbname ist und deren spätere Elemente `"`, `&`, `<` oder `>` enthalten, an der Füllung eines Punktknotens oder der Füllung einer Pfeilspitze, zum Beispiel `fillcolor="red:\" onclick=\"x"`.

**Was abweicht.** Für svg behält ein bekannter Farbname die ganze Listenzeichenkette, und das native Graphviz schreibt sie roh in das Attribut (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`); das `"` beendet also das Attribut, und `onclick="x"` wird zu einem eigenen Attribut: `<ellipse fill="red:" onclick="x" …>`. Die Portierung maskiert die Zeichenkette als XML: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Die Textfüllung (`svg_textspan`) wird genauso maskiert. Eine Farbzeichenkette ohne diese vier Zeichen wird byteweise so geschrieben wie vom nativen Graphviz.

**Warum akzeptiert.** Das ist eine Sicherheitskorrektur, getroffen per Maintainer-Entscheid (#319, 2026-12-11) anstelle der ADR-0003-Regel, dass nur eine mitgeführte Upstream-Korrektur das Verhalten der Portierung ändern darf: Die native Ausgabe lässt nicht vertrauenswürdiges DOT Attribute, etwa Ereignishandler, zum SVG hinzufügen. Upstream-Issue: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` hält die maskierte Ausgabe für die Sonde `plans/issue-319-render-audit/harness/probes/review/color-sink.gv` fest.

### A16. Ein unvollständiges Zeichen am Ende einer xdot-Zeichenkette wird verworfen {#a16-partial-character-in-an-xdot-string}

**Betroffen:** xdot-Text, der von Hand oder von einem anderen Werkzeug geschrieben
wurde, wenn die Byteanzahl einer Zeichenkette innerhalb eines Mehrbyte-Zeichens endet.
Solcher Text kommt aus drei Quellen: `_background`, ein gespeichertes Zeichenattribut,
das `-Tjson` wieder einliest (zum Beispiel `_tldraw_`), und eines, das `getDrawOps`
liest, weil der Renderer es nicht ersetzt hat (zum Beispiel `_draw_` an einem
unsichtbaren Knoten). Graphviz schreibt nie eine solche Anzahl. Von keiner
Korpus-Eingabe ist bekannt, dass sie eine enthält.

**Was abweicht.** Die Zeichenkette endet beim letzten vollständigen Zeichen. Nativ
(`lib/xdot/xdot.c:parseString`) behält auch die ersten Bytes des nächsten, die kein
gültiges UTF-8 sind: `T 1 2 0 5 1 -ÿ` hat in der Portierung den Text `""` und nativ das
einzelne Byte `C3`. Eine Meldung, die die Zeichenkette nennt, ändert sich mit: Bei
`S 5 -bold中` warnt nativ, dass der Stil `bold` + `E4` nicht unterstützt wird, und die
Portierung liest den unterstützten Stil `bold` und gibt nichts aus. Die Anzahl der
Operationen und das Parse-Fehlerflag sind gleich: Beide halten an der Anzahl an und
verwerfen die Operationen danach, ohne Warnung.

**Warum akzeptiert.** Entscheidung des Maintainers zu
[#330](https://github.com/knowvah/dot-engine/issues/330): Der Operationsstrom folgt C,
und das unvollständige Zeichen wird verworfen. `src/xdot/parse-string-bytes.test.ts`
fixiert es gegen die Ausgabe von libxdot.

### A17. Topologisches Fischauge: endliche Positionen, wo C durch null teilt {#a17-topological-fisheye}

**Betroffen:** nur `@knowvah/dot-engine/topfish`, bei einem Graphen mit einem Knoten,
einem, dessen Knoten alle an einem Ort oder auf einer Linie liegen, oder einem mit so
vielen Knoten an einem Ort, dass eine ganze Nachbarschaft (bis zu 41 Elemente) keine
Ausdehnung hat.

**Was abweicht.** Das `rescale_layout_polar` von Smyrna
(`lib/topfish/rescale_layout.c`) teilt durch die Höhe des Layouts und durch die mittlere
Kantenlänge rund um jedes Element und liefert NaN oder unendlich, wenn eines davon 0
ist. Die Portierung liefert immer endliche Positionen innerhalb der Fläche. Sie zeigt
auch den Fokus als eigenes Element, wenn mehr als `fineNodes` Knoten darauf liegen, wo
C ihn zusammenführen kann. Vier Dinge haben keinen Einfluss darauf, welche Bilder
richtig sind, unterscheiden die der Portierung aber von einem bestimmten Lauf von
Smyrna: die Reihenfolge der Nachbarn (die von C folgt den Speicheradressen), die Wahl
zwischen zwei Diagonalen von Punkten auf einem Kreis, die Zufallszahlen (hier fest)
und die Fläche, die nicht auf ganze Zahlen abgeschnitten wird.

**Warum akzeptiert.** Ein Viewer kann keinen Knoten an NaN zeichnen.
[ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md)
führt jeden Unterschied mit seinem Grund auf. `test/topfish/oracle.test.ts` vergleicht
jeden Schritt mit dem von C und fixiert, für welche Graphen C keine endliche Position
liefert; `src/topfish/topfish.test.ts` prüft die der Portierung an denselben Graphen.

### A18. Überlappungsentfernung: die Delaunay-Kanten von Punkten auf einem Kreis — GESCHLOSSEN {#a18-delaunay-edges}

Geschlossen durch [U13](#u13): Das Orakel folgt jetzt denselben Regeln wie die
Portierung
([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)),
und alle 14 akzeptierten xdot-Zeilen bestehen, ebenso ihre `json`-, Imagemap- und
`plain`-Zeilen. Kein Eintrag ist übrig. Von 2026-12-23
([#430](https://github.com/knowvah/dot-engine/issues/430)) bis dahin nahm die Portierung
die Diagonale vom niedrigstnummerierten von vier Punkten auf einem Kreis, während nativ
die nahm, die GTS zufällig erreichte, und die Portierung behielt Kanten der konvexen
Hülle, die GTS ausließ. Die
[Vergleichsseite](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md)
bewahrt die Aufzeichnung auf.

---

## Mitgeführte Upstream-Korrekturen (U-Serie) {#u-series}

Das Konformitäts-Orakel ist graphviz 16.1.3 plus die Patches in
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
Die Korrektur zu U1 wurde nach dem Tag 16.1.3 upstream gemergt, als `e0c59b69a`
(graphviz 17.0.0). Der mitgeführte Patch ist jetzt dieser gemergte Commit, per
Cherry-pick auf den Tag 16.1.3 gesetzt.
Eine Zeile kommt erst in die U-Serie, wenn ihr Upstream-Merge-Request eingereicht ist
(ADR-0003, D2); ab dann wird der Patch mitgeführt, und die Portierung folgt der
C-Korrektur. Eine Korrektur, die nur als Fork-Branch oder Fork-Issue existiert, bleibt,
wo sie ist (zum Beispiel unter A15 oder Teil 10). Ein Eintrag der U-Serie ist kein
akzeptiertes Delta: Die Portierung und das gepatchte Orakel stimmen überein, und der
Patch entfällt, wenn die Korrektur ein Release erreicht, das wir fixieren.

U2 bis U4 wurden am 2026-12-12 vor der Portierung mitgeführt
([#374](https://github.com/knowvah/dot-engine/issues/374)). Die Portierung folgt U2 seit
[#376](https://github.com/knowvah/dot-engine/issues/376), U3 seit
[#377](https://github.com/knowvah/dot-engine/issues/377) und U4 seit
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Korrektur | Upstream (MR/Issue) | Patch | Status | Entfällt, wenn |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` in `-Tplain` und `-Tplain-ext` liest beim Ausgeben eines Labels, das nicht in Anführungszeichen stehen muss, keinen freigegebenen Speicher mehr ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | upstream gemergt (17.0.0), auf 16.1.3 mitgeführt | beim Wechsel der Fixierung auf ein Release, das `e0c59b69a` enthält |
| U2 {#u2} | Ein Knoten, der in einem Cluster und in einem Rankset liegt, verlässt den Cluster, egal welches der beiden in der Eingabe zuerst kommt, sodass Cluster und Ranksets nicht mehr verbunden werden: `rank.c:collapse_sets` führt die Ranksets vor den Clustern aus. Ändert 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 und 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | upstream gemergt, auf 16.1.3 mitgeführt; die Portierung folgt ihr seit [#376](https://github.com/knowvah/dot-engine/issues/376) | beim Wechsel der Fixierung auf ein Release, das die gemergte Korrektur enthält |
| U3 {#u3} | Eine Menge, die sowohl auf den ersten als auch auf den letzten Rang eingeschränkt ist, bleibt mit einer Warnung auf dem ersten, statt einen Zyklus zu erzeugen (`trouble in init_rank`): `rank.c:minmax_edges`. Auf dem ersten Rang liegt eine Menge als `min` oder `source`, auf dem letzten als `max` oder `sink`. Ändert 1328 und 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | upstream gemergt, auf 16.1.3 mitgeführt; die Portierung folgt ihr seit [#377](https://github.com/knowvah/dot-engine/issues/377) | beim Wechsel der Fixierung auf ein Release, das die gemergte Korrektur enthält |
| U4 {#u4} | `concentrate=true`: Köpfe zusammengeführter Kanten werden an ihrem eigenen Knoten zugeschnitten, wiederholte Kanten zu und von Clustern werden einmal gezeichnet, und Kanten zu verschiedenen Ports eines Knotens werden nicht mehr verworfen. Ändert 2764, 2764_1, 2765, 2765_1 und graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | upstream gemergt, auf 16.1.3 mitgeführt; die Portierung folgt ihr seit [#378](https://github.com/knowvah/dot-engine/issues/378) | beim Wechsel der Fixierung auf ein Release, das die gemergte Korrektur enthält |
| U5 {#u5} | neato gibt ein Polygon nicht mehr doppelt frei und verliert keinen Speicher mehr, wenn die Führung einer einzelnen Kante scheitert: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` ohne seine Erhöhung der Plugin-Revision, `842a7cf1f`, `54fcdfaab`) | upstream gemergt, auf 16.1.3 mitgeführt; nur Speicher, nichts zu portieren | beim Wechsel der Fixierung auf ein Release, das die gemergte Korrektur enthält |
| U6 {#u6} | `mode=hier` mit mehr Dimensionen als Knoten schreibt nicht mehr über die Richtungsvektoren hinaus: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | upstream gemergt, auf 16.1.3 mitgeführt; die Portierung folgt ihr | beim Wechsel der Fixierung auf ein Release, das die gemergte Korrektur enthält |
| U7 {#u7} | `mode=KK` mit `model=circuit` oder `model=mds` indiziert seine Matrizen nach Knoten-ID, nicht nach Folgenummer. `model=circuit` liefert jetzt auf einem zusammenhängenden Graphen ein Schaltkreis-Layout; davor warnte es immer und verwendete kürzeste Wege: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | upstream gemergt, auf 16.1.3 mitgeführt; die Portierung folgt ihr | beim Wechsel der Fixierung auf ein Release, das die gemergte Korrektur enthält |
| U8 {#u8} | fdp setzt die Zeiger auf abgeleitete Knoten zurück, wenn es den abgeleiteten Graphen freigibt, und gibt ihn frei, wenn das Layout eines Clusters scheitert: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | upstream gemergt, auf 16.1.3 mitgeführt; die Portierung setzt sie auch zurück, ohne Änderung der Ausgabe | beim Wechsel der Fixierung auf ein Release, das die gemergte Korrektur enthält |
| U9 {#u9} | `gvpack` hält seine Cluster-Klone aus den Eingabe-Records heraus und hält nur bei Fehlern an, nicht bei Warnungen | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | upstream gemergt, auf 16.1.3 mitgeführt; `gvpack` ist nicht portiert | beim Wechsel der Fixierung auf ein Release, das die gemergte Korrektur enthält |
| U10 {#u10} | `TB_balance` summiert Kantengewichte in 64 Bit: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | upstream gemergt, auf 16.1.3 mitgeführt; nichts zu portieren: Die Portierung addiert Gewichte als Doubles, die nicht überlaufen | beim Wechsel der Fixierung auf ein Release, das die gemergte Korrektur enthält |
| U11 {#u11} | Die Prism-Überlappungsentfernung hält zwei Knoten nur dann für überlappend, wenn sie es sind. Seit Graphviz 12.0.0 zählten beliebige zwei Knoten auf ähnlicher Höhe, wie weit auseinander sie auch waren, sodass prism sie auseinanderhielt und ein Layout mit Platz nicht schrumpfen konnte. Eine NaN-Position bringt den Sweep nicht mehr zum Absturz: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | eingereicht | ein Release, das sie enthält, ist fixiert |
| U12 {#u12} | Ein Kantenendpunkt, den ein Rundungsfehler knapp außerhalb des Routing-Polygons legt (weniger als 1e-6), lässt `Pshortestpath` nicht mehr scheitern: Das nächste Dreieck nimmt ihn auf. Davor verlor dot die Kante, und die anderen Engines zeichneten sie und alle parallelen Kanten auf einem Ausweichpfad: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` wird zu `area2`. Ändert graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record und tree-graphs-directed-structs auf dot sowie einige von 2168_1 bis 2168_4, 241_0, 241_1, 42 und tree-graphs-undirected-ngk10_4 auf circo, twopi, neato, fdp und sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | eingereicht; die Portierung folgt ihr seit [#450](https://github.com/knowvah/dot-engine/issues/450) | ein Release, das sie enthält, ist fixiert |
| U13 {#u13} | Die Delaunay-Triangulierung verwendet GTS nicht mehr. Sie ist exakt, nimmt die Diagonale vom niedrigstnummerierten der Punkte auf einem Kreis und liefert bei jedem Lauf dasselbe Ergebnis. Sie dient der Prism-Überlappungsentfernung, dem `smoothing` von sfdp und der Kantenführung um Hindernisse, wo andere Dreiecke eine andere Route ergeben können: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; neu `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Beendet A11 und A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` bis `0036` | eingereicht (die letzten drei als Entwürfe); die Portierung folgt ihr seit [#433](https://github.com/knowvah/dot-engine/issues/433) | ein Release, das sie enthält, ist fixiert |

**Verlauf zu U1.** Bis zum Patch 0001 war das freigegebene Label ein akzeptierter
Orakelfehler (Klasse A4, „canon() use-after-free“). `canon` (`lib/common/output.c`) gab
die per `agstrdup` kopierte Referenz frei, bevor es die Zeichenkette zurückgab, sodass
nativ für Text wie `\N` gefolgt von weiterem Text ein leeres oder unsinniges Label
ausgab. Die Portierung gab den richtigen Text aus. Das gepatchte Orakel gibt diesen Text
auch aus. Von den 64 akzeptierten `plain`-Einträgen, die darauf beruhten, sind 57
entfernt: jede ID auf jeder Engine außer `graphs-b56`. Die 7 `graphs-b56`-Einträge
blieben, mit neuem Grund: Nativ schreibt unter `charset=latin1` das rohe Latin-1-Byte
dieses Labels, und die Portierung gab UTF-8 aus. #207 hat auch diese 7 entfernt: Mit
Byte-Eingabe schreibt die Portierung dasselbe rohe Byte
([A5](#a5-invalid-input-bytes-encoding-representation)).
Upstream hat den Defekt an der Quelle behoben: Das gemergte `e0c59b69a` sorgt dafür,
dass `agstrcanon` (`lib/cgraph/write.c`) immer den Puffer des Aufrufers zurückgibt, und
bei 16.1.3 hat dieser Commit den ursprünglichen `output.c`-Patch ersetzt.

## Ausstehende Portierungen für 16.1.1 {#pending-16-1-1-ports}

Das Orakel ist von graphviz 16.1.0 auf 16.1.1 gewechselt ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Jede der folgenden Upstream-Änderungen rückt einige Ids von der Portierung ab, die dort noch 16.1.0 folgt, bis die Änderung portiert ist. Die Zahlen stammen aus der Klassifikation der Neubasierung (`plans/graphviz-16-1-1-rebaseline/classification/`), die jede Urteilsänderung zwischen den beiden Orakeln auf eine Ursache zurückführte. Das sind keine akzeptierten Abweichungen: Jede ist offene Arbeit im zugehörigen Issue.

| Issue | Upstream-Änderung | Ids, die sich bei 16.1.1 verschoben haben | Engines |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` überspringt einen Rang, dessen eingehende flache Kanten eingeschränkt sind | 34 Survey-Ids conformant → diverged (23) oder structural-match (11), darunter `2368` und `2592`; `2854_1` und `2855` hängen nativ nicht mehr und sind jetzt conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` und 10 `pt-issue-*` Fixtures (`test/golden/known-failing.json`) | `dot`; die 34 Ids verlassen auch jeden Engine-Durchlauf, der die conformant-Ids des Surveys nimmt |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | ortho-Segmentpermutation aus libc `rand()` | 6: circo `1658` (jetzt ein Orakelfehler), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` schreibt Kanten nach den Knoten eines Körpers, in Erzeugungsreihenfolge | 2: `1514`, `1581` | `-Tdot`, `-Txdot` Ausgabe |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | das Layout scheitern lassen, wenn eine Hilfskante zu lang ist | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` zählt beschriftete nicht benachbarte `other`-Kanten für den Abomination-Rang | 1: `2723` (nativ stürzte bei 16.1.0 ab; jetzt endet es mit Exit 1 und einem SVG, das die Portierung noch nicht erzeugt) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | einen Pfad ablehnen, dessen Boxen alle entartet sind | 1: `2778` (gleiches Muster wie `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | das undokumentierte Attribut `compact` wird entfernt | keine Korpus-Id; Goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | der Rest der Verhaltensänderungen von 16.1.1 | keine im Korpus oder in den Goldens | — |

Eingaben, die jede Änderung erreichen, werden in [#148](https://github.com/knowvah/dot-engine/issues/148) verfolgt.

**Stand bei graphviz 16.1.2:** Jedes Issue in dieser Tabelle ist geschlossen und seine Änderung portiert. Die Tabelle bleibt als Verlauf erhalten. Die 34 Ids von #158, die 4 von #160, `2783` (#164) und 14 Eingaben, die 16.1.1 hinzufügte, sind auf `dot` wieder conformant und zurück in jedem Durchlauf.

## Portierungen für 16.1.2 {#pending-16-1-2-ports}

Das Orakel ist von graphviz 16.1.1 auf 16.1.2 gewechselt
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
Die Klassifikation der Neubasierung (`plans/graphviz-16-1-2-rebaseline/classification/`)
führte jedes Ergebnis, das sich geändert hat, auf eine Ursache zurück. Nur zwei
Upstream-Änderungen verschieben ein Korpus-Ergebnis: das Überspringen des Renderns, im
nächsten Abschnitt beschrieben, und die `mapc`-Änderung. Keine ist eine akzeptierte
Abweichung. Die `mapc`-Änderung ist portiert
([#303](https://github.com/knowvah/dot-engine/issues/303)): `mapc` schlägt den Namen
eines Kantenendpunkts jetzt in der Cluster-Zuordnung nach und behält den Cluster, wenn
`is_a_cluster` zutrifft, sodass ein Endpunkt, der einen Cluster mit `cluster=true` oder
in abweichender Groß-/Kleinschreibung nennt, zu einer Cluster-Kante wird, wie in nativ.
Ihre eine Korpus-ID, fdp `2717` (nativ stürzte bei 16.1.1 ab und rendert bei 16.1.2),
hatte einen zusätzlichen Knoten `domestic_cats`; sie entspricht jetzt dem
Mehrheitslayout von nativ bei svg, xdot, `-Tdot`, `plain` und `json`, und die Imagemap
war bereits conformant. Das `2717` von nativ ist nichtdeterministisch: Über 20 Ziehungen
je Format liefert es eines von zwei Layouts, das Mehrheitslayout in 13 (`plain`) bis 18
(`json`) davon (`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). Das
Überspringen des Renderns ist nicht portiert
([#299](https://github.com/knowvah/dot-engine/issues/299)): Die Portierung behält das
Verhalten von libgvc bei und rendert nach einem Layoutfehler. Ihre 26
`dot`-Survey-IDs und 5 Engine-IDs sind Orakelfehler, und ihre 3 Goldens behalten ihre
Referenz von 16.1.1; siehe [Überspringen des Renderns bei 16.1.2](#render-skip-16-1-2).

Graphviz 16.1.2 fügt sieben Eingaben hinzu.
[#298](https://github.com/knowvah/dot-engine/issues/298) hat sechs davon ins Korpus
aufgenommen: `2745`, `2762`, `2762_1`, `2764`, `2764_1` und `2870_3`. `2762`,
`2762_1`, `2764` und `2764_1` sind conformant bei svg, xdot, `-Tdot`, `plain`, `json`
und der Imagemap; `2745` war ein übersprungenes Rendern, bis das gepatchte Orakel
graphviz!5211 übernahm ([U3](#u3)). `2764` und `2764_1` sind die Upstream-Eingaben für
den Ausweichweg von `conc_slope`, wenn ein Knoten keine ein- oder ausgehenden Kanten
hat, den [#301](https://github.com/knowvah/dot-engine/issues/301) portiert hat: Bei
diesen zwei Eingaben schränkte die Portierung dann die Endsteigung einer Kante ein, wie
16.1.2 es tut, und die Zeichnung war dieselbe, weil das Stück der Route, das diese
Steigung formt, innerhalb des Kopfknotens liegt. Auf den 21 Eingaben des Korpus mit
`concentrate=true` (126 Zeilen aus ID und Format auf `dot`), diese eingeschlossen,
änderte sich damals keine Ausgabe. Seit graphviz!5212 ([U4](#u4)) wird die wiederholte
Kante, die den Ausweichweg erreichte, nicht mehr geführt, sodass keine der beiden
Eingaben ihn noch erreicht. `2870_3` warf in der Portierung, bis
[#300](https://github.com/knowvah/dot-engine/issues/300) die Änderung portierte, die es
in nativ behob (`flat_edges` überspringt Selbstschleifen im `other`-Scan, sodass eine
beschriftete Schleife auf Rang 0 keinen leeren Rang mehr hinzufügt); es ist jetzt
conformant in denselben sechs Formaten. Die siebte, `2760`, war als `oracle-crash` in
Quarantäne: Das native 16.1.2 stirbt daran mit einem Segmentation Fault, und Upstream
markiert seinen Test als erwarteten Fehlschlag. Das gepatchte 16.1.3-Orakel rendert es
([U2](#u2)), und die Portierung entspricht ihm in denselben sechs Formaten seit
[#376](https://github.com/knowvah/dot-engine/issues/376), daher hat
[#357](https://github.com/knowvah/dot-engine/issues/357) es zugelassen. Das unveränderte
16.1.3 stirbt daran weiterhin mit einem Segmentation Fault.

[#298](https://github.com/knowvah/dot-engine/issues/298) hat auch sechs Eingaben
zugelassen, die als `oracle-crash` in Quarantäne waren, das Orakel aber nicht zum
Absturz bringen: `2746`, `2761`, `2761_1` und drei Dateien außerhalb von `tests/`,
`tree-doc-infosrc-record`, `tree-doc-dotguide-structs` und
`tree-graphs-directed-structs`. Das native 16.1.2 beendet sich bei jeder mit 1 und
einem Layoutfehler, daher waren alle sechs übersprungene Renderings; `2761` und
`2761_1` rendern, seit das Orakel [U2](#u2) enthält, und die drei `tree-*`-IDs, seit es
[U12](#u12) enthält.

**Stand bei graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303) und [#314](https://github.com/knowvah/dot-engine/issues/314) sind geschlossen und portiert, und [#299](https://github.com/knowvah/dot-engine/issues/299) ist als nicht portiert geschlossen (das Überspringen des Renderns, nächster Abschnitt).

## Portierungen für 16.1.3 {#pending-16-1-3-ports}

Das Orakel ist von graphviz 16.1.2 auf 16.1.3 gewechselt ([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)). Die Klassifikation der Neubasierung (`plans/graphviz-16-1-3-rebaseline/classification/`) führte jedes Ergebnis, das sich geändert hat, auf eine Ursache zurück: eine Änderung in 16.1.3, einen Portierungs-Commit auf main, ein veraltetes Register oder native Varianz. Zwei Upstream-Änderungen verschieben ein Korpus-Ergebnis. Keine ist eine akzeptierte Abweichung; jede ist offene Arbeit im zugehörigen Issue, verfolgt von [#363](https://github.com/knowvah/dot-engine/issues/363), sofern ihre Zeile nicht sagt, dass sie portiert ist.

| Issue | Upstream-Änderung | Ids, die sich bei 16.1.3 verschoben haben | Engines |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` und `init_job_pagination` sättigen (`f9c0849b3`, `9602a6669`) | 2: `2783` und `2784`, conformant → structural-match im `dot`-Survey. Beide verlassen jeden Durchlauf (56 Zeilen). Portiert: Beide entsprechen auf `dot` wieder nativ, und die Tabellen ändern sich beim nächsten Survey | `dot`; jeder Engine-Durchlauf verliert sie |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` und `genPorts` von fdp ordnen Knoten nach `ND_id` (`eb0eda57c`, Upstream 2879) | 10 Zeilen auf 7 Ids, alle bei 16.1.2 orakel-nichtdeterministisch und jetzt deterministisch. `1652`, `2108`, `2371` und `2475_2` bestehen; `2475_1` weicht durch Solver-Drift ab; bei `json` ist `share-b124` conformant und `tree-doc-infosrc-plugins` akzeptiert. Die Portierung ordnet bereits nach Erzeugung, wie 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | Gewichtssättigung in `basic_merge` (#359: portiert, mit dem Rest von `basic_merge` und `merge_oneway`. Ein Graph, dessen zusammengeführte Gewichte INT_MAX überschritten, warf und zeichnet jetzt. Die anderen Gewichtssummen laufen seit [#403](https://github.com/knowvah/dot-engine/issues/403) über wie die von nativ: `merge_chain`, der Faktor `group` und `merge` von newrank. Eine Summe, die auf ein negatives Gewicht überläuft, wirft den Fehler zur 32-Bit-Grenze, wo nativ abstürzt oder sich mit 1 beendet; siehe [#397](https://github.com/knowvah/dot-engine/issues/397)); `_background`-Textoperationen; `parseString` mit maskierten Backslashes (#361: das Parsen ist portiert, mit [#330](https://github.com/knowvah/dot-engine/issues/330); die Textoperationen, die es in `_background` speist, werden erst mit #360 gezeichnet); `pack` liest `sortv` als vorzeichenlos (#365: portiert. Ein negatives `sortv` läuft jetzt über und sortiert seine Komponente ans Ende, wie nativ; die Portierung las es früher als 0 und sortierte sie an den Anfang. Das Lesen folgt der libc von macOS, die höchstens 512 Zeichen der Zahl liest, glibc nicht, sodass ein auf Linux gebautes Orakel ein längeres `sortv` anders liest. Die Komponenten von dot erhalten ein `sortv` nur aus einem Benutzer-Teilgraphen `_cc_<n>`, den die Portierung noch nicht wiederverwendet, [#349](https://github.com/knowvah/dot-engine/issues/349)) | keine in den Korpus-Durchläufen oder den Goldens | `dot`; xdot; xdot; `pack` |

### 16.1.3-Eingaben {#inputs-16-1-3}

Graphviz 16.1.3 fügt sieben Eingaben hinzu: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` und `xdot_slash_span`. Sie waren als `pending-input` in Quarantäne, bis
[#357](https://github.com/knowvah/dot-engine/issues/357) sie zusammen mit `2760`
(vorheriger Abschnitt) zuließ.

- **Conformant auf `dot`:** Sechs davon und `2760` entsprechen dem gepatchten nativen
  16.1.3 bei svg, xdot, `-Tdot`, `plain`, `json` und der Imagemap.
  - `2753` und `2754` sind dieselbe Eingabe zweimal: `flat_edges` mit `nslimit1=0`.
  - `2880` verwendet `splines=ortho`.
  - `xdot_span` und `xdot_slash_span` zeichnen auf keiner Seite eine `T`-Operation.
    Der zweite Schritt von Upstream für `xdot_slash_span` (`neato -n1`) wartet auf
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` auf `dot`:** Nativ beendet sich mit 1 ohne Ausgabe. Der Abbruch kommt aus
  der Bibliothek, nicht vom Überspringen des Renderns im Befehl `dot` (nächster
  Abschnitt): `lib/common/ns.c:x_cutval` meldet `Error: overflow when computing edge
  weight sum` und beendet den Prozess. Die Portierung gibt dieselbe Zeile aus und wirft
  einen `RenderError` (`src/layout/dot/ns-range.ts:cutvalOverflow`). Ihre Survey-Zeile
  lautet daher `oracle-error`.
- **Andere Engines:** Auf den sieben anderen Engines entsprechen alle acht IDs nativ in
  denselben sechs Formaten, außer diesen:

| IDs | Engine | Unterschied | Ursache | Issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | das Dreieck wird in anderer Orientierung gezeichnet | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` in `spring_electrical_embedding` rundet einen Beinahe-Gleichstand in der libm von macOS anders als das `pow` der Portierung; `pcp_rotate` macht aus der Drift eine Drehung | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | die Positionen driften um höchstens 0.037 pt | A1, derselbe `pow`-Beinahe-Gleichstand | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Die acht IDs haben noch keine Zeilen im Survey oder in den Durchläufen. Sie kommen beim
nächsten vollständigen Lauf des Maintainers in den Survey und die Durchläufe. Die
Klassifikation ist `plans/issue-357-corpus-1613-inputs/classification.md`.

## Überspringen des Renderns bei 16.1.2 (nicht portiert, #299) {#render-skip-16-1-2}

Graphviz 16.1.3 behält das Überspringen bei; die Zahlen in diesem Abschnitt gelten für
16.1.3.

Seit graphviz 16.1.2 rendert der Befehl `dot` nicht, wenn das Layout einen Fehler
gemeldet hat (Upstream-Commit `19b33b581`, `cmd/dot/dot.c:main`): Er beendet sich mit 1
und schreibt nichts. Graphviz 16.1.1 beendete sich ebenfalls mit 1, schrieb aber das
halb gelayoutete Dokument. Die Portierung rendert diese Eingaben weiterhin, wie es
16.1.1 tat.

Der Maintainer hat zu [#299](https://github.com/knowvah/dot-engine/issues/299)
entschieden: nicht portiert. Bei einem Layoutfehler (`agerr` auf Fehlerstufe) schreibt
das native `dot` 16.1.2 nichts und beendet sich mit 1. Die Portierung rendert die
Zeichnung und meldet den Fehler über `console.error` oder an einen mit `agseterrf`
gesetzten Handler, wie es `gvLayout` gefolgt von `gvRender` von libgvc tut. Eine
Zeichnung, die nach einem gemeldeten Fehler gerendert wird, stammt aus einem Layout,
das mittendrin gescheitert ist, sie kann also unvollständig sein.

Ein Programm, das das Überspringen von `dot` will, kann es aus der Fehlermeldung bauen:
Installieren Sie einen Handler mit `agseterrf`, rendern Sie, stellen Sie den vorherigen
Handler wieder her (der Aufruf gibt ihn zurück) und verwerfen Sie die Zeichnung, wenn
der Handler den Teil `"Error"` erhalten hat. Jede Meldung erreicht den Handler in
Teilen: die Stufe (`"Error"` oder `"Warning"`), dann `": "`, dann der Text. Der Handler
gilt prozessweit, nicht je Rendering, und ersetzt die Konsole: Ohne Handler gehen Fehler
an `console.error` und Warnungen an `console.warn`.

- Die Upstream-Änderung liegt im Befehl, nicht in der Bibliothek. In
  `cmd/dot/dot.c:main` (Zeilen 70-77 bei 16.1.2) ruft die Schleife über die
  Eingabegraphen nach `gvLayoutJobs` `agreseterrors()` auf und ruft `gvRenderJobs` nur
  auf, wenn es 0 zurückgibt. Der `-P`-Zweig (`gvPluginsGraph`, Zeilen 61-63) berechnet
  weiterhin das Layout und rendert ohne die Prüfung.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) gibt die höchste Fehlerstufe zurück, die
  `agerr` seit dem letzten Zurücksetzen gesehen hat, und löscht sie, sodass eine Warnung
  das Rendern nicht überspringt, ein Fehler dagegen schon.
- Keine Bibliotheksfunktion ruft `agreseterrors` auf. Bei 16.1.2 sind seine Aufrufer
  `dot` (`cmd/dot/dot.c:71` und `:75`) und die Qt-Oberfläche `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), zwei Programme.
- Ein Programm, das libgvc linkt und `gvLayout` und dann `gvRender` aufruft, erhält die
  Zeichnung also auch nach einem Layoutfehler. Die Portierung ist eine Bibliothek und
  tut, was libgvc tut.

Die Sonde ist `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| Build | Exit | Ausgabe | Fehlermeldung |
|---|---|---|---|
| natives `dot` 16.1.2 gepatcht, `-Tsvg` | 1 | 0 Bytes | stderr `Error: ordering 'bogus' not recognized.` |
| natives `dot` 16.1.1 gepatcht, `-Tsvg` | 1 | 1306 Bytes | dieselbe Zeile |
| Portierung, `renderSvg(src, 'dot')` | entfällt | 1294 Bytes, 2 Knoten | `console.error`: `Error: ordering 'bogus' not recognized.` |
| Portierung, mit einem per `agseterrf` gesetzten Handler | entfällt | die Zeichnung | der Handler erhält `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Ohne natives Dokument gibt es nichts zu vergleichen, daher ist jede Zeile unten ein
Orakelfehler, keine Abweichung und kein akzeptiertes Delta. Nicht jede
`oracle-error`-Zeile ist ein übersprungenes Rendern: Der native Abbruch bei `2750` kommt
aus der Bibliothek ([16.1.3-Eingaben](#inputs-16-1-3)), daher steht er nicht in dieser
Tabelle.

**`dot`-Survey, 26 IDs**, nach dem ersten Fehler, den das Layout meldet. 25 waren bei
16.1.1 im Survey (alle conformant außer `2781` und `2781_1`, die structural-match
waren). Die andere 1 wurde von [#298](https://github.com/knowvah/dot-engine/issues/298)
zugelassen: `2746`. Der Survey-Neulauf bei 16.1.3 verzeichnet sie als Orakelfehler.

| erster Fehler | IDs |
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

Vier weitere IDs, `1581`, `2761`, `2761_1` und `2825`, standen in der Tabelle
(`install_in_rank` und `rebuild_vlists: lead is null for rank 1`), bis das gepatchte
Orakel graphviz!5195 übernahm ([U2](#u2)). Nativ rendert jetzt alle vier, und die
Portierung entspricht ihm seit [#376](https://github.com/knowvah/dot-engine/issues/376).
Ihre Survey-Zeilen bleiben bis zum nächsten vollständigen Survey Orakelfehler. Bei
`2761` und `2761_1` warf die Portierung früher, weil das Layout einer gepackten
Komponente einen gescheiterten Schritt der Kreuzungsminimierung ignoriert
([#235](https://github.com/knowvah/dot-engine/issues/235)). Diese Lücke ist im Code noch
offen, aber keine bekannte Eingabe erreicht sie mehr.

Zwei weitere IDs, `1328` und `2745`, standen in der Zeile `trouble in init_rank`, bis
das gepatchte Orakel graphviz!5211 übernahm ([U3](#u3)). Nativ rendert jetzt beide, mit
einer Warnung, und die Portierung entspricht ihm seit
[#377](https://github.com/knowvah/dot-engine/issues/377). Ihre Survey-Zeilen bleiben bis
zum nächsten vollständigen Survey Orakelfehler.

Vier weitere IDs, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` und `tree-graphs-directed-structs`, standen in der Zeile
`Pshortestpath failed`, bis das gepatchte Orakel graphviz!5265 übernahm ([U12](#u12)).
Nativ führt ihre Record-Port-Kante jetzt, und die Portierung entspricht ihm seit
[#450](https://github.com/knowvah/dot-engine/issues/450). Ihre Survey-Zeilen bleiben bis
zum nächsten vollständigen Survey Orakelfehler. `1332` und `2470` scheitern weiterhin,
auf beiden Seiten: `triangulation failed` kommt zuerst, und die bis dahin erzeugten
Dreiecke sind 9,8 und 450 pt vom Endpunkt entfernt.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Seit [#302](https://github.com/knowvah/dot-engine/issues/302) meldet die Portierung bei
`2746` `in routesplines, Proutespline failed` und `lost 00 1 edge` wie nativ und schreibt
trotzdem ein Dokument, wo nativ keines schreibt (das Überspringen des Renderns, nicht
portiert, [#299](https://github.com/knowvah/dot-engine/issues/299)); der Test ist
`src/layout/dot/proutespline-fail-2746.test.ts`.

Fünf weitere IDs, `1879`, `2619`, `2821_0`, `2821_1` und `2821_2`, waren bis
[#314](https://github.com/knowvah/dot-engine/issues/314) in der Bild-Zeile aufgeführt:
Das Harness führte nativ aus dem Repository-Wurzelverzeichnis aus, wo die Bilder, die
ihre Eingaben nennen, nicht gefunden werden. Nativ läuft jetzt aus dem
Korpus-Wurzelverzeichnis, wie es die Testsuite von Upstream tut, und die
Portierungs-Worker vermessen Bilder, wie nativ es tut
(`test/corpus/corpus-image-sizer.ts`). Der Survey-Neulauf bei 16.1.3 fand alle fünf
conformant, und sie sind in jeden Durchlauf zurückgekehrt.

**Jeder andere Durchlauf.** Die Durchläufe `-Tdot`, xdot, `json`, Imagemap und `plain`
sowie alle sieben Engine-Durchläufe nehmen ihre IDs aus der conformant-Menge des
Surveys. Von den 29 untersuchten IDs, die bei 16.1.2 nicht mehr rendern (die 25 oben
sowie `1328`, `1581`, `2825` und `graphs-structs`, die wieder rendern), waren 16 in
dieser Menge, daher werden diese 16 auf keiner Engine und in keinem Format mehr
durchlaufen: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1939`,
`2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` und `graphs-structs`. Ihre
akzeptierten Einträge in den Registries der einzelnen Engines sind zurückgezogen. Die
meisten von ihnen rendern nativ auf den anderen Engines weiterhin (89 von den 112 Paaren
aus ID und Engine), daher verlieren die Engines Abdeckung, die sie behalten könnten.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` und `2619` waren auch bis #314 von den Durchläufen ausgenommen und kamen beim
Neulauf bei 16.1.3 zurück; `1328`, `1581`, `2825` und `graphs-structs` kommen beim
nächsten vollständigen Survey zurück.

**Auf der Engine selbst, 5 IDs** (xdot-, `json`-, Imagemap- und `plain`-Zeilen, alle bei
16.1.1 bestanden):

| Engine | IDs | Fehler |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (die Portierung gibt diese Meldung noch nicht aus, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Die Orakelfehler-Registries bezeichnen diese fünf als `native-crash`, weil der
Klassifikator keine andere Klasse für „jeder Versuch scheiterte“ hat; nativ beendet sich
mit 1 ohne Ausgabe und stürzt nicht ab.

**Goldens, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` und `pt-issue-31-zuduxu`
behalten ihre Referenz von graphviz 16.1.1, weil 16.1.2 und 16.1.3 keine schreiben
(`test/golden/inputs/PROVENANCE.md`).

## Nachverfolgter Long Tail (`dot`-Attribute & Randfälle) {#tracked-long-tail-dot-attribute-edge-case}

Mit **Standardwerten** stimmt die `dot`-Engine auf dem Golden-Korpus mit dem C-Binary
innerhalb einer engen deterministischen Toleranz überein (das Urteil `conformant`; siehe
den Hinweis ganz oben). Die verbleibenden Unterschiede sind der **Long Tail aus
Attributen und Randfällen** — der historisch schwierige Teil jeder Graphviz-Portierung.
Anders als die akzeptierten Abweichungen oben werden diese geschlossen *werden*; sie
werden live, mit Zählwerten, in
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
nachverfolgt:

| Kategorie | Was abweicht |
|---|---|
| **path-structure** | Spline-Routing von Kanten in bestimmten Konfigurationen (z. B. einige Fälle mit flachen Kanten und dichten Korridoren). |
| **element-count** | Ein Feature, das in bestimmten Graphen mehr/weniger SVG-Elemente ausgibt als C. |
| **color-stroke** | Unterschiede bei der Ausgabe von Strich/Füllung für bestimmte Stilattribute. |
| **parser-gap** | Eine kleine Zahl von DOT-Eingaben, die der Parser noch nicht vollständig akzeptiert. |

Wenn Ihr Graph nur gängige Attribute und die `dot`-Engine verwendet, befinden Sie sich
mit ziemlicher Sicherheit auf dem Pfad der deterministischen Toleranz. Wenn ein Layout
falsch aussieht, prüfen Sie `PARITY-dot.md` für diese Eingabeklasse — wahrscheinlich ist
es ein nachverfolgter Punkt mit einer am Orakel festgemachten Korrekturmission und kein
unbekannter Fall.

> **Hinweis zu textabhängigen Fällen.** Die Klasse der Textvermessung (A2) ist
> abgeschlossen — kein `dot`-Graph ist mehr unter ihr akzeptiert. Ein Graph, der heute
> bei structural-match liegt, ist eine nachverfolgte Lücke, keine Abweichung durch
> Schriftmetriken.

### Pfeilspitzen gegenläufiger Kanten bei `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Wenn `concentrate=true` ein antiparalleles Paar (`A->B; B->A`) zu einer einzigen
überlebenden Kante zusammenführt, muss diese Kante an **beiden** Enden eine Pfeilspitze
zeichnen. Das ist jetzt portiert (der Zweig `conc_opp_flag` von `arrow_flags`; siehe
`src/common/splines-clip.ts:arrowFlags`), sodass `graphs-b135`, `167` und `2087`
übereinstimmen (die Abweichung `element-count` durch fehlende Pfeilspitzen und ihr
Nebeneffekt auf das ungeclippte Spline-`@d` sind beide verschwunden).

Einige concentrate-Graphen **behalten einen separaten, bereits vorher bestehenden
Rest**, den die Pfeilspitzen-Korrektur **nicht** angeht — es ist eine Abweichung der
**x-Koordinate** von Knoten (x-Netzwerk-Simplex / Kompass-Port), kein Pfeilspitzenfehler:

- **`graphs-b15`, `graphs-b69`** — die großen Record-/Cluster-„Aufzug“-Graphen.
  Concentrate wird aktiv und führt korrekt zusammen; der Rest ist ein Knoten-x-Delta von
  ~1pt, das sich zu einem Unterschied bei `element-count`/Spline-`@d` verstärkt. Die
  Ausgabe der Pfeilspitzen selbst ist jetzt korrekt (b69 erhält seine fehlenden
  Pfeilspitzen-Polygone). Siehe die Agentennotiz `b69-concentrate-undermerge` zur
  Ursache bei der x-Koordinate.
- **`1453`** — weicht weiterhin aus einer Ursache auf oberster Ebene bei `element-count`
  ab, die mit der Pfeilspitze von conc_opp_flag nichts zu tun hat.
- **`2825`** — wich zum Zeitpunkt dieser Pfeilspitzen-Korrektur aus einer Ursache auf
  oberster Ebene bei `element-count` ab, die nichts mit conc_opp_flag zu tun hat (dort
  wird keine Zusammenführung eines gegenläufigen Paars ausgelöst); inzwischen durch die
  Mission fix-2825-rebuild-vlists geschlossen, siehe A4 oben. Seit #376 wird es ohne Fehler gelayoutet.

Das sind nachverfolgte Punkte bei x-Koordinaten / Struktur, **keine** Pfeilspitzenfehler.

### Lücken in der Layout-Treue aus der Fidelity-Mission 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

Die Fidelity-Mission 2.0 hat nicht portierte Attributwerte laut scheitern lassen (siehe
die Tabelle `UNSUPPORTED_FEATURE` unter
[Fehler und Ausnahmen](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Sie hat Folgendes übrig gelassen, festgehalten in
`plans/v2-fidelity/decision-journal.md`.

**Laut.** Nur `label_scheme=1` und `3` von sfdp mit `overlap=prism` oder `false`, bei
denen nativ abstürzt ([unten](#native-crashes-port-gaps)).

**Bekannte Lücken, weiterhin still.** Die Portierung rendert diese ohne Fehler und
weicht vom nativen Graphviz ab. Gefunden von der Mission `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); keine akzeptierten Abweichungen.

- **Die Warnung „Unrecognized overlap value“ von `getAdjustMode` wird nicht ausgegeben.**
- **Gedrehte Polygon-Eckpunkte können sich in den letzten Bits vom nativen Binary
  unterscheiden (nicht reduzierbar: Mathematikbibliothek des Hosts).** `poly_init`
  richtet jeden Eckpunkt mit `atan2`, `hypot`, `sin` und `cos` aus. Bei bitidentischen
  Eingaben liefern macOS-libm und V8 unterschiedliche letzte Bits (z. B.
  `atan2(0x3fd6a09e667f3bce, 0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` am
  nächsten Eckpunkt: libm `…fffd`, V8 `…fffe`), sodass eine Box mit `orientation=20` in
  der Portierung das Eckpunkt-y `-18` erhält und nativ `-17.999999999999996`. Das native
  Graphviz selbst variiert mit der libm der Plattform, und ein Browser kann sie nicht
  aufrufen. Die eigene Arithmetik der Portierung entspricht C (Reihenfolge von `RADIANS`
  festgelegt; 776 von 1664 stichprobenartig geprüften Eckpunktkoordinaten sind
  bitidentisch, der Rest unterscheidet sich allein durch libm). Wirkung: Urteile von
  `polyOverlap` bei exakter Berührung können kippen; mit nativen Eckpunkten stimmt jedes
  Urteil.
- **sfdp kann unter macOS vom nativen Binary abweichen (nicht reduzierbar: `pow` der
  Host-libm).** Diagnostiziert mit einem instrumentierten nativen sfdp: Positionen bleiben
  bitidentisch, bis ein Term der abstoßenden Kraft, `pow(dist, 1 - p)`
  (`spring_electrical.c`, `p = -1`, also `pow(x, 2)`), von der macOS-libm ein ULP weniger
  als `x*x` liefert (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, korrekt
  gerundet `…396`; unter macOS ist `pow(v, 2) != v*v` bei 20 von 16201 Stichproben-`v`).
  Das ändert `Fnorm` der Iteration im letzten Bit; das adaptive Abkühlen von sfdp
  verstärkt es zu einem anderen (oft gespiegelten) Layout. Das `armPow` der Portierung ist
  das `pow` aus den optimized-routines von ARM (glibc ≥ 2.28), also das, was Graphviz unter
  Linux berechnet; das macOS-Orakel ist der Ausreißer. Ausgeschlossen: Seeding (explizite
  `start=`-Werte stimmen überein), `pcp_rotate` (gleiche Eingabe gibt gleiche Ausgabe),
  Positionen und der anziehende Term (bitidentisch). Beispiel: ein einzelnes Dreieck
  `a--b; a--c; b--c` mit dem Standard-Seed.
- **fdp kann durch `cos`/`sin` der Host-libm vom nativen Binary abweichen.** fdp
  folgt Graphviz nach 15.0.0 (Abstoßung nach hypot-Distanz, `Mlimit`), wobei das
  `hypot` der Host-libm bitgenau reproduziert wird (`src/common/libm-hypot.ts`,
  0 Abweichungen bei 400k Stichproben). `atan2` an den Cluster-Port-Stellen
  (`layout.c:getEdgeList`, `tlayout.c:initPositions`) wird korrekt gerundet
  berechnet (`src/common/libm-atan2.ts`, 0 Fehltreffer bei 100k Stichproben);
  das stimmt mit der macOS-libm überein, außer bei den seltenen Eingaben, bei
  denen macOS nicht korrekt rundet (etwa 0,4 % zufälliger Eingaben;
  `windows-KW91` und `share-b106` treffen eine). dots `conc_slope` (`splines.c`,
  bei `concentrate=true`; im Port `concSlope`) ruft seit
  [#370](https://github.com/knowvah/dot-engine/issues/370) dasselbe Modell für
  seine vier `atan2`-Aufrufe auf; jeder andere `atan2`-Aufruf verwendet
  `Math.atan2`. `cos`/`sin` bei der
  Port-Platzierung (`T_Wd * cos(alpha)`) werden nicht modelliert (Entscheidung
  zu #209), und eine Lücke von 1 ulp zwischen der macOS-libm und V8s
  `Math.cos`/`Math.sin` verschiebt dort weiterhin das Layout: unter macOS liegt
  `cos(-2.3840764867756761)` 1 ulp neben dem Wert von V8, und die Kraftschleife
  von fdp verstärkt das auf etwa 3 Zoll. Die Golden-Eingabe
  `parallel-cluster-ldbxtried` sowie die Korpuszeilen `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` und
  `tree-doc-dotguide-compound` (ein Cluster-`bb` um 1.6e-14 verschoben) weichen
  allein deshalb ab: mit den eingespeisten macOS-Werten stimmen sie mit dem
  nativen Build überein (graphviz 16.1.3).
- **VPSC-Gleichstände folgen der Erzeugungsreihenfolge, nicht der Heap-Adresse.** Das native `IncVPSC::splitBlocks` durchläuft ein nach Heap-Adresse geordnetes `std::set<Block*>`, während es darin einfügt, und `CmpNodePos` entscheidet Positionsgleichstände nach der Adresse; die native Ausgabe für `overlap=vpsc|ipsep` und beschränktes `mode=ipsep` schwankt daher bei gleichen Positionen von Lauf zu Lauf (ein Fall ergab 21 verschiedene Ergebnisse in 300 Läufen). Die Portierung ordnet Gleichstände nach Erzeugungsreihenfolge und besucht neue Blöcke immer, ihre Ausgabe ist also deterministisch. Gleichstände bei Sweep-Ereignissen folgen libc++: Die Portierung enthält eine Portierung von dessen `std::sort`, sodass die Gleichstandsreihenfolge der nativen entspricht. Sie entspricht in den geprüften Gleichstandsfällen einem gesampelten nativen Lauf. Der Fall mit 40 Knoten (`dir1 n40`), der früher keinem von 29 gesampelten nativen Ergebnissen entsprach, ist erklärt: In 332 nativen Läufen lieferte die `libvpsc.a` des Orakels 17 verschiedene Ausgaben, während eine native Kopie, die nur `Blocks` nach Erzeugungsindex ordnet, in 332 Läufen 1 Ausgabe lieferte; die Portierung ist bitgenau gleich dazu. Die Adressreihenfolge der Blöcke ist in diesem Fall der gesamte Unterschied; die Aussage ist nur an `dir1 n40` gemessen (Folgepunkt 110).

### `dim`, `dimen` und `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato und sfdp legen in jedem Modus in `dim` Dimensionen aus, begrenzt auf `MAXDIM` (10) von C. `dim=3` allein legt in 3-D aus, gibt aber 2 Koordinaten aus; `dimen=3` allein setzt `dim` auf 3 und gibt 3 aus; `dim=11 dimen=11` gibt 10 aus. Die z-Koordinate ist nur über die Attribute `pos` und `z` verfügbar; `getLayout` ist unverändert. fdp, circo, twopi, osage und patchwork bleiben 2-D, wie es C erzwingt. `mode=hier` über 2-D startet aus einem (`dim`-1)-D-Layout über `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), das portiert ist; ein `mode=hier`-Graph ohne gerichtete Kante oder ohne Hierarchie wird nun gerendert, statt zu werfen. `mode=major start=self` wirft weiterhin. Der Renderer-Zweig `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) ist nicht portiert: Er braucht ein Gerät, das z zeichnet, und hier tut das keines.

### Native Abstürze und Heap-Adress-Variation (Teil 10) {#native-crashes-and-heap-address-variation-part-10}

Jeder Punkt nennt, was nativ geschieht und was die Portierung tut.

- **`mode=hier dim=3` mit `len=0.001`.** Nativ stirbt per Signal: 3 von 8 Läufen bei 19 Knoten (SIGBUS) und 8 von 8 bei 27 Knoten (SIGBUS, SIGSEGV, SIGTRAP). Der Stack ist `mfm_alloc` unter `stress_majorization_kD_mkernel`, was Heap-Korruption zeigt; die genaue Stelle ist nicht bewiesen. Die Portierung rendert, und wo nativ überlebt (19 Knoten, 5 von 8 Läufen), ist sie byte-gleich.
- **Zweite Layouts von fdp auf einem Graphen variieren nativ mit Heap-Adressen.** `deriveGraph` und `genPorts` vergleichen Knotenzeiger (`lib/fdpgen/layout.c:466,501,637`). Über je 12 native Läufe fällt Render 2 von `graphs-fdp` als `plain` in 2 Klassen (1 und 11 Läufe) und `1581` als `dot` in 2 Klassen (8 und 4 Läufe); die Portierung ist byte-gleich zur 1-Lauf-Klasse von `plain` und liegt innerhalb von 5e-13 der 4-Lauf-Klasse von `dot`. Ein natives Build mit diesen drei Vergleichen auf `ND_id` wiederholt sich 8 von 8 und ist bei `plain` byte-gleich zur Portierung. Eine Entscheidung nur der Portierung: Das native `attach_attrs` endet mit `undoClusterEdges` (`lib/common/output.c:403-404`). Die `json`- und `json0`-Writer der Portierung machen die Proxies vor dem Schreiben rückgängig, wie C es tut; ihre `dot`- und `xdot`-Writer lesen die `__0:`-Proxies, daher läuft das Rückgängigmachen für sie beim nächsten Layout, nicht beim Rendern. Fork-Issue: https://gitlab.com/knowvah/graphviz/-/work_items/4 (Branch `fix/fdp-pointer-compare`).
- **neato auf einem Teilgraphen.** Nativ endete mit Exit 139 beim Auslegen beider Teilgraphen des einen getesteten Graphen, eines einfachen Teilgraphen und eines Clusters. Die Portierung gibt eine Ausgabe zurück.
- **`sep` oder `esep` ohne Zahl.** Bei einem leeren Wert, Leerzeichen oder einem
  einzelnen `+` gibt `sscanf` EOF zurück, was `parseFactor`
  (`lib/neatogen/adjust.c:1019`) als Erfolg wertet: Nativ rechnet mit zwei nicht
  initialisierten Zahlen weiter. Die Portierung liest aus dem Attribut keinen Abstand,
  also gilt der Standardabstand.

### Native Abstürze und Hänger in den Portierungen von 2026-12 {#native-crashes-port-gaps}

- **`label_scheme=1` oder `3` mit `overlap=prism` oder `false` (sfdp).** Nativ stürzt
  bei jedem Lauf ab: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`) lässt `x00`
  für diese Schemata auf null, und `StressMajorizationSmoother_smooth` liest es. Die
  Portierung wirft `UNSUPPORTED_FEATURE`. Die Schemata `2` und `4` rendern, aber nativ
  selbst schwankte bei der letzten Messung, mit GTS ([U13](#u13)), auf manchen Graphen
  von Lauf zu Lauf.
- **`splines=compound` mit einer Kante, die in einem anderen Knoten beginnt (fdp).**
  Nativ wird nie fertig: `Pobspath` (`lib/pathplan/cvt.c`) geht von einem Knoten ohne
  Vorgänger rückwärts und liest `dad[-1]`. Die Portierung beendet diesen Rückweg und
  zeichnet die Kante.
- **Kantengewichte, deren Schnittwerte 2147483647 übersteigen (dot).** Nativ addiert
  Schnittwerte in einem `int` (`treeupdate`, `lib/common/ns.c`). Läuft eine solche Summe
  über, gerät nativ oft in eine Endlosschleife oder stürzt ab. Die Portierung behält die
  exakte Summe und zeichnet den Graphen. Wo auch nativ einen zeichnet, waren beide
  gleich ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` mit Kantenbeschriftungen unter `neato -n2` oder `-n3`.** Nativ liest
  Beschriftungstext, den es bereits freigegeben hat, und stürzt ab. Die Portierung
  behält die Beschriftungen.

### Ergebnisse aus Teil 11

- **Lange Zeichenketten in `xdot`- und `dot`-Ausgabe (geschlossen).** Nativ bricht einen Wert in Anführungszeichen mit einem abschließenden Backslash nach 128 Spalten um, oder nach der `linelength` des Wurzelgraphen, wenn diese 0 oder mindestens 60 ist (`lib/cgraph/write.c:160-195,670-677`). Die Portierung bricht Zeichenketten der `_draw_`-Familie jetzt genauso um, byte-gleich zu nativ.
- **fdp `json` und `json0` mit Kanten zu Clustern (geschlossen).** Nativ macht die Cluster-Kanten-Proxies vor dem Schreiben von json rückgängig (`lib/common/output.c:403`); die Portierung gab die `__0:`-Proxies aus und macht sie jetzt zuerst rückgängig. Das native fdp von 16.1.1 endete bei `2717` in jedem Format mit Exit 139; 16.1.2 rendert es, und seit [#303](https://github.com/knowvah/dot-engine/issues/303) entspricht das `json` der Portierung dem Mehrheitslayout von nativ (das `2717` von nativ schwankte bei 16.1.2 zwischen zwei; 16.1.3 liefert nur dieses eine).
- **2-D `mode=sgd` (akzeptiert, A1).** Die Portierung modelliert macOS-libm-`hypot` an `lib/neatogen/sgd.c:223` mit `src/common/libm-hypot.ts`. Das Layout weicht weiterhin vom nativen im letzten Bit von `exp` (`sgd.c:216`) ab, beim getesteten Graphen um höchstens 0,01 Punkte. Ein macOS-Modell für `exp` ist nicht geplant (#133, PR 119). Fallen die beiden Knoten eines Terms zusammen, ist das Layout NaN wie beim nativen Binary ([#208](https://github.com/knowvah/dot-engine/issues/208); siehe [A6b](#a6b-degenerate-nan-layout)).
- **Ein vor seiner Wurzel gerenderter Untergraph, bei fdp und osage (geschlossen).** Nativ gibt gespeicherte Attributwerte aus (ein späteres Rendern behält `_draw_`, `_ldraw_` und `xdotversion` eines früheren), gibt `inf` und `nan` wie das printf von C aus und prüft die Spline-Box jeder Kante gegen den Seitenausschnitt (`edge_in_box`, `lib/common/emit.c:2692`). Die Portierung tut jetzt alle drei und gleicht nativ, bis auf einen Bounding-Box-Wert eines Clusters bei fdps eigener Drift (1.6e-11 gegen -3.3e-11). Natives fdp variiert selbst mit Heap-Adressen (`lib/fdpgen/layout.c:466,501,637`), auch beim ersten Rendern von `graphs-fdp`; der Vergleich nutzt daher natives fdp ohne diese Vergleiche. Als Nebeneffekt erhält `1581` als svg zwei leere `<g id="edgeN">`-Gruppen für beschriftete Selbstschleifen, wie nativ.

---

## Bewusst nicht portiert (Nicht-Ziele) {#intentionally-not-ported-non-goals}

Das sind bewusste Abgrenzungen des Umfangs, keine Fehler. Die Bibliothek zielt auf **SVG**
(plus die Zwischen-Textformate `json` / `xdot` / `dot` / `plain` / Imagemap).

- **Andere Ausgabeformate.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS und
  GUI-/interaktive Backends liegen außerhalb des Umfangs. Verwenden Sie die SVG-Ausgabe
  und konvertieren Sie nachgelagert, wenn Sie ein Rasterbild benötigen.
- **`page=`-Paginierung für SVG.** Das native `dot` paginiert SVG ebenfalls nicht (das
  SVG-Gerät setzt kein Paginierungs-Flag), sodass `page=` auf diesem Pfad in beiden
  Implementierungen wirkungslos ist — hier nur dokumentiert, weil es ein häufiger
  Verwirrungspunkt ist.
- **`gvpr`** (die Skriptsprache zur Graphverarbeitung) — außerhalb des Umfangs.
- **C++-Komfort-Wrapper** (`cgraph++`, `gvc++`) — zuerst wird die C-API portiert; eine
  idiomatische TypeScript-Komfortschicht, falls gewünscht, wäre ein eigenes Paket.
- **`fontnames=svg|ps` bei der Textvermessung im Browser.** Im Browser baut der
  Canvas-Measurer seine Schrift aus der Familienliste `fontnames=native` des
  PostScript-Alias auf (`Times-Roman` → `Times, serif`), derselben Schrift, die der
  SVG-Emitter standardmäßig rendert. `TextMeasurer` trägt keinen Graphkontext, sodass
  Graphen, die `fontnames=svg` oder `fontnames=ps` setzen, gegen die native Liste
  vermessen werden, während das SVG die svg/ps-Familie benennt. Alias-Stärken, die CSS
  nicht definiert (`book`, `demi`, `light`, `medium`, `roman`), werden wie in C wörtlich
  ausgegeben; Browser ignorieren sie und rendern normale Stärke, und der Measurer
  vermisst normale Stärke, damit es passt. Die Node-Ausgabe ist nicht betroffen (sie
  verwendet den Canvas-Measurer nie).
- **Eingabe mit mehreren Graphen und das `NULL` bei leerer Eingabe.** `parse` und
  `renderSvg` lesen einen DOT-String so, wie es `agmemread` von cgraph tut. Nach der
  schließenden Klammer des ersten Graphen ruft `endgraph` (`lib/cgraph/grammar.y`)
  `aglexeof` (`lib/cgraph/scan.l`) auf, das ein Dateiende-Token zurückschiebt, sodass
  nach dieser Klammer nichts mehr gelext wird: nachfolgender Text, unterminierte Strings
  oder Kommentare und weitere Graphen werden ohne Fehler oder Warnung ignoriert. Die
  `dot`-CLI ruft stattdessen erneut `agread` auf und rendert jeden Graphen einer Datei,
  sodass eine Datei mit zwei Graphen dort zwei SVG-Dokumente ergibt und hier eines (das
  Rendering der Portierung stimmt bei den Korpusdateien mit mehreren Graphen `1845`,
  `2835` und `graphs-multi`, die in Quarantäne bleiben, mit dem ersten Dokument der CLI
  überein). Um mehrere Graphen zu rendern, teilen Sie die Quelle auf und rufen
  `renderSvg` einmal pro Graph auf. Bei leerer oder nur aus Kommentaren bestehender
  Eingabe gibt `agmemread` `NULL` zurück, und die CLI gibt nichts aus; `parse` liefert
  stattdessen einen leeren ungerichteten Graphen, und `renderSvg` rendert ihn, weil die
  API pro Aufruf einen `Graph` und ein SVG zurückgibt.
- **Überspringen des Renderns nach einem Layoutfehler.** Seit graphviz 16.1.2 schreibt
  der Befehl `dot` nichts und beendet sich mit 1, wenn das Layout einen Fehler meldet.
  Keine Bibliotheksfunktion tut das, daher rendert die Portierung wie `gvLayout` und
  `gvRender` von libgvc und meldet den Fehler über `console.error` oder `agseterrf`
  ([Überspringen des Renderns bei 16.1.2](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Nur-native Mechanismen**, ersetzt durch browsersichere Entsprechungen: Das dynamische
  Laden von Plugins (`dlopen`) wird durch statische Registrierung von Engines/Renderern
  ersetzt; Dateisystemzugriffe (Schriften, Bilder, Konfiguration) werden durch vom
  Aufrufer gelieferte Callbacks ersetzt (z. B. `setImageSizer`). Das Verhalten bleibt
  erhalten; der Mechanismus unterscheidet sich.

- **Bildtyp und `imagepath`-Warnungen.** Ein nur über `setImageSizer` bekanntes Bild (ohne Resolver-Bytes) hat keinen Typ und gibt daher keine Warnung `No loadimage plugin` aus; das native Programm liest die Datei immer und kennt den Typ deshalb stets. `GV_FILE_PATH` und `SERVER_NAME` werden nicht berücksichtigt, und der Host wird nie nach dem `<dir>/<name>`-Namen von `imagepath` gefragt.

---

## Eine Abweichung melden {#reporting-a-divergence}

Wenn Sie eine Ausgabe finden, die von C abweicht und **keine** oben genannte akzeptierte
Abweichung ist, nicht in `PARITY-dot.md` steht und kein Nicht-Ziel ist, ist das ein
meldenswerter Fehler — der C-Quelltext ist die Spezifikation, und nicht aufgeführte
Abweichungen gelten als Fehler, nicht als akzeptiertes Verhalten.
