---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Smíða graf í kóða

`createGraph` smíðar graf í minni án þess að skrifa DOT-frumkóða. Notaðu það
þegar uppbygging grafsins kemur úr gagnalíkani forritsins þíns frekar en úr
föstum DOT-streng.

## Grunnnotkun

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

`createGraph` skilar `GvGraphBuilder`. Eigindi hans `.graph` er
`Graph`-hluturinn sem `render`, `getLayout` og `getDrawOps` taka við.

## Valkostir

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Aðferðir smiðsins

| Aðferð | Lýsing |
|---|---|
| `addNode(name, attrs?)` | Bætir við hnút; skilar `GvNode`-haldi |
| `addEdge(tail, head, attrs?)` | Bætir við legg; `tail`/`head` getur verið `GvNode`-hald eða nafnastrengur |
| `addSubgraph(name, attrs?)` | Bætir við nefndu hlutneti; skilar nestuðum `GvGraphBuilder` |
| `setAttr(k, v)` | Setur eigindi á grafstigi |
| `getAttr(k)` | Les eigindi á grafstigi |
| `.graph` | Undirliggjandi `Graph` (hald fyrir uppsetningu/teikningu) |

## Eigindi

Gefðu DOT-eigindi sem lykil/gildi-pör í venjulegum hlutum:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Hvaða gilt DOT-eigindi sem er er tekið við; @knowvah/dot-engine sendir þau áfram til
uppsetningarvélarinnar óbreytt.

### Gildi sem HTML-strengir

`node.setHtmlAttr('label', '<b>bold</b>')` setur gildi sem HTML-streng, eins og
`label=<<b>bold</b>>` gerir í DOT-texta. `getAttr` skilar slíku gildi sem
U+0001 og ívafsmálinu þar á eftir: `node.getAttr('label')` er
`'\u0001<b>bold</b>'`. Forskeytið segir aðeins til um flaggið: gildið er ekki
geymt þannig, og strengur sem inniheldur U+0001 er venjulegur texti alls staðar annars staðar.
Því setur `setAttr(k, getAttr(k))` á gildi sem er HTML-strengur venjulega textann
`\u0001<b>bold</b>`; notaðu `setHtmlAttr` til að afrita HTML-streng. Venjulegt gildi
sem byrjar á U+0001 les eins í gegnum `getAttr`; til að greina þau tvö
að skaltu lesa grafið með `readGraph`, þar sem `AttributeView.html` er aðeins satt
fyrir HTML-streng.

## Hlutnet

`addSubgraph` skilar smið sem afmarkast við hlutnetið. Hnútar sem bætt er við
hlutnet eru einnig meðlimir rótargrafsins:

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

Nýtt hlutnet byrjar með þau grafeigindi sem foreldrið hefur á þeirri
stundu, eins og `agsubg` í graphviz afritar þau. Klasi sem bætt er undir rót með
`label` sýnir það merki líka. Gefðu klasanum `label: ''`, eða eitthvert annað gildi,
til að koma í veg fyrir það. `getAttr` á hlutnetinu skilar erfða gildinu.

Að setja eigindi á foreldrið síðar breytir ekki þeim undirnetum sem
eru þegar til. Hlutnet sem er búið til eftir breytinguna sér nýja gildið:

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

Graf sem er smíðað á þennan hátt teiknast eins og sama graf skrifað sem DOT-texti, og
það samsvarar graphviz í þeim tilvikum sem prófin festa. Einn þekktur munur
á við um bæði: með `newrank=true` getur `-Tdot`-úttakið talið fyllihnút
innan klasa síns þar sem graphviz gerir það ekki; SVG-ið samsvarar.

## Samanborið við `parse`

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

Bæði `parse` og `createGraph` búa til `Graph` sem hægt er að gefa til
`render`, `getLayout` og `getDrawOps` á nákvæmlega sama hátt.
