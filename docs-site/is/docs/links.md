---
description: Gerðu hnúta og leggi smellanlega
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tenglar og ábendingar

Hnútar, leggir, klasar og öll teikningin geta verið tenglar og sýnt texta þegar bendillinn
er yfir þeim.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Vafri fylgir þessum tenglum aðeins ef SVG-skráin er hluti af síðunni, eða opnuð ein og sér.
Í `<img>` gera þeir ekkert; notaðu [myndakort](./image-maps) þar.

Tengill er skrifaður í SVG-skrána eins og hann er, líka sá sem byrjar á `javascript:`. Ef
grafið kemur frá öðrum skaltu hreinsa SVG-skrána áður en þú sýnir hana. `renderSvgInto`
[gerir það af sjálfu sér](/is/guide/browser).

## URL og href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Tvö nöfn á sama hlutnum. Ef bæði eru til staðar gildir `href`. Í vistfanginu er `\N` nafn
hnútsins og `\T` og `\H` eru endarnir tveir á legg.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Á legg er tengillinn á línunni og á öllum merkjum hans.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Textinn sem birtist þegar bendillinn hvílir á einhverju. Hann virkar líka án tengils.
Tengill án `tooltip` sýnir merkið.

Á þinni eigin síðu hefur hnútur án fyllingar aðeins ábendingu á textanum og útlínunni. Fylltu
hann með [`style=filled`](./fills), eða bættu þessu CSS við síðuna:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Hvar tengillinn opnast. `_blank` er nýr flipi. Það gerir ekkert án tengils.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Hlutar leggs {#edge-parts}

Leggur hefur fjóra hluta sem hver um sig getur verið tengill: línuna, merki hennar og
merkin á endunum tveimur. Það sem þú stillir ekki fyrir hluta kemur frá `URL`, `tooltip` og
`target`.

### Línan {#edgeurl}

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

### Merkið {#labelurl}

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

### Hausinn {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Þessi eru fyrir [`headlabel`](./edge-labels#headlabel). Án þess er ekkert til að smella á.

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

### Halinn {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Það sama fyrir `taillabel`.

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
