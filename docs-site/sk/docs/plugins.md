---
description: Zobrazujte kresby na svojom webe, v aplikácii alebo v editore
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Výber pluginu

Väčšina nástrojov na tvorbu webov a editorov má plugin, ktorý kreslí DOT pomocou dot-engine.
Graf napíšete do bloku kódu a čitatelia vidia kresbu.

| Používate | Nainštalujte |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Iný nástroj s markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid alebo obyčajné HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | rozšírenie `knowvah.dot-vscode` |
| [Akýkoľvek web, pre veľmi veľký graf](#large-graphs) | `@knowvah/dot-explorer` |
| [Nič z toho](#library) | samotný `@knowvah/dot-engine` |

Balíky z npm potrebujú pri sebe `@knowvah/dot-engine`, takže nainštalujte oba. Možnosti
a pomoc nájdete na stránke každého pluginu.

V pluginoch pre weby sa kresba vytvára jedným z dvoch spôsobov:

- **Počas zostavovania webu.** Stránka potom obsahuje hotové SVG a čitatelia nenačítavajú žiadny
  skript. Toto robia pluginy pre VitePress, Docusaurus, Eleventy a markdown-it, pokiaľ to
  nezmeníte.
- **V prehliadači.** Takto funguje komponent pre React a webový komponent. Zvoľte tento spôsob
  pre grafy, ktoré sa menia, kým je stránka otvorená.

DOT od niekoho iného môže obsahovať odkazy a obrázky. Skôr než ho zobrazíte, prečítajte si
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

Do svojej témy pridajte `import '@knowvah/vitepress-plugin-dot/style.css'`. Teraz sa bloky kódu,
ktoré sa začínajú na ` ```dot `, kreslia.
[Viac o tomto plugine](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Do `src/css/custom.css` pridajte `@import '@knowvah/docusaurus-plugin-dot/style.css';`.
[Viac o tomto plugine](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Potrebujete Eleventy 2 alebo novší.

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

Skopírujte `@knowvah/eleventy-plugin-dot/style.css` na svoj web a odkážte naň v šablóne stránky.
[Viac o tomto plugine](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Iný nástroj s markdown-it {#markdown-it}

Pre každý program, ktorý umožňuje pridávať pluginy do markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Viac o tomto plugine](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Kresba sa vytvára v prehliadači; na serveri je komponent prázdny.
[Viac o tomto komponente](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Webový komponent {#web-component}

`<dot-diagram>` funguje v obyčajnom HTML a v každom frameworku, ktorý povoľuje vlastné prvky,
napríklad Angular, Svelte a Solid.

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

Text grafu musí byť zakódovaný, ako tu.
[Viac o tomto komponente](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Zobrazuje kresbu vedľa súboru `.dot` alebo `.gv`, kým píšete, a kreslí bloky `dot`
v náhľade Markdownu. Pre veľké grafy má prehliadač, ktorý posúva, približuje a vyhľadáva.
Graphviz nepotrebujete. Získate ho z
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode)
alebo z [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) pre editory ako
VSCodium.
[Viac o tomto rozšírení](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Veľmi veľké grafy {#large-graphs}

Kresba s tisíckami uzlov je priveľká na to, aby sa dala čítať ako obrázok. `<dot-explorer>`
umožňuje čitateľom pohybovať sa po nej, približovať a vyhľadávať. Potrebuje prehliadač
s WebGL2.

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

Uzly v súbore potrebujú pozície, ktoré pridáte raz, pred zverejnením.
[Príručka pre weby](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
hovorí ako a obsahuje postup pre každý druh webu.

## Samotná knižnica {#library}

`@knowvah/dot-engine` použite priamo, keď sa nehodí žiadny plugin:

- vytvárate grafy v kóde alebo ich meníte pred nakreslením
- namiesto kresby potrebujete pozície, JSON alebo iný [formát](./formats)
- píšete vlastný plugin

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Pokračujte stránkou [Začíname](/sk/guide/getting-started) alebo
[Použitie v prehliadači](/sk/guide/browser).
