---
description: Affichez des dessins sur votre site, dans votre application ou dans votre éditeur
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Choisir un plugin

La plupart des outils pour sites web et des éditeurs ont un plugin qui dessine du DOT avec
dot-engine. Vous écrivez le graphe dans un bloc de code, et les lecteurs voient le dessin.

| Vous utilisez | Installez |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Un autre outil avec markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid ou HTML simple](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | l’extension `knowvah.dot-vscode` |
| [N’importe quel site web, pour un très grand graphe](#large-graphs) | `@knowvah/dot-explorer` |
| [Aucun de ceux-ci](#library) | `@knowvah/dot-engine` lui-même |

Les paquets npm ont besoin de `@knowvah/dot-engine` à côté d’eux ; installez donc les deux. Les
options et l’aide sont sur la page de chaque plugin.

Dans les plugins pour sites web, un dessin est produit de l’une de deux façons :

- **Pendant la construction du site.** La page contient alors un SVG terminé, et les lecteurs ne
  chargent aucun script. C’est ce que font les plugins pour VitePress, Docusaurus, Eleventy et
  markdown-it, sauf si vous changez ce comportement.
- **Dans le navigateur.** Le composant React et le composant web fonctionnent ainsi.
  Choisissez-le pour des graphes qui changent pendant que la page est ouverte.

Le DOT venant de quelqu’un d’autre peut contenir des liens et des images. Lisez les
[notes sur la sécurité](https://github.com/knowvah/dot-engine#security) avant de l’afficher.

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

Ajoutez `import '@knowvah/vitepress-plugin-dot/style.css'` à votre thème. Les blocs de code qui
commencent par ` ```dot ` sont désormais dessinés.
[En savoir plus sur ce plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Ajoutez `@import '@knowvah/docusaurus-plugin-dot/style.css';` à `src/css/custom.css`.
[En savoir plus sur ce plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Il vous faut Eleventy 2 ou une version plus récente.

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

Copiez `@knowvah/eleventy-plugin-dot/style.css` sur votre site et liez-le dans le gabarit de
page.
[En savoir plus sur ce plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Un autre outil avec markdown-it {#markdown-it}

Pour tout programme qui vous permet d’ajouter des plugins à markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[En savoir plus sur ce plugin](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Le dessin est produit dans le navigateur ; sur le serveur, le composant est vide.
[En savoir plus sur ce composant](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Composant web {#web-component}

`<dot-diagram>` fonctionne en HTML simple et dans tout framework qui autorise les éléments
personnalisés, comme Angular, Svelte et Solid.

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

Le texte du graphe doit être encodé, comme ici.
[En savoir plus sur ce composant](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Elle affiche le dessin à côté d’un fichier `.dot` ou `.gv` pendant que vous tapez, et dessine
les blocs `dot` dans l’aperçu Markdown. Pour les grands graphes, elle a une visionneuse qui
déplace la vue, zoome et recherche. Vous n’avez pas besoin de Graphviz. Procurez-vous-la sur le
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode),
ou sur [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) pour des éditeurs comme
VSCodium.
[En savoir plus sur cette extension](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Très grands graphes {#large-graphs}

Un dessin avec des milliers de nœuds est trop grand pour être lu comme une image.
`<dot-explorer>` permet aux lecteurs de s’y déplacer, de zoomer et de rechercher. Il a besoin
d’un navigateur avec WebGL2.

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

Les nœuds du fichier ont besoin de positions, que vous ajoutez une seule fois, avant de publier.
[Le guide pour les sites web](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
explique comment, et donne les étapes pour chaque type de site.

## La bibliothèque elle-même {#library}

Utilisez directement `@knowvah/dot-engine` quand aucun plugin ne convient :

- vous créez des graphes dans le code, ou les modifiez avant qu’ils soient dessinés
- vous avez besoin de positions, de JSON ou d’un autre [format](./formats) au lieu d’un dessin
- vous écrivez votre propre plugin

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Poursuivez avec [Premiers pas](/fr/guide/getting-started), ou
[Utilisation dans le navigateur](/fr/guide/browser).
