---
description: Muestra dibujos en tu sitio, en tu aplicación o en tu editor
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Elegir un plugin

La mayoría de las herramientas para sitios web y editores tienen un plugin que dibuja DOT
con dot-engine. Escribes el grafo en un bloque de código, y los lectores ven el dibujo.

| Usas | Instala |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Otra herramienta con markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid o HTML sin más](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | la extensión `knowvah.dot-vscode` |
| [Cualquier sitio web, para un grafo muy grande](#large-graphs) | `@knowvah/dot-explorer` |
| [Ninguno de estos](#library) | el propio `@knowvah/dot-engine` |

Los paquetes de npm necesitan tener `@knowvah/dot-engine` a su lado, así que instala los
dos. Las opciones y la ayuda están en la página de cada plugin.

En los plugins para sitios web, un dibujo se crea de una de estas dos maneras:

- **Mientras se compila el sitio.** La página contiene entonces un SVG terminado, y los
  lectores no cargan ningún script. Esto es lo que hacen los plugins para VitePress,
  Docusaurus, Eleventy y markdown-it a menos que lo cambies.
- **En el navegador.** El componente de React y el componente web funcionan así. Elige
  esta manera para grafos que cambian mientras la página está abierta.

El DOT de otra persona puede contener enlaces e imágenes. Lee las
[notas sobre seguridad](https://github.com/knowvah/dot-engine#security) antes de
mostrarlo.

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

Añade `import '@knowvah/vitepress-plugin-dot/style.css'` a tu tema. Ahora se dibujan los
bloques de código que empiezan por ` ```dot `.
[Más sobre este plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Añade `@import '@knowvah/docusaurus-plugin-dot/style.css';` a `src/css/custom.css`. [Más
sobre este
plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Necesitas Eleventy 2 o posterior.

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

Copia `@knowvah/eleventy-plugin-dot/style.css` en tu sitio y enlázalo en el diseño de
página. [Más sobre este
plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Otra herramienta con markdown-it {#markdown-it}

Para cualquier programa que te permita añadir plugins a markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Más sobre este
plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

El dibujo se crea en el navegador; en el servidor, el componente está vacío. [Más sobre
este componente](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Componente web {#web-component}

`<dot-diagram>` funciona en HTML sin más y en cualquier framework que admita elementos
personalizados, como Angular, Svelte y Solid.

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

El texto del grafo debe ir codificado, como aquí. [Más sobre este
componente](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Muestra el dibujo junto a un archivo `.dot` o `.gv` mientras escribes, y dibuja los
bloques `dot` en la vista previa de Markdown. Para grafos grandes tiene un visor que se
desplaza, hace zoom y busca. No necesitas Graphviz. Consíguela en el
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode), o
en [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) para editores como
VSCodium. [Más sobre esta
extensión](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Grafos muy grandes {#large-graphs}

Un dibujo con miles de nodos es demasiado grande para leerlo como una imagen.
`<dot-explorer>` permite a los lectores recorrerlo, hacer zoom y buscar. Necesita un
navegador con WebGL2.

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

Los nodos del archivo necesitan posiciones, que añades una sola vez, antes de publicar.
[La guía para sitios
web](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
explica cómo, y tiene los pasos para cada tipo de sitio.

## La propia biblioteca {#library}

Usa `@knowvah/dot-engine` directamente cuando ningún plugin te sirva:

- creas grafos en código, o los cambias antes de que se dibujen
- necesitas posiciones, JSON u otro [formato](./formats) en lugar de un dibujo
- escribes un plugin propio

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Continúa con [Primeros pasos](/es/guide/getting-started), o
[Uso en el navegador](/es/guide/browser).
