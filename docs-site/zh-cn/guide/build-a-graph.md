---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# 用代码构建图

`createGraph` 无需编写 DOT 源代码即可构造内存中的图。当图结构来自应用的数据模型，
而不是静态的 DOT 字符串时，请使用它。

## 基本用法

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

`createGraph` 返回一个 `GvGraphBuilder`。其 `.graph` 属性是 `Graph` 对象，
可被 `render`、`getLayout` 和 `getDrawOps` 接受。

## 选项

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## 构建器方法

| 方法 | 说明 |
|---|---|
| `addNode(name, attrs?)` | 添加一个节点；返回 `GvNode` 句柄 |
| `addEdge(tail, head, attrs?)` | 添加一条边；`tail`/`head` 可以是 `GvNode` 句柄或名称字符串 |
| `addSubgraph(name, attrs?)` | 添加一个具名子图；返回嵌套的 `GvGraphBuilder` |
| `setAttr(k, v)` | 设置图级别的属性 |
| `getAttr(k)` | 读取图级别的属性 |
| `.graph` | 底层的 `Graph`（用于布局/渲染的句柄） |

## 属性

以普通对象传入 DOT 属性的键/值对：

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

任何有效的 DOT 属性都会被接受；@knowvah/dot-engine 会将它们原样传递给布局引擎。

### HTML 字符串值

`node.setHtmlAttr('label', '<b>bold</b>')` 设置一个 HTML 字符串值，
与 DOT 文本中的 `label=<<b>bold</b>>` 作用相同。`getAttr` 把这样的值报告为
U+0001 后接其标记内容：`node.getAttr('label')` 是
`'\u0001<b>bold</b>'`。该前缀只用于报告这一标志：值并不是这样存储的，
而含有 U+0001 的字符串在其他任何地方都是纯文本。
因此，对 HTML 字符串值执行 `setAttr(k, getAttr(k))`，设置的是纯文本
`\u0001<b>bold</b>`；要复制 HTML 字符串，请使用 `setHtmlAttr`。
以 U+0001 开头的纯文本值通过 `getAttr` 读出来是一样的；要区分二者，
请用 `readGraph` 读取图，它的 `AttributeView.html` 仅对 HTML 字符串为 true。

## 子图

`addSubgraph` 返回一个作用域限定于该子图的构建器。添加到子图中的节点同时也是根图的成员：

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

新子图一开始带有其父图在那一刻持有的图属性，与 graphviz 的 `agsubg` 复制属性的方式一样。
在带有 `label` 的根图下添加的簇也会显示该标签。要阻止这一点，请给该簇设置
`label: ''` 或任何其他值。在子图上调用 `getAttr` 会返回继承来的值。

之后在父图上设置属性，不会改变已经存在的子图。在改动之后创建的子图看到的是新值：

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

用这种方式构建的图，绘制结果与同一个图写成 DOT 文本时的绘制结果相同，
并且在测试固定（pin）的那些情形下与 graphviz 一致。有一个已知差异对两者都有影响：
设置 `newrank=true` 时，`-Tdot` 输出可能把某个填充节点列在其簇内，
而 graphviz 不会；svg 输出是一致的。

## 与 `parse` 的比较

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

`parse` 和 `createGraph` 都会生成一个 `Graph`，可以同样地传给 `render`、`getLayout` 和 `getDrawOps`。
