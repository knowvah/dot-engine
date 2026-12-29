---
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
description: Piirrä verkkoja ja korjaa pituudet ja päällekkäisyydet vaihe vaiheelta
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Opas: verkkojen piirtäminen

Verkon tietokoneilla tai toisensa tuntevilla ihmisillä ei ole ylä- eikä alapäätä. Tällaisia
graafeja varten on neato. Tämä opas näyttää, miten sitä käytetään ja miten sitä autetaan, kun
piirros ei ole vielä hyvä. Jos DOT on sinulle uusi, aloita sivulta
[ensimmäiset piirroksesi](./tutorial-dot).

## Graafi ilman nuolia

Kirjoita `graph` eikä `digraph`, ja `--` eikä `->`. `layout=neato` valitsee moottorin.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Nimiöt, muodot, värit ja fontit toimivat samoin kuin dotissa. Tasoja ei ole, joten `rankdir` ja
`rank` eivät tee mitään.

Voit myös jättää attribuutin `layout` pois ja valita moottorin siellä, missä piirrät graafin,
kuten alla olevat esimerkit tekevät. [Asettelumoottorin valinta](./engines) kertoo, miten.

## Jouset

neato kuvittelee jousen jokaisen kahden solmun välille. Mitä useampi kaari tarvitaan, että
pääsee yhdestä toiseen, sitä pidempi jousi. Sitten se siirtää solmuja, kunnes jouset ovat niin
levossa kuin ne voivat olla. Näin graafissa lähellä toisiaan olevat solmut ovat lähellä toisiaan
myös piirroksessa, ja kaaret ovat suunnilleen yhtä pitkiä.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Pidemmät ja lyhyemmät kaaret

`len` on pituus, joka kaarella pitäisi olla, tuumina. Ilman sitä pituus on `1`. Tässä yksi kaari
on kaksi kertaa niin pitkä kuin muut:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato pääsee niin lähelle kuin pystyy, mutta myös muut jouset vetävät.

Kaarta, jolla on `style=invis`, ei piirretä, mutta sen jousi on olemassa. Käytä sellaista
pitämään kaksi solmua yhdessä tai erillään. Kaaren `weight` ei tee tässä mitään, ellet aseta
myös `mode=KK`. Katso [Kaarten pituus ja paino](./edge-length).

## Toinen aloitus

neato aloittaa paikoista, jotka näyttävät satunnaisilta mutta ovat joka kerta samat. Niinpä sama
teksti antaa saman piirroksen. Jos kaaret risteävät, vaikka niiden ei tarvitsisi, kokeile toista
aloitusta: lukua tai arvoa `self`, joka tekee ensin nopean asettelun. Poista tästä `start=self`,
niin kaksi kaarta risteää:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

On tavallista kokeilla muutamaa lukua ja pitää paras piirros.
[Lisää attribuutista `start`](./positions#start).

## Kiinteät paikat

`pos` kertoo, missä solmu on, tuumina, ensin oikealle ja sitten ylös. Kun lopussa on `!`, solmu
pysyy siinä. neato etsii paikat muille.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Käytä tätä karttaan tai pitämään tärkeät solmut siellä, missä lukijat odottavat niiden olevan.
Sivulla [Omat sijainnit](./positions) on lisää.

## Solmut toistensa päällä

neato katsoo jokaisen solmun keskikohtaa, ei sen kokoa. Suuret nimiöt voivat silloin peittää
toisensa. `overlap=false` siirtää solmut jälkikäteen erilleen, ja `sep` kertoo, paljonko tilaa
niiden ympärille jätetään.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Päällekkäisyyksien poistaminen](./overlap) luettelee muut tavat.

## Kaaret solmujen ympäri

Kaaret ovat suoria viivoja, myös silloin kun solmu on tiellä. Kun `splines=true`, ne kiertävät
sen. Se vaatii, että solmut eivät mene päällekkäin: jos menevät, aseta myös `overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Kaarten reititys](./routing) näyttää muut viivatyypit.

## Kaikki yhdessä

Tämä piirros näyttää, mitä koulu säilyttää tietokannassaan: suorakulmiot ovat asioita, ellipsit
sitä, mitä niistä tiedetään, ja vinoneliöt kertovat, miten ne liittyvät toisiinsa.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Mitä seuraavaksi

- **Yli muutama sata solmua?** [sfdp](./sfdp) on tehty suurille graafeille.
- **Rengas, tai renkaita keskipisteen ympärillä?** Katso [circo ja twopi](./circo-twopi).
- **Tarkempi hallinta:** sivulla [neato](./neato) on asetukset sille, miten se etsii ja milloin
  se lopettaa.
- **Omalla sivustollasi:** [Liitännäisen valinta](./plugins).

Menetelmä on kuvattu julkaisussa
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Tämä opas on mukailtu teoksesta
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf), jonka on kirjoittanut
Stephen C. North. Se on osa Graphviz-dokumentaatiota, ja sen lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
