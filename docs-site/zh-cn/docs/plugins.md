---
description: 在您的网站、应用或编辑器中显示图形
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# 选择插件

大多数网站和编辑器工具都有用 dot-engine 绘制 DOT 的插件。
您在代码块中写出图，读者看到的是图形。

| 您使用的工具 | 安装 |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [其他使用 markdown-it 的工具](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React、Next.js](#react) | `@knowvah/dot-react` |
| [Angular、Svelte、Solid 或纯 HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | 扩展 `knowvah.dot-vscode` |
| [任意网站，用于超大的图](#large-graphs) | `@knowvah/dot-explorer` |
| [以上都不是](#library) | `@knowvah/dot-engine` 本身 |

这些 npm 包需要同时装有 `@knowvah/dot-engine`，因此请两个都安装。
选项和帮助见各插件自己的页面。

在用于网站的插件中，图形以下面两种方式之一生成：

- **在构建网站时。** 页面中包含已完成的 SVG，读者不加载任何脚本。
  VitePress、Docusaurus、Eleventy 和 markdown-it
  的插件默认这样工作，除非您改变设置。
- **在浏览器中。** React 组件和 Web 组件以这种方式工作。
  如果图在页面打开期间会变化，请选择这种方式。

来自他人的 DOT 可能包含链接和图片。显示之前请阅读
[安全说明](https://github.com/knowvah/dot-engine#security)。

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

在您的主题中加入 `import '@knowvah/vitepress-plugin-dot/style.css'`。
之后以 ` ```dot ` 开头的代码块就会被绘制出来。
[关于此插件的更多信息](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

在 `src/css/custom.css` 中加入
`@import '@knowvah/docusaurus-plugin-dot/style.css';`。
[关于此插件的更多信息](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

需要 Eleventy 2 或更高版本。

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

把 `@knowvah/eleventy-plugin-dot/style.css` 复制到您的网站，
并在页面模板中链接它。
[关于此插件的更多信息](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## 其他使用 markdown-it 的工具 {#markdown-it}

适用于任何允许您向 markdown-it 添加插件的程序。

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[关于此插件的更多信息](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

图形在浏览器中生成；在服务器上，该组件是空的。
[关于此组件的更多信息](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Web 组件 {#web-component}

`<dot-diagram>` 可用于纯 HTML，以及任何允许自定义元素的框架，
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

图的文本必须像这里一样进行编码。
[关于此组件的更多信息](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

它在您输入时把图形显示在 `.dot` 或 `.gv` 文件旁边，并在
Markdown 预览中绘制 `dot` 代码块。对于大型图，它有一个可平移、
缩放和搜索的查看器。您不需要 Graphviz。可从
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode)
获取；VSCodium 等编辑器可从
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) 获取。
[关于此扩展的更多信息](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## 超大的图 {#large-graphs}

有数千个节点的图形太大，无法当作图片阅读。`<dot-explorer>`
让读者可以在其中移动、缩放和搜索。它需要支持 WebGL2 的浏览器。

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

文件中的节点需要有位置，您在发布之前添加一次即可。
[面向网站的指南](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
说明了做法，并给出每类网站的操作步骤。

## 库本身 {#library}

当没有合适的插件时，直接使用 `@knowvah/dot-engine`：

- 您用代码生成图，或在绘制之前修改图
- 您需要位置、JSON 或其他[格式](./formats)，而不是图形
- 您要编写自己的插件

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

接着阅读[快速开始](/zh-cn/guide/getting-started)，
或[在浏览器中使用](/zh-cn/guide/browser)。
