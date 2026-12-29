---
description: Nakreslite vlastné tvary za graf
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kreslenie na pozadí

Za graf môžete kresliť čiary a tvary pomocou operácií v jazyku, ktorý používa výstupný
formát `xdot`.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Patrí len na graf. Pozície sú pozície hotového rozloženia, v bodoch, s `0 0` vľavo
dole. Musíte teda vedieť, kde sú uzly: najprv spustite rozloženie a
[prečítajte ich z výstupu](./results).

Kresba sa kvôli tvarom nezväčšuje. To, čo prečnieva, sa odreže.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Ak je v operáciách chyba, nenakreslí sa nič a zobrazí sa varovanie.

## Operácie {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operácia | Kreslí |
|---|---|
| `E x y w h`, `e x y w h` | Elipsu okolo `x y`; `w` je polovica jej šírky a `h` polovica jej výšky; `E` je vyplnená |
| `P n …`, `p n …` | Mnohouholník s `n` rohmi, každý je `x` a `y`; `P` je vyplnený |
| `L n …` | Čiaru cez `n` bodov |
| `b n …`, `B n …` | Krivku s `n` riadiacimi bodmi; `b` je vyplnená |
| `C n -…` | Nastaví farbu výplne |
| `c n -…` | Nastaví farbu čiar |
| `S n -…` | Nastaví [štýl](./line-styles#style) čiar |

Pri posledných troch je `n` počet písmen za `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Text, operácia `T`, sa nekreslí. Aj v Graphvize je to tak.

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/outputs/canon/#xdot), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
