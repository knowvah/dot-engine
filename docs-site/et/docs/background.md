---
description: Joonistage graafi taha oma kujundeid
sourceHash: 2fd562211e91abdf700367ab73ab641d95f0d6116a5f71ebf9844cd6c767c6b9
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Taustale joonistamine

Graafi taha saab joonistada jooni ja kujundeid, käskudega keeles, mida kasutab
väljundvorming `xdot`.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

See on ainult graafil. Asukohad on valmis paigutuse omad, punktides, kus `0 0` on all
vasakul. Seega peate teadma, kus sõlmed on: käivitage kõigepealt paigutus ja
[lugege need väljundist](./results).

Joonis ei kasva kujundite jaoks. Mis välja ulatub, lõigatakse ära.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Kui käskudes on viga, ei joonistata midagi ja on hoiatus.

## Käsud {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Käsk | Joonistab |
|---|---|
| `E x y w h`, `e x y w h` | Ellipsi ümber `x y`, nii poollaiuse ja poolkõrgusega, nagu ütlevad `w` ja `h`; `E` on täidetud |
| `P n …`, `p n …` | Hulknurga `n` nurgaga, igaühel `x` ja `y`; `P` on täidetud |
| `L n …` | Joone läbi `n` punkti |
| `b n …`, `B n …` | Kõvera `n` juhtpunktiga; `b` on täidetud |
| `C n -…` | Määrab täitevärvi |
| `c n -…` | Määrab joonte värvi |
| `S n -…` | Määrab joonte [stiili](./line-styles#style) |

Kolme viimase puhul on `n` tähtede arv pärast märki `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Teksti, käsku `T`, ei joonistata. Nii on see ka Graphvizis.

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/outputs/canon/#xdot), mis on
avaldatud litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
