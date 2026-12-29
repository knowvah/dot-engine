---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Budowanie grafu w kodzie

`createGraph` tworzy graf w pamięci bez pisania źródła DOT. Używaj go, gdy struktura
grafu pochodzi z modelu danych Twojej aplikacji, a nie ze statycznego ciągu DOT.

## Podstawowe użycie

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

`createGraph` zwraca `GvGraphBuilder`. Jego właściwość `.graph` to
obiekt `Graph` akceptowany przez `render`, `getLayout` i `getDrawOps`.

## Opcje

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Metody buildera

| Metoda | Opis |
|---|---|
| `addNode(name, attrs?)` | Dodaje węzeł; zwraca uchwyt `GvNode` |
| `addEdge(tail, head, attrs?)` | Dodaje krawędź; `tail`/`head` może być uchwytem `GvNode` lub ciągiem z nazwą |
| `addSubgraph(name, attrs?)` | Dodaje nazwany podgraf; zwraca zagnieżdżony `GvGraphBuilder` |
| `setAttr(k, v)` | Ustawia atrybut na poziomie grafu |
| `getAttr(k)` | Odczytuje atrybut na poziomie grafu |
| `.graph` | Bazowy `Graph` (uchwyt dla układu/renderowania) |

## Atrybuty

Przekazuj pary klucz/wartość atrybutów DOT jako zwykłe obiekty:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Akceptowany jest każdy poprawny atrybut DOT; @knowvah/dot-engine przekazuje je
silnikowi układu bez zmian.

### Wartości będące łańcuchami HTML

`node.setHtmlAttr('label', '<b>bold</b>')` ustawia wartość będącą łańcuchem HTML, tak jak
`label=<<b>bold</b>>` w tekście DOT. `getAttr` podaje taką wartość jako U+0001, po którym
następują jej znaczniki: `node.getAttr('label')` to `'\u0001<b>bold</b>'`. Przedrostek tylko
sygnalizuje tę flagę: wartość nie jest w ten sposób przechowywana, a łańcuch zawierający
U+0001 wszędzie indziej jest zwykłym tekstem. Dlatego `setAttr(k, getAttr(k))` na wartości
będącej łańcuchem HTML ustawia zwykły tekst `\u0001<b>bold</b>`; do kopiowania łańcucha HTML
użyj `setHtmlAttr`. Zwykła wartość zaczynająca się od U+0001 odczytuje się przez `getAttr`
tak samo; aby je rozróżnić, odczytaj graf za pomocą `readGraph`, którego `AttributeView.html`
ma wartość true tylko dla łańcucha HTML.

## Podgrafy

`addSubgraph` zwraca builder ograniczony do podgrafu. Węzły dodane do podgrafu są
również członkami grafu głównego:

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

Nowy podgraf zaczyna z tymi atrybutami grafu, które jego rodzic ma w tej chwili, tak jak
kopiuje je `agsubg` z Graphviza. Klaster dodany pod grafem głównym z `label` też pokazuje tę
etykietę. Aby temu zapobiec, nadaj klastrowi `label: ''` lub dowolną inną wartość. `getAttr`
na podgrafie zwraca odziedziczoną wartość.

Późniejsze ustawienie atrybutu w rodzicu nie zmienia podgrafów, które już istnieją. Podgraf
utworzony po zmianie widzi nową wartość:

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

Graf zbudowany w ten sposób rysuje się tak samo jak ten sam graf zapisany jako tekst DOT,
i jest to zgodne z Graphviz w przypadkach przypiętych w testach. Jedna znana różnica dotyczy
obu: przy `newrank=true` wyjście `-Tdot` może wymieniać węzeł wypełniający wewnątrz jego
klastra, gdzie Graphviz tego nie robi; svg jest zgodne.

## Porównanie z `parse`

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

Zarówno `parse`, jak i `createGraph` tworzą `Graph`, który można przekazać do
`render`, `getLayout` i `getDrawOps` w identyczny sposób.
