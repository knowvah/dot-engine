---
description: Écrivez une formule dans une étiquette
sourceHash: 2e2f161c21d5dc7a5f7bc7f276a5f5d8124ef4ce2eb99f5bb0fef06e94b88e00
---
<!-- SPDX-License-Identifier: EPL-2.0 -->
<script setup>
import '../../.vitepress/theme/sample-math';
</script>

# Formules en LaTeX

Les étiquettes peuvent contenir des formules en LaTeX. C’est un ajout de dot-engine : Graphviz
dessine le texte de la formule, ou signale une erreur.

```dot sample
digraph {
  node [labelformat=latex]
  a [label="\frac{a}{b}"]
  b [label="\sqrt{x^2 + 1}"]
  a -> b
}
```

Sur votre propre page, il vous faut aussi le paquet `@knowvah/dot-engine-mathjax`. Le guide
indique [comment l’ajouter](/fr/guide/api#setmathrenderer). Sans lui, l’étiquette est
« Install a math renderer ».

Une formule contenant une faute s’affiche comme « Invalid LaTeX ». L’erreur dit ce qui ne va
pas.

## labelformat {#labelformat}

<KeywordFacts ids="attribute:labelformat" />

Avec `latex`, toute l’étiquette est une seule formule. Cela fonctionne pour les étiquettes des
nœuds, des arêtes, des clusters et du graphe, et pour celles aux extrémités d’une arête.

```dot sample
digraph {
  a [labelformat=latex,
     label="\sum_{i=1}^{n} i"]
  a -> b [labelformat=latex,
     label="\Delta x"]
}
```

- Les mots sont dessinés comme des variables. Mettez le texte dans `\text{…}`.
- La taille et la couleur viennent de [`fontsize`](./fonts#fontsize) et
  [`fontcolor`](./fonts#fontcolor). La police est toujours celle des formules.
- `\N` reste le [nom du nœud](./labels#syntax-escape-n), et `\n` commence une nouvelle ligne,
  mais seulement si aucune lettre ne suit : `\nu` est une lettre grecque.
- Il ne fait rien pour les enregistrements (records) et les étiquettes de type HTML, et donne un
  avertissement.

## Formules sur plusieurs lignes {#lines}

Mettez les lignes dans un environnement tel que `aligned`. Chaque `&` est un endroit où les
lignes sont alignées, et `\\` commence la ligne suivante.

```dot sample
digraph {
  a [labelformat=latex,
     label="\begin{aligned}
y &= (x + 1)^2 \\
  &= x^2 + 2x + 1
\end{aligned}"]
}
```

D’un document LaTeX, copiez une formule, avec le `\begin{…}` et le `\end{…}` qui l’entourent :
sans eux, `&` est une erreur. Laissez de côté `\documentclass`, `\usepackage` et
`\begin{document}`. Une étiquette contient une formule, pas un document.

## MATH {#math}

<KeywordFacts ids="html:MATH" />

Une formule à l’intérieur d’une [étiquette de type HTML](./html-text), à côté d’un texte ou dans
une cellule d’un tableau.

```dot sample
digraph {
  a [label=<Energy: <MATH
>E = mc^2</MATH>>]
  b [label=<<FONT COLOR="red"
><MATH>x &lt; \pi</MATH></FONT>>]
}
```

La taille et la couleur viennent du [`FONT`](./html-text#font) qui l’entoure. Écrivez `&lt;`
pour `<` et `&amp;` pour `&`. Les grands signes comme `\sum` sont plus petits ici, pour tenir
dans une ligne de texte.
