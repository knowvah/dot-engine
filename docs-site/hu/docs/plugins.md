---
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
description: Jelenítsen meg rajzokat a webhelyén, az alkalmazásában vagy a szerkesztőjében
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Bővítmény választása

A webhelyekhez és szerkesztőkhöz készült eszközök többségének van olyan bővítménye, amely a
dot-engine segítségével rajzolja ki a DOT-ot. Ön egy kódblokkba írja a gráfot, az olvasók pedig
a rajzot látják.

| Amit használ | Telepítse |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Más, markdown-it alapú eszköz](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid vagy sima HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | a `knowvah.dot-vscode` bővítmény |
| [Bármely webhely, nagyon nagy gráfhoz](#large-graphs) | `@knowvah/dot-explorer` |
| [Ezek egyike sem](#library) | maga a `@knowvah/dot-engine` |

Az npm-csomagok mellé a `@knowvah/dot-engine` is szükséges, ezért telepítse mindkettőt. A
beállítások és a súgó az egyes bővítmények oldalán találhatók.

A webhelyekhez készült bővítményekben a rajz kétféleképpen készülhet:

- **A webhely építése közben.** Az oldal ekkor kész SVG-t tartalmaz, és az olvasók nem töltenek
  be szkriptet. A VitePress, a Docusaurus, az Eleventy és a markdown-it bővítményei ezt teszik,
  hacsak meg nem változtatja.
- **A böngészőben.** A React komponens és a webkomponens így működik. Olyan gráfokhoz válassza,
  amelyek az oldal megnyitása közben változnak.

A mástól származó DOT hivatkozásokat és képeket tartalmazhat. Olvassa el a
[biztonsági megjegyzéseket](https://github.com/knowvah/dot-engine#security), mielőtt
megjeleníti.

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

Adja hozzá az `import '@knowvah/vitepress-plugin-dot/style.css'` sort a témájához. Ezután a
` ```dot ` kezdetű kódblokkok kirajzolódnak.
[További információ erről a bővítményről](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Adja hozzá az `@import '@knowvah/docusaurus-plugin-dot/style.css';` sort a
`src/css/custom.css` fájlhoz.
[További információ erről a bővítményről](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Eleventy 2 vagy újabb szükséges.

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

Másolja a `@knowvah/eleventy-plugin-dot/style.css` fájlt a webhelyére, és hivatkozzon rá az
oldalsablonban.
[További információ erről a bővítményről](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Más, markdown-it alapú eszköz {#markdown-it}

Bármely programhoz, amely lehetővé teszi, hogy bővítményeket adjon a markdown-it elemzőhöz.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[További információ erről a bővítményről](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

A rajz a böngészőben készül el; a szerveren a komponens üres.
[További információ erről a komponensről](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Webkomponens {#web-component}

A `<dot-diagram>` sima HTML-ben és minden olyan keretrendszerben működik, amely engedi az egyéni
elemeket, például az Angular, a Svelte és a Solid esetében.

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

A gráf szövegét kódolni kell, ahogy itt is.
[További információ erről a komponensről](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Gépelés közben a `.dot` vagy `.gv` fájl mellett mutatja a rajzot, és a Markdown-előnézetben
kirajzolja a `dot` blokkokat. Nagy gráfokhoz olyan megjelenítője van, amely mozgat, nagyít és
keres. Graphvizre nincs szükség. Beszerezhető a
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode) oldaláról,
vagy az [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) oldaláról az olyan
szerkesztőkhöz, mint a VSCodium.
[További információ erről a bővítményről](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Nagyon nagy gráfok {#large-graphs}

A több ezer csúcsos rajz túl nagy ahhoz, hogy képként olvasható legyen. A `<dot-explorer>`
lehetővé teszi, hogy az olvasók bejárják, nagyítsák és keressenek benne. WebGL2-t támogató
böngésző kell hozzá.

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

A fájlban lévő csúcsoknak pozíció kell, ezt egyszer adja hozzá, a közzététel előtt. A
[webhelyekhez szóló útmutató](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
leírja, hogyan, és megadja a lépéseket minden webhelytípushoz.

## Maga a könyvtár {#library}

Használja közvetlenül a `@knowvah/dot-engine` csomagot, ha egyik bővítmény sem felel meg:

- kódban készít gráfokat, vagy módosítja őket, mielőtt kirajzolódnak
- pozíciókra, JSON-ra vagy más [formátumra](./formats) van szüksége rajz helyett
- saját bővítményt ír

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Folytassa az [Első lépések](/hu/guide/getting-started) vagy a
[Használat böngészőben](/hu/guide/browser) oldallal.
