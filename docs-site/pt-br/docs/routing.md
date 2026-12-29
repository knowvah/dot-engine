---
description: Desenhe arestas curvas, retas ou com ângulos retos
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Roteamento de arestas

Um único atributo do grafo decide como todas as arestas correm.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  a -> b -> c
  a -> c -> d
}
```

## splines {#splines}

<KeywordFacts ids="attribute:splines type:splineType" />

| Valor | Arestas |
|---|---|
| `true`, `spline` | Curvas que contornam os nós |
| `polyline` | Trechos retos que contornam os nós |
| `ortho` | Trechos que vão apenas para cima, para baixo, para a esquerda e para a direita |
| `line`, `false` | Uma linha reta, mesmo através de nós |
| `curved` | Uma curva, mesmo através de nós |
| `none`, `""` | Nenhuma aresta é desenhada |

dot começa com `true`, os outros mecanismos com `line`. Isto é o que um desenho do neato ganha
com `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Bom saber:

- **`ortho`** ignora as [portas](./ports), e não abre espaço para rótulos: use
  [`xlabel`](./label-position#xlabel) em vez de `label`.
- Exceto no dot, as curvas em volta dos nós precisam de nós que não se sobreponham.
- **`compound`** é para o fdp: arestas que também contornam os clusters.
- No twopi, as arestas de um ciclo podem ser curvas onde o Graphviz desenha linhas retas.
- Para um valor que ele não conhece, há um aviso, e nada muda.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Arredonda os cantos de uma aresta, em pontos. Funciona apenas com `splines=ortho`.

```dot sample
digraph {
  splines=ortho
  node [shape=box]
  edge [radius=12]
  a -> b
  a -> c
  a -> d
}
```

[`style=rounded`](./line-styles#rounded) em uma aresta faz o mesmo, com um raio de 12, mas
também escreve um aviso.
