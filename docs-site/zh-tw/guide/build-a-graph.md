---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# 以程式碼建構圖

`createGraph` 可在記憶體中建構圖，而不必撰寫 DOT 原始碼。
當圖的結構來自您應用程式的資料模型，而不是靜態的 DOT 字串時，
就適合使用它。

## 基本用法 {#basic-usage}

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

`createGraph` 會回傳 `GvGraphBuilder`。它的 `.graph` 屬性是
`Graph` 物件，可傳給 `render`、`getLayout` 與 `getDrawOps`。

## 選項 {#options}

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## 建構器方法 {#builder-methods}

| 方法 | 說明 |
|---|---|
| `addNode(name, attrs?)` | 新增節點；回傳 `GvNode` 控制代碼 |
| `addEdge(tail, head, attrs?)` | 新增邊；`tail`/`head` 可以是 `GvNode` 控制代碼或名稱字串 |
| `addSubgraph(name, attrs?)` | 新增具名子圖；回傳巢狀的 `GvGraphBuilder` |
| `setAttr(k, v)` | 設定圖層級的屬性 |
| `getAttr(k)` | 讀取圖層級的屬性 |
| `.graph` | 底層的 `Graph`（供版面配置／轉譯使用的控制代碼） |

## 屬性 {#attributes}

以一般物件傳入 DOT 屬性的鍵／值配對：

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

任何有效的 DOT 屬性都會被接受；@knowvah/dot-engine 會原封不動地
傳遞給版面配置引擎。

### HTML 字串值 {#html-string-values}

`node.setHtmlAttr('label', '<b>bold</b>')` 會設定一個 HTML 字串值，
如同 DOT 文字中的 `label=<<b>bold</b>>`。`getAttr` 回報這類值時，
是 U+0001 後接它的標記：`node.getAttr('label')` 為
`'\u0001<b>bold</b>'`。這個前綴只用來回報旗標：值並不是這樣儲存的，
而且含有 U+0001 的字串在其他任何地方都是純文字。
因此，對 HTML 字串值執行 `setAttr(k, getAttr(k))`，設定的會是純文字
`\u0001<b>bold</b>`；要複製 HTML 字串，請使用 `setHtmlAttr`。
以 U+0001 開頭的一般值，透過 `getAttr` 讀起來也相同；若要區分兩者，
請用 `readGraph` 讀取圖，它的 `AttributeView.html` 只有對 HTML 字串才為 true。

## 子圖 {#subgraphs}

`addSubgraph` 會回傳一個以該子圖為範圍的建構器。加入子圖的
節點同時也是根圖的成員：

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

新的子圖一開始帶有其父圖在那一刻持有的圖屬性，
如同 graphviz 的 `agsubg` 複製它們一樣。在設有 `label` 的根圖之下
加入的叢集，也會顯示那個標籤。若不要如此，請給叢集 `label: ''`
或任何其他值。在子圖上呼叫 `getAttr` 會回傳繼承到的值。

之後在父圖上設定屬性，不會改變已經存在的子圖。
在變更之後建立的子圖，才會看到新的值：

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

以這種方式建構的圖，繪製結果與寫成 DOT 文字的同一張圖相同，
而且在測試所固定（pin）的案例中與 graphviz 一致。有一個已知差異
同時影響兩者：使用 `newrank=true` 時，`-Tdot` 輸出可能把某個填充節點
列在它的叢集之內，而 graphviz 不會；svg 則一致。

## 與 `parse` 比較 {#compared-with-parse}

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

`parse` 與 `createGraph` 都會產生 `Graph`，且可以用完全相同的方式傳給
`render`、`getLayout` 與 `getDrawOps`。
