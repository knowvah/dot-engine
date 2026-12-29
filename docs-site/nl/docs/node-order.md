---
description: Knopen in de volgorde houden waarin u ze schreef
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Volgorde binnen een rang

dot zoekt de volgorde waarin de minste kanten elkaar kruisen. Als er meer dan één is, telt
de volgorde waarin u de knopen schreef. Noem ze dus eerst, in de volgorde die u wilt:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Misschien hebt u gelezen dat onzichtbare kanten tussen knopen van één rang ze op volgorde
zetten. Ze draaien een volgorde die dot al heeft gevonden niet om. Dit is ook in Graphviz zo
sinds versie 16.1.1; daarvoor werkte het.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Met `out` zouden de kanten die een knoop verlaten van links naar rechts moeten lopen in de
volgorde waarin u ze schreef. Met `in` geldt dit voor de kanten die binnenkomen.

Vaak werkt het niet: het kan een volgorde die dot al heeft gevonden niet omdraaien, ook in
Graphviz sinds versie 16.1.1. Noem in plaats daarvan de knopen in de volgorde die u wilt,
zoals hierboven.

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

Op de graaf geldt het voor alle knopen. Op een knoop geldt het voor die ene. Het kan ervoor
zorgen dat meer kanten elkaar kruisen.

## group {#group}

<KeywordFacts ids="attribute:group" />

Kanten tussen knopen van dezelfde groep worden recht gehouden, en andere dingen uit hun weg.
De waarde is elk woord dat u wilt.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Gebruik [`weight`](./edge-length#weight) om een kant rechter te maken zonder groep.

*Delen van deze pagina zijn bewerkt uit de
[Graphviz-documentatie](https://graphviz.org/docs/attrs/ordering/), gepubliceerd onder de
licentie [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
