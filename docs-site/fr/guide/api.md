---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# Référence de l’API

La surface publique est volontairement réduite. La plupart des appelants n’ont
besoin que de `renderSvg`. Consultez la [Vue d’ensemble](/fr/guide/overview)
pour savoir quel point d’entrée utiliser, [Types](/fr/guide/types) pour les
formes que chaque fonction consomme et renvoie, et la
[Référence](/reference/) générée pour les signatures exhaustives, chaque champ
et chaque surcharge.

> Les déclarations de types (`.d.ts`) sont produites par `npm run build` (l’étape
> `build:types` exécute `tsc -p tsconfig.build.json`). La table `exports` de
> `package.json` associe des conditions `types` à chaque entrée, de sorte que
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` et `@knowvah/dot-engine/topfish` résolvent tous leurs types
> dans les éditeurs et les builds en aval.
>
> Le build produit aussi des fichiers de correspondance de déclarations
> (`.d.ts.map`) et des source maps JS, et le paquet livre ses sources `src/` —
> ainsi « aller à la définition » mène directement au vrai TypeScript, ce qui
> facilite la lecture du code et l’ouverture d’une PR.

Cette page est organisée par point d’entrée (la
[Vue d’ensemble](/fr/guide/overview) explique quand choisir chacun) : le paquet
racine `@knowvah/dot-engine` (analyse + rendu en un seul appel, plus la
configuration globale au processus), `@knowvah/dot-engine/api` (construire un
graphe en code, relire la géométrie calculée) et `@knowvah/dot-engine/render`
(sortie multi-formats et opérations de dessin brutes). Chaque fonction
ci-dessous est aussi réexportée depuis le paquet racine
(`export * from './api/index.js'` / `export * from './render/index.js'` dans
`src/index.ts`) — tout importer depuis `@knowvah/dot-engine` fonctionne, mais
les imports par sous-chemin indiquent plus explicitement quelle couche vous
utilisez. L’exception est
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), que seul son
propre point d’entrée exporte.

## `@knowvah/dot-engine` (racine)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Analyse la source DOT, exécute le [moteur de disposition](/fr/guide/engines)
nommé, rend en SVG et renvoie la chaîne SVG. C’est la fonction utilitaire en un
seul appel : elle construit un `GvcContext`, enregistre les huit moteurs
intégrés et le moteur de rendu SVG, dispose, rend, puis libère la disposition —
voir [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext)
ci-dessous si vous avez besoin de séparer ces étapes.

- **`dotSource`** — source du graphe en langage DOT.
- **`engine`** — `EngineName` : l’un des moteurs intégrés (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) ou n’importe quel nom
  enregistré sur mesure.
- **Lève** une `DotEngineError` pour tout problème lié à l’entrée : `ParseError`
  si `dotSource` est invalide, `RenderError` si la disposition ou le rendu
  échoue, `InternalError` (avec `cause`) pour un bogue de dot-engine. Une
  `TypeError` avec `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` si
  `dotSource` ou `engine` est invalide (y compris un nom de moteur non
  enregistré). Voir [Erreurs et exceptions](/fr/guide/errors).

Signature complète, JSDoc et liste des champs de `GvError` :
[Référence](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Équivalent de `renderSvg` à style « résultat ». Renvoie (sans jamais lever)
pour toute entrée DOT : `{ svg }` en cas de succès ou `{ errors: [one] }` à la
première défaillance ; `svg` et `errors` sont mutuellement exclusifs. Elle ne
lève que pour des arguments invalides (`TypeError`
`ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Chaque entrée de `errors`
est une donnée simple, sérialisable en JSON (`type`, `code`, `message`,
`friendlyMessage`, plus `location` / `expected` lorsqu’ils sont présents ; pas
de `cause`, pas de trace d’appels), ce qui permet de l’envoyer à travers une
frontière worker/postMessage ou de la sérialiser dans un journal. Préférez-la à
`renderSvg` + `try`/`catch` lorsque l’appelant veut se brancher sur `code` /
`type` plutôt que d’attraper une exception. Voir
[Erreurs et exceptions](/fr/guide/errors). [Référence](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Analyse le DOT vers le modèle de graphe en mémoire **sans** calculer sa disposition. Utile
pour inspecter le graphe avec [`readGraph`](#readgraph), le transformer, ou le passer à
`getLayout` de `@knowvah/dot-engine/api` / `render` de `@knowvah/dot-engine/render` — avant
le rendu.

**Entrée en octets.** Graphviz lit des octets, et un fichier DOT n’est pas forcément de
l’UTF-8 valide (un ancien fichier Latin-1, par exemple). Passez un tel fichier sous forme de
`Uint8Array` : un octet qui n’appartient à aucune séquence UTF-8 bien formée est conservé,
mesuré et écrit comme le fait graphviz. Dans les chaînes que la bibliothèque renvoie, il
apparaît sous la forme d’un surrogate bas non apparié (U+DC00 + l’octet). Écrivez une telle
sortie avec `encodeBytes`, qui le retransforme en cet octet là où `TextEncoder` écrirait
U+FFFD ; pour de l’UTF-8 valide, `encodeBytes` de la sortie d’un rendu est égal à
`TextEncoder`. Le `Uint8Array` doit venir du realm de l’appelant (`instanceof`) : copiez
d’abord avec `new Uint8Array(other)` celui qui vient d’une iframe ou d’un contexte `vm`.
`renderSvg`, `tryRenderSvg` et `renderSvgAsync` ne prennent que des chaînes.

- **Lève** `ParseError` pour des erreurs de syntaxe ou des violations de
  direction d’arête (par ex. `->` dans un graphe non orienté). `ParseError`
  étend `DotEngineError` et implémente `GvError` avec `type: 'syntax'` ; elle
  porte une `location: { line, column, offset? }`. `TypeError`
  `ERR_INVALID_ARG_TYPE` si `dotSource` n’est ni une chaîne ni un `Uint8Array`.
  [Erreurs et exceptions](/fr/guide/errors), [Référence](/reference/).

### `DotEngineError` / `RenderError` / `InternalError`

```ts
abstract class DotEngineError extends Error implements GvError {
  abstract readonly type: GvErrorType;
  abstract readonly code: GvErrorCode;
  abstract readonly friendlyMessage: string;
  context?: Record<string, string>;
}
class RenderError extends DotEngineError {
  readonly type: GvErrorType; // 'semantic' for UNKNOWN_LAYOUT / UNSUPPORTED_FEATURE, else 'render'
  readonly code: GvErrorCode; // 'RENDER_ERROR' | 'UNKNOWN_LAYOUT' | 'UNSUPPORTED_FEATURE'
  readonly friendlyMessage: string;
}
class InternalError extends DotEngineError {
  readonly type: 'render';
  readonly code: 'INTERNAL_ERROR';
  readonly friendlyMessage: string;
}
function isGvError(e: unknown): e is GvError;
```

`instanceof DotEngineError` signifie que dot-engine a échoué sur cette entrée.
`RenderError` couvre les échecs connus de disposition ou de rendu (`type` vaut
`semantic` pour `UNKNOWN_LAYOUT` et `UNSUPPORTED_FEATURE`). `InternalError` est
un bogue de dot-engine ; `cause` contient l’erreur d’origine lorsqu’une erreur
a été enveloppée. Les erreurs de l’appelant lèvent à la place une `TypeError` /
`RangeError` / `Error` standard avec un `code`. `isGvError` vérifie la
présence d’un `type` et d’un `code` de type chaîne, et fonctionne donc même
avec des bundles dupliqués. Voir [Erreurs et exceptions](/fr/guide/errors) pour
chaque code et ce que chaque fonction peut lever, [Types](/fr/guide/types#renderresult-et-erreurs)
pour la forme de `GvError` et les types `Expectation` et `DotEngineErrorOptions`, et
[Référence](/reference/) pour la liste des membres de `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Enregistre (ou efface, avec `undefined`) le mesureur de texte global au processus
consulté pendant la disposition pour dimensionner les étiquettes ; `null` lève une
`TypeError` avec le `code` `ERR_INVALID_ARG_TYPE`. `getTextMeasurer` renvoie `undefined`
sauf si l’appelant en a défini un. L’effacer revient à la valeur par défaut de la
bibliothèque (navigateur : `CanvasTextMeasurer` ; Worker : le même sur un
`OffscreenCanvas` ; sans interface/Node : `EstimateTextMeasurer`, le mesureur LUT n’étant
qu’une option à activer — voir [Mesure du texte](/fr/guide/text-measurement) pour l’ordre
de résolution complet et les implémentations `CanvasTextMeasurer` /
`EstimateTextMeasurer` / `LutTextMeasurer` exportées avec ces fonctions).
[Référence](/reference/).

### `setImageSizer` / `setImageResolver`

Deux points d’extension de configuration des images, liés mais distincts — tous
deux des registres globaux au processus qui suivent le même schéma
(enregistrer un rappel, passer `null` pour l’effacer), tous deux sans effet
tant qu’un appelant n’en a pas enregistré un :

- **`setImageSizer`** — indique les *dimensions intrinsèques* d’une image
  externe afin que le moteur de disposition puisse réserver de l’espace pour
  une cellule HTML `<IMG>` ou un attribut de nœud `image=` avant le rendu.
  Renvoyer `null` (ou ne pas enregistrer de mesureur) reproduit le comportement
  de Graphviz natif face à une image manquante : un avertissement et une taille
  nulle.
- **`setImageResolver`** (nouveau — voir [`inlineImages`](#inlineimages)
  ci-dessous) — fournit les *octets* réels de l’image afin que le moteur de
  rendu SVG puisse les incorporer sous forme d’URI `data:` au lieu d’émettre
  `xlink:href="src"` en simple passage direct.

Le sizer renvoie des **pixels intrinsèques**. La disposition les convertit en points au `dpi` du graphe (96 par défaut) et, pour le `image=` d’un nœud, ajoute 2 pt de marge ; le moteur de rendu dessine l’image au dpi de la sortie (72 pour SVG et xdot sauf si `dpi` est défini), comme Graphviz natif. Par exemple, une image de 40×20 px sur un nœud réserve 30×15 pt (plus la marge) à la disposition et est dessinée en 40×20 en SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` peut renvoyer un `Uint8Array` seul (type MIME déduit de
l’extension de fichier de `src` — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`,
`.webp` ; tout le reste retombe sur `application/octet-stream`) ou
`{ bytes, mime }` pour fixer explicitement le type MIME. Renvoyez `null`
lorsque `src` ne peut pas être résolu — le moteur de rendu retombe sur le
passage direct de `src` brut, comme si aucun résolveur n’était enregistré.
Enregistrer un résolveur n’a aucun effet en soi ; il n’est consulté que lorsque
l’option `inlineImages` de `render` vaut `true` (ci-dessous). Voir
[Travailler avec des images](/fr/guide/images) pour un exemple détaillé et
[Référence](/reference/) pour les deux types de rappel.

### `setMathRenderer`

```ts
interface MathOptions {
  readonly format: 'latex';
  readonly fontsize: number;
  readonly display: boolean;
}
interface MathDrawing { width: number; height: number; depth: number; svg: string }
type MathResult = MathDrawing | { error: string };
interface MathRenderer {
  render(source: string, options: MathOptions): MathResult;
}
function setMathRenderer(renderer: MathRenderer | null): void;
```

Les étiquettes peuvent contenir des formules LaTeX. dot-engine ne les dessine pas
lui-même : il appelle le moteur de rendu que vous enregistrez ici. Le plugin
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
en fournit un, avec MathJax intégré :

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Il fonctionne dans Node et dans le navigateur. Le fichier pèse environ 1,8 Mo, ou 0,7 Mo
avec gzip ; ne l’importez donc que lorsqu’un graphe contient des formules. La page du
plugin sur npm indique ce qu’il ne prend pas en charge.

L’attribut `labelformat=latex` fait de `label`, `xlabel`, `headlabel` et `taillabel`
d’un nœud, d’une arête, d’un cluster ou du graphe une formule :

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

La balise `<MATH>` place une formule dans une étiquette de type HTML, à côté de texte ou
dans une cellule de tableau :

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

La formule est en style en ligne, sur la ligne de base du texte voisin, avec la taille
et la couleur du `<FONT>` qui l’entoure. La balise n’a pas d’attributs et ne contient
pas d’autres balises. Écrivez `&` et `<` sous la forme `&amp;` et `&lt;`, ou placez la
source dans `<![CDATA[...]]>` ; là, `<` et `>` doivent aller par paires, sinon DOT ne
trouve pas la fin de l’étiquette.

**Non portable.** Le Graphviz en C ne connaît ni l’un ni l’autre. Il dessine une
étiquette `labelformat=latex` comme du texte simple et signale une erreur pour `<MATH>`.

**Échappements.** Avec `labelformat=latex`, une barre oblique inverse prend toutes les
lettres qui la suivent, comme en TeX : `\Gamma` et `\nu` sont donc des lettres grecques.
`\G`, `\N`, `\E`, `\T`, `\H` et `\L` insèrent des noms, sous forme de texte, seulement
si la lettre est isolée. `\n`, `\l` et `\r` terminent une ligne de la même façon, et
chaque ligne est une formule à part. Mettez une espace après : `x\n y` donne deux
lignes, mais `x\ny` est la commande inconnue `\ny`. Les entités comme `&amp;` ne sont
pas décodées. Aucun de ces échappements ne fonctionne dans `<MATH>`.

**Erreurs.** L’étiquette affiche `Invalid LaTeX` quand le moteur de rendu signale une
erreur, et `Install a math renderer` quand il n’y en a pas. Les détails vont dans le
flux d’erreurs (voir [`agseterrf`](#agseterrf)) ; le rendu n’échoue pas.

**Limites.** `labelformat` n’a pas d’effet sur les nœuds record ni sur les étiquettes de
type HTML, et y produit un avertissement. SVG reçoit le dessin ; xdot, json et
`getDrawOps` reçoivent la source LaTeX sous forme de texte. Une arête avec
`labelaligned=true` garde ses formules droites.

**Votre propre moteur de rendu** reçoit la source, la taille de police en points, et
`display: true` pour le style hors texte. Il renvoie :

- `width` et `height` en points, et `depth`, la partie de la hauteur située sous la
  ligne de base ;
- `svg`, un balisage bien formé pour l’intérieur d’un `<g>`. L’origine est l’extrémité
  gauche de la ligne de base, y va vers le bas, et une unité vaut un point. Peignez avec
  `currentColor`, qui est le `fontcolor` de l’étiquette, et n’utilisez pas d’`id` ;
- ou `{ error }` s’il ne peut pas dessiner la source ou ne connaît pas le `format`.

L’appel est synchrone, car la mise en page l’est. Passez `null` pour retirer le moteur
de rendu.

**Sécurité :** dot-engine écrit `svg` tel quel dans la sortie ; c’est donc au moteur de
rendu de garantir qu’il est sûr. `@knowvah/dot-engine-mathjax` le fait pour toute
formule. Pour votre propre moteur, c’est à vous d’y veiller.

`GvcContext.mathRenderer` et l’option `mathRenderer` de `renderAsync`, `renderSvgAsync`
et `renderSvgInto` ont priorité sur celui qui est enregistré. [Référence](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz écrit ses avertissements et ses erreurs sur stderr, par exemple
`Warning: table size too small for content`. Par défaut, la bibliothèque les
écrit dans la console : les avertissements avec `console.warn`, les erreurs avec
`console.error`. `agseterrf` les envoie à votre fonction à la place, comme le
fait `agseterrf` de cgraph. Elle renvoie la fonction qu’elle remplace, et `null`
rétablit la console.

La fonction reçoit chaque message en morceaux, tels que Graphviz les écrit :
`"Warning"` ou `"Error"`, puis `": "`, puis le texte avec sa fin de ligne. Une
ligne de continuation n’a pas de préfixe. En joignant les morceaux, on obtient
le texte que le `dot` natif écrit sur stderr. Écrivez ce texte avec `encodeBytes` : un
message peut contenir un surrogate bas non apparié qui tient lieu d’un octet, comme décrit
pour l’entrée en octets sous [`parse`](#parse-parseerror). Deux messages peuvent en
contenir un aussi pour une entrée sous forme de chaîne, parce que Graphviz coupe leur texte
à l’intérieur d’un caractère : l’avertissement sur un nombre qui se poursuit en un nom
(pour `2é`, le texte est `2` et U+DCC3, le premier octet de `é`), et l’extrait de 80 octets
dans l’erreur sur une chaîne ou une chaîne HTML non terminée. Une console affiche U+FFFD à
sa place, `JSON.stringify` l’écrit `\udcXX`, et `encodeURIComponent` lève une exception. Si
votre fonction lève une exception, le `parse` ou le rendu qui a émis le message échoue.

Le texte est transmis sans échappement ; seul le chemin de la console échappe les
caractères de contrôle. Un message peut transporter des chaînes de la source DOT, échappez
donc vous-même les caractères de contrôle avant d’écrire dans un terminal ou un journal un
message venant d’une source non fiable. Le réglage vaut pour tout le processus et persiste
d’un rendu à l’autre. Les messages que Graphviz natif écrit en dehors de son API d’erreurs,
comme les échecs de trapèzes d’ortho, vont toujours à la console.

<!-- Code review: this example logs with console.log, which shows U+FFFD for a
surrogate that stands for a byte. Revisit when the locale pages are
retranslated: a code fence must equal theirs. -->

```ts
const messages: string[] = [];
const previous = agseterrf((piece) => { messages.push(piece); });
try {
  renderSvg(dot, 'dot');
} finally {
  agseterrf(previous);
}
console.log(messages.join('')); // e.g. "Warning: table size too small for content\n…"
```

### `renderSvgAsync` / `renderSvgInto`

```ts
function renderSvgAsync(
  dotSource: string,
  engine: EngineName,
  opts?: AsyncSvgOptions,
): Promise<AsyncSvgResult>;

function renderSvgInto(
  id: string,
  src: string,
  engine: EngineName,
  opts?: RenderSvgIntoOptions,
): Promise<RenderSvgIntoResult>;

type FontIssue = { face: string; reason: 'failed' | 'timeout' };
type AsyncSvgOptions = Omit<AsyncRenderOptions, 'engine'>;
interface RenderSvgIntoOptions extends AsyncSvgOptions {
  sanitize?: (svg: string) => string;
  trusted?: boolean;
  document?: Document;
  domParser?: SvgParserLike;
}
```

`renderSvgAsync` est la contrepartie asynchrone de `renderSvg` : elle
précharge les polices web et les données d’image dont le graphe a besoin, puis
dispose et rend. `renderSvgInto` rend et remplace les enfants de l’élément
d’id `id`, en assainissant le SVG par défaut (`trusted: true` désactive cette
étape ; `sanitize` remplace le nettoyeur intégré). Les échecs, y compris les
arguments incorrects, sont des rejets de promesse avec les mêmes classes
d’erreur que `renderSvg` ; un id d’élément introuvable rejette avec
`ERR_INVALID_ARG_VALUE`, un `id` qui n’est pas une chaîne avec `ERR_INVALID_ARG_TYPE`,
l’absence de `document` ou de `DOMParser` avec `ERR_INVALID_STATE` (une `Error`, pas une
`TypeError`), et un SVG qui ne s’analyse pas avec une `RenderError`. Hors d’un navigateur,
passez `document` et `domParser` (tout objet ayant `parseFromString(text, type)` ; son
type est [`SvgParserLike`](/fr/guide/types#svgparserlike)).
Les problèmes de police ne rejettent jamais ; ils reviennent dans `fontIssues`. Voir
[Utilisation dans le navigateur](/fr/guide/browser) et [Images](/fr/guide/images),
[Types](/fr/guide/types) pour les formes des résultats, et [Référence](/reference/).

### `GvcContext` / `renderWithContext`

```ts
class GvcContext {
  constructor(measurer: TextMeasurer, options?: { debug?: DebugOptions });
  textMeasurer: TextMeasurer;
  readonly debug: DebugOptions | undefined;
  imageSizer?: ImageSizer;
  imageResolver?: ImageResolver;
  mathRenderer?: MathRenderer;
  register(plugin: RendererPlugin): void;
  register(plugin: LayoutEngine): void;
  bestRenderer(format: string): RendererPlugin;
  layout(g: Graph, engineName: EngineName): void;
  freeLayout(g: Graph, engineName: EngineName): void;
}

function renderWithContext(
  ctx: GvcContext,
  g: Graph,
  format: string,
  inlineImages?: boolean,
): string;
```

Orchestration de plus bas niveau pour les appelants qui doivent piloter la
disposition et le rendu comme des étapes séparées. `renderSvg` est une fonction
utilitaire construite exactement sur cela : construire un contexte, enregistrer
moteurs et moteurs de rendu, `layout`, `renderWithContext`, `freeLayout`.
N’utilisez ces fonctions directement que si vous avez besoin de ce contrôle —
par exemple pour enregistrer un sous-ensemble de moteurs, ajouter un
`LayoutEngine` ou un `RendererPlugin` personnalisé, ou rendre le même graphe
disposé dans plusieurs formats sans relancer la disposition (appelez `layout`
une fois, puis `renderWithContext` pour chaque format, puis `freeLayout`).
`bestRenderer(format)` renvoie le moteur de rendu enregistré de plus haute qualité pour un
format. `imageSizer`, `imageResolver` et `mathRenderer` sur un contexte ont priorité sur les
globaux `setImageSizer`, `setImageResolver` et `setMathRenderer`. `inlineImages` (`false`
par défaut) fait ce que fait l’option [`inlineImages`](#inlineimages) de `render` : le
moteur de rendu SVG demande chaque image au résolveur enregistré avec `setImageResolver` et
incorpore une URI `data:` quand il la trouve. `LayoutEngine`, `RendererPlugin`,
`DebugOptions` et `RenderJob` (ce dans quoi un moteur de rendu écrit) peuvent être importés
comme types, et les énumérations auxquelles un moteur de rendu compare, comme `PenType`,
comme valeurs ; voir [Types](/fr/guide/types#types-de-gvccontext) pour ce que fait chacun et
ses limites, et [Compatibilité des types](/fr/guide/types#compatibilite-des-types) pour ce
qui peut y changer sans version majeure.
[Référence](/reference/).

## `@knowvah/dot-engine/api`

Construction programmatique, insertion sûre d’arêtes et lecture de la
géométrie calculée — la couche pour construire un graphe sans écrire de DOT à
la main et relire sa disposition sous forme de données simples. Voir
[Types](/fr/guide/types) pour `LayoutSnapshot` et ses formes imbriquées.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Crée un graphe neuf, prêt à être transmis à `render` / `getLayout` /
`getDrawOps`. Valeurs par défaut : `directed: true`, `strict: false`,
`name: ''`. Renvoie un `GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (pour les étiquettes en tableau HTML) et une
propriété `.graph` exposant le handle `Graph`. Voir
[Construire un graphe en code](/fr/guide/build-a-graph) et
[Référence](/reference/) pour les interfaces complètes
`GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Fonction d’aide de plus bas niveau pour l’insertion d’arêtes, sous-jacente à
`GvGraphBuilder.addEdge` — exportée directement pour les appelants qui
travaillent avec les nœuds et les arêtes du modèle interne (par ex. des arêtes
ajoutées à un graphe renvoyé par `parse()`) plutôt qu’avec les handles opaques
`GvNode`/`GvEdge` du constructeur. `Node` et `Edge` peuvent être importés comme types ;
voir [Types](/fr/guide/types#graph). La plupart des appelants devraient utiliser
`createGraph(...).addEdge(tail, head, attrs?)` à la place.

- **`name`** — clé de l’arête ; vaut `''` (anonyme) par défaut. Ignorée pour le
  dédoublonnage des graphes stricts, qui se fonde sur `(tail, head)` seul
  (symétrique pour les graphes non orientés).
- **Renvoie** la nouvelle arête, ou l’arête existante si `g` est strict et
  qu’une arête `(tail, head)` existe déjà (reproduit `agedge` avec `cflag=1`).

Voir [Construire un graphe en code](/fr/guide/build-a-graph) et
[Référence](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Renvoie un instantané simple, sérialisable en JSON, de la géométrie calculée du
graphe — positions des nœuds, points de contrôle des splines d’arêtes,
étiquettes d’arêtes, boîtes englobantes des clusters et limites globales du
graphe — le tout en points.

- **`g`** — doit déjà avoir été disposé (via `render(g, ...)`, `getDrawOps(g)`
  ou `ctx.layout(g, engine)`) ; appeler `getLayout` sur un graphe pas encore
  disposé lève une erreur au lieu de renvoyer silencieusement une géométrie
  entièrement nulle.
- **`opts.yAxis`** — `'down'` par défaut : coordonnées d’écran, origine en haut
  à gauche, y croissant vers le bas, et `bounds` normalisé à `(0, 0)`. `'up'`
  renvoie les coordonnées natives de Graphviz (origine en bas à gauche, y
  croissant vers le haut) avec `bounds.x`/`bounds.y` au coin inférieur gauche
  brut.
- **Lève** `Error` avec `code` `ERR_INVALID_STATE` si `g` n’a pas été disposé ;
  `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` pour un `g` ou
  des `opts` incorrects. Voir [Erreurs et exceptions](/fr/guide/errors).

`width`/`height` des nœuds sont convertis en points (le modèle interne stocke
des pouces) ; toutes les autres coordonnées sont déjà en points. Voir
[Lire la géométrie calculée](/fr/guide/geometry) pour l’exposé du système de
coordonnées et [Types](/fr/guide/types) / [Référence](/reference/) pour les
listes complètes de champs de `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`,
`ClusterGeometry` et `BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Une vue en lecture seule de ce que contient un graphe analysé (ou construit) : ses nœuds,
arêtes, sous-graphes, attributs et positions stockées, sans calculer sa disposition. Tout
lire prend un temps proportionnel à la taille du graphe ; elle convient donc aux très gros
fichiers.

- **Distinguez les nœuds par `index`, pas par `name`.** `"b"` et `<b>` sont deux nœuds qui
  s’appellent tous deux `b` ; `htmlName` dit lequel a été écrit sous la forme `<...>`.
  Une arête désigne ses extrémités par des indices de nœuds (`tail`, `head`).
- **Les attributs** sont ceux de l’élément lui-même et les valeurs par défaut en vigueur à
  sa création. Un attribut jamais défini est absent ; un attribut défini à `""` est renvoyé
  comme `""`.
- **Les sous-graphes** viennent de `subgraphs()`, clusters et autres à toute profondeur,
  chacun après celui qui le contient. `parent` est l’indice de celui-ci, ou `null` pour le
  graphe lui-même.
- **Les attributs d’un sous-graphe** sont seulement ceux définis dans ce sous-graphe. Les
  valeurs qu’il a copiées du graphe qui l’entoure sont absentes ; ainsi, dans du texte
  `xdot`, le `_draw_` de la page n’est pas répété sur un simple `{ ... }`. Les attributs du
  graphe lui-même, comme `bgcolor`, viennent de `attributes()` du lecteur.
- **Une valeur avec `html: true`** a été écrite sous la forme `<...>` dans le fichier.
  Affichez-la comme du texte ; ne l’insérez pas dans une page comme balisage.
- **La vue est vivante.** `render(g, 'dot')` stocke sa disposition dans le graphe, de sorte
  qu’une lecture faite après renvoie les nouveaux `pos`, `width` et `height`. Ne modifiez
  pas le graphe pendant que vous le parcourez. `position()` est le début de `pos`, en points
  avec y vers le haut, ou `null`.
- **Lève** `TypeError` `ERR_INVALID_ARG_TYPE` si `g` n’est pas un objet.

Voir [la recette](/fr/guide/recipes#_7b-lister-les-nœuds-et-les-aretes-d-un-fichier-dot-sans-calculer-la-disposition) pour un exemple détaillé et
[Types](/fr/guide/types#lire-un-graphe-analyse-readgraph) pour `GraphReader`,
`NodeView`, `EdgeView`, `SubgraphView` et `AttributeView`. [Référence](/reference/).

### `Graph`

Type de handle réexporté depuis le modèle interne. Seul le *type* est
exposé (pas la classe mutable) — annotez avec lui une variable contenant le
`.graph` d’un constructeur ou un résultat de `parse()`, mais ne construisez pas
ses champs et ne les inspectez pas directement ; utilisez [`readGraph`](#readgraph) pour
lire les nœuds, arêtes, sous-graphes et attributs qu’il contient, et `getLayout` ou
`getDrawOps` pour la géométrie calculée. Certains des types que ses membres utilisent
(`Node`, `Edge`, `GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`) peuvent aussi être
importés, uniquement comme types ; voir [Types](/fr/guide/types#graph).
[Référence](/reference/).

## `@knowvah/dot-engine/render`

Sortie multi-formats et accès aux opérations de dessin brutes — la couche pour
rendre un graphe déjà analysé par `parse` ou construit avec le constructeur.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Dispose un graphe et le rend dans la chaîne du format demandé.

- **`format`** — `OutputFormat` : `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — moteur de disposition (`'dot'` par défaut).
- **`opts.inlineImages`** — voir [ci-dessous](#inlineimages).
- **Lève** `RenderError` en cas d’échec de disposition ou de rendu ;
  `InternalError` pour un bogue de dot-engine ; `TypeError` avec un `code` pour
  des arguments invalides (y compris un moteur ou un format non enregistré).
  Voir [Erreurs et exceptions](/fr/guide/errors).

`opts.engine` reprend le paramètre `engine` de `renderSvg` ; `format` est l’axe
que `renderSvg` n’expose pas (`renderSvg` est figé sur `'svg'`). Voir
[Rendu vers d’autres formats](/fr/guide/render-formats) et
[Référence](/reference/) pour l’union `OutputFormat` complète et la forme de
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (`false` par défaut) incorpore les images externes
sous forme d’URI `data:` au lieu du passage direct brut `xlink:href="src"`. Il
n’a aucun effet tant qu’un résolveur n’est pas enregistré via
`setImageResolver` (ci-dessus) — ni sur les formats autres que SVG. S’il n’est
pas défini, la sortie est identique octet pour octet à celle d’avant
l’existence de cette option.

<!-- ts-check: prelude declare function fetchLogoBytesSync(): Uint8Array; -->
```ts
import { setImageResolver } from '@knowvah/dot-engine';
import { render } from '@knowvah/dot-engine/render';
import { parse } from '@knowvah/dot-engine';

setImageResolver((src) => {
  // Return the bytes for any src your DOT source references via
  // `image="..."` or an HTML <IMG SRC="...">; null for anything else.
  if (src === 'logo.png') return fetchLogoBytesSync(); // Uint8Array
  return null;
});

const g = parse('digraph { a [image="logo.png" shape=none label=""]; }');
const svg = render(g, 'svg', { inlineImages: true });
// svg now embeds `xlink:href="data:image/png;base64,..."` for the `a` node
// instead of `xlink:href="logo.png"`.
```

Voir [Travailler avec des images](/fr/guide/images) pour le guide complet, y
compris la résolution depuis `fetch` dans le navigateur et depuis le système de
fichiers dans Node.

### `renderAsync`

```ts
function renderAsync(
  g:      Graph,
  format: OutputFormat,
  opts?:  AsyncRenderOptions,
): Promise<AsyncRenderResult>;

interface AsyncRenderOptions extends RenderOptions {
  imageSizer?: (src: string) => Promise<AsyncImageSize>;
  imageResolver?: (src: string) => Promise<AsyncImageBytes>;
  fontTimeoutMs?: number; // default 3000
  mathRenderer?: MathRenderer;
  fontSet?: FontSetLike;  // default document.fonts when present
}
```

Contrepartie asynchrone de `render` : mêmes formats et mêmes options
`engine`/`inlineImages`, plus des hooks d’image asynchrones par appel et le
préchargement des polices. Chaque hook d’image s’exécute au plus une fois par
`src` distinct ; une levée d’exception ou un rejet vaut échec de résolution.
`src` vient du texte DOT ; un hook qui va le chercher ou le lire doit donc mettre ce qu’il
accepte sur une liste d’autorisation. La sortie est du balisage non assaini pour les
formats à balisage ; voir la section « Security » du README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Dispose `g`, rend en xdot et renvoie un tableau plat et typé d’opérations de
dessin — formes de nœuds, segments de texte, couleurs et polices sous forme de
valeurs d’union discriminée (discriminez sur `op.kind` dans un `switch`) — pour
alimenter un moteur de rendu canvas/WebGL/PDF personnalisé sans toucher au SVG
ni à l’encodage en chaîne de xdot. `opts.engine` vaut par défaut
`DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Lève** `ParseError` si la sortie xdot intermédiaire ne peut pas être
  réanalysée (un bogue de dot-engine ; non attendu en pratique) ; `RenderError`
  en cas d’échec de disposition ou de rendu ; `InternalError` pour tout autre
  bogue de dot-engine ; `TypeError` avec un `code` pour des arguments
  invalides. Voir [Erreurs et exceptions](/fr/guide/errors).

Voir [Rendu personnalisé avec xdot](/fr/guide/xdot-drawops) pour la liste des
types d’opérations et un exemple canvas détaillé, et [Types](/fr/guide/types) /
[Référence](/reference/) pour l’union `XdotOp` complète et les formes
`Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

Une vue pour les graphes trop grands pour être montrés en entier : le détail reste autour
d’un nœud, et les nœuds éloignés fusionnent en moins d’éléments. C’est un portage du fisheye
topologique du visualiseur Smyrna de Graphviz. Elle a besoin de positions ; calculez donc
d’abord la disposition du graphe ou lisez des positions stockées avec
[`readGraph`](#readgraph). Elle ne travaille que sur des nombres et ne charge ni l’analyseur
ni les dispositions, elle convient donc à un web worker.

### `createFisheye`

```ts
function createFisheye(graph: FisheyeGraph, options?: FisheyeOptions): Fisheye;

interface FisheyeGraph {
  readonly positions: Float32Array | Float64Array; // x, y of each node
  readonly edges: Uint32Array;                     // tail, head node index of each edge
}

interface FisheyeOptions {
  readonly fineNodes?: number;    // default 50
  readonly coarsening?: number;   // default 2.5
  readonly distortion?: number;   // default 1
  readonly dist2Limit?: boolean;  // default true
}

interface Fisheye {
  focus(node: number, size: FisheyeSize): FisheyeView;
}

interface FisheyeSize {
  readonly width: number;
  readonly height: number;
}

interface FisheyeView {
  readonly ids: Uint32Array;
  readonly positions: Float32Array;
  readonly counts: Uint32Array;
  readonly representatives: Uint32Array;
  readonly itemOf: Uint32Array;
  readonly edges: Uint32Array;
}
```

Prépare le graphe une fois ; `focus` donne ensuite la vue autour de n’importe quel nœud,
mise à l’échelle pour remplir `size` à partir de son coin en 0, 0. La préparation de 150 000
nœuds prend environ une seconde, et chaque focalisation bien moins d’un dixième de seconde.

- **Un élément** est un nœud ou plusieurs nœuds fusionnés. `ids`, `counts`,
  `representatives` et `positions` (x, puis y) ont une entrée par élément : son nom, le
  nombre de nœuds qu’il contient, l’un de ces nœuds, et sa place.
- **`ids`** désignent les mêmes nœuds par le même nombre dans chaque vue d’un même
  `Fisheye` ; vous pouvez donc suivre un élément d’un foyer au suivant.
- **`itemOf`** a une entrée par nœud : la place de son élément dans `ids`.
- **`edges`** sont des paires de places dans `ids`, chaque paire une seule fois, et aucune
  d’un élément vers lui-même.
- **`fineNodes`** est à peu près le nombre de nœuds autour du foyer qui restent non
  fusionnés ; **`coarsening`** est le nombre de fois plus de nœuds que couvre chaque niveau
  plus grossier ; **`distortion`** est la force avec laquelle les éléments sont répartis
  uniformément ; **`dist2Limit`** ne fusionne que les nœuds distants d’au plus deux arêtes,
  et non trois.
- **Les tableaux sont à vous.** Chaque vue en a de nouveaux, qu’un worker peut transférer.
  `createFisheye` copie ce dont elle a besoin depuis son entrée.
- **La même entrée donne les mêmes vues.** Elles peuvent différer de celles de Smyrna, dont
  les propres vues diffèrent d’une exécution à l’autre : voir
  [Divergences connues](/fr/divergences#a17-topological-fisheye).
- **Lève** `TypeError` `ERR_INVALID_ARG_TYPE` pour un argument du mauvais type, et
  `RangeError` `ERR_OUT_OF_RANGE` pour un indice sans nœud, une position qui n’est pas
  finie, ou une option ou une taille hors de ses bornes.

```ts
import { parse, readGraph } from '@knowvah/dot-engine';
import { createFisheye } from '@knowvah/dot-engine/topfish';

const reader = readGraph(parse('graph { a [pos="0,0"]; b [pos="50,0"]; c [pos="0,80"]; a -- b -- c }'));
const positions = [...reader.nodes()].flatMap((node) => {
  const { x, y } = node.position() ?? { x: 0, y: 0 };
  return [x, y];
});
const edges = [...reader.edges()].flatMap(({ tail, head }) => [tail, head]);

const fisheye = createFisheye({
  positions: Float64Array.from(positions),
  edges: Uint32Array.from(edges),
});
const view = fisheye.focus(0, { width: 800, height: 600 });
view.ids.forEach((id, i) => {
  console.log(id, view.counts[i], view.positions[2 * i], view.positions[2 * i + 1]);
});
```
