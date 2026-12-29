---
description: Sayfanızdaki SVG'ye stil verin
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS ve kimlikler

SVG, bir web sayfası gibi öğelerden oluşur. Onu sayfanıza koyarsanız CSS ile stil
verebilir ve bir betikten her düğüme ulaşabilirsiniz.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Olağan çıktıdır. Her düğüm, kenar ve küme; bir `id`, bir `class` ve bir `<title>` taşıyan
bir gruptur:

```dot sample
digraph {
  a -> b
}
```

```html
<g id="node1" class="node">
<title>a</title>
<ellipse … />
<text …>a</text>
</g>
```

Başlık, düğümün adıdır. Bir kenar için `a->b` olur. Tarayıcılar onu ipucu olarak gösterir.
SVG'nin nasıl elde edileceği [Diğer biçimlere işleme](/tr/guide/render-formats)
sayfasındadır.

## id {#id}

<KeywordFacts ids="attribute:id" />

`node1` yerine kendi `id` değerinizdir. Her birini bir sayfada yalnızca bir kez kullanın.
Grafa verilen bir `id`, sizin ayarlamadığınız tüm kimliklerin önüne de gelir; böylece bir
sayfadaki iki çizim birbirine karışmaz.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

CSS için, aralarında boşluk bulunan bir veya daha fazla sınıf. Bunlar `node`, `edge`,
`cluster` veya `graph` sınıfına eklenir.

```dot sample
digraph {
  a [class="done"]
  b [class="open urgent"]
  a -> b
}
```

```css
.node.done ellipse { fill: palegreen; }
.node.urgent text { font-weight: bold; }
```

Bir düğümün boyutu CSS devreye girmeden önce sabitlenir, bu yüzden CSS ile metni
büyütmeyin.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

Tek başına açılan bir SVG dosyası için bir CSS dosyasının adresidir. Bir sayfada ise
sayfanın CSS'ini kullanın.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

`<svg>` öğesinin kendisinin `id` değeridir. İçindeki kimlikler olduğu gibi kalır.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
