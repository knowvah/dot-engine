---
sourceHash: 33ea7057e50342a8dd0ab93099ab42938be282fe1624152f35899bf9f7803a3a
description: Piirrä kaaret kaarevina, suorina tai suorakulmaisina
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Kaarten reititys

Yksi graafin attribuutti ratkaisee, miten kaikki kaaret kulkevat.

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

| Arvo | Kaaret |
|---|---|
| `true`, `spline` | Käyriä, jotka kiertävät solmut |
| `polyline` | Suoria osia, jotka kiertävät solmut |
| `ortho` | Osia, jotka kulkevat vain ylös, alas, vasemmalle ja oikealle |
| `line`, `false` | Yksi suora viiva, myös solmujen läpi |
| `curved` | Yksi käyrä, myös solmujen läpi |
| `none`, `""` | Kaaria ei piirretä |

dot aloittaa arvolla `true`, muut moottorit arvolla `line`. Näin neaton piirros hyötyy arvosta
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

Hyvä tietää:

- **`ortho`** ohittaa [portit](./ports) eikä jätä tilaa nimiöille: käytä attribuuttia
  [`xlabel`](./label-position#xlabel) eikä `label`.
- dotia lukuun ottamatta solmuja kiertävät käyrät vaativat, että solmut eivät mene
  päällekkäin.
- **`compound`** on fdp:tä varten: kaaret, jotka kiertävät myös klusterit.
- twopissa syklin kaaret voivat olla käyriä, vaikka Graphviz piirtää suorat viivat.
- Arvosta, jota se ei tunne, tulee varoitus, eikä mikään muutu.

## radius {#radius}

<KeywordFacts ids="attribute:radius" />

Pyöristää kaaren kulmat, pisteinä. Se toimii vain, kun `splines=ortho`.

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

[`style=rounded`](./line-styles#rounded) kaarella tekee saman, säteellä 12, mutta kirjoittaa
myös varoituksen.
