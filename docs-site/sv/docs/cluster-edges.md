---
description: Avsluta en kant vid ramen runt ett kluster
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kanter till kluster

En kant förbinder alltid två noder. För att få det att se ut som att den förbinder två
kluster, rita den mellan en nod i vart och ett, och låt dot klippa av den vid ramarna.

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

Det krävs tre saker:

1. `compound=true` på grafen.
2. En kant mellan två riktiga noder, en i varje kluster.
3. `lhead`, `ltail` eller båda på den kanten, med klustrets **namn**. Namnet är
   `cluster_bank` här; `Bank` är bara dess etikett.

Bara motorn dot gör detta. De andra ritar kanten ända fram till noden.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Slår på klippningen för hela grafen. Utan det gör `lhead` och `ltail` ingenting, och det kommer
ingen varning. Ta bort den första raden i det här exemplet för att se kanten löpa vidare till
`b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Klustret där kanten slutar. Pilspetsen flyttas till dess ram. Noden vid kantens huvud måste
vara i det klustret, och noden vid svansen får inte vara det.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Om namnet är fel, eller noden inte är i klustret, ritar dot kanten ända fram till noden och
skriver en varning.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Klustret där kanten börjar. Noden vid kantens svans måste vara i det klustret, och noden vid
huvudet får inte vara det.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

I en oriktad graf är svansen den nod du skriver först: i `a -- b` är det `a`.

## Välj noden med omsorg

Kanten läggs först ut mellan de två noderna, och klipps efteråt. Så noden du väljer avgör var
kanten möter ramen. I ett brett kluster, ta en i mitten. Här slutar båda kanterna vid samma
kluster, men på olika ställen.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Delar av den här sidan bygger på
[Graphviz-dokumentationen](https://graphviz.org/docs/attrs/compound/), licensierad under
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
