---
description: Tegn kanter buede, lige eller med rette vinkler
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kantføring

Én attribut på grafen bestemmer, hvordan alle kanterne løber.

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

| Værdi | Kanter |
|---|---|
| `true`, `spline` | Kurver, der går uden om knuderne |
| `polyline` | Lige stykker, der går uden om knuderne |
| `ortho` | Stykker, der kun går op, ned, til venstre og til højre |
| `line`, `false` | Én lige linje, også gennem knuder |
| `curved` | Én kurve, også gennem knuder |
| `none`, `""` | Ingen kanter tegnes |

dot starter med `true`, de andre motorer med `line`. Dette vinder en tegning fra neato ved
`true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Godt at vide:

- **`ortho`** ignorerer [porte](./ports) og gør ikke plads til etiketter: brug
  [`xlabel`](./label-position#xlabel) i stedet for `label`.
- Undtagen i dot kræver kurver uden om knuderne knuder, der ikke overlapper.
- **`compound`** er til fdp: kanter, der også går uden om clustere. I twopi kan en kredsløkke
  blive tegnet med kurver, hvor Graphviz tegner rette linjer.
- For en værdi, den ikke kender, kommer der en advarsel, og intet ændres.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Afrunder hjørnerne på en kant, i punkter. Den virker kun med `splines=ortho`.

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

[`style=rounded`](./line-styles#rounded) på en kant gør det samme, med en radius på 12, men
skriver også en advarsel.
