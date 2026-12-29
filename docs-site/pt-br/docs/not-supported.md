---
description: Verifique se algo funciona aqui, e o que usar no lugar
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# O que não é suportado

O dot-engine recebe texto DOT e devolve texto. O que o Graphviz faz com arquivos, fontes e
telas foi deixado de fora de propósito. Cada parte abaixo cita uma alternativa, se houver. As
diferenças menores estão na página [Divergências conhecidas](/pt-br/divergences).

Se um grafo usar um atributo desta página, ele ainda é desenhado. O atributo não tem efeito.

## Formatos de saída

Pedir um destes é um erro. Os formatos que funcionam estão nas páginas [SVG](./svg),
[Formatos de dados](./formats) e [Mapas de imagem](./image-maps).

### Imagens feitas de pixels {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Desenhe um SVG e converta-o. Em um navegador, desenhe-o em um `<canvas>`; em outros lugares,
use uma ferramenta como `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Para impressão e programas de desenho {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Imprima o SVG em um PDF a partir de um navegador, ou converta-o com um programa de desenho.

```dot sample
digraph {
  a -> b
}
```

### Janelas e terminais {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Estes mostram o desenho na tela em vez de escrever um arquivo.

```dot sample
digraph {
  a -> b
}
```

### Outros nomes para formatos de texto {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Cada um tem outro formato que faz o mesmo ou quase:

| Em vez de | Use |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` com [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` ou `imap` |
| `svgz` | `svg`, comprimido com gzip |
| `svg_inline` | `svg`, sem o que vem antes de `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Atributos

### Páginas {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Para imprimir um desenho em várias folhas de papel.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Para fazer um desenho caber em uma página, use [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

O texto em JavaScript não tem codificação. Se você ler um arquivo que não esteja em UTF-8,
decodifique-o primeiro, com `TextDecoder` por exemplo.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

O dot-engine não lê arquivos de fontes. [Medição de texto](/pt-br/guide/text-measurement)
explica como informar a ele o tamanho das suas fontes.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Configurações para outras saídas, e para encontrar erros {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` é para imagens feitas de pixels. Os outros dois mostram aos desenvolvedores do
Graphviz o que se passa por dentro.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

O Graphviz também não o tem mais, e escreve um aviso. Use [`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programas e bibliotecas

| No Graphviz | Aqui |
|---|---|
| Opções do comando `dot` | [Migrando da linha de comando](/pt-br/guide/migrate-from-c-cli) |
| Janelas para ver e editar grafos: `gvedit`, `dotty`, `smyrna` | A [área de testes](/pt-br/playground) desenha enquanto você digita |
| Plugins para layouts, saída e imagens | Nenhum. [Imagens](/pt-br/guide/images) e tamanhos de texto vêm de funções que você define |
| As bibliotecas C, e as para Python, Perl, Tcl e outras | A [API JavaScript](/pt-br/guide/api) |
| `gvpack`, para juntar desenhos | [`pack`](./packing#pack) em um único grafo |
| `nop`, para arrumar um arquivo DOT | O formato de saída [`dot`](./formats#dot), que acrescenta posições |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` e outros programas que modificam um grafo | Execute-os antes de passar o texto ao dot-engine, ou modifique o grafo [em código](/pt-br/guide/build-a-graph) |
