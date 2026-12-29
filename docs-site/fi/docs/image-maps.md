---
description: Tee kuvasta napsautettava
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kuvakartat

Kuvakartta kertoo, mitkä kuvan osat ovat linkkejä. Tarvitset sellaisen, jos näytät piirroksen
`<img>`-elementtinä, esimerkiksi PNG-kuvana, jonka teit SVG:stä. Aseta
[`URL`](./links#url) siihen, minkä pitää olla napsautettavaa.

## cmapx ja cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML:ää, jonka voit lisätä sivullesi.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  b [URL="https://example.com/b"]
  a -> b
}
```

```html
<map id="G" name="G">
<area shape="rect" id="node1" href="https://example.com/a" title="a" alt="" coords="5,5,77,53"/>
<area shape="rect" id="node2" href="https://example.com/b" title="b" alt="" coords="5,101,77,149"/>
</map>
```

Viittaa siihen kuvasta graafisi nimellä:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` noudattaa solmun muotoa. `cmapx_np` sisältää vain suorakulmioita ja jättää pois kaiken
muun, kuten kaarten viivat. dot-enginessä sen nimi kirjoitetaan yhdysmerkillä: `cmapx-np`.

Luvut ovat pikseleitä kuvassa, jossa niitä on 96 tuumaa kohti. Jos kuvasi on suurempi, aseta
[`dpi`](./drawing-size#dpi) sen mukaiseksi.

## imap ja imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Sama verkkopalvelimelle, joka etsii linkin itse. Tämä on vanha tapa; käytä `cmapx`-muotoa,
jos voit. dot-enginessä jälkimmäisen nimi on `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
