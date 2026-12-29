---
description: Tegn flere kanter mellem to knuder, eller flet dem sammen
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Parallelle og fælles kanter

Skriv en kant to gange, og der er to kanter. Brug [`strict`](./graphs#syntax-strict) for kun
at have en.

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

En kants navn. Hvis du skriver en kant igen med samme `key`, er det den samme kant, og du
ændrer den. Uden en `key` ville det være en ny.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Den skal stå på selve kanten; i `edge [key=x]` gør den ingenting. I en `strict`-graf kan den
ikke lave en ekstra kant.

## Flere linjer for én kant {#parallel}

<KeywordFacts ids="color:parallel" />

En liste af farver, med `:` imellem, tegner en linje for hver, side om side. Pilen har den
første farve.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` efterlader et mellemrum, hvilket giver en dobbeltlinje.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Fletter kanter sammen, der går samme vej et stykke. I dot deler de den del.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

I alle motorer bliver to kanter mellem de samme knuder til én, og den beholder farven fra den
første. I dot bliver `a -> b` og `b -> a` til én linje med to pile. Dér holdes kanter med
forskellige etiketter adskilt.

## samehead og sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Kanter med samme `samehead` mødes i ét punkt, hvor de slutter, og dem med samme `sametail`
starter i ét punkt. Værdien er et hvilket som helst ord.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Den træder i stedet for en [port](./ports) i den ende.
