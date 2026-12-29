---
description: Tyylittele SVG sivullasi
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS ja tunnisteet

SVG koostuu elementeistä kuten verkkosivukin. Jos lisäät sen sivullesi, voit tyylitellä sen
CSS:llä ja päästä jokaiseen solmuun skriptistä.

## svg {#svg}

<KeywordFacts ids="format:svg" />

Tavallinen tuloste. Jokainen solmu, kaari ja klusteri on ryhmä, jolla on `id`, `class` ja
`<title>`:

```dot sample
digraph {
  a -> b
}
```

```html
<g id="node1" class="node">
<title>a</title>
<ellipse … />
<text …>a</text>
</g>
```

Otsikko on solmun nimi. Kaarella se on `a->b`. Selaimet näyttävät sen vihjetekstinä. SVG:n
hakeminen neuvotaan sivulla [Renderöinti muihin muotoihin](/fi/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Oma `id` tunnisteen `node1` tilalle. Käytä kutakin vain kerran sivulla. Graafin `id` lisätään
myös kaikkien niiden tunnisteiden eteen, joita et aseta itse, jotta kaksi samalla sivulla
olevaa piirrosta ei sekoitu.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Yksi tai useampi CSS-luokka, välilyönneillä erotettuina. Ne lisätään luokkien `node`, `edge`,
`cluster` tai `graph` perään.

```dot sample
digraph {
  a [class="done"]
  b [class="open urgent"]
  a -> b
}
```

```css
.node.done ellipse { fill: palegreen; }
.node.urgent text { font-weight: bold; }
```

Solmun koko on määrätty ennen kuin CSS tulee mukaan, joten älä suurenna sillä tekstiä.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

CSS-tiedoston osoite SVG-tiedostolle, joka avataan sellaisenaan. Sivulla käytä sivun omaa
CSS:ää.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

Itse `<svg>`-elementin `id`. Sen sisällä olevat tunnisteet pysyvät ennallaan.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
