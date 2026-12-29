---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# 타입 참고 자료

공개 타입을 얻는 곳별로 묶은 개념 지도입니다. `createGraph`/`parse`(생성 + 검사),
`getLayout`(지오메트리 스냅샷), `render`/`getDrawOps`(출력), 루트 패키지(엔진, 이미지,
텍스트 측정, 오류)로 나뉩니다. 각 항목은 소스에서 복사한 구조 블록과 한 줄 설명을
보여 줍니다. 상속된 멤버와 모든 속성의 JSDoc을 포함한 필드별 전체 문서는 생성된
[TypeDoc 참고 자료](/reference/)를 참조하세요.

이 페이지는 좌표계 설명을 반복하지 않습니다. 그 내용은
[계산된 지오메트리 읽기](/ko/guide/geometry)를 참조하세요. 다만 타입의 필드가
좌표계에 좌우되는 곳에서는 y축에 관한 참고를 간단히 다시 적었습니다.

## 생성 + 검사(`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

내부 그래프 모델에 대한 핸들입니다. `parse()`와 `createGraph().graph`가 반환합니다.
`readGraph`, `render`, `getLayout`, `getDrawOps`에 전달하세요. 직접 생성하거나
들여다보지 마세요. 빌더와 파서가 이를 만드는 유일하게 지원되는 방법이며, 담긴 내용을
읽는 방법은 `readGraph`입니다.

`@knowvah/dot-engine/api`와 루트 진입점은 그 멤버가 사용하는 일부 타입도 내보냅니다.
코드에서 이름을 쓸 수 있도록, 예를 들어 `addEdge`에 전달하는 노드에 타입 주석을 달 수
있도록 하기 위해서입니다:

