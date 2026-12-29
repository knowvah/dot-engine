---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Bygg en graf i kod

`createGraph` konstruerar en graf i minnet utan att du skriver DOT-källkod. Använd det
när grafens struktur kommer från din applikations datamodell i stället för från en
statisk DOT-sträng.

## Grundläggande användning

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

`createGraph` returnerar en `GvGraphBuilder`. Dess egenskap `.graph` är det
`Graph`-objekt som `render`, `getLayout` och `getDrawOps` tar emot.

## Alternativ

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Byggarens metoder

| Metod | Beskrivning |
|---|---|
| `addNode(name, attrs?)` | Lägg till en nod; returnerar ett `GvNode`-handtag |
| `addEdge(tail, head, attrs?)` | Lägg till en kant; `tail`/`head` kan vara ett `GvNode`-handtag eller en namnsträng |
| `addSubgraph(name, attrs?)` | Lägg till en namngiven delgraf; returnerar en nästlad `GvGraphBuilder` |
| `setAttr(k, v)` | Sätt ett attribut på grafnivå |
| `getAttr(k)` | Läs ett attribut på grafnivå |
| `.graph` | Den underliggande `Graph` (ett handtag för layout/rendering) |

## Attribut

Skicka DOT-attribut som nyckel/värde-par i vanliga objekt:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Alla giltiga DOT-attribut accepteras; @knowvah/dot-engine skickar dem vidare till
layoutmotorn oförändrade.

### HTML-strängvärden

`node.setHtmlAttr('label', '<b>bold</b>')` sätter ett HTML-strängvärde, precis som
`label=<<b>bold</b>>` gör i DOT-text. `getAttr` rapporterar ett sådant värde som
U+0001 följt av dess märkkod: `node.getAttr('label')` är
`'\u0001<b>bold</b>'`. Prefixet rapporterar bara flaggan: det är inte så
värdet lagras, och en sträng som innehåller U+0001 är ren text överallt annars.
Därför sätter `setAttr(k, getAttr(k))` på ett HTML-strängvärde den rena texten
`\u0001<b>bold</b>`; använd `setHtmlAttr` för att kopiera en HTML-sträng. Ett rent värde
som börjar med U+0001 läses likadant genom `getAttr`; för att skilja de två
åt, läs grafen med `readGraph`, vars `AttributeView.html` är sann endast
för en HTML-sträng.

## Delgrafer

`addSubgraph` returnerar en byggare avgränsad till delgrafen. Noder som läggs till i en
delgraf är också medlemmar i rotgrafen:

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

En ny delgraf börjar med de grafattribut som dess förälder har i det
ögonblicket, så som graphviz `agsubg` kopierar dem. Ett kluster som läggs till under en rot med en
`label` visar den etiketten också. Ge klustret `label: ''`, eller något annat värde,
för att stoppa det. `getAttr` på delgrafen returnerar det ärvda värdet.

Att sätta ett attribut på föräldern senare ändrar inte de delgrafer som
redan finns. En delgraf som skapas efter ändringen ser det nya värdet:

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

En graf som byggts på det här sättet ritas som samma graf skriven som DOT-text ritas, och
det överensstämmer med graphviz i de fall som testerna låser. En känd skillnad
påverkar båda: med `newrank=true` kan utdata från `-Tdot` lista en fyllnadsnod
inuti dess kluster där graphviz inte gör det; svg-utdata överensstämmer.

## Jämfört med `parse`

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

Både `parse` och `createGraph` producerar en `Graph` som kan skickas till
`render`, `getLayout` och `getDrawOps` på exakt samma sätt.
