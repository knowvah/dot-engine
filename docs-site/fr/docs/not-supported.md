---
description: Vérifiez si une chose fonctionne ici, et quoi utiliser à la place
sourceHash: 94bc877a25ef62ea5d08e693fef9a7b73ef8f0a948261d15c1ce09133155aa74
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Ce qui n’est pas pris en charge

dot-engine prend du texte DOT et vous rend du texte. Ce que Graphviz fait avec les fichiers, les
polices et les écrans est volontairement laissé de côté. Chaque partie ci-dessous nomme une
solution de remplacement, s’il y en a une. Les différences plus petites sont sur la page
[Divergences connues](/fr/divergences).

Si un graphe utilise un attribut de cette page, il est quand même dessiné. L’attribut n’a aucun
effet.

## Formats de sortie

Demander l’un de ces formats est une erreur. Les formats qui fonctionnent sont sur les pages
[SVG](./svg), [Formats de données](./formats) et [Image maps](./image-maps).

### Images faites de pixels {#png}

<KeywordFacts ids="format:png format:jpg format:jpeg format:jpe format:gif format:webp format:bmp format:tif format:tiff format:ico format:icns format:tga format:wbmp format:jp2 format:psd format:sgi format:exr format:pct format:pict format:gd format:gd2 format:cgimage" />

Dessinez un SVG et convertissez-le. Dans un navigateur, dessinez-le sur un `<canvas>` ;
ailleurs, utilisez un outil comme `resvg`.

```dot sample
digraph {
  a -> b
}
```

### Pour l’impression et les logiciels de dessin {#pdf}

<KeywordFacts ids="format:pdf format:ps format:ps2 format:eps format:fig format:pic format:pov format:tk format:vrml format:emf format:emfplus format:metafile" />

Imprimez le SVG en PDF depuis un navigateur, ou convertissez-le avec un logiciel de dessin.

```dot sample
digraph {
  a -> b
}
```

### Fenêtres et terminaux {#x11}

<KeywordFacts ids="format:x11 format:xlib format:ascii format:vt format:vt-24bit format:vt-4up format:vt-6up format:vt-8up format:vt-8up2 format:kitty format:kittyz" />

Ceux-ci affichent le dessin à l’écran au lieu d’écrire un fichier.

```dot sample
digraph {
  a -> b
}
```

### Autres noms pour les formats texte {#canon}

<KeywordFacts ids="format:canon format:gv format:xdot1.2 format:xdot1.4 format:dot_json format:xdot_json format:cmap format:ismap format:svgz format:svg_inline" />

Chacun a un autre format qui fait la même chose ou presque :

| Au lieu de | Utilisez |
|---|---|
| `canon`, `gv` | `dot` |
| `xdot1.2`, `xdot1.4` | `xdot` avec [`xdotversion`](./formats#xdotversion) |
| `dot_json` | `json0` |
| `xdot_json` | `json` |
| `cmap`, `ismap` | `cmapx` ou `imap` |
| `svgz` | `svg`, compressé avec gzip |
| `svg_inline` | `svg`, sans ce qui précède `<svg` |

```dot sample
digraph {
  a -> b
}
```

## Attributs

### Pages {#page}

<KeywordFacts ids="attribute:page attribute:pagedir type:pagedir attribute:center" />

Pour imprimer un dessin sur plusieurs feuilles de papier.

```dot sample
digraph {
  page="4,4"; pagedir=TL; center=true
  a -> b
}
```

Pour faire tenir un dessin sur une page, utilisez [`size`](./drawing-size#size).

### charset {#charset}

<KeywordFacts ids="attribute:charset" />

Le texte JavaScript n’a pas d’encodage. Si vous lisez un fichier qui n’est pas en UTF-8,
décodez-le d’abord, avec `TextDecoder` par exemple.

```dot sample
digraph {
  charset=latin1
  "café"
}
```

### fontpath {#fontpath}

<KeywordFacts ids="attribute:fontpath" />

dot-engine ne lit aucun fichier de police. [Mesure du texte](/fr/guide/text-measurement) vous
explique comment lui donner les dimensions de vos polices.

```dot sample
digraph {
  fontpath="/usr/share/fonts"
  a [fontname=Courier]
}
```

### Réglages pour d’autres sorties, et pour trouver des erreurs {#truecolor}

<KeywordFacts ids="attribute:truecolor attribute:showboxes attribute:odb" />

`truecolor` concerne les images faites de pixels. Les deux autres montrent aux développeurs de
Graphviz ce qui se passe à l’intérieur.

```dot sample
digraph {
  truecolor=true; showboxes=1; odb=g
  a -> b
}
```

### aspect {#aspect}

<KeywordFacts ids="attribute:aspect" />

Graphviz ne l’a plus non plus, et écrit un avertissement. Utilisez
[`ratio`](./drawing-size#ratio).

```dot sample
digraph {
  aspect=2
  a -> b
}
```

## Programmes et bibliothèques

| Dans Graphviz | Ici |
|---|---|
| Options de la commande `dot` | [Migrer depuis la ligne de commande](/fr/guide/migrate-from-c-cli) |
| Fenêtres pour voir et modifier des graphes : `gvedit`, `dotty`, `smyrna` | Le [bac à sable](/fr/playground) dessine pendant que vous tapez |
| Plugins de disposition, de sortie et d’images | Aucun. Les [images](/fr/guide/images) et les tailles de texte viennent de fonctions que vous définissez |
| Les bibliothèques C, et celles pour Python, Perl, Tcl et d’autres | L’[API JavaScript](/fr/guide/api) |
| `gvpack`, pour réunir des dessins | [`pack`](./packing#pack) dans un seul graphe |
| `nop`, pour mettre au propre un fichier DOT | Le format de sortie [`dot`](./formats#dot), qui ajoute les positions |
| `gvpr`, `tred`, `unflatten`, `ccomps`, `acyclic` et d’autres programmes qui modifient un graphe | Exécutez-les avant de passer le texte à dot-engine, ou modifiez le graphe [dans le code](/fr/guide/build-a-graph) |
