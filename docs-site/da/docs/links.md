---
description: Gør knuder og kanter klikbare
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Links og værktøjstips

Knuder, kanter, clustere og hele tegningen kan være links og kan vise en tekst, når markøren
er over dem.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

En browser følger kun disse links, hvis SVG'en er en del af siden eller åbnet for sig selv. I
et `<img>` gør de ingenting; brug et [billedkort](./image-maps) dér.

Et link skrives til SVG'en, som det er, også et, der begynder med `javascript:`. Kommer
grafen fra en anden, så rens SVG'en, før du viser den. `renderSvgInto`
[gør det af sig selv](/da/guide/browser).

## URL og href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

To navne for det samme. Er begge der, gælder `href`. I adressen er `\N` knudens navn, og
`\T` og `\H` er de to ender af en kant.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

På en kant sidder linket på stregen og på alle dens etiketter.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Den tekst, der vises, når markøren hviler på noget. Den virker også uden et link. Et link
uden et `tooltip` viser etiketten.

På din egen side har en knude uden udfyldning kun et værktøjstip på sin tekst og sit omrids.
Udfyld den med [`style=filled`](./fills), eller føj denne CSS til siden:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Hvor linket åbnes. `_blank` er en ny fane. Den gør ingenting uden et link.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## En kants dele {#edge-parts}

En kant har fire dele, der hver kan være et link: stregen, dens etiket og etiketterne ved
dens to ender. Det, du ikke angiver for en del, kommer fra `URL`, `tooltip` og `target`.

### Stregen {#edgeurl}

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

### Etiketten {#labelurl}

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

### Hovedet {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Disse er til [`headlabel`](./edge-labels#headlabel). Uden en er der ingenting at klikke på.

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

### Halen {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Det samme for `taillabel`.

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
