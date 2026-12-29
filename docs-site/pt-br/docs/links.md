---
description: Torne nós e arestas clicáveis
sourceHash: 52fa22516de7f1b08b9a89e4f9380983b3857c4f8a5e58f337ca8b1a76b04149
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Links e dicas

Nós, arestas, clusters e o desenho inteiro podem ser links, e podem mostrar um texto quando o
ponteiro está sobre eles.

```dot sample
digraph {
  node [target=_blank]
  a [URL="https://example.com/a",
     tooltip="Open the page of a"]
  a -> b [tooltip="from a to b"]
}
```

Um navegador segue esses links somente se o SVG fizer parte da página, ou for aberto sozinho.
Em um `<img>` eles não fazem nada; use ali um [mapa de imagem](./image-maps).

Um link é escrito no SVG como está, também um que comece com `javascript:`. Se o grafo vier de
outra pessoa, limpe o SVG antes de mostrá-lo. `renderSvgInto`
[faz isso por conta própria](/pt-br/guide/browser).

## URL e href {#url}

<KeywordFacts ids="attribute:URL attribute:href" />

Dois nomes para a mesma coisa. Se os dois estiverem presentes, vale `href`. No endereço, `\N` é
o nome do nó, e `\T` e `\H` são as duas pontas de uma aresta.

```dot sample
digraph {
  node [URL="https://example.com/\N"]
  a -> b
  b -> c [label=more,
    href="https://example.com/\T-\H"]
}
```

Em uma aresta, o link fica na linha e em todos os rótulos dela.

## tooltip {#tooltip}

<KeywordFacts ids="attribute:tooltip" />

O texto que aparece quando o ponteiro repousa sobre algo. Funciona também sem um link. Um link
sem `tooltip` mostra o rótulo.

Na sua própria página, um nó sem preenchimento só tem uma dica no texto e no contorno.
Preencha-o com [`style=filled`](./fills), ou adicione este CSS à página:
`g.node a > * { pointer-events: all }`.

```dot sample
digraph {
  a [tooltip="The start"]
  a -> b [tooltip="A step"]
}
```

## target {#target}

<KeywordFacts ids="attribute:target" />

Onde o link abre. `_blank` é uma nova aba. Não faz nada sem um link.

```dot sample
digraph {
  a [URL="https://example.com",
     target=_blank]
}
```

## Partes de uma aresta {#edge-parts}

Uma aresta tem quatro partes que podem ser, cada uma, um link: a linha, o rótulo dela e os
rótulos nas duas pontas. O que você não define para uma parte vem de `URL`, `tooltip` e
`target`.

### A linha {#edgeurl}

<KeywordFacts ids="attribute:edgeURL attribute:edgehref attribute:edgetooltip attribute:edgetarget" />

```dot sample
digraph {
  a -> b [label=both,
    edgeURL="https://example.com/line",
    edgetooltip="The line",
    edgetarget=_blank]
  b -> c [edgehref="https://example.com"]
}
```

### O rótulo {#labelurl}

<KeywordFacts ids="attribute:labelURL attribute:labelhref attribute:labeltooltip attribute:labeltarget" />

```dot sample
digraph {
  a -> b [label=one,
    labelURL="https://example.com/label",
    labeltooltip="The label",
    labeltarget=_blank]
  b -> c [label=two,
    labelhref="https://example.com"]
}
```

### A ponta final (head) {#headurl}

<KeywordFacts ids="attribute:headURL attribute:headhref attribute:headtooltip attribute:headtarget" />

Estes são para o [`headlabel`](./edge-labels#headlabel). Sem um, não há nada em que clicar.

```dot sample
digraph {
  edge [labeldistance=2.5]
  a -> b [headlabel=in,
    headURL="https://example.com/head",
    headtooltip="The head",
    headtarget=_blank]
  b -> c [headlabel=in,
    headhref="https://example.com"]
}
```

### A ponta inicial (tail) {#tailurl}

<KeywordFacts ids="attribute:tailURL attribute:tailhref attribute:tailtooltip attribute:tailtarget" />

O mesmo para o `taillabel`.

```dot sample
digraph {
  edge [labeldistance=2.5 labelangle=-45]
  a -> b [taillabel=out,
    tailURL="https://example.com/tail",
    tailtooltip="The tail",
    tailtarget=_blank]
  b -> c [taillabel=out,
    tailhref="https://example.com"]
}
```
