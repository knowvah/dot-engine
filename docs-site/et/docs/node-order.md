---
description: Hoidke sõlmed kirjutamise järjekorras
sourceHash: 09a237ab5892f741fdc2bc4d071f74000d974fe67552e7018b3805cd557fd47c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Järjekord astme sees

dot otsib järjekorda, milles ristub kõige vähem servi. Kui neid on mitu, loeb järjekord,
milles te sõlmed kirjutasite. Seega nimetage need kõigepealt, soovitud järjekorras:

```dot sample
digraph {
  breakfast; lunch; dinner
  day -> { lunch; dinner; breakfast }
}
```

Võib-olla olete lugenud, et ühe astme sõlmede vahel olevad nähtamatud servad panevad need
järjekorda. Need ei pööra ümber järjekorda, mille dot on juba leidnud. Nii on see ka
Graphvizis alates versioonist 16.1.1; varem see toimis.

## ordering {#ordering}

<KeywordFacts ids="attribute:ordering" />

Väärtusega `out` peaksid sõlmest väljuvad servad minema vasakult paremale selles järjekorras,
milles te need kirjutasite. Väärtusega `in` kehtib see sisenevate servade kohta.

Sageli see ei toimi: see ei suuda ümber pöörata järjekorda, mille dot on juba leidnud, ka
Graphvizis alates versioonist 16.1.1. Nimetage selle asemel sõlmed soovitud järjekorras,
nagu ülal.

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

Graafil kehtib see kõigi sõlmede kohta. Sõlmel kehtib see selle ühe kohta. See võib panna
rohkem servi ristuma.

## group {#group}

<KeywordFacts ids="attribute:group" />

Sama rühma sõlmede vahelised servad hoitakse sirged ja muud asjad nende teelt eemal. Väärtus
on mis tahes sõna, mis teile meeldib.

```dot sample
digraph {
  a [group=main]; c [group=main]
  a -> b
  a -> c
}
```

Et muuta serv sirgemaks ilma rühmata, kasutage atribuuti
[`weight`](./edge-length#weight).

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/ordering/), mis on avaldatud
litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
