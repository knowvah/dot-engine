---
description: Lõpetage serv klastri äärise juures
sourceHash: 7871ae136cbf933b339c33492bd1fb8283efef4d4b14dffc35f107d041308b3d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Servad klastriteni

Serv ühendab alati kahte sõlme. Et näiks, nagu ühendaks see kahte klastrit, joonistage see
kummagi klastri ühe sõlme vahele ja laske dot-il see ääriste juures ära lõigata.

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

Selleks on vaja kolme asja:

1. `compound=true` graafil.
2. Serv kahe päris sõlme vahel, üks kummaski klastris.
3. Sellel serval `lhead`, `ltail` või mõlemad, klastri **nimega**. Nimi on siin
   `cluster_bank`; `Pank` on ainult selle silt.

Seda teeb ainult mootor dot. Teised joonistavad serva sõlmeni.

## compound {#compound}

<KeywordFacts ids="attribute:compound" />

Lülitab lõikamise sisse kogu graafi jaoks. Ilma selleta ei tee `lhead` ja `ltail` midagi ja
hoiatust ei ole. Võtke sellest näitest esimene rida välja, et näha, kuidas serv jookseb edasi
kuni sõlmeni `b`.

```dot sample
digraph {
  compound=true
  subgraph cluster_one { b; c }
  a -> b [lhead=cluster_one]
}
```

## lhead {#lhead}

<KeywordFacts ids="attribute:lhead" />

Klaster, kus serv lõpeb. Nooleots liigub selle äärisele. Serva pea juures olev sõlm peab
olema selles klastris ja saba juures olev sõlm ei tohi olla.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  boss -> bob [lhead=cluster_team]
}
```

Kui nimi on vale või sõlm pole klastris, joonistab dot serva sõlmeni ja kirjutab hoiatuse.

## ltail {#ltail}

<KeywordFacts ids="attribute:ltail" />

Klaster, kust serv algab. Serva saba juures olev sõlm peab olema selles klastris ja pea
juures olev sõlm ei tohi olla.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  bob -> report [ltail=cluster_team]
}
```

Suunamata graafis on saba sõlm, mille kirjutate esimesena: lauses `a -- b` on see `a`.

## Valige sõlm hoolikalt

Serv paigutatakse kõigepealt kahe sõlme vahele ja lõigatakse pärast. Seega otsustab teie
valitud sõlm, kus serv kohtub äärisega. Laias klastris võtke keskmine. Siin lõpevad mõlemad
servad sama klastri juures, kuid eri kohtades.

```dot sample
digraph {
  compound=true
  subgraph cluster_team { ann; bob; cho }
  x -> ann [lhead=cluster_team]
  y -> cho [lhead=cluster_team]
}
```

*Osa sellest lehest põhineb
[Graphvizi dokumentatsioonil](https://graphviz.org/docs/attrs/compound/), mis on avaldatud
litsentsi [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/) all.*
