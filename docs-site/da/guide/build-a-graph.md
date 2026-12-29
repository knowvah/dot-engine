---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Byg en graf i kode

`createGraph` konstruerer en graf i hukommelsen uden at skrive DOT-kildekode. Brug
den, når grafstrukturen kommer fra din applikations datamodel frem for fra en
statisk DOT-streng.

## Grundlæggende brug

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

`createGraph` returnerer en `GvGraphBuilder`. Dens `.graph`-egenskab er det
`Graph`-objekt, som `render`, `getLayout` og `getDrawOps` accepterer.

## Valgmuligheder

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Builder-metoder

| Metode | Beskrivelse |
|---|---|
| `addNode(name, attrs?)` | Tilføj en knude; returnerer et `GvNode`-håndtag |
| `addEdge(tail, head, attrs?)` | Tilføj en kant; `tail`/`head` kan være et `GvNode`-håndtag eller en navnestreng |
| `addSubgraph(name, attrs?)` | Tilføj en navngiven delgraf; returnerer en indlejret `GvGraphBuilder` |
| `setAttr(k, v)` | Angiv en attribut på grafniveau |
| `getAttr(k)` | Læs en attribut på grafniveau |
| `.graph` | Den underliggende `Graph` (et håndtag til layout/render) |

## Attributter

Angiv DOT-attributters nøgle/værdi-par som almindelige objekter:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Enhver gyldig DOT-attribut accepteres; @knowvah/dot-engine sender dem uændret videre
til layoutmotoren.

### HTML-strengværdier

`node.setHtmlAttr('label', '<b>bold</b>')` angiver en HTML-strengværdi, som
`label=<<b>bold</b>>` gør i DOT-tekst. `getAttr` gengiver en sådan værdi som
U+0001 efterfulgt af dens markup: `node.getAttr('label')` er
`'\u0001<b>bold</b>'`. Præfikset melder kun om markeringen: det er ikke sådan,
værdien er gemt, og en streng, der indeholder U+0001, er ren tekst alle andre
steder. Derfor angiver `setAttr(k, getAttr(k))` på en HTML-strengværdi den rene
tekst `\u0001<b>bold</b>`; brug `setHtmlAttr` til at kopiere en HTML-streng. En
ren værdi, der begynder med U+0001, læses ens gennem `getAttr`; for at skelne de
to fra hinanden skal du læse grafen med `readGraph`, hvis `AttributeView.html`
kun er sand for en HTML-streng.

## Delgrafer

`addSubgraph` returnerer en builder afgrænset til delgrafen. Knuder, der tilføjes til
en delgraf, er også medlemmer af rodgrafen:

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

En ny undergraf starter med de grafattributter, dens forælder har i det øjeblik,
sådan som graphviz' `agsubg` kopierer dem. Et cluster, der tilføjes under en rod
med en `label`, viser også den etiket. Giv clusteret `label: ''`, eller en hvilken
som helst anden værdi, for at forhindre det. `getAttr` på undergrafen returnerer
den nedarvede værdi.

At angive en attribut på forælderen senere ændrer ikke de undergrafer, der
allerede findes. En undergraf, der oprettes efter ændringen, ser den nye værdi:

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

En graf, der er bygget på denne måde, tegnes, som den samme graf skrevet som
DOT-tekst tegnes, og det svarer til graphviz i de tilfælde, testene fastlåser. Én
kendt forskel rammer begge: med `newrank=true` kan `-Tdot`-outputtet anføre en
udfyldningsknude inde i dens cluster, hvor graphviz ikke gør det; svg'en stemmer.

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

Både `parse` og `createGraph` producerer en `Graph`, der kan gives til
`render`, `getLayout` og `getDrawOps` på identisk vis.
