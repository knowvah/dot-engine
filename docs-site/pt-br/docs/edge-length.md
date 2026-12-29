---
description: Deixe uma aresta mais longa, mais curta ou mais reta
sourceHash: 6c9a090e88fee634b5db5ec1dd6b3106a8395e88373dce508a8abc9d1d4889de
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Comprimento e peso das arestas

dot e os mecanismos com molas medem uma aresta de maneiras diferentes, por isso cada um tem o
próprio atributo.

```dot sample
digraph {
  a -> b [minlen=2]
  a -> c
}
```

| Você usa | Para o comprimento | Para a tração |
|---|---|---|
| dot | [`minlen`](#minlen), em ranks | [`weight`](#weight) |
| neato, fdp | [`len`](#len), em polegadas | [`weight`](#weight) |

Nos outros mecanismos, você não pode definir o comprimento de uma aresta.

## minlen {#minlen}

<KeywordFacts ids="attribute:minlen" />

O menor número de ranks entre os dois nós. Com `0`, eles podem estar no mesmo rank. A parte
fracionária é cortada: `1.7` é `1`.

```dot sample
digraph {
  a -> b [minlen=3]
  a -> c [minlen=0]
}
```

É um mínimo: a aresta fica mais longa se outras arestas afastam os nós.

## len {#len}

<KeywordFacts ids="attribute:len" />

O comprimento que o mecanismo tenta dar à aresta, do centro de um nó ao centro do outro.
Raramente fica exato, porque as arestas puxam umas às outras.

```dot sample engine=neato
graph {
  a -- b [len=2.5]
  a -- c
  a -- d
}
```

## weight {#weight}

<KeywordFacts ids="attribute:weight" />

Quão importante a aresta é. No **dot**, uma aresta com peso alto fica mais curta e mais reta.
Aqui, ele coloca `c` diretamente abaixo de `a`:

```dot sample
digraph {
  a -> b
  a -> c [weight=9]
}
```

No dot, o valor precisa ser um número inteiro; `0` também funciona, e significa que a aresta
não importa para o layout.

No **fdp**, um peso mais alto puxa os nós para a distância que `len` pede. No **neato**, isso
vale apenas com [`mode=KK`](./neato#mode). Nos outros modos dele, e no circo, no osage e no
sfdp, `weight` não faz nada.

```dot sample engine=neato
graph {
  mode=KK
  a -- b -- c -- d -- a
  a -- c [len=2, weight=9]
}
```

No **twopi**, uma aresta com `weight=0` não conta quando o mecanismo procura o caminho até o
centro.

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/attrs/weight/), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
