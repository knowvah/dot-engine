---
description: Rita flera kanter mellan två noder, eller slå ihop dem
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Parallella och delade kanter

Skriv en kant två gånger, så blir det två kanter. För att bara få en, använd
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

Namnet på en kant. Om du skriver en kant igen med samma `key` är det samma kant, och du ändrar
den. Utan ett `key` skulle det bli en andra.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Det måste stå på själva kanten; i `edge [key=x]` gör det ingenting. I en `strict` graf kan det
inte skapa en andra kant.

## Flera linjer för en kant {#parallel}

<KeywordFacts ids="color:parallel" />

En lista med färger, med `:` mellan dem, ritar en linje för var och en, sida vid sida. Pilen
har den första färgen.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` lämnar ett mellanrum, vilket ger en dubbellinje.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Slår ihop kanter som går samma väg en bit. I dot delar de på den biten.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

I alla motorer blir två kanter mellan samma noder en, och den behåller den första kantens färg.
I dot blir `a -> b` och `b -> a` en linje med två pilar. Där hålls kanter med olika etiketter
isär.

## samehead och sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

Kanter med samma `samehead` möts i en punkt där de slutar, och de med samma `sametail` börjar i
en punkt. Värdet är vilket ord du vill.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Det ersätter en [port](./ports) i den änden.
