---
description: Zrób z węzłów i krawędzi elementy, które można kliknąć
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linki i dymki

Węzły, krawędzie, klastry i cały rysunek mogą być linkami i mogą pokazywać tekst, gdy
wskaźnik jest nad nimi.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Przeglądarka podąża za tymi linkami tylko wtedy, gdy SVG jest częścią strony albo jest
otwarty samodzielnie. W `<img>` nic nie robią; użyj tam [mapy obrazu](./image-maps).

Link jest zapisywany w SVG bez zmian, także taki, który zaczyna się od `javascript:`. Jeśli
graf pochodzi od kogoś innego, oczyść SVG, zanim go pokażesz. `renderSvgInto`
[robi to sam](/pl/guide/browser).

## URL i href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Dwie nazwy tej samej rzeczy. Jeśli są obie, liczy się `href`. W adresie `\N` to nazwa węzła,
a `\T` i `\H` to dwa końce krawędzi.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Na krawędzi link obejmuje linię i wszystkie jej etykiety.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Tekst, który pojawia się, gdy wskaźnik zatrzyma się na czymś. Działa także bez linku. Link
bez `tooltip` pokazuje etykietę.

Na własnej stronie węzeł bez wypełnienia ma dymek tylko na swoim tekście i obrysie.
Wypełnij go za pomocą [`style=filled`](./fills) albo dodaj do strony ten CSS:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Gdzie otwiera się link. `_blank` to nowa karta. Bez linku nic nie robi.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Części krawędzi {#edge-parts}

Krawędź ma cztery części, z których każda może być linkiem: linię, jej etykietę i etykiety
na obu końcach. To, czego nie ustawisz dla części, pochodzi z `URL`, `tooltip` i `target`.

### Linia {#edgeurl}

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

### Etykieta {#labelurl}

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

### Głowa {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Te atrybuty dotyczą [`headlabel`](./edge-labels#headlabel). Bez niej nie ma w co kliknąć.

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

### Ogon {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

To samo dla `taillabel`.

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
