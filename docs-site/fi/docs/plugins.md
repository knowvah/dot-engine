---
description: Näytä piirrokset sivustollasi, sovelluksessasi tai editorissasi
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Liitännäisen valinta

Useimmille verkkosivustojen ja editorien työkaluille on liitännäinen, joka piirtää DOT-kieltä
dot-enginellä. Kirjoitat graafin koodilohkoon, ja lukijat näkevät piirroksen.

| Käytät | Asenna |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Muu työkalu, jossa on markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid tai pelkkä HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | laajennus `knowvah.dot-vscode` |
| [Mikä tahansa sivusto, hyvin suurelle graafille](#large-graphs) | `@knowvah/dot-explorer` |
| [Ei mikään näistä](#library) | itse `@knowvah/dot-engine` |

npm-paketit tarvitsevat rinnalleen paketin `@knowvah/dot-engine`, joten asenna molemmat.
Asetukset ja ohjeet ovat kunkin liitännäisen sivulla.

Verkkosivustojen liitännäisissä piirros tehdään jommallakummalla kahdesta tavasta:

- **Sivustoa rakennettaessa.** Sivulla on tällöin valmis SVG, eivätkä lukijat lataa
  skriptiä. Näin VitePressin, Docusauruksen, Eleventyn ja markdown-itin liitännäiset tekevät,
  ellet muuta sitä.
- **Selaimessa.** React-komponentti ja verkkokomponentti toimivat näin. Valitse tämä
  graafeille, jotka muuttuvat sivun ollessa auki.

Joltakulta muulta saatu DOT voi sisältää linkkejä ja kuvia. Lue
[tietoturvaohjeet](https://github.com/knowvah/dot-engine#security) ennen kuin näytät sen.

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

Lisää `import '@knowvah/vitepress-plugin-dot/style.css'` teemaasi. Nyt koodilohkot, jotka
alkavat merkinnällä ` ```dot `, piirretään.
[Lisää tästä liitännäisestä](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Lisää `@import '@knowvah/docusaurus-plugin-dot/style.css';` tiedostoon `src/css/custom.css`.
[Lisää tästä liitännäisestä](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Tarvitset Eleventy 2:n tai uudemman.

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

Kopioi `@knowvah/eleventy-plugin-dot/style.css` sivustollesi ja linkitä se sivupohjassa.
[Lisää tästä liitännäisestä](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Muu työkalu, jossa on markdown-it {#markdown-it}

Mille tahansa ohjelmalle, jossa markdown-itiin voi lisätä liitännäisiä.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Lisää tästä liitännäisestä](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Piirros tehdään selaimessa; palvelimella komponentti on tyhjä.
[Lisää tästä komponentista](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Verkkokomponentti {#web-component}

`<dot-diagram>` toimii pelkässä HTML:ssä ja jokaisessa sovelluskehyksessä, joka sallii
mukautetut elementit, kuten Angularissa, Sveltessä ja Solidissa.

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

Graafin teksti on koodattava, kuten tässä.
[Lisää tästä komponentista](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Se näyttää piirroksen `.dot`- tai `.gv`-tiedoston vieressä kirjoittaessasi ja piirtää
`dot`-lohkot Markdown-esikatselussa. Suurille graafeille siinä on katselin, jossa voi
panoroida, zoomata ja hakea. Graphvizia ei tarvita. Hanki se
[Marketplacesta](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode)
tai VSCodiumin kaltaisia editoreja varten
[Open VSX:stä](https://open-vsx.org/extension/knowvah/dot-vscode).
[Lisää tästä laajennuksesta](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Hyvin suuret graafit {#large-graphs}

Piirros, jossa on tuhansia solmuja, on liian suuri luettavaksi kuvana. `<dot-explorer>`
antaa lukijoiden liikkua siinä, zoomata ja hakea. Se tarvitsee selaimen, jossa on WebGL2.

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

Tiedoston solmut tarvitsevat sijainnit, jotka lisäät kerran ennen julkaisemista.
[Ohje verkkosivustoille](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
kertoo, miten, ja siinä on vaiheet jokaiselle sivustotyypille.

## Itse kirjasto {#library}

Käytä pakettia `@knowvah/dot-engine` suoraan, kun mikään liitännäinen ei sovi:

- teet graafeja koodissa tai muutat niitä ennen piirtämistä
- tarvitset piirroksen sijaan sijainnit, JSONin tai muun [tietomuodon](./formats)
- kirjoitat oman liitännäisen

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Jatka sivulle [Aloitus](/fi/guide/getting-started) tai
[Käyttö selaimessa](/fi/guide/browser).
