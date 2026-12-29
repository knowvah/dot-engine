---
description: サイト、アプリ、エディターで図を表示します
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# プラグインを選ぶ

Web サイトやエディター向けのほとんどのツールには、dot-engine で DOT を描く
プラグインがあります。コードブロックにグラフを書くと、読者には図が
表示されます。

| 使うもの | インストールするもの |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [markdown-it を使う別のツール](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React、Next.js](#react) | `@knowvah/dot-react` |
| [Angular、Svelte、Solid、素の HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | 拡張機能 `knowvah.dot-vscode` |
| [任意の Web サイトで、非常に大きなグラフ](#large-graphs) | `@knowvah/dot-explorer` |
| [どれにも当てはまらない](#library) | `@knowvah/dot-engine` 本体 |

npm パッケージは `@knowvah/dot-engine` も一緒に必要なので、両方をインストール
してください。オプションとヘルプは各プラグインのページにあります。

Web サイト向けのプラグインでは、図は次の 2 つの方法のどちらかで作られます。

- **サイトのビルド中。** ページには完成した SVG が含まれ、読者はスクリプトを
  読み込みません。VitePress、Docusaurus、Eleventy、markdown-it のプラグインは、
  設定を変えない限りこの方法です。
- **ブラウザー内。** React コンポーネントと Web コンポーネントはこの方法
  です。ページを開いている間に変化するグラフには、こちらを選んでください。

他人の DOT にはリンクや画像が含まれることがあります。表示する前に
[セキュリティに関する注意](https://github.com/knowvah/dot-engine#security)
を読んでください。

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

テーマに `import '@knowvah/vitepress-plugin-dot/style.css'` を追加します。
これで、` ```dot ` で始まるコードブロックが描かれます。
[このプラグインの詳細](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

`src/css/custom.css` に
`@import '@knowvah/docusaurus-plugin-dot/style.css';` を追加します。
[このプラグインの詳細](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Eleventy 2 以降が必要です。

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

`@knowvah/eleventy-plugin-dot/style.css` を自分のサイトにコピーし、ページ
テンプレートでリンクします。
[このプラグインの詳細](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## markdown-it を使う別のツール {#markdown-it}

markdown-it にプラグインを追加できるプログラムすべてが対象です。

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[このプラグインの詳細](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

図はブラウザーで作られます。サーバー上では、コンポーネントは空です。
[このコンポーネントの詳細](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Web コンポーネント {#web-component}

`<dot-diagram>` は素の HTML と、Angular、Svelte、Solid など、カスタム要素を
使えるすべてのフレームワークで動きます。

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

グラフのテキストは、ここのようにエンコードする必要があります。
[このコンポーネントの詳細](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

入力中に `.dot` や `.gv` ファイルの横に図を表示し、Markdown プレビューの
`dot` ブロックを描きます。大きなグラフ向けに、移動、拡大縮小、検索ができる
ビューアーがあります。Graphviz は必要ありません。
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode)
から入手するか、VSCodium などのエディターでは
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) から入手して
ください。
[この拡張機能の詳細](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## 非常に大きなグラフ {#large-graphs}

数千のノードを持つ図は、画像として読むには大きすぎます。`<dot-explorer>` を
使うと、読者は図の中を移動し、拡大縮小し、検索できます。WebGL2 に対応した
ブラウザーが必要です。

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

ファイル内のノードには位置が必要で、公開する前に一度だけ追加します。
[Web サイト向けのガイド](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
に、その方法と、サイトの種類ごとの手順があります。

## ライブラリ本体 {#library}

合うプラグインがない場合は、`@knowvah/dot-engine` を直接使います。

- コードでグラフを作るか、描かれる前に変更する
- 図の代わりに、位置、JSON、または別の [形式](./formats) が必要
- 自分でプラグインを書く

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

続けて [はじめに](/ja/guide/getting-started) か
[ブラウザーでの利用](/ja/guide/browser) を読んでください。
