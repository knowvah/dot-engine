---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Zostavenie grafu v kóde

`createGraph` vytvorí graf v pamäti bez písania zdrojového kódu DOT. Použite ho,
keď štruktúra grafu pochádza z dátového modelu vašej aplikácie a nie zo
statického reťazca DOT.

## Základné použitie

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

`createGraph` vracia `GvGraphBuilder`. Jeho vlastnosť `.graph` je
objekt `Graph`, ktorý akceptujú `render`, `getLayout` a `getDrawOps`.

## Možnosti

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Metódy buildera

| Metóda | Popis |
|---|---|
| `addNode(name, attrs?)` | Pridá uzol; vráti handle `GvNode` |
| `addEdge(tail, head, attrs?)` | Pridá hranu; `tail`/`head` môže byť handle `GvNode` alebo reťazec s názvom |
| `addSubgraph(name, attrs?)` | Pridá pomenovaný podgraf; vráti vnorený `GvGraphBuilder` |
| `setAttr(k, v)` | Nastaví atribút na úrovni grafu |
| `getAttr(k)` | Prečíta atribút na úrovni grafu |
| `.graph` | Podkladový `Graph` (handle pre rozloženie/vykreslenie) |

## Atribúty

Dvojice kľúč/hodnota atribútov DOT odovzdávajte ako obyčajné objekty:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Akceptuje sa každý platný atribút DOT; @knowvah/dot-engine ich odovzdáva
modulu rozloženia bez zmeny.

### Hodnoty typu HTML-reťazec

`node.setHtmlAttr('label', '<b>bold</b>')` nastaví hodnotu typu HTML-reťazec, tak ako
`label=<<b>bold</b>>` v texte DOT. `getAttr` takúto hodnotu vracia ako
U+0001, za ktorým nasleduje jej značkovanie: `node.getAttr('label')` je
`'\u0001<b>bold</b>'`. Predpona iba oznamuje tento príznak: hodnota takto nie je
uložená a reťazec, ktorý obsahuje U+0001, je všade inde obyčajný text.
Preto `setAttr(k, getAttr(k))` na hodnote typu HTML-reťazec nastaví obyčajný text
`\u0001<b>bold</b>`; na skopírovanie HTML-reťazca použite `setHtmlAttr`. Obyčajná hodnota,
ktorá sa začína znakom U+0001, sa cez `getAttr` číta rovnako; ak chcete tieto dve
rozlíšiť, prečítajte graf pomocou `readGraph`, ktorého `AttributeView.html` je true iba
pre HTML-reťazec.

## Podgrafy

`addSubgraph` vracia builder viazaný na podgraf. Uzly pridané do
podgrafu sú zároveň členmi koreňového grafu:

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

Nový podgraf začína s atribútmi grafu, ktoré má v tej chvíli jeho rodič,
tak ako ich kopíruje `agsubg` v graphviz. Klaster pridaný pod koreň, ktorý má
`label`, zobrazí aj tento popisok. Ak to nechcete, dajte klastru `label: ''`
alebo ľubovoľnú inú hodnotu. `getAttr` na podgrafe vráti zdedenú hodnotu.

Neskoršie nastavenie atribútu na rodičovi nezmení podgrafy, ktoré už
existujú. Podgraf vytvorený po zmene vidí novú hodnotu:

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

Takto zostavený graf sa kreslí tak, ako sa kreslí rovnaký graf zapísaný ako text DOT,
a v prípadoch, ktoré testy pripínajú, sa to zhoduje s graphviz. Jeden známy rozdiel
sa týka oboch: pri `newrank=true` môže výstup `-Tdot` uviesť výplňový uzol
vnútri jeho klastra tam, kde to graphviz neurobí; svg sa zhoduje.

## Porovnanie s `parse`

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

`parse` aj `createGraph` vytvárajú `Graph`, ktorý možno rovnako odovzdať do
`render`, `getLayout` a `getDrawOps`.
