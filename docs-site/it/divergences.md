---
sourceHash: 12e049203426e13c7eb44063b32533dd79b0c4da6f11ebcabd9896a019643825
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Divergenze note da Graphviz in C {#known-divergences-from-c-graphviz}

@knowvah/dot-engine punta alla massima fedeltà possibile rispetto
all'implementazione canonica in C. Il sorgente C è la specifica; una differenza
non elencata è trattata come un difetto, non come un comportamento accettato.

> **Che cosa significa «corrispondere» qui.** Il verdetto di parità del corpus
> chiamato `conformant` è una **tolleranza deterministica stretta**, *non*
> un'uguaglianza SVG byte per byte: le coordinate numeriche e i percorsi devono
> coincidere entro **±0.01** e tutto il contenuto non numerico (tag, colori,
> testo) deve essere esattamente uguale
> (`compareSvg(…, 'deterministic')`). In questo documento «corrispondere» e
> «conforme» si riferiscono a quel verdetto di tolleranza. Definizione completa:
> [Conformità](./conformance.md).

Dove l'output *differisce*, la differenza rientra in una e una sola di tre classi:

1. **Scarti accettati** — differenze che abbiamo indagato, di cui comprendiamo la
   causa radice e che abbiamo **scelto deliberatamente di non rendere conformi**.
   Ciascuna è circoscritta, caratterizzata e motivata qui sotto. Non sono bug e
   non verranno «corrette» senza un motivo specifico e a sé stante.
2. **Coda lunga monitorata** — lacune note che *verranno* colmate, ciascuna con
   una correzione ancorata all'oracolo. Si trovano, con i conteggi aggiornati, in
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Non-obiettivi** — confini di ambito intenzionali (formati e meccanismi che
   non ci siamo mai proposti di riprodurre).

I registri autorevoli e continuamente aggiornati sono
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(dashboard di parità per singolo input rispetto a `dot` nativo) e
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(inventario dello stato del porting a livello di algoritmo).

La fonte di verità **leggibile da macchina** su quali grafi sono *accettati*
(classe 1 qui sotto) è
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
Gli strumenti lo uniscono ai dati al momento della generazione dei report:
`PARITY-dot.md` separa gli **scarti accettati** dal backlog **monitorato**, e il
controllo delle regole ne ricava la propria lista di eccezioni. Le sezioni in
prosa qui sotto spiegano ogni voce (A1 è attiva; A2, A3, A6b e A8 sono chiuse e
conservate come storico; A10 non ha più una voce attiva da quando graphviz 16.1.3 ha tolto i suoi id
dai percorsi, ed è conservata come storico). Due test di CI impediscono a questo elenco di marcire in
silenzio: `accepted-divergences.test.ts` verifica che ogni grafo accettato diverga
ancora, e `registry-staleness.test.ts` fallisce quando una voce di un registro per
motore non corrisponde più alla sua riga del rilevamento registrata nel repository.

---

## Scarti accettati (non li rendiamo conformi di proposito) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Accettiamo uno scarto — invece di inseguire la parità byte per byte — solo quando
si verificano **tutte** le condizioni seguenti:

- La causa radice è un **vincolo di portabilità** (qualcosa che il runtime
  JavaScript/browser non può riprodurre esattamente), non un errore di logica del
  porting.
- La differenza è **impercettibile** e dimostrabilmente **limitata**.
- Una correzione avrebbe un **costo e un raggio d'azione sproporzionati**
  rispetto al beneficio (tipicamente: toccherebbe una primitiva condivisa usata da
  centinaia di grafi già conformi, rischiando regressioni per un guadagno di una
  frazione di pixel).

Quando accettiamo uno scarto lo caratterizziamo qui, così chi usa la libreria non
rimane mai sorpreso. I grafi interessati da uno scarto accettato vengono validati
con una soglia **strutturale / di tolleranza** invece che con una soglia
sui byte.

### A1. Determinismo in virgola mobile (motori force-directed) {#a1-floating-point-determinism-force-directed-engines}

**Interessati:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (i motori
iterativi a modello di molle). Il *layout* del motore `dot` **non** è interessato
da questo determinismo del modello iterativo; i precedenti scarti in virgola mobile
nell'instradamento delle spline di `dot` (A3, A8) sono chiusi e conservati più
sotto come storico.

> **Ambito, storicamente un'avvertenza non misurata — ora misurata in parte.**
> Il **rilevamento SVG principale del motore dot** (`test/corpus/survey.ts`) è
> ancora **solo dot**: l'oracolo nativo viene eseguito con
> `GVBINDIR=/tmp/ghl1613-carried`, che crea collegamenti simbolici **solo** ai plugin `core`
> + `dot_layout` (`test/corpus/gen-headless-gvbindir.sh` scorre esattamente
> `core dot_layout` — non è presente alcun plugin di layout `neato`/`fdp`/`circo`/
> `twopi`/`osage`/`sfdp`), e sia l'oracolo sia il porting vengono invocati con il
> motore `dot`. Quindi gli id del corpus come `*_neato` / `*_circo` /
> `root_twopi` sono *nomi di file* disposti con `dot` in quel rilevamento, non con
> il loro motore nativo, e A1 non corrisponde a **nessun** grafo lì — non perché i
> motori siano dimostrati conformi, ma perché quel particolare rilevamento non li
> esercita mai.
>
> **Ma tutti e sei i motori di A1 hanno ora un proprio rilevamento sul motore
> nativo**, tramite `test/corpus/engine-walk.ts` + `parity-report.ts`
> (indipendente da `GVBINDIR` — ciascuno avvia direttamente
> `dot -K <engine> -Txdot`), con due livelli di rigore diversi documentati
> separatamente più sotto: `circo`/`twopi`/`osage` girano con la stessa
> tolleranza **deterministica ±0.01** del rilevamento dot, con triage della causa
> radice per singolo id («Accettazione per traccia del motore» più sotto);
> `neato`/`fdp`/`sfdp` girano con una tolleranza di **caratterizzazione ±0.5**
> più larga e con attribuzione per singolo id («Caratterizzazione dei motori
> iterativi» più sotto). Numeri attuali tra i motori:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Caratterizzazione.** Questi motori eseguono layout numerici iterativi i cui
risultati dipendono dall'arrotondamento in virgola mobile — in particolare dal
fused multiply-add (FMA) e da `Math.pow`, che possono differire tra motori
JavaScript e architetture di CPU. Il porting ricalca l'ordine delle operazioni di
C dove può (`src/common/fma.ts`, `src/common/arm-pow.ts`) — ad esempio `sfdp`
coincide con l'oracolo nativo a circa 6 cifre significative, con un PRNG
corrispondente e `fma` — ma la riproduzione esatta, con coordinate identiche,
**non è garantita tra piattaforme diverse**. La topologia è preservata; la
possibile divergenza riguarda le coordinate fini dei nodi.

**Perché è accettato.** È un vincolo rigido dell'esecuzione in JS, non una scelta
di progetto — della stessa famiglia delle sensibilità `hypot`/FMA di A3/A8 (poi chiuse).
Non c'è modo di garantire risultati trascendenti/FMA identici bit per bit su tutti
i runtime di destinazione, quindi una soglia sui byte sarebbe non verificabile
invece che semplicemente costosa. **Valutare A1** (invece di limitarsi a darne
avviso) ha richiesto una traccia di parità separata sul motore nativo — costruita
il 2026-07-11 come `test/corpus/engine-walk.ts` + `parity-report.ts`, che
rileva ogni input con il proprio motore invece che con `dot`. Il tetto onesto di
quel lavoro è **restringere** A1 a «nessuna divergenza attiva sulla piattaforma di
riferimento», mai eliminare l'avvertenza tra piattaforme; i risultati finora
(sotto) rispettano quel tetto: `circo`/`twopi`/`osage` hanno ciascuno fatto
emergere e ricondotto alla causa radice una manciata di vere istanze A1/A9, e
`neato`/`fdp`/`sfdp` si attestano ora al 99.9/97.3/69.0% entro 0.5pt dal nativo
sull'universo di 942 elementi (graphviz 16.1.3, misurato prima di #336), il che significa che l'aritmetica portata
(`fma.ts`, `arm-pow.ts`, PRNG corrispondente) regge per la maggior parte dei
grafi — e ogni id divergente dell'universo di 942 elementi è attribuito singolarmente tramite iniezione
(deriva del solver vs. difetto del porting) invece di essere lasciato come deriva
non analizzata.
Vedi la caratterizzazione dei motori iterativi più sotto.

**Accettazione per traccia del motore: famiglia delle frecce di twopi.** <a id="a1-twopi-arrows-family"></a>
Il blockquote qui sopra descrive il rilevamento SVG del motore dot, dove A1 non
corrisponde ad alcun grafo; la separata **traccia xdot del motore** `twopi`
(`parity-twopi.json`, oracolo nativo `dot -K twopi -Txdot`,
`test/corpus/engine-walk.ts`) *gira* invece con il proprio motore nativo e fa
emergere un'istanza A1 concreta e verificata su 9 id del corpus:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
e (aggiunto il 2026-07-28, nuovo nell'universo di 905 elementi) il gemello della
directory directed/ `tree-graphs-directed-oldarrows` — ciascuno diverge su un
singolo arco dominante (`Z->I` oppure `i->Z`; 12–64 differenze di draw-op).
L'A/B per iniezione (voce «injection A/B verdicts: twopi arrows family
EXONERATED...» del diario delle decisioni, 2026-07-10) ha dimostrato direttamente
il meccanismo: estrarre l'`ND_pos` in ingresso di `spline_edges` nativo e
iniettarlo nello `splineEdgesShifted` del porting produce un output **pienamente
conforme** su `graphs-arrows` (`Z->I` diventa identico byte per byte all'oracolo,
stessa spline a 7/14 punti) — quindi la divergenza è al 100% una deriva delle
posizioni dei nodi precedente all'instradamento, originata dal solver di
rimozione delle sovrapposizioni PRISM di `twopi`, e l'instradamento e l'emissione
delle spline del porting sono scagionati. Il sintomo visibile su 6 degli 8 id è
un'inversione del numero di punti della bezier (`unfilled_bezier[ptCount]: 8 vs
14`): il numero di pezzi adattati da `Proutespline` è sensibile a da quale lato
del confine di un ostacolo cade la posizione del nodo alterata, quindi una
differenza di posizione sub-ULP a valle della soluzione iterativa di PRISM
inverte il numero di segmenti della spline adattata (gli altri 2 id,
`graphs-arrowsize`/`nshare-arrows_dot`, mostrano la stessa deriva come uno scarto
di sola posizione più piccolo, senza inversione del numero di pezzi). Accettata a
livello di traccia del motore tramite
`test/corpus/accepted-divergences-engines.json`, unito in `PARITY-twopi.md` da
`parity-report.ts` — la stessa unione che `accepted.ts` esegue per il
`PARITY-dot.md` della traccia dot.

L'analisi della causa radice di `oldarrows` (2026-07-28) ha individuato il punto
esatto dell'inversione del sintomo sul numero di punti della famiglia. Il suo
ventaglio `i`–`Z`–`I` è collineare su un diametro dell'anello, e l'`intersect()`
di `directVis` di pathplan blocca una linea di vista quando un vertice di un
ostacolo si trova «sul» segmento — dove la tolleranza di collinearità di 1e-4 di
`wind()` fa sì che persino un nodo a 270pt dal segmento conti come collineare, e
`inBetween()` (che presuppone la collinearità) degenera allora nel testare solo
la **proiezione x**: il vertice blocca se e solo se la sua x cade strettamente
dentro l'intervallo largo un ULP tra le x dei due estremi. Quale dei due archi
radiali speculari si piega dipende quindi dall'ordinamento dell'ultimo ULP di tre
valori x nominalmente uguali usciti dalla soluzione di PRISM — C piega `Z->I` (il
vertice sull'asse del nodo `i` cade dentro il suo intervallo), il porting piega
`i->Z` (il vertice del nodo `I` cade dentro il proprio). Replicare `directVis` a
parte sull'insieme di ostacoli estratto da ciascun lato riproduce esattamente la
decisione di ciascuno, e iniettare nel porting l'`ND_pos` pre-instradamento
dell'oracolo dà 0 differenze (`attribution-twopi.json`) — instradamento ed
emissione sono fedeli al byte.

**Il nativo non ripete questi archi (2026-12-13, #336).** Il nativo disegna `Z->I` e
`i->Z` in due o tre modi da un'esecuzione all'altra, perché GTS ordina gli archi per
indirizzo di allocazione. Da #336 il porting ha un arco sbagliato dove ne aveva due,
misurato rispetto al disegno che il nativo produce più spesso; rispetto a un'esecuzione
che disegna `Z->I` dritto, il porting è peggiore di prima. Il testo sopra descrive lo
stato precedente a #336. Si chiede una decisione in
[#391](https://github.com/knowvah/dot-engine/issues/391).

`1855` è la variante **speculare** radiale/a stella dello stesso meccanismo FP di
PRISM precedente all'instradamento (accettata il 2026-07-11): le sue 31 foglie
sono esattamente cocircolari, quindi il layout a stella è simmetrico per
riflessione e la rimozione delle sovrapposizioni di PRISM si trova su un
equilibrio instabile per simmetria; una differenza di 1 ULP tra `cos`/`sin` di
V8 e di libm su 5 angoli di foglia nel `setAbsolutePos` di `circleLayout` seleziona
il bacino speculare opposto, e l'intero layout radiale risulta l'esatto
specchio sull'asse x di quello dell'oracolo (spostamento massimo dei nodi 6.04pt,
bb preservato). L'A/B per iniezione ha dimostrato entrambe le direzioni: fornire
al PRISM del porting le posizioni esatte di `circleLayout` di C riproduce
l'oracolo nodo per nodo (3e-14), e ripristinare solo le 5 posizioni di foglia
divergenti di un ULP riporta l'intero layout allo specchio del porting. Analisi
completa della causa radice: `.agent-notes/twopi-radial-drift-rca.md` (diario
delle decisioni 2026-07-11).

La stessa stella diverge sulla traccia `circo` (accettato il 2026-10-16, 599
differenze nelle operazioni di disegno, al massimo 0.71pt). Il port rispecchia
la contrazione FMA e l'ordine di valutazione di clang in `circpos.c`, quindi 31
delle 32 posizioni che entrano in PRISM sono esatte al bit. L'ultima differisce
di 1 ULP, perché V8 e la libm di Apple arrotondano `cos`/`sin` in modo diverso
in tre angoli dei figli in `positionChildren`. La triangolazione di Delaunay di
PRISM inverte quindi una diagonale quasi cocircolare sull'asse di simmetria.
Iniezione A/B: con i valori nativi di `cos`/`sin` il port corrisponde
all'oracolo. Con i valori di V8 la build nativa produce il layout dell'oracolo
in 22 esecuzioni su 30 e quello del port nelle altre 8, perché GTS ordina i suoi
spigoli per indirizzo di allocazione.

**Caratterizzazione dei motori iterativi: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
A differenza delle tracce dei motori `circo`/`twopi`/`osage` qui sopra, tenute a
±0.01, `neato`/`fdp`/`sfdp` sono confrontati a ±0.5pt, e ciascuno dei loro id
divergenti è attribuito, come descritto più sotto —
`engine-walk.ts` registra un campo `tolerance: 0.5` per questi tre e
`parity-report.ts` li rende in una sezione separata «Iterative engines (±0.5
characterization)» di
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
esplicitamente **non** confrontabile con le percentuali di superamento
deterministiche ±0.01 altrove in questo documento. Conteggi attuali rispetto a graphviz 16.1.3 (universo di
942 elementi; la percentuale di superamento esclude gli input che l'oracolo C non
riesce a renderizzare e gli input il cui output nativo varia da un'esecuzione all'altra,
secondo la [Conformità](./conformance.md)):

| motore | rilevati | entro ±0.5pt | non conformi | errore del porting / timeout | errore dell'oracolo | oracolo non deterministico |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 942 | 939 (99.9%) | 1 | 0 | 1 | 1 |
| `fdp`   | 942 | 907 (97.3%) | 24 | 1 | 7 | 3 |
| `sfdp`  | 942 | 649 (69.0%) | 292 | 0 | 0 | 1 |

Gli input non deterministici, il cui output nativo varia da un'esecuzione all'altra, sono esclusi da ciascuna percentuale di successo: 3 su `fdp`, 1 ciascuno su `neato` e `sfdp`. Graphviz 16.1.3 ordina i nodi di fdp per creazione ([#362](https://github.com/knowvah/dot-engine/issues/362)), il che ha reso deterministici cinque degli otto di `fdp` a 16.1.2. Quattro di essi ora superano, e `2475_1` diverge per deriva del solver. L'errore del porting di `fdp` è `1879` (`splines=compound`: l'instradamento degli archi che evita i cluster non è portato, [#354](https://github.com/knowvah/dot-engine/issues/354)). È rientrato nei percorsi quando il rilevamento è stato rieseguito a 16.1.3: dal [#314](https://github.com/knowvah/dot-engine/issues/314) il nativo gira dalla radice del corpus, dove trova la sua immagine. `neato` e `sfdp` non hanno errori del porting. `2783`, l'errore del porting di ciascun motore a 16.1.2 ([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)), è uscito da ogni percorso a 16.1.3 ([#358](https://github.com/knowvah/dot-engine/issues/358)). Quattro dei sette errori dell'oracolo di `fdp` sono il [salto del rendering](#render-skip-16-1-2) su `fdp` stesso.

(L'universo è passato da 933 a 942 con graphviz 16.1.3 senza modifiche al porting. 11 id sono entrati nell'insieme conformant del rilevamento `dot`: `1367` (input fedele ai byte, `678646ad`), i cinque id di #314 le cui immagini il nativo ora trova, e cinque input ammessi da #298. `2783` e `2784` ne sono usciti (#358).)

(L'universo è passato da 898 a 933 con graphviz 16.1.2 senza modifiche al porting: 53 id che correzioni precedenti del porting avevano già reso conformant sono entrati nei rilevamenti quando il rilevamento `dot` è stato rieseguito, e i 18 id del salto del rendering sono usciti.)

(La percentuale di superamento di `fdp` è salita dal 77.5% perché il
rilevamento precedente, registrato nel repository, precedeva lo stato del porting
della missione precedente.
La percentuale di superamento di `neato` è salita dal 90.5% quando i kernel di stress
fusi del disassemblato di 16.1 hanno raggiunto il percorso kD di produzione (seguiti
post-16.1, parte 5, T15): 83 id che divergevano per deriva del solver ora superano il
confronto, tra cui il residuo per singolo id accettato in precedenza `2619_2`, la cui
accettazione è revocata; a graphviz 16.1.2 i due id `neato` fuori da ±0.5pt erano `2784` (A10) e `2371` (deriva A1); a 16.1.3 `2784` è fuori dai percorsi e `2371` è l'unico.)

(Il primo rilevamento, il 2026-07-11 su 762 elementi, misurò 263/311/260 entro
±0.5pt — il salto alle percentuali attuali è dovuto alle correzioni per singolo id
arrivate da allora, soprattutto la gestione di `user_pos`/`P_SET` di neato non
ancora portata, il consolidamento dell'inizializzazione dei motori e la
correzione macro-vs-funzione di `setEdgeType`.)

A differenza del primo rilevamento, ogni riga divergente dell'universo di 942 elementi
è attribuita singolarmente rispetto a graphviz 16.1.3: il banco di iniezione
(`test/corpus/attribute-divergence.ts`) fornisce al porting l'`ND_pos` pre-instradamento
dell'oracolo nativo e ripete il confronto, e ogni id divergente attuale è
`drift-exonerated` (instradamento ed emissione del porting riproducono esattamente
l'oracolo una volta rimossa la deriva del solver) tranne fdp `2717` (un [porting pendente per 16.1.2](#pending-16-1-2-ports)), fdp `1436`
([#211](https://github.com/knowvah/dot-engine/issues/211): sette dei suoi sottografi condividono lo stesso nome, quindi il banco non può collocarne
i box) e sfdp `graphs-clustlabel` ([#315](https://github.com/knowvah/dot-engine/issues/315)). Le sei righe fdp `2768`,
`2768_1`, `2768_2`, `2769`, `2769_1` e `2769_2` indicano `drift-exonerated` ma
sono il difetto deterministico [#224](https://github.com/knowvah/dot-engine/issues/224); non sono accettate sotto A1. Uno è un residuo per singolo id accettato a parte: la deriva di `pow` della libm dell'host di `241_0` su sfdp (rediagnosticata da T28; la sua riga di iniezione indica `drift-exonerated` da `12dddc48`). Il layout NaN di sfdp `2556` era un secondo residuo; coincide con il nativo da [#208](https://github.com/knowvah/dot-engine/issues/208) e la sua accettazione è ritirata ([A6b](#a6b-degenerate-nan-layout)). `241_0` di fdp passa da
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (vedi il paragrafo su
fdp sotto A9). fdp `2471` e sfdp `2371` mantenevano posizioni delle
etichette degli archi (`lp`) che differivano dopo l'iniezione, cioè il posizionatore di
xlabel sceglieva un candidato diverso. `2471` si è risolto quando il `dotneato_closest`
del port ha iniziato ad arrotondare come la valutazione di De Casteljau fusa e il DIST2
di clang: gli ancoraggi delle etichette degli archi differivano di 1–2 ULP, il che
faceva pendere il test stretto di inclusione del posizionatore. `2371` si è risolto
quando l'R-tree del port ha iniziato a copiare i rettangoli per valore, come fa C. Il
layout fdp nativo di `2471` varia da un'esecuzione all'altra, quindi la sua riga
registra una sola esecuzione. (sfdp `42` è deriva A1, vedi
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).) L'accettazione di classe qui sotto formalizza l'insieme degli id scagionati; conteggi aggiornati nei dashboard per motore
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Dove inizia la deriva del solutore di sfdp (parte 10, T2).** Uno sfdp nativo strumentato, tracciato contro il port su id piccoli, differisce per la prima volta all'ultimo bit di `pow(dist, 1-p)` nella forza repulsiva (`lib/sfdpgen/spring_electrical.c:625,617`; port `spring-electrical.ts:260`). Su `flatedge`, `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` dà `...8811p+2` nel nativo e `...8812p+2` nel port; `graphs-p` e `1767` iniziano allo stesso modo. Il raffreddamento adattivo amplifica quel bit: raggiunge `x[0]` all'iterazione 5, `max|dx|` vale 2.4e-9 all'iterazione 100 e 3.9e-5 alla 200, e il passo si inverte all'iterazione 244. Due esecuzioni controllate lo confermano. Con i bit del nativo in esattamente quelle 8 chiamate, la traccia di 62090 righe di `flatedge` è identica, e con il vero `pow` di macOS dietro un addon Node-API, 288 dei 292 id che non passavano hanno tracce identiche bit a bit (gli altri 4, tutti `overlap=false`, differiscono solo a `xfinal`). Ordine delle operazioni e fusione nel solutore, multilivello, quadtree e codice sparso sono stati esclusi. È la libm dell'host, accettata in A1 (vedi la voce `pow` nell'elenco delle lacune note più sotto); `src/` non è cambiato, quindi i conteggi restano 632 su 929. L'esperimento solo macOS ha raggiunto circa 923 su 929; misura il `pow` dell'oracolo e non è qualcosa che la libreria possa fare su ogni host. `Math.pow` nella forza repulsiva ne supera 153 dei 292 ma fa regredire 6 id che oggi passano, quindi non è stato applicato. La riga sfdp della tabella è uguale a quella di [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 1 divergente più 291 accettati dà i 292 con graphviz 16.1.3, e un id (`linux.x86-neatosplines_neato`) vi risulta come non deterministico dell'oracolo.

**Accettazione di classe A1-drift (motori iterativi, appartenenza calcolata).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
contiene una voce di **classe** `"A1-drift"` per ogni motore iterativo (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — distinta dalle voci per
singolo id usate dalle tracce `circo`/`twopi`/`osage` qui sopra (D2,
`plans/iterative-parity-campaign/decisions.md`). A differenza di una voce per id,
l'appartenenza alla classe non viene mai elencata a mano nel registro:
`parity-report.ts` la calcola al momento del report dal corrispondente
`attribution-<engine>.json` (il banco di attribuzione per iniezione di T1,
`test/corpus/attribute-divergence.ts`) — ogni id divergente il cui `ND_pos`
nativo pre-instradamento è stato iniettato nel porting e che al nuovo confronto è
conforme a ±0.5 riceve in quel file `verdict: 'drift-exonerated'`, a indicare che
i solver iterativi dei due motori sono convergiti a layout numericamente diversi
ma ciascuno internamente coerente (una differenza di accumulo in virgola mobile
secondo la caratterizzazione A1 qui sopra, non un bug di instradamento o di
emissione del porting). Le prove per singolo id — forma del bucket, numero di
differenze di base vs. dopo l'iniezione, rilevamento di traslazione
uniforme/specchio — stanno nell'artefatto di attribuzione stesso, non duplicate
in questo documento né nel registro (D2). Un id che in seguito supera
completamente il confronto, o la cui nuova attribuzione cambia verdetto, esce
automaticamente dalla classe alla successiva rigenerazione del report — nessuna
modifica di accettazione obsoleta richiesta, e nessun fallimento del test di
guardia. I motori il cui `attribution-<engine>.json` non è ancora stato generato
rendono la classe come «attribution pending» con zero membri, identica a non
avere alcuna accettazione — la voce di classe può precedere i propri dati (vedi
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Misurazione del testo (metriche dei font) → layout guidato dalle etichette — CHIUSA <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Stato (2026-07-01): chiusa.** Nessun id del corpus è più accettato sotto questa
classe; la sezione è conservata come documentazione storica del meccanismo e del
punto di estensione `TextMeasurer` iniettabile che lo ha neutralizzato. Le
successive correzioni alla misurazione del testo (il passaggio a
`EstimateTextMeasurer`, le metriche verticali sensibili al font, la correzione dei
byte UTF-8 non ASCII) hanno risolto quasi ogni divergenza di layout guidata dalle
etichette che un tempo viveva qui. **`proc3d`** — l'ex esempio canonico di A2 — è
pienamente **`conformant`** su tutte e tre le directory del corpus
(`graphs-`/`share-`/`windows-proc3d`): bbox coincidente, zero differenze nei dati
dei percorsi, zero differenze negli ancoraggi delle etichette.

**Gli ultimi membri ritirati (2026-07-01).** La **famiglia `NaN`**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) è rimasta qui molto a lungo pur
avendo già la geometria dei nodi esattamente uguale a C (76/76 punti di
riferimento). Il suo vero residuo — 8 estremi di archi rettilinei su quattro
coppie di cicli di lunghezza 2 con direzioni opposte (`Target↔TThread`,
`Interp↔InterpF`, `Event↔Target`, `AtomProperties↔NRAtom`) spostati di 6–14 pt —
è stato rianalizzato e si è rivelato **non essere affatto un effetto delle
metriche dei font**, ma due difetti del porting nell'instradamento multi-arco di
dot (missione `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Ordine delle corsie delle coppie opposte.** Il porting riordinava ogni gruppo
   di archi paralleli per seq di creazione originale prima di assegnare gli
   scostamenti delle corsie Multisep; C assegna le corsie nell'ordine raccolto da
   edgecmp (prima il rappresentante MAINGRAPH in avanti, poi il membro AUXGRAPH
   invertito — `dotsplines.c:419`, `make_regular_edge:1885-1907`). Un ciclo di
   lunghezza 2 il cui membro invertito era dichiarato per primo disegnava ogni
   arco sul corridoio da 18 pt dell'altro.
2. **Falsa adiacenza piatta sugli archi uniti tra ranghi diversi.** `markAdjacent`
   marcava le voci di `ND_other` senza la guardia dello stesso rango di C
   (`flat.c:272-276`), lasciando che il cortocircuito per adiacenza piatta di
   `groupSize` inghiottisse le interruzioni di gruppo di portcmp.

Con entrambe le correzioni portate fedelmente, la famiglia è **`conformant`** su
tutte e tre le directory (per elemento: 0 nodi, 0 archi differenti), e lo stesso
meccanismo ha chiuso `42`, `clust2`, `ngk10_4` (structural-match → conformant) e
ha spostato `b124` da diverged a structural-match — tutti su coppie di cicli di
lunghezza 2/parallele.

**Entrambi i lati del rilevamento eseguono lo stesso estimatore — la misurazione è
neutralizzata.** L'oracolo `dot` nativo gira con un `GVBINDIR` headless
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) che crea collegamenti
simbolici solo ai plugin `core` e `dot_layout` — nessun plugin di impaginazione
del testo `gd`/`pango`/`quartz`. Con quello slot vuoto, graphviz ripiega sul suo
`estimate_textspan_size` integrato. L'`EstimateTextMeasurer` del porting in
TypeScript (`src/common/textmeasure.ts`) è un porting fedele della stessa routine
ed è l'impostazione predefinita in Node, risolto da `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Entrambi i lati di ogni confronto di
parità misurano quindi il testo con lo stesso identico estimatore** — gli
avanzamenti reali dei glifi di FreeType/pango non entrano mai nel confronto. Per
questo una regressione di verdetto qui indica il codice di layout, non un font, ed
è per questo che correggere i bug dell'estimatore stesso (conteggio dei byte
UTF-8, sensibilità al font delle metriche verticali) ha chiuso la maggior parte
di questa classe invece di restringere soltanto un divario di metriche dei font.

