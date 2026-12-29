---
description: Sýndu teikningar á vefnum þínum, í forritinu þínu eða í ritlinum þínum
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Að velja viðbót

Flest verkfæri fyrir vefi og ritla hafa viðbót sem teiknar DOT með dot-engine. Þú skrifar
grafið í kóðablokk og lesendur sjá teikninguna.

| Þú notar | Settu upp |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Annað verkfæri með markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid eða venjulegt HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | viðbótina `knowvah.dot-vscode` |
| [Hvaða vef sem er, fyrir mjög stórt graf](#large-graphs) | `@knowvah/dot-explorer` |
| [Ekkert af þessu](#library) | sjálft `@knowvah/dot-engine` |

npm-pakkarnir þurfa `@knowvah/dot-engine` við hlið sér, svo settu upp báða. Valkostir og
hjálp eru á síðu hverrar viðbótar.

Í viðbótunum fyrir vefi er teikning búin til á annan af tveimur vegu:

- **Meðan vefurinn er byggður.** Þá geymir síðan tilbúið SVG og lesendur hlaða engri
  skriftu. Þetta gera viðbæturnar fyrir VitePress, Docusaurus, Eleventy og markdown-it nema
  þú breytir því.
- **Í vafranum.** React-íhluturinn og vefeiningin virka þannig. Veldu það fyrir gröf sem
  breytast meðan síðan er opin.

DOT frá öðrum getur innihaldið tengla og myndir. Lestu
[athugasemdirnar um öryggi](https://github.com/knowvah/dot-engine#security) áður en þú
sýnir það.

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

Bættu `import '@knowvah/vitepress-plugin-dot/style.css'` við þemað þitt. Nú eru kóðablokkir
sem byrja á ` ```dot ` teiknaðar.
[Meira um þessa viðbót](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Bættu `@import '@knowvah/docusaurus-plugin-dot/style.css';` við `src/css/custom.css`.
[Meira um þessa viðbót](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Þú þarft Eleventy 2 eða nýrra.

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

Afritaðu `@knowvah/eleventy-plugin-dot/style.css` á vefinn þinn og tengdu það í
síðusniðmátinu.
[Meira um þessa viðbót](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Annað verkfæri með markdown-it {#markdown-it}

Fyrir hvaða forrit sem leyfir þér að bæta viðbótum við markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Meira um þessa viðbót](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Teikningin er búin til í vafranum; á þjóninum er íhluturinn tómur.
[Meira um þennan íhlut](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Vefeining {#web-component}

`<dot-diagram>` virkar í venjulegu HTML og í hverjum ramma sem leyfir sérsniðin einindi,
svo sem Angular, Svelte og Solid.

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

Texti grafsins verður að vera kóðaður, eins og hér.
[Meira um þennan íhlut](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Hún sýnir teikninguna við hlið `.dot`- eða `.gv`-skrár meðan þú skrifar og teiknar
`dot`-blokkirnar í Markdown-forskoðuninni. Fyrir stór gröf hefur hún skoðara sem færir
sýnina til, þysjar og leitar. Þú þarft ekki Graphviz. Sæktu hana á
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode),
eða á [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) fyrir ritla eins og
VSCodium.
[Meira um þessa viðbót](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Mjög stór gröf {#large-graphs}

Teikning með þúsundum hnúta er of stór til að lesa sem mynd. `<dot-explorer>` leyfir
lesendum að fara um hana, þysja og leita. Það þarf vafra með WebGL2.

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

Hnútarnir í skránni þurfa staðsetningar, sem þú bætir við einu sinni, áður en þú birtir.
[Leiðbeiningarnar fyrir vefi](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
segja hvernig og hafa skrefin fyrir hverja gerð vefs.

## Safnið sjálft {#library}

Notaðu `@knowvah/dot-engine` beint þegar engin viðbót hentar:

- þú býrð til gröf í kóða, eða breytir þeim áður en þau eru teiknuð
- þú þarft staðsetningar, JSON eða annað [snið](./formats) í stað teikningar
- þú skrifar þína eigin viðbót

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Haltu áfram með [Fyrstu skref](/is/guide/getting-started), eða
[Notkun í vafra](/is/guide/browser).
