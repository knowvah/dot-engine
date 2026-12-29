---
description: Välj hur en kants ändar ser ut
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pilspetsar

I en `digraph` slutar varje kant med en pil. Du kan välja dess form och storlek, och sätta en
i den andra änden också.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Vilka ändar som har en pil. Det ändrar bara ritningen: i `a -> b` är `a` fortfarande ovanför
`b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

En oriktad `graph` har inga pilar förrän du anger `dir`.

## arrowhead och arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Formen i slutet och i början av kanten. `arrowtail` syns bara med `dir=both` eller `dir=back`:
det är den vanliga orsaken till att det verkar inte göra något.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Namnen skrivs med gemener. För ett namn som den inte känner till ritar dot-engine den normala
pilen. Graphviz ritar ingen, och skriver en varning.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Gör pilarna större eller mindre: `2` är dubbelt så stora. De växer också med en tjock linje.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Trianglar {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Den normala pilen, och samma fast omvänd. `empty` och `invempty` är äldre namn på `onormal`
och `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Rektanglar, prickar och streck {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Spetsar och bågar {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` är ett äldre namn på `vee`. `crow` är tecknet för ”många” i ett diagram över en
databas.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Ingen pil {#none}

<KeywordFacts ids="arrow:none" />

Linjen går ända fram till noden. I en [följd](#multiple) är `none` en kort bit vanlig linje.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Ihåliga och halva former {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Bokstäver framför ett namn:

- `o` gör formen ihålig. För `normal`, `inv`, `box`, `diamond` och `dot`.
- `l` ritar bara vänstra halvan, `r` bara den högra, sett längs kanten. För varje form utom
  `dot`.

Du kan använda båda: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Skriv alltid en form efter dem. En ensam bokstav betyder den normala pilen i Graphviz, men
dot-engine ignorerar den.

## Äldre bokstäver {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` är detsamma som `o`, och `half` detsamma som `l`. Du kan se dem i gamla filer, som
`ediamond` och `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Flera former {#multiple}

<KeywordFacts ids="arrow:multiple" />

Skriv upp till fyra namn efter varandra. Det första är det närmast noden.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/doc/info/arrows.html), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
