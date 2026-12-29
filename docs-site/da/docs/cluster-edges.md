---
description: Lad en kant slutte ved rammen om et cluster
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kanter til clustere

En kant forbinder altid to knuder. For at få den til at se ud, som om den forbinder to
clustere, skal du tegne den mellem en knude i hvert og lade dot skære den af ved rammerne.

```dot sample
digraph {
  compound=true; ranksep=0.9
  subgraph cluster_shop {
    label="Shop"; cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; check -> pay
  }
  order -> check [ltail=cluster_shop,
                  lhead=cluster_bank]
}
```

Der skal tre ting til:

1. `compound=true` på grafen.
2. En kant mellem to rigtige knuder, en i hvert cluster.
3. `lhead`, `ltail` eller begge på den kant, med clusterets **navn**. Navnet er her
   `cluster_bank`; `Bank` er kun dets etiket.

Kun motoren dot gør dette. De andre tegner kanten helt hen til knuden.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Slår afskæringen til for hele grafen. Uden den gør `lhead` og `ltail` ingenting, og der er
ingen advarsel. Fjern den første linje i dette eksempel for at se kanten løbe videre til `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Det cluster, hvor kanten slutter. Pilespidsen flytter til dets ramme. Knuden i kantens hoved
skal være i det cluster, og knuden i halen må ikke være det.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Hvis navnet er forkert, eller knuden ikke er i clusteret, tegner dot kanten helt hen til
knuden og skriver en advarsel.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Det cluster, hvor kanten starter. Knuden i kantens hale skal være i det cluster, og knuden i
hovedet må ikke være det.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

I en uorienteret graf er halen den knude, du skriver først: i `a -- b` er det `a`.

## Vælg knuden med omhu

Kanten lægges først ud mellem de to knuder og skæres af bagefter. Så den knude, du vælger,
bestemmer, hvor kanten møder rammen. Tag en i midten i et bredt cluster. Her slutter begge
kanter ved det samme cluster, men forskellige steder.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Dele af denne side er bearbejdet efter
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/compound/), udgivet under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
