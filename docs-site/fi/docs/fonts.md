---
description: Vaihda fonttia, sen kokoa ja väriä
sourceHash: 122c28a86648d4e15d73bea3a89ebeb0371d4733b54af770b15c0460da2e9e14
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Fontit

Teksti on mustaa, 14 pistettä korkeaa ja Times-fonttia, ellet määrää toisin.

```dot sample
digraph {
  node [fontname=Helvetica, fontsize=12]
  a -> b
  b [fontcolor=red]
}
```

Graafin, solmujen ja kaarten fontit asetetaan toisistaan erikseen. Jos haluat käyttää yhtä
fonttia kaikkialla, aseta se kolmesti:

```dot sample
digraph {
  graph [fontname="Courier"]
  node [fontname="Courier"]
  edge [fontname="Courier"]
  label="all the same"
  a -> b [label="yes"]
}
```

Jos haluat muuttaa vain osan nimiöstä, katso [HTML-tyylinen teksti](./html-text#font).

## fontname {#fontname}

<KeywordFacts ids="attribute:fontname" />

Fontin nimi. Fontti ei ole osa piirrosta: katsojalla on oltava se, tai hän näkee toisen. Jos
haluat antaa luettelon, pane nimien väliin pilkut, kuten CSS:ssä. Ensimmäistä olemassa
olevaa käytetään.

```dot sample
digraph {
  a [fontname="Helvetica"]
  b [fontname="Helvetica-Bold"]
  c [fontname="Georgia,serif"]
}
```

Yhdysmerkin jälkeiset `Bold`, `Italic` ja `Oblique` toimivat niissä fonteissa, jotka ovat
jokaisessa PostScript-tulostimessa, muun muassa Times, Helvetica ja Courier. Muissa
fonteissa käytä [HTML-tyylistä nimiötä](./html-text) ja merkintää `<B>` tai `<I>`.

Solmujen koko mitoitetaan tekstin leveyden mukaan kyseisessä fontissa. Miten dot-engine
mittaa sen, kerrotaan sivulla [Tekstin mittaus](/fi/guide/text-measurement).

## fontsize {#fontsize}

<KeywordFacts ids="attribute:fontsize" />

Koko pisteinä. Solmut kasvavat sen mukana. Käytä arvoa 1 tai suurempaa: Graphviz pitää
pienempää lukua arvona 1, ja dot-engine ei vielä tee niin.

```dot sample
digraph {
  a [fontsize=10]
  b
  c [fontsize=28]
}
```

## fontcolor {#fontcolor}

<KeywordFacts ids="attribute:fontcolor" />

Vain tekstin väri. Käytä nimeä, kuten `blue`, tai koodia, kuten `#3366cc`.

```dot sample
digraph {
  a [fontcolor=blue]
  b [fontcolor="#cc3300"]
}
```

Kaksi arvoa toimii tässä toisin. `none` antaa mustan tekstin, kun taas Graphviz ei piirrä
tekstiä lainkaan. Myös väriluettelo antaa mustan tekstin, ja tulee varoitus.

## fontnames {#fontnames}

<KeywordFacts ids="attribute:fontnames" />

Miten kolmen vanhan fontin nimet kirjoitetaan SVG:hen: Times, Helvetica ja Courier. Arvolla
`svg` Helveticasta tulee `sans-Serif` ja Courierista `monospace`. Ilman sitä tai arvoilla
`ps` ja `gd` nimi säilytetään, ja perään lisätään yleisnimi: `Helvetica,sans-Serif`. Muut
fontit eivät muutu.

```dot sample
digraph {
  fontnames=svg
  a [fontname="Helvetica"]
  b [fontname="Courier"]
}
```

Tätä tarvitaan harvoin.

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/docs/attrs/fontname/), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
