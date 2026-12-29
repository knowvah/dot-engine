---
description: Faceți nodurile și muchiile accesibile cu un clic
sourceHash: 7cca036ed81975f78442c29cdf054e8f1ade906525ced57ffb1603b2f3e74bb0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Linkuri și indicii

Nodurile, muchiile, clusterele și întregul desen pot fi linkuri și pot arăta un text când
cursorul este deasupra lor.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Un browser urmează aceste linkuri doar dacă SVG-ul face parte din pagină sau este deschis de
sine stătător. Într-un `<img>` nu fac nimic; acolo folosiți o
[hartă de imagine](./image-maps).

Un link este scris în SVG așa cum este, chiar și unul care începe cu `javascript:`. Dacă graful
vine de la altcineva, curățați SVG-ul înainte de a-l afișa. `renderSvgInto`
[face asta singur](/ro/guide/browser).

## URL și href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Două nume pentru același lucru. Dacă există amândouă, contează `href`. În adresă, `\N` este
numele nodului, iar `\T` și `\H` sunt cele două capete ale unei muchii.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

La o muchie, linkul este pe linie și pe toate etichetele ei.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Textul care apare când cursorul se oprește pe ceva. Funcționează și fără link. Un link fără
`tooltip` arată eticheta.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Unde se deschide linkul. `_blank` este o filă nouă. Nu face nimic fără un link.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Părțile unei muchii {#edge-parts}

O muchie are patru părți, fiecare putând fi un link: linia, eticheta ei și etichetele de la
cele două capete. Ce nu stabiliți pentru o parte vine din `URL`, `tooltip` și `target`.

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

### Eticheta {#labelurl}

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

### Capul {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Acestea sunt pentru [`headlabel`](./edge-labels#headlabel). Fără unul, nu există nimic pe care
să faceți clic.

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

### Coada {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

La fel pentru `taillabel`.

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
