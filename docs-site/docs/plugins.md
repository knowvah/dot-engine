---
description: Show drawings on your site, in your app or in your editor
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Choosing a plugin

Most tools for websites and editors have a plugin that draws DOT with dot-engine. You
write the graph in a code block, and readers see the drawing.

| You use | Install |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Another tool with markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid or plain HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | the extension `knowvah.dot-vscode` |
| [Any website, for a very large graph](#large-graphs) | `@knowvah/dot-explorer` |
| [None of these](#library) | `@knowvah/dot-engine` itself |

The npm packages need `@knowvah/dot-engine` next to them, so install both. Options and
help are on the page of each plugin.

In the plugins for websites, a drawing is made in one of two ways:

- **While the site is built.** The page then holds a finished SVG, and readers load no
  script. This is what the plugins for VitePress, Docusaurus, Eleventy and markdown-it do
  unless you change it.
- **In the browser.** The React component and the web component work this way. Choose it
  for graphs that change while the page is open.

DOT from someone else can hold links and pictures. Read the
[notes on security](https://github.com/knowvah/dot-engine#security) before you show it.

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

Add `import '@knowvah/vitepress-plugin-dot/style.css'` to your theme. Now code blocks
that start with ` ```dot ` are drawn.
[More about this plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Add `@import '@knowvah/docusaurus-plugin-dot/style.css';` to `src/css/custom.css`.
[More about this plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

You need Eleventy 2 or later.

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

Copy `@knowvah/eleventy-plugin-dot/style.css` to your site and link it in the layout.
[More about this plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Another tool with markdown-it {#markdown-it}

For any program that lets you add plugins to markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[More about this plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

The drawing is made in the browser; on the server, the component is empty.
[More about this component](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Web component {#web-component}

`<dot-diagram>` works in plain HTML and in every framework that allows custom elements,
such as Angular, Svelte and Solid.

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

The text of the graph must be encoded, as here.
[More about this component](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

It shows the drawing next to a `.dot` or `.gv` file while you type, and draws the `dot`
blocks in the Markdown preview. For large graphs it has a viewer that pans, zooms and
searches. You do not need Graphviz. Get it from the
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode),
or from [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) for editors such as
VSCodium.
[More about this extension](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Very large graphs {#large-graphs}

A drawing with thousands of nodes is too large to read as a picture. `<dot-explorer>`
lets readers move through it, zoom and search. It needs a browser with WebGL2.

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

The nodes in the file need positions, which you add once, before you publish.
[The guide for websites](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
says how, and has the steps for each kind of site.

## The library itself {#library}

Use `@knowvah/dot-engine` directly when no plugin fits:

- you make graphs in code, or change them before they are drawn
- you need positions, JSON or another [format](./formats) instead of a drawing
- you write a plugin of your own

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Go on with [Getting started](/guide/getting-started), or [In the browser](/guide/browser).
