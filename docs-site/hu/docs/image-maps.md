---
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
description: Tegyen kattinthatóvá egy képet
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Képtérképek

A képtérkép megmondja, a kép mely részei hivatkozások. Akkor van rá szüksége, ha a rajzot
`<img>` elemként jeleníti meg, például az SVG-ből készített PNG-ként. Állítsa be az
[`URL`](./links#url) attribútumot azon, aminek kattinthatónak kell lennie.

## cmapx és cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML, amelyet beilleszthet az oldalába.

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

A képről hivatkozzon rá a gráf nevével:

```html
<img src="graph.png" usemap="#G">
```

A `cmapx` követi a csúcs alakzatát. A `cmapx_np` csak téglalapokat tartalmaz, és minden mást
elhagy, például az élek vonalait. A dot-engine-ben a nevét kötőjellel írjuk: `cmapx-np`.

A számok egy hüvelykenként 96 képpontos kép képpontjai. Ha az Öné nagyobb, állítsa be hozzá a
[`dpi`](./drawing-size#dpi) értékét.

## imap és imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Ugyanez olyan webszerverhez, amely maga keresi meg a hivatkozást. Ez régi módszer; ha teheti,
használja a `cmapx` formátumot. A dot-engine-ben a második neve `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
