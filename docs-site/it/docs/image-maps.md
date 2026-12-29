---
description: Rendi cliccabile un'immagine
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mappe immagine

Una mappa immagine dice quali parti di un'immagine sono link. Ne hai bisogno se mostri il
disegno come `<img>`, per esempio un PNG che hai ricavato dall'SVG. Imposta
[`URL`](./links#url) su ciò che deve essere cliccabile.

## cmapx e cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML che puoi inserire nella tua pagina.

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

Collegala all'immagine, con il nome del tuo grafo:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` segue la forma di un nodo. `cmapx_np` ha solo rettangoli e tralascia tutto il resto,
come le linee degli archi. In dot-engine, il suo nome si scrive con un trattino: `cmapx-np`.

I numeri sono pixel di un'immagine a 96 per pollice. Se la tua è più grande, imposta
[`dpi`](./drawing-size#dpi) di conseguenza.

## imap e imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Lo stesso per un server web che trova il link da sé. È un modo vecchio; se puoi, usa `cmapx`.
In dot-engine, il nome del secondo è `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
