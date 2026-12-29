---
description: Desenhe várias arestas entre dois nós, ou mescle-as
sourceHash: 582e793abc6040198c5edee6d33d3ff39d370d3c4f5f6076790696896c415c4c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Arestas paralelas e compartilhadas

Escreva uma aresta duas vezes, e há duas arestas. Para ter apenas uma, use
[`strict`](./graphs#syntax-strict).

```dot sample
digraph {
  a -> b
  a -> b [color=red]
}
```

## key {#syntax-key}

<KeywordFacts ids="syntax:key" />

O nome de uma aresta. Se você escreve uma aresta de novo com o mesmo `key`, ela é a mesma
aresta, e você a modifica. Sem um `key`, seria uma segunda.

```dot sample
digraph {
  a -> b [key=main]
  a -> b [key=side]
  a -> b [key=main, color=red]
}
```

Ele precisa estar na própria aresta; em `edge [key=x]` não faz nada. Em um grafo `strict`, ele
não consegue criar uma segunda aresta.

## Várias linhas para uma aresta {#parallel}

<KeywordFacts ids="color:parallel" />

Uma lista de cores, com `:` entre elas, desenha uma linha para cada uma, lado a lado. A seta
tem a primeira cor.

```dot sample
digraph {
  rankdir=LR
  a -> b [color="red:gold:blue"]
  c -> d [color="black:invis:black"]
}
```

`invis` deixa um vão, o que produz uma linha dupla.

## concentrate {#concentrate}

<KeywordFacts ids="attribute:concentrate" />

Mescla arestas que seguem o mesmo caminho por um tempo. No dot, elas compartilham essa parte.

```dot sample
digraph {
  concentrate=true
  a -> b -> c -> d
  a -> d
  b -> d
}
```

Em todos os mecanismos, duas arestas entre os mesmos nós viram uma só, e ela mantém a cor da
primeira. No dot, `a -> b` e `b -> a` viram uma única linha com duas setas. Ali, arestas com
rótulos diferentes permanecem separadas.

## samehead e sametail {#samehead}

<KeywordFacts ids="attribute:samehead attribute:sametail" />

As arestas com o mesmo `samehead` se encontram em um único ponto onde terminam, e as que têm o
mesmo `sametail` começam em um único ponto. O valor é qualquer palavra que você quiser.

```dot sample
digraph {
  a -> c [samehead=x]
  b -> c [samehead=x]
  c -> d [sametail=y]
  c -> e [sametail=y]
}
```

Ele toma o lugar de uma [porta](./ports) nessa ponta.
