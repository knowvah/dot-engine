---
description: Показывайте рисунки на своём сайте, в приложении или в редакторе
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Выбор плагина

Для большинства инструментов, предназначенных для сайтов и редакторов, есть плагин, который
рисует DOT с помощью dot-engine. Вы пишете граф в блоке кода, а читатели видят рисунок.

| Вы используете | Установите |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [Другой инструмент с markdown-it](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid или обычный HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | расширение `knowvah.dot-vscode` |
| [Любой сайт, для очень большого графа](#large-graphs) | `@knowvah/dot-explorer` |
| [Ничего из перечисленного](#library) | сам `@knowvah/dot-engine` |

Пакетам npm нужен рядом `@knowvah/dot-engine`, поэтому устанавливайте оба. Параметры и
справка есть на странице каждого плагина.

В плагинах для сайтов рисунок создаётся одним из двух способов:

- **Во время сборки сайта.** Тогда страница содержит готовый SVG, и читатели не загружают
  никаких скриптов. Так поступают плагины для VitePress, Docusaurus, Eleventy и markdown-it,
  если вы это не изменили.
- **В браузере.** Так работают компонент React и веб-компонент. Выбирайте этот способ для
  графов, которые меняются, пока страница открыта.

DOT от другого человека может содержать ссылки и картинки. Прежде чем показывать его,
прочитайте
[замечания о безопасности](https://github.com/knowvah/dot-engine#security).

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

Добавьте `import '@knowvah/vitepress-plugin-dot/style.css'` в свою тему. Теперь блоки кода,
начинающиеся с ` ```dot `, рисуются.
[Подробнее об этом плагине](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

Добавьте `@import '@knowvah/docusaurus-plugin-dot/style.css';` в `src/css/custom.css`.
[Подробнее об этом плагине](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Нужен Eleventy 2 или новее.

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

Скопируйте `@knowvah/eleventy-plugin-dot/style.css` на свой сайт и подключите его в шаблоне
страницы.
[Подробнее об этом плагине](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## Другой инструмент с markdown-it {#markdown-it}

Для любой программы, которая позволяет добавлять плагины в markdown-it.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Подробнее об этом плагине](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Рисунок создаётся в браузере; на сервере компонент пуст.
[Подробнее об этом компоненте](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Веб-компонент {#web-component}

`<dot-diagram>` работает в обычном HTML и в любом фреймворке, который допускает
пользовательские элементы, например Angular, Svelte и Solid.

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

Текст графа должен быть закодирован, как здесь.
[Подробнее об этом компоненте](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Расширение показывает рисунок рядом с файлом `.dot` или `.gv`, пока вы печатаете, и рисует
блоки `dot` в предварительном просмотре Markdown. Для больших графов есть просмотрщик с
панорамированием, масштабированием и поиском. Graphviz не нужен. Получить расширение можно
в [Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode)
или в [Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) для таких редакторов,
как VSCodium.
[Подробнее об этом расширении](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Очень большие графы {#large-graphs}

Рисунок с тысячами узлов слишком велик, чтобы читать его как картинку. `<dot-explorer>`
позволяет читателям перемещаться по нему, менять масштаб и искать. Ему нужен браузер с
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

Узлам в файле нужны позиции, которые вы добавляете один раз, перед публикацией.
[Руководство для сайтов](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
объясняет как и содержит шаги для каждого вида сайтов.

## Сама библиотека {#library}

Используйте `@knowvah/dot-engine` напрямую, когда ни один плагин не подходит:

- вы создаёте графы в коде или меняете их перед рисованием
- вам нужны позиции, JSON или другой [формат](./formats) вместо рисунка
- вы пишете собственный плагин

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

Дальше читайте [Начало работы](/ru/guide/getting-started) или
[Использование в браузере](/ru/guide/browser).
