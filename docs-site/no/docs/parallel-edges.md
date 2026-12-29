---
description: Tegn flere kanter mellom to noder, eller slå dem sammen
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Parallelle og delte kanter

Skriv en kant to ganger, så blir det to kanter. For å få bare én, bruk
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Navnet på en kant. Hvis du skriver en kant en gang til med samme `key`, er det den samme kanten,
og du endrer den. Uten en `key` ville det bli en ny.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Den må stå på selve kanten; i `edge [key=x]` gjør den ingenting. I en `strict`-graf kan den ikke
lage en kant nummer to.

## Flere linjer for én kant {#parallel}

<KeywordFacts ids="color:parallel" />

En liste med farger, med `:` mellom dem, tegner én linje for hver, side om side. Pilen får den
første fargen.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` lager et mellomrom, noe som gir en dobbel linje.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Slår sammen kanter som går samme vei et stykke. I dot deler de den delen.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

I alle motorer blir to kanter mellom de samme nodene til én, og den beholder fargen til den
første. I dot blir `a -> b` og `b -> a` til én linje med to piler. Der holdes kanter med
forskjellige etiketter atskilt.

## samehead og sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Kanter med samme `samehead` møtes i ett punkt der de ender, og de med samme `sametail` starter i
ett punkt. Verdien er et hvilket som helst ord du vil.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Det tar plassen til en [port](./ports) i den enden.
