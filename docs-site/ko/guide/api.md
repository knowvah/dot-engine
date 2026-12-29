---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API 참고 자료

공개 인터페이스는 의도적으로 작게 유지되어 있습니다. 대부분의 호출자는
`renderSvg`만 있으면 됩니다. 어떤 진입점을 쓸지는 [개요](/ko/guide/overview)를,
각 함수가 받고 돌려주는 구조는 [타입](/ko/guide/types)을, 모든 시그니처와 모든
필드, 모든 오버로드는 생성된 [참고 자료](/reference/)를 참조하세요.

> 타입 선언(`.d.ts`)은 `npm run build`가 생성합니다(`build:types` 단계가
> `tsc -p tsconfig.build.json`을 실행합니다). `package.json`의 `exports` 맵이
> 각 진입점에 `types` 조건을 연결하므로 `@knowvah/dot-engine`,
> `@knowvah/dot-engine/api`, `@knowvah/dot-engine/render`,
> `@knowvah/dot-engine/topfish` 모두 편집기와 하위 빌드에서 타입이 해석됩니다.
>
> 빌드는 선언 맵(`.d.ts.map`)과 JS 소스 맵도 생성하며 패키지에 `src/` 소스가
> 포함되어 배포됩니다. 그래서 "정의로 이동"이 실제 TypeScript로 바로 연결되어
> 코드를 읽고 PR을 열기 쉽습니다.

이 페이지는 진입점별로 구성되어 있습니다(각각을 언제 사용하는지는
[개요](/ko/guide/overview)에 있습니다). 루트 `@knowvah/dot-engine` 패키지(파싱 +
렌더링을 한 번에 수행하며 프로세스 전역 설정 포함), `@knowvah/dot-engine/api`(코드로
그래프를 만들고 계산된 지오메트리를 읽어 옴), `@knowvah/dot-engine/render`(다중
형식 출력과 원시 그리기 연산)입니다. 아래의 모든 함수는 루트 패키지에서도 다시
내보냅니다(`src/index.ts`의 `export * from './api/index.js'` /
`export * from './render/index.js'`). 모든 것을 `@knowvah/dot-engine`에서 가져와도
동작하지만, 하위 경로 import가 어느 계층을 다루는지 더 명확하게 드러냅니다. 예외는
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish)로, 자체 진입점에서만
내보냅니다.

## `@knowvah/dot-engine`(루트)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