| 타입 | 설명 |
|---|---|
| `Node` | 내부 모델의 노드 |
| `Edge` | 내부 모델의 에지. `addEdge`가 하나를 반환합니다 |
| `GraphInfo` | 그래프가 지니는 레이아웃 상태(`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` 또는 `'strict-undirected'` |
| `AttrKind` | 속성이 속한 객체의 종류: `'graph'`, `'node'` 또는 `'edge'` |
| `IdMap` | 자체 이름이 없는 객체에 그래프가 부여하는 숫자 id와, 지역 이름(`%`로 시작)에 기록된 id |

이들은 타입일 뿐입니다. `Node`, `Edge`, `IdMap`은 라이브러리 안의 클래스이지만 어떤
진입점도 생성자를 내보내지 않습니다. cgraph를 그대로 따르며 레이아웃 상태를 지닙니다.

그 멤버가 사용하는 타입도 같은 두 진입점에서 나옵니다. 다만 렌더러 자체의 타입
(`TextlabelT`, 즉 `Edge.info`의 레이블, 그리고 `GvcContext`)은 루트 진입점이
내보냅니다:

| 타입 | 설명 |
|---|---|
| `AttrMap` | 그래프, 노드, 에지의 속성 값(`attrs`)을 이름별로 담습니다. 클래스이며 타입으로만 내보냅니다. `get`은 값의 텍스트를 반환하고, 순회는 저장된 문자열을 반환하는데 HTML 유사 값은 표시 문자로 시작합니다 |
| `NodeInfo` | 노드가 지니는 레이아웃 상태(`Node.info`). `width`와 `height`는 인치, `coord`는 포인트 단위입니다 |
| `EdgeInfo` | 에지가 지니는 레이아웃 상태(`Edge.info`): 포트, 레이블, 그리고 스플라인인 `spl` |
| `EdgeList` | `NodeInfo`가 담는 것과 같은, 에지 목록과 그 `size` |
| `Point` | `x`와 `y` |
| `Box` | 사각형: `ll`(왼쪽 아래)과 `ur`(오른쪽 위) |
| `Port` | 에지가 노드에 닿는 곳: 노드 중심에 상대적인 점과 그곳에서 자르는 방법 |
| `Spline` | 에지의 곡선: `Bezier` 목록과 그 경계 상자 |
| `Bezier` | 곡선 하나: 제어점, 그리고 화살표 끝점 `sp`, `ep`와 그 설정 여부를 알려 주는 플래그 |
| `ArrowDrawOp` | 화살촉의 모양 하나: `polygon`, `ellipse`, `polyline` 또는 `bezier`이며 `kind`로 좁힙니다. 포인트 단위입니다 |
| `LayoutParams` | 그래프 수준의 레이아웃 매개변수: `size`, `ratio`, `dpi`, `margin` 등 |
| `RatioKind` | `ratio`가 지정된 방식: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` 또는 `'expand'` |
| `FontnameKind` | 그래프의 `fontnames`를 숫자로 나타낸 것: 0(네이티브 이름, 기본값), 1(`ps`) 또는 2(`svg`) |
| `RankTable` | dot 레이아웃의 랭크: `RankEntry` 배열 |
| `RankEntry` | 랭크 하나: 순서대로의 노드와 높이 |
| `AdjMatrix` | dot이 한 랭크 안의 에지를 위해 유지하는 비트 행렬 |

마지막 묶음은 한 레이아웃 엔진의 작업 상태이며 `Node.info.alg`에 보관됩니다. 그 엔진
안에서 동작하는 코드에만 쓸모가 있습니다:

| 타입 | 설명 |
|---|---|
| `NodeAlgData` | 아래 타입들의 유니온이며 `kind`로 좁힙니다 |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | 예약됨: dot, neato, patchwork는 레코드를 저장하지 않으므로 이 중 하나를 가진 노드는 없습니다 |
| `FdpAlgData`, `FdpDndata` | fdp: 입력 그래프의 노드와 파생 그래프의 노드 |
| `CircoNData`, `CircoCData` | circo: 노드가 처음 갖는 레코드와, 이를 대체하며 레이아웃 뒤에도 노드가 유지하는 작업 레코드(첫 노드를 제외한 모두) |
| `TwopiAlgData` | twopi: 고리의 트리에서 노드의 위치 |
| `OsageAlgData` | osage: 노드를 소유한 클러스터 |

이 타입들은 가지고 있는 것의 이름을 쓸 수 있게 해 줄 뿐, 그것을 읽는 방법은 아닙니다.
그래프를 읽으려면 [`readGraph`](#read-a-parsed-graph-readgraph)를, 지오메트리를 읽으려면
[`getLayout`](#geometry-snapshot-getlayout)을, 그래프를 만들려면 `createGraph`를
사용하세요.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

`createGraph`의 옵션입니다. `directed`/`strict`는 네 가지 `GraphKind`(방향, 무방향,
strict 방향, strict 무방향) 중 하나를 선택하며, `name`은 그래프 이름을
설정합니다(기본값 `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

`builder.addNode(...)`가 반환하는 그래프 노드의 불투명 핸들입니다. `setHtmlAttr`은
값을 HTML 유사 레이블로 표시하여(DOT 텍스트의 `label=<...>`와 동등) 레이아웃
엔진이 마크업으로 측정하게 합니다.

### `GvEdge`

```ts
interface GvEdge {
  readonly tail: string;
  readonly head: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

`builder.addEdge(...)`가 반환하는 그래프 에지의 불투명 핸들입니다.

### `GvGraphBuilder`

```ts
interface GvGraphBuilder {
  addNode(name: string, attrs?: Record<string, string>): GvNode;
  addEdge(
    tail: GvNode | string,
    head: GvNode | string,
    attrs?: Record<string, string>,
  ): GvEdge;
  addSubgraph(name: string, attrs?: Record<string, string>): GvGraphBuilder;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
  readonly graph: Graph;
}
```

`createGraph(...)`가 반환합니다. `addSubgraph`는 해당 서브그래프로 범위가 한정된
중첩 빌더를 반환하며, 이를 통해 추가한 노드는 루트 그래프의 멤버이기도 합니다.
`.graph`는 `render`/`getLayout`/`getDrawOps`로 넘기는 인계 지점입니다.
[코드로 그래프 만들기](/ko/guide/build-a-graph)를 참조하세요.

## 파싱한 그래프 읽기(`readGraph`) {#read-a-parsed-graph-readgraph}

`readGraph(g)`는 그래프의 노드, 에지, 서브그래프, 속성에 대한 다음 뷰들을 레이아웃 없이
반환합니다. 규칙은 [`readGraph`](/ko/guide/api#readgraph)를 참조하세요.

### `GraphReader`

```ts
interface GraphReader {
  readonly directed: boolean;
  readonly nodeCount: number;
  readonly edgeCount: number;
  attributes(): Iterable<AttributeView>;
  nodes(): Iterable<NodeView>;
  edges(): Iterable<EdgeView>;
  subgraphs(): Iterable<SubgraphView>;
}
```

`directed`는 `digraph`이면 true입니다. `attributes()`는 `bgcolor`처럼 그래프 자체에 설정된
속성을 돌려줍니다. `nodes()`, `edges()`, `subgraphs()`는 생성 순서대로 순회합니다. 네 가지
모두 순회할 때마다 처음부터 다시 시작합니다. 뷰는 실시간입니다. 개수와 순회는 읽는
시점의 그래프를 보여 줍니다.

### `NodeView`

```ts
interface NodeView {
  readonly index: number;
  readonly name: string;
  readonly htmlName: boolean;
  attributes(): Iterable<AttributeView>;
  position(): { x: number; y: number } | null;
}
```

- `index`: `nodes()`에서 노드의 위치이며 0부터 셉니다. 노드를 식별하는 것은 `name`이
  아니라 이 값입니다.
- `name`: 텍스트로 된 이름. `<...>`로 작성되었으면 `htmlName`이 true입니다.
- `attributes()`: 노드 자신의 속성과, 생성될 때 유효하던 `node [...]` 기본값입니다. 한 번도
  설정되지 않은 속성은 없고, `""`로 설정된 속성은 `""`입니다.
- `position()`: `pos`의 시작 부분으로 단위는 포인트이고 y는 위를 향합니다. `pos`가 없거나
  유한한 숫자 두 개로 시작하지 않으면 `null`입니다.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: `edges()`에서 에지의 위치이며 0부터 셉니다.
- `tail` / `head`: 에지가 출발하는 노드와 향하는 노드의 `NodeView.index`입니다.
- `attributes()`: 에지 자신의 속성과, 생성될 때 유효하던 `edge [...]` 기본값이며, 노드와
  같은 규칙을 따릅니다.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: `subgraphs()`에서 서브그래프의 위치이며 0부터 셉니다. 서브그래프를 식별하는 것은
  `name`이 아니라 이 값입니다.
- `name`: 텍스트로 된 이름. 이름 없이 작성된 것은 graphviz가 붙이는 이름, 즉 `%`와 숫자를
  갖습니다.
- `parent`: 이 서브그래프를 담은 서브그래프의 `SubgraphView.index`이며, 그래프 자체가 담고
  있으면 `null`입니다.
- `attributes()`: 이 서브그래프에서 설정한 것뿐입니다. 둘러싼 그래프에서 복사한 값은
  없습니다.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value`는 텍스트이며, HTML 문자열이면 `<`와 `>` 사이의 마크업입니다. 값이 `<...>`로
작성되었으면 `html`이 true입니다. 파일에서 온 것이므로 텍스트로 표시하고, 페이지에
마크업으로 삽입하지 마세요.

## 지오메트리 스냅샷(`getLayout`) {#geometry-snapshot-getlayout}

::: tip 좌표계
네이티브 graphviz 좌표는 y축이 위쪽입니다(원점은 왼쪽 아래). `getLayout`은 기본값이
`yAxis: 'down'`(원점은 왼쪽 위, 화면 관례)이며 모든 y 좌표를 뒤집습니다. 네이티브
graphviz 좌표가 필요하면 `{ yAxis: 'up' }`을 전달하세요. 전체 설명:
[계산된 지오메트리 읽기](/ko/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

`getLayout`의 옵션입니다. 기본값은 `yAxis: 'down'`입니다.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

`getLayout(g, opts?)`가 반환하는, 그래프의 계산된 지오메트리를 담은 평범하고
JSON으로 직렬화할 수 있는 스냅샷입니다. `clusters`는 모든 클러스터 서브그래프를
재귀적으로 나열하며(중첩된 클러스터도 각각 자체 항목을 가짐), 클러스터가 없는
그래프에서는 비어 있습니다.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

포인트 단위의 전체 바운딩 박스입니다. `yAxis: 'down'`에서는 `x`/`y`가 `(0, 0)`으로
정규화됩니다. `yAxis: 'up'`에서는 `x`/`y`가 그래프 바운딩 박스의 원래 왼쪽 아래
모서리입니다.

### `NodeGeometry`

```ts
interface NodeGeometry {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
```

노드별 지오메트리입니다. `x`/`y`는 노드의 중심입니다. `width`/`height`는 **포인트**
단위입니다. 모델은 이를 인치(`ND_width`/`ND_height`)로 저장하며, `getLayout`이
반환하기 전에 72를 곱합니다.

### `EdgeGeometry`

```ts
interface EdgeGeometry {
  tail: string;
  head: string;
  points: { x: number; y: number }[];
  label?: { x: number; y: number };
  tailLabel?: { x: number; y: number };
  headLabel?: { x: number; y: number };
  xlabel?: { x: number; y: number };
  sp?: { x: number; y: number };
  ep?: { x: number; y: number };
}
```

에지별 지오메트리입니다. `points`는 라우팅된 스플라인의 모든 베지어 제어점을
순서대로 이어 붙인 것입니다(에지에 라우팅된 스플라인이 없으면 비어 있음). `label`은
에지에 중앙 레이블이 있을 때만 존재합니다.

`tailLabel`과 `headLabel`은 `taillabel`/`headlabel` 포트 레이블의 위치입니다. 각각은
레이아웃이 위치를 배정한 뒤에만 존재하며(`render()`가 `<text>`를 출력하는 조건과
같습니다), 따라서 위치를 배정하지 못한 포트 레이블(예를 들어 라우팅된 스플라인이
없는 에지)은 원점의 레이블이 아니라 없는 것으로 보고됩니다.

`xlabel`은 `xlabel` 외부 레이블의 위치입니다. `label`과 달리 에지 주변의 후보 위치에
대한 graphviz의 강제 배치 탐색으로 선택되므로 `label`이나 스플라인 중간점에서
유도할 수 없습니다. 배정된 경우에만 존재한다는 같은 조건이 적용됩니다. 탐색이
맞추지 못한 선언된 xlabel은 `render()`가 그리지 않는 것과 똑같이 없는 것으로
보고됩니다.

`sp`와 `ep`는 꼬리와 머리 끝의 화살표 부착점입니다. 한쪽 끝에 화살표가 있으면
스플라인이 화살표를 위한 공간을 남기도록 짧아지고, 화살표는 끝 제어점에서 이 점까지
뻗습니다. 따라서 자체 화살촉을 그리는 소비자는 끝을 외삽하는 대신 여기서 끝점을
읽습니다. 각각은 해당 끝에 실제로 화살표가 있을 때만 존재하므로, 평범한
`digraph { a -> b }` 에지는 `ep`만 보고하고 `sp`는 없으며, `arrowhead=none`이면 둘 다
없습니다.

이들은 노드 경계의 부착점입니다. Graphviz 자체 렌더러는 그리는 화살표 다각형을
펜 두께에 따라 달라지는 양만큼 이 점에서 안쪽으로 들여 그리므로, `ep`는 렌더링된
끝점의 복사본이 아니라 화살표를 *그려 넣을* 지점입니다.

### `ClusterGeometry`

```ts
interface ClusterGeometry {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label?: { x: number; y: number; width: number; height: number };
}
```

클러스터별 바운딩 박스입니다. `name`은 클러스터 서브그래프의 이름(예:
`cluster6`)입니다. 중첩된 클러스터는 계층을 이름에 인코딩하므로 명시적인 부모 링크는
노출하지 않습니다. `BoundsGeometry`와 같은 좌표계 관례를 따릅니다.

`label`은 클러스터 제목의 배치이며 클러스터가 제목을 선언했을 때만 존재합니다.
`x`/`y`는 위쪽의 상자 모서리 `x`/`y`가 아니라 `EdgeGeometry.label`과 마찬가지로
레이블 공간의 **중심**이고, `width`/`height`는 측정된 텍스트 크기이므로 레이블 상자는
`[x - width/2, x + width/2] × [y - height/2, y + height/2]`이며 항상 클러스터 상자
안에 놓입니다. 이것은 레이블의 *중심*이고, `render()`가 출력하는 `<text>`는
기준선을 가지며 기준선은 더 아래에 있다는 점에 유의하세요.

## 렌더링(`@knowvah/dot-engine/render`)

### `OutputFormat`

```ts
type OutputFormat =
  | 'svg'
  | 'dot'
  | 'xdot'
  | 'json'
  | 'plain'
  | 'plain-ext'
  | 'imap'
  | 'cmapx';
```

`render(g, format, opts?)`가 받는 형식의 닫힌 유니온입니다.
[다른 형식으로 렌더링](/ko/guide/render-formats)을 참조하세요.

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

`render`의 옵션입니다. `engine`의 기본값은 `'dot'`입니다. `inlineImages`(신규)의
기본값은 `false`이며, `true`이면 SVG 출력기가 `setImageResolver`로 등록된 리졸버를
참조해 외부 이미지(`image=`/HTML `<IMG>`)를 `data:` URI로 인라인합니다. 리졸버가
조회에 실패하거나 등록되지 않았다면 원시 `src` 그대로 내보내기로 폴백합니다. SVG가
아닌 형식에는 효과가 없습니다. [이미지 다루기](/ko/guide/images)를 참조하세요.

`yInvert`의 기본값은 `false`입니다. `true`이면 `dot -y`처럼 `dot`, `xdot`, `json`, `plain`
형식이 y를 그림의 위쪽부터 셉니다. `svg`, `cmapx`, `imap`은 항상 그렇게 하므로 바뀌지 않습니다.

`nop`은 `neato -n`처럼 이미 위치가 있는 그래프를 그립니다. `neato` 엔진만 이 옵션을 읽습니다. `1`은 노드 위치를,
`2`는 에지 위치까지 유지하고, `3`은 그 에지를 노드 경계에서 다시 자릅니다. 위치가 없는 노드는 `RENDER_ERROR`를 일으킵니다.
`nop` 및 `nop2` 엔진은 `1` 및 `2`와 같은 동작을 합니다.

::: warning `yAxis`는 `RenderOptions`의 필드가 아닙니다
`yAxis`는 `getLayout`의 옵션입니다. `render`는 `yInvert`를 설정하지 않는 한 텍스트 형식에 y가 위로 향하는
네이티브 좌표를 씁니다.
:::

### 렌더링(비동기): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

`renderAsync`가 resolve하는 값입니다. 요청한 형식의 렌더링 결과 `output`과, 실패했거나
시간 초과된 웹 글꼴(`fontIssues`, 모두 로드되면 비어 있음)을 담습니다. 글꼴 문제로 거부되는
일은 없습니다.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

`renderSvgAsync`가 resolve하는 값입니다. 위와 같되 결과의 이름이 `svg`입니다.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

`renderSvgInto`가 resolve하는 값입니다. 페이지에 삽입한 루트 `<svg>` 요소와 글꼴 문제를
담습니다.

### 렌더링(비동기): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

`AsyncRenderOptions.imageSizer`가 resolve하는 값입니다. 픽셀 단위의 이미지 고유 크기이며,
조회 실패면 `null`입니다(throw나 reject도 마찬가지입니다).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

`AsyncRenderOptions.imageResolver`가 resolve하는 값입니다. 이미지 바이트(MIME 타입은
선택이며, 없으면 파일 확장자에서 추론)이며, 조회 실패면 `null`입니다. `inlineImages`가
`true`일 때만 호출됩니다.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

`getDrawOps`의 옵션입니다. `engine`의 기본값은 `'dot'`입니다.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

하나의 xdot 속성 스트림을 파싱한 결과입니다. 디코딩된 그리기 연산 배열과 파싱
상태 플래그 비트마스크로 이루어집니다. `getDrawOps`는 그래프의 모든 그리기
속성에 걸친 평탄화된 `XdotOp[]`만 그리기 순서(그래프 → 클러스터, 바깥쪽이
안쪽보다 먼저 → 노드 → 에지)대로 반환합니다. 연산 종류 전체 표와 캔버스 예제는
[xdot으로 직접 렌더링](/ko/guide/xdot-drawops)을 참조하세요.

### `XdotOp`

```ts
type XdotOp =
  | { kind: 'filled_ellipse' | 'unfilled_ellipse'; ellipse: XdotRect }
  | { kind: 'filled_polygon' | 'unfilled_polygon'; polygon: XdotPolyline }
  | { kind: 'filled_bezier' | 'unfilled_bezier'; bezier: XdotPolyline }
  | { kind: 'polyline'; polyline: XdotPolyline }
  | { kind: 'text'; text: XdotText }
  | { kind: 'fill_color' | 'pen_color'; color: string }
  | { kind: 'grad_fill_color' | 'grad_pen_color'; gradColor: XdotColor }
  | { kind: 'font'; font: XdotFont }
  | { kind: 'style'; style: string }
  | { kind: 'image'; image: XdotImage }
  | { kind: 'fontchar'; fontchar: number };
```

디코딩된 단일 xdot 그리기 연산이며 `kind`로 구분됩니다. 각 변형은 자신의 모양에서
이름을 딴 하나의 페이로드 속성을 가지며, `switch`에서 `kind`로 좁혀 안전하게
접근하세요. 좌표는 포인트 단위이고 네이티브 y축 위쪽 좌표계입니다(y축이 아래쪽인
캔버스에서는 뒤집으세요. 위에 링크한 가이드를 참조하세요).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

해석된 xdot 채우기/펜 색입니다. 단색이거나 선형/방사형 그라디언트입니다
(`XdotLinearGrad`/`XdotRadialGrad`, 아래).

### `Xdot*` 페이로드 타입

`XdotOp`와 `XdotColor`의 페이로드이며, `@knowvah/dot-engine/render`와 루트 진입점이
내보냅니다. 길이와 좌표는 포인트 단위이고 y는 위를 향합니다.

| 타입 | 필드 | 설명 |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | 타원의 중심과 반지름(반축), 또는 이미지의 왼쪽 아래 모서리, 너비, 높이 |
| `XdotPolyline` | `pts` | 다각형, 베지어 곡선, 폴리라인의 점: `XdotPoint` 배열 |
| `XdotPoint` | `x`, `y`, `z` | 점 하나. `z`는 항상 0입니다 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | 텍스트 한 줄. `x`, `y`는 기준선 위에 있으며, `align`에 따라 텍스트의 왼쪽 끝, 가운데 또는 오른쪽 끝입니다 |
| `XdotAlign` | | `'left'`, `'center'` 또는 `'right'` |
| `XdotFont` | `size`, `name` | 뒤따르는 텍스트의 글꼴 |
| `XdotImage` | `pos`, `name` | 이미지와 그것이 채우는 `XdotRect`. `name`은 그래프가 지정한 경로나 URL입니다. DOT 소스를 신뢰할 수 없으면 이것도 신뢰할 수 없으므로, 불러오기 전에 확인하세요 |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | 한 점에서 다른 점으로 가는 그라데이션 |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | 한 원에서 다른 원으로 가는 그라데이션 |
| `XdotColorStop` | `frac`, `color` | `stops`의 항목 하나: 그라데이션상의 위치(0에서 1)와 그곳의 색. `color`는 `XdotColor`의 `clr`처럼 검사하지 않은 텍스트입니다. DOT 소스의 `_draw_` 속성이 그 자리에 무엇이든 넣을 수 있으므로 이스케이프하세요 |

## 루트 패키지(`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

레이아웃 엔진 이름입니다. 레지스트리는 열려 있어서(`GvcContext`에 사용자 지정
엔진을 등록할 수 있음) 모든 문자열을 받아들이며, `(string & {})`는 집합을 닫지
않으면서 내장 엔진에 대한 편집기 자동 완성을 유지합니다.
[레이아웃 엔진](/ko/guide/engines)을 참조하세요.

### `GvcContext` 타입 {#gvccontext-types}

[`GvcContext`](/ko/guide/api#gvccontext-renderwithcontext)가 받는 것은 다음과 같습니다:

| 타입 | 설명 |
|---|---|
| `LayoutEngine` | `register`할 레이아웃 엔진: `type` 이름, `layout(g)`, `cleanup(g)` |
| `RendererPlugin` | `register`할 출력 형식: `type` 이름, `quality`, 그리고 그림의 각 부분마다 호출되는 메서드 |
| `DebugOptions` | 생성자의 `options.debug`: 레이아웃 진단용으로 예약된 플래그. 컨텍스트가 저장하지만 아직 아무것도 읽지 않으므로, 설정해도 효과가 없습니다 |
| `DebugRecord` | `DebugOptions.emit`이 받게 될 것이며 `kind`로 좁힙니다. 아직 아무것도 보내지 않습니다 |

직접 만든 `RendererPlugin`은 `beginEdge`에서 `e.info`를 가지고 에지의 스플라인과 화살촉을
스스로 그립니다. 그런 다음 라이브러리는 모든 렌더러에 대해 그러듯이 에지의 레이블을
`textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor`, `endAnchor`로 보내고, HTML
레이블이면 도형 메서드, `usershape`, `emitMapRect`로도 보냅니다. 그 뒤에 `endEdge`를
호출합니다. 따라서 플러그인이 `endEdge`에서 그리는 것은 레이블 뒤에 옵니다.

버전 2.21과 그 이전의 모든 버전은 에지의 레이블을 보내지 않았습니다. 그중 하나에 맞춰
작성한 렌더러는 수정이 필요할 수 있습니다:

- `e.info`에서 레이블을 그린다면 그만두어야 합니다. 그렇지 않으면 레이블이 두 번씩 나옵니다.
- `endEdge`에서 스플라인을 그린다면 `beginEdge`에서 그려야 합니다. 그렇지 않으면 레이블이
  먼저 옵니다.
- 에지 전체를 감싸는 링크를 연다면 그것도 `beginEdge`에서 닫아야 합니다. 그렇지 않으면
  레이블의 링크가 그 안에 중첩됩니다.
- 내장 렌더러를 감싼다면: svg와 map 렌더러는 이제 에지를 `endEdge`가 아니라 `beginEdge`에서
  그리므로, 래퍼가 자체 출력을 어디에 추가하는지 확인하세요.

`job.obj.pen`이 `PenType.None`인 동안에는 채우기를 포함해 아무것도 그리지 마세요.
라이브러리는 그런 객체의 텍스트는 보류하지만 도형 메서드는 여전히 호출합니다.

플러그인의 메서드가 받거나 `job`에서 읽는 모든 문자열은 색과 글꼴 이름을 포함해 DOT
소스에서 이스케이프 없이 오므로, 출력하는 형식에 맞게 이스케이프하세요.

다음은 플러그인의 메서드가 받거나 `job`을 통해 접근하는 타입입니다. 루트 진입점이
타입으로만 내보냅니다:

| 타입 | 설명 |
|---|---|
| `RenderJob` | 렌더링 한 번: `write`는 출력에 추가하고, `obj`는 그리고 있는 객체의 상태입니다. 그래프의 상자, 페이지 설정, 레이어도 담습니다. 클래스이며 타입으로만 내보냅니다 |
| `ObjState` | 객체의 펜, 채우기, 레이블 텍스트, 링크와 툴팁(`job.obj`). HTML 표나 셀의 상자, 테두리, 채우기를 그리는 동안에는 대신 공유 페인트 상태입니다. `type`은 `Node`이고 부모, 레이블, 링크가 없습니다. 라이브러리가 만드는 것이므로 직접 만들지 마세요 |
| `GVColor` | 색이며 `type`으로 좁힙니다: `'rgba'`(각 성분 0에서 1), `'hsva'`(0에서 1), `'string'`(텍스트, 보통 이름이며 검사하지 않음) 또는 `'none'` |
| `TextSpan` | `textspan`에 전달되는, 글꼴, 크기, 색, 정렬을 가진 레이블 텍스트 한 줄. 줄이 수식이면 `mathSvg`가 그림을 담습니다 |
| `TextlabelT` | `mapLabel`에 전달되는 레이블 전체: 텍스트, 글꼴, 위치, 크기 |

이 타입들이 사용하는 enum은 값이기도 합니다. 비교하려면 임포트하세요. 예:
`job.obj?.pen === PenType.None`:

| Enum | 멤버 | 사용되는 곳 |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: 그리고 있는 부분. 첫 글자는 그래프, 클러스터, 에지의 꼬리나 머리, 노드 또는 에지를 뜻합니다. `TDraw`와 `HDraw`는 거기에 나타나지 않습니다. 렌더러가 `EDraw` 동안 화살촉을 직접 그립니다 |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`. 아직 아무것도 호출하지 않습니다 |

### `SvgParserLike`

`renderSvgInto`가 사용하는 `DOMParser`의 부분입니다. `parseFromString(source,
'image/svg+xml')`이며 `Document`를 반환합니다. 문서의 window에 `DOMParser`가 없는 경우
(window가 없는 문서라면 전역 스코프에도 없는 경우) `RenderSvgIntoOptions.domParser`로
전달하세요.

`DOMParser`처럼 결과에 `parsererror` 요소를 넣거나 예외를 던져 잘못된 마크업을 알려야
합니다. 그렇지 않으면 일부만 파싱된 문서가 삽입됩니다. 내장 정화기는 파싱된 문서를 대상으로
동작하므로, 파싱할 때 스크립트를 실행하거나 리소스를 불러와서도 안 됩니다.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

레이아웃 크기 계산을 위해 `image=` 또는 HTML `<IMG>` 셀이 참조하는 외부 이미지의
고유 크기를 반환하는 콜백을 등록합니다. 크기를 알 수 없으면 `null`을 반환하세요(C의
이미지 누락 동작, 즉 크기 0인 셀과 경고에 대응합니다). 이전에 설정한 크기 측정기를
해제하려면 `setImageSizer`에 `null`을 전달하세요.
[브라우저에서 사용하기](/ko/guide/browser)를 참조하세요.

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

외부 이미지의 원시 바이트를 반환하는 콜백을 등록하며, `RenderOptions.inlineImages`가
`true`일 때 참조됩니다. 순수 `Uint8Array`를 반환하면 `src` 파일 확장자에서 MIME
타입을 추론합니다. (리졸버가 반환했거나 리졸버가 등록되지 않아서) `null`이면 원시
`src` 그대로 내보내기로 폴백합니다. [이미지 다루기](/ko/guide/images)를 참조하세요.

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

콘솔 대신 Graphviz의 경고 및 오류 메시지를, 네이티브 Graphviz가 stderr에 기록하는 조각 단위 그대로 받습니다. 반환값은
무시됩니다. `agseterrf`는 이전 함수를 반환하며, `null`은 콘솔로 복원합니다.
[`agseterrf`](/ko/guide/api#agseterrf)를 참조하세요.

### `TextMeasurer` / `TextSize` / `TextVariantFlags`

```ts
interface TextMeasurer {
  measure(
    text: string,
    fontname: string,
    fontsize: number,
    flags?: TextVariantFlags,
  ): TextSize;
}

interface TextSize {
  w: number;
  h: number;
  yoffsetCenterline?: number;
  yoffsetLayout?: number;
}
```

교체 가능한 텍스트 측정이며 `setTextMeasurer`로 설치합니다(세 가지 내장 구현
`EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`가 제공됩니다).
`yoffsetCenterline`/`yoffsetLayout`은 선택적 세로 메트릭(기준선→중심선,
기준선→어센트)이며, 생략하면 pango로 보정된 기본값으로 폴백합니다.
[텍스트 측정](/ko/guide/text-measurement)을 참조하세요.

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

레이블을 측정하는 글꼴 변형이며, graphviz의 `textfont_t.flags`가 지니는 것과 같습니다.
필드가 없으면 굵게도 기울임도 아닙니다.

### `RenderResult`와 오류 {#renderresult-and-errors}

```ts
interface RenderResult {
  svg?: string;   // present on success
  errors?: GvError[]; // present on failure; length <= 1 for v1
}

interface GvError {
  type: 'syntax' | 'semantic' | 'render';
  code: 'SYNTAX_ERROR' | 'SYNTAX_UNEXPECTED_EOF'
      | 'EDGE_OP_DIRECTED_IN_UNDIRECTED' | 'EDGE_OP_UNDIRECTED_IN_DIRECTED'
      | 'HTML_PARSE_ERROR' | 'RENDER_ERROR' | 'INTERNAL_ERROR'
      | 'UNKNOWN_LAYOUT' | 'UNSUPPORTED_FEATURE' | 'GENERIC_ERROR';
  message: string;
  friendlyMessage: string;
  location?: { line: number; column: number; offset?: number };
  expected?: GvExpectation[];
  context?: Record<string, string>; // named values the message refers to
}
```

`tryRenderSvg(dotSource, engine)`는 `renderSvg`의 결과 반환 방식 짝입니다. 던지는
대신 성공하면 `{ svg }`, 첫 번째 실패에서는 `{ errors: [one] }`을 반환합니다. 어떤 DOT
입력에 대해서도 반환하며 유효하지 않은 인수에 대해서만 던집니다. `errors`의 항목은
`cause`와 스택이 없는 평범한 데이터입니다.

`expected`는 파서가 오류 위치에서 받아들일 수 있었던 것을 나열합니다.
`GvExpectation`은 파서 자체의 `Expectation`의 별칭이며, `type`으로 판별하는 유니온입니다.
두 이름 모두 내보냅니다. 그 구성원과 그것이 사용하는 타입도 마찬가지입니다:

| 타입 | `type` | 그 밖의 필드 |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: 정확한 텍스트; `ignoreCase`: 대소문자를 구분하는지 여부 |
| `ClassExpectation` | `'class'` | `parts`: `ClassParts`로 나타낸 문자; `inverted`: 그 문자를 제외한 모든 문자; `ignoreCase` |
| `AnyExpectation` | `'any'` | 없음: 모든 문자 |
| `EndExpectation` | `'end'` | 없음: 입력의 끝 |
| `OtherExpectation` | `'other'` | `description`: 문법 규칙의 이름 |

`ClassParts`는 항목이 단일 문자이거나 `ClassRange`인 배열입니다. `ClassRange`는 범위의
첫 문자와 마지막 문자의 쌍입니다.

던져지는 모든 dot-engine 오류는 추상 클래스 `DotEngineError`를 상속하고 `GvError`를
구현합니다.

```ts
abstract class DotEngineError extends Error implements GvError {
  abstract readonly type: GvErrorType;
  abstract readonly code: GvErrorCode;
  abstract readonly friendlyMessage: string;
  context?: Record<string, string>;
}

class ParseError extends DotEngineError {
  readonly type = 'syntax';
  readonly code: GvErrorCode;
  readonly friendlyMessage: string;
  readonly location: { line: number; column: number; offset?: number };
  readonly expected?: GvExpectation[];
  get line(): number;   // convenience getter -> location.line
  get column(): number; // convenience getter -> location.column
}

class RenderError extends DotEngineError {
  readonly type: GvErrorType; // 'semantic' for UNKNOWN_LAYOUT / UNSUPPORTED_FEATURE, else 'render'
  readonly code: GvErrorCode; // 'RENDER_ERROR' | 'UNKNOWN_LAYOUT' | 'UNSUPPORTED_FEATURE'
  readonly friendlyMessage: string;
}

class InternalError extends DotEngineError {
  readonly type = 'render';
  readonly code = 'INTERNAL_ERROR';
  readonly friendlyMessage: string;
}

function isGvError(e: unknown): e is GvError; // structural; works across bundles
```

`renderSvg`는 유효하지 않은 DOT 소스에 `ParseError`를, 레이아웃/렌더링 단계 실패에
`RenderError`를, dot-engine 버그에 `InternalError`를 던집니다. 호출자의 실수는
`code`가 `UsageErrorCode`(`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`)인 표준 `TypeError` / `RangeError` /
`Error`를 던지며, 이들은 `GvError`가 아닙니다. `try`/`catch` 없이 구조화된 오류를
원하는 호출자는 대신 `tryRenderSvg`를 사용해야 합니다. 모든 코드는
[오류와 예외](/ko/guide/errors)를 참조하세요.

`DotEngineErrorOptions`는 `DotEngineError`, `RenderError`, `InternalError` 생성자가 받는
`options`의 타입입니다. 표준 `ErrorOptions`(`cause`)에 `context`를 더한 것입니다.

## 타입의 호환성 {#compatibility-of-the-types}

이 패키지는 semver를 따르며, 아래 규칙은 내보낸 타입에 대해 무엇이 호환성을 깨는 변경인지
정합니다. 호환성을 깨는 변경에는 메이저 버전이 필요합니다.

- **내보내기.** 내보내기를 제거하거나 이름을 바꾸는 것은 호환성을 깹니다.
- **필드.** 내보낸 타입의 필드 이름을 바꾸거나, 삭제하거나, 타입을 바꾸는 것은 호환성을
  깹니다. 추가는 그렇지 않습니다. 새 필드에는 합리적인 기본값이 있으므로 기존 코드가 계속
  동작합니다.
- **구현하는 인터페이스**(`RendererPlugin`, `LayoutEngine`, `SvgParserLike`). 새 필수 멤버나
  변경된 매개변수는 호환성을 깹니다. 새 멤버는 선택적이며, 없을 때의 합리적인 기본값이
  있습니다.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## 관계

```graphviz
digraph types {
  rankdir=LR;
  bgcolor="transparent";
  node [shape=box, style=rounded, fontname="Helvetica", fontsize=11];
  edge [fontname="Helvetica", fontsize=10];

  subgraph cluster_build {
    label="Build"; labeljust=l; style=dashed; color="gray60"; fontname="Helvetica"; fontsize=11;
    createGraph; GvGraphBuilder; GvNode; GvEdge;
  }
  subgraph cluster_read {
    label="Layout + Read"; labeljust=l; style=dashed; color="gray60"; fontname="Helvetica"; fontsize=11;
    LayoutSnapshot; NodeGeometry; EdgeGeometry; ClusterGeometry; BoundsGeometry;
  }
  subgraph cluster_render {
    label="Render"; labeljust=l; style=dashed; color="gray60"; fontname="Helvetica"; fontsize=11;
    OutputString [label="string"];
    XdotOpArray [label="XdotOp[]"];
  }

  createGraph -> GvGraphBuilder;
  GvGraphBuilder -> GvNode [label="addNode"];
  GvGraphBuilder -> GvEdge [label="addEdge"];
  GvGraphBuilder -> "Graph" [label=".graph"];
  parse -> "Graph";
  "Graph" -> GraphReader [label="readGraph"];

  "Graph" -> LayoutSnapshot [label="getLayout"];
  LayoutSnapshot -> NodeGeometry;
  LayoutSnapshot -> EdgeGeometry;
  LayoutSnapshot -> ClusterGeometry;
  LayoutSnapshot -> BoundsGeometry;

  "Graph" -> OutputString [label="render"];
  "Graph" -> XdotOpArray  [label="getDrawOps"];
}
```

## 어떤 호출에서 어떤 타입이 나오는가

| 호출 | 반환값 |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder`(중첩) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string`(`DotEngineError` 또는 사용 오류 `TypeError`를 던짐) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

위의 모든 타입의 모든 필드는, 이 페이지가 요약한 것들을 포함해 생성된
[TypeDoc 참고 자료](/reference/)를 참조하세요. 좌표계 심층 설명(실제 예제 포함)은
[계산된 지오메트리 읽기](/ko/guide/geometry)를 참조하세요.
