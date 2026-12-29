---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Référence des types

Une carte conceptuelle des types publics, regroupés selon l’endroit d’où vous
les obtenez : `createGraph`/`parse` (construire + inspecter), `getLayout`
(instantané de géométrie), `render`/`getDrawOps` (sortie) et le paquet racine
(moteurs, images, mesure du texte, erreurs). Chaque entrée présente un bloc de
forme copié de la source et un objectif en une ligne. Pour une documentation
exhaustive champ par champ (y compris les membres hérités et le JSDoc de chaque
propriété), consultez la [référence TypeDoc](/reference/) générée.

Cette page ne reprend pas l’exposé sur le repère de coordonnées — voir
[Lire la géométrie calculée](/fr/guide/geometry) pour cela. Elle rappelle
toutefois brièvement la note sur l’axe y partout où les champs d’un type
dépendent du repère.

## Construire + inspecter (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Un handle vers le modèle de graphe interne. Renvoyé par `parse()` et par
`createGraph().graph`. Passez-le à `readGraph`, `render`, `getLayout` et
`getDrawOps` ; ne le construisez pas et ne l’inspectez pas directement — le
constructeur et l’analyseur sont les seuls moyens pris en charge d’en produire
un, et `readGraph` est le moyen de lire ce qu’il contient.

`@knowvah/dot-engine/api` et l’entrée racine exportent aussi certains des types
que ses membres utilisent, pour que le code puisse les nommer, par exemple pour
annoter les nœuds passés à `addEdge` :

