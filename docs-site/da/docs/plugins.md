---
description: Vis tegninger på dit websted, i din app eller i din editor
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Vælge et plugin

De fleste værktøjer til websteder og editorer har et plugin, der tegner DOT med dot-engine. Du
skriver grafen i en kodeblok, og læserne ser tegningen.

| Du bruger | Installér |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Et andet værktøj med markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid eller almindelig HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | udvidelsen `knowvah.dot-vscode` |
| [Ethvert websted, til en meget stor graf](#large-graphs) | `@knowvah/dot-explorer` |
| [Ingen af disse](#library) | selve `@knowvah/dot-engine` |

npm-pakkerne kræver `@knowvah/dot-engine` ved siden af sig, så installér begge.
Indstillinger og hjælp står på hvert plugins side.

I pluginsene til websteder laves en tegning på en af to måder:

- **Mens webstedet bygges.** Siden indeholder så en færdig SVG, og læserne indlæser intet
  script. Det er det, pluginsene til VitePress, Docusaurus, Eleventy og markdown-it gør,
  medmindre du ændrer det.
- **I browseren.** React-komponenten og webkomponenten virker sådan. Vælg det til grafer,
  der ændrer sig, mens siden er åben.

DOT fra en anden kan indeholde links og billeder. Læs
[noterne om sikkerhed](https://github.com/knowvah/dot-engine#security), før du viser det.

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

Føj `import '@knowvah/vitepress-plugin-dot/style.css'` til dit tema. Nu tegnes kodeblokke,
der begynder med ` ```dot `.
[Mere om dette plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Føj `@import '@knowvah/docusaurus-plugin-dot/style.css';` til `src/css/custom.css`.
[Mere om dette plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Du skal bruge Eleventy 2 eller nyere.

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

Kopiér `@knowvah/eleventy-plugin-dot/style.css` til dit websted, og link til den i
sideskabelonen.
[Mere om dette plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Et andet værktøj med markdown-it {#markdown-it}

Til ethvert program, der lader dig føje plugins til markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Mere om dette plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Tegningen laves i browseren; på serveren er komponenten tom.
[Mere om denne komponent](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Webkomponent {#web-component}

`<dot-diagram>` virker i almindelig HTML og i ethvert framework, der tillader
brugerdefinerede elementer, såsom Angular, Svelte og Solid.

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

Grafens tekst skal kodes, som her.
[Mere om denne komponent](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Den viser tegningen ved siden af en `.dot`- eller `.gv`-fil, mens du skriver, og tegner
`dot`-blokkene i Markdown-forhåndsvisningen. Til store grafer har den en visning, der
panorerer, zoomer og søger. Du behøver ikke Graphviz. Hent den fra
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode) eller
fra [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) til editorer som VSCodium.
[Mere om denne udvidelse](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Meget store grafer {#large-graphs}

En tegning med tusindvis af knuder er for stor til at læse som et billede. `<dot-explorer>`
lader læserne bevæge sig gennem den, zoome og søge. Den kræver en browser med WebGL2.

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

Knuderne i filen skal have positioner, som du føjer til én gang, før du udgiver.
[Guiden til websteder](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
siger hvordan og har trinnene til hver slags websted.

## Selve biblioteket {#library}

Brug `@knowvah/dot-engine` direkte, når intet plugin passer:

- du laver grafer i kode eller ændrer dem, før de tegnes
- du har brug for positioner, JSON eller et andet [format](./formats) i stedet for en tegning
- du skriver dit eget plugin

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Fortsæt med [Kom godt i gang](/da/guide/getting-started) eller
[Brug i browseren](/da/guide/browser).
