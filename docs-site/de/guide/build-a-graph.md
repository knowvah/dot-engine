---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Einen Graphen im Code aufbauen

`createGraph` konstruiert einen Graphen im Speicher, ohne DOT-Quelltext zu schreiben.
Verwenden Sie es, wenn die Graphstruktur aus dem Datenmodell Ihrer Anwendung stammt und
nicht aus einem statischen DOT-String.

## Grundlegende Verwendung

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

`createGraph` gibt einen `GvGraphBuilder` zurück. Seine Eigenschaft `.graph` ist das
`Graph`-Objekt, das `render`, `getLayout` und `getDrawOps` akzeptieren.

## Optionen

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Builder-Methoden

| Methode | Beschreibung |
|---|---|
| `addNode(name, attrs?)` | Fügt einen Knoten hinzu; gibt ein `GvNode`-Handle zurück |
| `addEdge(tail, head, attrs?)` | Fügt eine Kante hinzu; `tail`/`head` können ein `GvNode`-Handle oder ein Namens-String sein |
| `addSubgraph(name, attrs?)` | Fügt einen benannten Teilgraphen hinzu; gibt einen verschachtelten `GvGraphBuilder` zurück |
| `setAttr(k, v)` | Setzt ein Attribut auf Graphebene |
| `getAttr(k)` | Liest ein Attribut auf Graphebene |
| `.graph` | Der zugrunde liegende `Graph` (ein Handle für Layout/Rendering) |

## Attribute

Übergeben Sie DOT-Attribut-Schlüssel/-Wert-Paare als schlichte Objekte:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Jedes gültige DOT-Attribut wird akzeptiert; @knowvah/dot-engine reicht es unverändert an
die Layout-Engine durch.

### HTML-String-Werte

`node.setHtmlAttr('label', '<b>bold</b>')` setzt einen HTML-String-Wert, wie
`label=<<b>bold</b>>` es im DOT-Text tut. `getAttr` meldet einen solchen Wert als U+0001,
gefolgt von seinem Markup: `node.getAttr('label')` ist `'\u0001<b>bold</b>'`. Das Präfix
meldet nur das Kennzeichen: So wird der Wert nicht gespeichert, und eine Zeichenkette, die
U+0001 enthält, ist überall sonst reiner Text. `setAttr(k, getAttr(k))` auf einem
HTML-String-Wert setzt also den reinen Text `\u0001<b>bold</b>`; verwenden Sie
`setHtmlAttr`, um einen HTML-String zu kopieren. Ein reiner Wert, der mit U+0001 beginnt,
liest sich über `getAttr` genauso; um die beiden zu unterscheiden, lesen Sie den Graphen
mit `readGraph`, dessen `AttributeView.html` nur für einen HTML-String true ist.

## Teilgraphen

`addSubgraph` gibt einen auf den Teilgraphen beschränkten Builder zurück. Knoten, die einem
Teilgraphen hinzugefügt werden, sind zugleich Mitglieder des Wurzelgraphen:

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

Ein neuer Teilgraph beginnt mit den Graphattributen, die sein Elterngraph in diesem Moment
hat, so wie `agsubg` von Graphviz sie kopiert. Ein Cluster, der unter einer Wurzel mit
`label` hinzugefügt wird, zeigt dieses Label ebenfalls. Geben Sie dem Cluster `label: ''`
oder einen beliebigen anderen Wert, um das zu verhindern. `getAttr` auf dem Teilgraphen
gibt den geerbten Wert zurück.

Wird später ein Attribut am Elterngraphen gesetzt, ändert das die bereits vorhandenen
Teilgraphen nicht. Ein Teilgraph, der nach der Änderung angelegt wird, sieht den neuen Wert:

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

Ein so aufgebauter Graph wird gezeichnet wie derselbe als DOT-Text geschriebene Graph, und
das stimmt in den Fällen, die die Tests fixieren, mit Graphviz überein. Eine bekannte
Abweichung betrifft beide: Mit `newrank=true` kann die `-Tdot`-Ausgabe einen Füllknoten
innerhalb seines Clusters aufführen, wo Graphviz das nicht tut; das SVG stimmt überein.

## Vergleich mit `parse`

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

Sowohl `parse` als auch `createGraph` erzeugen einen `Graph`, der identisch an `render`,
`getLayout` und `getDrawOps` übergeben werden kann.
