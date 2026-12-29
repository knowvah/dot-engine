---
description: Muutke sõlmed ja servad klõpsatavaks
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lingid ja kohtspikrid

Sõlmed, servad, klastrid ja kogu joonis võivad olla lingid ning näidata teksti, kui kursor
on nende kohal.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Brauser järgib neid linke ainult siis, kui SVG on lehe osa või avatud eraldi. Elemendis
`<img>` need ei tee midagi; kasutage seal [pildikaarti](./image-maps).

Link kirjutatakse SVG-sse muutmata kujul, ka selline, mis algab tekstiga `javascript:`. Kui
graaf tuleb kelleltki teiselt, puhastage SVG enne selle näitamist. `renderSvgInto`
[teeb seda ise](/et/guide/browser).

## URL ja href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Ühe ja sama asja kaks nime. Kui mõlemad on olemas, loeb `href`. Aadressis on `\N` sõlme nimi
ning `\T` ja `\H` serva kaks otsa.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Serval on link joonel ja kõigil selle siltidel.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Tekst, mis ilmub, kui kursor peatub millegi kohal. See töötab ka ilma lingita. Link, millel
pole atribuuti `tooltip`, näitab silti.

Teie enda lehel on täiteta sõlmel kohtspikker ainult tema tekstil ja
kontuuril. Täitke see määranguga [`style=filled`](./fills) või lisage lehele see CSS:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Kus link avaneb. `_blank` on uus vahekaart. Ilma lingita see ei tee midagi.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Serva osad {#edge-parts}

Serval on neli osa, millest igaüks võib olla link: joon, selle silt ja sildid selle kahes
otsas. See, mida te mõne osa jaoks ei määra, tuleb atribuutidest `URL`, `tooltip` ja
`target`.

### Joon {#edgeurl}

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

### Silt {#labelurl}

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

### Pea {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Need on [`headlabel`](./edge-labels#headlabel) jaoks. Ilma selleta pole millelegi klõpsata.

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

### Saba {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Sama atribuudi `taillabel` jaoks.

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
