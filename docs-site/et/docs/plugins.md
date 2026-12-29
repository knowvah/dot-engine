---
description: Näidake jooniseid oma saidil, rakenduses või redaktoris
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Plugina valimine

Enamikul veebisaitide ja redaktorite tööriistadel on plugin, mis joonistab DOT-i
dot-engine'iga. Te kirjutate graafi koodiplokki ja lugejad näevad joonist.

| Te kasutate | Paigaldage |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Muu tööriist markdown-it-iga](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid või tavaline HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | laiendus `knowvah.dot-vscode` |
| [Suvaline veebisait, väga suure graafi jaoks](#large-graphs) | `@knowvah/dot-explorer` |
| [Ei ükski neist](#library) | `@knowvah/dot-engine` ise |

npm-i paketid vajavad enda kõrvale paketti `@knowvah/dot-engine`, seega paigaldage mõlemad.
Valikud ja abi on iga plugina lehel.

Veebisaitide pluginates tehakse joonis ühel kahest viisist:

- **Saidi ehitamise ajal.** Siis sisaldab leht valmis SVG-d ja lugejad ei laadi ühtki
  skripti. Nii teevad VitePressi, Docusauruse, Eleventy ja markdown-it-i pluginad, kui te
  seda ei muuda.
- **Brauseris.** Nii töötavad Reacti komponent ja veebikomponent. Valige see graafide jaoks,
  mis muutuvad, kui leht on avatud.

Kellegi teise DOT võib sisaldada linke ja pilte. Enne selle näitamist lugege
[turvalisuse märkusi](https://github.com/knowvah/dot-engine#security).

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

Lisage oma teemasse `import '@knowvah/vitepress-plugin-dot/style.css'`. Nüüd joonistatakse
koodiplokid, mis algavad tekstiga ` ```dot `.
[Lähemalt sellest pluginast](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Lisage faili `src/css/custom.css` rida `@import '@knowvah/docusaurus-plugin-dot/style.css';`.
[Lähemalt sellest pluginast](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Vajate Eleventy versiooni 2 või uuemat.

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

Kopeerige `@knowvah/eleventy-plugin-dot/style.css` oma saidile ja linkige see lehe mallis.
[Lähemalt sellest pluginast](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Muu tööriist markdown-it-iga {#markdown-it}

Iga programmi jaoks, mis lubab lisada markdown-it-ile pluginaid.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Lähemalt sellest pluginast](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Joonis tehakse brauseris; serveris on komponent tühi.
[Lähemalt sellest komponendist](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Veebikomponent {#web-component}

`<dot-diagram>` töötab tavalises HTML-is ja igas raamistikus, mis lubab kohandatud elemente,
näiteks Angular, Svelte ja Solid.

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

Graafi tekst peab olema kodeeritud, nagu siin.
[Lähemalt sellest komponendist](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

See näitab joonist faili `.dot` või `.gv` kõrval, kui te tipite, ning joonistab `dot`-plokid
Markdowni eelvaates. Suurte graafide jaoks on sellel vaatur, mis võimaldab nihutada,
suumida ja otsida. Graphvizi te ei vaja. Hankige see
[Marketplace'ist](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode)
või [Open VSX-ist](https://open-vsx.org/extension/knowvah/dot-vscode) sellistele
redaktoritele nagu VSCodium.
[Lähemalt sellest laiendusest](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Väga suured graafid {#large-graphs}

Tuhandete sõlmedega joonis on pildina lugemiseks liiga suur. `<dot-explorer>` laseb lugejatel
selles liikuda, suumida ja otsida. See vajab WebGL2 toega brauserit.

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

Failis olevad sõlmed vajavad asukohti, mille lisate üks kord enne avaldamist.
[Veebisaitide juhend](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
ütleb, kuidas seda teha, ja sisaldab samme iga saiditüübi jaoks.

## Teek ise {#library}

Kasutage `@knowvah/dot-engine` otse, kui ükski plugin ei sobi:

- teete graafe koodis või muudate neid enne joonistamist
- vajate joonise asemel asukohti, JSON-it või muud [vormingut](./formats)
- kirjutate oma plugina

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Jätkake lehega [Alustamine](/et/guide/getting-started) või
[Kasutamine brauseris](/et/guide/browser).