**Il punto di estensione `TextMeasurer` iniettabile.** Questa neutralizzazione è
possibile solo perché la misurazione del testo è un punto di estensione
deliberato, non cablato in nessuno dei due motori. `TextMeasurer` è
un'interfaccia a un solo metodo (`measure(text, font, size, flags) → {w, h, …}`)
iniettata come dipendenza in ogni punto di chiamata che dimensiona le etichette —
`polyInit`, `recordInit`, `initEdgeLabels` e `makeNodeLabel` ricevono ciascuno il
misuratore come parametro; nulla misura il testo tramite uno stato globale. Viene
fissato per test/CI con `setTextMeasurer(...)` oppure `GV_TEXT_MEASURER=estimate`.
Il punto di estensione permette anche di *dimostrare* che un residuo è dovuto solo
alla misurazione: si fornisce al porting le larghezze esatte misurate da C
(catturate dall'oracolo) e si verifica se il layout riproduce allora esattamente
C. Quell'esperimento è ciò che in origine ha giustificato il verdetto A2 per
`proc3d` (vedi l'appendice storica più sotto) — la tecnica resta valida. Il suo
inverso ha ritirato la classe: poiché la misurazione era dimostrabilmente
neutralizzata su entrambi i lati del rilevamento, il residuo sugli archi di `NaN`
non poteva essere un effetto delle metriche dei font, il che ha forzato la nuova
diagnosi che ha trovato i due difetti di instradamento descritti sopra.

::: details Analisi storica (superata il 2026-06-30) — conservata a titolo documentale
Il materiale che segue descrive uno stato precedente di questa classe, prima che il
passaggio a `EstimateTextMeasurer`, le metriche verticali sensibili al font e la
correzione dei byte UTF-8 non ASCII la chiudessero in gran parte. Non descrive più
il comportamento attuale — è conservato solo perché non vada perso il ragionamento
che ha portato fin qui. In particolare: (1) i numeri di larghezza «C nativo» nella
tabella di misurazione qui sotto sono valori **FreeType** di un percorso di
rendering con font reali; il rilevamento di parità non esercita mai quel percorso
— entrambi i lati eseguono `estimate_textspan_size` (vedi sopra) — quindi la
tabella non riflette il modo in cui la parità viene misurata oggi; (2) le figure
di sovrapposizione e i rendering golden/ours qui sotto raffigurano un `proc3d`
**non appartenente al corpus** (`graphs/directed/proc3d.gv`, ~2620 pt) che non fa
parte del rilevamento di parità; le varianti `proc3d` del corpus sono ora
conformi con zero differenze, quindi non c'è alcuna sovrapposizione da mostrare
per esse; (3) la narrazione sulla x dei nodi di `NaN`/`ratio=compress` qui sotto è
superata — la misurazione attuale mostra che tutti i 76 punti dei nodi coincidono
esattamente, quindi la catena errore di larghezza → spostamento dei nodi che
descrive non vale più per `NaN`.

**`NaN` con `ratio=compress` (storico).** La famiglia `NaN.gv`
(`orientation=landscape; ratio=compress; size="16,10"`) era un caso A2 il cui
verdetto all'epoca si fermava a *diverged* invece che a *structural-match*. Il
percorso network simplex della x con compress era fedele — ogni input dei vincoli
coincideva con C (valore del vincolo di larghezza, minlen di `containNodes`,
numero di archi ausiliari 471/peso 1612, `lrBalance` e ordini dei ranghi, tutti
identici) *tranne* le semilarghezze di 9 nodi, che il misuratore riportava più
larghe di 0.5–1.03 pt rispetto a C. L'impaccamento a peso 1000 di
`ratio=compress` rendeva **vincolanti** i vincoli di separazione sinistra-destra
normalmente lassi, così quell'errore di larghezza sotto il pixel — invisibile
senza compress — emergeva come uno spostamento interno della x di −3..−5 pt. Quello
spostamento faceva superare di 0.55 pt la parete del riquadro di un nodo alla
spline rettilinea `Target<->TThread`, così il router la piegava in un pezzo di
bezier in più (7 punti contro i 4 di C) — uno scarto *strutturale*, da qui
*diverged*. Forzando le 9 larghezze ai valori di C si riproduceva esattamente C
(x dei nodi 53/76→0/76 fuori; spline 7→4 punti), a conferma che il residuo era al
100% dovuto alle metriche dei font a monte, non al codice di compress o delle
spline, **per quella ex divergenza**. Prove complete (con un confronto visivo
affiancato golden-vs-ours + la sovrapposizione dello scarto spline da 4 contro 7
punti): `plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (testo
descrittivo: `…/nan-compress-xcoord.md`).

**Esempio di misurazione delle metriche dei font (storico — FreeType vs estimate).**
Graphviz nativo, eseguito con un vero plugin di impaginazione del testo (non
l'oracolo headless usato dal rilevamento di parità), misura il testo con gli
avanzamenti dei glifi di FreeType/libgd. L'`EstimateTextMeasurer` del porting non
replica un rasterizzatore di glifi. Per la maggior parte delle stringhe i due
coincidono esattamente; per alcune differiscono di una frazione di punto. Esempio
misurato — Times-Roman 14 pt, la stringa `"/home/ek/work/src/lefty/lefty.c"` (31
caratteri):

| | larghezza |
|---|---|
| C nativo (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimate) | 176.75 pt |
| differenza | **+0.75 pt (+0.43%)** |

L'altra riga di etichetta dello stesso nodo, `"93736-32246"`, è stata misurata in
modo **identico** (96.00 pt in entrambi) — l'errore dipende dalla stringa e si
accumula per glifo, non è un fattore di scala uniforme. Questo divario
FreeType-vs-estimate è reale ma **non** è ciò che il rilevamento di parità misura
(entrambi i lati eseguono `estimate`); conterebbe solo se l'output di
@knowvah/dot-engine fosse confrontato con un rendering C con font reali al di
fuori di questo rilevamento.

**Effetto a valle sull'ex divergenza di `proc3d` (storico).** La larghezza
dell'etichetta determina la dimensione del nodo, che determina il layout:

1. Un'etichetta più larga → un riquadro del nodo leggermente più largo (per un
   nodo *ellisse*, la larghezza è ulteriormente scalata di √2, quindi +0.75 pt di
   testo → +0.53 pt di semilarghezza).
2. Le semilarghezze dei nodi fissano i vincoli di separazione sinistra-destra del
   network simplex delle coordinate x; quei vincoli sono arrotondati con
   `ROUND()` a interi, quindi una variazione di larghezza sotto il pixel può far
   passare un vincolo da *N* a *N+1*.
3. Il network simplex sceglie allora un'assegnazione x intera diversa — ma
   ugualmente ottimale — spostando alcune posizioni x dei nodi di 1–2 unità.

Per il `proc3d.gv` non appartenente al corpus (`graphs/directed/proc3d.gv`, ~2620
pt, non membro del rilevamento di parità), ciò ha prodotto una differenza di
**≤ 3.55 pt** nell'estensione x (**0.13%**), sovrapposta qui sotto — **verde = `dot`
C nativo (golden), rosso = @knowvah/dot-engine (nostro)**:

![Sovrapposizione proc3d golden vs. nostro: verde = C, rosso = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Ingrandita, la frangia compariva quasi interamente sulle lunghe etichette ovali
dei percorsi di file:

![Sovrapposizione proc3d, ingrandita sulle ampie etichette ovali dei percorsi: verde = C, rosso = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — `dot` nativo | Nostro — @knowvah/dot-engine |
|---|---|
| ![proc3d renderizzato da Graphviz in C](/img/proc3d-golden.svg) | ![proc3d renderizzato da @knowvah/dot-engine](/img/proc3d-ours.svg) |

La trattazione autonoma (causa radice, numeri per singola metrica, comando per
riprodurre) è in una pagina a parte:
[**proc3d — la divergenza canonica A2 nelle metriche dei font (storica)**](/it/divergences-proc3d-a2).
Quella pagina descrive una divergenza risolta su un input non appartenente al
corpus; le attuali varianti `proc3d` del corpus sono conformi.

**Perché fu accettata all'epoca.** Far coincidere al byte gli avanzamenti per
glifo di FreeType su ogni font e stringa avrebbe richiesto di replicarne le
tabelle delle metriche, l'hinting e l'arrotondamento — grande, fragile e comunque
non garantito esatto. Il misuratore del testo è una primitiva condivisa: ogni
etichetta del corpus passa da lì, quindi una correzione mirata a una stringa
rischiava di far regredire altre per un beneficio impercettibile.
:::

### A3. Pareggio di `hypot` nell'instradamento delle spline (`dot`) — CHIUSO {#a3-hypot-tie-break-in-spline-routing-dot}

**Stato (2026-10-12): chiuso.** Nessun id del corpus è più accettato in questa
classe; la sezione è conservata come documentazione storica del meccanismo. Gli ex
membri (`2368`, `graphs-b100`, `graphs-b104`, `241_1`, `2413_1`, `2413_2`,
`graphs-decorate`, `2371`) sono tutti **`conformant`** nel rilevamento ex novo
(`test/corpus/parity-probe.json`).

**Meccanismo, e che cosa l'ha chiuso.** L'adattatore delle spline (`Proutespline`
-> `findMaxDev`, `src/pathplan/route.ts`) divide una bezier adattata nel punto
interno del percorso di massima deviazione. Su un canale geometricamente simmetrico
le deviazioni candidate differiscono di ~1 ULP, quindi il vincitore è deciso
dall'aritmetica dell'ultimo bit. Al porting era stato attribuito un divario
irriducibile («l'`hypot` di Apple non coincide con nessun `hypot` portabile») e lo
si era compensato con un pareggio tollerante, equivariante per traslazione.
Quell'attribuzione è stata smentita: il pareggio è deciso dall'aritmetica *esatta*
di C, che è riproducibile. Il commit `cdf597bc` (`fix(pathplan): split splines at
C's max-deviation point bit for bit`) l'ha portata: l'`hypot` di libm per la
distanza (`route.c:448`), il confronto rigoroso `>` di C (`route.c:139`) e la
fusione `fp-contract` di clang per la valutazione della bezier (`route.c:137-138`),
i determinanti di `mkspline` (`route.c:181-183`), `dot` (459), `normv` (413), `B01`
(488) e `B23` (494). Il pareggio tollerante è sparito; il nodo di giunzione di
`241_0` è fissato nel riferimento di instradamento di C, perché C non è
equivariante per traslazione su tali pareggi. Questo ha chiuso `2368`, `2371`,
`2413_1`, `2413_2`, `graphs-b100`, `graphs-b104` e `graphs-decorate`. Con graphviz 16.1.1 `2368` divergeva di nuovo per un motivo non correlato, la modifica di `flat_reorder` del nativo ([#158](#pending-16-1-1-ports)); è di nuovo conformant ora che la modifica è stata portata.

`241_1` non era un pareggio di `hypot`: è stato chiuso da `87347711` (`fix(dot):
match port-less edge endpoints in flat-adjacent aux layout`). C raggruppa tutti gli
archi piatti adiacenti che condividono un arco principale in un'unica chiamata a
`make_flat_adj_edges` e verifica la presenza di porte sull'intero gruppo, quindi un
fratello senza porta di un arco con porta viene instradato attraverso il grafo
ausiliario. Il porting suddivideva il gruppo in base alla presenza di porte e
instradava il fratello tramite `makeSimpleFlat`, il cui ritaglio cade in un diverso
punto di `bezier_clip` (54.28 contro 54.46 nativo).

Entrambe le correzioni sono state verificate con rilevamenti del corpus ex novo
senza regressioni (righe del journal «T5 land» e «T6 land»,
`plans/plantuml-tracker-2/decision-journal.md`).

**Evidenza prima della correzione (storica).** `2368` era il membro di
riferimento. Il suo arco `376->76` si divideva verso l'angolo opposto rispetto a C;
il grafo e i percorsi di C e del porting di quell'arco prima della correzione sono
conservati per memoria.

::: details Definizione del grafo (`2368.dot`)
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


### A4. Oracolo in uno stato riconosciuto come difettoso (la famiglia init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Da graphviz 16.1.2 l'oracolo non scrive nulla per questa famiglia.** `dot`
> ora salta il rendering quando il layout segnala un errore, quindi `1581`,
> `1939`, `2470`, `2471`, `2796`, `2825` e `graphs-structs` sono errori
> dell'oracolo nel rilevamento, non righe conformant o diverged; `1435` non è
> toccato. Il porting continua a renderizzarli come descritto qui sotto. Vedi
> [salto del rendering 16.1.2](#render-skip-16-1-2). Il testo qui sotto descrive
> lo stato fino a graphviz 16.1.1.

**Interessati (rilevamento graphviz 16.1):** `1435` (structural-match, maxΔ 0.39 su
un punto di controllo di spline; era 503 con l'oracolo 15.x — il calo non è stato
isolato con una bisezione) e `1581` (diverged: conteggio dei figli di primo livello
39 contro 22, maxΔ 0). I
membri della famiglia `1939` e `2825` sono **conformant** e non hanno voce, e
`2470` e `graphs-structs` si sono aggiunti a loro il 2026-07-11 (entrambi sono
diventati conformi dopo le correzioni all'adiacenza-spill/chancmpid di ortho, a
`polylineMidpoint` con fmadd e all'arrotondamento half-even dei pareggi — il
porting ora riproduce esattamente l'output di recupero dell'oracolo, compresi gli
identici archi persi); le loro voci di accettazione sono ritirate. **`2796` e `2471` si sono aggiunti a
loro con graphviz 16.1** (entrambi `conformant` nel rilevamento ex novo, voci di
accettazione ritirate): il porting e l'oracolo 16.1 ora concordano sull'output di
recupero di `init_rank`, compresi gli archi persi. La causa non è stata isolata con
una bisezione (il porting dotgen 16.1 `3cfbf55c` e la correzione del consumo degli
archi persi `5b6b9bfc` sono i candidati); la descrizione di `init_rank` qui sotto è
conservata come meccanismo della classe, e i due id sono fissati come conformi dal
rilevamento di parità.

`1581` e `2825` erano casi di recupero dopo crash (missione
fix-element-count-bucket): input da fuzzer/degeneri per cui i test upstream
verificano **solo** che dot non vada in crash (`test_1581`: nessuna violazione
ASan; `test_2825`: nessun crash quando `rebuild_vlists` restituisce -1). C incappa
in un `Error:` interno (`install_in_rank` / `rebuild_vlists: lead is null`) e il
suo recupero scarta il contenuto del layout; il porting arriva alle **identiche
decisioni di eliminazione dei rankset** (parità degli avvisi verificata: gli
stessi nomi di nodo/grafo negli avvisi «already in a rankset» di `mark_clusters`,
cluster.c:317-320).

`2825` è ora pienamente chiuso. La missione fix-2825-rebuild-vlists (successiva a
1581) ha prima chiuso il divario di un livello: il porting raggiunge l'*esatto*
stato di errore interno di C — stderr identico byte per byte, compreso l'ordine
dei messaggi (`Error: rebuild_vlists: lead is null for rank 1` poi la
continuazione `agerr(AGPREV, ...)` senza prefisso `concentrate=true may not work
correctly.`) — con `dotLayoutPipeline` che propaga correttamente il fallimento di
`dot_position` saltando `dot_splines`/`dotneato_postprocess`, come il `dotLayout`
di C (`if (r != 0) return r;` dopo `dot_position`, dotinit.c:322-325). Un seguito
(parte 2) ha poi chiuso il divario rimanente nel livello di rendering:
l'`emit_node` di C condiziona ogni nodo a `node_in_box(n, job->clip)`
(emit.c:1806-1809), e su questo percorso di interruzione `job->clip` è degenere
perché `GD_bb` non è mai stato impostato da `set_aspect` (dentro la coda saltata
di `dot_position`) — quindi C emette *zero* nodi, solo le cornici dei cluster
(anch'esse degeneri). Il porting ha portato quello stesso controllo
`node_in_box` (`src/gvc/device.ts:renderNode`, usando `job.bb`/`job.pad` come
equivalente a pagina singola di `job->clip`) e ha smesso di ricalcolare un bbox
plausibile dalle posizioni dei nodi quando `g.info.bb` non è impostato
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` alla lettera, riflettendo
`gvc->bb = GD_bb(g)` di `init_gvc`, emit.c:3272) — ogni motore di layout imposta
già da sé `g.info.bb` prima che `render()` giri su ogni percorso senza
interruzione, quindi questo è identico byte per byte sui grafi sani e cambia
l'output solo su questo percorso di interruzione. `2825` è ora `conformant`
(output di 4 elementi, identico byte per byte all'oracolo). Vedi
`.agent-notes/2825-rebuild-vlists-abort.md` per la traccia completa del
meccanismo di entrambe le parti. `1581` non raggiunge mai lo stato incoerente (un
*diverso* bug upstream della finestra dei cluster, non `rebuild_vlists`), quindi
dispone per intero il proprio grafo sopravvissuto — quel divario resta aperto.
L'output dell'oracolo su `1581` sono detriti di recupero senza semantica definita
upstream. Prove:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md).
Su ognuno di questi input è l'**oracolo C** a essere difettoso, per ammissione
dello stesso graphviz: `2471`, `1939` e `1435` sono
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
upstream (issue
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), cfr.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); l'unico tentativo
di correzione, la [draft MR !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
resta una bozza non integrata (ultima modifica 2026-03-20). `graphs-structs` è
l'antica classe di perdita nell'instradamento dei record (#102/#242/#274/#1323)
che graphviz 15.0.0 stabile renderizza correttamente — una regressione
dell'oracolo in build di sviluppo.

**Che cosa fa C.** Sui membri `init_rank` (`2796`, `2471`, `1939`), il grafo
ausiliario delle coordinate x di dot nativo chiude un ciclo orientato attraverso
gli archi di vincolo delle pareti dei cluster; il suo
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
non riesce a scandire ogni nodo, stampa `Error: trouble in init_rank`, e il
layout prosegue da quello stato di recupero — su `2471`/`2796` finendo in detriti
di triangolazione di `Pshortestpath` e archi persi. Su `1435` e `graphs-structs`
la fase difettosa è pathplan stesso (vicoli ciechi della triangolazione per
ear-clipping; un arco di porta di record perso).

**Input verificati, poi resi fedeli (questa è la parte portante).** La missione
`verify-oracle-bug-family`
([brief](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
ha estratto, riga per riga, il grafo dei vincoli che entrambi i lati forniscono
al network simplex, per ogni membro della famiglia — e ha scoperto che il
comportamento «pulito» precedente del porting su questa famiglia derivava da
**quattro veri difetti del porting**, tutti corretti:

1. `flatEdges` saltava la chiamata a
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   di C, lasciando obsolete le finestre di rango dei cluster dopo l'inserimento
   dei vnode delle etichette piatte (questo da solo faceva perdere al porting **9**
   archi su `2471` dove C ne perde 6).
2. La penalità per archi dello stesso `group` scattava sui self-loop invece che
   sugli estremi dello stesso gruppo non vuoto
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` usava il valore `_WIN32` di C, 100; la piattaforma dell'oracolo usa
   1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Un vicolo cieco della triangolazione interrompeva `Pshortestpath` invece del
   warn-and-continue + ripiego a linea retta di C
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Dopo la correzione, i dump dei vincoli NS della famiglia sono **identici riga per
riga** a C (253 chiamate rank2 su `2471`; tutte le chiamate su
`1939`/`1435`/`graphs-structs`), e il porting segue C attraverso il recupero
riconosciuto come difettoso: stessi archi persi (`3->16` su 2796; gli identici 6
su 2471), stessi alberi di elementi. `1939` è diventato pienamente conforme. I
residui scarti numerici (e i detriti di pathplan differenti di 1435) sono
comportamento *interno* allo stato di recupero, che la politica del progetto
deliberatamente non insegue.

**`2723` (segfault; fissato, non inseguito).** `dot` nativo va in segfault
(uscita 139) su `tests/2723.dot` (non orientato, gruppi `rank=same`, archi con
etichetta), quindi C non ha alcun output con cui confrontarsi. L'[issue
upstream #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) è aperta e
`tests/test_regression.py:test_2723` è `xfail`. Il porting lancia
`InternalError` (`INTERNAL_ERROR`, con una causa `TypeError` da
`src/layout/dot/flat.ts:flatLabelYpos`, dove `rank[r-1]` è undefined). Senza un
oracolo corretto il fallimento onesto resta e il porting non viene modificato;
`src/layout/dot/flat-2723.test.ts` lo fissa. Aggiorna quel test se upstream
risolve il problema.

**Nota di politica.** La precedente posizione su A4 («il porting soddisfa le
aspettative dell'issue; non replicare») si basava sulla convinzione che il grafo
ausiliario aciclico del porting derivasse da una variante locale benigna. Non era
così — derivava dal difetto (1), che ha dimostrabilmente smarrito `2471`. Ha
vinto la fedeltà al sorgente C: il porting ora riproduce gli esiti di C
riconosciuti come difettosi a partire da input verificati identici, e ogni voce
qui dovrebbe essere **rimisurata quando upstream risolve l'issue corrispondente**
(l'output dell'oracolo cambierà; aspettati che questi id si accendano come
regressioni a quell'aggiornamento — è voluto, non è marciume).

**Prove.** Pagine di confronto per singolo id (rendering affiancati + registri
delle prove):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`2796 post-fix addendum`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(riferimento pre-correzione conservato in
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Artefatti di diagnosi: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Byte di input non validi (rappresentazione della codifica) {#a5-invalid-input-bytes-encoding-representation}

**Interessato:** `1367` (diverged, maxΔ 0 — esattamente una differenza
strutturale).

**Che cosa differisce.** Il file di input contiene un byte di coda UTF-8 isolato
(`0x80`) dentro il nome di un nodo. C tratta i byte di coda isolati 0x80–0xBF come
«caratteri validi che rappresentano sé stessi» (`lib/common/utils.c:1200-1207`,
nessun avviso), e il testo `<title>` del nome del nodo aggira del tutto la
conversione del set di caratteri (i byte di `agnameof` fluiscono direttamente in
`gvputs_xml`). L'SVG dell'oracolo contiene quindi il byte grezzo e **non è UTF-8
valido** nonostante la codifica dichiarata. Il porting decodifica l'input UTF-8
non valido col ripiego latin1 (`0x80 → U+0080`) ed emette UTF-8 ben formato
(`\xc2\x80`).

**Perché è accettato.** Il confine di I/O del porting sono le stringhe JS
(libreria per browser). Un byte grezzo non valido non può fare il giro completo
attraverso il valore di ritorno stringa di `renderSvg`; far coincidere i byte con
C significherebbe corrompere la codifica dell'output per ogni consumatore. Il
ripiego latin1 rispecchia la semantica di recupero «trattato come Latin-1» dello
stesso C (`utils.c:1249`). È un vincolo sotto il codice — lo strato di
rappresentazione — non un comportamento portabile che abbiamo rifiutato di
portare. Tutto il resto in 1367 è conforme: i conteggi degli elementi (23
polyline / 103 text / 44 polygon / 24 path) e tutte le coordinate coincidono dopo
la correzione di decorate (T6).

**Lo stesso vale per gli avvisi HTML `SIDES`.** `sidesfn` (`lib/common/htmllex.c`)
avvisa una volta per ogni byte del valore che non è `l`, `t`, `r` o `b`. Stampa il
byte con `%c` e il suo valore `char` con segno con `%d`. Per una lettera non ASCII
(`é` è `0xC3 0xA9`), la versione nativa scrive due byte isolati, quindi anche il suo
stderr non è UTF-8 valido. Il porting stampa gli stessi due avvisi con gli stessi
numeri (`-61`, `-87`). Poiché i suoi avvisi sono stringhe JS, mostra ogni byte come
il carattere con quel punto di codice Latin-1 (`Ã`, `©`).

**Lo stesso vale per alcuni riferimenti numerici a carattere nelle etichette.** `htmlEntityUTF8` (`lib/common/utils.c`) scrive da sé il valore di un riferimento su uno-tre byte. Per `&#127;`, `&#2047;`, un surrogato (da `&#55296;` a `&#57343;`) e qualsiasi valore oltre `0xFFFF` (`&#128512;` dà `FF 98 80`), quei byte non sono UTF-8 valido e la versione nativa li scrive così come sono. Il port scrive il carattere indicato dal riferimento. La larghezza del testo è stimata per byte, quindi anche la larghezza dell'etichetta può differire. Le etichette HTML non sono interessate: expat decodifica i loro riferimenti in UTF-8 valido.

**Prove.** Pagina di confronto di
[`1367`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(rendering affiancato + registro delle prove).

---

### A6. Overflow della tela con `unsigned int` su input degenere {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Interessati:** nessuno. sfdp `2556` (un layout NaN) coincide con il nativo da [#208](https://github.com/knowvah/dot-engine/issues/208); vedi [A6b](#a6b-degenerate-nan-layout). `1314` — un input derivato da un fuzzer (`fontsize="991836031967s8"`)
la cui dimensione di font assurda gonfia il disegno a ~2.75e11 pt — è **conformant** con graphviz 16.1 e la sua
accettazione è ritirata: il porting ora restringe la dimensione della pagina come fa
la conversione `ROUND` nativa (`47f3165d`) e costruisce il ritaglio della pagina
nell'ordine di `setup_page` (`da6c4a53`). I paragrafi sul meccanismo qui sotto
descrivono la differenza originale.

**Che cosa succede.** C memorizza `job->width` / `job->height` come **`unsigned
int`** (`gvcjob.h:327-328`). Il `ROUND(...)` della enorme dimensione in punti
(`emit.c:1249-1250`) fa overflow a 32 bit e va a capo modulo 2³², e il backend SVG
lo emette attraverso un `%d` **con segno** (`gvrender_core_svg.c:258-259`) — così C
stampa `height="-425618343"`. Il porting mantiene il valore matematicamente
coerente (senza wrap). Ogni altro valore — `cx/cy/rx/ry` dell'ellisse del nodo, il
`translate` della radice, il poligono, il `font-size` del testo — è identico byte
per byte; differiscono solo larghezza/altezza del `<svg>` di primo livello.

**Perché non lo inseguiamo.** Replicare l'overflow intero a 32 bit di C non è un
comportamento di layout che valga la pena portare, e l'input è degenere. Da
rivedere se upstream corregge l'overflow (ad es. allarga il campo o limita la
dimensione).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Layout NaN degenere (`sfdp`, `repulsiveforce` patologico) — CHIUSO {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Stato (2026-11-30): chiuso.** `2556` coincide con il nativo in `plain`,
`plain-ext`, `dot`, `xdot`, `svg` e `json` da
[#208](https://github.com/knowvah/dot-engine/issues/208), e la sua accettazione è
ritirata. La sezione è conservata come documentazione storica.

**Classe.** `repulsiveforce=100` (⇒ la forza repulsiva usa `pow(dist, 101)`) porta
il solver spring-electrical a **NaN in entrambi i motori**. L'oracolo nativo
stesso emette posizioni di nodi e archi tutte `nan` e un riquadro di delimitazione
degenere. Differiva solo il modo in cui ciascun lato scriveva quel layout.

**Meccanismo.** Questa sezione diceva che C arrotonda `NaN` a `int`. Era
sbagliato. `compute_bb` parte con il suo riquadro da `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) e lo espande con `fmin` /
`fmax` (`expandbp` e `expandbbf`, `lib/common/geomprocs.h:45-66`), che
restituiscono l'altro operando quando uno è NaN. Nessun riquadro di nodo e nessun
punto di spline entra nel riquadro, che quindi mantiene i valori iniziali, e la
traslazione per l'angolo in basso a sinistra dà `bb="0,0,-4.295e+09,-4.295e+09"`.
Il porting partiva da ±Infinity, espandeva il riquadro con `Math.min` / `Math.max`
(che restituiscono NaN) e ripiegava su un riquadro nullo.

**Chiuso ([#208](https://github.com/knowvah/dot-engine/issues/208)).** Le due
copie di `compute_bb` del porting usano i valori iniziali di C e `fmin` / `fmax`,
e confrontano per le etichette come fa `addLabelBB` (`src/common/compute-bb.ts`);
`plain` stampa `nan`, `inf` e `-0` come fa `%.5g` di C (`lib/common/output.c:71`).
Le draw op degli archi che questa sezione elencava non differivano più quando è
iniziato #208: `xdot` differiva solo in `bb` e nel poligono di sfondo. La stessa
modifica dà il layout NaN del nativo per neato `mode=sgd` quando i due nodi di un
termine coincidono (`lib/neatogen/sgd.c:223-225` non ha un test dello zero; il
porting prima saltava il termine).
Una differenza su un layout di questo tipo resta aperta e non è accettata: quando
ogni punto di un arco con etichetta è NaN, il nativo va in abort in
`polylineMidpoint` (`lib/common/splines.c:1224`) e il porting restituisce un output
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Correzioni al porting che hanno reso raggiungibile questo caso (non liquidate —
bug reali).** Prima di esse, il porting non riusciva nemmeno a raggiungere lo
stato degenere: (1) `armPow` (`src/common/arm-pow.ts`) lanciava un'eccezione su
qualunque argomento fuori dal percorso veloce; ora porta l'intero ramo dei casi
speciali di `pow.c` di ARM così `pow(NaN, y) = NaN` come in libm. (2) `bezierClip`
(`src/common/splines-geom.ts`) girava all'infinito su punti di controllo NaN
perché il suo test di convergenza era la semplice negazione di `while (ABS > .5)`
di C (equivalente per valori finiti, non per NaN); ora rispecchia esattamente C e
termina su NaN. Entrambe sono fedeli a C e riguardano solo input NaN.

---

### A7. Confine di arrotondamento della parete del riquadro con `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Interessati:** `graphs-honda-tokoro` e (aggiunto il 2026-07-28, nuovo
nell'universo di 905 elementi) il suo gemello della directory `graphs/directed/`
`tree-graphs-directed-honda-tokoro` (entrambi structural-match, maxΔ ≈ 1 pt
sull'unico arco `n012->n011`). Il gemello differisce solo per gli attributi
`samearrowhead`, che non toccano l'instradamento di questa coppia — la sua
geometria `n012->n011` è identica byte per byte all'id accettato sia sul lato del
porting sia su quello dell'oracolo, quindi il meccanismo seguente si trasferisce
alla lettera.

**Che cosa differisce.** La parete del riquadro del corridoio di testa di
`maximal_bbox` cade a x=90 interna in C contro x=89 nel porting per la porta
condivisa `samehead` dei due paralleli `n012->n011`. La costruzione della porta
condivisa (`buildSharedPort`) e il raggruppamento dei paralleli sono entrambi
conformi al byte a C; il divario di 1 px è puramente un artefatto del confine di
arrotondamento di `round()` — ~1e-14 di rumore in virgola mobile a monte fanno
passare all'intero vicino un valore che si trova esattamente su un confine `.5`.
La formula di `maximal_bbox` del porting rispecchia già esattamente quella di C.

**Perché non lo inseguiamo.** `round()` è una primitiva da cui passa ogni arco
instradato del corpus; ritoccarne il comportamento al confine per far coincidere
questo solo caso è un rischio di regressione su tutto il corpus per 1 px su 2
archi — lo stesso vincolo di primitiva condivisa dell'arrotondamento dello scafo
di controllo annotato in `bbox-class-control-hull-vs-curve`. Diagnosi completa:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. Arrotondamento `fp-contract`/FMA vs. IEEE rigoroso (`dot`) — CHIUSO {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Stato (2026-10-12): chiuso.** Nessun id del corpus è più accettato in questa
classe; la sezione è conservata come documentazione storica. Entrambe le istanze
note sono **`conformant`**: `2620` (2026-07-11) e `2646` (2026-10-12).

**Deciso in ogni punto (2026-12-13, #336).** L'output del compilatore dell'oracolo
stesso elenca ogni moltiplicazione-addizione che clang contrae. Per ciascuna in una
funzione C presente nel porting, un registro
(`plans/issue-336-fma-contraction/harness/ledger/`) indica che cosa fa il porting: la
fonde tramite `fma()` (`src/common/fma.ts`), la lascia semplice perché il prodotto è
esatto, oppure la lascia non fusa dove lo fa il ciclo vettoriale principale
dell'oracolo. Le chiamate a `fmin`/`fmax` passano per `src/common/libm-fminmax.ts`.
`poly_init` era già fuso prima di #336. Quanto segue è storia.

**Classe.** clang arm64 compila il binario dell'oracolo con
`-ffp-contract=on`, fondendo sequenze selezionate di moltiplicazione-addizione in
singole istruzioni FMA; il porting gira su V8, che esegue un arrotondamento
IEEE-754 rigoroso. Su input identici bit per bit i due
discordano di 1-2 ULP in qualunque espressione il compilatore abbia scelto di
contrarre. Erano note due istanze, in due punti diversi, con
due diversi meccanismi di amplificazione:

- **2646** — l'ULP nasceva dentro la soluzione cubica `points2coeff`/`solve3` di
  `Proutespline` e invertiva direttamente il numero di radici dell'adattatore di
  spline.
- **2620** — l'ULP nasceva nel ciclo dell'estensione dei vertici del poligono di
  `poly_init` (dimensionamento dei nodi) ed era amplificato a valle dal troncamento
  intero fedele per rilassamento di `ortho` in un'inversione di pareggio tra
  corridoi del labirinto di pari costo.

**Chiuso: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Tre tratti lunghi in smode (`edge2575`, `edge3905`,
`edge15467`) terminano su una parete barriera con tangente parallela, quindi la
cubica di intersezione di `splinefits` ha una radice quasi doppia. `points2coeff`
costruisce quella cubica con una cancellazione catastrofica; l'oracolo fonde
`route.c:397-398` e `solvers.c:43`, perciò il porting in IEEE rigoroso otteneva un
numero di radici di `solve3` diverso, un attraversamento spurio e una dimezzatura di
`a` in più (maxΔ 42.09). La conclusione precedente che fosse irriducibile
(«emulazione software di FMA in tutto l'adattatore di spline», con una correzione
parziale confutata) è stata smentita: i punti di contrazione sono finiti ed
enumerabili. Il porting ora rispecchia ogni contrazione in `points2coeff`
(`route.c:397-398`), `splineintersectsline` (371-372, 374, 360-361, 383-384),
`solve3` (`solvers.c:41, 43, 46`) e nel suo `solve2` inlined (80, 85), e
`solve3`/`solve2`/`solve1` sono riportati nella forma di C. Tutte le 42.432
chiamate catturate di `Proutespline` di `2646` sono identiche al bit all'oracolo
(riga del journal «T7 land»). Diagnosi originale (ancora valida per il
meccanismo): `plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Interessato (storico):** `2620` (era structural-match, maxΔ 585; 423 differenze
su 24 percorsi di arco + 22 punte di freccia). **Collassato a conformant il
2026-07-11**: il porting fedele dello spill del buffer di adiacenza di `sgraph` +
la contenzione bidirezionale di `chancmpid` (vedi
`.agent-notes/ortho-maze-circo-rca.md`) ha rimosso la divergenza; la voce di
accettazione è ritirata e questa sezione è conservata come documentazione della
classe A8.

**Che cosa differisce.** La pipeline `ortho` (`splines=ortho`) è conforme al byte a
C a parità di input — dimostrato iniettando l'esatto input del labirinto di C
(coordinate, `xsize`/`ysize`) nello stadio ortho del porting: 378/378 segmenti
instradati escono identici byte per byte, quindi nulla in `src/ortho` è in difetto.
La vera divergenza è di 1-2 ULP nell'*input* del labirinto: `ysize` del nodo (e,
per accumulo entro il rango, `ND_coord.y`) calcolato nel ciclo dell'estensione dei
vertici del poligono di `poly_init` di C (`shapes.c`), che con
`-ffp-contract=on` fonde `R.x += sidelength*cosx` in un FMA più grande di ~1 ULP
rispetto all'aritmetica IEEE rigorosa del porting (entrambi i lati implementano
l'espressione aritmeticamente identica). `2620` ha 173 nodi poligonali a larghezza
frazionaria; tutti mostrano C ≥ porting di 1-2 ULP. Quell'ULP è amplificato — non
introdotto — dal rilassamento di Dijkstra di `ortho`, che tronca fedelmente la
distanza corrente a ogni passo (`sgraph.c:165`, rispecchiato dal porting come
`Math.trunc`) su pesi derivati dalle estensioni grezze delle celle (`maze.c:257`).
La geometria spostata di un ULP inverte un pareggio tra corridoi di pari costo per
4 archi instradati (percorsi + le loro punte di freccia); le differenze restanti
sono una rinumerazione a cascata di ±1 traccia causata da quelle 4 inversioni.

**Perché allora fu accettato (mostrato da un esperimento controllato; storia).**
Un banco di prova autonomo in C che varia solo `-ffp-contract` ha riprodotto
entrambi i lati sul vertice esagonale divergente: `-ffp-contract=on` →
`310.29250168188713` (coincide con l'oracolo), `-ffp-contract=off` →
`310.29250168188707` (coincide con il porting), con l'operazione divergente isolata
al vertice `i=3` (`R.x=-0.50000000000000011` fuso vs. `-0.5` non fuso). Un secondo
esperimento di iniezione dell'input (unica variabile: i valori di input di ortho)
ha confermato l'amplificatore: fornire all'`orthoEdges` del porting le esatte
`coord`/`xsize`/`ysize` di C porta a 0 tutte e 4 le divergenze dei corridoi — il
codice di ortho non ha difetti, è solo sensibile (come lo è l'instradamento a costo
del labirinto di C stesso) a uno spostamento di 1-2 ULP nel suo input.
All'epoca fu accettato come artefatto di compilazione; ora il porting fonde anche
questo.
Diagnosi completa:
`plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Eccezione emulata (non accettata): `triang.c:ccw`.** Un sito di contrazione È
riprodotto bit per bit invece di essere accettato: il `ccw` di pathplan si compila
in `fnmul`+`fmadd` (primo prodotto esatto − secondo arrotondato), così un punto di
interrogazione uguale al bit a un estremo di segmento risulta ISCW/ISCCW invece di
ISON. `shortest.c:pointintri` rifiuta allora gli estremi coincidenti con vertici del
poligono («destination point not in any triangle») e `makeMultiSpline` ripiega
sull'instradamento semplice per ogni ciclo di lunghezza 2 coalescente — un
comportamento ampio, discreto e valido su tutto il corpus che il porting deve
riprodurre. A differenza dei siti `solve3`/`poly_init` qui sopra (nel profondo di
alberi di espressioni compilati, correzione confutata), `ccw` è una singola
funzione compilata autonoma con semantica pulita, quindi `src/pathplan/triang.ts`
la emula: percorso veloce in double semplice con un limite d'errore prudenziale
dove i segni semplice e fuso concordano dimostrabilmente, e un percorso esatto con
prodotto di Dekker + BigInt diadico per i casi vicini allo zero.

---

### A9. Trigonometria di libm a 1 ULP → inversione del pareggio cocircolare di CDT (multispline di `circo`/`twopi`) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Classe.** `Math.sin`/`Math.cos` di V8 non coincidono bit per bit con `sin`/`cos`
di libm di Apple (dimostrato: discordanza di 1 ULP a `2π·4.5/8`, uno degli otto
angoli degli spigoli dell'ostacolo ellittico). Anche l'arrotondamento trigonometrico di V8 dipende dalla CPU e dalla versione di Node: a quell'angolo Node 22–26 su arm64 restituiscono il valore sbagliato di 1 ULP, mentre Node 26 su x64 e Node 20 su arm64 restituiscono quello correttamente arrotondato. I percorsi e le RCA di questo registro sono stati eseguiti accanto all'oracolo sul suo host macOS arm64. Gli spigoli dell'ottagono
circoscritto di `makeObstacle` ereditano quell'ULP, quindi le coordinate di input
del router a triangoli differiscono da quelle dell'oracolo di ≤6e-14. I layout
simmetrici (nodi di pari dimensione su un rango/anello) rendono i quadrilateri del
router **esattamente cocircolari** in aritmetica reale, così il predicato esatto
dell'incircle si trova su un filo di rasoio: l'ULP di input ne inverte il segno,
la diagonale di Delaunay vincolata si inverte, e il poligono del corridoio che
fallisce in `Pshortestpath` nell'oracolo («destination point not in any triangle»
→ ripiego sulla spline semplice) riesce nel porting (o viceversa). Le spline
risultanti differiscono di ~0.2–0.5pt. Gemello delle (ora chiuse) **A3**/**A8**: un vincolo
irriducibile di portabilità in virgola mobile al di sotto della semantica del
sorgente C — farlo coincidere richiederebbe di riprodurre in JS l'esatto
arrotondamento di `sin`/`cos` di libm di Apple.

**Nuova baseline 16.1.** Alla geometria del corridoio multispline mancava la
contrazione FMA di clang (radicando dello spigolo dell'ellisse, `mkCtrlPts`, `DIST`
= sqrt(fmadd), il prodotto scalare di `line_intersect`); `f66ac638` (`fix(neato):
mirror fma contraction in multispline routing geometry`) l'ha rispecchiata.
`241_0` di twopi e di neato — che questa classe aveva attribuito al pareggio
cocircolare qui sotto — sono diventati **conformant** (accettazioni ritirate), e
`42` di sfdp si è rivelato privo di qualsiasi pareggio (è deriva A1, vedi
[`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). `241_0` di fdp è diventato
**conformant** in seguito, dopo una seconda correzione lato porting alla triangolazione
(ordine dei vertici delle facce dopo uno scambio di arco; vedi il paragrafo su fdp qui
sotto). `241_0` di circo è diventato **conformant** con `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: su arm64 il `Math.sin(9π/8)` di V8 è a 1 ULP dal valore di libm
correttamente arrotondato, il che spostava un angolo di ogni ostacolo ellittico e invertiva
il corridoio (accettazione ritirata). Il porting ora legge tutti e nove i valori degli spigoli da una tabella della libm dell'host, quindi il risultato non dipende più dal `Math.sin` del runtime. `241_0` di sfdp è stato rediagnosticato dallo stesso
compito e ora è A1 (vedi il paragrafo su sfdp qui sotto).

**Interessati:** `2343`, `2239`,
`share-b29`, `windows-b29`
(twopi, 1–2 differenze di posizione di etichette d'arco ciascuno — l'ULP di libm
nasce nella trigonometria dei vertici unitari di `poly_init`
(`hypot`/`atan2`/`sin`), porta l'altezza calcolata di un nodo un ULP oltre il
limite della dimensione minima su cui l'oracolo cade esattamente, e a cascata
attraverso `floor()` nel caricamento dell'R-tree delle xlabel provoca
l'inversione di un singolo candidato di etichetta. Una correzione con `hypot`
correttamente arrotondato è stata tentata e CONFUTATA: sistemava `2343` ma faceva
regredire `2168_3`, il cui dimensionamento dell'ottagono passa per la stessa
chiamata dove il valore dell'oracolo NON è quello correttamente arrotondato —
nessuna politica deterministica di hypot coincide con l'oracolo su entrambi).
`2168_1` stava originariamente in questa classe ma è diventato conformant una volta
che il porting ha emulato il `ccw` dell'oracolo con fp-contract (`triang.ts` di
pathplan): il suo fallimento del corridoio è governato dal rifiuto FMA
dell'estremo-vertice in `pointintri`, che il porting ora riproduce bit per bit,
quindi il pareggio di ULP sulla diagonale di CDT non emerge più lì.

**Perché è accettato (irriducibilità dimostrata da un esperimento controllato).**
Lo stesso CDT è scagionato: il `mkSurface` del porting è un porting fedele
dell'inserimento incrementale di GTS 0.7.6 (`cdt.c`: divisione 1→3 + 
`swap_if_in_circle` ricorsivo, archi di vincolo pre-creati e non scambiabili,
imposizione dei vincoli con `remove_intersected_*` + `triangulate_polygon`), e un
banco di prova autonomo in C che collega la **vera libreria GTS** e riceve gli
input del router del porting, esatti al bit, riproduce la triangolazione del
porting faccia per faccia (2168_1: 22/22; 241_0: 185/185). La valutazione in
razionali esatti del determinante dell'incircle sui due insiemi di input conferma
l'inversione del segno (+1 con gli input del porting, −1 con quelli dell'oracolo).
La variabile residua — la differenza di 1 ULP nella trigonometria — è stata isolata
confrontando direttamente i pattern di bit di `Math.sin`/`sin`.

**Accettazione per traccia del motore (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> Le **tracce xdot dei motori** twopi/circo
(`parity-twopi.json` / `parity-circo.json`, oracolo nativo `dot -K <engine>
-Txdot`, `test/corpus/engine-walk.ts`, confronto semantico delle draw-op a ±0.01 —
vedi `test/golden/compare-xdot.ts`) fanno emergere questo stesso meccanismo in
modo indipendente dal rilevamento SVG del motore dot citato sopra: twopi `2239`
(1 differenza di draw-op — l'inversione della posizione del testo dell'etichetta
d'arco `_ldraw_`, lo stesso ULP della trigonometria dei vertici unitari di
`poly_init` a cascata nella catena dell'R-tree delle xlabel con `floor()`; `2343`,
`share-b29` e `windows-b29`, originariamente accettati sotto questa voce, sono
stati *corretti* il 2026-07-11 dalla fedele contrazione fmadd in
`polylineMidpoint` — vedi il paragrafo sulla famiglia b29 più sotto) e circo
`241_0` (41 differenze di draw-op, Δ≈0.2pt sulla bezier instradata dell'arco
`1->2` — la stessa inversione del corridoio per diagonale di CDT; diario delle
decisioni, voce 2026-07-10 «CDT rewritten as faithful GTS port; 2168_3
outline-ring obstacle; 56/osage bb clobber; A9 filed»; **ritirata 2026-10-23** — conformant da quando il porting prende `cos`/`sin`
dalla libm dell'host per l'ottagono dell'ostacolo, vedi la nuova baseline 16.1 qui sopra).
Accettata a livello di
traccia del motore tramite `test/corpus/accepted-divergences-engines.json`, unito
in `PARITY-twopi.md`/`PARITY-circo.md` da `parity-report.ts` — la stessa unione che
`accepted.ts` esegue per il `PARITY-dot.md` della traccia dot.

**circo `2475_2` e `2095_1` — pareggio di hypot per closestNode cocircolare
(corretto).** In una componente di 28 nodi di questo grafo da 10762 nodi, il
`getRotation` di circo (`circpos.c:73-92`) sceglie il nodo del blocco più vicino
all'origine del layout tramite `hypot` per decidere la rotazione del
sotto-blocco. Due nodi cocircolari sono di fatto equidistanti; l'`Math.hypot` di
V8, correttamente arrotondato, e l'`hypot` di libm di Apple arrotondano quella
distanza a 2 ULP di distanza, il che inverte il `<` stretto, seleziona un nodo
diverso e ruota/riflette il sotto-blocco di ~20° (18 nodi si spostano, max
296.7pt; gli altri 10744 nodi sono identici al bit, come l'albero dei blocchi,
l'ordine sul cerchio e ogni `centerAngle`). `2095_1` incappava nello stesso
pareggio (2197 differenze nelle operazioni di disegno, tre rotazioni rigide di
blocchi). Entrambi erano accettati fino al 2026-10-16, quando la ricerca del
nodo più vicino è passata al modello esatto al bit dell'`hypot` di Apple nel
port (`src/common/libm-hypot.ts`); ora entrambi sono conformi. Riproduzione
autonoma: `.agent-notes/circo-2475-590-repro.dot`; analisi completa della causa
radice: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP nella coordinata radiale amplificato dall'R-tree delle xlabel.**
(Storia da graphviz 16.1.2: `2470` è uscito da ogni rilevamento dei motori con
[il salto del rendering](#render-skip-16-1-2), e le sue voci di registro sono ritirate.
`twopi` nativo lo renderizza ancora.)
2470 è un grafo di 140 archi le cui etichette d'arco HTML `<table>` si
raggruppano su ancoraggi radiali quasi coincidenti. Nella famiglia neato, le
etichette d'arco sono collocate come etichette esterne dal collocatore xlabel
goloso (`label/xlabels.c`), che sceglie l'angolo candidato con meno sovrapposizioni
tramite un R-tree ordinato per Hilbert. Le spline e le coordinate dei nodi del
porting coincidono con l'oracolo alla precisione di emissione (zero differenze di
spline/nodi/bbox anche a 1e-7), ma la `ND_coord.y` radiale di un nodo differisce di
~2 ULP (`sin`/`cos` di libm di Apple vs `Math` di V8) — ben al di sotto della
soglia di conformità, eppure a cavallo del confine `floor(pos.y − sz.y/2)` esattamente
a 0 in `objplpmks`, invertendo di una unità il rettangolo R-tree di quell'oggetto. Il
cambio di ordine di Hilbert/raggruppamento dell'albero fa sì che `RTreeSearch`
pota un ramo diverso, quindi ~140 etichette si agganciano ciascuna all'angolo
candidato adiacente (ogni differenza è un passo fisso (+larghezza, −altezza di
riga)). Il collocatore, l'ordine degli oggetti, l'arrotondamento dei rettangoli,
`CombineRect` (che rispecchia fedelmente la stranezza min-min di C) e la chiave di
Hilbert int32 sono stati verificati uno per uno come fedeli; la divergenza è l'ULP
della trigonometria radiale a monte, irriducibile per lo stesso motivo di twopi
`1855`. Accettato il 2026-07-11; analisi completa della causa radice:
`.agent-notes/twopi-2470-rca.md` (che documenta anche come il «superamento» mattutino
dell'id fosse un artefatto di un binario oracolo obsoleto, non una regressione del
porting).

**osage `1855` — sbavatura fp-contract nei vertici degli ostacoli.** Distinta dalla
voce dello specchio radiale di twopi `1855` qui sopra: con osage i centri dei nodi
sono esatti al bit rispetto all'oracolo, e le 110 differenze di draw-op sono tre
archi instradati attorno a ostacoli collocati sul lato speculare di una riga di
nodi (X esatta al bit, Y speculare). I vertici dell'ostacolo ottagonale da
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) differiscono da
C di 3–4 ULP perché `-ffp-contract=on` di clang fonde le catene `a·b±c` in
`ellipse_tangent_slope`/`line_intersection` in FMA a singolo arrotondamento mentre
V8 arrotonda ogni operazione: l'arrotondamento fuso di C fa collassare una colonna
di corridoio di valori x degli spigoli in un unico double identico al bit
(esattamente collineare), mentre quello del porting la divide in due valori distanti
1 ULP. Ciò inverte il test di tangenza `clear()` della visibilità — il corridoio
non è più bloccato — aggiungendo ~20 archi di visibilità, e Dijkstra risolve il
pareggio di omotopia su/giù verso il lato speculare. Esperimento controllato:
iniettare le esatte coordinate degli ostacoli di C nel porting altrimenti intatto dà
**zero** archi divergenti, scagionando per intero la catena di disposizione
legale, visibilità, Dijkstra e spline; iniettare da sole le `cos`/`sin` di libm di C
non cambia nulla. Accettato il 2026-07-11; analisi completa della causa radice:
`.agent-notes/osage-spline-family-rca.md`.

**Famiglia b29 (twopi, corretta).** Le quattro varianti b29 condividevano un unico filo
di rasoio: l'etichetta d'arco `EqmtTyp` (`Node14732->Node14731`) si trovava su un
pareggio esatto nella selezione del lato di placeLabels il cui esito dipendeva dalla
deriva di 1 ULP del layout twopi negli oggetti circostanti. Con la fedele contrazione
fmadd in `polylineMidpoint` (correzione della famiglia states, 2026-07-11) l'ancoraggio
dell'etichetta del porting è diventato identico al bit a quello dell'oracolo, eppure il
pareggio si risolveva ancora in modo opposto su due delle quattro varianti
(`graphs-b29`, `linux.i386-b29`) mentre le altre due (`share-b29`, `windows-b29`) erano
conformi — e la differenza di etichetta accettata di `2343` in A9 è scomparsa del tutto.
Limite: 1 draw-op, Δ12pt sulla y dell'etichetta. Il 2026-10-20 ogni valutazione di
Bézier nel porting ha iniziato a passare per un unico `bezier()` fuso, come clang
contrae il `Bezier` di graphviz (`e37e72f0`). Ciò ha eliminato la deriva a monte: ora
anche `graphs-b29` e `linux.i386-b29` sono conformi, e le loro accettazioni sono
ritirate. Analisi completa della causa radice: `.agent-notes/twopi-states-rca.md`.

Lo stesso filo di rasoio di placeLabels emergeva sulla traccia **osage** (accettato il
2026-07-11, analisi completa della causa radice:
`.agent-notes/osage-small-tail-rca.md`): `linux.i386-b29` e `share-b29` (2 differenze di
draw-op ciascuno — l'ancoraggio x di un'etichetta d'arco cade a 878.28 contro 841.06,
collocato simmetricamente rispetto al punto medio della spline identico al bit 859.67,
cioè ±metà larghezza dell'etichetta; le due varianti sono speculari tra loro) e `1652`
(2 differenze di draw-op — due archi invertono ciascuno un ancoraggio di etichetta
attorno a un punto medio identico, uno in x e uno in y, con spline e punte di freccia
identiche al bit; l'oracolo renderizza completamente, quindi non è il noto timeout
instabile del nativo). In ogni caso la geometria degli archi era esatta al bit e solo il
pareggio nella selezione del lato dell'etichetta si risolveva in modo opposto su un
contorno con deriva di 1 ULP. Il `bezier()` fuso del 2026-10-20 (`e37e72f0`) ha
eliminato anche quella deriva: ora tutti e tre sono conformi, così come `2371` di osage
non accettato, e le loro accettazioni sono ritirate.

La traccia osage ospita la tripletta `polypoly` (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; accettata il 2026-07-11, analisi completa
della causa radice in `.agent-notes/patchwork-tail-rca.md`): l'unica operazione
divergente è la trascendente nuda `cos(π+θ)` in un vertice di quadrilatero distorto
a orientamento 180 — il `Math.cos` di V8 è correttamente arrotondato mentre il
`cos` di libm di Apple porta un errore di ±1 ULP dipendente dall'argomento (quindi
solo con libm `|cos(π+θ)| ≠ |cos(θ)|`); la differenza di 1 ULP nella dimensione del
nodo alimenta `GRID`/`ceil` di pack, rompe un pareggio di perimetro, e il qsort
colloca due componenti nelle celle di impaccamento l'una dell'altra — uno scambio
rigido di interi nodi senza errori di forma o di instradamento. Nessuna riscrittura
deterministica può riprodurre una funzione trascendente di libm non correttamente
arrotondata, la forma A9 da manuale.

Lo stesso meccanismo è stato confermato il 2026-07-28 sul gemello più grande
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, nuovo nell'universo
di 905 elementi; 112 differenze di draw-op, solo osage). L'operazione divergente è
la stessa identica `cos(π+θ)` a 1 ULP del nodo `9004` — i valori `bb.x` di C e del
porting coincidono byte per byte con la RCA originale — ma su questo input di 76
nodi la propagazione passa invece per l'`arrayRects` di osage: `acmpf` ordina le
celle di impaccamento per la somma grezza `width+height`, e la larghezza di 1 ULP
più alta di libm fa ordinare `9004` strettamente prima dei suoi fratelli ruotati
`9000/9002/9006` mentre il valore correttamente arrotondato di V8 lascia un
pareggio esatto a 4 che il qsort instabile ordina diversamente — celle diverse in
ordine per righe, uno scambio `9002`/`9006` e una cascata di `fmax` sulla larghezza
delle colonne che sposta 8 vicini in x. Fornendo al proprio `arrayRects` del porting
le dimensioni dei nodi di C contro quelle del porting si riproducono i 10 nodi
spostati del rilevamento con delta x coincidenti al byte, chiudendo la catena
causale.

Altre due istanze sulle tracce dei motori sono state ricondotte alla causa radice e
accettate il 2026-07-11 (analisi completa della causa radice:
`.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 differenze di draw-op, attribuite allora allo stesso pareggio
cocircolare dell'incircle di CDT della voce circo qui sopra; **ritirata con
graphviz 16.1** — è conformant da `f66ac638`, quindi l'inversione del corridoio da
14 punti contro 8 punti era la contrazione FMA non rispecchiata, non un pareggio) e
circo
`windows-tree` (10 differenze di draw-op su un arco del ventaglio — la
trigonometria di posizionamento di circo porta `node2.y` un singolo ULP sopra
`node8.y` attorno al valore esattamente simmetrico 18.0, e la selezione della porta
di testa dyna di `closestSide` inverte TOP/BOTTOM a quel pareggio esatto; per il
resto posizioni e riquadri dei nodi sono identici al bit all'oracolo; **ritirato il 2026-10-18** — è conforme da quando il DIST2 del port usa la forma fusa di clang, che scioglie quel pareggio esatto come C).

**Traccia xdot di sfdp — `241_0` (riclassificato da A9 ad A1, 2026-10-23).**
<a id="a9-sfdp-fp-ties"></a> La traccia xdot del motore sfdp (`parity-sfdp.json`,
`dot -Ksfdp -Txdot` nativo, ±0.5) elencava qui `241_0` come pareggio cocircolare
dell'incircle di CDT. `fix(T28)` lo ha rediagnosticato con uno sfdp nativo strumentato:

- `241_0` — 7 differenze di draw-op sull'arco 1->2 (`ptCount 8 vs 20`). Il layout deriva
  dal primo termine di forza repulsiva in cui il `pow(dist, 2)` della libm di macOS
  restituisce 1 ULP sotto l'arrotondamento corretto (livello più grossolano, iterazione
  22; vedi la voce sul `pow` della libm dell'host nelle lacune di fedeltà del layout), e il
  raffreddamento adattivo lo amplifica in posizioni sul filo di rasoio su cui l'arco 1->2
  viene instradato diversamente. Iniettare i valori nativi di `pow` rende identiche ogni
  riga di traccia e l'xdot finale. Il residuo di instradamento visto con posizioni
  iniettate era in parte un artefatto dell'iniezione e in parte il `Math.sin(9π/8)` di V8
  (sbagliato di 1 ULP su arm64) nell'ottagono dell'ostacolo, che il porting ora prende dalla libm dell'host (la
  correzione che ha reso conformant anche `241_0` di circo). Ciò che resta è deriva A1.

> **`42` di sfdp riclassificato da A9 ad A1-drift (sincronizzazione graphviz
> 16.1).** Era elencato qui come pareggio dell'incircle CDT/libm. La missione ha
> trovato altro ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): l'ex inversione del
> corridoio era un errore di porting FMA lato porting nella geometria del corridoio
> multispline, corretto da `f66ac638` (`fix(neato): mirror fma contraction in
> multispline routing geometry`); con le posizioni native iniettate il porting ora
> riproduce esattamente l'xdot nativo. Il residuo rimasto (scostamenti dei nodi di
> 0.06-0.65 pt) è deriva iterativa innescata da una discordanza di 1 ULP tra
> `pow(dist, 2)` di libm di Apple e il `pow` ARM del porting al livello più
> grossolano, amplificata dai livelli più fini — A1 (vedi
> [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` riclassificato da A9 ad A1-drift (2026-07-22).** In precedenza era
> elencato qui come «il gemello hypot» (deriva sotto 0.7pt sugli archi di un nodo
> dal nome vuoto `""->"4"`). Quel residuo era un **artefatto del banco di prova**:
> la regex `GVTS_POS` dell'iniettore di attribuzione richiedeva ≥1 carattere nel
> nome, quindi il nodo con nome `""` non veniva mai iniettato e trascinava i suoi
> due archi incidenti. Con l'iniettore corretto per accettare nomi vuoti
> (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), `2095` di sfdp si inietta a **0
> residuo** — pura deriva delle forze, coperta dalla classe A1-drift calcolata, non
> un pareggio FP di instradamento. La sua accettazione per id è stata rimossa da
> `accepted-divergences-engines.json`. (Stesso riscontro di `2095` di fdp più
> sotto.)

**Nuovo esperimento controllato (2026-07-21).** Una sonda di `hypot` nativo vs V8
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): compilare l'`hypot`
C di sistema e confrontarlo con `Math.hypot` di Node su input rappresentativi di
deviazione di archi piatti mostra una discordanza di 1 ULP su 2 casi su 6 (Δ 7.1e-15
e 5.7e-14) — il filo di rasoio della soglia di divisione che inverte il numero di
suddivisioni. Irriducibile: nessun hypot portabile riproduce libm di Apple (il
precedente di `arm-pow.ts` per lo stesso confine). `sfdp.241_0`, un tempo accettato in questa classe,
è deriva A1 dal T28 (vedi sopra). `sfdp.42` **non** fa parte di questa classe: la
sua voce nel registro è A1 (`comparisons/sfdp-42.md`), e la sonda qui sopra non
l'ha spiegato.

La traccia xdot del motore **fdp** (`parity-fdp.json`, `dot -Kfdp -Txdot` nativo,
±0.5) mostrava lo stesso grafo, `241_0`, come appartenente a questa classe: con le esatte
posizioni pre-instradamento dell'oracolo iniettate, restavano 11 differenze numeriche di
`unfilled_bezier` su un solo arco (`0->1#0`, maxΔ 3.39pt), attribuite al pareggio
cocircolare dell'incircle. Quell'attribuzione era errata.
`fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) ha trovato un errore di porting: `swap_if_in_circle` di GTS
costruisce le sue due nuove facce come `gts_face_new(en, e5, e2)` e
`gts_face_new(en, e3, e4)` (`cdt.c:509-511`), e `gts_triangle_vertices` legge una faccia
dall'ordine dei suoi archi, quindi il nativo le elenca come (v3, v4, v2) e (v4, v3, v1);
il porting memorizzava entrambe ruotate di uno, e `triCenter` del router multispline
sommava i vertici in quell'ordine. Con l'ordine corretto, `241_0` di fdp coincide con il
nativo su ogni traccia (xdot pass, json conformant, plain e stderr uguali), e le sue voci in
`accepted-divergences-engines.json` e `accepted-divergences-json.json` sono ritirate. `2095` di fdp, al contrario, è **A1-drift, non A9**: iniettare il
singolo nodo dal nome vuoto (dopo che l'iniettore di attribuzione è stato corretto
per accettare i nodi con nome `""`) porta a zero il suo residuo — la precedente «coda
A9» era il nodo vuoto non iniettato che trascinava i suoi archi incidenti. Anche
l'accettazione di `2095` di sfdp era lo stesso punto cieco — una nuova
rigenerazione dell'attribuzione sfdp (2026-07-22) con l'iniettore corretto ha
confermato che si inietta anch'essa a 0, e la sua accettazione è stata rimossa (vedi
la nota `2095 riclassificato` qui sopra).

**sfdp `2168_3` — `sin` della libm Apple a 1 ULP in `poly_init` (chiuso, irriducibile).** **Interessato:** sfdp `2168_3` (solo stderr: il port emette un avviso `Pshortestpath` in più; il percorso della traccia xdot passa, perché entrambi i lati ripiegano su linee rette). **Cosa differisce:** `shapes.c:2329` calcola `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); per gamma = 1.0092081171617377 la libm di macOS restituisce 0.8464104077694533, V8 il valore correttamente arrotondato 0.8464104077694532 (1 ULP). La differenza raggiunge il router multispline (`neatosplines.c:428,444` → `multispline.c:598`) come punto 10/18 del router, y 28.391789367446776 contro …78; il trapezio cocircolare (punti 9, 10, 15, 16) viene quindi triangolato con un'altra diagonale di Delaunay, così il poligono del corridoio dell'arco 1 differisce e `Pshortestpath` fallisce sul poligono del port. **Perché accettato:** un esperimento controllato che inietta solo quel valore di `sin` rende stderr, triangoli, poligoni e xdot identici al nativo (`atan2` da solo no); le posizioni sfdp sono identiche al bit, e sono stati esclusi il predicato incircle, pathplan, l'hypot di `makeObstacle` e l'ordine aritmetico dell'anello di contorno. Eguagliarlo richiede un modello bit-esatto del `sin` di Apple, il cui sorgente non è pubblico; nessun codice portabile può riprodurlo (stesso confine del precedente `arm-pow.ts`). **Evidenza:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), riga 2026-10-20 T13.

---

### A10. Limite di dimensione di `Map` in V8 nel packing dei poliomini (`2784`, cinque motori basati su pack) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Stato con graphviz 16.1.3: nessuna voce attiva.** La modifica alla paginazione di 16.1.3 ([#358](https://github.com/knowvah/dot-engine/issues/358), `lib/common/emit.c:init_job_pagination`) rende `2783` e `2784` structural match nel rilevamento `dot`, quindi sono usciti dal suo insieme conformant e da ogni percorso, e le loro voci di registro sono ritirate. Il limite in sé è invariato e si applica di nuovo se rientrano nei percorsi. Il resto di questa sezione descrive graphviz 16.1.2.

**Interessati:** `2784` e `2783` su `circo`, `twopi`, `neato`, `fdp` e `sfdp`.
Il porting lancia un errore nei rilevamenti xdot, `json` e imagemap di tutti e
cinque i motori. Nei rilevamenti `plain` l'oracolo nativo stesso non termina entro
il tempo concesso di 300 s, quindi quelle righe sono errori dell'oracolo (`2783`
su `sfdp` `plain-ext` è l'eccezione: il nativo termina e il porting lancia un
errore). Il nativo impiega da 180 a 410 s su questi input, quindi anche una riga
`json` o imagemap può risultare un errore dell'oracolo quando la macchina è
carica. Su `dot`, `osage` e `patchwork` entrambi passano.

`2783` ha la stessa forma di `2784` ed è entrato nei rilevamenti con graphviz 16.1.2. Le sue
15 righe di errore del porting non hanno ancora una voce di registro, quindi i
cruscotti le mostrano come errori del porting non accettati; lo stesso vale per le
righe `json` di `2784` su `twopi`, `neato`, `fdp` e `sfdp`.

**Che cosa succede.** `lib/pack/pack.c` registra in un `PointSet` le celle occupate
da una componente. Per `2784` (un singolo nodo alto 3e16 pt, `splines="ortho"`)
l'aritmetica intera fedele di `step`/posizionamento richiede 2.011.656.764 celle; la
versione nativa 16.1.0 termina in 482 s usando 67.3 GB residenti (101 GB di picco).
Il `PointSet` del porting è una `Map` JavaScript, che V8 limita a 2^24 voci, quindi
lancia `Map maximum size exceeded`.

**Perché è accettato.** Un limite di runtime al di sotto del codice, non una lacuna
logica; la causa è l'aritmetica fedele di `97fcccd8` (prima di essa il porting
calcolava un layout piccolo e sbagliato e non raggiungeva mai il limite). L'esito
accettato è un errore lanciato anziché un verdetto `diverged`, quindi le voci in
`accepted-divergences-engines.json`, `accepted-divergences-json.json` e
`accepted-divergences-map.json` dichiarano `verdict: "port-error"` con
`errIncludes: "Map maximum size exceeded"`: accettano un errore del porting solo
quando riporta quel messaggio. Un fallimento diverso su `2784` emergerebbe come
errore non accettato, e `registry-staleness.test.ts` segnalerebbe la voce come
obsoleta. Evidenza:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

### A11. Ordine delle facce di Delaunay in GTS con input degenere — irriducibile {#a11-gts-delaunay-face-order-on-degenerate-input}

**Interessato:** Layout che triangolano tramite GTS (`lib/neatogen/delaunay.c`; l’oracolo 16.1 linka GTS 0.7.6) quando l’input è degenere: punti giacenti su archi o griglie cocircolari.

**Che cosa differisce.** Il port numera le facce di Delaunay e ordina i vicini di ogni faccia (`neigh`) per ordine di creazione. Il GTS nativo numera le facce nell’ordine di `GHashTable`: `closest_face` itera una tabella con chiavi a puntatore, quindi gli id delle facce e l’ordine dei vicini dipendono dagli indirizzi dell’heap e cambiano da un’esecuzione all’altra. Tutto ciò che deriva dall’ordine delle facce può quindi differire da una data esecuzione nativa.

**Perché è accettato.** Non esiste un bersaglio deterministico. 60 esecuzioni del binario nativo su un input degenere hanno prodotto 22 output distinti, anche con ASLR disattivato e `MallocNanoZone=0`; la variazione è una proprietà dell’oracolo al di sotto del codice, non un difetto del port. Confrontare le facce per insieme di vertici, non per id. Evidenza: note GTS della parte 3 (`.agent-notes/post-16-1-followups-3.md`, «GTS face vertex order and nondeterminism»).

### A12. Nessun prefisso `<stdin>: ` sugli errori del lexer {#a12-no-stdin-prefix-on-lexer-errors}

**Interessato:** Errori di sintassi DOT segnalati dal lexer (`aagerror`) su stderr.

**Che cosa differisce.** La CLI nativa `dot` che legge lo standard input stampa `<stdin>: syntax error in line N …`; il port stampa lo stesso messaggio senza il prefisso `<stdin>: `.

**Perché è accettato.** `aagerror` (`lib/cgraph/scan.l:157`) aggiunge `InputFile: ` solo quando `InputFile` è impostato. La CLI lo imposta a `<stdin>` leggendo lo standard input; il punto d’ingresso di libreria `agmemread`, che il port rispecchia, lo lascia non impostato e non stampa alcun prefisso. Il port non ha una CLI, quindi non c’è nulla da riportare. La sonda stderr normalizza il prefisso nel confronto.

### A13. Colore di riempimento liberato nella riproduzione di `_background` (svg) {#a13-freed-fill-in-the-background-replay}

**Interessato:** Output svg per un input con un `_background` scritto a mano (o il `_draw_` del grafo) la cui prima operazione riempita non ha un colore di riempimento proprio, su un grafo con un `bgcolor` a gradiente come `bgcolor="red:blue"`.

**Che cosa differisce.** Il nativo stampa `fill=""` su quell'operazione; il port stampa il primo punto del gradiente. xdot si risolve in RGBA e concorda con il port, quindi differisce solo svg.

**Perché è accettato.** `emit_background` libera `clrs[0]` (`lib/common/emit.c:1518`) mentre lo stato di riempimento di svg punta ancora a esso (`gvrender_resolve_color` mantiene `color->u.string = name`, `lib/gvc/gvrender.c:193`), quindi l'output nativo è memoria liberata, non un colore; era `fill=""` in 8 esecuzioni misurate su 8. Il port stampa il colore che C intendeva. Nessun input del corpus raggiunge questo caso; `src/gvc/emit-xdot.test.ts` lo fissa.

### A14. Un arco ausiliario per ogni coppia di cluster fratelli (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Interessato:** `2475_1` su `dot`, un grafo di 5.711 cluster fratelli. Con l'heap predefinito di V8 (4.192 MB sulla macchina di riferimento) il rendering del porting termina con `JavaScript heap out of memory`, perciò il rilevamento di dot assegna a questo solo id un heap più grande (`PORT_HEAP_MB` in `test/corpus/survey.ts`).

**Che cosa succede.** `separate_subclust` (`lib/dotgen/position.c:454`) aggiunge al grafo dei vincoli della coordinata x un arco ausiliario per ogni coppia di cluster fratelli i cui intervalli di `rank` si sovrappongono, e tutti restano allocati fino a `remove_aux_edges`. In `2475_1` ogni coppia si sovrappone: 16.304.905 archi. La versione nativa 16.1.0 spende circa 423 B per ciascuno e raggiunge un picco di 8,41 GB residenti. Il porting costruisce gli stessi archi nello stesso ordine (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Perché è accettato.** La crescita è propria dell'algoritmo C, quadratica nel numero di cluster fratelli, e il solo picco della versione nativa è il doppio dell'heap predefinito di V8. La parte propria del porting è stata eliminata: un arco ausiliario costava 995 B, perché ciascuno portava in più due oggetti `Port` e una `Map` di attributi vuota; ora costa 458 B. Nella tabella `cN` indica i primi N cluster di `2475_1`, e ogni cella riporta il picco di memoria residente e il tempo di esecuzione.

| Input | Coppie di cluster | Nativo 16.1.0 | Porting prima della correzione | Porting |
|---|---:|---|---|---|
| c400 | 79.800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319.600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1.279.200 | 844 MB, 35 s | 2.424 MB, 131 s | 1.621 MB, 131 s |
| `2475_1` | 16.304.905 | 8,41 GB, 1.412 s | `JavaScript heap out of memory` | 10,15 GB, 4.197 s, `conformant` |

Evidenza: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Stringhe di colore con escape in `fill=` e `stroke=` di svg {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Interessato:** Output svg per un elenco di colori il cui primo elemento è un nome di colore noto e i cui elementi successivi contengono `"`, `&`, `<` o `>`, sul riempimento di un nodo punto o sul riempimento di una punta di freccia, per esempio `fillcolor="red:\" onclick=\"x"`.

**Che cosa differisce.** Per svg, un nome di colore noto mantiene l’intera stringa dell’elenco e il nativo la scrive grezza nell’attributo (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), per cui `"` chiude l’attributo e `onclick="x"` diventa un attributo a sé: `<ellipse fill="red:" onclick="x" …>`. Il port esegue l’escape XML della stringa: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. Il riempimento del testo (`svg_textspan`) subisce lo stesso escape. Una stringa di colore senza quei quattro caratteri viene scritta byte per byte come la scrive il nativo.

**Perché è accettato.** È una correzione di sicurezza, presa per decisione del maintainer (#319, 2026-12-11) al posto della regola di ADR-0003 per cui solo una correzione upstream portata può cambiare il comportamento del port: l’output del nativo consente a DOT non attendibile di aggiungere attributi, come gestori di eventi, all’SVG. Issue upstream: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` fissa l’output con escape per la sonda `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

---

## Porting pendenti per 16.1.1 {#pending-16-1-1-ports}

L'oracolo è passato da graphviz 16.1.0 a 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Ogni modifica upstream qui sotto sposta alcuni id lontano dal porting, che in quei punti segue ancora 16.1.0, finché la modifica non viene portata. I conteggi derivano dalla classificazione del ribasamento (`plans/graphviz-16-1-1-rebaseline/classification/`), che ha ricondotto a una causa ogni cambio di verdetto tra i due oracoli. Non sono delta accettati: ciascuno è lavoro aperto nella propria issue.

| issue | modifica upstream | id spostati in 16.1.1 | motori |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` salta un rank i cui archi piatti in ingresso sono vincolati | 34 id del rilevamento conformant → diverged (23) o structural-match (11), tra cui `2368` e `2592`; `2854_1` e `2855` non si bloccano più nel nativo e ora sono conformant. Golden: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` e 10 `pt-issue-*` fixture (`test/golden/known-failing.json`) | `dot`; i 34 id escono anche da ogni scansione dei motori, che prende gli id conformant del rilevamento |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | permutazione dei segmenti ortho da `rand()` della libc | 6: circo `1658` (ora un errore dell'oracolo), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` scrive gli archi dopo i nodi di un corpo, in ordine di creazione | 2: `1514`, `1581` | `-Tdot`, `-Txdot` output |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | far fallire il layout quando un arco ausiliario è troppo lungo | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` conta gli archi `other` etichettati non adiacenti per il rank abomination | 1: `2723` (il nativo andava in crash in 16.1.0; ora esce con 1 e produce un SVG, che il porting non produce ancora) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | rifiutare un percorso i cui box sono tutti degeneri | 1: `2778` (stesso schema di `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | l'attributo non documentato `compact` è rimosso | nessun id del corpus; golden `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | il resto delle modifiche di comportamento di 16.1.1 | nessuno nel corpus o nei golden | — |

Gli input che raggiungono ciascuna modifica sono tracciati in [#148](https://github.com/knowvah/dot-engine/issues/148).

**Stato con graphviz 16.1.2:** ogni issue di questa tabella è chiusa e la sua
modifica è portata. La tabella resta come storia. I 34 id di #158, i 4 di
#160, `2783` (#164) e 14 input aggiunti da 16.1.1 sono di nuovo conformant su `dot`
e di nuovo in ogni rilevamento.

## Porting pendenti per 16.1.2 {#pending-16-1-2-ports}

L'oracolo è passato da graphviz 16.1.1 a 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
La classificazione del ribasamento
(`plans/graphviz-16-1-2-rebaseline/classification/`) ha ricondotto a una causa
ogni risultato che è cambiato. Solo due modifiche upstream spostano un risultato
del corpus: il salto del rendering, descritto nella sezione successiva, e la
modifica di `mapc` qui sotto. Non sono delta accettati: ciascuno è lavoro aperto
nella propria issue.

| issue | modifica upstream | id spostati in 16.1.2 | motori |
|---|---|---|---|
| [#303](https://github.com/knowvah/dot-engine/issues/303) | `mapc` decide se un sottografo è un cluster con `is_a_cluster`, non dal prefisso di nome `cluster` | 1: `2717`. Il nativo andava in crash in 16.1.1 e renderizza in 16.1.2; il porting aggiunge ancora un nodo `domestic_cats` e diverge nei rilevamenti xdot, `json` e `plain` (l'imagemap è conformant) | `fdp` |
| [#299](https://github.com/knowvah/dot-engine/issues/299) | `dot` salta il rendering quando il layout segnala un errore | 34 id del rilevamento, 5 id di motore e 3 golden: vedi [salto del rendering 16.1.2](#render-skip-16-1-2) | tutti |
| [#300](https://github.com/knowvah/dot-engine/issues/300) | `flat_edges` salta i cappi nella scansione `other` | nessuno nel corpus percorso | `dot` |
| [#301](https://github.com/knowvah/dot-engine/issues/301) | `conc_slope` ripiega su un valore di riserva quando un nodo non ha archi in ingresso o in uscita | nessuno nel corpus percorso | `dot` |
| [#302](https://github.com/knowvah/dot-engine/issues/302) | `reallyroutespline` fallisce quando non trova un punto di divisione | nessuno nel corpus percorso (l'input in quarantena `2746` non va più in crash nel nativo; ora è un salto del rendering) | tutti |

I sette input che 16.1.2 aggiunge (`2745`, `2760`, `2762`, `2762_1`, `2764`, `2764_1`,
`2870_3`) sono in quarantena come `pending-input` e non vengono percorsi finché
[#298](https://github.com/knowvah/dot-engine/issues/298) non li ammette.

**Stato con graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303) e [#314](https://github.com/knowvah/dot-engine/issues/314) sono chiuse e portate, e [#299](https://github.com/knowvah/dot-engine/issues/299) è chiusa come non portata (il salto del rendering, sezione successiva).

## Port di 16.1.3 {#pending-16-1-3-ports}

L'oracolo è passato da graphviz 16.1.2 a 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
La classificazione della ribaselinea (`plans/graphviz-16-1-3-rebaseline/classification/`) ha ricondotto a una causa ogni risultato cambiato: una modifica di 16.1.3, un commit del porting su main, un registro obsoleto o la variabilità del nativo. Due modifiche upstream spostano un risultato del corpus. Nessuna è una differenza accettata; ciascuna è lavoro aperto sulla propria issue, tracciato da [#363](https://github.com/knowvah/dot-engine/issues/363).

| issue | modifica upstream | id spostati in 16.1.3 | motori |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` e `init_job_pagination` saturano (`f9c0849b3`, `9602a6669`) | 2: `2783` e `2784`, conformant → structural-match nel rilevamento `dot`. Escono entrambi da ogni percorso (56 righe) | `dot`; ogni percorso dei motori li perde |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` e `genPorts` di fdp ordinano i nodi per `ND_id` (`eb0eda57c`, upstream 2879) | 10 righe su 7 id, tutti non deterministici nell'oracolo a 16.1.2 e ora deterministici. `1652`, `2108`, `2371` e `2475_2` superano; `2475_1` diverge per deriva del solver; su `json`, `share-b124` è conformant e `tree-doc-infosrc-plugins` accettato. Il porting ordina già per creazione, come 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | saturazione del peso in `basic_merge`; operazioni di testo di `_background`; backslash con escape in `parseString`; `pack` legge `sortv` come senza segno | nessuno nei percorsi del corpus né nei golden | `dot`; xdot; xdot; `pack` |

Graphviz 16.1.3 aggiunge sette input. Sono in quarantena come `pending-input`
finché [#357](https://github.com/knowvah/dot-engine/issues/357) non li ammette.

## Salto del rendering 16.1.2 (in attesa di #299) {#render-skip-16-1-2}

Graphviz 16.1.3 mantiene il salto.

Da graphviz 16.1.2 il comando `dot` non renderizza quando il layout ha segnalato
un errore (commit upstream `19b33b581`, `cmd/dot/dot.c:main`): esce con 1 e non
scrive nulla. Graphviz 16.1.1 usciva anch'esso con 1, ma scriveva il documento
impaginato a metà. Il porting renderizza ancora questi input, come faceva 16.1.1.
Se il porting si adegui è [#299](https://github.com/knowvah/dot-engine/issues/299), che attende una decisione del maintainer; fino ad allora
nulla cambia per questo nella libreria.

Senza un documento nativo non c'è nulla da confrontare, quindi ogni riga qui sotto
è un errore dell'oracolo, non una divergenza e non un delta accettato.

**Rilevamento `dot`, 34 id** (tutti erano conformant in 16.1.1 tranne `2781` e
`2781_1`, che erano structural-match), per primo errore segnalato dal layout:

| primo errore | id |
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
| `No or improper image file` | `2619_1`, `2619_2`, e `1879`, `2619`, `2821_0`, `2821_1`, `2821_2` |

Gli ultimi cinque (da `1879` a `2821_2`) falliscono solo perché i rilevamenti
eseguono il nativo dalla radice del repository, dove i file immagine nominati dalle
loro etichette non si trovano
([#314](https://github.com/knowvah/dot-engine/issues/314)); eseguiti dalla propria directory, entrambe le versioni di graphviz li renderizzano.

**Ogni altro rilevamento.** I rilevamenti `-Tdot`, xdot, `json`, imagemap e `plain` e
tutti e sette i rilevamenti dei motori prendono i propri id dall'insieme conformant del
rilevamento `dot`, quindi i 18 di questi id che erano in quell'insieme non sono più percorsi su alcun motore né
formato: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`, `1879`,
`1939`, `2470`, `2471`, `2516`, `2619`, `2619_1`, `2619_2`, `2796`, `2825` e
`graphs-structs`. Le loro voci accettate nei registri per motore sono
ritirate. La maggior parte di essi si renderizza ancora nel nativo sugli altri motori (89 delle
126 coppie id e motore), quindi i motori perdono una copertura che potrebbero mantenere.

**Sul motore stesso, 5 id** (righe xdot, `json`, imagemap e `plain`, tutte
passate in 16.1.1):

| motore | id | errore |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (il porting non lo stampa ancora, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

I registri degli errori dell'oracolo etichettano questi cinque `native-crash`,
perché il classificatore non ha un'altra classe per «ogni tentativo è fallito»; il nativo esce con 1 senza
output e non va in crash.

**Golden, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` e
`pt-issue-31-zuduxu` mantengono il riferimento graphviz 16.1.1, perché 16.1.2 e 16.1.3
non ne scrivono nessuno (`test/golden/inputs/PROVENANCE.md`).

## Coda lunga monitorata (attributi di `dot` e casi limite) {#tracked-long-tail-dot-attribute-edge-case}

Con le impostazioni **predefinite**, il motore `dot` coincide con il binario C entro
una tolleranza deterministica stretta sul corpus golden (il verdetto `conformant`;
vedi la nota in cima). Le differenze rimanenti sono la **coda lunga di attributi e
casi limite** — la parte storicamente difficile di qualunque porting di Graphviz. A
differenza degli scarti accettati qui sopra, queste *verranno* colmate; sono
monitorate dal vivo, con i conteggi, in
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Categoria | Che cosa differisce |
|---|---|
| **path-structure** | Instradamento delle spline degli archi in configurazioni specifiche (ad es. alcuni casi di archi piatti e di corridoi densi). |
| **element-count** | Una funzionalità che in certi grafi emette più/meno elementi SVG di C. |
| **color-stroke** | Differenze nell'emissione di tratto/riempimento per specifici attributi di stile. |
| **parser-gap** | Un piccolo numero di input DOT che il parser non accetta ancora per intero. |

Se il tuo grafo usa solo attributi comuni e il motore `dot`, quasi certamente sei
sul percorso di corrispondenza a tolleranza deterministica. Se un layout sembra
sbagliato, controlla `PARITY-dot.md` per quella classe di input — è probabilmente
una voce monitorata con una missione di correzione ancorata all'oracolo, non
un'incognita.

> **Nota sui casi guidati dalle etichette.** La classe di misurazione del testo
> (A2) è chiusa — nessun grafo `dot` è più accettato sotto di essa. Un grafo che
> oggi sta a structural-match è una lacuna monitorata, non uno scarto di metriche
> dei font.

### Punte di freccia degli archi opposti con `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Quando `concentrate=true` fonde una coppia antiparallela (`A->B; B->A`) in un unico
arco superstite, quell'arco deve disegnare una punta di freccia a **entrambe** le
estremità. Ora questo è portato (il ramo `conc_opp_flag` di `arrow_flags`; vedi
`src/common/splines-clip.ts:arrowFlags`), quindi `graphs-b135`, `167` e `2087`
coincidono (la divergenza `element-count` della punta di freccia mancante e il suo
effetto collaterale sul `@d` della spline non ritagliata sono entrambi spariti).

Alcuni grafi con concentrate **conservano un residuo separato e preesistente** che
la correzione della punta di freccia **non** risolve — è uno scarto di posizione
della **coordinata x** dei nodi (network simplex della x / porte di bussola), non un
difetto della punta di freccia:

- **`graphs-b15`, `graphs-b69`** — i grandi grafi «ascensore» di record/cluster.
  Concentrate si attiva e fonde correttamente; il residuo è uno scarto di ~1pt nella
  x dei nodi che si amplifica in una differenza di `element-count`/`@d` della
  spline. L'emissione della punta di freccia in sé è ora corretta (b69 guadagna i
  suoi poligoni di punta di freccia mancanti). Vedi la nota di agente
  `b69-concentrate-undermerge` per la causa radice nella coordinata x.
- **`1453`** — diverge ancora per una causa `element-count` di primo livello non
  correlata alla punta di freccia `conc_opp_flag`.
- **`2825`** — al momento di questa correzione delle punte di freccia, divergeva per
  una causa `element-count` di primo livello non correlata a conc_opp_flag (lì non
  scatta alcuna fusione di coppie opposte); da allora chiuso dalla missione
  fix-2825-rebuild-vlists, vedi A4 qui sopra.

Si tratta di voci monitorate sulla coordinata x / strutturali, **non** di bug delle
punte di freccia.

### Lacune di fedeltà del layout dalla missione di fedeltà 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

La missione di fedeltà 2.0 ha fatto fallire rumorosamente i valori di attributo non
portati (vedi la tabella `UNSUPPORTED_FEATURE` in
[Errori ed eccezioni](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Ha lasciato quanto segue, registrato in `plans/v2-fidelity/decision-journal.md`.

**Rumorose, non portate.** `overlap=voronoi` con nodi sovrapposti lancia ancora
`UNSUPPORTED_FEATURE` in neato, twopi, circo e sfdp: l'adattatore di Voronoi in sé
(l'algoritmo di `vAdjust`) non è portato. Il test di sovrapposizione che decide se
lanciare l'eccezione è quello di C (`countOverlap` sui poligoni dei nodi di
`poly.c`).

**Lacune note, ancora silenziose.** Il porting renderizza questi casi senza errore e
differisce da Graphviz nativo. Individuate dalla missione `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); non sono scarti accettati.

- **L'avviso «Unrecognized overlap value» di `getAdjustMode` non viene emesso.**
- **I vertici dei poligoni ruotati possono differire dal nativo negli ultimi bit
  (irriducibile: libreria matematica dell'host).** `poly_init` orienta ogni vertice
  con `atan2`, `hypot`, `sin` e `cos`. Con input identici bit per bit, libm di macOS
  e V8 restituiscono ultimi bit diversi (ad es. `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` al vertice successivo:
  libm `…fffd`, V8 `…fffe`), così un riquadro con `orientation=20` ottiene la y del
  vertice `-18` nel porting e `-17.999999999999996` nel nativo. Lo stesso Graphviz
  nativo varia con la libm della piattaforma, e un browser non può chiamarla. L'aritmetica
  propria del porting coincide con C (ordine di `RADIANS` fissato; 776 delle 1664
  coordinate di vertice campionate sono identiche al bit, le altre differiscono solo
  per libm). Effetto: i verdetti di `polyOverlap` a contatto esatto possono
  invertirsi; con i vertici nativi ogni verdetto coincide.
- **sfdp può differire dal nativo su macOS (irriducibile: `pow` di libm dell'host).**
  Diagnosticato con un sfdp nativo strumentato: le posizioni restano identiche al
  bit finché un termine della forza repulsiva, `pow(dist, 1 - p)`
  (`spring_electrical.c`, `p = -1` quindi `pow(x, 2)`), restituisce 1 ulp in meno di
  `x*x` dalla libm di macOS (`pow(1.4116727416983157, 2)`: libm
  `1.9928198986540394`, correttamente arrotondato `…396`; su macOS `pow(v, 2) != v*v`
  per 20 su 16201 `v` campionati). Ciò cambia `Fnorm` dell'iterazione nell'ultimo
  bit; il raffreddamento adattivo di sfdp lo amplifica in un layout diverso (spesso
  speculare). L'`armPow` del porting è il `pow` delle optimized-routines di ARM
  (glibc ≥ 2.28), cioè ciò che calcola Graphviz su Linux; l'oracolo macOS è il caso
  anomalo. Esclusi: il seeding (i valori espliciti di `start=` coincidono),
  `pcp_rotate` (lo stesso input dà lo stesso output), le posizioni e il termine
  attrattivo (identici al bit). Esempio: un triangolo isolato `a--b; a--c; b--c` con
  il seed predefinito.
- **fdp può differire dal nativo per via di `cos`/`sin` di libm dell'host.** fdp
  segue Graphviz successivo alla 15.0.0 (repulsione sulla distanza hypot,
  `Mlimit`), con l'`hypot` della libm host riprodotto bit per bit
  (`src/common/libm-hypot.ts`, 0 discrepanze su 400k campioni). `atan2` nei
  punti dei port dei cluster (`layout.c:getEdgeList`, `tlayout.c:initPositions`)
  è calcolato con arrotondamento corretto (`src/common/libm-atan2.ts`, 0 errori
  su 100k campioni), il che coincide con la libm di macOS tranne sui rari input
  in cui macOS non arrotonda correttamente (circa lo 0,4% degli input casuali;
  `windows-KW91` e `share-b106` ne incontrano uno). Il `conc_slope` di dot
  (`splines.c`, con `concentrate=true`; nel port `concSlope`) chiama lo stesso
  modello per le sue quattro chiamate ad `atan2` da
  [#370](https://github.com/knowvah/dot-engine/issues/370); ogni altra chiamata
  ad `atan2` usa `Math.atan2`. `cos`/`sin` nel
  posizionamento dei port (`T_Wd * cos(alpha)`) non sono modellati (decisione su
  #209), e lì uno scarto di 1 ulp tra la libm di macOS e `Math.cos`/`Math.sin`
  di V8 sposta ancora il layout: su macOS `cos(-2.3840764867756761)` dista 1 ulp
  dal valore di V8, e il ciclo delle forze di fdp lo amplifica a circa 3
  pollici. L'input golden `parallel-cluster-ldbxtried` e le righe del corpus
  `graphs-ldbxtried`, `tree-graphs-directed-ldbxtried`, `share-ldbxtried`,
  `graphs-b15`, `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` e
  `tree-doc-dotguide-compound` (un `bb` di cluster spostato di 1.6e-14)
  differiscono solo per questo: con i valori di macOS iniettati coincidono con
  il nativo (graphviz 16.1.3).
- **Crash nativi che il porting definisce.** Il Graphviz nativo termina con 139 su neato `mode=KK` con `model=mds` e un arco con `len` in quasi ogni esecuzione (1 sopravvissuta su circa 1500; `mds_model` indicizza `GD_dist` con un numero di sequenza a base 1: overflow dell'heap). Il port scarta le celle fuori intervallo e il suo risultato coincide con quella sopravvissuta a 0,01. `circuit_model` indicizza con l'`AGSEQ` a base 1 (`circuit.c:46`), quindi la riga 0 della sua matrice non viene mai scritta e la matrice è singolare su ogni grafo, connesso o no: il `mode=KK` nativo con `model=circuit` non produce mai un layout circuit. Quando il processo sopravvive, stampa `Warning: graph <name> is disconnected. Hence, the circuit model` e ripiega sui cammini minimi; lo stesso difetto legge oltre l'array di puntatori di riga quando l'ultimo nodo creato ha un arco, quindi il nativo di solito termina con 139 (circa 3 esecuzioni su 4 sul grafo di prova). Il port prende sempre il percorso sopravvissuto: l'avviso, poi i cammini minimi, grafo connesso o no. Con `pack=true` il nativo è andato in crash a ogni esecuzione (0 sopravvissute su oltre 3000 per ciascuno di due grafi); per decisione, il port avvisa per componente con un proprio nome (`_neato_cc0`, `_neato_cc1`, ...), usa i cammini minimi e impacchetta. Per quella combinazione non esiste output nativo; il layout coincide con il `model=shortpath` nativo per lo stesso grafo.
- **L'ordine dei pareggi di VPSC segue l'ordine di creazione, non l'indirizzo dell'heap.** Il `IncVPSC::splitBlocks` nativo scorre un `std::set<Block*>` ordinato per indirizzo dell'heap mentre vi inserisce, e `CmpNodePos` risolve i pareggi di posizione per indirizzo, quindi l'output nativo per `overlap=vpsc|ipsep` e `mode=ipsep` vincolato varia da un'esecuzione all'altra quando le posizioni sono pari (un caso ha dato 21 risultati distinti in 300 esecuzioni). Il port ordina i pareggi per ordine di creazione e visita sempre i nuovi blocchi, quindi il suo output è deterministico. I pareggi degli eventi di sweep seguono libc++: il port contiene un port del suo `std::sort`, quindi l'ordine dei pareggi coincide con quello nativo. Coincide con un'esecuzione nativa campionata nei casi di pareggio verificati. Il caso da 40 nodi (`dir1 n40`), che prima non coincideva con nessuno dei 29 risultati nativi campionati, è spiegato: in 332 esecuzioni native la `libvpsc.a` dell'oracolo ha dato 17 output distinti, mentre una copia nativa che ordina solo `Blocks` per indice di creazione ne ha dato 1 su 332, e il port è uguale a quell'output bit per bit. L'ordine per indirizzo dei blocchi è l'intera differenza per quel caso; l'affermazione è misurata solo su `dir1 n40` (follow-up 110).

### `dim`, `dimen` e `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato e sfdp calcolano il layout in `dim` dimensioni in ogni modalità, limitate al `MAXDIM` (10) di C. `dim=3` da solo calcola in 3-D ma stampa 2 coordinate; `dimen=3` da solo imposta `dim` a 3 e stampa 3; `dim=11 dimen=11` stampa 10. La coordinata z è disponibile solo tramite gli attributi `pos` e `z`; `getLayout` è invariato. fdp, circo, twopi, osage e patchwork restano 2-D, come impone C. `mode=hier` oltre il 2-D parte da un layout a (`dim`-1) dimensioni tramite `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), che è portato; un grafo `mode=hier` senza archi orientati o senza gerarchia ora viene reso invece di generare un errore. `mode=major start=self` genera ancora un errore. Il ramo del renderer `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) non è portato: richiede un dispositivo che disegni z, e qui nessuno lo fa.

### Crash nativi e variazione con gli indirizzi dell'heap (parte 10) {#native-crashes-and-heap-address-variation-part-10}

Ogni voce indica cosa fa il nativo e cosa fa il port.

- **`mode=hier dim=4` su due nodi.** Il nativo scrive oltre `directions` (`lib/neatogen/stress.c:514`) e, in alcune esecuzioni, abortisce (uscita 133 in 5 esecuzioni su 16). Il port produce il rendering.
- **`mode=hier dim=3` con `len=0.001`.** Il nativo muore per segnale: 3 esecuzioni su 8 con 19 nodi (SIGBUS) e 8 su 8 con 27 nodi (SIGBUS, SIGSEGV, SIGTRAP). Lo stack è `mfm_alloc` sotto `stress_majorization_kD_mkernel`, che indica corruzione dell'heap; il punto esatto non è provato. Il port produce il rendering, e dove il nativo sopravvive (19 nodi, 5 esecuzioni su 8) è identico byte per byte.
- **I secondi layout di fdp sullo stesso grafo variano con gli indirizzi dell'heap nel nativo.** `deriveGraph` e `genPorts` confrontano puntatori di nodi (`lib/fdpgen/layout.c:466,501,637`). Su 12 esecuzioni native ciascuno, il rendering 2 di `graphs-fdp` come `plain` cade in 2 classi (1 e 11 esecuzioni) e `1581` come `dot` in 2 classi (8 e 4 esecuzioni); il port è identico byte per byte alla classe da 1 esecuzione di `plain` ed entro 5e-13 dalla classe da 4 esecuzioni di `dot`. Un nativo ricompilato con quei tre confronti su `ND_id` si ripete 8 su 8 ed è identico byte per byte al port su `plain`. Una scelta solo del port: l'`attach_attrs` nativo termina con `undoClusterEdges` (`lib/common/output.c:403-404`). Gli scrittori `json` e `json0` del porting annullano i proxy prima di scrivere, come fa C; i suoi scrittori `dot` e `xdot` leggono i proxy `__0:`, quindi per loro l'annullamento avviene al layout successivo, non al rendering.
- **neato su un sottografo.** Il nativo è uscito con 139 impaginando entrambi i sottografi dell'unico grafo provato, un sottografo semplice e un cluster. Il port restituisce un'uscita.
- **`sep` o `esep` senza un numero.** Per un valore vuoto, spazi o un `+` isolato,
  `sscanf` restituisce EOF, che `parseFactor` (`lib/neatogen/adjust.c:1019`) prende per
  un successo: il nativo prosegue con due numeri non inizializzati. Il porting non legge
  alcun margine dall'attributo, quindi vale il margine predefinito.

### Risultati della parte 11

- **Stringhe lunghe nell'output `xdot` e `dot` (chiuso).** Il nativo spezza un valore tra virgolette con una barra rovesciata finale dopo 128 colonne, o dopo il `linelength` del grafo radice quando è 0 o almeno 60 (`lib/cgraph/write.c:160-195,670-677`). Il porting ora spezza le stringhe della famiglia `_draw_` allo stesso modo, identiche byte per byte al nativo.
- **fdp `json` e `json0` con archi verso cluster (chiuso).** Il nativo annulla i proxy degli archi di cluster prima di scrivere il json (`lib/common/output.c:403`); il porting stampava i proxy `__0:` e ora li annulla prima. Il fdp nativo termina con 139 su `2717` in ogni formato, quindi non ha riferimento.
- **`mode=sgd` in 2-D (accettato, A1).** Il porting modella l'`hypot` della libm di macOS in `lib/neatogen/sgd.c:223` con `src/common/libm-hypot.ts`. Il layout differisce ancora dal nativo nell'ultimo bit di `exp` (`sgd.c:216`), al massimo di 0,01 punti sul grafo provato. Un modello di `exp` di macOS non è previsto (#133, PR 119). Quando i due nodi di un termine coincidono, il layout è NaN come quello del nativo ([#208](https://github.com/knowvah/dot-engine/issues/208); vedi [A6b](#a6b-degenerate-nan-layout)).
- **Un sottografo reso prima della sua radice, su fdp e osage (chiuso).** Il nativo stampa i valori di attributo memorizzati (un rendering successivo conserva `_draw_`, `_ldraw_` e `xdotversion` di uno precedente), stampa `inf` e `nan` come il printf di C e verifica il riquadro di spline di ogni arco rispetto al ritaglio di pagina (`edge_in_box`, `lib/common/emit.c:2692`). Il porting ora fa tutte e tre le cose e uguaglia il nativo, tranne un valore del riquadro di delimitazione di un cluster alla deriva propria di fdp (1.6e-11 contro -3.3e-11). Il fdp nativo varia di suo con gli indirizzi dell'heap (`lib/fdpgen/layout.c:466,501,637`), compreso il primo rendering di `graphs-fdp`, quindi il confronto usa il nativo senza quei confronti. Come effetto collaterale, `1581` in svg ottiene due gruppi `<g id="edgeN">` vuoti per i self-loop con etichetta, come nel nativo.

---

## Intenzionalmente non portato (non-obiettivi) {#intentionally-not-ported-non-goals}

Sono confini di ambito deliberati, non bug. La libreria ha come bersaglio **SVG**
(più i formati di testo intermedi `json` / `xdot` / `dot` / `plain` / imagemap).

- **Altri formati di output.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS e i
  backend GUI/interattivi sono fuori ambito. Usa l'output SVG e converti a valle se
  ti serve un raster.
- **Paginazione `page=` per SVG.** Nemmeno `dot` nativo pagina l'SVG (il dispositivo
  SVG non imposta alcun flag di paginazione), quindi `page=` è un'operazione nulla
  su questo percorso in entrambe le implementazioni — documentato qui solo perché è
  un punto comune di confusione.
- **`gvpr`** (il linguaggio di scripting per l'elaborazione dei grafi) — fuori
  ambito.
- **Wrapper di comodo in C++** (`cgraph++`, `gvc++`) — l'API C è portata per prima;
  uno strato di comodo in TypeScript idiomatico, se desiderato, sarebbe un pacchetto
  separato.
- **`fontnames=svg|ps` nella misurazione del testo nel browser.** In un browser il
  misuratore su canvas costruisce il proprio font dall'elenco di famiglie
  `fontnames=native` dell'alias PostScript (`Times-Roman` → `Times, serif`), la
  stessa faccia che l'emettitore SVG renderizza per impostazione predefinita.
  `TextMeasurer` non porta alcun contesto del grafo, quindi i grafi che impostano
  `fontnames=svg` o `fontnames=ps` vengono misurati contro l'elenco nativo mentre
  l'SVG nomina la famiglia svg/ps. I pesi degli alias che CSS non definisce (`book`,
  `demi`, `light`, `medium`, `roman`) vengono emessi alla lettera, come in C; i
  browser li ignorano e renderizzano il peso normale, e il misuratore misura il peso
  normale per coincidere. L'output di Node non è interessato (non usa mai il
  misuratore su canvas).
- **Input con più grafi e il `NULL` dell'input vuoto.** `parse` e `renderSvg` leggono
  una stringa DOT come fa `agmemread` di cgraph. Dopo la graffa di chiusura del primo
  grafo, `endgraph` (`lib/cgraph/grammar.y`) chiama `aglexeof` (`lib/cgraph/scan.l`),
  che rimette indietro un token di fine file, per cui dopo quella graffa non viene più
  analizzato nulla: il testo finale, le stringhe o i commenti non terminati e gli
  ulteriori grafi sono ignorati senza errore né avviso. La CLI `dot` invece richiama
  `agread` e rende ogni grafo di un file, per cui un file con due grafi dà lì due
  documenti SVG e qui uno solo (il rendering del porting coincide con il primo documento
  della CLI sui file del corpus con più grafi `1845`, `2835` e `graphs-multi`, che
  restano in quarantena). Per rendere più grafi, dividere la sorgente e chiamare
  `renderSvg` una volta per grafo. Per un input vuoto o con soli commenti, `agmemread`
  restituisce `NULL` e la CLI non stampa nulla; `parse` restituisce invece un grafo non
  orientato vuoto e `renderSvg` lo rende, perché l'API restituisce un `Graph` e un SVG
  per chiamata.
- **Meccaniche solo native** sostituite da equivalenti sicuri per il browser: il
  caricamento dinamico dei plugin (`dlopen`) è sostituito dalla registrazione statica
  di motori/renderer; le letture dal filesystem (font, immagini, configurazione) sono
  sostituite da callback fornite da chi chiama (ad es. `setImageSizer`). Il
  comportamento è preservato; cambia il meccanismo.

- **Tipo di immagine e avvisi di `imagepath`.** Un'immagine nota solo tramite `setImageSizer` (senza byte del resolver) non ha tipo e quindi non stampa l'avviso `No loadimage plugin`; il nativo legge sempre il file e quindi conosce sempre il tipo. `GV_FILE_PATH` e `SERVER_NAME` non sono rispettate e all'host non viene mai chiesto il nome `<dir>/<name>` di `imagepath`.

---

## Segnalare una divergenza {#reporting-a-divergence}

Se trovi un output che differisce da C e **non** è uno scarto accettato qui sopra,
non è in `PARITY-dot.md` e non è un non-obiettivo, è un bug che vale la pena
segnalare — il sorgente C è la specifica, e le divergenze non elencate sono trattate
come difetti, non come comportamento accettato.
