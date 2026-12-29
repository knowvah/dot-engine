---
description: Udělejte z uzlů a hran klikatelné prvky
sourceHash: 7cca036ed81975f78442c29cdf054e8f1ade906525ced57ffb1603b2f3e74bb0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Odkazy a tooltipy

Uzly, hrany, clustery i celá kresba mohou být odkazy a mohou ukazovat text, když je nad nimi
ukazatel.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Prohlížeč tyto odkazy následuje jen tehdy, když je SVG součástí stránky nebo je otevřené
samostatně. V `<img>` nedělají nic; tam použijte [obrázkovou mapu](./image-maps).

Odkaz se do SVG zapisuje tak, jak je, i takový, který začíná na `javascript:`. Pochází-li
graf od někoho jiného, SVG před zobrazením vyčistěte. `renderSvgInto`
[to dělá sám](/cs/guide/browser).

## URL a href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Dva názvy pro totéž. Jsou-li uvedeny oba, platí `href`. V adrese je `\N` název uzlu a `\T` a
`\H` jsou dva konce hrany.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

U hrany je odkaz na čáře a na všech jejích popiscích.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Text, který se objeví, když ukazatel na něčem spočine. Funguje i bez odkazu. Odkaz bez
`tooltip` ukazuje popisek.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Kde se odkaz otevře. `_blank` je nová karta. Bez odkazu nedělá nic.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Části hrany {#edge-parts}

Hrana má čtyři části a každá může být odkazem: čáru, svůj popisek a popisky na obou koncích.
Co pro některou část nenastavíte, vezme se z `URL`, `tooltip` a `target`.

### Čára {#edgeurl}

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

### Popisek {#labelurl}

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

### Hlava {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Tyto atributy patří k [`headlabel`](./edge-labels#headlabel). Bez něj není na co kliknout.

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

### Ocas {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Totéž pro `taillabel`.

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
