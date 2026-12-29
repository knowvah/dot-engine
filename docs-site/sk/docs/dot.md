---
description: Dolaďte úrovňovú kresbu
sourceHash: bbf55296d11e6635a03859c95f75117a13ecb28940cc16ce8d648dbc8d71461f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# dot: úrovne

dot ukladá uzly na úrovne tak, aby hrany smerovali rovnako. Pracuje v štyroch krokoch:
nájde [rank](./ranks) každého uzla, nájde [poradie](./node-order) v každom ranku, určí
pozície a nakreslí hrany.

## dot {#dot}

<KeywordFacts ids="engine:dot" />

```dot sample
digraph {
  plan -> { build; write }
  build -> test -> ship
  write -> ship
}
```

To, čo budete chcieť zmeniť ako prvé, je na týchto stránkach: [Smer](./direction),
[Ranky](./ranks), [Rozostupy](./spacing) a
[Vedenie hrán](./routing). Nastavenia nižšie hovoria, ako veľmi sa dot snaží. Potrebujete
ich len zriedka.

## mclimit {#mclimit}

<KeywordFacts ids="attribute:mclimit" />

Ako dlho dot hľadá poradie s malým počtom krížení. S `2` sa snaží dvakrát tak dlho a
s malým číslom prestane skoro:

```dot sample
digraph {
  mclimit=0.01
  e -> g; b -> g; f -> h
  d -> f; e -> h; b -> h
}
```

## remincross {#remincross}

<KeywordFacts ids="attribute:remincross" />

dot najprv usporiada uzly každého klastra a potom ešte raz prejde celý graf. S `false`
druhú časť vynechá.

```dot sample
digraph {
  remincross=false
  subgraph cluster_x { a; c; e }
  subgraph cluster_y { b; d; f }
  a -> h; g -> h; a -> g
  c -> h; b -> g
}
```

## searchsize {#searchsize}

<KeywordFacts ids="attribute:searchsize" />

dot zlepšuje ranky a pozície po malých krokoch. Toto je počet možností, ktoré porovná
pred každým krokom. Väčšie číslo môže dať kratšie hrany a trvá dlhšie.

```dot sample
digraph {
  searchsize=1
  a -> c; a -> h; c -> h
  f -> g; d -> e; a -> g
}
```

## nslimit a nslimit1 {#nslimit}

<KeywordFacts ids="attribute:nslimit attribute:nslimit1" />

Najväčší počet krokov na každý uzol grafu: `nslimit` pre pozície, `nslimit1` pre ranky.
Predvolene žiadne obmedzenie nie je. Nastavte ho, ak veľmi veľký graf trvá príliš
dlho.

```dot sample
digraph {
  nslimit=0
  b -> h; a -> d; e -> h
  b -> d; d -> e
}
```

## phase {#phase}

<KeywordFacts ids="attribute:phase" />

Zastaví po niektorom kroku: `1` po rankoch, `2` po poradí, `3` po pozíciách. Je to pre
ľudí, ktorí chcú vidieť, ako dot pracuje. S `1` a `2` ležia všetky uzly na jednom mieste;
s `3` chýbajú len hrany.

```dot sample
digraph {
  phase=3
  a -> b
  a -> c
}
```

## Viac informácií

Metóda je opísaná v
[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
(1993).
