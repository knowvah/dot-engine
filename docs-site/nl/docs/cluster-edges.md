---
description: Een kant bij de rand van een cluster laten eindigen
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kanten naar clusters

Een kant verbindt altijd twee knopen. Om het eruit te laten zien alsof hij twee clusters
verbindt, tekent u hem tussen een knoop in elk, en laat u dot hem bij de randen afsnijden.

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

Er zijn drie dingen voor nodig:

1. `compound=true` op de graaf.
2. Een kant tussen twee echte knopen, één in elk cluster.
3. `lhead`, `ltail` of beide op die kant, met de **naam** van het cluster. De naam is hier
   `cluster_bank`; `Bank` is alleen zijn label.

Alleen de lay-out-engine dot doet dit. De andere tekenen de kant tot aan de knoop.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Zet het afsnijden aan voor de hele graaf. Zonder dit doen `lhead` en `ltail` niets, en is er
geen waarschuwing. Haal de eerste regel uit dit voorbeeld om te zien dat de kant doorloopt
tot `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Het cluster waar de kant eindigt. De pijlpunt verschuift naar de rand ervan. De knoop aan de
kop van de kant moet in dat cluster zitten, en de knoop aan de staart niet.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Als de naam fout is, of de knoop niet in het cluster zit, tekent dot de kant tot aan de knoop
en schrijft het een waarschuwing.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Het cluster waar de kant begint. De knoop aan de staart van de kant moet in dat cluster
zitten, en de knoop aan de kop niet.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

In een ongerichte graaf is de staart de knoop die u als eerste schrijft: in `a -- b` is dat
`a`.

## Kies de knoop met zorg

De lay-out van de kant wordt eerst tussen de twee knopen berekend, en daarna wordt hij
afgesneden. De knoop die u kiest, bepaalt dus waar de kant de rand raakt. Neem in een breed
cluster een knoop in het midden. Hier eindigen beide kanten bij hetzelfde cluster, maar op
verschillende plaatsen.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/compound/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
