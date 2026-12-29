---
description: Lisää solmuun kuva
sourceHash: 3912bca11326a0f3e01ace40a008252be816c60515484fb77a50d91e847b1be4
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-images';
</script>

# Kuvat solmuissa

Solmussa voi näkyä kuva, sen päällä tekstin kanssa tai ilman.

```dot sample
digraph {
  a [image="/img/key.svg", label="",
     shape=none]
  a -> login
}
```

Arvo on kuvan osoite, joka kirjoitetaan SVG:hen sellaisenaan. Kaksi asiaa on hyvä tietää,
kun käytät dot-enginea omalla sivullasi:

- dot-engine ei avaa kuvaa, joten ohjelmasi on kerrottava, miten suuri se on. Muuten tulee
  varoitus eikä kuvaa.
- SVG:n avaajan on päästävä tuohon osoitteeseen.

Ohje näyttää, miten molemmat tehdään: [Kuvat](/fi/guide/images).

## image {#image}

<KeywordFacts ids="attribute:image" />

Solmu kasvaa niin, että kuva mahtuu siihen, ja säilyttää muotonsa. Nimiö piirretään kuvan
päälle; `label=""` jättää sen pois. Pyöreässä solmussa kuvan kulmat työntyvät ulos.
Tietueet ja pisteet eivät näytä kuvaa.

```dot sample
digraph {
  a [image="/img/key.svg", shape=box]
  b [image="/img/key.svg", label=""]
}
```

Jos haluat tekstin kuvan viereen, käytä taulukkoa, jossa on
[`IMG`](./html-table-looks#img).

## imagescale {#imagescale}

<KeywordFacts ids="attribute:imagescale" />

Mitä kuvalle tapahtuu solmussa, joka on sitä suurempi. Oletuksena se säilyttää kokonsa.
Arvolla `true` se kasvaa niin paljon kuin voi muuttamatta mittasuhteitaan.

```dot sample
digraph {
  node [image="/img/key.svg", label="",
    shape=box, width=2, height=1.2]
  a
  b [imagescale=true]
}
```

Kun arvo on `width`, `height` tai `both`, vain kuvalle varattu tila kasvaa: leveyssuunnassa,
korkeussuunnassa tai molemmissa. SVG ei venytä kuvaa, joten kuva voi päätyä tuon tilan
yläreunaan tai vasempaan reunaan. Näin on myös Graphvizissä. Käytä arvoa `true`.

Jos solmussa on [`fixedsize=true`](./node-size#fixedsize) ja se on liian pieni, kuva
pienenee aina. Arvolla `imagescale=true` se myös keskitetään.

## imagepos {#imagepos}

<KeywordFacts ids="attribute:imagepos" />

Kuvan paikka solmussa, joka on sitä suurempi: `t`, `m` tai `b` (ylös, keskelle tai alas),
sitten `l`, `c` tai `r` (vasemmalle, keskelle tai oikealle).

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     label="", imagepos=tl,
     width=2, height=1.2]
}
```

Yhdessä attribuutin [`labelloc`](./label-position#labelloc) kanssa se sijoittaa tekstin kuvan
alle:

```dot sample
digraph {
  a [image="/img/key.svg", shape=box,
     width=1.4, height=1.1,
     imagepos=tc, labelloc=b]
}
```

## imagepath {#imagepath}

<KeywordFacts ids="attribute:imagepath" />

Luettelo hakemistoista, joista Graphviz etsii kuvaa, jos `image` on pelkkä tiedoston nimi,
ilman `/`-merkkiä. dot-engine ei avaa tiedostoja, joten tämä ei tee tässä mitään:
kirjoita koko osoite `image`-attribuuttiin.

```dot sample
digraph {
  imagepath="/img"
  a [image="/img/key.svg", label=""]
}
```

## shapefile ja custom {#shapefile}

<KeywordFacts ids="attribute:shapefile shape:custom" />

Vanhempi tapa. `shapefile` tekee kuvasta solmun muodon: kuvan kokoisen suorakulmion, sanoi
`shape` mitä tahansa. Se menee myös `image`-attribuutin edelle.

Se tekee tämän asettamalla `shape=custom`. Yksinään tuo muoto on tyhjä suorakulmio, ja siitä
tulee varoitus.

```dot sample
digraph {
  a [shapefile="/img/key.svg"]
  b [shape=custom]
  a -> b
}
```

## epsf {#epsf}

<KeywordFacts ids="shape:epsf" />

PostScript-kuvien muoto. SVG ei voi näyttää niitä, joten solmun kohdalle ei piirretä mitään.
Kaaret menevät sen keskipisteeseen. Graphvizissä ne päättyvät sen reunaan.

```dot sample
digraph {
  a -> b
  b [shape=epsf]
}
```
