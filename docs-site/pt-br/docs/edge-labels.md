---
description: Coloque um rótulo em uma aresta, ou apenas nas pontas dela
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Rótulos de arestas

O [`label`](./labels#label) de uma aresta fica ao lado do meio dela. Também pode haver um em
cada ponta.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot abre espaço para `label`. Não abre nenhum para os rótulos nas pontas, nem para um
[`xlabel`](./label-position#xlabel), por isso estes podem cobrir outras coisas.

## headlabel e taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

O texto onde a aresta termina e onde ela começa. Mantenha-o curto.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance e labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Movem os rótulos nas pontas. `labeldistance` é a distância deles até o nó: `2` é duas vezes
mais longe que o usual. `labelangle` os gira em torno da ponta da aresta, em graus no sentido
anti-horário; `0` fica sobre a linha.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Se apenas algumas arestas de um desenho do dot definem estes atributos, um rótulo de outra
aresta pode ser cortado na borda do desenho. Defina-os para todas as arestas para evitar isso.
No Graphviz, isso não acontece.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

A fonte dos rótulos nas pontas. O `label` do meio mantém a que vem de
[`fontname`](./fonts#fontname), `fontsize` e `fontcolor`.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Permite que o rótulo fique por cima de outras arestas e nós. O desenho pode então ficar mais
estreito.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Sublinha o rótulo e o une à aresta dele com uma linha, para que fique claro a qual aresta ele
pertence.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Escreve o rótulo ao longo da aresta. Funciona apenas para `label`, e não para rótulos no
estilo HTML. A documentação do Graphviz não o menciona.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
