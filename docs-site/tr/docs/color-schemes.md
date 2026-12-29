---
description: Birbirine yakışan renkler kullanın
sourceHash: 8b1aa80cdac34f58de386d5dfc31116d454101b233a54484a901caf7ca8970bd
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Renk şemaları

Renk şeması, birbirine yakışacak biçimde seçilmiş bir renk kümesidir. Bir şema seçer ve adlar
yerine sayılar kullanırsınız.

```dot sample
digraph {
  node [colorscheme=set39, style=filled]
  a [fillcolor=1]
  b [fillcolor=3]
  c [fillcolor=5]
  a -> b -> c
}
```

Bunlar, haritalar için yapılmış ColorBrewer şemalarıdır. Adın iki parçası vardır: ailenin adı
ve kaç renk istediğiniz. En azı 3'tür; en çoğu 8, 9, 11 ya da 12'dir, bu da aileye bağlıdır.
Yani `blues3` üç mavi, `blues9` dokuz mavi içerir. Yeterli renk içeren en küçüğünü alın: onun renkleri en kolay ayırt
edilenlerdir.

## colorscheme {#colorscheme}

<KeywordFacts ids="attribute:colorscheme" />

Bir düğümün, kenarın, kümenin ya da grafın bütün renklerinin şeması. Sayıları kullandığınız
yerde ayarlayın: grafta verilirse düğümler ve kenarlar için geçerli olmaz.

```dot sample
digraph {
  node [colorscheme=blues5, style=filled]
  a [fillcolor=2, color=5]
  b [fillcolor="/reds5/2"]
}
```

`/reds5/2` başka bir şemadan tek bir renk alır. `red` gibi adlar sayıların yanında yine
çalışır. Şemada olmayan bir sayı siyah ve bir uyarı verir.

## Tek renk, açıktan koyuya {#blues}

<KeywordFacts ids="color:blues color:greens color:greys color:oranges color:purples color:reds" />

Miktarlar için: ne kadar koyuysa o kadar çok.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "reds" [colorscheme=reds5]
  "purples" [colorscheme=purples5]
  "oranges" [colorscheme=oranges5]
  "greys" [colorscheme=greys5]
  "greens" [colorscheme=greens5]
  "blues" [colorscheme=blues5]
}
```

## İki ya da üç renk, açıktan koyuya {#bugn}

<KeywordFacts ids="color:bugn color:bupu color:gnbu color:orrd color:pubu color:pubugn" />

Bunlar da miktarlar için. Harfler renklerin yerini tutar: `bugn` maviden yeşile, `ylorrd`
sarıdan turuncu üzerinden kırmızıya gider.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "pubugn" [colorscheme=pubugn5]
  "pubu" [colorscheme=pubu5]
  "orrd" [colorscheme=orrd5]
  "gnbu" [colorscheme=gnbu5]
  "bupu" [colorscheme=bupu5]
  "bugn" [colorscheme=bugn5]
}
```

### Bunlardan daha fazlası {#purd}

<KeywordFacts ids="color:purd color:rdpu color:ylgn color:ylgnbu color:ylorbr color:ylorrd" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5"]
  "ylorrd" [colorscheme=ylorrd5]
  "ylorbr" [colorscheme=ylorbr5]
  "ylgnbu" [colorscheme=ylgnbu5]
  "ylgn" [colorscheme=ylgn5]
  "rdpu" [colorscheme=rdpu5]
  "purd" [colorscheme=purd5]
}
```

## Bir renkten ötekine {#brbg}

<KeywordFacts ids="color:brbg color:piyg color:prgn color:puor color:rdbu" />

Olağandan “daha az” ve “daha çok” gibi, bir ortası olan değerler için: ortada açık, iki uçta
koyu.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "rdbu" [colorscheme=rdbu7]
  "puor" [colorscheme=puor7]
  "prgn" [colorscheme=prgn7]
  "piyg" [colorscheme=piyg7]
  "brbg" [colorscheme=brbg7]
}
```

### Bunlardan daha fazlası {#rdgy}

<KeywordFacts ids="color:rdgy color:rdylbu color:rdylgn color:spectral" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7"]
  "spectral" [colorscheme=spectral7]
  "rdylgn" [colorscheme=rdylgn7]
  "rdylbu" [colorscheme=rdylbu7]
  "rdgy" [colorscheme=rdgy7]
}
```

## Farklı şeyler {#accent}

<KeywordFacts ids="color:accent color:dark2 color:paired color:pastel1" />

Bir sırası olmayan gruplar için. `paired` içinde renkler, biri açık biri koyu olmak üzere
ikişer ikişer gelir.

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "pastel1" [colorscheme=pastel18]
  "paired" [colorscheme=paired8]
  "dark2" [colorscheme=dark28]
  "accent" [colorscheme=accent8]
}
```

### Bunlardan daha fazlası {#pastel2}

<KeywordFacts ids="color:pastel2 color:set1 color:set2 color:set3" />

```dot sample
graph {
  rankdir=LR
  node [shape=box, style=striped,
    width=3, fillcolor="1:2:3:4:5:6:7:8"]
  "set3" [colorscheme=set38]
  "set2" [colorscheme=set28]
  "set1" [colorscheme=set18]
  "pastel2" [colorscheme=pastel28]
}
```

Bu ürün, Cynthia Brewer (<http://colorbrewer.org/>) tarafından geliştirilen renk
belirtimlerini ve tasarımlarını içerir. Copyright © 2002 Cynthia Brewer, Mark Harrower ve The
Pennsylvania State University.
