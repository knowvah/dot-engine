---
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
description: Tegye kattinthatóvá a csúcsokat és az éleket
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hivatkozások és buboréksúgók

A csúcsok, az élek, a klaszterek és az egész rajz lehet hivatkozás, és megjeleníthet egy
szöveget, amikor az egérmutató fölöttük van.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

A böngésző csak akkor követi ezeket a hivatkozásokat, ha az SVG az oldal része, vagy önmagában
van megnyitva. `<img>` elemben hatástalanok; ott használjon [képtérképet](./image-maps).

A hivatkozás változtatás nélkül íródik az SVG-be, az is, amely `javascript:` kezdetű. Ha a gráf
valaki mástól származik, tisztítsa meg az SVG-t, mielőtt megjeleníti. A `renderSvgInto`
[ezt magától megteszi](/hu/guide/browser).

## URL és href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Két név ugyanarra. Ha mindkettő megvan, a `href` számít. A címben a `\N` a csúcs neve, a `\T` és
a `\H` pedig az él két vége.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Élen a hivatkozás a vonalon és az összes címkéjén van.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Az a szöveg, amely akkor jelenik meg, amikor az egérmutató valamin megpihen. Hivatkozás nélkül
is működik. A `tooltip` nélküli hivatkozás a címkét mutatja.

A saját oldalán a kitöltés nélküli csúcsnak csak a szövegén és a körvonalán van buboréksúgója.
Töltse ki a [`style=filled`](./fills) beállítással, vagy adja hozzá ezt a CSS-t az oldalhoz:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Hol nyílik meg a hivatkozás. A `_blank` új lapot jelent. Hivatkozás nélkül hatástalan.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Egy él részei {#edge-parts}

Az élnek négy része van, amelyek mindegyike lehet hivatkozás: a vonal, a címkéje és a két végén
lévő címkék. Amit egy részhez nem állít be, az az `URL`, a `tooltip` és a `target` értékéből
származik.

### A vonal {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### A címke {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### A fej {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Ezek a [`headlabel`](./edge-labels#headlabel) címkéhez tartoznak. Nélküle nincs mire kattintani.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### A farok {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Ugyanez a `taillabel` címkére.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
