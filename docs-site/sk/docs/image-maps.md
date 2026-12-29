---
description: Spravte obrázok klikateľným
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Obrázkové mapy

Obrázková mapa hovorí, ktoré časti obrázka sú odkazy. Potrebujete ju, ak zobrazujete kresbu ako
`<img>`, napríklad ako PNG, ktoré ste vytvorili zo SVG. Nastavte
[`URL`](./links#url) na to, na čo sa má dať kliknúť.

## cmapx a cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML, ktoré môžete vložiť do svojej stránky.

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

Odkážte naň z obrázka menom svojho grafu:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` sleduje tvar uzla. `cmapx_np` má len obdĺžniky a vynecháva všetko ostatné, napríklad
čiary hrán. V dot-engine sa jeho názov píše so spojovníkom: `cmapx-np`.

Čísla sú pixely obrázka s 96 pixelmi na palec. Ak je váš väčší, nastavte
[`dpi`](./drawing-size#dpi) tak, aby tomu zodpovedalo.

## imap a imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

To isté pre webový server, ktorý si odkaz nájde sám. Je to starý spôsob; ak môžete, použite
`cmapx`. V dot-engine je názov toho druhého `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
