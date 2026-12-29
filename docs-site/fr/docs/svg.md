---
description: Mettez en forme le SVG sur votre page
sourceHash: fb6c5fc868f3fa63272540034c4089391e4cbb22c5c8943e4404176511ff488c
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# SVG, CSS et identifiants

Un SVG est fait d’éléments, comme une page web. Si vous le placez dans votre page, vous pouvez
le mettre en forme avec CSS et atteindre chaque nœud depuis un script.

## svg {#svg}

<KeywordFacts ids="format:svg" />

La sortie habituelle. Chaque nœud, arête et cluster est un groupe avec un `id`, une `class` et
un `<title>` :

```dot sample
digraph {
  a -> b
}
```

```html
<g id="node1" class="node">
<title>a</title>
<ellipse … />
<text …>a</text>
</g>
```

Le titre est le nom du nœud. Pour une arête, c’est `a->b`. Les navigateurs l’affichent comme
infobulle. La façon d’obtenir un SVG est décrite sur la page
[Rendu vers d’autres formats](/fr/guide/render-formats).

## id {#id}

<KeywordFacts ids="attribute:id" />

Un `id` à vous, à la place de `node1`. N’utilisez chacun qu’une seule fois sur une page. Un `id`
sur le graphe est aussi placé devant tous les identifiants que vous ne définissez pas, pour que
deux dessins sur une page ne se mélangent pas.

```dot sample
digraph {
  id=orders
  pay [id="step-pay"]
  pay -> send
}
```

## class {#class}

<KeywordFacts ids="attribute:class" />

Une ou plusieurs classes pour CSS, séparées par des espaces. Elles sont ajoutées à `node`,
`edge`, `cluster` ou `graph`.

```dot sample
digraph {
  a [class="done"]
  b [class="open urgent"]
  a -> b
}
```

```css
.node.done ellipse { fill: palegreen; }
.node.urgent text { font-weight: bold; }
```

La taille d’un nœud est fixée avant que le CSS intervienne ; n’agrandissez donc pas le texte
avec lui.

## stylesheet {#stylesheet}

<KeywordFacts ids="attribute:stylesheet" />

L’adresse d’un fichier CSS, pour un fichier SVG ouvert seul. Dans une page, utilisez le CSS de
la page.

```dot sample
digraph {
  stylesheet="graph.css"
  a -> b
}
```

## svgid {#svgid}

<KeywordFacts ids="attribute:svgid" />

L’`id` de l’élément `<svg>` lui-même. Les identifiants à l’intérieur restent tels quels.

```dot sample
digraph {
  svgid="order-graph"
  a -> b
}
```
