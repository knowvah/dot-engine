---
description: Mostre desenhos no seu site, no seu aplicativo ou no seu editor
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Escolher um plugin

A maioria das ferramentas para sites e editores tem um plugin que desenha DOT com o dot-engine.
Você escreve o grafo em um bloco de código, e os leitores veem o desenho.

| Você usa | Instale |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Outra ferramenta com markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid ou HTML puro](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | a extensão `knowvah.dot-vscode` |
| [Qualquer site, para um grafo muito grande](#large-graphs) | `@knowvah/dot-explorer` |
| [Nenhum destes](#library) | o próprio `@knowvah/dot-engine` |

Os pacotes npm precisam de `@knowvah/dot-engine` junto deles, portanto instale os dois. As
opções e a ajuda estão na página de cada plugin.

Nos plugins para sites, um desenho é feito de uma de duas maneiras:

- **Durante a construção do site.** A página então contém um SVG pronto, e os leitores não
  carregam nenhum script. É isso que os plugins para VitePress, Docusaurus, Eleventy e
  markdown-it fazem, a não ser que você mude.
- **No navegador.** O componente React e o componente web funcionam assim. Escolha essa opção
  para grafos que mudam enquanto a página está aberta.

DOT vindo de outra pessoa pode conter links e imagens. Leia as
[notas sobre segurança](https://github.com/knowvah/dot-engine#security) antes de mostrá-lo.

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

Adicione `import '@knowvah/vitepress-plugin-dot/style.css'` ao seu tema. Agora os blocos de
código que começam com ` ```dot ` são desenhados.
[Mais sobre este plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Adicione `@import '@knowvah/docusaurus-plugin-dot/style.css';` a `src/css/custom.css`.
[Mais sobre este plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Você precisa do Eleventy 2 ou posterior.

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

Copie `@knowvah/eleventy-plugin-dot/style.css` para o seu site e faça o link para ele no modelo
de página.
[Mais sobre este plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Outra ferramenta com markdown-it {#markdown-it}

Para qualquer programa que permita adicionar plugins ao markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Mais sobre este plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

O desenho é feito no navegador; no servidor, o componente fica vazio.
[Mais sobre este componente](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Componente web {#web-component}

`<dot-diagram>` funciona em HTML puro e em todo framework que permita elementos personalizados,
como Angular, Svelte e Solid.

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

O texto do grafo precisa ser codificado, como aqui.
[Mais sobre este componente](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Ela mostra o desenho ao lado de um arquivo `.dot` ou `.gv` enquanto você digita, e desenha os
blocos `dot` na visualização do Markdown. Para grafos grandes, tem um visualizador que desloca,
amplia e pesquisa. Você não precisa do Graphviz. Obtenha-a no
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode), ou no
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) para editores como o VSCodium.
[Mais sobre esta extensão](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Grafos muito grandes {#large-graphs}

Um desenho com milhares de nós é grande demais para ser lido como uma imagem. `<dot-explorer>`
permite que os leitores se movam por ele, ampliem e pesquisem. Ele precisa de um navegador com
WebGL2.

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

Os nós do arquivo precisam de posições, que você acrescenta uma vez, antes de publicar.
[O guia para sites](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
diz como, e tem os passos para cada tipo de site.

## A própria biblioteca {#library}

Use `@knowvah/dot-engine` diretamente quando nenhum plugin servir:

- você cria grafos em código, ou os modifica antes de serem desenhados
- você precisa de posições, JSON ou outro [formato](./formats) em vez de um desenho
- você escreve um plugin próprio

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Continue com [Primeiros passos](/pt-br/guide/getting-started), ou
[Uso no navegador](/pt-br/guide/browser).
