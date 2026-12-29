---
description: Urobte hranu dlhšou, kratšou alebo rovnejšou
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Dĺžka a váha hrán

dot a moduly s pružinami merajú hranu rôznymi spôsobmi, preto má každý z nich vlastný
atribút.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Používate | Pre dĺžku | Pre ťah |
|---|---|---|
| dot | [`minlen`](#minlen), v rankoch | [`weight`](#weight) |
| neato, fdp | [`len`](#len), v palcoch | [`weight`](#weight) |

V ostatných moduloch dĺžku hrany nastaviť nemôžete.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Najmenší počet rankov medzi dvoma uzlami. S `0` môžu byť v tom istom ranku. Desatinná
časť sa odsekne: `1.7` je `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Je to minimum: hrana sa predĺži, ak iné hrany uzly odtlačia od seba.

## len {#len}

<KeywordFacts ids="attribute:len" />

Dĺžka, ktorú sa modul snaží dať hrane, od stredu jedného uzla po stred druhého. Presne
sedí len zriedka, pretože hrany sa navzájom ťahajú.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Ako dôležitá je hrana. V **dot** sa hrana s vysokou váhou skráti a narovná. Tu kladie
`c` priamo pod `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

V dot to musí byť celé číslo; `0` tiež funguje a znamená, že na hrane pre rozloženie
nezáleží.

V **fdp** vyššia váha priťahuje uzly na vzdialenosť, ktorú žiada `len`. V **neato** to
platí len s [`mode=KK`](./neato#mode). V jeho ostatných režimoch a v circo, osage
a sfdp `weight` nerobí nič.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

V **twopi** sa hrana s `weight=0` neráta, keď modul hľadá cestu do stredu.

*Časti tejto stránky vychádzajú z
[dokumentácie Graphvizu](https://graphviz.org/docs/attrs/weight/), dostupnej pod
licenciou [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
