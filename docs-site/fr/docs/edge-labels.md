---
description: Étiqueter une arête, ou seulement ses extrémités
sourceHash: 1f5e0165b749223512870cad53e84b8196fe581a29806885ec18a375f00f9f93
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Étiquettes d’arêtes

L’étiquette [`label`](./labels#label) d’une arête est à côté de son milieu. Il peut aussi y en
avoir une à chaque extrémité.

```dot sample
digraph {
  rankdir=LR
  order -> item [label="has", minlen=2,
    taillabel="1", headlabel="1..n"]
}
```

dot laisse de la place à `label`. Il n’en laisse ni aux étiquettes des extrémités ni à un
[`xlabel`](./label-position#xlabel), qui peuvent donc recouvrir d’autres choses.

## headlabel et taillabel {#headlabel}

<KeywordFacts ids="attribute:headlabel attribute:taillabel" />

Le texte là où l’arête se termine et là où elle commence. Gardez-le court.

```dot sample
digraph {
  node [shape=box]
  person -> car [headlabel="0..n  ",
    taillabel="  owner"]
}
```

## labeldistance et labelangle {#labeldistance}

<KeywordFacts ids="attribute:labeldistance attribute:labelangle" />

Déplacent les étiquettes des extrémités. `labeldistance` est leur éloignement du nœud : `2`
vaut deux fois plus loin que d’habitude. `labelangle` les fait tourner autour de l’extrémité
de l’arête, en degrés dans le sens inverse des aiguilles d’une montre ; `0` est sur la ligne.

```dot sample
digraph {
  edge [minlen=2]
  a -> b [headlabel="far",
    labeldistance=5]
  c -> d [headlabel="left",
    labelangle=60, labeldistance=3]
}
```

Si seules certaines arêtes d’un dessin de dot les définissent, une étiquette d’une autre arête
peut être coupée à la bordure du dessin. Définissez-les pour toutes les arêtes pour l’éviter.
Dans Graphviz, cela n’arrive pas.

## labelfontname, labelfontsize, labelfontcolor {#labelfontname}

<KeywordFacts ids="attribute:labelfontname attribute:labelfontsize attribute:labelfontcolor" />

La police des étiquettes des extrémités. Le `label` du milieu garde celle de
[`fontname`](./fonts#fontname), `fontsize` et `fontcolor`.

```dot sample
digraph {
  rankdir=LR
  edge [labelfontname="Courier",
    labelfontsize=11, labelfontcolor=red]
  a -> b [label="middle", minlen=2,
    headlabel="end", taillabel="start"]
}
```

## labelfloat {#labelfloat}

<KeywordFacts ids="attribute:labelfloat" />

Permet à l’étiquette de se trouver par-dessus d’autres arêtes et nœuds. Le dessin peut alors
être plus étroit.

```dot sample
digraph {
  a -> b [label="a long label",
    labelfloat=true]
  a -> c
}
```

## decorate {#decorate}

<KeywordFacts ids="attribute:decorate" />

Souligne l’étiquette et la relie à son arête par une ligne, pour qu’on voie clairement à
quelle arête elle appartient.

```dot sample
digraph {
  edge [decorate=true]
  a -> b [label="first"]
  a -> c [label="second"]
}
```

## labelaligned {#labelaligned}

<KeywordFacts ids="attribute:labelaligned" />

Écrit l’étiquette le long de l’arête. Il ne fonctionne que pour `label`, et pas pour les
étiquettes de type HTML. La documentation de Graphviz ne le mentionne pas.

```dot sample
digraph {
  rankdir=LR
  edge [labelaligned=true]
  a -> b [label="along"]
  a -> c [label="the edge"]
}
```
