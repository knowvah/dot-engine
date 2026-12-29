---
description: Kreslete za graf vlastní tvary
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kreslení na pozadí

Za graf můžete kreslit čáry a tvary pomocí operací v jazyce, který používá výstupní formát
`xdot`.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Je jen na grafu. Pozice jsou pozice hotového rozvržení, v bodech, s `0 0` vlevo dole. Musíte
tedy vědět, kde uzly jsou: nejprve vypočítejte rozvržení
a [přečtěte je z výstupu](./results).

Kresba se kvůli těmto tvarům nezvětšuje. Co přečnívá, se uřízne.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Pokud je v operacích chyba, nenakreslí se nic a objeví se varování.

## Operace {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operace | Kreslí |
|---|---|
| `E x y w h`, `e x y w h` | Elipsu kolem `x y` s poloviční šířkou podle `w` a poloviční výškou podle `h`; `E` je vyplněná |
| `P n …`, `p n …` | Mnohoúhelník s `n` rohy, každý dán `x` a `y`; `P` je vyplněný |
| `L n …` | Čáru přes `n` bodů |
| `b n …`, `B n …` | Křivku s `n` řídicími body; `b` je vyplněná |
| `C n -…` | Nastaví barvu výplně |
| `c n -…` | Nastaví barvu čar |
| `S n -…` | Nastaví [styl](./line-styles#style) čar |

U posledních tří je `n` počet písmen za `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Text, operace `T`, se nekreslí. Je to tak i v Graphvizu.

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/outputs/canon/#xdot), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
