---
description: Dibuja un circuito genético
sourceHash: b704443f6223f74f56e8793df224a7b428567cfb8a82a9a7e36d787b260cf519
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Formas de biología sintética

Estas veinte formas siguen SBOL Visual, un estándar para dibujar diseños genéticos. La
mayoría se apoya en una línea que representa el ADN.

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

El texto se dibuja en el centro del nodo, encima del símbolo. Dos ajustes lo evitan:
`labelloc=b` pone el texto abajo, y un `height` de unos `0.9` le hace sitio. Los ejemplos
de abajo los usan. Un `cds` tiene un marco, así que su texto puede quedarse en el centro.

## Genes {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Donde empieza la lectura, la parte que codifica una proteína (`cds`), donde termina la
lectura y una parte que se lee pero no se traduce (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Corte y estabilidad {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

Una cruz marca un lugar donde se corta el ARN o la proteína. Un círculo marca una parte
que lo mantiene estable. El tallo distingue los dos: es de puntos para el ARN.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Construcción de ADN {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

El lugar donde se une un cebador, el lugar donde corta una enzima y una parte que aísla a
sus vecinas unas de otras.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Extremos de un fragmento {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Donde una hebra es más larga que la otra, en el extremo 5′ o en el 3′, o donde ninguna lo
es.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Uniones y firmas {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

La cicatriz donde se unieron dos fragmentos y una secuencia que identifica a su autor.
Una `signature` tiene un marco, así que su texto puede quedarse en el centro.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Flechas {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Flechas anchas con espacio para texto, hacia la derecha y hacia la izquierda. También son
útiles fuera de la biología.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
