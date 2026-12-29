---
description: Desenhe um circuito genético
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formas de biologia sintética

Estas vinte formas seguem o SBOL Visual, um padrão para desenhar projetos genéticos. A maioria
delas fica sobre uma linha que representa o DNA.

```dot sample
digraph {
  node [labelloc=b, height=0.9]
  p [shape=promoter, label="on"]
  r [shape=ribosite, label="cut"]
  c [shape=cds, label="gfp", labelloc=c]
  t [shape=terminator, label="stop"]
  { rank=same; p -> r -> c -> t }
}
```

O texto é desenhado no meio do nó, por cima do símbolo. Duas configurações evitam isso:
`labelloc=b` põe o texto na base, e um `height` de cerca de `0.9` abre espaço para ele. Os
exemplos abaixo as usam. Um `cds` tem uma moldura, por isso o texto dele pode ficar no meio.

## Genes {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Onde a leitura começa, a parte que codifica uma proteína (`cds`), onde a leitura termina e uma
parte que é lida mas não traduzida (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Corte e estabilidade {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Uma cruz marca um lugar onde o RNA ou a proteína é cortado. Um círculo marca uma parte que o
mantém estável. A haste distingue os dois: ela é pontilhada para o RNA.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Construção de DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

O lugar onde um primer se liga, o lugar onde uma enzima corta e uma parte que protege as
vizinhas uma da outra.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Extremidades de um pedaço {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Onde uma fita é mais longa que a outra, na extremidade 5′ ou na 3′, ou onde nenhuma é.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Junções e assinaturas {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

A cicatriz onde dois pedaços foram unidos, e uma sequência que identifica quem a fez. Uma
`signature` tem uma moldura, por isso o texto dela pode ficar no meio.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Setas {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Setas largas com espaço para texto, para a direita e para a esquerda. Elas são úteis também
fora da biologia.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