| Type | Ce que c’est |
|---|---|
| `Node` | Un nœud du modèle interne |
| `Edge` | Une arête du modèle interne ; `addEdge` en renvoie une |
| `GraphInfo` | L’état de disposition que porte un graphe (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` ou `'strict-undirected'` |
| `AttrKind` | Le genre d’objet auquel appartient un attribut : `'graph'`, `'node'` ou `'edge'` |
| `IdMap` | Les identifiants numériques que le graphe donne aux objets qui n’ont pas de nom propre, et ceux enregistrés pour les noms locaux (qui commencent par `%`) |

Ce sont uniquement des types : `Node`, `Edge` et `IdMap` sont des classes à
l’intérieur de la bibliothèque, mais aucune entrée n’exporte de constructeur.
Ils reproduisent cgraph et portent l’état de disposition.

Les types que leurs membres utilisent viennent des deux mêmes entrées, sauf ceux
du moteur de rendu lui-même (`TextlabelT`, les étiquettes d’un `Edge.info`, et
`GvcContext`), que l’entrée racine exporte :

| Type | Ce que c’est |
|---|---|
| `AttrMap` | Les valeurs d’attributs d’un graphe, d’un nœud ou d’une arête (`attrs`), par nom. Une classe, exportée uniquement comme type. `get` renvoie le texte d’une valeur ; l’itération renvoie la chaîne stockée, dans laquelle une valeur de type HTML commence par un caractère marqueur |
| `NodeInfo` | L’état de disposition que porte un nœud (`Node.info`). `width` et `height` sont en pouces, `coord` en points |
| `EdgeInfo` | L’état de disposition que porte une arête (`Edge.info`) : ses ports, ses étiquettes et `spl`, la spline |
| `EdgeList` | Une liste d’arêtes et sa `size`, telles que `NodeInfo` les contient |
| `Point` | `x` et `y` |
| `Box` | Un rectangle : `ll` (en bas à gauche) et `ur` (en haut à droite) |
| `Port` | L’endroit où une arête touche un nœud : un point relatif au centre du nœud, et comment y découper |
| `Spline` | Les courbes d’une arête : une liste de `Bezier` et leur boîte englobante |
| `Bezier` | Une courbe : ses points de contrôle, et les pointes de flèche `sp` et `ep` avec les indicateurs qui disent si elles sont définies |
| `ArrowDrawOp` | Une forme d’une pointe de flèche : un `polygon`, `ellipse`, `polyline` ou `bezier`, discriminé sur `kind`, en points |
| `LayoutParams` | Les paramètres de disposition au niveau du graphe : `size`, `ratio`, `dpi`, `margin` et ainsi de suite |
| `RatioKind` | Comment `ratio` a été donné : `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` ou `'expand'` |
| `FontnameKind` | Les `fontnames` du graphe sous forme de nombre : 0 (noms natifs, par défaut), 1 (`ps`) ou 2 (`svg`) |
| `RankTable` | Les rangs d’une disposition dot : un tableau de `RankEntry` |
| `RankEntry` | Un rang : ses nœuds dans l’ordre, et sa hauteur |
| `AdjMatrix` | Une matrice de bits que dot tient pour les arêtes à l’intérieur d’un rang |

Le dernier groupe est l’état de travail d’un moteur de disposition, conservé
dans `Node.info.alg`. Il ne sert qu’au code qui travaille à l’intérieur de ce
moteur :

| Type | Ce que c’est |
|---|---|
| `NodeAlgData` | L’union des types ci-dessous, discriminée sur `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Réservés : dot, neato et patchwork ne stockent aucun enregistrement, donc aucun nœud n’en a |
| `FdpAlgData`, `FdpDndata` | fdp : un nœud du graphe d’entrée, et un nœud d’un graphe dérivé |
| `CircoNData`, `CircoCData` | circo : l’enregistrement avec lequel un nœud commence, et l’enregistrement de travail qui le remplace et que les nœuds gardent après une disposition (tous sauf le premier) |
| `TwopiAlgData` | twopi : la place du nœud dans l’arbre des anneaux |
| `OsageAlgData` | osage : le cluster qui possède le nœud |

Ces types permettent de nommer ce que vous détenez ; ils ne sont pas le moyen de
le lire. Pour lire un graphe, utilisez
[`readGraph`](#lire-un-graphe-analyse-readgraph), pour lire sa géométrie
utilisez [`getLayout`](#instantane-de-geometrie-getlayout), et pour construire un
graphe utilisez `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Options de `createGraph`. `directed`/`strict` sélectionnent l’un des quatre
`GraphKind` (orienté, non orienté, strict orienté, strict non orienté) ;
`name` définit le nom du graphe (`''` par défaut).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Handle opaque d’un nœud de graphe renvoyé par `builder.addNode(...)`.
`setHtmlAttr` marque la valeur comme une étiquette de type HTML (équivalent de
`label=<...>` dans le texte DOT) afin que le moteur de disposition la mesure
comme du balisage.

### `GvEdge`

```ts
interface GvEdge {
  readonly tail: string;
  readonly head: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Handle opaque d’une arête de graphe renvoyé par `builder.addEdge(...)`.

### `GvGraphBuilder`

```ts
interface GvGraphBuilder {
  addNode(name: string, attrs?: Record<string, string>): GvNode;
  addEdge(
    tail: GvNode | string,
    head: GvNode | string,
    attrs?: Record<string, string>,
  ): GvEdge;
  addSubgraph(name: string, attrs?: Record<string, string>): GvGraphBuilder;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
  readonly graph: Graph;
}
```

Renvoyé par `createGraph(...)`. `addSubgraph` renvoie un constructeur imbriqué
limité à ce sous-graphe ; les nœuds ajoutés par son intermédiaire sont aussi
membres du graphe racine. `.graph` est le point de transmission vers
`render`/`getLayout`/`getDrawOps`. Voir
[Construire un graphe en code](/fr/guide/build-a-graph).

## Lire un graphe analysé (`readGraph`)

`readGraph(g)` renvoie ces vues des nœuds, arêtes, sous-graphes et attributs
d’un graphe, sans calculer de disposition. Voir
[`readGraph`](/fr/guide/api#readgraph) pour les règles.

### `GraphReader`

```ts
interface GraphReader {
  readonly directed: boolean;
  readonly nodeCount: number;
  readonly edgeCount: number;
  attributes(): Iterable<AttributeView>;
  nodes(): Iterable<NodeView>;
  edges(): Iterable<EdgeView>;
  subgraphs(): Iterable<SubgraphView>;
}
```

`directed` est true pour `digraph`. `attributes()` donne les attributs définis
pour le graphe lui-même, comme `bgcolor`. `nodes()`, `edges()` et `subgraphs()`
itèrent dans l’ordre de création. Les quatre recommencent au début à chaque
nouvelle itération. La vue est vivante : les comptes et les itérations montrent
le graphe tel qu’il est au moment de la lecture.

### `NodeView`

```ts
interface NodeView {
  readonly index: number;
  readonly name: string;
  readonly htmlName: boolean;
  attributes(): Iterable<AttributeView>;
  position(): { x: number; y: number } | null;
}
```

- `index` : la place du nœud dans `nodes()`, à partir de 0 ; c’est cela, et non
  `name`, son identité.
- `name` : le nom sous forme de texte ; `htmlName` est true s’il a été écrit
  sous la forme `<...>`.
- `attributes()` : ses propres attributs et les valeurs par défaut `node [...]`
  en vigueur à sa création. Un attribut jamais défini est absent ; un attribut
  défini à `""` vaut `""`.
- `position()` : le début de `pos`, en points avec y vers le haut, ou `null`
  s’il n’y a pas de `pos` ou s’il ne commence pas par deux nombres finis.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index` : la place de l’arête dans `edges()`, à partir de 0.
- `tail` / `head` : le `NodeView.index` du nœud d’où part l’arête et de celui où
  elle va.
- `attributes()` : ses propres attributs et les valeurs par défaut `edge [...]`
  en vigueur à sa création, selon les mêmes règles que pour un nœud.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index` : la place du sous-graphe dans `subgraphs()`, à partir de 0 ; c’est
  cela, et non `name`, son identité.
- `name` : le nom sous forme de texte. Un sous-graphe écrit sans nom a le nom que
  graphviz lui donne, `%` et un nombre.
- `parent` : le `SubgraphView.index` du sous-graphe qui contient celui-ci, ou
  `null` si c’est le graphe lui-même.
- `attributes()` : seulement ce qui a été défini dans ce sous-graphe. Une valeur
  qu’il a copiée du graphe qui l’entoure est absente.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` est le texte ; pour une chaîne HTML, le balisage entre `<` et `>`.
`html` est true si la valeur a été écrite sous la forme `<...>` : elle vient du
fichier, affichez-la donc comme du texte et ne l’insérez jamais dans une page
comme balisage.

## Instantané de géométrie (`getLayout`)

::: tip Repère de coordonnées
Les coordonnées natives de graphviz ont l’axe y vers le haut (origine en bas à
gauche). `getLayout` utilise par défaut `yAxis: 'down'` (origine en haut à
gauche, convention d’écran) et inverse chaque coordonnée y ; passez
`{ yAxis: 'up' }` pour obtenir les coordonnées natives de graphviz. Exposé
complet : [Lire la géométrie calculée](/fr/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Options de `getLayout`. `yAxis: 'down'` par défaut.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Instantané simple, sérialisable en JSON, de la géométrie calculée d’un graphe,
renvoyé par `getLayout(g, opts?)`. `clusters` liste récursivement chaque
sous-graphe cluster (les clusters imbriqués ont chacun leur propre entrée) ; il
est vide pour les graphes sans clusters.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Boîte englobante globale, en points. Avec `yAxis: 'down'`, `x`/`y` sont
normalisés à `(0, 0)`. Avec `yAxis: 'up'`, `x`/`y` sont le coin inférieur
gauche brut de la boîte englobante du graphe.

### `NodeGeometry`

```ts
interface NodeGeometry {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Géométrie par nœud. `x`/`y` sont le centre du nœud. `width`/`height` sont en
**points** — le modèle les stocke en pouces (`ND_width`/`ND_height`) ;
`getLayout` les multiplie par 72 avant de les renvoyer.

### `EdgeGeometry`

```ts
interface EdgeGeometry {
  tail: string;
  head: string;
  points: { x: number; y: number }[];
  label?: { x: number; y: number };
  tailLabel?: { x: number; y: number };
  headLabel?: { x: number; y: number };
  xlabel?: { x: number; y: number };
  sp?: { x: number; y: number };
  ep?: { x: number; y: number };
}
```

Géométrie par arête. `points` concatène, dans l’ordre, chaque point de contrôle
de Bézier de la spline routée (vide si l’arête n’a pas de spline routée).
`label` n’est présent que lorsque l’arête porte une étiquette centrale.

`tailLabel` et `headLabel` sont les positions des étiquettes de port
`taillabel`/`headlabel`. Chacune n’est présente qu’une fois que la disposition
l’a placée — la même condition sous laquelle `render()` émet son `<text>` — de
sorte qu’une étiquette de port qui n’a pas pu être placée (une arête sans
spline routée, par exemple) est signalée comme absente plutôt que comme une
étiquette à l’origine.

`xlabel` est la position de l’étiquette externe `xlabel`. Contrairement à
`label`, elle est choisie par la recherche de placement par forces de graphviz
parmi des positions candidates autour de l’arête, et ne peut donc pas être
déduite de `label` ni du milieu de la spline. Elle obéit à la même condition de
placement : un xlabel déclaré que la recherche n’a pas pu faire tenir est
signalé comme absent, exactement comme `render()` renonce à le dessiner.

`sp` et `ep` sont les points d’attache de la flèche aux extrémités queue et
tête. Lorsqu’une extrémité porte une flèche, la spline est raccourcie pour lui
laisser de la place et la flèche s’étend du dernier point de contrôle jusqu’à
ce point — de sorte qu’un consommateur qui dessine ses propres pointes de
flèche lit la pointe ici au lieu d’en extrapoler une. Chacun n’est présent que
lorsque cette extrémité a réellement une flèche : une arête simple
`digraph { a -> b }` signale donc `ep` et pas de `sp`, et `arrowhead=none` ne
signale ni l’un ni l’autre.

Ce sont les points d’attache sur la frontière du nœud. Le moteur de rendu
propre à Graphviz fait reculer le polygone de flèche qu’il dessine par rapport
à eux d’une quantité qui dépend de `penwidth` ; `ep` est donc le point *vers*
lequel dessiner une flèche, et non une copie de la pointe rendue.

### `ClusterGeometry`

```ts
interface ClusterGeometry {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label?: { x: number; y: number; width: number; height: number };
}
```

Boîte englobante par cluster. `name` est le nom du sous-graphe cluster (par ex.
`cluster6`) ; les clusters imbriqués encodent leur hiérarchie dans le nom, si
bien qu’aucun lien explicite vers le parent n’est exposé. Suit la même
convention de repère que `BoundsGeometry`.

`label` est l’emplacement du titre du cluster, présent uniquement lorsque le
cluster en déclare un. Ses `x`/`y` sont le **centre** de l’espace de
l’étiquette — comme `EdgeGeometry.label`, et non le coin de la boîte `x`/`y`
ci-dessus — et `width`/`height` sont la taille mesurée du texte ; la boîte de
l’étiquette est donc
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` et se trouve
toujours à l’intérieur de la boîte du cluster. Notez qu’il s’agit du *centre*
de l’étiquette, alors que le `<text>` émis par `render()` porte la ligne de
base, qui est plus bas.

## Rendu (`@knowvah/dot-engine/render`)

### `OutputFormat`

```ts
type OutputFormat =
  | 'svg'
  | 'dot'
  | 'xdot'
  | 'json'
  | 'plain'
  | 'plain-ext'
  | 'imap'
  | 'cmapx';
```

Union fermée des formats acceptés par `render(g, format, opts?)`. Voir
[Rendu vers d’autres formats](/fr/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Options de `render`. `engine` vaut `'dot'` par défaut. `inlineImages` (nouveau)
vaut `false` par défaut ; lorsqu’il vaut `true`, l’émetteur SVG incorpore les
images externes (`image=`/`<IMG>` HTML) sous forme d’URI `data:` en consultant
le résolveur enregistré via `setImageResolver` — un échec du résolveur ou
l’absence d’enregistrement retombe sur le passage direct de `src` brut. Sans
effet sur les formats autres que SVG. Voir
[Travailler avec des images](/fr/guide/images).

`yInvert` vaut `false` par défaut ; avec `true`, les formats `dot`, `xdot`,
`json` et `plain` comptent y depuis le haut du dessin, comme le fait `dot -y`.
`svg`, `cmapx` et `imap` le font toujours et ne changent pas.

`nop` dessine un graphe qui a déjà des positions, comme le fait `neato -n`. Seul
le moteur `neato` la lit. `1` conserve les positions des nœuds, `2` aussi celles
des arêtes, et `3` recoupe ces arêtes au bord des nœuds. Un nœud sans position
produit `RENDER_ERROR`. Les moteurs `nop` et `nop2` font la même chose que `1`
et `2`.

::: warning `yAxis` n’est pas un champ de `RenderOptions`
`yAxis` appartient à `getLayout`. `render` écrit dans ses formats texte des
coordonnées natives, y vers le haut, sauf si vous activez `yInvert`.
:::

### Rendu (asynchrone) : `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Ce que `renderAsync` renvoie une fois résolue : la sortie `output` au format
demandé, et les polices web qui ont échoué ou expiré (`fontIssues`, vide quand
toutes ont été chargées). Les problèmes de police ne rejettent jamais.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Ce que `renderSvgAsync` renvoie une fois résolue : la même chose, avec la sortie
nommée `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Ce que `renderSvgInto` renvoie une fois résolue : l’élément `<svg>` racine
qu’elle a inséré dans la page, et les problèmes de police.

### Rendu (asynchrone) : `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Ce que `AsyncRenderOptions.imageSizer` renvoie une fois résolue : la taille
intrinsèque d’une image en pixels, ou `null` en cas d’échec de résolution (de
même pour une levée d’exception ou un rejet).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Ce que `AsyncRenderOptions.imageResolver` renvoie une fois résolue : les octets
de l’image (avec un type MIME facultatif, sinon déduit de l’extension de
fichier), ou `null` en cas d’échec de résolution. Consulté seulement quand
`inlineImages` vaut `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Options de `getDrawOps`. `engine` vaut `'dot'` par défaut.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Résultat analysé d’un flux d’attribut xdot : le tableau d’opérations de dessin
décodé plus un masque de bits d’indicateurs d’état d’analyse. `getDrawOps`
renvoie uniquement le `XdotOp[]` aplati à travers tous les attributs de dessin
du graphe, dans l’ordre de peinture (graphe → clusters, les extérieurs avant les
intérieurs → nœuds → arêtes) — voir [Rendu personnalisé avec
xdot](/fr/guide/xdot-drawops) pour le tableau complet des types d’opérations et
l’exemple canvas.

### `XdotOp`

```ts
type XdotOp =
  | { kind: 'filled_ellipse' | 'unfilled_ellipse'; ellipse: XdotRect }
  | { kind: 'filled_polygon' | 'unfilled_polygon'; polygon: XdotPolyline }
  | { kind: 'filled_bezier' | 'unfilled_bezier'; bezier: XdotPolyline }
  | { kind: 'polyline'; polyline: XdotPolyline }
  | { kind: 'text'; text: XdotText }
  | { kind: 'fill_color' | 'pen_color'; color: string }
  | { kind: 'grad_fill_color' | 'grad_pen_color'; gradColor: XdotColor }
  | { kind: 'font'; font: XdotFont }
  | { kind: 'style'; style: string }
  | { kind: 'image'; image: XdotImage }
  | { kind: 'fontchar'; fontchar: number };
```

Une opération de dessin xdot décodée, discriminée par `kind`. Chaque variante
porte une propriété de charge utile nommée d’après sa forme — discriminez sur
`kind` dans un `switch` pour y accéder en toute sécurité. Les coordonnées sont
en points, dans le repère natif avec y vers le haut (inversez pour un canvas
avec y vers le bas — voir le guide lié ci-dessus).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Une couleur de remplissage/trait xdot résolue : une couleur unie, ou un
dégradé linéaire/radial (`XdotLinearGrad`/`XdotRadialGrad`, ci-dessous).

### Types de charge utile `Xdot*`

Les charges utiles de `XdotOp` et de `XdotColor`, exportées par
`@knowvah/dot-engine/render` et par l’entrée racine. Les longueurs et les
coordonnées sont en points, y vers le haut.

| Type | Champs | Ce que c’est |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | Le centre et les demi-axes d’une ellipse, ou le coin inférieur gauche, la largeur et la hauteur d’une image |
| `XdotPolyline` | `pts` | Les points d’un polygone, d’une courbe de Bézier ou d’une ligne brisée : un tableau de `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Un point ; `z` vaut toujours 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Une ligne de texte ; `x`, `y` est sur la ligne de base, à l’extrémité gauche, au centre ou à l’extrémité droite du texte selon ce que dit `align` |
| `XdotAlign` | | `'left'`, `'center'` ou `'right'` |
| `XdotFont` | `size`, `name` | La police du texte qui suit |
| `XdotImage` | `pos`, `name` | Une image et le `XdotRect` qu’elle remplit. `name` est le chemin ou l’URL que donne le graphe : non fiable quand la source DOT l’est, vérifiez-le donc avant de le charger |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Un dégradé d’un point à un autre |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Un dégradé d’un cercle à un autre |
| `XdotColorStop` | `frac`, `color` | Une entrée de `stops` : une position le long du dégradé, de 0 à 1, et la couleur à cet endroit. `color`, comme le `clr` d’un `XdotColor`, est un texte non vérifié : un attribut `_draw_` dans la source DOT peut y mettre n’importe quoi, échappez-le donc |

## Paquet racine (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Un nom de moteur de disposition. Le registre est ouvert (des moteurs
personnalisés peuvent être enregistrés sur un `GvcContext`), donc toute chaîne
est acceptée ; `(string & {})` conserve l’autocomplétion de l’éditeur pour les
moteurs intégrés sans fermer l’ensemble. Voir
[Moteurs de disposition](/fr/guide/engines).

### Types de `GvcContext`

Ce que prend un [`GvcContext`](/fr/guide/api#gvccontext-renderwithcontext) :

| Type | Ce que c’est |
|---|---|
| `LayoutEngine` | Un moteur de disposition à passer à `register` : un nom `type`, `layout(g)` et `cleanup(g)` |
| `RendererPlugin` | Un format de sortie à passer à `register` : un nom `type`, une `quality`, et les méthodes appelées pour chaque partie du dessin |
| `DebugOptions` | Le `options.debug` du constructeur : des indicateurs réservés au diagnostic de disposition. Le contexte les stocke, mais rien ne les lit pour l’instant, donc en définir un n’a aucun effet |
| `DebugRecord` | Ce que `DebugOptions.emit` recevrait, discriminé sur `kind`. Rien n’en envoie pour l’instant |

Un `RendererPlugin` à vous dessine lui-même la spline et les pointes de flèche
d’une arête, dans `beginEdge`, à partir de `e.info`. La bibliothèque envoie
ensuite les étiquettes de l’arête par `textspan`, `mapLabel`,
`attachmentPolyline`, `beginAnchor` et `endAnchor`, et, pour une étiquette html,
aussi par les méthodes de forme, `usershape` et `emitMapRect`, comme elle le fait
pour tous les moteurs de rendu. Après elles, elle appelle `endEdge`. Ce qu’un
plugin dessine dans `endEdge` vient donc après les étiquettes.

La version 2.21 et toutes les versions antérieures n’envoyaient pas les
étiquettes d’une arête. Un moteur de rendu écrit pour l’une d’elles peut avoir
besoin d’une modification :

- S’il dessine les étiquettes à partir de `e.info`, il doit arrêter, sinon chaque étiquette apparaît deux fois.
- S’il dessine la spline dans `endEdge`, il devrait le faire dans `beginEdge`,
  sinon les étiquettes viennent en premier.
- S’il ouvre un lien autour de toute l’arête, il devrait aussi le fermer dans `beginEdge`,
  sinon les liens des étiquettes sont imbriqués dedans.
- S’il enveloppe un moteur de rendu intégré : les moteurs svg et map dessinent
  désormais une arête dans `beginEdge`, et non dans `endEdge`, vérifiez donc où
  l’enveloppe ajoute sa propre sortie.

Ne dessinez rien, remplissage compris, tant que `job.obj.pen` vaut
`PenType.None`. La bibliothèque retient le texte d’un tel objet, mais appelle
quand même les méthodes de forme.

Chaque chaîne que les méthodes d’un plugin reçoivent ou lisent dans `job` vient
de la source DOT sans échappement, couleurs et noms de polices compris, échappez-les
donc pour le format que vous écrivez.

Voici les types que les méthodes d’un plugin reçoivent, ou atteignent par `job`.
L’entrée racine les exporte, uniquement comme types :

| Type | Ce que c’est |
|---|---|
| `RenderJob` | Un rendu : `write` ajoute à la sortie, et `obj` est l’état de l’objet en cours de dessin. Il contient aussi la boîte du graphe, les réglages de page et le calque. Une classe, exportée uniquement comme type |
| `ObjState` | Le trait, le remplissage, le texte des étiquettes, les liens et les infobulles de l’objet (`job.obj`). Pendant le dessin du cadre, de la bordure ou du remplissage d’un tableau ou d’une cellule html, c’est à la place un état de peinture partagé : `type` vaut `Node`, et il n’a ni parent, ni étiquette, ni lien. C’est la bibliothèque qui le construit ; n’en écrivez pas un vous-même |
| `GVColor` | Une couleur, discriminée sur `type` : `'rgba'` (chaque partie de 0 à 1), `'hsva'` (0 à 1), `'string'` (du texte, en général un nom, non vérifié) ou `'none'` |
| `TextSpan` | Une ligne de texte d’étiquette avec sa police, sa taille, sa couleur et sa justification, pour `textspan`. `mathSvg` contient le dessin si la ligne est une formule |
| `TextlabelT` | Une étiquette entière, pour `mapLabel` : son texte, sa police, sa position et sa taille |

Les énumérations que ces types utilisent sont aussi des valeurs. Importez-en une
pour la comparer, par exemple `job.obj?.pen === PenType.None` :

| Énumération | Membres | Où elle est utilisée |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState` : la partie en cours de dessin. La première lettre désigne le graphe, un cluster, la queue ou la tête d’une arête, un nœud ou une arête. `TDraw` et `HDraw` n’y apparaissent jamais : un moteur de rendu dessine lui-même les pointes de flèche, pendant `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, que rien n’appelle pour l’instant |

### `SvgParserLike`

La partie de `DOMParser` que `renderSvgInto` utilise : `parseFromString(source,
'image/svg+xml')`, qui renvoie un `Document`. Passez-en un comme
`RenderSvgIntoOptions.domParser` là où la fenêtre du document n’a pas de
`DOMParser` (ou, pour un document sans fenêtre, là où la portée globale n’en a
pas).

Il doit signaler un balisage incorrect comme le fait `DOMParser`, avec un
élément `parsererror` dans le résultat, ou lever une exception ; sinon un
document partiel est inséré. L’analyse ne doit non plus exécuter aucun script ni
charger aucune ressource, parce que le nettoyeur intégré travaille sur le
document analysé.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Enregistre un rappel qui renvoie les dimensions intrinsèques d’une image
externe référencée par `image=` ou par une cellule HTML `<IMG>`, pour le
dimensionnement de la disposition. Renvoyez `null` lorsque la taille est
inconnue (conforme au comportement de C face à une image manquante — une
cellule de taille nulle plus un avertissement). Passez `null` à
`setImageSizer` pour effacer un mesureur défini précédemment. Voir
[Utilisation dans le navigateur](/fr/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Enregistre un rappel qui renvoie les octets bruts d’une image externe, consulté
lorsque `RenderOptions.inlineImages` vaut `true`. Un `Uint8Array` seul renvoyé
déduit son type MIME de l’extension de fichier de `src`. `null` (renvoyé par le
résolveur, ou absence de résolveur enregistré) retombe sur le passage direct de
`src` brut. Voir [Travailler avec des images](/fr/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Reçoit les messages d’avertissement et d’erreur de Graphviz à la place de la
console, en morceaux, tels que Graphviz natif les écrit sur stderr. La valeur de
retour est ignorée. `agseterrf` renvoie la fonction précédente ; `null` rétablit
la console. Voir [`agseterrf`](/fr/guide/api#agseterrf).

### `TextMeasurer` / `TextSize` / `TextVariantFlags`

```ts
interface TextMeasurer {
  measure(
    text: string,
    fontname: string,
    fontsize: number,
    flags?: TextVariantFlags,
  ): TextSize;
}

interface TextSize {
  w: number;
  h: number;
  yoffsetCenterline?: number;
  yoffsetLayout?: number;
}
```

Mesure de texte enfichable, installée via `setTextMeasurer` (trois
implémentations intégrées sont fournies : `EstimateTextMeasurer`,
`LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` sont des métriques verticales facultatives
(ligne de base→ligne médiane, ligne de base→ascendante) ; omettez-les pour
retomber sur les valeurs par défaut calibrées sur pango. Voir
[Mesure du texte](/fr/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

La variante de police dans laquelle une étiquette est mesurée, telle que la porte
`textfont_t.flags` de graphviz ; un champ absent signifie ni gras ni italique.

### `RenderResult` et erreurs

```ts
interface RenderResult {
  svg?: string;   // present on success
  errors?: GvError[]; // present on failure; length <= 1 for v1
}

interface GvError {
  type: 'syntax' | 'semantic' | 'render';
  code: 'SYNTAX_ERROR' | 'SYNTAX_UNEXPECTED_EOF'
      | 'EDGE_OP_DIRECTED_IN_UNDIRECTED' | 'EDGE_OP_UNDIRECTED_IN_DIRECTED'
      | 'HTML_PARSE_ERROR' | 'RENDER_ERROR' | 'INTERNAL_ERROR'
      | 'UNKNOWN_LAYOUT' | 'UNSUPPORTED_FEATURE' | 'GENERIC_ERROR';
  message: string;
  friendlyMessage: string;
  location?: { line: number; column: number; offset?: number };
  expected?: GvExpectation[];
  context?: Record<string, string>; // named values the message refers to
}
```

`tryRenderSvg(dotSource, engine)` est la contrepartie à style « résultat » de
`renderSvg` : elle renvoie `{ svg }` en cas de succès ou `{ errors: [one] }` à
la première défaillance au lieu de lever. Elle renvoie pour toute entrée DOT et
ne lève que pour des arguments invalides. Les entrées de `errors` sont des
données simples, sans `cause` ni pile d’appels.

`expected` liste ce que l’analyseur aurait accepté à la position de l’erreur.
`GvExpectation` est un alias du `Expectation` propre à l’analyseur, une union
discriminée par `type` ; les deux noms sont exportés. Il en va de même de ses
membres et des types qu’ils utilisent :

| Type | `type` | Autres champs |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text` : le texte exact ; `ignoreCase` : si la casse compte |
| `ClassExpectation` | `'class'` | `parts` : les caractères, sous forme de `ClassParts` ; `inverted` : tout caractère sauf ceux-là ; `ignoreCase` |
| `AnyExpectation` | `'any'` | Aucun : n’importe quel caractère |
| `EndExpectation` | `'end'` | Aucun : la fin de l’entrée |
| `OtherExpectation` | `'other'` | `description` : le nom d’une règle de grammaire |

`ClassParts` est un tableau dont les éléments sont des caractères seuls ou des
`ClassRange` ; un `ClassRange` est une paire, le premier et le dernier caractère
d’une plage.

Toute erreur de dot-engine levée étend la classe abstraite `DotEngineError` et
implémente `GvError` :

```ts
abstract class DotEngineError extends Error implements GvError {
  abstract readonly type: GvErrorType;
  abstract readonly code: GvErrorCode;
  abstract readonly friendlyMessage: string;
  context?: Record<string, string>;
}

class ParseError extends DotEngineError {
  readonly type = 'syntax';
  readonly code: GvErrorCode;
  readonly friendlyMessage: string;
  readonly location: { line: number; column: number; offset?: number };
  readonly expected?: GvExpectation[];
  get line(): number;   // convenience getter -> location.line
  get column(): number; // convenience getter -> location.column
}

class RenderError extends DotEngineError {
  readonly type: GvErrorType; // 'semantic' for UNKNOWN_LAYOUT / UNSUPPORTED_FEATURE, else 'render'
  readonly code: GvErrorCode; // 'RENDER_ERROR' | 'UNKNOWN_LAYOUT' | 'UNSUPPORTED_FEATURE'
  readonly friendlyMessage: string;
}

class InternalError extends DotEngineError {
  readonly type = 'render';
  readonly code = 'INTERNAL_ERROR';
  readonly friendlyMessage: string;
}

function isGvError(e: unknown): e is GvError; // structural; works across bundles
```

`renderSvg` lève `ParseError` pour une source DOT invalide, `RenderError` pour
les échecs de l’étape de disposition ou de rendu et `InternalError` pour un
bogue de dot-engine. Les erreurs de l’appelant lèvent une `TypeError` /
`RangeError` / `Error` standard dont le `code` est un `UsageErrorCode`
(`'ERR_INVALID_ARG_TYPE' | 'ERR_INVALID_ARG_VALUE' |
'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`) ; ce ne sont pas des `GvError`. Les
appelants qui veulent des erreurs structurées sans `try`/`catch` devraient
utiliser `tryRenderSvg` à la place. Voir
[Erreurs et exceptions](/fr/guide/errors) pour chaque code.

`DotEngineErrorOptions` est le type des `options` que prennent les constructeurs
de `DotEngineError`, `RenderError` et `InternalError` : le `ErrorOptions`
standard (`cause`) plus `context`.

## Compatibilité des types

Le paquet suit semver, et ces règles disent ce qui compte comme un changement
incompatible d’un type exporté. Un changement incompatible exige une version
majeure.

- **Exports.** Supprimer ou renommer un export est incompatible.
- **Champs.** Renommer, supprimer ou changer le type d’un champ d’un type
  exporté est incompatible. En ajouter un ne l’est pas : un nouveau champ a une
  valeur par défaut raisonnable, de sorte que le code existant fonctionne
  toujours.
- **Interfaces que vous implémentez** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Un nouveau membre obligatoire ou un paramètre modifié est
  incompatible. Les nouveaux membres sont facultatifs, avec une valeur par défaut
  raisonnable quand ils sont absents.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Relations

```graphviz
digraph types {
  rankdir=LR;
  bgcolor="transparent";
  node [shape=box, style=rounded, fontname="Helvetica", fontsize=11];
  edge [fontname="Helvetica", fontsize=10];

  subgraph cluster_build {
    label="Build"; labeljust=l; style=dashed; color="gray60"; fontname="Helvetica"; fontsize=11;
    createGraph; GvGraphBuilder; GvNode; GvEdge;
  }
  subgraph cluster_read {
    label="Layout + Read"; labeljust=l; style=dashed; color="gray60"; fontname="Helvetica"; fontsize=11;
    LayoutSnapshot; NodeGeometry; EdgeGeometry; ClusterGeometry; BoundsGeometry;
  }
  subgraph cluster_render {
    label="Render"; labeljust=l; style=dashed; color="gray60"; fontname="Helvetica"; fontsize=11;
    OutputString [label="string"];
    XdotOpArray [label="XdotOp[]"];
  }

  createGraph -> GvGraphBuilder;
  GvGraphBuilder -> GvNode [label="addNode"];
  GvGraphBuilder -> GvEdge [label="addEdge"];
  GvGraphBuilder -> "Graph" [label=".graph"];
  parse -> "Graph";
  "Graph" -> GraphReader [label="readGraph"];

  "Graph" -> LayoutSnapshot [label="getLayout"];
  LayoutSnapshot -> NodeGeometry;
  LayoutSnapshot -> EdgeGeometry;
  LayoutSnapshot -> ClusterGeometry;
  LayoutSnapshot -> BoundsGeometry;

  "Graph" -> OutputString [label="render"];
  "Graph" -> XdotOpArray  [label="getDrawOps"];
}
```

## Quel type provient de quel appel

| Appel | Renvoie |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (imbriqué) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (lève `DotEngineError`, ou une `TypeError` d’usage) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Pour chaque champ de chaque type ci-dessus — y compris ceux que cette page
résume — consultez la [référence TypeDoc](/reference/) générée. Pour
l’approfondissement sur le repère de coordonnées (avec des exemples détaillés),
voir [Lire la géométrie calculée](/fr/guide/geometry).
