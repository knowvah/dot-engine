---
description: Écrivez des noms avec des espaces, de longues chaînes et des commentaires
sourceHash: 6057e019a44ef6a10e3db005e2ad79bdd904e910e1f9103a5b7d278950da4594
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Noms, chaînes et commentaires

Les noms de nœuds et les valeurs d’attributs suivent les mêmes règles. Un mot simple peut
s’écrire tel quel. Tout le reste va entre guillemets.

```dot sample
digraph {
  start -> "make tea"
  "make tea" -> 2 -> "3 pm"
}
```

Les guillemets ne sont jamais une erreur. Si vous n’êtes pas sûr, ou si un programme écrit les
noms, mettez-les tous entre guillemets.

## Mots simples {#syntax-unquoted-name}

<KeywordFacts ids="syntax:unquoted-name" />

Des lettres, des chiffres et `_`, mais pas de chiffre au début. Les lettres d’autres langues
comptent comme des lettres.

```dot sample
digraph {
  first_step -> café
}
```

Le trait d’union n’en fait pas partie : `a-b` est une erreur, et `"a-b"` est un nom.

## Nombres {#syntax-number}

<KeywordFacts ids="syntax:number" />

Un nombre n’a pas besoin de guillemets. Il peut avoir un signe moins et un point décimal.

```dot sample
graph {
  1 -- -2.5
  1 -- .5
}
```

Les noms sont comparés comme du texte, donc `1` et `1.0` sont deux nœuds. Une lettre placée
juste après un nombre le coupe : `1a` donne un avertissement et deux nœuds, `1` et `a`.

## Entre guillemets {#syntax-quoted-string}

<KeywordFacts ids="syntax:quoted-string" />

Entre guillemets doubles, tout est permis. Écrivez un guillemet à l’intérieur sous la forme
`\"`.

```dot sample
digraph {
  "node" -> "say \"hi\""
}
```

`a` et `"a"` sont le même nœud : les guillemets ne font pas partie du nom. Dans une
[étiquette](./labels#type-escstring), d’autres combinaisons avec `\` ont aussi un sens.

## De type HTML {#syntax-html-string}

<KeywordFacts ids="syntax:html-string" />

Une valeur entre `<` et `>` est lue comme du texte de type HTML. Elle est destinée aux
étiquettes. Voir le [texte](./html-text) et les [tableaux](./html-tables).

```dot sample
digraph {
  a [label=<<B>bold</B> or not>]
}
```

Les chevrons font partie de ce qu’elle est : `<a>` et `"a"` sont deux nœuds.

## Longues chaînes {#syntax-string-concatenation}

<KeywordFacts ids="syntax:string-concatenation syntax:line-continuation" />

Il y a deux façons de répartir une chaîne sur plusieurs lignes. Joignez des chaînes entre
guillemets avec `+`, ou terminez une ligne par `\` à l’intérieur des guillemets. Aucune des deux
n’ajoute de saut de ligne au texte.

```dot sample
digraph {
  a [label="one long " + "label"]
  b [label="another \
long label"]
}
```

Les espaces au début de la ligne suivante font partie de la chaîne ; `+` est donc plus facile à
garder bien présenté.

## Commentaires pour le lecteur {#syntax-line-comment}

<KeywordFacts ids="syntax:line-comment syntax:block-comment syntax:hash-comment" />

Les mêmes qu’en C et dans les scripts shell. `//` et `#` vont jusqu’à la fin de la ligne, et
`/* … */` peut avoir n’importe quelle longueur.

```dot sample
digraph {
  # the whole line
  a -> b  // the rest of the line
  /* b -> c
     c -> d */
}
```

Entre guillemets, c’est du texte ordinaire ; une adresse web dans une chaîne ne risque donc
rien.

## Commentaires dans la sortie {#comment}

<KeywordFacts ids="attribute:comment" />

Le texte va dans le SVG sous forme de commentaire XML, à côté du nœud ou de l’arête. Vous ne le
voyez pas dans le dessin. Il vous aide à retrouver un endroit dans le fichier.

```dot sample
digraph {
  comment="made by hand"
  a -> b [comment="the only edge"]
}
```

*Certaines parties de cette page sont adaptées de la
[documentation de Graphviz](https://graphviz.org/doc/info/lang.html), publiée sous licence
[EPL-2.0](https://www.eclipse.org/legal/epl-2.0/).*
