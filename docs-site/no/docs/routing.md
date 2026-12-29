---
description: Tegn kanter buede, rette eller med rette vinkler
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kantruting

Ett attributt på grafen bestemmer hvordan alle kantene går.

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

| Verdi | Kanter |
|---|---|
| `true`, `spline` | Kurver som går rundt nodene |
| `polyline` | Rette stykker som går rundt nodene |
| `ortho` | Stykker som bare går opp, ned, til venstre og til høyre |
| `line`, `false` | Én rett linje, også gjennom noder |
| `curved` | Én kurve, også gjennom noder |
| `none`, `""` | Ingen kanter tegnes |

dot starter med `true`, de andre motorene med `line`. Dette er hva en tegning fra neato vinner
på `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Greit å vite:

- **`ortho`** ignorerer [porter](./ports), og gir ikke plass til etiketter: bruk
  [`xlabel`](./label-position#xlabel) i stedet for `label`.
- Unntatt i dot trenger kurver rundt nodene noder som ikke overlapper.
- **`compound`** er for fdp: kanter som også går rundt klynger.
- I twopi kan kantene i en syklus være kurver der Graphviz tegner rette linjer.
- For en verdi den ikke kjenner, kommer det en advarsel, og ingenting endres.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Runder av hjørnene på en kant, i punkter. Den virker bare med `splines=ortho`.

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

[`style=rounded`](./line-styles#rounded) på en kant gjør det samme, med en radius på 12, men
skriver også en advarsel.
