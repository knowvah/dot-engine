---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Kodla graf oluşturma

`createGraph`, DOT kaynağı yazmadan bellekte bir graf oluşturur. Graf yapısı statik bir
DOT dizgisinden değil, uygulamanızın veri modelinden geldiğinde kullanın.

## Temel kullanım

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

`createGraph`, bir `GvGraphBuilder` döndürür. `.graph` özelliği, `render`, `getLayout` ve
`getDrawOps` tarafından kabul edilen `Graph` nesnesidir.

## Seçenekler

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Oluşturucu yöntemleri

| Yöntem | Açıklama |
|---|---|
| `addNode(name, attrs?)` | Bir düğüm ekler; bir `GvNode` tutamacı döndürür |
| `addEdge(tail, head, attrs?)` | Bir kenar ekler; `tail`/`head` bir `GvNode` tutamacı veya ad dizgisi olabilir |
| `addSubgraph(name, attrs?)` | Adlandırılmış bir alt graf ekler; iç içe bir `GvGraphBuilder` döndürür |
| `setAttr(k, v)` | Graf düzeyinde bir öznitelik ayarlar |
| `getAttr(k)` | Graf düzeyinde bir özniteliği okur |
| `.graph` | Temeldeki `Graph` (yerleşim/işleme için bir tutamaç) |

## Öznitelikler

DOT öznitelik anahtar/değer çiftlerini düz nesneler olarak geçirin:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Geçerli her DOT özniteliği kabul edilir; @knowvah/dot-engine bunları yerleşim motoruna
değiştirmeden iletir.

### HTML dizesi değerleri

`node.setHtmlAttr('label', '<b>bold</b>')`, DOT metnindeki `label=<<b>bold</b>>` gibi bir
HTML dizesi değeri ayarlar. `getAttr` böyle bir değeri U+0001 ve ardından işaretlemesi
olarak bildirir: `node.getAttr('label')`, `'\u0001<b>bold</b>'` olur. Ön ek yalnızca
bayrağı bildirir: değer böyle saklanmaz ve U+0001 içeren bir dize başka her yerde düz
metindir. Bu yüzden bir HTML dizesi değeri üzerinde `setAttr(k, getAttr(k))`,
`\u0001<b>bold</b>` düz metnini ayarlar; bir HTML dizesini kopyalamak için `setHtmlAttr`
kullanın. U+0001 ile başlayan düz bir değer `getAttr` üzerinden aynı okunur; ikisini ayırt
etmek için grafı `readGraph` ile okuyun; onun `AttributeView.html` değeri yalnızca bir HTML
dizesi için doğrudur.

## Alt graflar

`addSubgraph`, alt grafa kapsamlanmış bir oluşturucu döndürür. Bir alt grafa eklenen
düğümler aynı zamanda kök grafın da üyesidir:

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

Yeni bir alt graf, graphviz'in `agsubg` işlevinin kopyaladığı gibi, üst grafının o anda
tuttuğu graf öznitelikleriyle başlar. `label` taşıyan bir kök altına eklenen bir küme o
etiketi de gösterir. Bunu önlemek için kümeye `label: ''` ya da başka herhangi bir değer
verin. Alt graf üzerinde `getAttr`, devralınan değeri döndürür.

Üst grafta sonradan bir öznitelik ayarlamak, zaten var olan alt grafları değiştirmez.
Değişiklikten sonra oluşturulan bir alt graf yeni değeri görür:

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

Bu şekilde oluşturulan bir graf, DOT metni olarak yazılan aynı grafın çizildiği gibi
çizilir ve bu, testlerin sabitlediği durumlar için graphviz ile eşleşir. Bilinen bir fark
ikisini de etkiler: `newrank=true` ile `-Tdot` çıktısı, graphviz'in listelemediği bir
yerde, bir dolgu düğümünü kümesinin içinde listeleyebilir; svg eşleşir.

## `parse` ile karşılaştırma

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

Hem `parse` hem de `createGraph`, `render`, `getLayout` ve `getDrawOps` işlevlerine aynı
şekilde geçirilebilen bir `Graph` üretir.
