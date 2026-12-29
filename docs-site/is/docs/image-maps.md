---
description: Gerðu mynd smellanlega
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Myndakort

Myndakort segir hvaða hlutar myndar eru tenglar. Þú þarft það ef þú sýnir teikninguna sem
`<img>`, svo sem PNG sem þú bjóst til úr SVG-skránni. Stilltu [`URL`](./links#url) á það
sem á að vera smellanlegt.

## cmapx og cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML sem þú getur sett inn í síðuna þína.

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

Vísaðu á það frá myndinni, með nafni grafsins þíns:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` fylgir lögun hnúts. `cmapx_np` hefur aðeins rétthyrninga og sleppir öllu öðru, svo
sem línum leggja. Í dot-engine er nafn þess skrifað með bandstriki: `cmapx-np`.

Tölurnar eru dílar á mynd með 96 í tommu. Ef þín er stærri skaltu stilla
[`dpi`](./drawing-size#dpi) til samræmis.

## imap og imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Það sama fyrir vefþjón sem finnur tengilinn sjálfur. Þetta er gömul leið; notaðu `cmapx` ef
þú getur. Í dot-engine er nafn hins síðara `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
