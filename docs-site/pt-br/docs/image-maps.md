---
description: Torne uma imagem clicável
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Mapas de imagem

Um mapa de imagem diz quais partes de uma imagem são links. Você precisa de um se mostrar o
desenho como um `<img>`, como um PNG que você gerou a partir do SVG. Defina
[`URL`](./links#url) no que deve ser clicável.

## cmapx e cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML que você pode pôr na sua página.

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

Aponte para ele a partir da imagem, com o nome do seu grafo:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` segue a forma de um nó. `cmapx_np` só tem retângulos e deixa de fora todo o resto, como
as linhas das arestas. No dot-engine, o nome dele é escrito com um hífen: `cmapx-np`.

Os números são pixels de uma imagem com 96 por polegada. Se a sua for maior, defina
[`dpi`](./drawing-size#dpi) para corresponder.

## imap e imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

O mesmo para um servidor web que encontra o link por conta própria. Este é um jeito antigo; use
`cmapx` se puder. No dot-engine, o nome do segundo é `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
