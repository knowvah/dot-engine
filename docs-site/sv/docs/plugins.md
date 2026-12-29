---
description: Visa ritningar på din webbplats, i din app eller i din editor
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Välja en insticksmodul

De flesta verktyg för webbplatser och editorer har en insticksmodul (plugin) som ritar DOT
med dot-engine. Du skriver grafen i ett kodblock, och läsarna ser ritningen.

| Du använder | Installera |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Ett annat verktyg med markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid eller vanlig HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | tillägget `knowvah.dot-vscode` |
| [Vilken webbplats som helst, för en mycket stor graf](#large-graphs) | `@knowvah/dot-explorer` |
| [Inget av dessa](#library) | `@knowvah/dot-engine` självt |

npm-paketen behöver `@knowvah/dot-engine` bredvid sig, så installera båda. Alternativ och
hjälp finns på varje insticksmoduls sida.

I insticksmodulerna för webbplatser skapas en ritning på ett av två sätt:

- **Medan webbplatsen byggs.** Sidan innehåller då en färdig SVG, och läsarna laddar inget
  skript. Det är så insticksmodulerna för VitePress, Docusaurus, Eleventy och markdown-it gör,
  om du inte ändrar det.
- **I webbläsaren.** React-komponenten och webbkomponenten fungerar så här. Välj det för
  grafer som ändras medan sidan är öppen.

DOT från någon annan kan innehålla länkar och bilder. Läs
[anteckningarna om säkerhet](https://github.com/knowvah/dot-engine#security) innan du visar
den.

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

Lägg till `import '@knowvah/vitepress-plugin-dot/style.css'` i ditt tema. Nu ritas kodblock
som börjar med ` ```dot `.
[Mer om den här insticksmodulen](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Lägg till `@import '@knowvah/docusaurus-plugin-dot/style.css';` i `src/css/custom.css`.
[Mer om den här insticksmodulen](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Du behöver Eleventy 2 eller senare.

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

Kopiera `@knowvah/eleventy-plugin-dot/style.css` till din webbplats och länka den i sidmallen.
[Mer om den här insticksmodulen](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Ett annat verktyg med markdown-it {#markdown-it}

För alla program där du kan lägga till insticksmoduler till markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Mer om den här insticksmodulen](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Ritningen skapas i webbläsaren; på servern är komponenten tom.
[Mer om den här komponenten](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Webbkomponent {#web-component}

`<dot-diagram>` fungerar i vanlig HTML och i alla ramverk som tillåter anpassade element, till
exempel Angular, Svelte och Solid.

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

Grafens text måste vara kodad, som här.
[Mer om den här komponenten](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Den visar ritningen bredvid en `.dot`- eller `.gv`-fil medan du skriver, och ritar
`dot`-blocken i förhandsvisningen av Markdown. För stora grafer har den en visare som
panorerar, zoomar och söker. Du behöver inte Graphviz. Hämta den från
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode), eller
från [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) för editorer som
VSCodium.
[Mer om det här tillägget](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Mycket stora grafer {#large-graphs}

En ritning med tusentals noder är för stor för att läsas som en bild. Med `<dot-explorer>` kan
läsarna röra sig genom den, zooma och söka. Den behöver en webbläsare med WebGL2.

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

Noderna i filen behöver positioner, som du lägger till en gång, innan du publicerar.
[Guiden för webbplatser](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
säger hur, och har stegen för varje slags webbplats.

## Själva biblioteket {#library}

Använd `@knowvah/dot-engine` direkt när ingen insticksmodul passar:

- du skapar grafer i kod, eller ändrar dem innan de ritas
- du behöver positioner, JSON eller ett annat [format](./formats) i stället för en ritning
- du skriver en egen insticksmodul

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Fortsätt med [Kom igång](/sv/guide/getting-started), eller
[Använd i webbläsaren](/sv/guide/browser).
