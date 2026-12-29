---
description: Afișați desene pe site, în aplicație sau în editor
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Alegerea unui plugin

Majoritatea instrumentelor pentru site-uri web și editoare au un plugin care desenează DOT cu
dot-engine. Scrieți graful într-un bloc de cod, iar cititorii văd desenul.

| Folosiți | Instalați |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Alt instrument cu markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid sau HTML simplu](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | extensia `knowvah.dot-vscode` |
| [Orice site web, pentru un graf foarte mare](#large-graphs) | `@knowvah/dot-explorer` |
| [Niciunul dintre acestea](#library) | `@knowvah/dot-engine` însuși |

Pachetele npm au nevoie de `@knowvah/dot-engine` alături de ele, deci instalați-le pe ambele.
Opțiunile și ajutorul sunt pe pagina fiecărui plugin.

În pluginurile pentru site-uri web, un desen este creat în unul din două moduri:

- **În timp ce site-ul este construit.** Pagina conține atunci un SVG finit, iar cititorii nu
  încarcă niciun script. Așa fac pluginurile pentru VitePress, Docusaurus, Eleventy și
  markdown-it, dacă nu schimbați asta.
- **În browser.** Componenta React și componenta web funcționează așa. Alegeți acest mod pentru
  grafuri care se schimbă cât timp pagina este deschisă.

DOT de la altcineva poate conține linkuri și imagini. Citiți
[notele despre securitate](https://github.com/knowvah/dot-engine#security) înainte de a-l
afișa.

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

Adăugați `import '@knowvah/vitepress-plugin-dot/style.css'` în tema dumneavoastră. Acum
blocurile de cod care încep cu ` ```dot ` sunt desenate.
[Mai multe despre acest plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Adăugați `@import '@knowvah/docusaurus-plugin-dot/style.css';` în `src/css/custom.css`.
[Mai multe despre acest plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Aveți nevoie de Eleventy 2 sau mai nou.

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

Copiați `@knowvah/eleventy-plugin-dot/style.css` în site-ul dumneavoastră și adăugați un link
către el în șablonul de pagină.
[Mai multe despre acest plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Alt instrument cu markdown-it {#markdown-it}

Pentru orice program care vă permite să adăugați pluginuri la markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Mai multe despre acest plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Desenul este creat în browser; pe server, componenta este goală.
[Mai multe despre această componentă](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Componentă web {#web-component}

`<dot-diagram>` funcționează în HTML simplu și în orice framework care permite elemente
personalizate, cum ar fi Angular, Svelte și Solid.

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

Textul grafului trebuie codificat, ca aici.
[Mai multe despre această componentă](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Arată desenul lângă un fișier `.dot` sau `.gv` în timp ce scrieți și desenează blocurile `dot`
în previzualizarea Markdown. Pentru grafuri mari are un vizualizator care deplasează imaginea,
mărește și caută. Nu aveți nevoie de Graphviz. Îl obțineți din
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode) sau de la
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) pentru editoare precum VSCodium.
[Mai multe despre această extensie](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Grafuri foarte mari {#large-graphs}

Un desen cu mii de noduri este prea mare pentru a fi citit ca o imagine. `<dot-explorer>` le
permite cititorilor să se deplaseze prin el, să mărească și să caute. Are nevoie de un browser
cu WebGL2.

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

Nodurile din fișier au nevoie de poziții, pe care le adăugați o singură dată, înainte de a
publica.
[Ghidul pentru site-uri web](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
spune cum și are pașii pentru fiecare fel de site.

## Biblioteca însăși {#library}

Folosiți direct `@knowvah/dot-engine` când niciun plugin nu se potrivește:

- creați grafuri în cod sau le modificați înainte de a fi desenate
- aveți nevoie de poziții, JSON sau alt [format](./formats) în loc de un desen
- scrieți un plugin propriu

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Continuați cu [Primii pași](/ro/guide/getting-started) sau
[Utilizare în browser](/ro/guide/browser).
