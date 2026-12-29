---
description: Kirjoita välilyöntejä sisältäviä nimiä, pitkiä merkkijonoja ja kommentteja
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Nimet, merkkijonot ja kommentit

Solmujen nimet ja attribuuttien arvot noudattavat samoja sääntöjä. Pelkkä sana kelpaa
sellaisenaan. Kaikki muu kirjoitetaan lainausmerkkeihin.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Lainausmerkit eivät ole koskaan väärin. Jos et ole varma tai jos ohjelma kirjoittaa nimet,
pane ne kaikki lainausmerkkeihin.

## Pelkät sanat {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Kirjaimia, numeroita ja `_`, mutta ei numeroa alussa. Muiden kielten kirjaimet lasketaan
kirjaimiksi.

```dot sample
digraph {
  first_step -> café
}
```

Yhdysmerkki ei kuulu näihin: `a-b` on virhe, ja `"a-b"` on nimi.

## Luvut {#syntax-number}

<KeywordFacts ids="syntax:number" />

Luku ei tarvitse lainausmerkkejä. Siinä voi olla miinusmerkki ja desimaalipiste.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Nimiä verrataan tekstinä, joten `1` ja `1.0` ovat kaksi solmua. Heti luvun perässä oleva
kirjain katkaisee sen: `1a` antaa varoituksen ja kaksi solmua, `1` ja `a`.

## Lainausmerkeissä {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Kaksinkertaisten lainausmerkkien välissä kaikki on sallittua. Niiden sisällä lainausmerkki
kirjoitetaan `\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` ja `"a"` ovat sama solmu: lainausmerkit eivät kuulu nimeen.
[Nimiössä](./labels#type-escstring) myös muilla `\`-yhdistelmillä on merkitys.

## HTML-tyyliset {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Merkkien `<` ja `>` välissä oleva arvo luetaan HTML-tyylisenä tekstinä. Se on tarkoitettu
nimiöihin. Katso [teksti](./html-text) ja [taulukot](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Sulkeet kuuluvat siihen, mikä se on: `<a>` ja `"a"` ovat kaksi solmua.

## Pitkät merkkijonot {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Merkkijonon voi jakaa usealle riville kahdella tavalla. Yhdistä lainausmerkeissä olevat
merkkijonot merkillä `+` tai lopeta rivi merkkiin `\` lainausmerkkien sisällä. Kumpikaan ei
lisää tekstiin rivinvaihtoa.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Seuraavan rivin alussa olevat välilyönnit tulevat osaksi merkkijonoa, joten `+` on
helpompi pitää siistinä.

## Kommentit lukijalle {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Samat kuin C-kielessä ja komentotulkin skripteissä. `//` ja `#` ulottuvat rivin loppuun, ja
`/* … */` voi olla minkä tahansa pituinen.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Lainausmerkkien sisällä ne ovat tavallista tekstiä, joten merkkijonossa oleva verkko-osoite
on turvassa.

## Kommentit tulosteessa {#comment}

<KeywordFacts ids="attribute:comment" />

Teksti menee SVG:hen XML-kommenttina solmun tai kaaren viereen. Sitä ei näe piirroksessa.
Se auttaa löytämään kohdan tiedostosta.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Osia tästä sivusta on mukailtu
[Graphviz-dokumentaatiosta](https://graphviz.org/doc/info/lang.html), jonka lisenssi on
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
