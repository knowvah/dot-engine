---
description: Spravte uzly a hrany klikateľnými
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Odkazy a bubliny

Uzly, hrany, klastre a celá kresba môžu byť odkazmi a môžu zobraziť text, keď je nad nimi
ukazovateľ.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Prehliadač tieto odkazy nasleduje len vtedy, keď je SVG súčasťou stránky alebo sa otvorí
samostatne. V `<img>` nerobia nič; tam použite [obrázkovú mapu](./image-maps).

Odkaz sa do SVG zapíše tak, ako je, aj taký, ktorý sa začína na `javascript:`. Ak graf pochádza
od niekoho iného, SVG pred zobrazením vyčistite. `renderSvgInto`
[to robí sám](/sk/guide/browser).

## URL a href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Dva názvy pre tú istú vec. Ak sú oba, platí `href`. V adrese je `\N` názov uzla a `\T` a `\H`
sú dva konce hrany.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Na hrane je odkaz na čiare a na všetkých jej popiskoch.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Text, ktorý sa objaví, keď ukazovateľ spočinie na niečom. Funguje aj bez odkazu. Odkaz bez
`tooltip` zobrazuje popisok.

Na vašej vlastnej stránke má uzol bez výplne bublinu len na svojom texte a obryse.
Vyplňte ho pomocou [`style=filled`](./fills) alebo do stránky pridajte toto CSS:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Kde sa odkaz otvorí. `_blank` je nová karta. Bez odkazu nerobí nič.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Časti hrany {#edge-parts}

Hrana má štyri časti, z ktorých každá môže byť odkazom: čiaru, svoj popisok a popisky na oboch
koncoch. To, čo pre časť nenastavíte, pochádza z `URL`, `tooltip` a
`target`.

### Čiara {#edgeurl}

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

### Popisok {#labelurl}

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

Sú určené pre [`headlabel`](./edge-labels#headlabel). Bez neho nie je na čo kliknúť.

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

### Chvost {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

To isté pre `taillabel`.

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
