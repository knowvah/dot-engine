---
description: Zeichnungen auf Ihrer Website, in Ihrer App oder in Ihrem Editor zeigen
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ein Plugin wählen

Die meisten Werkzeuge für Websites und Editoren haben ein Plugin, das DOT mit dot-engine
zeichnet. Sie schreiben den Graphen in einen Codeblock, und die Leser sehen die Zeichnung.

| Sie verwenden | Installieren Sie |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Ein anderes Werkzeug mit markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid oder reines HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | die Erweiterung `knowvah.dot-vscode` |
| [Beliebige Website, für einen sehr großen Graphen](#large-graphs) | `@knowvah/dot-explorer` |
| [Nichts davon](#library) | `@knowvah/dot-engine` selbst |

Die npm-Pakete brauchen `@knowvah/dot-engine` neben sich, installieren Sie also beides.
Optionen und Hilfe stehen auf der Seite des jeweiligen Plugins.

Bei den Plugins für Websites entsteht eine Zeichnung auf eine von zwei Arten:

- **Während die Website gebaut wird.** Die Seite enthält dann eine fertige SVG-Ausgabe, und
  die Leser laden kein Skript. Das tun die Plugins für VitePress, Docusaurus, Eleventy und
  markdown-it, solange Sie es nicht ändern.
- **Im Browser.** Die React-Komponente und die Webkomponente arbeiten so. Wählen Sie dies für
  Graphen, die sich ändern, während die Seite geöffnet ist.

DOT von jemand anderem kann Links und Bilder enthalten. Lesen Sie die
[Hinweise zur Sicherheit](https://github.com/knowvah/dot-engine#security), bevor Sie es
zeigen.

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

Fügen Sie `import '@knowvah/vitepress-plugin-dot/style.css'` in Ihr Theme ein. Nun werden
Codeblöcke gezeichnet, die mit ` ```dot ` beginnen.
[Mehr über dieses Plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Fügen Sie `@import '@knowvah/docusaurus-plugin-dot/style.css';` in `src/css/custom.css` ein.
[Mehr über dieses Plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Sie brauchen Eleventy 2 oder neuer.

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

Kopieren Sie `@knowvah/eleventy-plugin-dot/style.css` in Ihre Website und verlinken Sie die
Datei in der Seitenvorlage.
[Mehr über dieses Plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Ein anderes Werkzeug mit markdown-it {#markdown-it}

Für jedes Programm, bei dem Sie markdown-it Plugins hinzufügen können.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Mehr über dieses Plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Die Zeichnung entsteht im Browser; auf dem Server ist die Komponente leer.
[Mehr über diese Komponente](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Webkomponente {#web-component}

`<dot-diagram>` funktioniert in reinem HTML und in jedem Framework, das eigene Elemente
(Custom Elements) zulässt, etwa Angular, Svelte und Solid.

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

Der Text des Graphen muss kodiert sein, wie hier.
[Mehr über diese Komponente](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Die Erweiterung zeigt die Zeichnung neben einer `.dot`- oder `.gv`-Datei, während Sie tippen,
und zeichnet die `dot`-Blöcke in der Markdown-Vorschau. Für große Graphen hat sie eine Ansicht,
die verschiebt, zoomt und sucht. Sie brauchen Graphviz nicht. Sie erhalten sie im
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode) oder bei
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) für Editoren wie VSCodium.
[Mehr über diese Erweiterung](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Sehr große Graphen {#large-graphs}

Eine Zeichnung mit Tausenden von Knoten ist zu groß, um sie als Bild zu lesen.
`<dot-explorer>` lässt die Leser sich darin bewegen, zoomen und suchen. Er braucht einen
Browser mit WebGL2.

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

Die Knoten in der Datei brauchen Positionen, die Sie einmal hinzufügen, bevor Sie
veröffentlichen.
[Der Leitfaden für Websites](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
sagt, wie, und enthält die Schritte für jede Art von Website.

## Die Bibliothek selbst {#library}

Verwenden Sie `@knowvah/dot-engine` direkt, wenn kein Plugin passt:

- Sie erzeugen Graphen im Code oder ändern sie, bevor sie gezeichnet werden
- Sie brauchen Positionen, JSON oder ein anderes [Format](./formats) statt einer Zeichnung
- Sie schreiben ein eigenes Plugin

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Machen Sie weiter mit [Erste Schritte](/de/guide/getting-started) oder
[Im Browser verwenden](/de/guide/browser).
