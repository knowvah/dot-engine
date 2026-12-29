---
description: Bir etikete formül yazın
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# LaTeX formülleri

Etiketler LaTeX biçiminde formüller içerebilir. Bu, dot-engine'in bir eklemesidir:
Graphviz formülün metnini çizer veya bir hata bildirir.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Kendi sayfanızda ayrıca `@knowvah/dot-engine-mathjax` paketine ihtiyacınız vardır. Kılavuz
[onun nasıl ekleneceğini](/tr/guide/api#setmathrenderer) anlatır. Paket olmadan etiket
"Install a math renderer" olur.

Hatalı bir formül "Invalid LaTeX" olarak görünür. Hata iletisi neyin yanlış olduğunu
söyler.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

`latex` ile etiketin tamamı tek bir formüldür. Düğümlerin, kenarların, kümelerin ve grafın
etiketlerinde ve bir kenarın uçlarındaki etiketlerde çalışır.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Sözcükler değişken olarak çizilir. Metni `\text{…}` içine koyun.
- Boyut ve renk [`fontsize`](./fonts#fontsize) ile [`fontcolor`](./fonts#fontcolor)
  özniteliklerinden gelir. Yazı tipi her zaman formüllerinkidir.
- `\N` yine [düğümün adıdır](./labels#syntax-escape-n), `\n` de yeni bir satır başlatır,
  ama yalnızca ardından harf gelmiyorsa: `\nu` bir Yunan harfidir.
- Kayıtlarda ve HTML benzeri etiketlerde hiçbir şey yapmaz ve bir uyarı verir.

## Birkaç satırlık formüller {#lines}

Satırları `aligned` gibi bir ortama koyun. Her `&`, satırların hizalandığı bir yerdir ve
`\\` sonraki satırı başlatır.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

Bir LaTeX belgesinden tek bir formülü, çevresindeki `\begin{…}` ve `\end{…}` ile birlikte
kopyalayın: onlar olmadan `&` bir hatadır. `\documentclass`, `\usepackage` ve
`\begin{document}` satırlarını almayın. Bir etiket bir formül tutar, bir belge değil.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Bir [HTML benzeri etiket](./html-text) içinde, metnin yanında veya bir tablo hücresinde
yer alan formül.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

Boyut ve renk, çevresindeki [`FONT`](./html-text#font) öğesinden gelir. `<` için `&lt;`,
`&` için `&amp;` yazın. `\sum` gibi büyük işaretler, bir metin satırına sığsınlar diye
burada daha küçüktür.
