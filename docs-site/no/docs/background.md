---
description: Tegn dine egne former bak grafen
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tegne i bakgrunnen

Du kan tegne linjer og former bak grafen, med operasjoner i språket som utdataformatet `xdot`
bruker.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Den finnes bare på grafen. Posisjonene er de fra den ferdige layouten, i punkter, med `0 0` nede
til venstre. Så du må vite hvor nodene er: beregn layouten først og
[les dem fra utdataene](./results).

Tegningen vokser ikke for formene. Det som stikker ut, kuttes bort.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Hvis det er en feil i operasjonene, tegnes ingenting, og det kommer en advarsel.

## Operasjonene {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operasjon | Tegner |
|---|---|
| `E x y w h`, `e x y w h` | En ellipse rundt `x y`, så halvbred som `w` og så halvhøy som `h` sier; `E` er fylt |
| `P n …`, `p n …` | Et polygon med `n` hjørner, hver med en `x` og en `y`; `P` er fylt |
| `L n …` | En linje gjennom `n` punkter |
| `b n …`, `B n …` | En kurve med `n` kontrollpunkter; `b` er fylt |
| `C n -…` | Setter fargen for fyll |
| `c n -…` | Setter fargen for linjer |
| `S n -…` | Setter [stilen](./line-styles#style) for linjer |

For de tre siste er `n` antallet bokstaver etter `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Tekst, operasjonen `T`, tegnes ikke. Slik er det i Graphviz også.

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/outputs/canon/#xdot), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
