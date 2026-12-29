---
description: Desenhe redes e ajuste comprimentos e sobreposições, passo a passo
sourceHash: 827b1563af042231c25b2bfe23fdb6f71f37fbd354c4b17b45b2ef4bcdafbc8d
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Tutorial: desenhar redes

Computadores em uma rede, ou pessoas que se conhecem, não têm parte de cima nem parte de
baixo. Para esses grafos existe o neato. Este tutorial mostra como usá-lo, e como ajudá-lo
quando um desenho ainda não está bom. Se DOT é novidade para você, comece por
[seus primeiros desenhos](./tutorial-dot).

## Um grafo sem setas

Escreva `graph` em vez de `digraph`, e `--` em vez de `->`. `layout=neato` escolhe o
mecanismo.

```dot sample
graph {
  layout=neato
  a -- b -- c -- a
  c -- d -- e
}
```

Rótulos, formas, cores e fontes funcionam como no dot. Não há níveis, portanto `rankdir` e
`rank` não fazem nada.

Você também pode omitir `layout` e escolher o mecanismo onde desenha o grafo, como fazem os
exemplos abaixo. [Escolher um mecanismo de layout](./engines) diz como.

## Molas

neato imagina uma mola entre cada par de nós. Quanto mais arestas são necessárias para ir de
um ao outro, mais longa é a mola. Depois, ele move os nós até que as molas fiquem o mais
relaxadas possível. Assim, nós que estão próximos no grafo ficam próximos no desenho, e as
arestas têm mais ou menos o mesmo comprimento.

```dot sample engine=neato
graph {
  node [shape=circle]
  hub -- { a; b; c; d }
  a -- a1 -- a2
  c -- c1 -- c2
}
```

## Arestas mais longas e mais curtas

`len` é o comprimento que uma aresta deve ter, em polegadas. Sem ele, esse valor é `1`. Aqui,
uma aresta tem o dobro do comprimento das outras:

```dot sample engine=neato
graph {
  hub -- { a; b; c }
  hub -- far [len=2, style=bold]
}
```

neato chega o mais perto que consegue, mas as outras molas também puxam.

Uma aresta com `style=invis` não é desenhada, mas a mola dela está lá. Use uma para manter
dois nós juntos, ou afastados. O `weight` de uma aresta não faz nada aqui, a menos que você
também defina `mode=KK`. Veja [Comprimento e peso das arestas](./edge-length).

## Outro início

neato começa em lugares que parecem aleatórios, mas são os mesmos a cada vez. Assim, o mesmo
texto produz o mesmo desenho. Se arestas se cruzam sem necessidade, tente outro início: um
número, ou `self`, que primeiro faz um layout rápido. Retire `start=self` aqui, e duas
arestas se cruzam:

```dot sample engine=neato
graph {
  start=self
  a -- b -- c -- d -- a
}
```

É normal experimentar alguns números e ficar com o melhor desenho.
[Mais sobre `start`](./positions#start).

## Lugares fixos

`pos` diz onde um nó está, em polegadas, primeiro para a direita e depois para cima. Com um
`!` no final, o nó fica ali. neato encontra lugares para os outros.

```dot sample engine=neato
graph {
  west [pos="0,0!", shape=box]
  east [pos="4,0!", shape=box]
  west -- a -- b -- east
  b -- c
}
```

Use isso para um mapa, ou para manter os nós importantes onde os leitores esperam
encontrá-los. [Suas próprias posições](./positions) tem mais sobre isso.

## Nós uns sobre os outros

neato considera o meio de cada nó, não o tamanho dele. Por isso, rótulos grandes podem cobrir
uns aos outros. `overlap=false` afasta os nós depois, e `sep` diz quanto espaço deixar em
volta deles.

```dot sample engine=neato
graph {
  overlap=false; sep="+8"
  node [shape=box]
  "mail server" -- { "web server"
    "file server"; "database"
    "backup"; "printer"; "phones" }
}
```

[Remover sobreposições](./overlap) lista as outras maneiras.

## Arestas em volta dos nós

As arestas são linhas retas, mesmo onde há um nó no caminho. Com `splines=true`, elas o
contornam. Isso exige nós que não se sobreponham: se eles se sobrepõem, defina também
`overlap=false`.

```dot sample engine=neato
graph {
  splines=true
  a [pos="0,0!"]; b [pos="1.5,0!"]
  c [pos="3,0!"]
  a -- b -- c
  a -- c
}
```

[Roteamento de arestas](./routing) mostra os outros tipos de linhas.

## Tudo junto

Este desenho mostra o que uma escola guarda em seu banco de dados: os retângulos são coisas,
as elipses são o que se sabe sobre elas, e os losangos dizem como elas se relacionam.

```graphviz engine=neato
graph {
  overlap=false
  node [shape=box]; course; institute; student
  node [shape=ellipse]
  { node [label="the name"]; name0; name1; name2 }
  code; grade; number
  node [shape=diamond, style=filled, color=lightgrey]
  "C-I"; "S-C"; "S-I"

  name0 -- course
  code -- course
  course -- "C-I"
  "C-I" -- institute
  institute -- name1
  institute -- "S-I"
  "S-I" -- student
  student -- grade
  student -- name2
  student -- number
  student -- "S-C"
  "S-C" -- course
}
```

## Próximos passos

- **Mais do que algumas centenas de nós?** [sfdp](./sfdp) é feito para grafos grandes.
- **Um anel, ou anéis em volta de um centro?** Veja [circo e twopi](./circo-twopi).
- **Controle mais fino:** [neato](./neato) tem as configurações de como ele busca, e de
  quando para.
- **No seu próprio site:** [Escolher um plugin](./plugins).

O método é descrito em
[Graph Drawing by Stress Majorization](https://graphviz.org/documentation/GKN04.pdf).

*Este tutorial é adaptado de
[Drawing graphs with neato](https://graphviz.org/pdf/neatoguide.pdf), de Stephen C. North,
parte da documentação do Graphviz, licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
