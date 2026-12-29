---
description: Pokazuj rysunki na swojej witrynie, w aplikacji lub w edytorze
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Wybór wtyczki

Większość narzędzi do stron internetowych i edytorów ma wtyczkę, która rysuje DOT za pomocą
dot-engine. Piszesz graf w bloku kodu, a czytelnicy widzą rysunek.

| Używasz | Zainstaluj |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Inne narzędzie z markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid lub zwykły HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | rozszerzenie `knowvah.dot-vscode` |
| [Dowolna witryna, dla bardzo dużego grafu](#large-graphs) | `@knowvah/dot-explorer` |
| [Nic z tego](#library) | sam `@knowvah/dot-engine` |

Pakiety npm wymagają obok siebie `@knowvah/dot-engine`, więc zainstaluj oba. Opcje i pomoc
znajdziesz na stronie każdej wtyczki.

We wtyczkach do stron internetowych rysunek powstaje na jeden z dwóch sposobów:

- **Podczas budowania witryny.** Strona zawiera wtedy gotowy SVG, a czytelnicy nie wczytują
  żadnego skryptu. Tak działają wtyczki do VitePress, Docusaurus, Eleventy i markdown-it,
  chyba że to zmienisz.
- **W przeglądarce.** Tak działają komponent React i komponent webowy. Wybierz ten sposób
  dla grafów, które zmieniają się, gdy strona jest otwarta.

DOT od kogoś innego może zawierać linki i obrazy. Zanim go pokażesz, przeczytaj
[uwagi o bezpieczeństwie](https://github.com/knowvah/dot-engine#security).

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

Dodaj `import '@knowvah/vitepress-plugin-dot/style.css'` do swojego motywu. Od teraz bloki
kodu zaczynające się od ` ```dot ` są rysowane.
[Więcej o tej wtyczce](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Dodaj `@import '@knowvah/docusaurus-plugin-dot/style.css';` do `src/css/custom.css`.
[Więcej o tej wtyczce](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Potrzebujesz Eleventy 2 lub nowszego.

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

Skopiuj `@knowvah/eleventy-plugin-dot/style.css` do swojej witryny i dołącz go w szablonie
strony.
[Więcej o tej wtyczce](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Inne narzędzie z markdown-it {#markdown-it}

Dla każdego programu, który pozwala dodawać wtyczki do markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Więcej o tej wtyczce](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Rysunek powstaje w przeglądarce; na serwerze komponent jest pusty.
[Więcej o tym komponencie](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Komponent webowy {#web-component}

`<dot-diagram>` działa w zwykłym HTML i w każdym frameworku, który pozwala na elementy
niestandardowe, takim jak Angular, Svelte i Solid.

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

Tekst grafu musi być zakodowany, jak tutaj.
[Więcej o tym komponencie](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Pokazuje rysunek obok pliku `.dot` lub `.gv` w trakcie pisania i rysuje bloki `dot` w
podglądzie Markdown. Dla dużych grafów ma przeglądarkę rysunków, która przesuwa, przybliża i
wyszukuje. Nie potrzebujesz Graphviz. Pobierz je z
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode) albo z
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) dla edytorów takich jak
VSCodium.
[Więcej o tym rozszerzeniu](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Bardzo duże grafy {#large-graphs}

Rysunek z tysiącami węzłów jest zbyt duży, żeby czytać go jak obraz. `<dot-explorer>`
pozwala czytelnikom poruszać się po nim, przybliżać i wyszukiwać. Wymaga przeglądarki z
WebGL2.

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

Węzły w pliku potrzebują pozycji, które dodajesz raz, przed publikacją.
[Przewodnik dla stron internetowych](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
mówi, jak to zrobić, i podaje kroki dla każdego rodzaju witryny.

## Sama biblioteka {#library}

Używaj `@knowvah/dot-engine` bezpośrednio, gdy żadna wtyczka nie pasuje:

- tworzysz grafy w kodzie albo zmieniasz je przed narysowaniem
- potrzebujesz pozycji, JSON lub innego [formatu](./formats) zamiast rysunku
- piszesz własną wtyczkę

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Dalsza lektura: [Pierwsze kroki](/pl/guide/getting-started) lub
[Użycie w przeglądarce](/pl/guide/browser).
