---
description: Kahdesta solmusta klustereihin ja tietueisiin, askel kerrallaan
sourceHash: 022a60f8dcebbed58abe506949b04158d068e89b217900c92e26d00212ccdeab
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Opas: ensimmäiset piirroksesi

Tämä opas alkaa kahdesta solmusta ja päättyy klustereihin, taulukoihin ja suureen
piirrokseen. DOT-kielestä ei tarvitse tietää mitään. Muuta esimerkkejä lukiessasi:
piirros seuraa perässä, ja **Palauta** tuo esimerkin takaisin.

## Ensimmäinen graafi

Vaiheiden, kutsujen tai riippuvuuksien piirroksella on suunta, joten se alkaa sanalla
`digraph`, ”directed graph” eli suunnattu graafi. Nuoli tekee kaaren solmusta toiseen.

```dot sample
digraph {
  write -> test
  test -> release
}
```

Et sanonut, mihin mikäkin tulee. Sen teki asettelumoottori, dot: se sijoittaa kaaren alun
sen kärjen yläpuolelle. Solmu on olemassa heti, kun nimeät sen.

Ketju säästää kirjoittamista, ja aaltosulkeet johtavat useaan solmuun kerralla:

```dot sample
digraph {
  write -> test -> release
  release -> { web; phone }
  test -> write
}
```

Viimeinen rivi johtaa takaisin alkuun. dot kääntää tällaisen kaaren ympäri etsiessään
tasoja ja piirtää nuolen oikein päin. Lisää siitä, mitä tiedosto voi sisältää:
[Graafit, solmut ja kaaret](./graphs).

## Nimet ja nimiöt

Nimi on yksi sana tai teksti lainausmerkeissä. Piirroksessa näkyy nimi, ellet aseta
`label`-attribuuttia. Silloin nimi voi olla lyhyt, ja kahdessa solmussa voi näkyä sama
teksti.

```dot sample
digraph {
  a [label="src"]
  b [label="test"]
  c [label="src"]
  a -> "main.ts"
  b -> c [label="copies of"]
}
```

Attribuutit, kuten `label`, kirjoitetaan hakasulkeisiin solmun tai kaaren perään. `\n`
nimiössä aloittaa uuden rivin. Lisää on sivulla [Nimiöt](./labels).

## Muodot ja värit

`shape` muuttaa ääriviivaa, `style` sitä, miten se piirretään, ja `color` väriä. Voit
kirjoittaa useita samoihin hakasulkeisiin.

```dot sample
digraph {
  start [shape=circle]
  ok [shape=diamond, label="ok?"]
  save [style=filled, fillcolor=gold]
  start -> ok
  ok -> save [label=yes, color=green]
  ok -> fix [label=no, style=dashed]
}
```

Kun haluat asettaa jotain kaikille solmuille, kirjoita `node [...]`, ja kaikille kaarille
`edge [...]`. Se koskee sitä, mikä tulee **sen jälkeen**: tässä `luonnos` tuli liian aikaisin
ollakseen suorakulmio.

```dot sample
digraph {
  draft
  node [shape=box, style=rounded]
  edge [color=gray]
  draft -> review -> final
}
```

Käytä vain muutamaa väriä ja muuta yhtä asiaa kerrallaan. Tummalla täytöllä
`fontcolor=white` on helpompi lukea. Kaikki vaihtoehdot: [Solmujen muodot](./shapes),
[Viivat ja kulmat](./line-styles), [Nuolenkärjet](./arrows) ja [Värit](./colors).

## Vasemmalta oikealle

Omalla rivillään oleva attribuutti koskee koko graafia. `rankdir=LR` saa piirroksen
kulkemaan oikealle, mikä sopii usein pitkille nimiöille.

```dot sample
digraph {
  rankdir=LR
  node [shape=box]
  "read the file" -> "find the words"
  "find the words" -> "count them"
}
```

## Solmut samalle tasolle

dot sijoittaa solmut tasoille (rank). Saat solmut vierekkäin kirjoittamalla ne
aaltosulkeisiin yhdessä `rank=same`:n kanssa. Aikajana toimii näin: vuodet muodostavat
ketjun, ja jokainen tapahtuma on samalla tasolla kuin sen vuosi.

```dot sample
digraph {
  node [shape=plaintext]
  2024 -> 2025 -> 2026
  node [shape=box]
  idea -> trial -> shop
  { rank=same; 2024; idea }
  { rank=same; 2025; trial }
  { rank=same; 2026; shop }
}
```

Lisää aiheesta sivulla [Tasot (rank)](./ranks).

## Klusterit

Jos haluat piirtää kehyksen joidenkin solmujen ympärille, sijoita ne `subgraph`-lauseeseen,
jonka nimi alkaa sanalla `cluster`. Muulla nimellä kehystä ei tule. `labeljust=l` sijoittaa
otsikot vasemmalle, pois kaaren tieltä.

```dot sample
digraph {
  labeljust=l
  subgraph cluster_shop {
    label="Shop"
    cart -> order
  }
  subgraph cluster_bank {
    label="Bank"; style=filled
    "check card" -> pay
  }
  order -> "check card"
}
```

