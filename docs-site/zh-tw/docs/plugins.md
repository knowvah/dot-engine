---
description: 在您的網站、應用程式或編輯器中顯示圖形
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 選擇外掛

大多數網站和編輯器工具都有使用 dot-engine 繪製 DOT 的外掛。
您在程式碼區塊中撰寫圖，讀者看到圖形。

| 您使用 | 安裝 |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [其他使用 markdown-it 的工具](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React、Next.js](#react) | `@knowvah/dot-react` |
| [Angular、Svelte、Solid 或純 HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | 擴充功能 `knowvah.dot-vscode` |
| [任何網站，用於非常大的圖](#large-graphs) | `@knowvah/dot-explorer` |
| [以上皆非](#library) | `@knowvah/dot-engine` 本身 |

這些 npm 套件需要同時安裝 `@knowvah/dot-engine`，所以兩個都要安裝。
選項和說明在各外掛的頁面上。

在網站用的外掛中，圖形以兩種方式之一產生：

- **在建置網站時**。頁面中放的是完成的 SVG，讀者不需載入任何指令稿。
  VitePress、Docusaurus、Eleventy 和 markdown-it 的外掛在您未更改設定時
  就是這樣做的。
- **在瀏覽器中**。React 元件和 Web 元件以這種方式運作。
  頁面開啟時圖會變化的情況，請選擇這種方式。

來自他人的 DOT 可能包含連結和圖片。顯示之前請先閱讀
[安全注意事項](https://github.com/knowvah/dot-engine#security)。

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

在您的佈景主題中加入 `import '@knowvah/vitepress-plugin-dot/style.css'`。
之後以 ` ```dot ` 開頭的程式碼區塊就會繪製成圖。
[更多關於此外掛](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

在 `src/css/custom.css` 中加入 `@import '@knowvah/docusaurus-plugin-dot/style.css';`。
[更多關於此外掛](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

您需要 Eleventy 2 或更新版本。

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

把 `@knowvah/eleventy-plugin-dot/style.css` 複製到您的網站，並在頁面範本中連結它。
[更多關於此外掛](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## 其他使用 markdown-it 的工具 {#markdown-it}

適用於任何可讓您為 markdown-it 加入外掛的程式。

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[更多關於此外掛](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

圖形在瀏覽器中產生；在伺服器端，元件是空的。
[更多關於此元件](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Web 元件 {#web-component}

`<dot-diagram>` 可在純 HTML 以及所有支援自訂元素的框架中使用，
例如 Angular、Svelte 和 Solid。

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

圖的文字必須像這裡一樣經過編碼。
[更多關於此元件](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

它會在您輸入時於 `.dot` 或 `.gv` 檔案旁顯示圖形，
並在 Markdown 預覽中繪製 `dot` 區塊。針對大型圖，
它有可平移、縮放和搜尋的檢視器。您不需要 Graphviz。請從
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode)
取得，或為 VSCodium 之類的編輯器從
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) 取得。
[更多關於此擴充功能](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## 非常大的圖 {#large-graphs}

有數千個節點的圖形太大，無法當作圖片閱讀。`<dot-explorer>`
讓讀者在其中移動、縮放和搜尋。它需要支援 WebGL2 的瀏覽器。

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

檔案中的節點需要有位置，您要在發布之前一次加上。
[網站指南](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
說明作法，並列出各類網站的步驟。

## 函式庫本身 {#library}

沒有合適的外掛時，請直接使用 `@knowvah/dot-engine`：

- 您以程式碼建立圖，或在繪製前修改圖
- 您需要位置、JSON 或其他[格式](./formats)，而不是圖形
- 您要撰寫自己的外掛

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

接著閱讀[快速入門](/zh-tw/guide/getting-started)，
或[在瀏覽器中使用](/zh-tw/guide/browser)。
