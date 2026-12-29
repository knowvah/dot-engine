---
description: Ukazujte kresby na svém webu, ve své aplikaci nebo ve svém editoru
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Výběr pluginu

Většina nástrojů pro weby a editory má plugin, který kreslí DOT pomocí dot-engine. Graf
napíšete do bloku kódu a čtenáři vidí kresbu.

| Používáte | Nainstalujte |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Jiný nástroj s markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid nebo obyčejné HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | rozšíření `knowvah.dot-vscode` |
| [Jakýkoli web, pro velmi velký graf](#large-graphs) | `@knowvah/dot-explorer` |
| [Nic z toho](#library) | samotný `@knowvah/dot-engine` |

Balíčky npm potřebují vedle sebe `@knowvah/dot-engine`, nainstalujte tedy oba. Volby a
nápověda jsou na stránce každého pluginu.

V pluginech pro weby vzniká kresba jedním ze dvou způsobů:

- **Při sestavení webu.** Stránka pak obsahuje hotové SVG a čtenáři nenačítají žádný skript.
  Tak to dělají pluginy pro VitePress, Docusaurus, Eleventy a markdown-it, pokud to
  nezměníte.
- **V prohlížeči.** Tak funguje komponenta pro React a webová komponenta. Zvolte tento
  způsob pro grafy, které se mění, zatímco je stránka otevřená.

DOT od někoho jiného může obsahovat odkazy a obrázky. Než ho zobrazíte, přečtěte si
[poznámky k bezpečnosti](https://github.com/knowvah/dot-engine#security).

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

Přidejte `import '@knowvah/vitepress-plugin-dot/style.css'` do svého motivu. Nyní se bloky
kódu, které začínají na ` ```dot `, kreslí.
[Více o tomto pluginu](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Přidejte `@import '@knowvah/docusaurus-plugin-dot/style.css';` do `src/css/custom.css`.
[Více o tomto pluginu](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Potřebujete Eleventy 2 nebo novější.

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

Zkopírujte `@knowvah/eleventy-plugin-dot/style.css` na svůj web a odkažte na něj v šabloně
stránky.
[Více o tomto pluginu](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Jiný nástroj s markdown-it {#markdown-it}

Pro jakýkoli program, který umožňuje přidávat pluginy do markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Více o tomto pluginu](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Kresba vzniká v prohlížeči; na serveru je komponenta prázdná.
[Více o této komponentě](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Webová komponenta {#web-component}

`<dot-diagram>` funguje v obyčejném HTML a v každém frameworku, který dovoluje vlastní
prvky, například v Angular, Svelte a Solid.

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

Text grafu musí být zakódovaný, jako zde.
[Více o této komponentě](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Ukazuje kresbu vedle souboru `.dot` nebo `.gv`, zatímco píšete, a kreslí bloky `dot` v
náhledu Markdownu. Pro velké grafy má prohlížeč, který umí posun, přiblížení a vyhledávání.
Graphviz nepotřebujete. Získáte ho z
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode), nebo
z [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) pro editory jako VSCodium.
[Více o tomto rozšíření](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Velmi velké grafy {#large-graphs}

Kresba s tisíci uzly je na čtení jako obrázek příliš velká. `<dot-explorer>` čtenářům
umožňuje se v ní pohybovat, přibližovat ji a prohledávat. Potřebuje prohlížeč s WebGL2.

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

Uzly v souboru potřebují pozice, které přidáte jednou, před zveřejněním.
[Příručka pro weby](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
říká jak a uvádí kroky pro každý druh webu.

## Samotná knihovna {#library}

`@knowvah/dot-engine` použijte přímo, když se žádný plugin nehodí:

- vytváříte grafy v kódu, nebo je měníte před nakreslením
- potřebujete místo kresby pozice, JSON nebo jiný [formát](./formats)
- píšete vlastní plugin

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Pokračujte částí [Začínáme](/cs/guide/getting-started), nebo
[Použití v prohlížeči](/cs/guide/browser).
