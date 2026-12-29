---
description: Ukončete hranu na ohraničení clusteru
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hrany ke clusterům

Hrana vždy spojuje dva uzly. Aby vypadala, že spojuje dva clustery, veďte ji mezi uzlem
v jednom a uzlem v druhém a nechte dot, aby ji na ohraničeních uřízl.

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

Jsou k tomu potřeba tři věci:

1. `compound=true` na grafu.
2. Hrana mezi dvěma skutečnými uzly, po jednom v každém clusteru.
3. `lhead`, `ltail` nebo obojí na této hraně, s **názvem** clusteru. Název je zde
   `cluster_bank`; `Banka` je jen jeho popisek.

Toto umí jen modul dot. Ostatní nakreslí hranu až k uzlu.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Zapíná uřezávání pro celý graf. Bez něj `lhead` a `ltail` nedělají nic a žádné varování se
neobjeví. Odeberte z této ukázky první řádek a uvidíte, že hrana pokračuje až k `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Cluster, u kterého hrana končí. Hrot šipky se přesune na jeho ohraničení. Uzel u hlavy hrany
musí být v tomto clusteru a uzel u ocasu v něm být nesmí.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Pokud je název chybný nebo uzel v clusteru není, dot nakreslí hranu až k uzlu a zapíše
varování.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Cluster, u kterého hrana začíná. Uzel u ocasu hrany musí být v tomto clusteru a uzel u hlavy
v něm být nesmí.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

V neorientovaném grafu je ocas ten uzel, který napíšete první: v `a -- b` je to `a`.

## Uzel vybírejte pečlivě

Hrana se nejprve rozvrhne mezi oběma uzly a uřízne se až potom. Uzel, který zvolíte, tedy
rozhoduje, kde se hrana dotkne ohraničení. V širokém clusteru vezměte uzel uprostřed. Zde obě
hrany končí u téhož clusteru, ale na různých místech.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Části této stránky vycházejí z
[dokumentace Graphvizu](https://graphviz.org/docs/attrs/compound/), dostupné pod licencí
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
