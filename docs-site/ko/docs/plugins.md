---
description: 사이트, 앱, 편집기에서 그림을 보여 줍니다
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 플러그인 고르기

웹사이트와 편집기용 도구 대부분에는 dot-engine으로 DOT를 그리는
플러그인이 있습니다. 코드 블록에 그래프를 쓰면 독자는 그림을 봅니다.

| 사용하는 것 | 설치할 것 |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [markdown-it을 쓰는 다른 도구](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid 또는 일반 HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | 확장 `knowvah.dot-vscode` |
| [아무 웹사이트에서, 아주 큰 그래프](#large-graphs) | `@knowvah/dot-explorer` |
| [해당 없음](#library) | `@knowvah/dot-engine` 자체 |

npm 패키지에는 `@knowvah/dot-engine`이 함께 필요하므로 둘 다 설치하세요.
옵션과 도움말은 각 플러그인의 페이지에 있습니다.

웹사이트용 플러그인에서 그림은 두 가지 방식 가운데 하나로 만들어집니다:

- **사이트를 빌드할 때.** 그러면 페이지에는 완성된 SVG가 담기고, 독자는
  스크립트를 불러오지 않습니다. VitePress, Docusaurus, Eleventy,
  markdown-it용 플러그인은 설정을 바꾸지 않으면 이렇게 동작합니다.
- **브라우저에서.** React 컴포넌트와 웹 컴포넌트가 이렇게 동작합니다.
  페이지가 열려 있는 동안 바뀌는 그래프에는 이 방식을 고르세요.

다른 사람이 만든 DOT에는 링크와 그림이 들어 있을 수 있습니다. 보여 주기
전에
[보안에 관한 주의 사항](https://github.com/knowvah/dot-engine#security)을
읽어 보세요.

## VitePress {#vitepress}

```bash
npm i -D @knowvah/vitepress-plugin-dot @knowvah/dot-engine
```

```ts
// .vitepress/config.ts
import { defineConfig } from 'vitepress';
import { withDot } from '@knowvah/vitepress-plugin-dot';

export default withDot(defineConfig({ title: 'My docs' }));
```

테마에 `import '@knowvah/vitepress-plugin-dot/style.css'`를 추가하세요.
이제 ` ```dot `으로 시작하는 코드 블록이 그려집니다.
[이 플러그인에 대해 더 보기](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

## Docusaurus {#docusaurus}

```bash
npm i -D @knowvah/docusaurus-plugin-dot @knowvah/dot-engine
```

```ts
// docusaurus.config.ts
import remarkDot from '@knowvah/docusaurus-plugin-dot';

export default {
  presets: [['classic', { docs: { remarkPlugins: [remarkDot] } }]],
};
```

`src/css/custom.css`에
`@import '@knowvah/docusaurus-plugin-dot/style.css';`를 추가하세요.
[이 플러그인에 대해 더 보기](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Eleventy 2 이상이 필요합니다.

```bash
npm i -D @knowvah/eleventy-plugin-dot @knowvah/dot-engine
```

```js
// eleventy.config.js
import eleventyPluginDot from '@knowvah/eleventy-plugin-dot';

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(eleventyPluginDot);
}
```

`@knowvah/eleventy-plugin-dot/style.css`를 사이트에 복사하고 페이지
템플릿에서 연결하세요.
[이 플러그인에 대해 더 보기](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## markdown-it을 쓰는 다른 도구 {#markdown-it}

markdown-it에 플러그인을 추가할 수 있는 모든 프로그램용입니다.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[이 플러그인에 대해 더 보기](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

## React {#react}

```bash
npm i @knowvah/dot-react @knowvah/dot-engine
```

```tsx
import { DotDiagram } from '@knowvah/dot-react';
import '@knowvah/dot-react/style.css';

const steps = 'digraph { write -> test }';
export const Steps = () => <DotDiagram dot={steps} />;
```

그림은 브라우저에서 만들어집니다. 서버에서는 컴포넌트가 비어 있습니다.
[이 컴포넌트에 대해 더 보기](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## 웹 컴포넌트 {#web-component}

`<dot-diagram>`은 일반 HTML과, Angular, Svelte, Solid처럼 사용자 정의
요소를 허용하는 모든 프레임워크에서 동작합니다.

```bash
npm i @knowvah/dot-core @knowvah/dot-engine
```

```js
import { defineDotDiagram } from '@knowvah/dot-core/element';

defineDotDiagram();
const graph = encodeURIComponent('digraph { write -> test }');
const diagram = document.createElement('dot-diagram');
diagram.setAttribute('graph', graph);
document.body.append(diagram);
```

그래프의 텍스트는 여기서처럼 인코딩해야 합니다.
[이 컴포넌트에 대해 더 보기](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

입력하는 동안 `.dot` 또는 `.gv` 파일 옆에 그림을 보여 주고, Markdown
미리 보기에서 `dot` 블록을 그립니다. 큰 그래프를 위해 이동, 확대/축소,
검색이 되는 뷰어도 있습니다. Graphviz는 필요하지 않습니다.
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode)에서
받거나, VSCodium 같은 편집기에서는
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode)에서 받으세요.
[이 확장에 대해 더 보기](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## 아주 큰 그래프 {#large-graphs}

노드가 수천 개인 그림은 한 장의 그림으로 읽기에는 너무 큽니다.
`<dot-explorer>`를 쓰면 독자가 그림 안을 이동하고, 확대/축소하고, 검색할
수 있습니다. WebGL2를 지원하는 브라우저가 필요합니다.

```bash
npm i @knowvah/dot-explorer @knowvah/dot-engine
```

```html
<script type="module">
  import { defineDotExplorer } from '@knowvah/dot-explorer/element';
  defineDotExplorer();
</script>
<dot-explorer src="/network.gv" style="height: 600px"></dot-explorer>
```

파일의 노드에는 위치가 있어야 하며, 게시하기 전에 한 번 더해 둡니다.
[웹사이트용 안내서](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)에
방법이 있고, 사이트 종류별 절차도 있습니다.

## 라이브러리 자체 {#library}

맞는 플러그인이 없으면 `@knowvah/dot-engine`을 직접 사용하세요:

- 코드에서 그래프를 만들거나, 그리기 전에 바꾸는 경우
- 그림 대신 위치, JSON, 또는 다른 [형식](./formats)이 필요한 경우
- 직접 플러그인을 작성하는 경우

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

[시작하기](/ko/guide/getting-started) 또는
[브라우저에서 사용하기](/ko/guide/browser)로 이어 가세요.
