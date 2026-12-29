---
description: Rita kanter böjda, raka eller med räta vinklar
sourceHash: 5d0c9e7f64d50fa4749b8320c50822ef4953bfeaa652f8019f368e8b79b2284e
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kantdragning

Ett attribut på grafen avgör hur alla kanter löper.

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

| Värde | Kanter |
|---|---|
| `true`, `spline` | Kurvor som går runt noderna |
| `polyline` | Raka bitar som går runt noderna |
| `ortho` | Bitar som bara går uppåt, nedåt, åt vänster och åt höger |
| `line`, `false` | En enda rak linje, också genom noder |
| `curved` | En enda kurva, också genom noder |
| `none`, `""` | Inga kanter ritas |

dot börjar med `true`, de andra motorerna med `line`. Det här är vad en ritning från neato
vinner på `true`:

```dot sample engine=neato
digraph {
  splines=true
  node [pin=true]
  a [pos="0,0"]; b [pos="1.3,0"]
  c [pos="2.6,0"]
  a -> c
}
```

Bra att veta:

- **`ortho`** ignorerar [portar](./ports), och gör ingen plats för etiketter: använd
  [`xlabel`](./label-position#xlabel) i stället för `label`.
- Utom i dot kräver kurvor runt noderna noder som inte överlappar.
- **`compound`** är för fdp: kanter som också går runt kluster. I twopi kan en cykel ritas med
  kurvor där Graphviz ritar raka linjer.
- För ett värde som den inte känner till kommer en varning, och ingenting ändras.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Rundar av en kants hörn, i punkter. Det fungerar bara med `splines=ortho`.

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

[`style=rounded`](./line-styles#rounded) på en kant gör detsamma, med radien 12, men skriver
också en varning.
