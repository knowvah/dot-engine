---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# 코드로 그래프 만들기

`createGraph`는 DOT 소스를 작성하지 않고 메모리 상에 그래프를 구성합니다. 그래프 구조가 정적인
DOT 문자열이 아니라 애플리케이션의 데이터 모델에서 나올 때 사용하세요.

## 기본 사용법 {#basic-usage}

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

`createGraph`는 `GvGraphBuilder`를 반환합니다. 그 `.graph` 속성은 `render`, `getLayout`,
`getDrawOps`가 받는 `Graph` 객체입니다.

## 옵션 {#options}

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## 빌더 메서드 {#builder-methods}

| 메서드 | 설명 |
|---|---|
| `addNode(name, attrs?)` | 노드를 추가하고 `GvNode` 핸들을 반환합니다 |
| `addEdge(tail, head, attrs?)` | 에지를 추가합니다. `tail`/`head`에는 `GvNode` 핸들이나 이름 문자열을 쓸 수 있습니다 |
| `addSubgraph(name, attrs?)` | 이름이 있는 서브그래프를 추가하고 중첩된 `GvGraphBuilder`를 반환합니다 |
| `setAttr(k, v)` | 그래프 수준 속성을 설정합니다 |
| `getAttr(k)` | 그래프 수준 속성을 읽습니다 |
| `.graph` | 내부의 `Graph`(레이아웃/렌더링을 위한 핸들) |

## 속성 {#attributes}

DOT 속성의 키/값 쌍을 평범한 객체로 전달하세요:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

유효한 DOT 속성은 무엇이든 받아들여지며, @knowvah/dot-engine은 이를 변경 없이 레이아웃
엔진에 그대로 전달합니다.

### HTML 문자열 값 {#html-string-values}

`node.setHtmlAttr('label', '<b>bold</b>')`는 DOT 텍스트의 `label=<<b>bold</b>>`처럼
HTML 문자열 값을 설정합니다. `getAttr`는 이런 값을 U+0001 뒤에 마크업이 오는 형태로
알려 줍니다. `node.getAttr('label')`은 `'\u0001<b>bold</b>'`입니다. 이 접두사는 표시를
알려 줄 뿐입니다. 값이 그렇게 저장되는 것은 아니며, U+0001을 담은 문자열은 다른
곳에서는 일반 텍스트입니다. 따라서 HTML 문자열 값에 `setAttr(k, getAttr(k))`를 하면
일반 텍스트 `\u0001<b>bold</b>`가 설정됩니다. HTML 문자열을 복사하려면 `setHtmlAttr`를
사용하세요. U+0001로 시작하는 일반 값도 `getAttr`로는 똑같이 읽힙니다. 둘을
구별하려면 `readGraph`로 그래프를 읽으세요. `AttributeView.html`은 HTML 문자열일
때만 true입니다.

## 서브그래프 {#subgraphs}

`addSubgraph`는 서브그래프로 범위가 한정된 빌더를 반환합니다. 서브그래프에 추가한 노드는
루트 그래프의 구성원이기도 합니다:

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

새 서브그래프는 graphviz의 `agsubg`가 복사하는 것처럼, 그 시점에 부모가 가진 그래프
속성을 갖고 시작합니다. `label`이 있는 루트 아래에 추가한 클러스터에도 그 레이블이
표시됩니다. 이를 막으려면 클러스터에 `label: ''`이나 다른 값을 주세요. 서브그래프의
`getAttr`는 상속받은 값을 반환합니다.

나중에 부모의 속성을 설정해도 이미 있는 서브그래프는 바뀌지 않습니다. 변경한 뒤에
만든 서브그래프는 새 값을 봅니다:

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

이렇게 만든 그래프는 같은 그래프를 DOT 텍스트로 작성했을 때와 똑같이 그려지며,
테스트가 고정(핀)한 경우에 대해서는 graphviz와 일치합니다. 알려진 차이 하나는 양쪽
모두에 영향을 줍니다. `newrank=true`이면 `-Tdot` 출력에서 graphviz는 그러지 않는데
채우기 노드가 그 클러스터 안에 나열될 수 있습니다. svg는 일치합니다.

## `parse`와의 비교 {#compared-with-parse}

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

`parse`와 `createGraph`는 모두 `Graph`를 만들며, 이를 `render`, `getLayout`, `getDrawOps`에
똑같이 전달할 수 있습니다.
