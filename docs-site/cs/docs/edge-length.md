---
description: Prodlužte, zkraťte nebo narovnejte hranu
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Délka a váha hran

dot a moduly s pružinami měří hranu různým způsobem, proto má každý svůj atribut.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Používáte | Pro délku | Pro tah |
|---|---|---|
| dot | [`minlen`](#minlen), v rancích | [`weight`](#weight) |
| neato, fdp | [`len`](#len), v palcích | [`weight`](#weight) |

V ostatních modulech délku hrany nastavit nemůžete.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

Nejmenší počet ranků mezi dvěma uzly. S `0` mohou být na stejném ranku. Desetinná část se
usekne: `1.7` je `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

Je to minimum: hrana se prodlouží, pokud uzly odtlačí jiné hrany.

## len {#len}

<KeywordFacts ids="attribute:len" />

Délka, kterou se modul snaží hraně dát, od středu jednoho uzlu ke středu druhého. Zřídka
vyjde přesně, protože hrany táhnou jedna proti druhé.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Jak důležitá je hrana. V **dot** se hrana s vysokou váhou zkrátí a narovná. Zde to umístí `c`
přímo pod `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

V dot to musí být celé číslo; `0` také funguje a znamená, že na hraně pro rozvržení nezáleží.

V **fdp** vyšší váha přitahuje uzly na vzdálenost, kterou požaduje `len`. V **neato** je to tak
jen s [`mode=KK`](./neato#mode). V jeho ostatních režimech a v circo, osage a sfdp `weight`
nedělá nic.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

V **twopi** se hrana s `weight=0` nepočítá, když modul hledá cestu ke středu.

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/weight/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
