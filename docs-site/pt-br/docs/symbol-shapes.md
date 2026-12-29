---
description: Desenhe um arquivo, um banco de dados ou um componente
sourceHash: 63ef0f87d590942b2d65502f0e6473808888bdba0ec2484b6a4b063b2ad4a198
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Símbolos: arquivos, bancos de dados, componentes

Algumas formas representam uma coisa, o que ajuda em desenhos de software.

```dot sample
digraph {
  notes [shape=note]
  app [shape=component]
  users [shape=cylinder]
  notes -> app -> users
}
```

São nós como quaisquer outros: aceitam uma cor, e você pode lhes dar um
[tamanho](./node-size).

## Papéis e pastas {#note}

<KeywordFacts ids="shape:note shape:tab shape:folder" />

Uma folha com um canto dobrado, uma página com uma aba à esquerda e uma pasta com a aba à
direita.

```dot sample
graph {
  a [shape=note, label="a file"]
  b [shape=tab, label="a package"]
  c [shape=folder, label="a folder"]
}
```

## Dados e programas {#cylinder}

<KeywordFacts ids="shape:cylinder shape:component shape:box3d" />

O cilindro é o sinal usual de um banco de dados. O componente é o da UML. `box3d` é um
retângulo com profundidade.

```dot sample
graph {
  a [shape=cylinder, label="a database"]
  b [shape=component, label="a program"]
  c [shape=box3d, label="a server"]
}
```

Um cilindro aqui sempre tem um único contorno. No Graphviz, `peripheries=2` lhe dá um segundo.
