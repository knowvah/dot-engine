---
description: Behold nodene i den rekkefølgen du skrev dem
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rekkefølge i en rang

dot leter etter rekkefølgen der færrest kanter krysser hverandre. Hvis det finnes mer enn én,
teller rekkefølgen du skrev nodene i. Så nevn dem først, i den rekkefølgen du vil ha:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Du har kanskje lest at usynlige kanter mellom noder i én rang setter dem i rekkefølge. De snur
ikke en rekkefølge som dot allerede har funnet. Slik er det i Graphviz siden versjon 16.1.1
også; før virket det.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Med `out` skal kantene som går ut fra en node, gå fra venstre mot høyre i den rekkefølgen du
skrev dem. Med `in` gjelder dette kantene som kommer inn.

Ofte virker det ikke: det kan ikke snu en rekkefølge som dot allerede har funnet, i Graphviz
siden versjon 16.1.1 også. Nevn i stedet nodene i den rekkefølgen du vil ha, som ovenfor.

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

På grafen gjelder det for alle noder. På en node gjelder det for den ene. Det kan gjøre at
flere kanter krysser hverandre.

## group {#group}

<KeywordFacts ids="attribute:group" />

Kanter mellom noder i samme gruppe holdes rette, og andre ting holdes unna dem. Verdien er et
hvilket som helst ord du vil.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

For å gjøre en kant rettere uten en gruppe, bruk [`weight`](./edge-length#weight).

*Deler av denne siden er tilpasset fra
[Graphviz-dokumentasjonen](https://graphviz.org/docs/attrs/ordering/), lisensiert
under [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
