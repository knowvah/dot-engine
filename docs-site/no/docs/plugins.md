---
description: Vis tegninger på nettstedet ditt, i appen din eller i editoren din
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Velge et programtillegg

De fleste verktøy for nettsteder og editorer har et programtillegg (plugin) som tegner DOT med
dot-engine. Du skriver grafen i en kodeblokk, og leserne ser tegningen.

| Du bruker | Installer |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Et annet verktøy med markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid eller vanlig HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | utvidelsen `knowvah.dot-vscode` |
| [Et hvilket som helst nettsted, for en svært stor graf](#large-graphs) | `@knowvah/dot-explorer` |
| [Ingen av disse](#library) | selve `@knowvah/dot-engine` |

npm-pakkene trenger `@knowvah/dot-engine` ved siden av seg, så installer begge. Valg og hjelp
står på siden til hvert programtillegg.

I programtilleggene for nettsteder lages en tegning på én av to måter:

- **Mens nettstedet bygges.** Siden inneholder da en ferdig SVG, og leserne laster ikke noe
  skript. Dette er det programtilleggene for VitePress, Docusaurus, Eleventy og markdown-it
  gjør, med mindre du endrer det.
- **I nettleseren.** React-komponenten og webkomponenten virker slik. Velg det for grafer som
  endres mens siden er åpen.

DOT fra noen andre kan inneholde lenker og bilder. Les
[merknadene om sikkerhet](https://github.com/knowvah/dot-engine#security) før du viser det.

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

Legg til `import '@knowvah/vitepress-plugin-dot/style.css'` i temaet ditt. Nå tegnes
kodeblokker som begynner med ` ```dot `.
[Mer om dette programtillegget](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Legg til `@import '@knowvah/docusaurus-plugin-dot/style.css';` i `src/css/custom.css`.
[Mer om dette programtillegget](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Du trenger Eleventy 2 eller nyere.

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

Kopier `@knowvah/eleventy-plugin-dot/style.css` til nettstedet ditt og lenk til den i
sidemalen.
[Mer om dette programtillegget](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Et annet verktøy med markdown-it {#markdown-it}

For ethvert program som lar deg legge til programtillegg i markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Mer om dette programtillegget](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Tegningen lages i nettleseren; på tjeneren er komponenten tom.
[Mer om denne komponenten](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Webkomponent {#web-component}

`<dot-diagram>` virker i vanlig HTML og i hvert rammeverk som tillater egendefinerte
elementer, som Angular, Svelte og Solid.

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

Teksten i grafen må kodes, som her.
[Mer om denne komponenten](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Den viser tegningen ved siden av en `.dot`- eller `.gv`-fil mens du skriver, og tegner
`dot`-blokkene i forhåndsvisningen av Markdown. For store grafer har den en visning der du kan
panorere, zoome og søke. Du trenger ikke Graphviz. Hent den fra
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode), eller
fra [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) for editorer som VSCodium.
[Mer om denne utvidelsen](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Svært store grafer {#large-graphs}

En tegning med tusenvis av noder er for stor til å leses som et bilde. `<dot-explorer>` lar
leserne bevege seg gjennom den, zoome og søke. Den trenger en nettleser med WebGL2.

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

Nodene i filen trenger posisjoner, som du legger til én gang, før du publiserer.
[Veiledningen for nettsteder](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
forklarer hvordan, og har stegene for hver type nettsted.

## Selve biblioteket {#library}

Bruk `@knowvah/dot-engine` direkte når ingen programtillegg passer:

- du lager grafer i kode, eller endrer dem før de tegnes
- du trenger posisjoner, JSON eller et annet [format](./formats) i stedet for en tegning
- du skriver ditt eget programtillegg

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Gå videre med [Komme i gang](/no/guide/getting-started), eller
[Bruk i nettleseren](/no/guide/browser).
