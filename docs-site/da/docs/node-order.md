---
description: Behold knuderne i den rækkefølge, du skrev dem
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rækkefølge i en rang

dot leder efter den rækkefølge, hvor færrest kanter krydser hinanden. Hvis der er mere end
én, tæller den rækkefølge, du skrev knuderne i. Så nævn dem først, i den rækkefølge du vil
have:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Du har måske læst, at usynlige kanter mellem knuder i samme rang sætter dem i rækkefølge. De
vender ikke om på en rækkefølge, som dot allerede har fundet. Sådan er det også i Graphviz
siden version 16.1.1; før virkede det.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Med `out` bør de kanter, der går ud fra en knude, gå fra venstre mod højre i den rækkefølge,
du skrev dem i. Med `in` gælder det for de kanter, der kommer ind.

Ofte virker det ikke: det kan ikke vende om på en rækkefølge, som dot allerede har fundet,
også i Graphviz siden version 16.1.1. Nævn i stedet knuderne i den rækkefølge, du vil have,
som ovenfor.

```dot sample
digraph {
  ordering=out
  a -> x
  a -> z
  a -> y
  b -> x
  b -> z
}
```

På grafen gælder den for alle knuder. På en knude gælder den for den ene. Den kan få flere
kanter til at krydse hinanden.

## group {#group}

<KeywordFacts ids="attribute:group" />

Kanter mellem knuder i samme gruppe holdes lige, og andre ting holdes af vejen for dem.
Værdien er et hvilket som helst ord.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Brug [`weight`](./edge-length#weight) til at gøre en kant mere lige uden en gruppe.

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/ordering/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
