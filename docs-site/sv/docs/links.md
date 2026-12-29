---
description: Gör noder och kanter klickbara
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Länkar och verktygstips

Noder, kanter, kluster och hela ritningen kan vara länkar, och kan visa en text när pekaren är
över dem.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

En webbläsare följer de här länkarna bara om SVG:n är en del av sidan, eller öppnas för sig
själv. I en `<img>` gör de ingenting; använd en [bildkarta](./image-maps) där.

En länk skrivs till SVG:n precis som den är, även en som börjar med `javascript:`. Om grafen
kommer från någon annan, rensa SVG:n innan du visar den. `renderSvgInto`
[gör det av sig själv](/sv/guide/browser).

## URL och href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Två namn på samma sak. Om båda finns gäller `href`. I adressen är `\N` nodens namn, och `\T`
och `\H` är en kants två ändar.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

För en kant ligger länken på linjen och på alla dess etiketter.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Texten som visas när pekaren vilar på något. Den fungerar även utan en länk. En länk utan en
`tooltip` visar etiketten.

På din egen sida har en nod utan fyllning verktygstips bara på sin text och sin kontur. Fyll
den med [`style=filled`](./fills), eller lägg till den här CSS-koden på sidan:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Var länken öppnas. `_blank` är en ny flik. Det gör ingenting utan en länk.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## En kants delar {#edge-parts}

En kant har fyra delar som var och en kan vara en länk: linjen, dess etikett, och etiketterna
i dess två ändar. Det du inte anger för en del kommer från `URL`, `tooltip` och `target`.

### Linjen {#edgeurl}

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

### Huvudet {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

De här gäller [`headlabel`](./edge-labels#headlabel). Utan en sådan finns det inget att klicka
på.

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

### Svansen {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

Samma sak för `taillabel`.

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
