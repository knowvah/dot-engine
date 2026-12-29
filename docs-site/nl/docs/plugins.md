---
description: Toon tekeningen op uw site, in uw app of in uw editor
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Een plugin kiezen

De meeste hulpmiddelen voor websites en editors hebben een plugin die DOT met dot-engine
tekent. U schrijft de graaf in een codeblok, en lezers zien de tekening.

| U gebruikt | Installeer |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Een ander hulpmiddel met markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid of gewone HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | de extensie `knowvah.dot-vscode` |
| [Elke website, voor een zeer grote graaf](#large-graphs) | `@knowvah/dot-explorer` |
| [Geen van deze](#library) | `@knowvah/dot-engine` zelf |

De npm-pakketten hebben `@knowvah/dot-engine` ernaast nodig, dus installeer beide. Opties en
hulp staan op de pagina van elke plugin.

In de plugins voor websites wordt een tekening op een van twee manieren gemaakt:

- **Terwijl de site wordt gebouwd.** De pagina bevat dan een kant-en-klare SVG, en lezers laden
  geen script. Dit doen de plugins voor VitePress, Docusaurus, Eleventy en markdown-it, tenzij
  u dat verandert.
- **In de browser.** De React-component en de webcomponent werken zo. Kies dit voor grafen die
  veranderen terwijl de pagina open is.

DOT van iemand anders kan links en afbeeldingen bevatten. Lees de
[opmerkingen over beveiliging](https://github.com/knowvah/dot-engine#security) voordat u het
toont.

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

Voeg `import '@knowvah/vitepress-plugin-dot/style.css'` toe aan uw thema. Nu worden
codeblokken die met ` ```dot ` beginnen, getekend.
[Meer over deze plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Voeg `@import '@knowvah/docusaurus-plugin-dot/style.css';` toe aan `src/css/custom.css`.
[Meer over deze plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

U hebt Eleventy 2 of later nodig.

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

Kopieer `@knowvah/eleventy-plugin-dot/style.css` naar uw site en link het in de
paginasjabloon.
[Meer over deze plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Een ander hulpmiddel met markdown-it {#markdown-it}

Voor elk programma waarin u plugins aan markdown-it kunt toevoegen.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Meer over deze plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

De tekening wordt in de browser gemaakt; op de server is de component leeg.
[Meer over deze component](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Webcomponent {#web-component}

`<dot-diagram>` werkt in gewone HTML en in elk framework dat aangepaste elementen toestaat,
zoals Angular, Svelte en Solid.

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

De tekst van de graaf moet gecodeerd zijn, zoals hier.
[Meer over deze component](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Het toont de tekening naast een bestand `.dot` of `.gv` terwijl u typt, en tekent de
`dot`-blokken in het Markdown-voorbeeld. Voor grote grafen heeft het een viewer die
verschuift, zoomt en zoekt. U hebt Graphviz niet nodig. Haal het uit de
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode), of uit
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) voor editors zoals VSCodium.
[Meer over deze extensie](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Zeer grote grafen {#large-graphs}

Een tekening met duizenden knopen is te groot om als afbeelding te lezen. Met `<dot-explorer>`
kunnen lezers er doorheen bewegen, zoomen en zoeken. Het heeft een browser met WebGL2 nodig.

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

De knopen in het bestand hebben posities nodig, die u één keer toevoegt, voordat u publiceert.
[De gids voor websites](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
zegt hoe, en heeft de stappen voor elk soort site.

## De bibliotheek zelf {#library}

Gebruik `@knowvah/dot-engine` rechtstreeks wanneer geen plugin past:

- u maakt grafen in code, of verandert ze voordat ze worden getekend
- u hebt posities, JSON of een ander [formaat](./formats) nodig in plaats van een tekening
- u schrijft een eigen plugin

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Ga verder met [Aan de slag](/nl/guide/getting-started), of [In de browser](/nl/guide/browser).
