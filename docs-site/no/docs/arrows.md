---
description: Velg endene på en kant
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pilspisser

I en `digraph` ender hver kant i en pil. Du kan velge formen og størrelsen, og sette en i den
andre enden også.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Hvilke ender som har en pil. Det endrer bare tegningen: i `a -> b` ligger `a` fortsatt over `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

En urettet `graph` har ingen piler før du setter `dir`.

## arrowhead og arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Formen ved enden og ved starten av kanten. `arrowtail` vises bare med `dir=both` eller
`dir=back`: dette er den vanlige grunnen til at den ser ut til å ikke gjøre noe.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Navnene har små bokstaver. For et navn den ikke kjenner, tegner dot-engine den vanlige pilen.
Graphviz tegner ingen, og skriver en advarsel.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Gjør pilene større eller mindre: `2` er dobbelt så stor. De vokser også med en tykk linje.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Trekanter {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Den vanlige pilen, og den samme den andre veien. `empty` og `invempty` er eldre navn på
`onormal` og `oinv`.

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

## Rektangler, prikker og streker {#box}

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

## Spisser og kurver {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` er et eldre navn på `vee`. `crow` er tegnet for «mange» i et diagram over en database.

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

Linjen går helt fram til noden. I en [sekvens](#multiple) er `none` et kort stykke med vanlig
linje.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Hule og halve former {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Bokstaver foran et navn:

- `o` gjør formen hul. For `normal`, `inv`, `box`, `diamond` og `dot`.
- `l` tegner bare venstre halvdel, `r` bare den høyre, sett langs kanten. For alle former unntatt
  `dot`.

Du kan bruke begge: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Skriv alltid en form etter dem. En bokstav alene betyr den vanlige pilen i Graphviz, men
dot-engine ignorerer den.

## Eldre bokstaver {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` er det samme som `o`, og `half` det samme som `l`. Du kan se dem i gamle filer, som
`ediamond` og `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Flere former {#multiple}

<KeywordFacts ids="arrow:multiple" />

Skriv opptil fire navn etter hverandre. Det første er det nærmest noden.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/doc/info/arrows.html), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
