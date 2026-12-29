---
description: Çizimleri sitenizde, uygulamanızda veya düzenleyicinizde gösterin
sourceHash: c4c57fe1a6e32404e18adf294ad5b3664eedcd3763733076eb31446fc5637f06
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Eklenti seçme

Web siteleri ve düzenleyiciler için araçların çoğunda, dot-engine ile DOT çizen bir
eklenti vardır. Grafı bir kod bloğuna yazarsınız, okuyucular da çizimi görür.

| Kullandığınız | Kurun |
|---|---|
| [VitePress](#vitepress) | `@knowvah/vitepress-plugin-dot` |
| [Docusaurus](#docusaurus) | `@knowvah/docusaurus-plugin-dot` |
| [Eleventy](#eleventy) | `@knowvah/eleventy-plugin-dot` |
| [markdown-it kullanan başka bir araç](#markdown-it) | `@knowvah/dot-markdown-it` |
| [React, Next.js](#react) | `@knowvah/dot-react` |
| [Angular, Svelte, Solid veya düz HTML](#web-component) | `@knowvah/dot-core` |
| [VS Code](#vs-code) | `knowvah.dot-vscode` uzantısı |
| [Herhangi bir web sitesi, çok büyük bir graf için](#large-graphs) | `@knowvah/dot-explorer` |
| [Bunların hiçbiri](#library) | `@knowvah/dot-engine`'in kendisi |

npm paketleri yanlarında `@knowvah/dot-engine` paketine ihtiyaç duyar, bu yüzden ikisini
de kurun. Seçenekler ve yardım, her eklentinin sayfasındadır.

Web sitesi eklentilerinde bir çizim iki yoldan biriyle üretilir:

- **Site derlenirken.** Sayfa bu durumda bitmiş bir SVG içerir ve okuyucular hiçbir betik
  yüklemez. Siz değiştirmediğiniz sürece VitePress, Docusaurus, Eleventy ve markdown-it
  eklentileri böyle yapar.
- **Tarayıcıda.** React bileşeni ve web bileşeni bu şekilde çalışır. Sayfa açıkken değişen
  graflar için bunu seçin.

Başkasından gelen DOT, bağlantılar ve resimler içerebilir. Onu göstermeden önce
[güvenlik notlarını](https://github.com/knowvah/dot-engine#security) okuyun.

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

Temanıza `import '@knowvah/vitepress-plugin-dot/style.css'` satırını ekleyin. Artık
` ```dot ` ile başlayan kod blokları çizilir.
[Bu eklenti hakkında daha fazlası](https://github.com/knowvah/dot-plugins/tree/main/packages/vitepress#readme)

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

`src/css/custom.css` dosyasına `@import '@knowvah/docusaurus-plugin-dot/style.css';`
satırını ekleyin.
[Bu eklenti hakkında daha fazlası](https://github.com/knowvah/dot-plugins/tree/main/packages/docusaurus#readme)

## Eleventy {#eleventy}

Eleventy 2 veya daha yeni bir sürüm gerekir.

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

`@knowvah/eleventy-plugin-dot/style.css` dosyasını sitenize kopyalayın ve sayfa şablonunda
ona bağlantı verin.
[Bu eklenti hakkında daha fazlası](https://github.com/knowvah/dot-plugins/tree/main/packages/eleventy#readme)

## markdown-it kullanan başka bir araç {#markdown-it}

markdown-it'e eklenti eklemenize izin veren her program için.

```bash
npm i @knowvah/dot-markdown-it @knowvah/dot-engine
```

```ts
import MarkdownIt from 'markdown-it';
import { dotMarkdown } from '@knowvah/dot-markdown-it';

const md = new MarkdownIt();
dotMarkdown(md);
```

[Bu eklenti hakkında daha fazlası](https://github.com/knowvah/dot-plugins/tree/main/packages/markdown-it#readme)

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

Çizim tarayıcıda üretilir; sunucuda bileşen boştur.
[Bu bileşen hakkında daha fazlası](https://github.com/knowvah/dot-plugins/tree/main/packages/react#readme)

## Web bileşeni {#web-component}

`<dot-diagram>`, düz HTML'de ve Angular, Svelte, Solid gibi özel öğelere izin veren her
çatıda çalışır.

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

Grafın metni, buradaki gibi kodlanmış olmalıdır.
[Bu bileşen hakkında daha fazlası](https://github.com/knowvah/dot-plugins/tree/main/packages/core#readme)

## VS Code {#vs-code}

```bash
code --install-extension knowvah.dot-vscode
```

Siz yazarken çizimi bir `.dot` veya `.gv` dosyasının yanında gösterir ve Markdown
önizlemesindeki `dot` bloklarını çizer. Büyük graflar için kaydırma, yakınlaştırma ve arama
yapan bir görüntüleyicisi vardır. Graphviz'e ihtiyacınız yoktur. Onu
[Marketplace](https://marketplace.visualstudio.com/items?itemName=knowvah.dot-vscode)
üzerinden, VSCodium gibi düzenleyiciler için ise
[Open VSX](https://open-vsx.org/extension/knowvah/dot-vscode) üzerinden edinin.
[Bu uzantı hakkında daha fazlası](https://github.com/knowvah/dot-plugins/tree/main/packages/vscode#readme)

## Çok büyük graflar {#large-graphs}

Binlerce düğümlü bir çizim, resim olarak okunamayacak kadar büyüktür. `<dot-explorer>`
okuyucuların içinde dolaşmasını, yakınlaştırmasını ve arama yapmasını sağlar. WebGL2
destekli bir tarayıcı gerektirir.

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

Dosyadaki düğümlerin konumları olmalıdır; bunları yayımlamadan önce bir kez eklersiniz.
[Web siteleri için kılavuz](https://github.com/knowvah/dot-plugins/blob/main/docs/dot-explorer/websites.md)
bunun nasıl yapılacağını anlatır ve her site türü için adımları verir.

## Kitaplığın kendisi {#library}

Hiçbir eklenti uymadığında `@knowvah/dot-engine` paketini doğrudan kullanın:

- graflar kodda üretiliyor veya çizilmeden önce değiştiriliyorsa
- çizim yerine konumlara, JSON'a veya başka bir [biçime](./formats) ihtiyacınız varsa
- kendi eklentinizi yazıyorsanız

```js
import { renderSvg } from '@knowvah/dot-engine';

const svg = renderSvg('digraph { write -> test }', 'dot');
```

[Başlarken](/tr/guide/getting-started) veya [Tarayıcıda kullanım](/tr/guide/browser)
sayfasıyla devam edin.
