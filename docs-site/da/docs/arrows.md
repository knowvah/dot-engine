---
description: Vælg enderne på en kant
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pilespidser

I en `digraph` ender hver kant i en pil. Du kan vælge dens form og størrelse og også sætte en
i den anden ende.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Hvilke ender der har en pil. Den ændrer kun tegningen: i `a -> b` står `a` stadig over `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

En uorienteret `graph` har ingen pile, før du sætter `dir`.

## arrowhead og arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

Formen i slutningen og i starten af kanten. `arrowtail` vises kun med `dir=both` eller
`dir=back`: det er den sædvanlige grund til, at den ikke ser ud til at gøre noget.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Navnene skrives med små bogstaver. For et navn, det ikke kender, tegner dot-engine den normale
pil. Graphviz tegner ingen og skriver en advarsel.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Gør pilene større eller mindre: `2` er dobbelt så stor. De vokser også med en tyk linje.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Trekanter {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

Den normale pil, og den samme vendt om. `empty` og `invempty` er ældre navne for `onormal` og
`oinv`.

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

## Rektangler, prikker og streger {#box}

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

## Spidser og kurver {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` er et ældre navn for `vee`. `crow` er tegnet for "mange" i et diagram over en database.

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

Linjen går helt hen til knuden. Inden for en [række af former](#multiple) er `none` et kort
stykke almindelig linje.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Hule og halve former {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Bogstaver foran et navn:

- `o` lader formen være tom. For `normal`, `inv`, `box`, `diamond` og `dot`.
- `l` tegner kun den venstre halvdel, `r` kun den højre, set langs kanten. For alle former
  undtagen `dot`.

Du kan bruge begge: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Skriv altid en form efter dem. Et bogstav alene betyder den normale pil i Graphviz, men
dot-engine ignorerer det.

## Ældre bogstaver {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` er det samme som `o`, og `half` det samme som `l`. Du kan møde dem i gamle filer, som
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

Skriv op til fire navne efter hinanden. Det første er det, der er nærmest knuden.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/doc/info/arrows.html), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
