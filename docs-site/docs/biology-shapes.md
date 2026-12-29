---
description: Draw a genetic circuit
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Synthetic biology shapes

These twenty shapes follow SBOL Visual, a standard for drawing genetic designs.
Most of them sit on a line that stands for the DNA.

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

The text is drawn in the middle of the node, on top of the symbol. Two settings
prevent that: `labelloc=b` puts the text at the bottom, and a `height` of about
`0.9` makes room for it. The samples below use them. A `cds` has a frame, so its text can
stay in the middle.

## Genes {#promoter}

<KeywordFacts ids="shape:promoter shape:cds shape:terminator shape:utr" />

Where reading starts, the part that codes for a protein (`cds`), where reading
stops, and a part that is read but not translated (`utr`).

```dot sample
graph {
  node [labelloc=b, height=0.9]
  promoter [shape=promoter]
  cds [shape=cds, labelloc=c]
  terminator [shape=terminator]
  utr [shape=utr]
}
```

## Cutting and stability {#ribosite}

<KeywordFacts ids="shape:ribosite shape:proteasesite shape:rnastab shape:proteinstab" />

A cross marks a place where the RNA or the protein is cut. A circle marks a part
that keeps it stable. The stem tells the two apart: it is dotted for RNA.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  ribosite [shape=ribosite]
  proteasesite [shape=proteasesite]
  rnastab [shape=rnastab]
  proteinstab [shape=proteinstab]
}
```

## Building DNA {#primersite}

<KeywordFacts ids="shape:primersite shape:restrictionsite shape:insulator" />

The place where a primer binds, the place where an enzyme cuts, and a part that
shields its neighbours from each other.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  primersite [shape=primersite]
  restrictionsite [shape=restrictionsite]
  insulator [shape=insulator]
}
```

## Ends of a piece {#fivepoverhang}

<KeywordFacts ids="shape:fivepoverhang shape:threepoverhang shape:noverhang" />

Where one strand is longer than the other, at the 5′ or the 3′ end, or where
neither is.

```dot sample
graph {
  node [labelloc=b, height=0.9]
  fivepoverhang [shape=fivepoverhang]
  threepoverhang [shape=threepoverhang]
  noverhang [shape=noverhang]
}
```

## Joints and signatures {#assembly}

<KeywordFacts ids="shape:assembly shape:signature" />

The scar where two pieces were joined, and a sequence that names its maker. A
`signature` has a frame, so its text can stay in the middle.

```dot sample
graph {
  a [shape=assembly, label="scar",
     labelloc=b, height=0.9]
  b [shape=signature, label="made by us"]
}
```

## Arrows {#rpromoter}

<KeywordFacts ids="shape:rpromoter shape:lpromoter shape:rarrow shape:larrow" />

Wide arrows with room for text, to the right and to the left. They are useful
outside biology too.

```dot sample
graph {
  a [shape=rpromoter, label="go right"]
  b [shape=lpromoter, label="go left"]
  c [shape=rarrow, label="next"]
  d [shape=larrow, label="back"]
}
```
