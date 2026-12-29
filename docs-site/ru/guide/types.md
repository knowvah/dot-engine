---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Справочник по типам

Концептуальная карта публичных типов, сгруппированных по тому, откуда вы их
получаете: `createGraph`/`parse` (построение и проверка), `getLayout` (снимок
геометрии), `render`/`getDrawOps` (вывод) и корневой пакет (механизмы,
изображения, измерение текста, ошибки). В каждом пункте приведён блок формы,
скопированный из исходного кода, и однострочное назначение. Исчерпывающую
документацию по полям (включая унаследованные члены и JSDoc для каждого
свойства) см. в сгенерированном
[справочнике TypeDoc](/reference/).

Эта страница не повторяет пошаговый разбор системы координат — для него см.
[Чтение вычисленной геометрии](/ru/guide/geometry). Однако замечание об оси y
кратко повторяется везде, где поля типа зависят от системы координат.

## Построение и проверка (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Дескриптор внутренней графовой модели. Возвращается `parse()` и
`createGraph().graph`. Передавайте его в `readGraph`, `render`, `getLayout` и
`getDrawOps`; не создавайте и не изучайте его напрямую — построитель и парсер —
единственные поддерживаемые способы его получить, а `readGraph` — способ прочитать, что
в нём содержится.

`@knowvah/dot-engine/api` и корневая точка входа экспортируют также часть типов, которые
используют его члены, чтобы код мог их называть, например чтобы аннотировать узлы,
передаваемые в `addEdge`:

