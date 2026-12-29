---
description: Gjør noder og kanter klikkbare
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Lenker og verktøytips

Noder, kanter, klynger og hele tegningen kan være lenker, og kan vise en tekst når pekeren er
over dem.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

En nettleser følger disse lenkene bare hvis SVG-en er en del av siden, eller åpnes for seg
selv. I en `<img>` gjør de ingenting; bruk et [bildekart](./image-maps) der.

En lenke skrives til SVG-en slik den er, også en som begynner med `javascript:`. Hvis grafen
kommer fra noen andre, rens SVG-en før du viser den. `renderSvgInto`
[gjør det av seg selv](/no/guide/browser).

## URL og href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

To navn på det samme. Hvis begge finnes, er det `href` som teller. I adressen er `\N` navnet
på noden, og `\T` og `\H` er de to endene av en kant.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

På en kant ligger lenken på linjen og på alle etikettene til kanten.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

Teksten som dukker opp når pekeren hviler på noe. Den virker uten en lenke også. En lenke
uten et `tooltip` viser etiketten.

På din egen side har en node uten fyll bare et verktøytips på teksten og omrisset sitt.
Fyll den med [`style=filled`](./fills), eller legg til denne CSS-en på siden:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Hvor lenken åpnes. `_blank` er en ny fane. Den gjør ingenting uten en lenke.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Delene av en kant {#edge-parts}

En kant har fire deler som hver kan være en lenke: linjen, etiketten, og etikettene i de to
endene. Det du ikke setter for en del, kommer fra `URL`, `tooltip` og `target`.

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

### Hodet {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Disse gjelder [`headlabel`](./edge-labels#headlabel). Uten en slik er det ingenting å klikke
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
