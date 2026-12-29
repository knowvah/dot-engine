---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Gráf felépítése kódból

A `createGraph` memóriabeli gráfot épít DOT forráskód írása nélkül. Akkor használja,
amikor a gráf szerkezete az alkalmazás adatmodelljéből származik, nem egy statikus
DOT-sztringből.

## Alapvető használat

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

A `createGraph` egy `GvGraphBuilder`-t ad vissza. Az ennek `.graph` tulajdonsága az a
`Graph` objektum, amelyet a `render`, a `getLayout` és a `getDrawOps`
elfogad.

## Beállítások

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Az építő metódusai

| Metódus | Leírás |
|---|---|
| `addNode(name, attrs?)` | Csúcs hozzáadása; `GvNode` kezelőt ad vissza |
| `addEdge(tail, head, attrs?)` | Él hozzáadása; a `tail`/`head` lehet `GvNode` kezelő vagy névsztring |
| `addSubgraph(name, attrs?)` | Elnevezett részgráf hozzáadása; beágyazott `GvGraphBuilder`-t ad vissza |
| `setAttr(k, v)` | Gráfszintű attribútum beállítása |
| `getAttr(k)` | Gráfszintű attribútum kiolvasása |
| `.graph` | Az alapul szolgáló `Graph` (kezelő az elrendezéshez/rendereléshez) |

## Attribútumok

A DOT attribútum kulcs–érték párjait egyszerű objektumként adja át:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Bármely érvényes DOT attribútum elfogadott; a @knowvah/dot-engine változtatás nélkül
továbbítja őket az elrendezésmotornak.

### HTML-sztring értékek

A `node.setHtmlAttr('label', '<b>bold</b>')` HTML-sztring értéket állít be, ahogy a
`label=<<b>bold</b>>` teszi a DOT szövegben. A `getAttr` az ilyen értéket U+0001-ként,
majd a jelölőkódjával adja meg: a `node.getAttr('label')` értéke
`'\u0001<b>bold</b>'`. Az előtag csak a jelzőt közli: az érték nem így tárolódik, és az
U+0001-et tartalmazó sztring mindenhol máshol egyszerű szöveg. Ezért a
`setAttr(k, getAttr(k))` egy HTML-sztring értéken a `\u0001<b>bold</b>` egyszerű szöveget
állítja be; HTML-sztring másolásához használja a `setHtmlAttr` metódust. Az U+0001-gyel
kezdődő egyszerű érték ugyanúgy olvasható ki a `getAttr`-ral; a kettő megkülönböztetéséhez
olvassa a gráfot a `readGraph` függvénnyel, amelynek `AttributeView.html` értéke csak
HTML-sztring esetén igaz.

## Részgráfok

Az `addSubgraph` a részgráfra hatókörözött építőt ad vissza. A részgráfhoz
hozzáadott csúcsok egyben a gyökérgráf tagjai is:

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

Az új részgráf azokkal a gráfattribútumokkal indul, amelyek a szülőjében abban a
pillanatban megvannak, ahogy a graphviz `agsubg` függvénye másolja őket. A `label`
attribútummal rendelkező gyökér alá felvett klaszter is mutatja ezt a címkét. Ennek
megakadályozásához adjon a klaszternek `label: ''` vagy bármely más értéket. A
részgráfon hívott `getAttr` az örökölt értéket adja vissza.

Ha később állít be attribútumot a szülőn, az nem változtatja meg a már létező
részgráfokat. A változtatás után létrehozott részgráf az új értéket látja:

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

Az így felépített gráf ugyanúgy rajzolódik, mint ugyanez a gráf DOT szövegként leírva,
és ez a tesztek által rögzített esetekben egyezik a graphvizzel. Egy ismert eltérés
mindkettőt érinti: `newrank=true` esetén a `-Tdot` kimenet egy kitöltő csúcsot a
klaszterén belül sorolhat fel, ahol a graphviz nem; az svg egyezik.

## Összehasonlítás a `parse`-zal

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

Mind a `parse`, mind a `createGraph` olyan `Graph`-ot állít elő, amely azonos módon
átadható a `render`, a `getLayout` és a `getDrawOps` függvénynek.
