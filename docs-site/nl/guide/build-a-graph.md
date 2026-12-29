---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Een graaf bouwen in code

`createGraph` construeert een graaf in het geheugen, zonder DOT-broncode te schrijven.
Gebruik het wanneer de graafstructuur uit het datamodel van uw toepassing komt en
niet uit een statische DOT-string.

## Basisgebruik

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

`createGraph` geeft een `GvGraphBuilder` terug. De eigenschap `.graph` ervan is het
`Graph`-object dat `render`, `getLayout` en `getDrawOps` accepteren.

## Opties

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Builder-methoden

| Methode | Beschrijving |
|---|---|
| `addNode(name, attrs?)` | Voegt een knoop toe; geeft een `GvNode`-handle terug |
| `addEdge(tail, head, attrs?)` | Voegt een kant toe; `tail`/`head` kunnen een `GvNode`-handle of een naamstring zijn |
| `addSubgraph(name, attrs?)` | Voegt een benoemde subgraaf toe; geeft een geneste `GvGraphBuilder` terug |
| `setAttr(k, v)` | Stelt een attribuut op graafniveau in |
| `getAttr(k)` | Leest een attribuut op graafniveau |
| `.graph` | De onderliggende `Graph` (een handle voor lay-out/rendering) |

## Attributen

Geef DOT-attribuutsleutel/-waardeparen mee als gewone objecten:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Elk geldig DOT-attribuut wordt geaccepteerd; @knowvah/dot-engine geeft het ongewijzigd door aan
de lay-out-engine.

### HTML-stringwaarden

`node.setHtmlAttr('label', '<b>bold</b>')` stelt een HTML-stringwaarde in, zoals
`label=<<b>bold</b>>` dat in DOT-tekst doet. `getAttr` meldt zo’n waarde als U+0001,
gevolgd door de opmaak ervan: `node.getAttr('label')` is `'\u0001<b>bold</b>'`. Het
voorvoegsel meldt alleen de vlag: zo wordt de waarde niet opgeslagen, en een string die
U+0001 bevat is overal elders gewone tekst. Daarom stelt `setAttr(k, getAttr(k))` op een
HTML-stringwaarde de gewone tekst `\u0001<b>bold</b>` in; gebruik `setHtmlAttr` om een
HTML-string te kopiëren. Een gewone waarde die met U+0001 begint, leest via `getAttr`
hetzelfde; om de twee uit elkaar te houden, leest u de graaf met `readGraph`, waarvan
`AttributeView.html` alleen voor een HTML-string true is.

## Subgrafen

`addSubgraph` geeft een builder terug die tot de subgraaf is beperkt. Knopen die aan een
subgraaf worden toegevoegd, zijn tegelijk lid van de rootgraaf:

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

Een nieuwe subgraaf begint met de graafattributen die de ouder op dat moment heeft,
zoals `agsubg` van graphviz ze kopieert. Een cluster dat wordt toegevoegd onder een root
met een `label`, toont dat label ook. Geef het cluster `label: ''`, of een andere waarde,
om dat te voorkomen. `getAttr` op de subgraaf geeft de geërfde waarde terug.

Later een attribuut op de ouder instellen verandert de al bestaande subgrafen niet. Een
subgraaf die na de wijziging wordt gemaakt, ziet de nieuwe waarde:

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

Een zo gebouwde graaf wordt getekend zoals dezelfde graaf in DOT-tekst wordt getekend, en
dat komt overeen met graphviz voor de gevallen die de tests vastzetten. Eén bekend
verschil treft beide: bij `newrank=true` kan de `-Tdot`-uitvoer een vulknoop binnen zijn
cluster opsommen waar graphviz dat niet doet; de svg komt overeen.

## Vergeleken met `parse`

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

Zowel `parse` als `createGraph` levert een `Graph` op die op identieke wijze aan `render`,
`getLayout` en `getDrawOps` kan worden doorgegeven.
