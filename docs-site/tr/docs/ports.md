---
description: Bir kenarı bir yanda ya da bir alanda başlatın veya bitirin
sourceHash: fb0639b8e0d01d3d0a0931e07b363538283ff5d666d03faee7c0275787c0270c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kenarların düğüme değdiği yer

Bir kenar bir düğümün merkezine yönelir ve kenarlığında durur. Bunun yerine onu bir yana, bir
[kaydın](./records) alanına ya da bir [tablonun](./html-table-looks#table-port) hücresine
yönlendirebilirsiniz.

```dot sample
digraph {
  a [shape=record, label="<x> x|<y> y"]
  a:x -> b:n
  a:y:e -> b:e
}
```

## node:port ve node:side {#syntax-port}

<KeywordFacts ids="syntax:port syntax:compass-point" />

Yeri düğümün adından sonra iki nokta üst üste ile yazın:

- **`a:e`**, bir yan: üst, sağ, alt ve sol için `n`, `e`, `s` ve `w`, köşeler için de
  `ne`, `se`, `sw` ve `nw`.
- **`a:x`**, bir alan ya da hücre; orada taşıdığı adla.
- **`a:x:e`**, bir alanın ya da hücrenin bir yanı.

```dot sample
digraph {
  node [shape=box]
  a:s -> b:n
  a:e -> c:ne
  a:w -> b:w
}
```

İki işaret daha bir yanın yerini tutar. `c` merkezdir. Varsayılan olan `_` ile kenar, bir
alanın en yakın boş yanına ya da düğümün merkezine gider.

Çizimi [`rankdir`](./direction) ile döndürdüğünüzde bir yan yerini korur: `n` her zaman
üsttür. Böyle bir port yoksa bir uyarı verilir ve kenar düğüme gider.

[`splines=ortho`](./routing#splines) ile kenarlar portlara ve yanlara gitmez.

## headport ve tailport {#headport}

<KeywordFacts ids="attribute:headport attribute:tailport type:portPos" />

Aynısının öznitelik biçimi: `headport` kenarın bittiği, `tailport` başladığı yerdir. Bir
kerede birçok kenarın yanını ayarlamak için bunları kullanın.

```dot sample
digraph {
  edge [headport=w, tailport=e]
  a -> b
  a -> c
}
```

Düğüm olmadan bir alan ve bir yan `headport="x:e"` olur. Bir kenarda ikisi de varsa
`headport`, adın ardından yazılan yana üstün gelir.

## headclip ve tailclip {#headclip}

<KeywordFacts ids="attribute:headclip attribute:tailclip" />

`false` ile kenar kenarlıkta kesilmez, düğümün merkezine kadar devam eder.

```dot sample
digraph {
  node [shape=circle, label=""]
  a -> b [headclip=false]
  c -> d [tailclip=false]
}
```

Bir yan seçtiğiniz uçta bir şey yapmaz.
