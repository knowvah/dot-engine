---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Построение графа в коде

`createGraph` строит граф в памяти без написания исходного кода DOT. Используйте его,
когда структура графа берётся из модели данных вашего приложения, а не из статической
строки DOT.

## Базовое использование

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

`createGraph` возвращает `GvGraphBuilder`. Его свойство `.graph` — объект
`Graph`, который принимают `render`, `getLayout` и `getDrawOps`.

## Параметры

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Методы построителя

| Метод | Описание |
|---|---|
| `addNode(name, attrs?)` | Добавить узел; возвращает дескриптор `GvNode` |
| `addEdge(tail, head, attrs?)` | Добавить ребро; `tail`/`head` может быть дескриптором `GvNode` или строкой с именем |
| `addSubgraph(name, attrs?)` | Добавить именованный подграф; возвращает вложенный `GvGraphBuilder` |
| `setAttr(k, v)` | Задать атрибут уровня графа |
| `getAttr(k)` | Прочитать атрибут уровня графа |
| `.graph` | Нижележащий `Graph` (дескриптор для компоновки/рендеринга) |

## Атрибуты

Передавайте пары «ключ/значение» атрибутов DOT как обычные объекты:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Принимается любой допустимый атрибут DOT; @knowvah/dot-engine передаёт их механизму
компоновки без изменений.

### Значения — HTML-строки

`node.setHtmlAttr('label', '<b>bold</b>')` задаёт значение в виде HTML-строки, как
`label=<<b>bold</b>>` в тексте DOT. `getAttr` сообщает такое значение как
U+0001, за которым следует его разметка: `node.getAttr('label')` — это
`'\u0001<b>bold</b>'`. Префикс только сообщает о признаке: значение хранится не
так, а строка, содержащая U+0001, во всех остальных местах является простым текстом.
Поэтому `setAttr(k, getAttr(k))` для значения в виде HTML-строки задаёт простой текст
`\u0001<b>bold</b>`; чтобы скопировать HTML-строку, используйте `setHtmlAttr`. Простое
значение, начинающееся с U+0001, читается через `getAttr` так же; чтобы различить
эти два случая, прочитайте граф с помощью `readGraph`: его `AttributeView.html` равно true
только для HTML-строки.

## Подграфы

`addSubgraph` возвращает построитель, ограниченный областью подграфа. Узлы, добавленные
в подграф, также являются членами корневого графа:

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

Новый подграф начинает с теми атрибутами графа, которые есть у его родителя в этот
момент, — так их копирует `agsubg` в graphviz. Кластер, добавленный под корнем с
`label`, тоже показывает эту метку. Чтобы этого не было, задайте кластеру `label: ''`
или любое другое значение. `getAttr` у подграфа возвращает унаследованное значение.

Задание атрибута у родителя позже не изменяет уже существующие подграфы. Подграф,
созданный после изменения, видит новое значение:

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

Граф, построенный таким способом, рисуется так же, как тот же граф, записанный в виде
текста DOT, и это совпадает с graphviz для случаев, закреплённых тестами. Одно известное
различие затрагивает оба способа: при `newrank=true` вывод `-Tdot` может перечислить
заполняющий узел внутри его кластера там, где graphviz этого не делает; svg совпадает.

## Сравнение с `parse`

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

И `parse`, и `createGraph` создают `Graph`, который одинаково можно передавать в
`render`, `getLayout` и `getDrawOps`.