Kaari voi myös päättyä kehykseen. Aseta `compound=true`, vie kaari sisällä olevaan
solmuun ja nimeä klusteri `lhead`-attribuutissa:

```dot sample
digraph {
  compound=true; ranksep=.8
  subgraph cluster_bank {
    label="Bank"
    check -> pay
  }
  order -> check [lhead=cluster_bank]
}
```

Lisää: [Klusterit](./clusters) ja [Kaaret klustereihin](./cluster-edges).

## Solmut, joissa on kenttiä

Solmu, jolla on `shape=record`, jaetaan jokaisen nimiönsä `|`-merkin kohdalta. Anna
kentälle nimi merkinnällä `<…>`, niin kaari voi päättyä siihen: kirjoita solmu,
kaksoispiste ja kenttä.

```dot sample
digraph {
  node [shape=record, height=.1]
  root [label="<l> | G | <r>"]
  left [label="<l> | E | <r>"]
  right [label="<l> | R | <r>"]
  root:l -> left
  root:r -> right
}
```

`height=.1` tekee solmuista niin matalia kuin niiden teksti sallii. Jos haluat värittää
yksittäisiä soluja tai tehdä useamman rivin korkuisia soluja, kirjoita nimiö sen sijaan
[taulukkona](./html-tables). Katso myös [Tietueet (record)](./records) ja
[Missä kaaret koskettavat solmua](./ports).

## Kun piirros kasvaa

Tässä on suurempi graafi, jossa on klustereita, yhteinen ulkoasu ja kaaria osien välillä:

```graphviz
digraph {
  nodesep=.2; ranksep=.4; labeljust=l
  node [shape=box, style="rounded,filled", fillcolor=white]
  subgraph cluster_read {
    label="Read"; style=filled; color="#80808030"; margin=30
    file -> lexer -> parser -> tree
    lexer -> errors
    parser -> errors
  }
  subgraph cluster_layout {
    label="Layout"; style=filled; color="#80808030"; margin=30
    ranks -> ordering -> places -> routes
    fonts -> sizes -> places
  }
  subgraph cluster_draw {
    label="Draw"; style=filled; color="#80808030"; margin=30
    shapes -> svg
    labels -> svg
    lines -> svg
    svg -> page
  }
  tree -> ranks [weight=5]
  tree -> sizes
  tree -> colors
  colors -> shapes
  places -> shapes
  sizes -> labels
  routes -> lines
  errors -> page
}
```

Nämä auttavat, kun piirros käy ahtaaksi:

- **Tila.** `nodesep` on tila solmujen välillä, `ranksep` tila tasojen välillä.
  Katso [Välit](./spacing).
- **Suorat pääviivat.** Kaari, jolla on suuri `weight`, pidetään lyhyenä ja suorana. Katso
  [Kaarten pituus ja paino](./edge-length#weight).
- **Vähemmän viivoja.** `concentrate=true` yhdistää vierekkäin kulkevat kaaret. Katso
  [Rinnakkaiset ja yhteiset kaaret](./parallel-edges#concentrate).
- **Suurin koko.** Asetuksella `size="6,4"` suurempaa piirrosta pienennetään, kunnes se
  mahtuu 6 × 4 tuuman alalle, teksti mukaan lukien. Katso [Piirroksen koko](./drawing-size#size).

```dot sample
digraph {
  nodesep=.1; ranksep=.3
  node [shape=box]
  main -> parse [weight=8]
  parse -> run [weight=8]
  main -> { init; cleanup }
  run -> { print; compare }
}
```

Muuta vähän ja katso piirrosta joka kerta. dot toimii parhaiten, kun sääntöjä on vähän, ja
yksikin lisäkaari voi siirtää kaiken. Se toimii neljässä vaiheessa, minkä tunteminen auttaa
näkemään, mitä attribuutti voi tehdä:

1. Se antaa jokaiselle solmulle tason. `rank`, `minlen` ja `constraint` vaikuttavat tässä.
2. Se järjestää kunkin tason solmut niin, että kaaria risteää vähän.
3. Se etsii paikat ja pitää kaaret lyhyinä. `weight` ja `nodesep` vaikuttavat tässä.
4. Se piirtää kaaret solmujen ympäri. `splines` kertoo, miten.

[A Technique for Drawing Directed Graphs](https://graphviz.org/documentation/TSE93.pdf)
selittää vaiheet kokonaan.

## Mitä seuraavaksi

- Jos kyse on verkoista tai jostain, jolla ei ole suuntaa, jatka
  [neato-oppaaseen](./tutorial-neato).
- Jos etsit avainsanaa, katso [Avainsanat A–Z](./a-z).
- Jos haluat piirrokset omalle sivustollesi, katso [Liitännäisen valinta](./plugins). Jos
  haluat tehdä niitä omassa koodissasi, katso [Aloitus](/fi/guide/getting-started).

*Tämä opas on mukailtu teoksesta
[Drawing graphs with dot](https://graphviz.org/pdf/dotguide.pdf), jonka ovat kirjoittaneet
Emden R. Gansner, Eleftherios Koutsofios ja Stephen North. Se on osa Graphviz-dokumentaatiota,
ja sen lisenssi on [EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
