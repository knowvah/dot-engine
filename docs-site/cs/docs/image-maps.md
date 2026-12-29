---
description: Udělejte obrázek klikatelným
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Obrázkové mapy

Obrázková mapa říká, které části obrázku jsou odkazy. Potřebujete ji, když kresbu ukazujete
jako `<img>`, například jako PNG, které jste vytvořili z SVG. Na to, co má jít kliknout,
nastavte [`URL`](./links#url).

## cmapx a cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML, které můžete vložit do své stránky.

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

Odkažte na ni z obrázku pomocí názvu svého grafu:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` sleduje tvar uzlu. `cmapx_np` má jen obdélníky a všechno ostatní vynechává,
například čáry hran. V dot-engine se jeho název píše se spojovníkem: `cmapx-np`.

Čísla jsou pixely obrázku s 96 na palec. Je-li váš větší, nastavte
[`dpi`](./drawing-size#dpi) tak, aby tomu odpovídalo.

## imap a imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Totéž pro webový server, který odkaz najde sám. Je to starý způsob; pokud můžete, použijte
`cmapx`. V dot-engine je název druhého z nich `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
