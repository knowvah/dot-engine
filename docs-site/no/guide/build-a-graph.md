---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Bygg en graf i kode

`createGraph` konstruerer en graf i minnet uten at du skriver DOT-kildekode. Bruk den
når grafstrukturen kommer fra applikasjonens datamodell i stedet for fra en
statisk DOT-streng.

## Grunnleggende bruk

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

`createGraph` returnerer en `GvGraphBuilder`. Egenskapen `.graph` er
`Graph`-objektet som `render`, `getLayout` og `getDrawOps` godtar.

## Alternativer

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Byggermetoder

| Metode | Beskrivelse |
|---|---|
| `addNode(name, attrs?)` | Legger til en node; returnerer et `GvNode`-håndtak |
| `addEdge(tail, head, attrs?)` | Legger til en kant; `tail`/`head` kan være et `GvNode`-håndtak eller en navnestreng |
| `addSubgraph(name, attrs?)` | Legger til en navngitt delgraf; returnerer en nøstet `GvGraphBuilder` |
| `setAttr(k, v)` | Setter et attributt på grafnivå |
| `getAttr(k)` | Leser et attributt på grafnivå |
| `.graph` | Den underliggende `Graph` (et håndtak for layout/render) |

## Attributter

Send DOT-attributter som nøkkel/verdi-par i vanlige objekter:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Alle gyldige DOT-attributter godtas; @knowvah/dot-engine sender dem videre til
layoutmotoren uendret.

### HTML-strengverdier

`node.setHtmlAttr('label', '<b>bold</b>')` setter en HTML-strengverdi, slik
`label=<<b>bold</b>>` gjør i DOT-tekst. `getAttr` rapporterer en slik verdi som
U+0001 etterfulgt av markupen: `node.getAttr('label')` er
`'\u0001<b>bold</b>'`. Prefikset rapporterer bare flagget: det er ikke slik
verdien lagres, og en streng som inneholder U+0001 er vanlig tekst alle andre steder.
Derfor setter `setAttr(k, getAttr(k))` på en HTML-strengverdi den vanlige teksten
`\u0001<b>bold</b>`; bruk `setHtmlAttr` for å kopiere en HTML-streng. En vanlig verdi
som begynner med U+0001, leses likt med `getAttr`; for å skille de to
fra hverandre leser du grafen med `readGraph`, der `AttributeView.html` er sann bare
for en HTML-streng.

## Delgrafer

`addSubgraph` returnerer en bygger avgrenset til delgrafen. Noder som legges til i en
delgraf er også medlemmer av rotgrafen:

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

En ny delgraf starter med de grafattributtene forelderen har i det
øyeblikket, slik graphvizs `agsubg` kopierer dem. En klynge lagt til under en rot med en
`label` viser den etiketten også. Gi klyngen `label: ''`, eller en annen verdi,
for å stoppe det. `getAttr` på delgrafen returnerer den arvede verdien.

Å sette et attributt på forelderen senere endrer ikke delgrafene som
allerede finnes. En delgraf laget etter endringen ser den nye verdien:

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

En graf bygget på denne måten tegnes slik den samme grafen skrevet som DOT-tekst tegnes, og
det samsvarer med graphviz i de tilfellene testene fastlåser. Én kjent forskjell
gjelder begge: med `newrank=true` kan `-Tdot`-utdataene føre opp en fyllnode
inne i klyngen sin der graphviz ikke gjør det; svg-utdataene samsvarer.

## Sammenlignet med `parse`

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

Både `parse` og `createGraph` produserer en `Graph` som kan sendes til
`render`, `getLayout` og `getDrawOps` på nøyaktig samme måte.