DOT 소스를 파싱하고 지정한 [레이아웃 엔진](/ko/guide/engines)을 실행해 SVG로
렌더링한 뒤 SVG 문자열을 반환합니다. 한 번의 호출로 끝나는 편의 래퍼입니다.
`GvcContext`를 만들고, 여덟 가지 내장 엔진과 SVG 렌더러를 등록하고, 레이아웃과
렌더링을 수행하고, 레이아웃을 해제합니다. 이 단계들을 분리해야 한다면 아래의
[`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext)를
참조하세요.

- **`dotSource`** — DOT 언어로 작성된 그래프 소스.
- **`engine`** — `EngineName`: 내장 엔진(`dot`, `neato`, `fdp`, `sfdp`, `circo`,
  `twopi`, `osage`, `patchwork`) 중 하나 또는 사용자 지정으로 등록한 이름.
- **던지는 오류**: 입력에 문제가 있으면 `DotEngineError`를 던집니다. `dotSource`가
  유효하지 않으면 `ParseError`, 레이아웃이나 렌더링이 실패하면 `RenderError`,
  dot-engine 버그이면 `InternalError`(`cause` 포함)입니다. `dotSource` 또는
  `engine`이 유효하지 않으면(등록되지 않은 엔진 이름 포함) `code`가
  `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`인 `TypeError`를 던집니다.
  [오류와 예외](/ko/guide/errors)를 참조하세요.

전체 시그니처, JSDoc, `GvError` 필드 목록은 [참고 자료](/reference/)에 있습니다.

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

`renderSvg`의 결과 반환 방식 짝입니다. 어떤 DOT 입력에 대해서도 던지지 않고
반환합니다. 성공하면 `{ svg }`, 첫 번째 실패에서는 `{ errors: [one] }`이며,
`svg`와 `errors`는 서로 배타적입니다. 유효하지 않은 인수(`TypeError`
`ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`)에 대해서만 던집니다. `errors`의 각
항목은 평범하고 JSON으로 직렬화할 수 있는 데이터(`type`, `code`, `message`,
`friendlyMessage`, 그리고 있으면 `location` / `expected`. `cause`와 스택 트레이스는
없음)이므로 워커/postMessage 경계를 넘겨 보내거나 로그로 직렬화해도 안전합니다.
호출자가 예외를 잡는 대신 `code` / `type`으로 분기하고 싶다면 `renderSvg` +
`try`/`catch`보다 이것을 사용하세요. [오류와 예외](/ko/guide/errors)와
[참고 자료](/reference/)를 참조하세요.

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

그래프를 레이아웃하지 **않고** DOT를 메모리 내 그래프 모델로 파싱합니다. 렌더링
전에 [`readGraph`](#readgraph)로 그래프를 검사하거나, 변환하거나,
`@knowvah/dot-engine/api`의 `getLayout` / `@knowvah/dot-engine/render`의 `render`에
넘길 때 유용합니다.

**바이트 입력.** Graphviz는 바이트를 읽으며, DOT 파일이 올바른 UTF-8이 아닐 수도
있습니다(예: 오래된 Latin-1 파일). 이런 파일은 `Uint8Array`로 전달하세요. 올바른 형식의
UTF-8 시퀀스에 속하지 않는 바이트는 graphviz가 하는 대로 유지되고, 측정되고,
기록됩니다. 라이브러리가 반환하는 문자열에서는 짝이 없는 하위 서로게이트 하나(U+DC00
+ 그 바이트)로 나타납니다. 이런 출력은 `encodeBytes`로 쓰세요. `TextEncoder`라면
U+FFFD를 쓸 자리에서 원래 바이트로 되돌립니다. 올바른 UTF-8에 대해서는 렌더링 출력에
대한 `encodeBytes`의 결과가 `TextEncoder`와 같습니다. `Uint8Array`는 호출자 자신의
realm에서 온 것이어야 합니다(`instanceof`). iframe이나 `vm` 컨텍스트에서 온 것은 먼저
`new Uint8Array(other)`로 복사하세요. `renderSvg`, `tryRenderSvg`, `renderSvgAsync`는
문자열만 받습니다.

- **던지는 오류**: 구문 오류나 에지 방향 위반(예: 무방향 그래프의 `->`)에는
  `ParseError`를 던집니다. `ParseError`는 `DotEngineError`를 상속하고
  `type: 'syntax'`로 `GvError`를 구현하며 `location: { line, column, offset? }`를
  가집니다. `dotSource`가 문자열도 `Uint8Array`도 아니면 `TypeError`
  `ERR_INVALID_ARG_TYPE`입니다. [오류와 예외](/ko/guide/errors),
  [참고 자료](/reference/)를 참조하세요.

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

`instanceof DotEngineError`는 dot-engine이 이 입력에서 실패했다는 뜻입니다.
`RenderError`는 알려진 레이아웃/렌더링 실패를 다룹니다(`UNKNOWN_LAYOUT`과
`UNSUPPORTED_FEATURE`의 `type`은 `semantic`). `InternalError`는 dot-engine
버그이며, 감싼 오류가 있으면 `cause`에 원래 오류가 들어 있습니다. 호출자의
실수는 대신 `code`가 있는 표준 `TypeError` / `RangeError` / `Error`를 던집니다.
`isGvError`는 문자열 `type`과 `code`를 확인하므로 중복된 번들 사이에서도
동작합니다. 모든 코드와 각 함수가 던질 수 있는 오류는 [오류와 예외](/ko/guide/errors)에,
`GvError`의 구조와 `Expectation`, `DotEngineErrorOptions` 타입은
[타입](/ko/guide/types#renderresult-and-errors)에, `GvErrorCode`의 멤버 목록은
[참고 자료](/reference/)에 있습니다.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

레이아웃 중 레이블 크기를 계산할 때 참조하는 프로세스 전역 텍스트 측정기를
등록합니다(`undefined`로 해제). `null`을 전달하면 `code`가 `ERR_INVALID_ARG_TYPE`인
`TypeError`를 던집니다. 호출자가 설정하지 않았으면 `getTextMeasurer`는 `undefined`를
반환합니다. 해제하면 라이브러리 기본값으로 돌아갑니다(브라우저: `CanvasTextMeasurer`,
Worker: `OffscreenCanvas` 위의 같은 측정기, 헤드리스/Node: `EstimateTextMeasurer`. LUT
측정기는 선택해야만 사용됩니다). 전체 결정 순서와 이 함수들과 함께 내보내는
`CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer` 구현은
[텍스트 측정](/ko/guide/text-measurement)을 참조하세요.
[참고 자료](/reference/).

### `setImageSizer` / `setImageResolver`

관련은 있지만 서로 다른 두 가지 이미지 설정용 교체 지점입니다. 둘 다 같은
패턴(콜백을 등록하고 `null`을 전달해 해제)을 따르는 프로세스 전역 레지스트리이며,
호출자가 등록하기 전까지는 둘 다 아무 동작도 하지 않습니다.

- **`setImageSizer`** — 레이아웃 엔진이 렌더링 전에 HTML `<IMG>` 셀이나 노드
  `image=` 속성을 위한 공간을 확보할 수 있도록 외부 이미지의 *고유 크기*를
  보고합니다. `null`을 반환하거나(또는 크기 측정기를 등록하지 않으면) 네이티브
  Graphviz의 이미지 누락 동작, 즉 경고와 크기 0을 그대로 재현합니다.
- **`setImageResolver`**(신규 — 아래 [`inlineImages`](#inlineimages) 참조) —
  SVG 렌더러가 `xlink:href="src"`를 그대로 내보내는 대신 `data:` URI로 인라인할 수
  있도록 실제 이미지 *바이트*를 제공합니다.

측정기는 **이미지의 고유 픽셀 수**를 반환합니다. 레이아웃은 이를 그래프의 `dpi`(기본값 96)로 포인트로 변환하고, 노드의 `image=`에는 2pt 패딩을 더합니다. 렌더러는 네이티브 Graphviz와 마찬가지로 출력의 dpi(`dpi`를 지정하지 않으면 SVG와 xdot은 72)로 이미지를 그립니다. 예를 들어 노드에 있는 40×20 px 이미지는 레이아웃에서 30×15pt(패딩 별도)를 확보하고 SVG에서는 40×20으로 그려집니다.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver`는 순수 `Uint8Array`를 반환할 수 있으며(MIME은 `src`의 파일
확장자인 `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`에서 추론하고 그 밖의
경우 `application/octet-stream`으로 폴백합니다), MIME 타입을 명시하려면
`{ bytes, mime }`을 반환합니다. `src`를 해석할 수 없으면 `null`을 반환하세요.
렌더러는 리졸버가 등록되지 않은 것과 마찬가지로 원시 `src` 그대로 내보내기로
폴백합니다. 리졸버를 등록하는 것만으로는 아무 효과가 없으며, `render`의
`inlineImages` 옵션이 `true`일 때만 참조됩니다(아래). 실제 예제는
[이미지 다루기](/ko/guide/images)를, 두 콜백 타입은 [참고 자료](/reference/)를
참조하세요.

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

레이블에 LaTeX 수식을 넣을 수 있습니다. dot-engine은 수식을 직접 그리지 않고 여기에 등록한 렌더러를 호출합니다. 플러그인 [`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)에는 MathJax가 내장된 렌더러가 들어 있습니다.

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Node와 브라우저에서 모두 동작합니다. 파일은 약 1.8 MB(gzip 적용 시 0.7 MB)이므로 그래프에 수식이 있을 때만 가져오세요. 지원하지 않는 항목은 npm의 플러그인 페이지에 나와 있습니다.

속성 `labelformat=latex`는 노드, 에지, 클러스터 또는 그래프의 `label`, `xlabel`, `headlabel`, `taillabel`을 수식으로 만듭니다.

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

태그 `<MATH>`는 HTML 유사 레이블에서 텍스트 옆이나 표의 셀에 수식을 넣습니다.

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

수식은 인라인 스타일로, 옆에 있는 텍스트의 기준선 위에, 수식을 감싼 `<FONT>`의 크기와 색으로 그려집니다. 이 태그는 속성을 받지 않으며 다른 태그를 포함할 수 없습니다. `&`와 `<`는 `&amp;`와 `&lt;`로 쓰거나 소스를 `<![CDATA[...]]>` 안에 넣으세요. 그 안에서는 `<`와 `>`가 짝을 이루어야 하며, 그렇지 않으면 DOT이 레이블의 끝을 찾지 못합니다.

**이식성이 없습니다.** C 버전 Graphviz에는 둘 다 없습니다. `labelformat=latex` 레이블은 일반 텍스트로 그리고, `<MATH>`에 대해서는 오류를 보고합니다.

**이스케이프.** `labelformat=latex`에서는 TeX처럼 백슬래시가 뒤따르는 모든 글자를 가져가므로 `\Gamma`와 `\nu`는 그리스 문자입니다. `\G`, `\N`, `\E`, `\T`, `\H`, `\L`은 글자가 단독으로 있을 때만 이름을 텍스트로 넣습니다. `\n`, `\l`, `\r`도 같은 방식으로 줄을 끝내며, 각 줄은 별개의 수식입니다. 뒤에 공백을 넣으세요. `x\n y`는 두 줄이지만 `x\ny`는 알 수 없는 명령 `\ny`입니다. `&amp;` 같은 엔티티는 디코딩되지 않습니다. 이 이스케이프는 모두 `<MATH>` 안에서 동작하지 않습니다.

**오류.** 렌더러가 오류를 보고하면 레이블에 `Invalid LaTeX`가, 렌더러가 없으면 `Install a math renderer`가 표시됩니다. 자세한 내용은 오류 스트림으로 갑니다([`agseterrf`](#agseterrf) 참조). 렌더링은 실패하지 않습니다.

**제한.** `labelformat`은 record 노드와 HTML 유사 레이블에는 효과가 없으며 경고를 냅니다. SVG는 그림을 받고, xdot, json, `getDrawOps`는 LaTeX 소스를 텍스트로 받습니다. `labelaligned=true`인 에지에서도 수식은 기울어지지 않습니다.

**직접 만든 렌더러**는 소스, 포인트 단위의 글꼴 크기, 그리고 디스플레이 스타일일 때 `display: true`를 받습니다. 반환값은 다음과 같습니다.

- 포인트 단위의 `width`와 `height`, 그리고 높이 중 기준선 아래 부분인 `depth`;
- `<g>` 안에 들어갈 올바른 형식의 마크업인 `svg`. 원점은 기준선의 왼쪽 끝이고, y는 아래를 향하며, 한 단위는 1포인트입니다. 레이블의 `fontcolor`인 `currentColor`로 칠하고 `id`는 사용하지 마세요;
- 또는 소스를 그릴 수 없거나 `format`을 모르면 `{ error }`.

레이아웃이 동기식이므로 호출도 동기식입니다. 렌더러를 해제하려면 `null`을 전달하세요.

**보안:** dot-engine은 `svg`를 그대로 출력에 쓰므로 안전성은 렌더러가 보장해야 합니다. `@knowvah/dot-engine-mathjax`는 모든 수식에 대해 이를 보장합니다. 직접 만든 렌더러에서는 직접 보장해야 합니다.

`GvcContext.mathRenderer`와 `renderAsync`, `renderSvgAsync`, `renderSvgInto`의 `mathRenderer` 옵션은 등록된 렌더러보다 우선합니다. [참고 자료](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz는 경고와 오류를 stderr에 출력합니다. 예를 들면
`Warning: table size too small for content` 같은 것입니다. 기본적으로 라이브러리는 이를 콘솔에 기록합니다.
경고는 `console.warn`, 오류는 `console.error`를 사용합니다. `agseterrf`는 cgraph의
`agseterrf`처럼 이를 대신 사용자 함수로 보냅니다. 대체한 함수를 반환하며, `null`을 전달하면 콘솔로 복원됩니다.

함수는 Graphviz가 기록하는 조각 단위로 각 메시지를 받습니다. `"Warning"` 또는 `"Error"`, 그다음 `": "`,
마지막으로 줄 끝이 붙은 텍스트입니다. 이어지는 줄에는 접두사가 없습니다. 조각을 이어 붙이면 네이티브 `dot`이 stderr에 출력하는
텍스트가 됩니다. 이 텍스트는 `encodeBytes`로 쓰세요. [`parse`](#parse-parseerror)의 바이트 입력에서 설명한 것처럼, 메시지에는
바이트 하나를 대신하는 짝이 없는 하위 서로게이트가 들어 있을 수 있습니다. 문자열 입력에서도 두 메시지에는 들어 있을 수 있는데,
Graphviz가 문자 중간에서 텍스트를 자르기 때문입니다. 숫자가 이름으로 이어지는 경우의 경고(`2é`라면 텍스트는 `2`와 U+DCC3, 즉
`é`의 첫 바이트)와, 종료되지 않은 문자열 또는 HTML 문자열 오류의 80바이트 발췌입니다. 콘솔에는 U+FFFD로 보이고,
`JSON.stringify`는 `\udcXX`로 표기하며, `encodeURIComponent`는 예외를 던집니다. 사용자 함수가 예외를 던지면 그 메시지를
출력하던 `parse`나 렌더링이 실패합니다.

텍스트는 이스케이프 없이 전달되며, 제어 문자를 이스케이프하는 것은 콘솔 경로뿐입니다.
메시지에는 DOT 소스의 문자열이 담길 수 있으므로, 신뢰할 수 없는 소스의 메시지를 터미널이나 로그에 쓰기 전에는 제어 문자를 직접
이스케이프하세요. 이 설정은 프로세스 전체에 적용되고 여러 번의 렌더링에 걸쳐 유지됩니다. 네이티브 Graphviz가 오류 API 밖에서
기록하는 메시지(예: ortho의 사다리꼴 실패)는 여전히 콘솔로 출력됩니다.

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

`renderSvgAsync`는 `renderSvg`의 비동기 짝입니다. 그래프에 필요한 웹 글꼴과 이미지
데이터를 미리 가져온 뒤 레이아웃과 렌더링을 수행합니다. `renderSvgInto`는 렌더링한
다음 id가 `id`인 요소의 자식을 교체하며, 기본적으로 SVG를 정화합니다(`trusted:
true`는 이를 건너뛰고, `sanitize`는 내장 정화기를 대체합니다). 잘못된 인수를 포함한
실패는 `renderSvg`와 같은 오류 클래스를 가진 프로미스 거부로 나타나며, 존재하지
않는 요소 id는 `ERR_INVALID_ARG_VALUE`로, 문자열이 아닌 `id`는
`ERR_INVALID_ARG_TYPE`로, `document`나 `DOMParser`가 없으면 `ERR_INVALID_STATE`
(`TypeError`가 아니라 `Error`)로, 파싱되지 않는 SVG는 `RenderError`로 거부됩니다.
브라우저 밖에서는 `document`와 `domParser`를 전달하세요(`parseFromString(text, type)`를
가진 모든 객체. 타입은 [`SvgParserLike`](/ko/guide/types#svgparserlike)입니다).
글꼴 문제는 거부되지 않고 `fontIssues`로 돌아옵니다.
[브라우저에서 사용하기](/ko/guide/browser)와 [이미지 다루기](/ko/guide/images), 결과
구조는 [타입](/ko/guide/types), 그리고 [참고 자료](/reference/)를 참조하세요.

### `GvcContext` / `renderWithContext` {#gvccontext-renderwithcontext}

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

레이아웃과 렌더링을 별도의 단계로 직접 구동해야 하는 호출자를 위한 하위 수준
오케스트레이션입니다. `renderSvg`는 바로 이것을 감싼 편의 래퍼입니다. 컨텍스트를
만들고, 엔진/렌더러를 등록하고, `layout`, `renderWithContext`, `freeLayout`을
호출합니다. 그런 제어가 필요할 때만 직접 사용하세요. 예를 들어 엔진의 일부만
등록하거나, 사용자 지정 `LayoutEngine` 또는 `RendererPlugin`을 추가하거나,
레이아웃을 다시 실행하지 않고 같은 레이아웃 결과를 여러 형식으로 렌더링할 때입니다
(`layout`을 한 번 호출한 다음 형식마다 `renderWithContext`를 호출하고 마지막에
`freeLayout`을 호출합니다). `bestRenderer(format)`는 해당 형식에 등록된 렌더러 중
품질이 가장 높은 것을 반환합니다. 컨텍스트의 `imageSizer`, `imageResolver`,
`mathRenderer`는 전역 `setImageSizer`, `setImageResolver`, `setMathRenderer`보다
우선합니다. `inlineImages`(기본값 `false`)는 `render`의
[`inlineImages`](#inlineimages) 옵션과 같은 일을 합니다. SVG 렌더러가 이미지마다
`setImageResolver`로 등록한 리졸버에 요청하고, 성공하면 `data:` URI로 인라인합니다.
`LayoutEngine`, `RendererPlugin`, `DebugOptions`, `RenderJob`(렌더러가 쓰는 대상)은
타입으로, `PenType`처럼 렌더러가 비교에 쓰는 enum은 값으로 임포트할 수 있습니다. 각각이
하는 일과 한계는 [타입](/ko/guide/types#gvccontext-types)을, 메이저 버전 변경 없이
바뀔 수 있는 것은 [타입의 호환성](/ko/guide/types#compatibility-of-the-types)을
참조하세요.
[참고 자료](/reference/).

## `@knowvah/dot-engine/api`

프로그래밍 방식 구성, 안전한 에지 삽입, 계산된 지오메트리 읽기입니다. DOT 텍스트를
손으로 쓰지 않고 그래프를 만들고 그 레이아웃을 평범한 데이터로 읽어 오기 위한
계층입니다. `LayoutSnapshot`과 그 중첩 구조는 [타입](/ko/guide/types)을
참조하세요.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

`render` / `getLayout` / `getDrawOps`에 넘길 준비가 된 새 그래프를 만듭니다.
기본값은 `directed: true`, `strict: false`, `name: ''`입니다. `GvGraphBuilder`를
반환하며, 여기에는 `addNode`, `addEdge`, `addSubgraph`, `setAttr`/`getAttr`,
`setHtmlAttr`(HTML 테이블 레이블용), 그리고 `Graph` 핸들을 노출하는
`.graph` 속성이 있습니다. `GvGraphBuilder`/`GvNode`/`GvEdge` 인터페이스 전체는
[코드로 그래프 만들기](/ko/guide/build-a-graph)와 [참고 자료](/reference/)를
참조하세요.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

`GvGraphBuilder.addEdge`의 기반이 되는 하위 수준 에지 삽입 헬퍼입니다. 빌더의
불투명한 `GvNode`/`GvEdge` 핸들이 아니라 내부 모델의 노드와 에지(예: `parse()`가
반환한 그래프에 추가하는 에지)를 다루는 호출자를 위해 직접 내보냅니다. `Node`와
`Edge`는 타입으로 임포트할 수 있습니다. [타입](/ko/guide/types#graph)을 참조하세요.
대부분의 호출자는 대신 `createGraph(...).addEdge(tail, head, attrs?)`를 사용해야 합니다.

- **`name`** — 에지 키이며 기본값은 `''`(익명)입니다. strict 그래프의 중복 제거는
  `(tail, head)`만으로 일치 여부를 판단하므로(무방향 그래프에서는 대칭) 이 값은
  무시됩니다.
- **반환값**: 새 에지이며, `g`가 strict이고 `(tail, head)` 에지가 이미 있으면
  기존 에지를 반환합니다(`cflag=1`인 `agedge`와 동일).

[코드로 그래프 만들기](/ko/guide/build-a-graph)와 [참고 자료](/reference/)를
참조하세요.

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

그래프의 계산된 지오메트리, 즉 노드 위치, 에지 스플라인 제어점, 에지 레이블,
클러스터 바운딩 박스, 전체 그래프 경계를 모두 포인트 단위로 담은 평범하고 JSON으로
직렬화할 수 있는 스냅샷을 반환합니다.

- **`g`** — 이미 레이아웃되어 있어야 합니다(`render(g, ...)`, `getDrawOps(g)`,
  `ctx.layout(g, engine)`를 통해). 아직 레이아웃되지 않은 그래프에 `getLayout`을
  호출하면 모두 0인 지오메트리를 조용히 반환하지 않고 오류를 던집니다.
- **`opts.yAxis`** — 기본값은 `'down'`입니다. 화면 좌표이며 원점은 왼쪽 위, y는
  아래쪽으로 증가하고 `bounds`는 `(0, 0)`으로 정규화됩니다. `'up'`은 네이티브
  Graphviz 좌표(원점은 왼쪽 아래, y는 위쪽으로 증가)를 반환하며 `bounds.x`/`bounds.y`는
  원래의 왼쪽 아래 모서리입니다.
- **던지는 오류**: `g`가 레이아웃되지 않았으면 `code`가 `ERR_INVALID_STATE`인
  `Error`, `g`나 `opts`가 잘못되었으면 `TypeError` `ERR_INVALID_ARG_TYPE` /
  `ERR_INVALID_ARG_VALUE`를 던집니다. [오류와 예외](/ko/guide/errors)를 참조하세요.

노드 `width`/`height`는 포인트로 변환됩니다(내부 모델은 인치로 저장). 그 밖의 모든
좌표는 이미 포인트 단위입니다. 좌표계 설명은
[계산된 지오메트리 읽기](/ko/guide/geometry)를, `LayoutSnapshot`, `NodeGeometry`,
`EdgeGeometry`, `ClusterGeometry`, `BoundsGeometry`의 전체 필드 목록은
[타입](/ko/guide/types) / [참고 자료](/reference/)를 참조하세요.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

파싱한(또는 만든) 그래프에 담긴 것, 즉 노드, 에지, 서브그래프, 속성, 저장된 위치를
레이아웃 없이 읽는 읽기 전용 뷰입니다. 전체를 읽는 데는 그래프 크기에 비례하는 시간이
들므로 아주 큰 파일에 적합합니다.

- **노드는 `name`이 아니라 `index`로 구별하세요.** `"b"`와 `<b>`는 둘 다 이름이 `b`인
  서로 다른 두 노드이며, `htmlName`은 어느 것이 `<...>`로 작성되었는지 알려 줍니다.
  에지는 양 끝을 노드 인덱스(`tail`, `head`)로 가리킵니다.
- **속성**은 항목 자신의 것과 생성될 때 유효하던 기본값입니다. 한 번도 설정되지 않은
  속성은 없고, `""`로 설정된 속성은 `""`로 반환됩니다.
- **서브그래프**는 `subgraphs()`에서 나오며, 깊이에 관계없이 클러스터와 그 밖의 것이
  모두 자신을 담은 서브그래프 뒤에 옵니다. `parent`는 그 서브그래프의 인덱스이며,
  그래프 자체가 담고 있으면 `null`입니다.
- **서브그래프의 속성**은 그 서브그래프에서 설정한 것뿐입니다. 둘러싼 그래프에서 복사한
  값은 없으므로, `xdot` 텍스트에서 페이지의 `_draw_`는 평범한 `{ ... }`에 반복되지
  않습니다. `bgcolor` 같은 그래프 자체의 속성은 리더의 `attributes()`에서 나옵니다.
- **`html: true`인 값**은 파일에 `<...>`로 작성된 것입니다. 텍스트로 표시하고, 페이지에
  마크업으로 삽입하지 마세요.
- **뷰는 실시간입니다.** `render(g, 'dot')`는 레이아웃을 그래프에 저장하므로, 그 뒤에
  읽으면 새 `pos`, `width`, `height`가 반환됩니다. 순회하는 동안에는 그래프를 바꾸지
  마세요. `position()`은 `pos`의 시작 부분으로, 단위는 포인트이고 y는 위를 향하며,
  없으면 `null`입니다.
- **던지는 오류**: `g`가 객체가 아니면 `TypeError` `ERR_INVALID_ARG_TYPE`입니다.

실제 예제는 [레시피](/ko/guide/recipes#_7b-list-the-nodes-and-edges-of-a-dot-file-without-a-layout)를,
`GraphReader`, `NodeView`, `EdgeView`, `SubgraphView`, `AttributeView`는
[타입](/ko/guide/types#read-a-parsed-graph-readgraph)을 참조하세요.
[참고 자료](/reference/).

### `Graph`

내부 모델에서 다시 내보내는 핸들 타입입니다. *타입*만 노출되며(변경 가능한 클래스는
노출되지 않음), 빌더의 `.graph`나 `parse()` 결과를 담은 변수에 타입 주석으로
사용하세요. 필드를 직접 생성하거나 들여다보지 말고, 담긴 노드, 에지, 서브그래프,
속성은 [`readGraph`](#readgraph)로, 계산된 지오메트리는 `getLayout`이나
`getDrawOps`로 읽으세요. 그 멤버가 사용하는 일부 타입(`Node`, `Edge`, `GraphInfo`,
`GraphKind`, `AttrKind`, `IdMap`)도 타입으로만 임포트할 수 있습니다.
[타입](/ko/guide/types#graph)을 참조하세요.
[참고 자료](/reference/).

## `@knowvah/dot-engine/render`

다중 형식 출력과 원시 그리기 연산 접근입니다. 이미 `parse`했거나 빌더로 구성한
그래프를 렌더링하기 위한 계층입니다.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

그래프를 레이아웃하고 요청한 형식의 문자열로 렌더링합니다.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — 레이아웃 엔진(기본값 `'dot'`).
- **`opts.inlineImages`** — [아래](#inlineimages)를 참조하세요.
- **던지는 오류**: 레이아웃 또는 렌더링 실패에는 `RenderError`, dot-engine 버그에는
  `InternalError`, 잘못된 인수(등록되지 않은 엔진 또는 형식 포함)에는 `code`가 있는
  `TypeError`를 던집니다. [오류와 예외](/ko/guide/errors)를 참조하세요.

`opts.engine`은 `renderSvg`의 `engine` 매개변수와 대응하며, `format`은 `renderSvg`가
노출하지 않는 축입니다(`renderSvg`는 `'svg'`로 고정되어 있습니다).
[다른 형식으로 렌더링](/ko/guide/render-formats)과, `OutputFormat` 유니온 전체와
`RenderOptions` 구조는 [참고 자료](/reference/)를 참조하세요.

#### `inlineImages`

`RenderOptions.inlineImages`(기본값 `false`)는 외부 이미지를 원시
`xlink:href="src"` 그대로 내보내는 대신 `data:` URI로 인라인합니다. 위의
`setImageResolver`로 리졸버를 등록하지 않으면 효과가 없고, SVG가 아닌 형식에도
효과가 없습니다. 설정하지 않으면 출력은 이 옵션이 생기기 전과 바이트 단위로
동일합니다.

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

브라우저에서 `fetch`로, Node에서 파일 시스템으로 해석하는 방법을 포함한 전체
안내는 [이미지 다루기](/ko/guide/images)를 참조하세요.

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

`render`의 비동기 짝입니다. 같은 형식과 `engine`/`inlineImages` 옵션에 더해 호출별
비동기 이미지 훅과 글꼴 미리 가져오기를 제공합니다. 각 이미지 훅은 서로 다른
`src`마다 최대 한 번 실행되며, throw나 reject는 조회 실패로 처리됩니다. `src`는 DOT
텍스트에서 오므로, 이를 가져오거나 읽는 훅은 받아들일 대상을 허용 목록으로
제한해야 합니다. 마크업
형식의 출력은 정화되지 않은 마크업입니다. README의 "Security" 절을 참조하세요.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

`g`를 레이아웃하고 xdot로 렌더링한 뒤, 타입이 지정된 평탄한 그리기 연산 배열을
반환합니다. 노드 모양, 텍스트 스팬, 색, 글꼴이 판별 유니온 값으로 들어 있으며
(`switch`에서 `op.kind`로 좁힙니다), SVG나 xdot의 문자열 인코딩을 다루지 않고
사용자 지정 캔버스/WebGL/PDF 렌더러에 공급하기 위한 것입니다. `opts.engine`의
기본값은 `DEFAULT_DRAW_ENGINE`(`'dot'`)입니다.

- **던지는 오류**: 중간 xdot 출력을 다시 파싱하지 못하면 `ParseError`(dot-engine
  버그이며 실제로는 기대되지 않음), 레이아웃/렌더링 실패에는 `RenderError`, 그 밖의
  dot-engine 버그에는 `InternalError`, 잘못된 인수에는 `code`가 있는 `TypeError`를
  던집니다. [오류와 예외](/ko/guide/errors)를 참조하세요.

연산 종류 목록과 캔버스 예제는 [xdot으로 직접 렌더링](/ko/guide/xdot-drawops)을,
`XdotOp` 유니온 전체와 `Xdot`/`XdotColor` 구조는 [타입](/ko/guide/types) /
[참고 자료](/reference/)를 참조하세요.

## `@knowvah/dot-engine/topfish`

전부 보여 주기에는 너무 큰 그래프를 위한 뷰입니다. 한 노드 주변은 상세하게 남기고,
먼 노드는 더 적은 항목으로 합칩니다. Graphviz의 뷰어 Smyrna에 있는 위상 어안을 포팅한
것입니다. 위치가 필요하므로, 먼저 그래프를 레이아웃하거나
[`readGraph`](#readgraph)로 저장된 위치를 읽으세요. 숫자만 다루며 파서도 레이아웃도
불러오지 않으므로 웹 워커에 적합합니다.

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

그래프를 한 번 준비해 두면, `focus`가 어떤 노드든 그 주변의 뷰를 0, 0 모서리에서부터
`size`를 채우도록 크기를 맞춰 돌려줍니다. 노드 150,000개를 준비하는 데 약 1초가 걸리고,
각 focus는 10분의 1초보다 훨씬 짧습니다.

- **항목**은 노드 하나이거나 여러 노드를 합친 것입니다. `ids`, `counts`,
  `representatives`, `positions`(x, 그다음 y)는 항목마다 원소가 하나씩입니다. 이름, 담고
  있는 노드 수, 그 노드 중 하나, 위치입니다.
- **`ids`는** 한 `Fisheye`의 모든 뷰에서 같은 노드들을 같은 번호로 부르므로, 한 초점에서
  다음 초점으로 항목을 따라갈 수 있습니다.
- **`itemOf`는** 노드마다 원소가 하나씩이며, 그 노드의 항목이 `ids`에서 차지하는
  자리입니다.
- **`edges`는** `ids`의 자리 쌍입니다. 각 쌍은 한 번만 나오며, 항목에서 자기 자신으로
  가는 것은 없습니다.
- **`fineNodes`는** 초점 주변에서 합치지 않고 남기는 노드의 대략적인 수이고,
  **`coarsening`은** 한 단계 거칠어질 때마다 몇 배 많은 노드를 담당하는지,
  **`distortion`은** 항목을 고르게 퍼뜨리는 강도입니다. **`dist2Limit`는** 에지 세 개가
  아니라 최대 두 개 떨어진 노드만 합칩니다.
- **배열은 호출자의 것입니다.** 뷰마다 새 배열이 있으며 워커가 transfer할 수 있습니다.
  `createFisheye`는 입력에서 필요한 것을 복사합니다.
- **같은 입력은 같은 뷰를 냅니다.** Smyrna의 뷰와는 다를 수 있는데, Smyrna 자체의 뷰도
  실행할 때마다 다릅니다. [알려진 차이](/ko/divergences#a17-topological-fisheye)를
  참조하세요.
- **던지는 오류**: 타입이 잘못된 인수에는 `TypeError` `ERR_INVALID_ARG_TYPE`, 노드가 없는
  인덱스, 유한하지 않은 위치, 범위를 벗어난 옵션이나 크기에는 `RangeError`
  `ERR_OUT_OF_RANGE`를 던집니다.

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