| Тип | Что это |
|---|---|
| `Node` | Узел внутренней модели |
| `Edge` | Ребро внутренней модели; `addEdge` возвращает такое |
| `GraphInfo` | Состояние компоновки, которое несёт граф (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` или `'strict-undirected'` |
| `AttrKind` | Вид объекта, которому принадлежит атрибут: `'graph'`, `'node'` или `'edge'` |
| `IdMap` | Числовые идентификаторы, которые граф даёт объектам без собственного имени, и записанные для локальных имён (они начинаются с `%`) |

Это только типы: `Node`, `Edge` и `IdMap` — классы внутри библиотеки, но ни одна точка
входа не экспортирует конструктор. Они повторяют cgraph и несут состояние компоновки.

Типы, которые используют их члены, берутся из тех же двух точек входа, кроме типов самого
рендерера (`TextlabelT`, метки `Edge.info`, и `GvcContext`), которые экспортирует корневая
точка входа:

| Тип | Что это |
|---|---|
| `AttrMap` | Значения атрибутов графа, узла или ребра (`attrs`) по имени. Класс, экспортируется только как тип. `get` возвращает текст значения; перебор возвращает хранимую строку, в которой HTML-подобное значение начинается со служебного символа |
| `NodeInfo` | Состояние компоновки, которое несёт узел (`Node.info`). `width` и `height` заданы в дюймах, `coord` — в пунктах |
| `EdgeInfo` | Состояние компоновки, которое несёт ребро (`Edge.info`): его порты, метки и `spl`, сплайн |
| `EdgeList` | Список рёбер и его `size`, как их хранит `NodeInfo` |
| `Point` | `x` и `y` |
| `Box` | Прямоугольник: `ll` (левый нижний угол) и `ur` (правый верхний) |
| `Port` | Где ребро касается узла: точка относительно центра узла и то, как там обрезать |
| `Spline` | Кривые ребра: список `Bezier` и их ограничивающий прямоугольник |
| `Bezier` | Одна кривая: её контрольные точки и острия стрелок `sp` и `ep` с флагами, которые сообщают, заданы ли они |
| `ArrowDrawOp` | Одна фигура наконечника стрелки: `polygon`, `ellipse`, `polyline` или `bezier`, сужается по `kind`, в пунктах |
| `LayoutParams` | Параметры компоновки уровня графа: `size`, `ratio`, `dpi`, `margin` и так далее |
| `RatioKind` | Как был задан `ratio`: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` или `'expand'` |
| `FontnameKind` | Значение `fontnames` графа в виде числа: 0 (родные имена, по умолчанию), 1 (`ps`) или 2 (`svg`) |
| `RankTable` | Ранги компоновки dot: массив `RankEntry` |
| `RankEntry` | Один ранг: его узлы по порядку и его высота |
| `AdjMatrix` | Битовая матрица, которую dot хранит для рёбер внутри одного ранга |

Последняя группа — рабочее состояние одного механизма компоновки, хранящееся в
`Node.info.alg`. Оно нужно только коду, который работает внутри этого механизма:

| Тип | Что это |
|---|---|
| `NodeAlgData` | Объединение перечисленных ниже типов, сужается по `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Зарезервированы: dot, neato и patchwork не сохраняют никакой записи, так что ни у одного узла их нет |
| `FdpAlgData`, `FdpDndata` | fdp: узел входного графа и узел производного графа |
| `CircoNData`, `CircoCData` | circo: запись, с которой узел начинает, и рабочая запись, которая её заменяет и которую узлы сохраняют после компоновки (все, кроме первого) |
| `TwopiAlgData` | twopi: место узла в дереве колец |
| `OsageAlgData` | osage: кластер, которому принадлежит узел |

Эти типы позволяют назвать то, что у вас на руках; читать это надо не через них. Чтобы
прочитать граф, используйте [`readGraph`](#чтение-разобранного-графа-readgraph), чтобы
прочитать его геометрию — [`getLayout`](#снимок-геометрии-getlayout), а чтобы построить
граф — `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Параметры для `createGraph`. `directed`/`strict` выбирают один из четырёх
`GraphKind` (ориентированный, неориентированный, строгий ориентированный,
строгий неориентированный); `name` задаёт имя графа (по умолчанию `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Непрозрачный дескриптор узла графа, возвращаемый `builder.addNode(...)`.
`setHtmlAttr` помечает значение как HTML-подобную метку (эквивалент
`label=<...>` в тексте DOT), чтобы механизм компоновки измерял его как разметку.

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

Непрозрачный дескриптор ребра графа, возвращаемый `builder.addEdge(...)`.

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

Возвращается `createGraph(...)`. `addSubgraph` возвращает вложенный построитель,
привязанный к этому подграфу; узлы, добавленные через него, также являются
членами корневого графа. `.graph` — точка передачи в
`render`/`getLayout`/`getDrawOps`. См. [Построение графа в коде](/ru/guide/build-a-graph).

## Чтение разобранного графа (`readGraph`)

`readGraph(g)` возвращает такие представления узлов, рёбер, подграфов и атрибутов графа,
без компоновки. Правила см. в разделе [`readGraph`](/ru/guide/api#readgraph).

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

`directed` равно true для `digraph`. `attributes()` даёт атрибуты, заданные самому графу,
например `bgcolor`. `nodes()`, `edges()` и `subgraphs()` перебирают в порядке создания.
Все четыре при каждом переборе начинают сначала. Представление «живое»: счётчики и
перебор показывают граф таким, каков он в момент чтения.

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

- `index`: место узла в `nodes()`, начиная с 0; именно оно, а не `name`, отличает узел от
  других.
- `name`: имя в виде текста; `htmlName` равно true, если оно было записано как `<...>`.
- `attributes()`: собственные атрибуты узла и значения по умолчанию `node [...]`,
  действовавшие в момент его создания. Ни разу не заданный атрибут отсутствует;
  заданный как `""` равен `""`.
- `position()`: начало `pos`, в пунктах, с осью y вверх, или `null`, если `pos` нет или
  он не начинается с двух конечных чисел.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: место ребра в `edges()`, начиная с 0.
- `tail` / `head`: `NodeView.index` узла, из которого ребро выходит, и узла, в который оно
  входит.
- `attributes()`: собственные атрибуты ребра и значения по умолчанию `edge [...]`,
  действовавшие в момент его создания, по тем же правилам, что и у узла.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: место подграфа в `subgraphs()`, начиная с 0; именно оно, а не `name`, отличает
  подграф от других.
- `name`: имя в виде текста. Подграф, записанный без имени, получает имя, которое даёт
  ему graphviz: `%` и число.
- `parent`: `SubgraphView.index` подграфа, который содержит этот, или `null`, если его
  содержит сам граф.
- `attributes()`: только то, что было задано в этом подграфе. Значение, скопированное из
  окружающего графа, отсутствует.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` — это текст; для HTML-строки — разметка между `<` и `>`. `html` равно true, если
значение было записано как `<...>`: оно приходит из файла, поэтому показывайте его как
текст и никогда не вставляйте в страницу как разметку.

## Снимок геометрии (`getLayout`)

::: tip Система координат
Родные координаты graphviz направлены вверх по оси y (начало в левом нижнем
углу). `getLayout` по умолчанию использует `yAxis: 'down'` (начало в левом
верхнем углу, экранное соглашение) и отражает каждую координату y; передайте
`{ yAxis: 'up' }`, чтобы получить родные координаты graphviz. Полный разбор:
[Чтение вычисленной геометрии](/ru/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Параметры для `getLayout`. По умолчанию `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Простой, сериализуемый в JSON снимок вычисленной геометрии графа, возвращаемый
`getLayout(g, opts?)`. `clusters` перечисляет каждый подграф-кластер рекурсивно
(у каждого вложенного кластера своя запись); для графов без кластеров он пуст.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Общий ограничивающий прямоугольник в пунктах. При `yAxis: 'down'` `x`/`y`
нормализуются к `(0, 0)`. При `yAxis: 'up'` `x`/`y` — исходный левый нижний угол
ограничивающего прямоугольника графа.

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

Геометрия отдельного узла. `x`/`y` — центр узла. `width`/`height` заданы в
**пунктах** — модель хранит их в дюймах (`ND_width`/`ND_height`); `getLayout`
перед возвратом умножает их на 72.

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

Геометрия отдельного ребра. `points` объединяет по порядку все контрольные
точки кривых Безье проложенного сплайна (пусто, если у ребра нет проложенного
сплайна). `label` присутствует, только когда у ребра есть центральная метка.

`tailLabel` и `headLabel` — позиции меток портов `taillabel`/`headlabel`.
Каждая присутствует, только когда компоновка её разместила — при том же
условии, при котором `render()` выдаёт свой `<text>`, — поэтому метка порта,
которую не удалось разместить (например, у ребра без проложенного сплайна),
считается отсутствующей, а не меткой в начале координат.

`xlabel` — позиция внешней метки `xlabel`. В отличие от `label`, она выбирается
поиском принудительного размещения graphviz среди позиций-кандидатов вокруг
ребра, поэтому не выводится ни из `label`, ни из середины сплайна. На неё
действует то же правило «только размещённые»: объявленная xlabel, которую
поиску не удалось вписать, считается отсутствующей, точно так же как
`render()` отказывается её рисовать.

`sp` и `ep` — точки крепления стрелки на хвостовом и головном концах. Когда на
конце есть стрелка, сплайн укорачивается, чтобы оставить для неё место, и
стрелка простирается от конечной контрольной точки до этой точки, — так что
потребитель, рисующий собственные наконечники, читает остриё отсюда, а не
экстраполирует его. Каждая присутствует, только когда на этом конце
действительно есть стрелка, поэтому обычное ребро `digraph { a -> b }` сообщает
`ep` и не сообщает `sp`, а `arrowhead=none` не сообщает ни одной.

Это точки крепления на границе узла. Собственный рендерер Graphviz отступает от
них при рисовании многоугольника стрелки на величину, зависящую от penwidth,
поэтому `ep` — это точка, *к которой* нужно рисовать стрелку, а не копия
отрисованного острия.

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

Ограничивающий прямоугольник отдельного кластера. `name` — имя подграфа-кластера
(например, `cluster6`); вложенные кластеры кодируют свою иерархию в имени, поэтому
явная ссылка на родителя не предоставляется. Следует тому же соглашению о
системе координат, что и `BoundsGeometry`.

`label` — размещение заголовка кластера, присутствует, только когда кластер его
объявляет. Его `x`/`y` — **центр** пространства метки — как у
`EdgeGeometry.label`, а не угол прямоугольника, как `x`/`y` выше, — а
`width`/`height` — измеренный размер текста, поэтому прямоугольник метки равен
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` и всегда лежит
внутри прямоугольника кластера. Обратите внимание: это *центр* метки, тогда как
`<text>`, который выдаёт `render()`, несёт базовую линию, расположенную ниже.

## Рендеринг (`@knowvah/dot-engine/render`)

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

Закрытое объединение форматов, принимаемых `render(g, format, opts?)`. См.
[Рендеринг в другие форматы](/ru/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Параметры для `render`. `engine` по умолчанию равен `'dot'`. `inlineImages`
(новое) по умолчанию равен `false`; при `true` генератор SVG встраивает внешние
изображения (`image=`/HTML `<IMG>`) как URI `data:`, обращаясь к разрешителю,
зарегистрированному через `setImageResolver`, — промах разрешителя или
отсутствие регистрации возвращает к передаче исходного `src` как есть. Не
действует на форматы, отличные от SVG. См. [Работа с изображениями](/ru/guide/images).

По умолчанию `yInvert` равно `false`; при `true` форматы `dot`, `xdot`, `json` и
`plain` отсчитывают y от верхнего края рисунка, как `dot -y`. `svg`, `cmapx` и
`imap` делают это всегда и не меняются.

`nop` рисует граф, у которого уже есть позиции, как это делает `neato -n`. Её
читает только механизм компоновки `neato`. `1` сохраняет позиции узлов, `2` — ещё и рёбер, а
`3` заново обрезает эти рёбра по границам узлов. Узел без позиции приводит к
`RENDER_ERROR`. Механизмы компоновки `nop` и `nop2` делают то же, что `1` и `2`.

::: warning `yAxis` не является полем `RenderOptions`
`yAxis` относится к `getLayout`. `render` записывает в текстовых форматах
исходные координаты с осью y вверх, если не задан `yInvert`.
:::

### Рендеринг (асинхронный): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

То, во что разрешается промис `renderAsync`: отрендеренный `output` в запрошенном формате
и начертания веб-шрифтов, которые не загрузились или не уложились в срок (`fontIssues`,
пуст, когда загрузились все). Проблемы со шрифтами никогда не отклоняют промис.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

То, во что разрешается `renderSvgAsync`: то же самое, но вывод называется `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

То, во что разрешается `renderSvgInto`: корневой элемент `<svg>`, вставленный в страницу,
и проблемы со шрифтами.

### Рендеринг (асинхронный): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

То, во что разрешается `AsyncRenderOptions.imageSizer`: собственный размер изображения в
пикселях или `null` при промахе (им считаются также выброшенное исключение и отклонение).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

То, во что разрешается `AsyncRenderOptions.imageResolver`: байты изображения (с
необязательным MIME-типом, иначе он выводится из расширения файла) или `null` при
промахе. К нему обращаются, только когда `inlineImages` равно `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Параметры для `getDrawOps`. `engine` по умолчанию равен `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Разобранный результат одного потока атрибута xdot: декодированный массив
операций рисования плюс битовая маска флагов состояния разбора. `getDrawOps`
возвращает только сплющенный `XdotOp[]` по всем атрибутам рисования графа в
порядке отрисовки (граф → кластеры, внешние раньше внутренних → узлы → рёбра) —
полную таблицу видов операций и пример с canvas см. в разделе [Собственный
рендеринг с xdot](/ru/guide/xdot-drawops).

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

Одна декодированная операция рисования xdot, различаемая по `kind`. Каждый
вариант несёт одно свойство данных, названное по его форме, — сужайте по `kind`
в `switch`, чтобы безопасно обратиться к нему. Координаты заданы в пунктах, в
родной системе с осью y вверх (для canvas с осью y вниз отразите — см.
руководство по ссылке выше).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Разрешённый цвет заливки/обводки xdot: сплошной цвет либо линейный/радиальный
градиент (`XdotLinearGrad`/`XdotRadialGrad`, ниже).

### Типы данных `Xdot*`

Данные `XdotOp` и `XdotColor`, экспортируемые из `@knowvah/dot-engine/render` и корневой
точки входа. Длины и координаты заданы в пунктах, ось y направлена вверх.

| Тип | Поля | Что это |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Центр и полуоси эллипса либо левый нижний угол, ширина и высота изображения |
| `XdotPolyline` | `pts` | Точки многоугольника, кривой Безье или ломаной: массив `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Одна точка; `z` всегда равно 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Одна строка текста; `x`, `y` лежит на базовой линии, у левого конца, в центре или у правого конца текста, как задаёт `align` |
| `XdotAlign` | | `'left'`, `'center'` или `'right'` |
| `XdotFont` | `size`, `name` | Шрифт для следующего за этим текста |
| `XdotImage` | `pos`, `name` | Изображение и `XdotRect`, который оно заполняет. `name` — путь или URL, который задаёт граф: он недоверенный, если недоверен исходный код DOT, поэтому проверьте его перед загрузкой |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Градиент от одной точки к другой |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Градиент от одной окружности к другой |
| `XdotColorStop` | `frac`, `color` | Один элемент `stops`: положение вдоль градиента, от 0 до 1, и цвет в нём. `color`, как и `clr` у `XdotColor`, — непроверенный текст: атрибут `_draw_` в исходном коде DOT может поместить туда что угодно, поэтому экранируйте его |

## Корневой пакет (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Имя механизма компоновки. Реестр открыт (собственные механизмы можно
зарегистрировать в `GvcContext`), поэтому принимается любая строка;
`(string & {})` сохраняет автодополнение встроенных имён в редакторе, не
замыкая множество. См. [Механизмы компоновки](/ru/guide/engines).

### Типы `GvcContext`

Что принимает [`GvcContext`](/ru/guide/api#gvccontext-renderwithcontext):

| Тип | Что это |
|---|---|
| `LayoutEngine` | Механизм компоновки для `register`: имя `type`, `layout(g)` и `cleanup(g)` |
| `RendererPlugin` | Выходной формат для `register`: имя `type`, `quality` и методы, вызываемые для каждой части рисунка |
| `DebugOptions` | `options.debug` конструктора: флаги, зарезервированные для диагностики компоновки. Контекст их хранит, но пока ничто их не читает, поэтому их установка не действует |
| `DebugRecord` | То, что получал бы `DebugOptions.emit`, сужается по `kind`. Пока ничто их не отправляет |

Ваш собственный `RendererPlugin` сам рисует сплайн и наконечники стрелок ребра, в
`beginEdge`, по `e.info`. Затем библиотека передаёт метки ребра через `textspan`,
`mapLabel`, `attachmentPolyline`, `beginAnchor` и `endAnchor`, а для HTML-метки также
через методы фигур, `usershape` и `emitMapRect`, как она делает для любого рендерера.
После них она вызывает `endEdge`. Поэтому то, что плагин рисует в `endEdge`, идёт после
меток.

Версия 2.21 и все версии до неё не передавали метки ребра. Рендереру, написанному для
одной из них, может потребоваться изменение:

- Если он рисует метки по `e.info`, он должен перестать это делать, иначе каждая метка
  появится дважды.
- Если он рисует сплайн в `endEdge`, ему следует делать это в `beginEdge`, иначе метки
  окажутся раньше.
- Если он открывает ссылку вокруг всего ребра, ему следует и закрывать её в `beginEdge`,
  иначе ссылки меток окажутся вложенными в неё.
- Если он оборачивает встроенный рендерер: рендереры svg и карт изображений теперь рисуют
  ребро в `beginEdge`, а не в `endEdge`, поэтому проверьте, где обёртка добавляет свой
  вывод.

Не рисуйте ничего, в том числе заливку, пока `job.obj.pen` равно `PenType.None`.
Библиотека удерживает текст такого объекта, но методы фигур всё равно вызывает.

Каждая строка, которую методы плагина получают или читают из `job`, приходит из исходного
кода DOT без экранирования, включая цвета и имена шрифтов, поэтому экранируйте их для
того формата, который записываете.

Ниже — типы, которые получают методы плагина или до которых они добираются через `job`.
Корневая точка входа экспортирует их только как типы:

| Тип | Что это |
|---|---|
| `RenderJob` | Один рендеринг: `write` добавляет в вывод, а `obj` — состояние рисуемого объекта. Он также хранит прямоугольник графа, настройки страницы и слой. Класс, экспортируется только как тип |
| `ObjState` | Перо объекта, заливка, текст метки, ссылки и всплывающие подсказки (`job.obj`). Пока рисуется прямоугольник, граница или заливка HTML-таблицы или ячейки, это вместо этого общее состояние рисования: `type` равен `Node`, и у него нет ни родителя, ни метки, ни ссылки. Его строит библиотека; не создавайте его сами |
| `GVColor` | Цвет, сужается по `type`: `'rgba'` (каждая часть от 0 до 1), `'hsva'` (от 0 до 1), `'string'` (текст, обычно имя, не проверяется) или `'none'` |
| `TextSpan` | Одна строка текста метки со шрифтом, размером, цветом и выравниванием, для `textspan`. `mathSvg` хранит рисунок, если строка — формула |
| `TextlabelT` | Метка целиком, для `mapLabel`: её текст, шрифт, позиция и размер |

Перечисления, которые используют эти типы, — ещё и значения. Импортируйте перечисление,
чтобы сравнивать с ним, например `job.obj?.pen === PenType.None`:

| Перечисление | Члены | Где используется |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: рисуемая часть. Первая буква обозначает граф, кластер, хвост или голову ребра, узел или ребро. `TDraw` и `HDraw` там никогда не встречаются: рендерер рисует наконечники стрелок сам, во время `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, который пока ничто не вызывает |

### `SvgParserLike`

Часть `DOMParser`, которую использует `renderSvgInto`: `parseFromString(source,
'image/svg+xml')`, возвращающий `Document`. Передайте такой объект в
`RenderSvgIntoOptions.domParser`, когда у окна документа нет `DOMParser` (или, для
документа без окна, его нет в глобальной области).

Он должен сообщать о некорректной разметке так, как это делает `DOMParser`, элементом
`parsererror` в результате, или выбрасывать исключение; иначе будет вставлен неполный
документ. Кроме того, разбор не должен выполнять скрипты и загружать ресурсы, потому что
встроенный очиститель работает с уже разобранным документом.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Регистрирует колбэк, возвращающий собственные размеры внешнего изображения,
упомянутого в `image=` или в ячейке HTML `<IMG>`, для расчёта размеров при
компоновке. Возвращайте `null`, когда размер неизвестен (совпадает с поведением
C при отсутствующем изображении — ячейка нулевого размера плюс
предупреждение). Передайте `null` в `setImageSizer`, чтобы сбросить ранее
заданный измеритель. См. [Использование в браузере](/ru/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Регистрирует колбэк, возвращающий «сырые» байты внешнего изображения; к нему
обращаются, когда `RenderOptions.inlineImages` равен `true`. При возврате
«голого» `Uint8Array` тип MIME определяется по расширению файла в `src`. `null`
(от разрешителя или при отсутствии зарегистрированного) возвращает к передаче
исходного `src` как есть. См. [Работа с изображениями](/ru/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Получает предупреждения и сообщения об ошибках Graphviz вместо консоли, теми
частями, которыми нативный Graphviz пишет их в stderr. Возвращаемое значение
игнорируется. `agseterrf` возвращает прежнюю функцию; `null` восстанавливает
консоль. См. [`agseterrf`](/ru/guide/api#agseterrf).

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

Подключаемое измерение текста, устанавливаемое через `setTextMeasurer` (в
комплекте три встроенных: `EstimateTextMeasurer`, `LutTextMeasurer`,
`CanvasTextMeasurer`). `yoffsetCenterline`/`yoffsetLayout` — необязательные
вертикальные метрики (базовая линия→осевая линия, базовая линия→верхний
выносной элемент); опустите их, чтобы использовать значения по умолчанию,
откалиброванные по pango. См. [Измерение текста](/ru/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

Вариант шрифта, в котором измеряется метка, как его несёт `textfont_t.flags` в graphviz;
отсутствующее поле означает не жирный и не курсив.

### `RenderResult` и ошибки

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

`tryRenderSvg(dotSource, engine)` — аналог `renderSvg` в стиле результата: при
успехе он возвращает `{ svg }`, а при первой неудаче — `{ errors: [one] }`
вместо выбрасывания исключения. Он возвращает значение для любого входного DOT
и выбрасывает исключение только при недопустимых аргументах. Элементы `errors`
— простые данные без `cause` и без стека.

`expected` перечисляет то, что парсер принял бы в позиции ошибки. `GvExpectation` —
псевдоним собственного типа парсера `Expectation`, объединения, различаемого по `type`;
экспортируются оба имени. Экспортируются и его члены вместе с типами, которые они
используют:

| Тип | `type` | Остальные поля |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: точный текст; `ignoreCase`: игнорируется ли регистр букв |
| `ClassExpectation` | `'class'` | `parts`: символы, в виде `ClassParts`; `inverted`: любой символ, кроме этих; `ignoreCase` |
| `AnyExpectation` | `'any'` | Нет: любой символ |
| `EndExpectation` | `'end'` | Нет: конец входных данных |
| `OtherExpectation` | `'other'` | `description`: имя правила грамматики |

`ClassParts` — массив, элементы которого — отдельные символы или `ClassRange`;
`ClassRange` — это пара: первый и последний символ диапазона.

Каждая выбрасываемая ошибка dot-engine расширяет абстрактный `DotEngineError` и
реализует `GvError`:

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

`renderSvg` выбрасывает `ParseError` при некорректном исходном коде DOT,
`RenderError` при сбоях на этапе компоновки или рендеринга и `InternalError` при
баге dot-engine. Ошибки вызывающего приводят к стандартным `TypeError` /
`RangeError` / `Error`, у которых `code` — это `UsageErrorCode`
(`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' |
'ERR_INVALID_STATE'`); они не являются `GvError`. Тем, кому нужны структурированные
ошибки без `try`/`catch`, следует использовать `tryRenderSvg`. Каждый код
описан в разделе [Ошибки и исключения](/ru/guide/errors).

`DotEngineErrorOptions` — это тип параметра `options`, который принимают конструкторы
`DotEngineError`, `RenderError` и `InternalError`: стандартный `ErrorOptions` (`cause`)
плюс `context`.

## Совместимость типов

Пакет следует semver, и эти правила определяют, что считается ломающим изменением
экспортируемого типа. Ломающее изменение требует новой мажорной версии.

- **Экспорты.** Удаление или переименование экспорта ломает совместимость.
- **Поля.** Переименование, удаление или изменение типа поля экспортируемого типа ломает
  совместимость. Добавление поля — нет: у нового поля есть разумное значение по умолчанию,
  так что существующий код по-прежнему работает.
- **Интерфейсы, которые вы реализуете** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Новый обязательный член или изменённый параметр ломает совместимость.
  Новые члены необязательны и имеют разумное поведение по умолчанию, когда отсутствуют.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Связи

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

## Какой тип от какого вызова

| Вызов | Возвращает |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (вложенный) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (выбрасывает `DotEngineError` или `TypeError` использования) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Все поля каждого типа выше — включая те, что эта страница лишь кратко
описывает, — см. в сгенерированном [справочнике TypeDoc](/reference/).
Подробный разбор системы координат (с рабочими примерами) см. в разделе
[Чтение вычисленной геометрии](/ru/guide/geometry).
