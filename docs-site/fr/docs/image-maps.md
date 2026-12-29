---
description: Rendez une image cliquable
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Image maps

Une image map indique quelles parties d’une image sont des liens. Vous en avez besoin si vous
affichez le dessin sous forme d’`<img>`, par exemple un PNG que vous avez produit à partir du
SVG. Définissez [`URL`](./links#url) sur ce qui doit être cliquable.

## cmapx et cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

Du HTML que vous pouvez placer dans votre page.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  b [URL="https://example.com/b"]
  a -> b
}
```

```html
<map id="G" name="G">
<area shape="rect" id="node1" href="https://example.com/a" title="a" alt="" coords="5,5,77,53"/>
<area shape="rect" id="node2" href="https://example.com/b" title="b" alt="" coords="5,101,77,149"/>
</map>
```

Désignez-la depuis l’image, avec le nom de votre graphe :

```html
<img src="graph.png" usemap="#G">
```

`cmapx` suit la forme d’un nœud. `cmapx_np` n’a que des rectangles et omet tout le reste, comme
les lignes des arêtes. Dans dot-engine, son nom s’écrit avec un trait d’union : `cmapx-np`.

Les nombres sont les pixels d’une image à 96 par pouce. Si la vôtre est plus grande, définissez
[`dpi`](./drawing-size#dpi) en conséquence.

## imap et imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

La même chose pour un serveur web qui trouve le lien lui-même. C’est une ancienne méthode ;
utilisez `cmapx` si vous le pouvez. Dans dot-engine, le nom du second est `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
