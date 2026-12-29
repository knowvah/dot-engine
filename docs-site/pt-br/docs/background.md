---
description: Desenhe suas próprias formas atrás do grafo
sourceHash: 0ab3ff4e9a7eaa620d3944ed11969dc4d10d84149863cfbe0add514369f2721f
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Desenhar no fundo

Você pode desenhar linhas e formas atrás do grafo, com operações na linguagem que o formato de
saída `xdot` usa.

```dot sample
digraph {
  _background="C 9 -lightblue
    P 4 0 0 62 0 62 54 0 54"
  a -> b
}
```

## _background {#_background}

<KeywordFacts ids="attribute:_background" />

Existe apenas no grafo. As posições são as do layout pronto, em pontos, com `0 0` embaixo à
esquerda. Portanto, você precisa saber onde os nós estão: calcule o layout primeiro e
[leia-as da saída](./results).

O desenho não cresce para acomodar as formas. O que fica para fora é cortado.

```dot sample
digraph {
  _background="c 3 -red
    L 2 0 54 62 54"
  a -> b
}
```

Se há um erro nas operações, nada é desenhado, e há um aviso.

## As operações {#type-xdot}

<KeywordFacts ids="type:xdot" />

| Operação | Desenha |
|---|---|
| `E x y w h`, `e x y w h` | Uma elipse em volta de `x y`; `w` é a metade da largura dela e `h` a metade da altura; `E` é preenchida |
| `P n …`, `p n …` | Um polígono com `n` cantos, cada um com um `x` e um `y`; `P` é preenchido |
| `L n …` | Uma linha por `n` pontos |
| `b n …`, `B n …` | Uma curva com `n` pontos de controle; `b` é preenchida |
| `C n -…` | Define a cor de preenchimento |
| `c n -…` | Define a cor das linhas |
| `S n -…` | Define o [estilo](./line-styles#style) das linhas |

Nas três últimas, `n` é o número de letras depois do `-`.

```dot sample
digraph {
  _background="C 4 -gold
    E 27 18 34 22
    S 6 -dashed c 4 -blue
    e 27 90 34 22"
  a -> b
}
```

Texto, a operação `T`, não é desenhado. Isso também vale no Graphviz.

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/docs/outputs/canon/#xdot), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
