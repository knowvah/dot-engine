---
description: Escolha as pontas de uma aresta
sourceHash: 866723882e2b73d3a6669f518079e17adb4f86be423d11f13ea888c296eff2a0
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pontas de seta

Em um `digraph`, toda aresta termina em uma seta. Você pode escolher a forma e o tamanho dela,
e colocar uma na outra ponta também.

```dot sample
digraph {
  rankdir=LR
  client -> server [dir=both,
    arrowtail=odot, arrowhead=vee]
}
```

## dir {#dir}

<KeywordFacts ids="attribute:dir type:dirType" />

Quais pontas têm uma seta. Muda apenas o desenho: em `a -> b`, `a` continua acima de `b`.

```dot sample
digraph {
  rankdir=LR
  a -> forward
  b -> back [dir=back]
  c -> both [dir=both]
  d -> none [dir=none]
}
```

Um `graph` não direcionado não tem setas até que você defina `dir`.

## arrowhead e arrowtail {#arrowhead}

<KeywordFacts ids="attribute:arrowhead attribute:arrowtail type:arrowType" />

A forma no final e no início da aresta. `arrowtail` só aparece com `dir=both` ou `dir=back`:
esta é a razão usual pela qual ele parece não fazer nada.

```dot sample
digraph {
  rankdir=LR
  order -> item [dir=both,
    arrowtail=diamond, arrowhead=none]
}
```

Os nomes são em letras minúsculas. Para um nome que ele não conhece, o dot-engine desenha a
seta normal. O Graphviz não desenha nenhuma, e escreve um aviso.

## arrowsize {#arrowsize}

<KeywordFacts ids="attribute:arrowsize" />

Deixa as setas maiores ou menores: `2` é duas vezes maior. Elas também crescem com uma linha
grossa.

```dot sample
digraph {
  rankdir=LR
  a -> small [arrowsize=0.5]
  b -> large [arrowsize=2]
}
```

## Triângulos {#normal}

<KeywordFacts ids="arrow:normal arrow:inv arrow:empty arrow:invempty" />

A seta normal, e a mesma ao contrário. `empty` e `invempty` são nomes mais antigos para
`onormal` e `oinv`.

```dot sample
digraph {
  rankdir=LR
  edge [arrowsize=2, arrowhead=none]
  a -> normal [arrowhead=normal]
  b -> inv [arrowhead=inv]
  c -> empty [arrowhead=empty]
  d -> invempty [arrowhead=invempty]
}
```

## Retângulos, pontos e linhas {#box}

<KeywordFacts ids="arrow:box arrow:diamond arrow:dot arrow:tee" />

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> box [arrowhead=box]
  b -> diamond [arrowhead=diamond]
  c -> dot [arrowhead=dot]
  d -> tee [arrowhead=tee]
}
```

## Pontas e curvas {#vee}

<KeywordFacts ids="arrow:vee arrow:open arrow:crow arrow:curve arrow:icurve" />

`open` é um nome mais antigo para `vee`. `crow` é o sinal de "muitos" em um diagrama de banco
de dados.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> vee [arrowhead=vee]
  b -> open [arrowhead=open]
  c -> crow [arrowhead=crow]
  d -> curve [arrowhead=curve]
  e -> icurve [arrowhead=icurve]
}
```

## Sem seta {#none}

<KeywordFacts ids="arrow:none" />

A linha vai até o nó. Dentro de uma [sequência](#multiple), `none` é um pequeno trecho de
linha simples.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> none [arrowhead=none]
  b -> gap [arrowhead=dotnonedot]
}
```

## Formas vazadas e meias formas {#o}

<KeywordFacts ids="arrow:o arrow:l arrow:r" />

Letras na frente de um nome:

- `o` deixa a forma vazada. Para `normal`, `inv`, `box`, `diamond` e `dot`.
- `l` desenha apenas a metade esquerda, `r` apenas a direita, vistas ao longo da aresta. Para
  todas as formas, exceto `dot`.

Você pode usar as duas: `olbox`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> odiamond [arrowhead=odiamond]
  b -> lnormal [arrowhead=lnormal]
  c -> rnormal [arrowhead=rnormal]
  d -> olbox [arrowhead=olbox]
}
```

Sempre escreva uma forma depois delas. Uma letra sozinha significa a seta normal no Graphviz,
mas o dot-engine a ignora.

## Letras antigas {#e}

<KeywordFacts ids="arrow:e arrow:half" />

`e` é o mesmo que `o`, e `half` o mesmo que `l`. Você pode vê-las em arquivos antigos, como
`ediamond` e `halfopen`.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=2]
  a -> ediamond [arrowhead=ediamond]
  b -> halfopen [arrowhead=halfopen]
}
```

## Várias formas {#multiple}

<KeywordFacts ids="arrow:multiple" />

Escreva até quatro nomes um depois do outro. O primeiro é o que fica junto ao nó.

```dot sample
digraph {
  rankdir=LR; edge [arrowsize=1.5]
  one -> many [arrowhead=crowtee]
  a -> b [arrowhead=invdot]
  c -> d [arrowhead=normalnormal]
}
```

*Partes desta página são adaptadas da
[documentação do Graphviz](https://graphviz.org/doc/info/arrows.html), licenciada sob a
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
