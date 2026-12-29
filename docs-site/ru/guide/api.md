---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# Справочник API

Публичная поверхность намеренно невелика. Большинству вызывающих нужен только
`renderSvg`. Какую точку входа использовать, см. в разделе
[Обзор](/ru/guide/overview); формы, которые принимает и возвращает каждая
функция, описаны в разделе [Типы](/ru/guide/types), а сгенерированный
[Справочник](/reference/) содержит исчерпывающие сигнатуры, каждое поле и
каждую перегрузку.

> Объявления типов (`.d.ts`) создаются командой `npm run build` (шаг
> `build:types` запускает `tsc -p tsconfig.build.json`). Карта `exports` в
> `package.json` связывает условия `types` с каждой точкой входа, поэтому
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` и `@knowvah/dot-engine/topfish` разрешают типы в редакторах и в downstream-сборках.
>
> Сборка также создаёт карты объявлений (`.d.ts.map`) и source map для JS, а
> пакет поставляется вместе со своими исходниками `src/`, поэтому «перейти к
> определению» ведёт прямо в настоящий TypeScript, что упрощает чтение кода и
> открытие PR.

Эта страница организована по точкам входа ([Обзор](/ru/guide/overview)
объясняет, когда к какой обращаться): корневой пакет `@knowvah/dot-engine`
(разбор и рендеринг одним вызовом, плюс глобальная для процесса конфигурация),
`@knowvah/dot-engine/api` (построение графа в коде, чтение вычисленной
геометрии) и `@knowvah/dot-engine/render` (вывод в нескольких форматах и «сырые»
операции рисования). Каждая функция ниже также реэкспортируется из корневого
пакета (`export * from './api/index.js'` / `export * from './render/index.js'`
в `src/index.ts`) — импорт всего из `@knowvah/dot-engine` работает, но импорты
по подпутям явнее показывают, с каким слоем вы работаете. Исключение —
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish): его экспортирует только
его собственная точка входа.

## `@knowvah/dot-engine` (корень)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Разбирает исходный код DOT, запускает указанный [механизм компоновки](/ru/guide/engines),
рендерит в SVG и возвращает строку SVG. Это удобная обёртка в один вызов: она
создаёт `GvcContext`, регистрирует восемь встроенных механизмов и рендерер SVG,
выполняет компоновку, рендеринг и освобождает компоновку — если эти шаги нужно
разделить, см. ниже [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext).

- **`dotSource`** — исходный код графа на языке DOT.
- **`engine`** — `EngineName`: один из встроенных (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) или любое имя, зарегистрированное
  пользователем.
- **Выбрасывает** `DotEngineError` при любой проблеме со входом: `ParseError`,
  если `dotSource` некорректен, `RenderError`, если компоновка или рендеринг
  завершились сбоем, `InternalError` (с `cause`) при баге dot-engine.
  `TypeError` с `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`, если
  `dotSource` или `engine` недопустимы (включая имя механизма, которое не
  зарегистрировано). См. [Ошибки и исключения](/ru/guide/errors).

Полная сигнатура, JSDoc и список полей `GvError`: [Справочник](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Родственная `renderSvg` функция в стиле результата. Для любого входного DOT она
возвращает значение (никогда не выбрасывает исключение): `{ svg }` при успехе
или `{ errors: [one] }` при первой неудаче; `svg` и `errors` взаимоисключающи.
Исключение выбрасывается только при недопустимых аргументах (`TypeError`
`ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Каждый элемент `errors` —
простые, сериализуемые в JSON данные (`type`, `code`, `message`,
`friendlyMessage`, а также `location` / `expected`, если они есть; без `cause` и
трассировки стека), поэтому его безопасно передавать через границу
worker/postMessage или сериализовать в лог. Предпочитайте её связке
`renderSvg` + `try`/`catch`, когда вызывающему коду нужно ветвиться по `code` /
`type`, а не перехватывать исключение. См. [Ошибки и исключения](/ru/guide/errors).
[Справочник](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Разбирает DOT в графовую модель в памяти **без** компоновки. Полезно для
проверки графа с помощью [`readGraph`](#readgraph), его преобразования или передачи
его в `getLayout` из `@knowvah/dot-engine/api` или в `render` из
`@knowvah/dot-engine/render` — до рендеринга.

**Ввод байтами.** Graphviz читает байты, а файл DOT не обязан быть корректным UTF-8
(например, старый файл в Latin-1). Передайте такой файл как `Uint8Array`: байт, не
входящий ни в одну правильно построенную последовательность UTF-8, сохраняется,
измеряется и записывается так, как это делает graphviz. В строках, которые возвращает
библиотека, он выглядит как один младший суррогат без пары (U+DC00 + байт). Записывайте
такой вывод с помощью `encodeBytes`: она снова превращает суррогат в этот байт там, где
`TextEncoder` записал бы U+FFFD; для корректного UTF-8 результат `encodeBytes` от вывода
рендеринга совпадает с результатом `TextEncoder`. `Uint8Array` должен происходить из
собственной области (realm) вызывающего (`instanceof`): массив из iframe или из контекста
`vm` сначала скопируйте с помощью `new Uint8Array(other)`. `renderSvg`, `tryRenderSvg` и
`renderSvgAsync` принимают только строки.

- **Выбрасывает** `ParseError` при синтаксических ошибках или нарушениях
  направления рёбер (например, `->` в неориентированном графе). `ParseError`
  расширяет `DotEngineError` и реализует `GvError` с `type: 'syntax'`; он несёт
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE`,
  если `dotSource` — не строка и не `Uint8Array`. [Ошибки и исключения](/ru/guide/errors),
  [Справочник](/reference/).

### `DotEngineError` / `RenderError` / `InternalError`

```ts
abstract class DotEngineError extends Error implements GvError {
  abstract readonly type: GvErrorType;
  abstract readonly code: GvErrorCode;
  abstract readonly friendlyMessage: string;
  context?: Record<string, string>;
}
class RenderError extends DotEngineError {
  readonly type: GvErrorType; // 'semantic' for UNKNOWN_LAYOUT / UNSUPPORTED_FEATURE, else 'render'
  readonly code: GvErrorCode; // 'RENDER_ERROR' | 'UNKNOWN_LAYOUT' | 'UNSUPPORTED_FEATURE'
  readonly friendlyMessage: string;
}
class InternalError extends DotEngineError {
  readonly type: 'render';
  readonly code: 'INTERNAL_ERROR';
  readonly friendlyMessage: string;
}
function isGvError(e: unknown): e is GvError;
```

`instanceof DotEngineError` означает, что dot-engine не справился с этим входом.
`RenderError` охватывает известные сбои компоновки и рендеринга (`type` равен
`semantic` для `UNKNOWN_LAYOUT` и `UNSUPPORTED_FEATURE`). `InternalError` — это
баг dot-engine; `cause` хранит исходную ошибку, если она была обёрнута. Ошибки
вызывающего вместо этого приводят к стандартным `TypeError` / `RangeError` /
`Error` с `code`. `isGvError` проверяет наличие строковых `type` и `code`,
поэтому работает между дублирующимися бандлами. Все коды и то, что может
выбросить каждая функция, см. в разделе [Ошибки и исключения](/ru/guide/errors),
форму `GvError` и типы `Expectation` и `DotEngineErrorOptions` — в разделе
[Типы](/ru/guide/types#renderresult-и-ошибки), а список членов
`GvErrorCode` — в [Справочнике](/reference/).

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Регистрирует (или сбрасывает, при `undefined`) глобальный для процесса измеритель
текста, к которому обращается компоновка для определения размеров меток; `null`
выбрасывает `TypeError` с `code` `ERR_INVALID_ARG_TYPE`. `getTextMeasurer` возвращает
`undefined`, если вызывающий код ничего не задал. После сброса используется значение
библиотеки по умолчанию (браузер: `CanvasTextMeasurer`; Worker: он же поверх
`OffscreenCanvas`; headless/Node: `EstimateTextMeasurer`, а LUT-измеритель — только по
явному выбору; полный порядок выбора и реализации `CanvasTextMeasurer` /
`EstimateTextMeasurer` / `LutTextMeasurer`, экспортируемые вместе с этими функциями, см.
в разделе [Измерение текста](/ru/guide/text-measurement)).
[Справочник](/reference/).

### `setImageSizer` / `setImageResolver`

Две родственные, но различные точки настройки изображений — обе являются
глобальными для процесса реестрами с одним и тем же шаблоном (зарегистрировать
колбэк, передать `null` для сброса), и обе не делают ничего, пока вызывающий
код не зарегистрирует колбэк:

- **`setImageSizer`** — сообщает *собственные размеры* внешнего изображения,
  чтобы механизм компоновки мог зарезервировать место под ячейку HTML `<IMG>`
  или атрибут узла `image=` до рендеринга. Возврат `null` (или отсутствие
  зарегистрированного измерителя) воспроизводит поведение нативного Graphviz при
  отсутствующем изображении: предупреждение и нулевой размер.
- **`setImageResolver`** (новое — см. ниже [`inlineImages`](#inlineimages)) —
  предоставляет сами *байты* изображения, чтобы рендерер SVG мог встроить их
  как URI `data:` вместо того, чтобы выдавать `xlink:href="src"` как есть.

Sizer возвращает **собственные пиксели** изображения. Компоновка переводит их в пункты при `dpi` графа (по умолчанию 96) и для `image=` узла добавляет 2 пт отступа; средство отрисовки рисует изображение при dpi вывода (72 для SVG и xdot, если не задан `dpi`), как нативный Graphviz. Например, изображение 40×20 px на узле резервирует при компоновке 30×15 пт (плюс отступ) и рисуется как 40×20 в SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` может вернуть «голый» `Uint8Array` (MIME определяется по
расширению файла в `src` — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`; всё
остальное сводится к `application/octet-stream`) либо `{ bytes, mime }`, чтобы
задать тип MIME явно. Возвращайте `null`, когда `src` разрешить нельзя —
рендерер вернётся к передаче исходного `src` как есть, как если бы
разрешитель не был зарегистрирован. Регистрация разрешителя сама по себе ничего
не меняет; к нему обращаются только тогда, когда параметр `inlineImages` у
`render` равен `true` (ниже). Рабочий пример см. в разделе
[Работа с изображениями](/ru/guide/images), а оба типа колбэков — в
[Справочнике](/reference/).

### `setMathRenderer`

```ts
interface MathOptions {
  readonly format: 'latex';
  readonly fontsize: number;
  readonly display: boolean;
}
interface MathDrawing { width: number; height: number; depth: number; svg: string }
type MathResult = MathDrawing | { error: string };
interface MathRenderer {
  render(source: string, options: MathOptions): MathResult;
}
function setMathRenderer(renderer: MathRenderer | null): void;
```

Метки могут содержать формулы LaTeX. dot-engine не рисует их сам, а вызывает рендерер,
который вы здесь регистрируете. Такой рендерер есть в плагине
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax),
MathJax в него уже встроен:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Он работает в Node и в браузере. Файл занимает около 1,8 МБ, а с gzip — 0,7 МБ, поэтому
импортируйте его, только если в графе есть формулы. На странице плагина в npm указано,
что он не поддерживает.

Атрибут `labelformat=latex` превращает `label`, `xlabel`, `headlabel` и `taillabel`
узла, ребра, кластера или графа в формулу:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Тег `<MATH>` вставляет формулу в HTML-подобную метку, рядом с текстом или в ячейку
таблицы:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

Формула набирается в строчном стиле на базовой линии соседнего текста, с размером и
цветом окружающего `<FONT>`. У тега нет атрибутов, и он не содержит других тегов. Пишите
`&` и `<` как `&amp;` и `&lt;` или поместите исходный текст в `<![CDATA[...]]>`; там `<`
и `>` должны быть парными, иначе DOT не найдёт конец метки.

**Непереносимо.** В Graphviz на C нет ни того, ни другого. Он рисует метку с
`labelformat=latex` как обычный текст, а для `<MATH>` сообщает об ошибке.

**Управляющие последовательности.** При `labelformat=latex` обратная косая черта
захватывает все буквы после неё, как в TeX, поэтому `\Gamma` и `\nu` — греческие буквы.
`\G`, `\N`, `\E`, `\T`, `\H` и `\L` подставляют имена, как текст, только если буква
стоит отдельно. `\n`, `\l` и `\r` так же завершают строку, и каждая строка — отдельная
формула. Ставьте после них пробел: `x\n y` — это две строки, а `x\ny` — неизвестная
команда `\ny`. Сущности, такие как `&amp;`, не декодируются. Ни одна из этих
последовательностей не работает в `<MATH>`.

**Ошибки.** Метка показывает `Invalid LaTeX`, если рендерер сообщил об ошибке, и
`Install a math renderer`, если рендерера нет. Подробности попадают в поток ошибок (см.
[`agseterrf`](#agseterrf)); рендеринг при этом не прерывается.

**Ограничения.** `labelformat` не действует на узлы record и HTML-подобные метки и
выдаёт для них предупреждение. SVG получает рисунок; xdot, json и `getDrawOps` получают
исходный текст LaTeX как текст. У ребра с `labelaligned=true` формулы не поворачиваются.

**Ваш собственный рендерер** получает исходный текст, размер шрифта в пунктах и
`display: true` для выключного стиля. Он возвращает:

- `width` и `height` в пунктах и `depth` — часть высоты ниже базовой линии;
- `svg` — корректную разметку для содержимого `<g>`. Начало координат — левый конец
  базовой линии, y направлена вниз, одна единица равна одному пункту. Рисуйте цветом
  `currentColor`, то есть `fontcolor` метки, и не используйте `id`;
- или `{ error }`, если он не может нарисовать исходный текст или не знает `format`.

Вызов синхронный, потому что синхронна и компоновка. Передайте `null`, чтобы убрать
рендерер.

**Безопасность:** dot-engine записывает `svg` в вывод без изменений, поэтому за его
безопасность отвечает рендерер. `@knowvah/dot-engine-mathjax` обеспечивает её для любой
формулы. В собственном рендерере об этом должны позаботиться вы.

`GvcContext.mathRenderer` и параметр `mathRenderer` у `renderAsync`, `renderSvgAsync` и
`renderSvgInto` имеют приоритет над зарегистрированным рендерером.
[Справочник](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz выводит предупреждения и ошибки в stderr, например
`Warning: table size too small for content`. По умолчанию библиотека записывает
их в консоль: предупреждения через `console.warn`, ошибки через `console.error`.
`agseterrf` вместо этого передаёт их вашей функции, как это делает `agseterrf` в
cgraph. Она возвращает заменяемую функцию, а `null` восстанавливает консоль.

Функция получает каждое сообщение теми частями, которыми его записывает
Graphviz: `"Warning"` или `"Error"`, затем `": "`, затем текст с концом строки.
У строки продолжения префикса нет. Если склеить части, получится текст, который
нативный `dot` выводит в stderr. Записывайте этот текст с помощью `encodeBytes`: в
сообщении может быть младший суррогат без пары, обозначающий один байт, как описано для
ввода байтами в разделе [`parse`](#parse-parseerror). В двух сообщениях он может
встретиться и при строковом вводе, потому что Graphviz обрезает их текст внутри символа:
в предупреждении о числе, слитом с именем (для `2é` текст — это `2` и U+DCC3, первый байт
`é`), и в 80-байтовом отрывке в ошибке о незакрытой строке или HTML-строке. Консоль
показывает вместо него U+FFFD, `JSON.stringify` записывает его как `\udcXX`, а
`encodeURIComponent` выбрасывает исключение. Если ваша функция выбрасывает исключение,
вызов `parse` или рендеринг, напечатавший сообщение, завершается сбоем.

Текст передаётся без экранирования; управляющие символы экранирует только путь через
консоль. Сообщение может нести строки из исходного кода DOT, поэтому экранируйте
управляющие символы сами, прежде чем записывать сообщение о коде из недоверенного
источника в терминал или в лог. Настройка действует на весь процесс и сохраняется между
рендерами. Сообщения, которые нативный Graphviz
пишет в обход своего API ошибок, например сбои трапеций в ortho, по-прежнему
попадают в консоль.

<!-- Code review: this example logs with console.log, which shows U+FFFD for a
surrogate that stands for a byte. Revisit when the locale pages are
retranslated: a code fence must equal theirs. -->

```ts
const messages: string[] = [];
const previous = agseterrf((piece) => { messages.push(piece); });
try {
  renderSvg(dot, 'dot');
} finally {
  agseterrf(previous);
}
console.log(messages.join('')); // e.g. "Warning: table size too small for content\n…"
```

### `renderSvgAsync` / `renderSvgInto`

```ts
function renderSvgAsync(
  dotSource: string,
  engine: EngineName,
  opts?: AsyncSvgOptions,
): Promise<AsyncSvgResult>;

function renderSvgInto(
  id: string,
  src: string,
  engine: EngineName,
  opts?: RenderSvgIntoOptions,
): Promise<RenderSvgIntoResult>;

type FontIssue = { face: string; reason: 'failed' | 'timeout' };
type AsyncSvgOptions = Omit<AsyncRenderOptions, 'engine'>;
interface RenderSvgIntoOptions extends AsyncSvgOptions {
  sanitize?: (svg: string) => string;
  trusted?: boolean;
  document?: Document;
  domParser?: SvgParserLike;
}
```

`renderSvgAsync` — асинхронный аналог `renderSvg`: он заранее загружает
веб-шрифты и данные изображений, нужные графу, а затем выполняет компоновку и
рендеринг. `renderSvgInto` рендерит и заменяет дочерние элементы элемента с
идентификатором `id`, по умолчанию очищая SVG (`trusted: true` пропускает
очистку; `sanitize` заменяет встроенный очиститель). Сбои, включая неверные
аргументы, — это отклонения промиса с теми же классами ошибок, что и у
`renderSvg`; отсутствующий идентификатор элемента отклоняется с
`ERR_INVALID_ARG_VALUE`, `id`, не являющийся строкой, — с `ERR_INVALID_ARG_TYPE`,
отсутствие `document` или `DOMParser` — с `ERR_INVALID_STATE` (это `Error`, а не
`TypeError`), а SVG, который не удаётся разобрать, — с `RenderError`. Вне браузера
передайте `document` и `domParser` (любой объект с `parseFromString(text, type)`; его тип
— [`SvgParserLike`](/ru/guide/types#svgparserlike)).
Проблемы со шрифтами никогда не приводят к отклонению; они возвращаются в `fontIssues`.
См. [Использование в браузере](/ru/guide/browser)
и [Работа с изображениями](/ru/guide/images), формы результатов — в разделе
[Типы](/ru/guide/types), а также [Справочник](/reference/).

### `GvcContext` / `renderWithContext`

```ts
class GvcContext {
  constructor(measurer: TextMeasurer, options?: { debug?: DebugOptions });
  textMeasurer: TextMeasurer;
  readonly debug: DebugOptions | undefined;
  imageSizer?: ImageSizer;
  imageResolver?: ImageResolver;
  mathRenderer?: MathRenderer;
  register(plugin: RendererPlugin): void;
  register(plugin: LayoutEngine): void;
  bestRenderer(format: string): RendererPlugin;
  layout(g: Graph, engineName: EngineName): void;
  freeLayout(g: Graph, engineName: EngineName): void;
}

function renderWithContext(
  ctx: GvcContext,
  g: Graph,
  format: string,
  inlineImages?: boolean,
): string;
```

Низкоуровневая оркестрация для вызывающих, которым нужно выполнять компоновку и
рендеринг отдельными шагами. `renderSvg` — удобная обёртка именно над этим:
создать контекст, зарегистрировать механизмы и рендереры, `layout`,
`renderWithContext`, `freeLayout`. Обращайтесь к ним напрямую, только когда
нужен такой контроль — например, чтобы зарегистрировать подмножество
механизмов, добавить собственный `LayoutEngine` или `RendererPlugin`, либо
отрендерить один и тот же скомпонованный граф в несколько форматов без
повторной компоновки (вызовите `layout` один раз, затем `renderWithContext` для
каждого формата, затем `freeLayout`). `bestRenderer(format)` возвращает
зарегистрированный рендерер самого высокого качества для формата. `imageSizer`,
`imageResolver` и `mathRenderer` контекста имеют приоритет над глобальными
`setImageSizer`, `setImageResolver` и `setMathRenderer`. `inlineImages` (по умолчанию
`false`) делает то же, что параметр [`inlineImages`](#inlineimages) у `render`: рендерер
SVG запрашивает каждое изображение у разрешителя, зарегистрированного через
`setImageResolver`, и при успехе встраивает URI `data:`. `LayoutEngine`, `RendererPlugin`,
`DebugOptions` и `RenderJob` (то, во что пишет рендерер) можно импортировать как типы, а
перечисления, с которыми сравнивает рендерер, например `PenType`, — как значения; что
делает каждый из них и каковы его ограничения, см. в разделе
[Типы](/ru/guide/types#типы-gvccontext), а что в них может измениться без новой мажорной
версии — в разделе [Совместимость типов](/ru/guide/types#совместимость-типов).
[Справочник](/reference/).

## `@knowvah/dot-engine/api`

Программное построение, безопасная вставка рёбер и чтение вычисленной геометрии
— слой для построения графа без ручного написания текста DOT и чтения его
компоновки обратно в виде простых данных. О `LayoutSnapshot` и его вложенных
формах см. в разделе [Типы](/ru/guide/types).

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Создаёт новый граф, готовый к передаче в `render` / `getLayout` /
`getDrawOps`. Значения по умолчанию: `directed: true`, `strict: false`,
`name: ''`. Возвращает `GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (для меток в виде HTML-таблиц) и свойство
`.graph`, предоставляющее дескриптор `Graph`. См.
[Построение графа в коде](/ru/guide/build-a-graph) и [Справочник](/reference/)
— там полные интерфейсы `GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Низкоуровневый помощник вставки рёбер, на котором основан
`GvGraphBuilder.addEdge` — экспортируется напрямую для вызывающих, которые
работают с узлами и рёбрами внутренней модели (например, с рёбрами, добавленными
в граф, возвращённый `parse()`), а не с непрозрачными дескрипторами
`GvNode`/`GvEdge` построителя. `Node` и `Edge` можно импортировать как типы; см.
[Типы](/ru/guide/types#graph). Большинству вызывающих вместо этого следует использовать
`createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — ключ ребра; по умолчанию `''` (анонимное). Игнорируется при
  дедупликации в строгом графе, которая сопоставляет только по `(tail, head)`
  (симметрично для неориентированных графов).
- **Возвращает** новое ребро или существующее, если `g` строгий и ребро
  `(tail, head)` уже есть (повторяет `agedge` с `cflag=1`).

См. [Построение графа в коде](/ru/guide/build-a-graph) и
[Справочник](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Возвращает простой, сериализуемый в JSON снимок вычисленной геометрии графа —
позиции узлов, контрольные точки сплайнов рёбер, метки рёбер, ограничивающие
прямоугольники кластеров и общие границы графа — всё в пунктах.

- **`g`** — должен быть уже скомпонован (через `render(g, ...)`, `getDrawOps(g)`
  или `ctx.layout(g, engine)`); вызов `getLayout` для ещё не скомпонованного
  графа выбрасывает исключение, а не молча возвращает нулевую геометрию.
- **`opts.yAxis`** — по умолчанию `'down'`: экранные координаты, начало в
  левом верхнем углу, y растёт вниз, а `bounds` нормализуется к `(0, 0)`.
  `'up'` возвращает родные координаты Graphviz (начало в левом нижнем углу, y
  растёт вверх), а `bounds.x`/`bounds.y` указывают на исходный левый нижний угол.
- **Выбрасывает** `Error` с `code` `ERR_INVALID_STATE`, если `g` не был
  скомпонован; `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` при
  неверных `g` или `opts`. См. [Ошибки и исключения](/ru/guide/errors).

`width`/`height` узлов преобразуются в пункты (внутренняя модель хранит
дюймы); все остальные координаты уже в пунктах. Описание систем координат см. в
разделе [Чтение вычисленной геометрии](/ru/guide/geometry), а полные списки
полей `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`, `ClusterGeometry` и
`BoundsGeometry` — в разделе [Типы](/ru/guide/types) и [Справочнике](/reference/).

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Представление только для чтения того, что содержит разобранный (или построенный) граф:
его узлы, рёбра, подграфы, атрибуты и сохранённые позиции, без компоновки. Чтение всего
занимает время, растущее соразмерно размеру графа, поэтому оно подходит для очень больших
файлов.

- **Различайте узлы по `index`, а не по `name`.** `"b"` и `<b>` — это два узла, оба с
  именем `b`; `htmlName` сообщает, который из них был записан как `<...>`. Ребро называет
  свои концы индексами узлов (`tail`, `head`).
- **Атрибуты** — это собственные атрибуты элемента и значения по умолчанию, действовавшие
  в момент его создания. Ни разу не заданный атрибут отсутствует; заданный как `""`
  возвращается как `""`.
- **Подграфы** выдаёт `subgraphs()`, кластеры и прочие на любой глубине, каждый после
  того, который его содержит. `parent` — индекс этого содержащего или `null` для самого
  графа.
- **Атрибуты подграфа** — только те, что заданы в этом подграфе. Значения, которые он
  скопировал из окружающего графа, отсутствуют, поэтому в тексте `xdot` атрибут `_draw_`
  страницы не повторяется на простом `{ ... }`. Собственные атрибуты графа, такие как
  `bgcolor`, берутся из `attributes()` объекта чтения.
- **Значение с `html: true`** было записано в файле как `<...>`. Показывайте его как
  текст; не вставляйте его в страницу как разметку.
- **Представление «живое».** `render(g, 'dot')` сохраняет свою компоновку в графе,
  поэтому чтение после него возвращает новые `pos`, `width` и `height`. Не изменяйте граф,
  пока перебираете его. `position()` — это начало `pos`, в пунктах, с осью y вверх, или
  `null`.
- **Выбрасывает** `TypeError` `ERR_INVALID_ARG_TYPE`, если `g` не объект.

Рабочий пример см. в [рецепте](/ru/guide/recipes#_7b-список-узлов-и-ребер-фаила-dot-без-компоновки),
а `GraphReader`, `NodeView`, `EdgeView`, `SubgraphView` и `AttributeView` — в разделе
[Типы](/ru/guide/types#чтение-разобранного-графа-readgraph). [Справочник](/reference/).

### `Graph`

Тип-дескриптор, реэкспортируемый из внутренней модели. Публикуется только *тип* (не
изменяемый класс) — используйте его для аннотации переменной, содержащей `.graph`
построителя или результат `parse()`, но не создавайте его и не обращайтесь к его полям
напрямую; чтобы прочитать узлы, рёбра, подграфы и атрибуты, которые он содержит,
используйте [`readGraph`](#readgraph), а для вычисленной геометрии — `getLayout` или
`getDrawOps`. Часть типов, которые используют его члены (`Node`, `Edge`, `GraphInfo`,
`GraphKind`, `AttrKind`, `IdMap`), тоже можно импортировать, только как типы; см.
[Типы](/ru/guide/types#graph).
[Справочник](/reference/).

## `@knowvah/dot-engine/render`

Вывод в нескольких форматах и прямой доступ к операциям рисования — слой для
рендеринга уже разобранного `parse` или построенного через построитель графа.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Выполняет компоновку и рендерит граф в строку запрошенного формата.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — механизм компоновки (по умолчанию `'dot'`).
- **`opts.inlineImages`** — см. [ниже](#inlineimages).
- **Выбрасывает** `RenderError` при сбое компоновки или рендеринга;
  `InternalError` при баге dot-engine; `TypeError` с `code` при недопустимых
  аргументах (включая незарегистрированный механизм или формат). См.
  [Ошибки и исключения](/ru/guide/errors).

`opts.engine` повторяет параметр `engine` у `renderSvg`; `format` — ось,
которую `renderSvg` не раскрывает (`renderSvg` жёстко привязан к `'svg'`). См.
[Рендеринг в другие форматы](/ru/guide/render-formats) и
[Справочник](/reference/) — там полное объединение `OutputFormat` и форма
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (по умолчанию `false`) встраивает внешние
изображения как URI `data:` вместо передачи исходного `xlink:href="src"` как
есть. Не действует, пока через `setImageResolver` (выше) не зарегистрирован
разрешитель, — а также не действует на форматы, отличные от SVG. Если параметр
не задан, вывод побайтно совпадает с тем, что было до появления этого
параметра.

<!-- ts-check: prelude declare function fetchLogoBytesSync(): Uint8Array; -->
```ts
import { setImageResolver } from '@knowvah/dot-engine';
import { render } from '@knowvah/dot-engine/render';
import { parse } from '@knowvah/dot-engine';

setImageResolver((src) => {
  // Return the bytes for any src your DOT source references via
  // `image="..."` or an HTML <IMG SRC="...">; null for anything else.
  if (src === 'logo.png') return fetchLogoBytesSync(); // Uint8Array
  return null;
});

const g = parse('digraph { a [image="logo.png" shape=none label=""]; }');
const svg = render(g, 'svg', { inlineImages: true });
// svg now embeds `xlink:href="data:image/png;base64,..."` for the `a` node
// instead of `xlink:href="logo.png"`.
```

Полное руководство, включая разрешение через `fetch` в браузере и из файловой
системы в Node, см. в разделе [Работа с изображениями](/ru/guide/images).

### `renderAsync`

```ts
function renderAsync(
  g:      Graph,
  format: OutputFormat,
  opts?:  AsyncRenderOptions,
): Promise<AsyncRenderResult>;

interface AsyncRenderOptions extends RenderOptions {
  imageSizer?: (src: string) => Promise<AsyncImageSize>;
  imageResolver?: (src: string) => Promise<AsyncImageBytes>;
  fontTimeoutMs?: number; // default 3000
  mathRenderer?: MathRenderer;
  fontSet?: FontSetLike;  // default document.fonts when present
}
```

Асинхронный аналог `render`: те же форматы и параметры `engine`/`inlineImages`,
плюс асинхронные хуки изображений для отдельного вызова и предварительная
загрузка шрифтов. Каждый хук изображений выполняется не более одного раза для
каждого различного `src`; выброшенное исключение или отклонение считается
промахом. `src` берётся из текста DOT, поэтому хук, который загружает или читает его,
должен проверять по списку разрешённых то, что он принимает. Вывод для разметочных форматов — неочищенная разметка; см. раздел
«Security» в README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Выполняет компоновку `g`, рендерит в xdot и возвращает плоский типизированный
массив операций рисования — формы узлов, текстовые фрагменты, цвета и шрифты
как значения размеченного объединения (сужайте по `op.kind` в `switch`) — для
передачи собственному рендереру canvas/WebGL/PDF без обращения к SVG или
строковому кодированию xdot. `opts.engine` по умолчанию равен
`DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Выбрасывает** `ParseError`, если промежуточный вывод xdot не удаётся
  разобрать повторно (баг dot-engine; на практике не ожидается); `RenderError`
  при сбое компоновки или рендеринга; `InternalError` при любом другом баге
  dot-engine; `TypeError` с `code` при недопустимых аргументах. См.
  [Ошибки и исключения](/ru/guide/errors).

Список видов операций и рабочий пример с canvas см. в разделе
[Собственный рендеринг с xdot](/ru/guide/xdot-drawops), а полное объединение
`XdotOp` и формы `Xdot`/`XdotColor` — в разделе [Типы](/ru/guide/types) и
[Справочнике](/reference/).

## `@knowvah/dot-engine/topfish`

Вид для графов, слишком больших, чтобы показать их целиком: подробности остаются вокруг
одного узла, а дальние узлы сливаются в меньшее число элементов. Это перенос
топологического «рыбьего глаза» из просмотрщика Graphviz под названием Smyrna. Ему нужны
позиции, поэтому сначала выполните компоновку графа или прочитайте сохранённые позиции с
помощью [`readGraph`](#readgraph). Он работает только с числами и не загружает ни парсер,
ни механизмы компоновки, поэтому подходит для веб-воркера.

### `createFisheye`

```ts
function createFisheye(graph: FisheyeGraph, options?: FisheyeOptions): Fisheye;

interface FisheyeGraph {
  readonly positions: Float32Array | Float64Array; // x, y of each node
  readonly edges: Uint32Array;                     // tail, head node index of each edge
}

interface FisheyeOptions {
  readonly fineNodes?: number;    // default 50
  readonly coarsening?: number;   // default 2.5
  readonly distortion?: number;   // default 1
  readonly dist2Limit?: boolean;  // default true
}

interface Fisheye {
  focus(node: number, size: FisheyeSize): FisheyeView;
}

interface FisheyeSize {
  readonly width: number;
  readonly height: number;
}

interface FisheyeView {
  readonly ids: Uint32Array;
  readonly positions: Float32Array;
  readonly counts: Uint32Array;
  readonly representatives: Uint32Array;
  readonly itemOf: Uint32Array;
  readonly edges: Uint32Array;
}
```

Подготавливает граф один раз; затем `focus` даёт вид вокруг любого узла, масштабированный
так, чтобы заполнить `size` от угла в точке 0, 0. Подготовка 150 000 узлов занимает около
секунды, а каждый фокус — заметно меньше десятой доли секунды.

- **Элемент** — это один узел или несколько слитых. В `ids`, `counts`, `representatives`
  и `positions` (сначала x, затем y) есть по одной записи на элемент: его имя, сколько
  узлов он содержит, один из этих узлов и его место.
- **`ids`** называют одни и те же узлы одним и тем же числом во всех видах одного
  `Fisheye`, так что вы можете проследить элемент от одного фокуса к следующему.
- **`itemOf`** содержит по одной записи на узел: место его элемента в `ids`.
- **`edges`** — это пары мест в `ids`, каждая пара один раз и ни одной от элемента к
  самому себе.
- **`fineNodes`** — примерно сколько узлов вокруг фокуса остаются неслитыми;
  **`coarsening`** — во сколько раз больше узлов охватывает каждый более грубый уровень;
  **`distortion`** — насколько сильно элементы распределяются равномерно; **`dist2Limit`**
  сливает только узлы, отстоящие не более чем на два ребра, а не на три.
- **Массивы принадлежат вам.** В каждом виде они новые, и воркер может их передать.
  `createFisheye` копирует из входных данных то, что ему нужно.
- **Одинаковые входные данные дают одинаковые виды.** Они могут отличаться от видов
  Smyrna, у которой они сами различаются от запуска к запуску: см.
  [Известные расхождения](/ru/divergences#a17-topological-fisheye).
- **Выбрасывает** `TypeError` `ERR_INVALID_ARG_TYPE` для аргумента неверного типа и
  `RangeError` `ERR_OUT_OF_RANGE` для индекса без узла, позиции, не являющейся конечным
  числом, или параметра либо размера вне своего диапазона.

```ts
import { parse, readGraph } from '@knowvah/dot-engine';
import { createFisheye } from '@knowvah/dot-engine/topfish';

const reader = readGraph(parse('graph { a [pos="0,0"]; b [pos="50,0"]; c [pos="0,80"]; a -- b -- c }'));
const positions = [...reader.nodes()].flatMap((node) => {
  const { x, y } = node.position() ?? { x: 0, y: 0 };
  return [x, y];
});
const edges = [...reader.edges()].flatMap(({ tail, head }) => [tail, head]);

const fisheye = createFisheye({
  positions: Float64Array.from(positions),
  edges: Uint32Array.from(edges),
});
const view = fisheye.focus(0, { width: 800, height: 600 });
view.ids.forEach((id, i) => {
  console.log(id, view.counts[i], view.positions[2 * i], view.positions[2 * i + 1]);
});
```
