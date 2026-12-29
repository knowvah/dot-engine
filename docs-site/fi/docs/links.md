---
description: Tee solmuista ja kaarista napsautettavia
sourceHash: 7cca036ed81975f78442c29cdf054e8f1ade906525ced57ffb1603b2f3e74bb0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linkit ja vihjetekstit

Solmut, kaaret, klusterit ja koko piirros voivat olla linkkejä, ja niissä voi näkyä teksti,
kun osoitin on niiden päällä.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Selain seuraa näitä linkkejä vain, jos SVG on osa sivua tai avattu sellaisenaan.
`<img>`-elementissä ne eivät tee mitään; käytä siellä [kuvakarttaa](./image-maps).

Linkki kirjoitetaan SVG:hen sellaisenaan, myös sellainen, joka alkaa merkinnällä
`javascript:`. Jos graafi tulee joltakulta muulta, siivoa SVG ennen kuin näytät sen.
`renderSvgInto` [tekee sen itse](/fi/guide/browser).

## URL ja href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Kaksi nimeä samalle asialle. Jos molemmat ovat mukana, `href` ratkaisee. Osoitteessa `\N` on
solmun nimi, ja `\T` ja `\H` ovat kaaren kaksi päätä.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Kaaressa linkki on viivassa ja kaikissa sen nimiöissä.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Teksti, joka tulee näkyviin, kun osoitin lepää jonkin päällä. Se toimii myös ilman linkkiä.
Linkki, jolla ei ole `tooltip`-attribuuttia, näyttää nimiön.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Mihin linkki avautuu. `_blank` on uusi välilehti. Se ei tee mitään ilman linkkiä.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Kaaren osat {#edge-parts}

Kaaressa on neljä osaa, joista jokainen voi olla linkki: viiva, sen nimiö ja sen kahden pään
nimiöt. Se, mitä et aseta jollekin osalle, tulee attribuuteista `URL`, `tooltip` ja
`target`.

### Viiva {#edgeurl}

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

### Nimiö {#labelurl}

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

### Kärki {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Nämä ovat [`headlabel`](./edge-labels#headlabel)-nimiötä varten. Ilman sitä ei ole mitään
napsautettavaa.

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

### Alku {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Sama `taillabel`-nimiölle.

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
