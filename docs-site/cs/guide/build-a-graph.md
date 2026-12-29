---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Sestavení grafu v kódu

`createGraph` vytvoří graf v paměti bez psaní zdrojového kódu DOT. Použijte ho,
když struktura grafu pochází z datového modelu vaší aplikace, a ne ze
statického řetězce DOT.

## Základní použití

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

`createGraph` vrací `GvGraphBuilder`. Jeho vlastnost `.graph` je
objekt `Graph`, který přijímají `render`, `getLayout` a `getDrawOps`.

## Volby

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Metody builderu

| Metoda | Popis |
|---|---|
| `addNode(name, attrs?)` | Přidá uzel; vrací úchyt `GvNode` |
| `addEdge(tail, head, attrs?)` | Přidá hranu; `tail`/`head` může být úchyt `GvNode` nebo řetězec s názvem |
| `addSubgraph(name, attrs?)` | Přidá pojmenovaný podgraf; vrací vnořený `GvGraphBuilder` |
| `setAttr(k, v)` | Nastaví atribut na úrovni grafu |
| `getAttr(k)` | Přečte atribut na úrovni grafu |
| `.graph` | Podkladový `Graph` (úchyt pro rozvržení/vykreslení) |

## Atributy

Dvojice klíč/hodnota atributů DOT předávejte jako obyčejné objekty:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Přijat je libovolný platný atribut DOT; @knowvah/dot-engine je předá
modulu rozvržení beze změny.

### Hodnoty typu HTML řetězec

`node.setHtmlAttr('label', '<b>bold</b>')` nastaví hodnotu typu HTML řetězec,
stejně jako `label=<<b>bold</b>>` v textu DOT. `getAttr` takovou hodnotu vrací
jako U+0001 následovaný jejím značkováním: `node.getAttr('label')` je
`'\u0001<b>bold</b>'`. Předpona jen hlásí příznak: hodnota takto uložena není
a řetězec obsahující U+0001 je všude jinde prostý text. `setAttr(k, getAttr(k))`
u hodnoty typu HTML řetězec tedy nastaví prostý text `\u0001<b>bold</b>`;
k zkopírování HTML řetězce použijte `setHtmlAttr`. Prostá hodnota, která začíná
znakem U+0001, se přes `getAttr` čte stejně; chcete-li je rozlišit, přečtěte
graf pomocí `readGraph`, jehož `AttributeView.html` je true pouze pro HTML
řetězec.

## Podgrafy

`addSubgraph` vrací builder omezený na podgraf. Uzly přidané do
podgrafu jsou zároveň členy kořenového grafu:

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

Nový podgraf začíná s atributy grafu, které má v tu chvíli jeho rodič, stejně
jako je kopíruje `agsubg` v graphviz. Cluster přidaný pod kořen, který má
`label`, tento popisek také zobrazí. Chcete-li tomu zabránit, dejte clusteru
`label: ''` nebo jakoukoli jinou hodnotu. `getAttr` na podgrafu vrací zděděnou
hodnotu.

Pozdější nastavení atributu na rodiči nezmění podgrafy, které už existují.
Podgraf vytvořený po změně vidí novou hodnotu:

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

Graf sestavený tímto způsobem se vykreslí stejně jako tentýž graf zapsaný jako
text DOT a v případech, které testy připínají, to odpovídá graphviz. Jeden známý
rozdíl se týká obou: s `newrank=true` může výstup `-Tdot` uvést výplňový uzel
uvnitř jeho clusteru, kde to graphviz neudělá; svg se shoduje.

## Srovnání s `parse`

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

`parse` i `createGraph` vytvářejí `Graph`, který lze stejným způsobem předat
funkcím `render`, `getLayout` a `getDrawOps`.
