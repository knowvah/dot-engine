---
description: Mostra disegni nel tuo sito, nella tua app o nel tuo editor
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Scegliere un plugin

La maggior parte degli strumenti per siti web ed editor ha un plugin che disegna DOT con
dot-engine. Scrivi il grafo in un blocco di codice, e chi legge vede il disegno.

| Tu usi | Installa |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Un altro strumento con markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid o HTML semplice](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | l'estensione `knowvah.dot-vscode` |
| [Qualsiasi sito web, per un grafo molto grande](#large-graphs) | `@knowvah/dot-explorer` |
| [Nessuno di questi](#library) | `@knowvah/dot-engine` stesso |

I pacchetti npm richiedono `@knowvah/dot-engine` accanto a sé, quindi installa entrambi.
Opzioni e aiuto sono nella pagina di ciascun plugin.

Nei plugin per siti web, un disegno viene realizzato in uno di due modi:

- **Durante la creazione del sito.** La pagina contiene allora un SVG finito, e chi legge non
  carica alcuno script. È ciò che fanno i plugin per VitePress, Docusaurus, Eleventy e
  markdown-it, a meno che tu non lo cambi.
- **Nel browser.** Il componente React e il componente web funzionano così. Scegli questo
  modo per i grafi che cambiano mentre la pagina è aperta.

Il DOT scritto da qualcun altro può contenere link e immagini. Leggi le
[note sulla sicurezza](https://github.com/knowvah/dot-engine#security) prima di mostrarlo.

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

Aggiungi `import '@knowvah/vitepress-plugin-dot/style.css'` al tuo tema. Ora i blocchi di
codice che iniziano con ` ```dot ` vengono disegnati.
[Altro su questo plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Aggiungi `@import '@knowvah/docusaurus-plugin-dot/style.css';` a `src/css/custom.css`.
[Altro su questo plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Ti serve Eleventy 2 o successivo.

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

Copia `@knowvah/eleventy-plugin-dot/style.css` nel tuo sito e collegalo nel modello di
pagina.
[Altro su questo plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Un altro strumento con markdown-it {#markdown-it}

Per qualsiasi programma che consenta di aggiungere plugin a markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Altro su questo plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Il disegno viene realizzato nel browser; sul server, il componente è vuoto.
[Altro su questo componente](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Componente web {#web-component}

`<dot-diagram>` funziona in HTML semplice e in ogni framework che consenta gli elementi
personalizzati, come Angular, Svelte e Solid.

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

Il testo del grafo deve essere codificato, come qui.
[Altro su questo componente](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Mostra il disegno accanto a un file `.dot` o `.gv` mentre scrivi, e disegna i blocchi `dot`
nell'anteprima Markdown. Per i grafi grandi ha un visualizzatore che scorre, ingrandisce e
cerca. Non ti serve Graphviz. Scaricalo dal
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode), oppure
da [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) per editor come VSCodium.
[Altro su questa estensione](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Grafi molto grandi {#large-graphs}

Un disegno con migliaia di nodi è troppo grande per essere letto come immagine.
`<dot-explorer>` permette a chi legge di spostarsi al suo interno, ingrandire e cercare.
Richiede un browser con WebGL2.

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

I nodi nel file hanno bisogno di posizioni, che aggiungi una volta, prima di pubblicare.
[La guida per i siti web](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
dice come, e riporta i passi per ogni tipo di sito.

## La libreria stessa {#library}

Usa direttamente `@knowvah/dot-engine` quando nessun plugin è adatto:

- crei grafi nel codice, o li modifichi prima che vengano disegnati
- ti servono posizioni, JSON o un altro [formato](./formats) invece di un disegno
- scrivi un plugin tuo

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Prosegui con [Primi passi](/it/guide/getting-started), o
[Uso nel browser](/it/guide/browser).
