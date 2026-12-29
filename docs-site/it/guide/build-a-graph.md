---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Costruire un grafo nel codice

`createGraph` costruisce un grafo in memoria senza scrivere sorgente DOT. Usalo
quando la struttura del grafo proviene dal modello dati della tua applicazione anziché da una
stringa DOT statica.

## Uso di base

```ts
import { createGraph, render } from '@knowvah/dot-engine';

const b = createGraph({ directed: true });

const a = b.addNode('a', { shape: 'box', label: 'Start' });
const c = b.addNode('c', { label: 'End' });

b.addEdge(a, c, { label: 'goes to' });
// Nodes can also be referenced by name string:
b.addEdge('a', 'c', { style: 'dashed' });

const svg = render(b.graph, 'svg');
```

`createGraph` restituisce un `GvGraphBuilder`. La sua proprietà `.graph` è l'oggetto
`Graph` accettato da `render`, `getLayout` e `getDrawOps`.

## Opzioni

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Metodi del builder

| Metodo | Descrizione |
|---|---|
| `addNode(name, attrs?)` | Aggiunge un nodo; restituisce un handle `GvNode` |
| `addEdge(tail, head, attrs?)` | Aggiunge un arco; `tail`/`head` possono essere un handle `GvNode` o una stringa di nome |
| `addSubgraph(name, attrs?)` | Aggiunge un sottografo con nome; restituisce un `GvGraphBuilder` annidato |
| `setAttr(k, v)` | Imposta un attributo a livello di grafo |
| `getAttr(k)` | Legge un attributo a livello di grafo |
| `.graph` | Il `Graph` sottostante (un handle per layout/render) |

## Attributi

Passa le coppie chiave/valore degli attributi DOT come semplici oggetti:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Qualsiasi attributo DOT valido è accettato; @knowvah/dot-engine li passa invariati al
motore di layout.

### Valori stringa HTML

`node.setHtmlAttr('label', '<b>bold</b>')` imposta un valore stringa HTML, come fa
`label=<<b>bold</b>>` nel testo DOT. `getAttr` riporta un valore di questo tipo come
U+0001 seguito dal suo markup: `node.getAttr('label')` è
`'\u0001<b>bold</b>'`. Il prefisso serve solo a segnalare il flag: non è il modo in cui il
valore è memorizzato, e una stringa che contiene U+0001 è testo semplice in ogni altro punto.
Quindi `setAttr(k, getAttr(k))` su un valore stringa HTML imposta il testo semplice
`\u0001<b>bold</b>`; usa `setHtmlAttr` per copiare una stringa HTML. Un valore semplice
che inizia con U+0001 si legge allo stesso modo tramite `getAttr`; per distinguere i due,
leggi il grafo con `readGraph`, il cui `AttributeView.html` è true solo per una stringa HTML.

## Sottografi

`addSubgraph` restituisce un builder limitato al sottografo. I nodi aggiunti a un
sottografo sono anche membri del grafo radice:

```ts
const b = createGraph({ directed: true, name: 'pipeline' });

const cluster = b.addSubgraph('cluster_build', { label: 'CI', style: 'filled' });
cluster.addNode('compile');
cluster.addNode('test');
cluster.addEdge('compile', 'test');

b.addNode('deploy');
b.addEdge('test', 'deploy');

const svg = render(b.graph, 'svg');
```

Un nuovo sottografo parte con gli attributi di grafo che il suo genitore ha in quel
momento, come li copia `agsubg` di graphviz. Anche un cluster aggiunto sotto una radice con
una `label` mostra quell'etichetta. Dai al cluster `label: ''`, o un qualsiasi altro valore,
per impedirlo. `getAttr` sul sottografo restituisce il valore ereditato.

Impostare un attributo sul genitore in un secondo momento non modifica i sottografi che
esistono già. Un sottografo creato dopo la modifica vede il nuovo valore:

```ts
const root = createGraph({ directed: true, name: 'G' });
root.setAttr('label', 'R1');
const a = root.addSubgraph('cluster_a');
a.getAttr('label');        // 'R1'

root.setAttr('label', 'R2');
a.getAttr('label');        // still 'R1'
const b = a.addSubgraph('cluster_b');
b.getAttr('label');        // 'R2'

a.setAttr('label', 'A');
a.addSubgraph('cluster_c').getAttr('label'); // 'A'
```

Un grafo costruito in questo modo viene disegnato come viene disegnato lo stesso grafo
scritto come testo DOT, e il risultato coincide con graphviz per i casi fissati dai test. Una
differenza nota riguarda entrambi: con `newrank=true`, l'output di `-Tdot` può elencare un
nodo di riempimento dentro il suo cluster dove graphviz non lo fa; l'svg coincide.

## Confronto con `parse`

```ts
import { createGraph, parse, render } from '@knowvah/dot-engine';

// DOT string — convenient for static graphs
const g = parse('digraph { a -> b }');
const svg = render(g, 'svg');

// Builder — convenient when graph structure comes from code
const b = createGraph();
b.addEdge('a', 'b');
const svg2 = render(b.graph, 'svg');
```

Sia `parse` sia `createGraph` producono un `Graph` che può essere passato in modo identico a
`render`, `getLayout` e `getDrawOps`.
