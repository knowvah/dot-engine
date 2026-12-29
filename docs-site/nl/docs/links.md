---
description: Maak knopen en kanten klikbaar
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Links en tooltips

Knopen, kanten, clusters en de hele tekening kunnen links zijn, en kunnen een tekst tonen
wanneer de muisaanwijzer erboven staat.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Een browser volgt deze links alleen als de SVG deel is van de pagina, of op zichzelf wordt
geopend. In een `<img>` doen ze niets; gebruik daar een [image map](./image-maps).

Een link wordt ongewijzigd in de SVG geschreven, ook een link die met `javascript:` begint.
Als de graaf van iemand anders komt, schoon de SVG dan op voordat u hem toont. `renderSvgInto`
[doet dat zelf](/nl/guide/browser).

## URL en href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Twee namen voor hetzelfde. Als beide er zijn, telt `href`. In het adres is `\N` de naam van de
knoop, en zijn `\T` en `\H` de twee uiteinden van een kant.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Op een kant zit de link op de lijn en op al haar labels.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

De tekst die verschijnt wanneer de muisaanwijzer op iets rust. Het werkt ook zonder link. Een
link zonder `tooltip` toont het label.

Op uw eigen pagina heeft een knoop zonder vulling alleen een tooltip op zijn tekst en zijn
omtrek. Vul hem met [`style=filled`](./fills), of voeg deze CSS aan de pagina toe:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Waar de link opent. `_blank` is een nieuw tabblad. Het doet niets zonder link.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Delen van een kant {#edge-parts}

Een kant heeft vier delen die elk een link kunnen zijn: de lijn, haar label, en de labels aan
haar twee uiteinden. Wat u voor een deel niet instelt, komt van `URL`, `tooltip` en `target`.

### De lijn {#edgeurl}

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

### Het label {#labelurl}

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

### De kop {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Deze zijn voor het [`headlabel`](./edge-labels#headlabel). Zonder dat label is er niets om op
te klikken.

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

### De staart {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Hetzelfde voor het `taillabel`.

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
