---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# コードでグラフを構築する

`createGraph` は、DOT ソースを書かずにメモリ上のグラフを構築します。グラフの構造が
静的な DOT 文字列ではなく、アプリケーションのデータモデルから来る場合に使ってください。

## 基本的な使い方 {#basic-usage}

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

`createGraph` は `GvGraphBuilder` を返します。その `.graph` プロパティは、
`render`、`getLayout`、`getDrawOps` が受け取る `Graph` オブジェクトです。

## オプション {#options}

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## ビルダーのメソッド {#builder-methods}

| メソッド | 説明 |
|---|---|
| `addNode(name, attrs?)` | ノードを追加します。`GvNode` ハンドルを返します |
| `addEdge(tail, head, attrs?)` | エッジを追加します。`tail`/`head` には `GvNode` ハンドルまたは名前の文字列を指定できます |
| `addSubgraph(name, attrs?)` | 名前付きのサブグラフを追加します。入れ子の `GvGraphBuilder` を返します |
| `setAttr(k, v)` | グラフレベルの属性を設定します |
| `getAttr(k)` | グラフレベルの属性を読み取ります |
| `.graph` | 基になる `Graph`（レイアウト/レンダリング用のハンドル） |

## 属性 {#attributes}

DOT の属性のキーと値のペアを、プレーンなオブジェクトとして渡します。

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

有効な DOT 属性はすべて受け付けられます。@knowvah/dot-engine はそれらを
変更せずにレイアウトエンジンへ渡します。

### HTML 文字列の値 {#html-string-values}

`node.setHtmlAttr('label', '<b>bold</b>')` は、DOT テキストの
`label=<<b>bold</b>>` と同じように、HTML 文字列の値を設定します。`getAttr` は、
そのような値を U+0001 とそれに続くマークアップとして返します。
`node.getAttr('label')` は `'\u0001<b>bold</b>'` になります。この接頭辞は
フラグを知らせるだけです。値はこの形で保存されているわけではなく、
U+0001 を含む文字列は、ほかのどこでもプレーンテキストです。
そのため、HTML 文字列の値に対して `setAttr(k, getAttr(k))` を実行すると、
プレーンテキストの `\u0001<b>bold</b>` が設定されます。HTML 文字列をコピーするには
`setHtmlAttr` を使ってください。U+0001 で始まるプレーンな値は、`getAttr` では
同じように読めます。両者を区別するには、`readGraph` でグラフを読んでください。
その `AttributeView.html` は、HTML 文字列の場合にだけ true になります。

## サブグラフ {#subgraphs}

`addSubgraph` は、そのサブグラフにスコープされたビルダーを返します。サブグラフに追加した
ノードは、ルートグラフのメンバーにもなります。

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

新しいサブグラフは、graphviz の `agsubg` がコピーするのと同じように、
その時点で親が持っているグラフ属性を引き継いで始まります。`label` を持つルートの下に
追加したクラスターには、そのラベルも表示されます。これを止めるには、クラスターに
`label: ''`、またはほかの値を指定してください。サブグラフの `getAttr` は、
継承した値を返します。

後から親に属性を設定しても、すでに存在するサブグラフは変わりません。
変更後に作成したサブグラフには、新しい値が反映されます。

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

この方法で構築したグラフは、同じグラフを DOT テキストで書いた場合と同じように描かれ、
テストで固定されているケースでは graphviz と一致します。両方に影響する
既知の違いが 1 つあります。`newrank=true` の場合、`-Tdot` の出力では、
graphviz がしない場面で、塗りつぶされたノードがそのクラスターの中に列挙されることがあります。
svg は一致します。

## `parse` との比較 {#compared-with-parse}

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

`parse` も `createGraph` も `Graph` を生成し、どちらも同じように
`render`、`getLayout`、`getDrawOps` に渡せます。
