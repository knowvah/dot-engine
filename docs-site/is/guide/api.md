---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API-tilvísun

Opinbera yfirborðið er vísvitandi lítið. Flestir kallendur þurfa aðeins `renderSvg`.
Sjá [Yfirlit](/is/guide/overview) um hvaða aðgangspunkt á að nota, [Tegundir](/is/guide/types)
fyrir lögun þess sem hvert fall tekur við og skilar, og myndaða
[Tilvísun](/reference/) fyrir tæmandi undirskriftir, alla reiti og allar
yfirhleðslur.

> Tegundayfirlýsingar (`.d.ts`) eru búnar til með `npm run build` (`build:types`-skrefið
> keyrir `tsc -p tsconfig.build.json`). `exports`-kortið í `package.json`
> tengir `types`-skilyrði fyrir hvern aðgangspunkt, þannig að `@knowvah/dot-engine`, `@knowvah/dot-engine/api`,
> `@knowvah/dot-engine/render` og `@knowvah/dot-engine/topfish` leysast allir upp í tegundir í ritlum og eftirfylgjandi smíðum.
>
> Smíðin býr einnig til yfirlýsingakort (`.d.ts.map`) og JS-source map-skrár, og
> pakkinn fylgir með `src/`-frumkóðanum sínum — svo „fara í skilgreiningu“ stekkur beint
> í raunverulega TypeScript-kóðann, sem gerir auðvelt að lesa kóðann og opna PR.

Þessari síðu er skipt eftir aðgangspunktum ([Yfirlit](/is/guide/overview)
útskýrir hvenær á að grípa til hvers): rótarpakkinn `@knowvah/dot-engine` (þátta + teikna
í einu kalli, auk altækrar stillingar fyrir ferlið), `@knowvah/dot-engine/api` (smíða
graf í kóða, lesa reiknaða rúmfræði til baka) og `@knowvah/dot-engine/render`
(úttak á mörgum sniðum og hráar teikniaðgerðir). Öll föll hér að neðan eru einnig endurútflutt úr
rótarpakkanum (`export * from './api/index.js'` /
`export * from './render/index.js'` í `src/index.ts`) — að flytja allt inn
úr `@knowvah/dot-engine` virkar, en undirslóðainnflutningur er skýrari um
hvaða lag þú ert að snerta. Undantekningin er
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), sem aðeins eigin
aðgangspunktur þess flytur út.

## `@knowvah/dot-engine` (rót)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Þáttar DOT-frumkóðann, keyrir nefndu [uppsetningarvélina](/is/guide/engines), teiknar
á SVG og skilar SVG-strengnum. Þetta er umbúðafallið fyrir eitt kall:
það smíðar `GvcContext`, skráir vélarnar átta sem fylgja með og SVG-
teiknivélina, raðar upp, teiknar og losar uppsetninguna — sjá
[`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext) hér að neðan ef
þú þarft að aðgreina þessi skref.

- **`dotSource`** — frumkóði DOT-málsgrafs.
- **`engine`** — `EngineName`: ein af innbyggðu vélunum (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) eða hvaða sérskráð heiti sem er.
- **Kastar** `DotEngineError` fyrir hvert vandamál með inntakið: `ParseError` ef
  `dotSource` er ógilt, `RenderError` ef uppsetning eða teiknun mistekst,
  `InternalError` (með `cause`) fyrir galla í dot-engine. `TypeError` með
  `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` ef `dotSource` eða
  `engine` er ógilt (þar á meðal vélarheiti sem er ekki skráð). Sjá
  [Villur og undantekningar](/is/guide/errors).

Fullu undirskriftina, JSDoc og lista `GvError`-reita: [Tilvísun](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Systurfall `renderSvg` í niðurstöðustíl. Skilar (kastar aldrei) fyrir hvaða DOT-inntak sem er:
`{ svg }` ef vel tekst eða `{ errors: [one] }` við fyrstu bilun; `svg` og
`errors` útiloka hvort annað. Það kastar aðeins fyrir ógildar röksemdir (`TypeError`
`ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Hver færsla í `errors` er
hrein, JSON-raðgeranleg gögn (`type`, `code`, `message`, `friendlyMessage`, auk
`location` / `expected` þegar til staðar; ekkert `cause`, engin staflaslóð), svo óhætt er að
senda hana yfir mörk worker/postMessage eða raðgera í annál. Kjóstu þetta fram yfir
`renderSvg` + `try`/`catch` þegar kallandinn vill greina á `code` / `type`
í stað þess að grípa undantekningu. Sjá [Villur og undantekningar](/is/guide/errors).
[Tilvísun](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Þáttar DOT í grafalíkanið í minni **án** þess að raða því upp. Gagnlegt
til að skoða grafið með [`readGraph`](#readgraph), umbreyta því eða
afhenda það `getLayout` í `@knowvah/dot-engine/api` /
`render` í `@knowvah/dot-engine/render` — áður en teiknað er.

**Bætainntak.** Graphviz les bæti og DOT-skrá þarf ekki að vera gilt UTF-8
(gömul Latin-1-skrá, til dæmis). Gefðu slíka skrá sem `Uint8Array`: bæti
sem er ekki hluti af neinni rétt myndaðri UTF-8-runu er haldið, mælt og skrifað eins og
graphviz gerir það. Í strengjunum sem safnið skilar birtist það sem eitt
óparað lágt staðgengilstákn (U+DC00 + bætið). Skrifaðu slíkt úttak með
`encodeBytes`, sem breytir því aftur í það bæti þar sem `TextEncoder` myndi
skrifa U+FFFD; fyrir gilt UTF-8 er `encodeBytes` af úttaki teikningar jafnt
`TextEncoder`.
`Uint8Array` verður að koma úr sama keyrsluheimi (realm) og kallandinn (`instanceof`): afritaðu
eitt úr iframe eða `vm`-samhengi með `new Uint8Array(other)` fyrst.
`renderSvg`, `tryRenderSvg` og `renderSvgAsync` taka aðeins við strengjum.

- **Kastar** `ParseError` fyrir setningafræðivillur eða brot á leggjastefnu (t.d.
  `->` í óstefnugrafi). `ParseError` erfir frá `DotEngineError` og
  útfærir `GvError` með `type: 'syntax'`; hún ber
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE` ef
  `dotSource` er hvorki strengur né `Uint8Array`. [Villur og undantekningar](/is/guide/errors),
  [Tilvísun](/reference/).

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

`instanceof DotEngineError` þýðir að dot-engine brást á þessu inntaki. `RenderError`
nær yfir þekktar uppsetningar-/teiknibilanir (`type` er `semantic` fyrir `UNKNOWN_LAYOUT` og
`UNSUPPORTED_FEATURE`). `InternalError` er galli í dot-engine; `cause` geymir
upprunalegu villuna þegar ein var vafin. Mistök kallanda kasta venjulegri `TypeError`
/ `RangeError` / `Error` með `code` í staðinn. `isGvError` kannar hvort `type` og `code`
séu strengir, svo það virkar milli tvítekinna búnta. Sjá
[Villur og undantekningar](/is/guide/errors) fyrir hvern kóða og hvað hvert fall getur
kastað, [Tegundir](/is/guide/types#renderresult-og-villur) fyrir lögun `GvError` og
tegundirnar `Expectation` og `DotEngineErrorOptions`, og
[Tilvísun](/reference/) fyrir meðlimalista `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Skráir (eða hreinsar, með `undefined`) altækan textamæli ferlisins sem er hafður til ráða
við uppsetningu til að stærðarmæla merkimiða; `null` kastar `TypeError` með `code`
`ERR_INVALID_ARG_TYPE`. `getTextMeasurer` skilar `undefined` nema kallandinn
hafi sett mæli. Hreinsun fellur aftur á sjálfgildi bókasafnsins (vafri:
`CanvasTextMeasurer`; Worker: sami mælir ofan á `OffscreenCanvas`; haus-laust/Node:
`EstimateTextMeasurer`, og LUT-mælirinn aðeins ef beðið er um hann — sjá
[Textamæling](/is/guide/text-measurement) fyrir fulla úrlausnarröð og
útfærslurnar `CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer`
sem eru fluttar út samhliða þessum föllum).
[Tilvísun](/reference/).

### `setImageSizer` / `setImageResolver`

Tveir skyldir en ólíkir tengipunktar fyrir myndastillingar — báðir altækar
skrár ferlisins sem fylgja sama mynstri (skrá endurkall, senda `null` til að
hreinsa), báðir án áhrifa þar til kallandi skráir slíkt:

- **`setImageSizer`** — tilkynnir *náttúrulegar stærðir* ytri myndar svo
  uppsetningarvélin geti frátekið pláss fyrir HTML `<IMG>`-reit eða `image=`-eigindi
  hnúts áður en teiknað er. Að skila `null` (eða hafa engan stærðarmæli
  skráðan) endurskapar hegðun upprunalegs Graphviz við mynd sem vantar: viðvörun
  og núllstærð.
- **`setImageResolver`** (nýtt — sjá [`inlineImages`](#inlineimages) hér að neðan) —
  leggur til raunveruleg *bæti* myndarinnar svo SVG-teiknivélin geti fellt þau inn sem
  `data:`-URI í stað þess að gefa út `xlink:href="src"` sem hráa umferð.

Mælirinn skilar **innbyggðum díplum**. Uppsetning breytir þeim í punkta við `dpi` grafsins (sjálfgefið 96) og bætir 2 pt fyllingu við `image=` hnúts; teiknarinn teiknar myndina við dpi úttaksins (72 fyrir SVG og xdot nema `dpi` sé stillt), eins og innbyggt Graphviz. Til dæmis tekur 40×20 px mynd á hnúti frá 30×15 pt (auk fyllingar) í uppsetningu og er teiknuð 40×20 í SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` má skila berri `Uint8Array` (MIME ályktað af skráarendingu `src` —
`.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`; allt annað
fellur aftur á `application/octet-stream`) eða `{ bytes, mime }` til að setja MIME-
tegundina beint. Skilaðu `null` þegar ekki er hægt að leysa `src` — teiknivélin
fellur aftur á hráa `src`-umferð, eins og enginn leysir hafi verið skráður.
Skráning leysis hefur engin áhrif ein og sér; hann er aðeins hafður til ráða þegar
`inlineImages`-valkostur `render` er `true` (hér að neðan). Sjá
[Unnið með myndir](/is/guide/images) fyrir útfært dæmi og
[Tilvísun](/reference/) fyrir báðar endurkallstegundir.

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

Merkimiðar geta innihaldið LaTeX-formúlur. dot-engine teiknar þær ekki sjálft heldur
kallar á teiknivélina sem þú skráir hér. Viðbótin
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
er með eina slíka, með MathJax innbyggt:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Hún keyrir í Node og í vafranum. Skráin er um 1,8 MB, eða 0,7 MB með gzip, svo flyttu
hana aðeins inn þegar graf inniheldur formúlur. Á síðu viðbótarinnar á npm er talið upp
hvað hún styður ekki.

Eigindið `labelformat=latex` gerir `label`, `xlabel`, `headlabel` og `taillabel` á hnút,
legg, klasa eða grafinu að formúlu:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Merkið `<MATH>` setur formúlu í HTML-líkan merkimiða, við hlið texta eða í töflureit:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

Formúlan er í línustíl, á grunnlínu textans við hliðina, með stærð og lit `<FONT>` sem
umlykur hana. Merkið tekur engin eigindi og inniheldur engin önnur merki. Skrifaðu `&`
og `<` sem `&amp;` og `&lt;`, eða settu frumtextann í `<![CDATA[...]]>`; þar verða `<`
og `>` að vera í pörum, annars finnur DOT ekki enda merkimiðans.

**Ekki flytjanlegt.** C-útgáfa Graphviz hefur hvorugt. Hún teiknar merkimiða með
`labelformat=latex` sem venjulegan texta og tilkynnir villu fyrir `<MATH>`.

**Lausnarrunur.** Með `labelformat=latex` tekur öfugt skástrik alla bókstafi sem á eftir
koma, eins og í TeX, svo `\Gamma` og `\nu` eru grískir bókstafir. `\G`, `\N`, `\E`,
`\T`, `\H` og `\L` setja inn nöfn, sem texta, aðeins þegar bókstafurinn stendur einn.
`\n`, `\l` og `\r` enda línu á sama hátt og hver lína er sjálfstæð formúla. Settu bil á
eftir þeim: `x\n y` er tvær línur en `x\ny` er óþekkta skipunin `\ny`. Einindi eins og
`&amp;` eru ekki afkóðuð. Engin þessara runa virkar í `<MATH>`.

**Villur.** Merkimiðinn sýnir `Invalid LaTeX` þegar teiknivélin tilkynnir villu og
`Install a math renderer` þegar engin er til staðar. Nánari upplýsingar fara í
villustrauminn (sjá [`agseterrf`](#agseterrf)); teikningin mistekst ekki.

**Takmarkanir.** `labelformat` hefur engin áhrif á record-hnúta og HTML-líka merkimiða
og gefur þar viðvörun. SVG fær teikninguna; xdot, json og `getDrawOps` fá
LaTeX-frumtextann sem texta. Leggur með `labelaligned=true` heldur formúlum sínum
uppréttum.

**Þín eigin teiknivél** fær frumtextann, leturstærðina í punktum og `display: true`
fyrir sjálfstæðan stíl. Hún skilar:

- `width` og `height` í punktum, og `depth`, þeim hluta hæðarinnar sem er undir
  grunnlínunni;
- `svg`, vel mynduðu ívafsmáli fyrir innihald `<g>`. Upphafspunkturinn er vinstri endi
  grunnlínunnar, y vísar niður og ein eining er einn punktur. Teiknaðu með
  `currentColor`, sem er `fontcolor` merkimiðans, og notaðu ekki `id`;
- eða `{ error }` ef hún getur ekki teiknað frumtextann eða þekkir ekki `format`.

Kallið er samstillt af því að uppsetningin er það. Gefðu `null` til að fjarlægja
teiknivélina.

**Öryggi:** dot-engine skrifar `svg` óbreytt í úttakið, svo teiknivélin verður að
tryggja að það sé öruggt. `@knowvah/dot-engine-mathjax` gerir það fyrir allar formúlur.
Með þinni eigin teiknivél er það undir þér komið.

`GvcContext.mathRenderer` og valkosturinn `mathRenderer` í `renderAsync`,
`renderSvgAsync` og `renderSvgInto` ganga fyrir þeirri skráðu. [Tilvísun](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz skrifar viðvaranir sínar og villur á stderr, til dæmis
`Warning: table size too small for content`. Sjálfgefið skrifar safnið þær á
stjórnborðið: viðvaranir með `console.warn` og villur með `console.error`.
`agseterrf` sendir þær þess í stað á fallið þitt, eins og `agseterrf` í cgraph
gerir. Það skilar fallinu sem það leysir af hólmi, og `null` endurheimtir
stjórnborðið.

Fallið fær hver skilaboð í þeim hlutum sem Graphviz skrifar: `"Warning"` eða
`"Error"`, síðan `": "` og svo textann með línulokum. Framhaldslína hefur engan
forskeyti. Þegar hlutarnir eru tengdir saman fæst textinn sem upprunalega `dot`
skrifar á stderr. Skrifaðu þann texta með `encodeBytes`: skilaboð geta innihaldið
óparað lágt staðgengilstákn sem stendur fyrir eitt bæti, eins og lýst er um bætainntak undir
[`parse`](#parse-parseerror). Tvenns konar skilaboð geta líka innihaldið slíkt við strengjainntak,
því Graphviz klippir texta þeirra inni í staf: viðvörunin um tölu sem
rennur saman við nafn (fyrir `2é` er textinn `2` og U+DCC3, fyrsta bætið í
`é`) og 80 bæta útdrátturinn í villunni um óloknan streng í gæsalöppum eða
HTML-streng. Stjórnborð sýnir U+FFFD fyrir það, `JSON.stringify` skrifar það sem `\udcXX` og
`encodeURIComponent` kastar. Ef fallið þitt kastar mistekst það `parse` eða sú teikning sem
prentaði skilaboðin.

Textinn er sendur óbreyttur, án undankomu; aðeins stjórnborðsleiðin ræður við stýristafi með undankomu.
Skilaboð geta borið strengi úr DOT-frumkóðanum, svo beittu sjálfur undankomu á stýristafi
áður en þú skrifar skilaboð úr ótraustri uppsprettu í skjáhermi eða annál.
Stillingin gildir fyrir allt ferlið og helst á milli teikninga. Skilaboð sem upprunalegt Graphviz
skrifar utan villu-API síns, svo sem trapisuvillur ortho, fara áfram á
stjórnborðið.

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

`renderSvgAsync` er ósamstillta hliðstæða `renderSvg`: það forsækir vefletrin
og myndagögnin sem grafið þarf, og raðar síðan upp og teiknar. `renderSvgInto`
teiknar og skiptir út börnum þáttarins með auðkenni `id`, og hreinsar SVG-ið
sjálfgefið (`trusted: true` sleppir því; `sanitize` kemur í stað innbyggða hreinsarans).
Bilanir, þar á meðal slæmar röksemdir, eru höfnun á promise með sömu villuflokkum
og `renderSvg`; þáttarauðkenni sem vantar hafnar með `ERR_INVALID_ARG_VALUE`,
`id` sem er ekki strengur með `ERR_INVALID_ARG_TYPE`, `document` eða
`DOMParser` sem vantar með `ERR_INVALID_STATE` (`Error`, ekki `TypeError`), og SVG
sem ekki þáttast með `RenderError`. Utan vafra skaltu gefa `document` og
`domParser` (hvaða hlut sem er með `parseFromString(text, type)`; tegund hans er
[`SvgParserLike`](/is/guide/types#svgparserlike)).
Leturvandamál hafna aldrei; þau koma til baka í `fontIssues`. Sjá
[Notkun í vafra](/is/guide/browser) og [Unnið með myndir](/is/guide/images),
[Tegundir](/is/guide/types) fyrir lögun niðurstaðnanna og [Tilvísun](/reference/).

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

Lægra stigs stýring fyrir kallendur sem þurfa að keyra uppsetningu og teiknun
sem aðskilin skref. `renderSvg` er umbúðafall utan um nákvæmlega þetta:
smíða samhengi, skrá vélar/teiknivélar, `layout`, `renderWithContext`,
`freeLayout`. Gríptu til þessara beint aðeins þegar þú þarft þá stjórn — til
dæmis til að skrá hlutmengi véla, bæta við sérsniðinni `LayoutEngine` eða
`RendererPlugin`, eða teikna sama uppsetta grafið á mörgum sniðum
án þess að keyra uppsetningu aftur (kallaðu á `layout` einu sinni, síðan `renderWithContext` fyrir
hvert snið, síðan `freeLayout`). `bestRenderer(format)` skilar
þeirri skráðu teiknivél fyrir snið sem hefur mest gæði. `imageSizer`,
`imageResolver` og `mathRenderer` á samhengi ganga fyrir altæku
`setImageSizer`, `setImageResolver` og `setMathRenderer`. `inlineImages` (sjálfgefið `false`) gerir það sama og
[`inlineImages`](#inlineimages)-valkostur `render`: SVG-teiknivélin spyr
leysinn sem skráður var með `setImageResolver` um hverja mynd og fellir inn `data:`-URI
þegar hann finnur hana. `LayoutEngine`, `RendererPlugin`, `DebugOptions` og `RenderJob`
(það sem teiknivél skrifar í) er hægt að flytja inn sem tegundir, og upptalningarnar sem teiknivél
ber saman við, svo sem `PenType`, sem gildi; sjá
[Tegundir](/is/guide/types#gvccontext-tegundir) um hvað hver þeirra gerir og takmörk þeirra, og
[Samhæfi tegundanna](/is/guide/types#samhæfi-tegundanna) um hvað má
breytast í þeim án nýrrar aðalútgáfu.
[Tilvísun](/reference/).

## `@knowvah/dot-engine/api`

Forritunarleg smíði, örugg leggjainnsetning og útlestur reiknaðrar rúmfræði
— lagið til að smíða graf án þess að skrifa DOT-texta í höndunum og lesa uppsetningu þess
til baka sem hrein gögn. Sjá [Tegundir](/is/guide/types) fyrir `LayoutSnapshot` og
innfelldar lögun þess.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Býr til nýtt graf tilbúið til afhendingar í `render` / `getLayout` /
`getDrawOps`. Sjálfgildi: `directed: true`, `strict: false`, `name: ''`. Skilar
`GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`, `setAttr`/`getAttr`,
`setHtmlAttr` (fyrir merkimiða í HTML-töflum) og `.graph`-eigind sem sýnir
`Graph`-haldið. Sjá [Smíða graf í kóða](/is/guide/build-a-graph) og
[Tilvísun](/reference/) fyrir öll `GvGraphBuilder`/`GvNode`/`GvEdge`-
viðmótin.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Lægra stigs hjálparfall fyrir leggjainnsetningu sem liggur að baki `GvGraphBuilder.addEdge` —
flutt út beint fyrir kallendur sem vinna með hnúta og leggi innra líkansins
(t.d. leggi sem bætt er við graf sem `parse()` skilaði) frekar en
ógagnsæ `GvNode`/`GvEdge`-höldin í smiðnum. `Node` og `Edge` er hægt að flytja inn sem tegundir; sjá
[Tegundir](/is/guide/types#graph). Flestir kallendur ættu að nota
`createGraph(...).addEdge(tail, head, attrs?)` í staðinn.

- **`name`** — lykill leggsins; sjálfgefið `''` (nafnlaus). Hunsað við afritun í strict-grafi,
  sem samsvarar aðeins á `(tail, head)` (samhverft fyrir óstefnugraf).
- **Skilar** nýja legginum, eða þeim sem fyrir er ef `g` er strict og
  `(tail, head)`-leggur er þegar til (speglar `agedge` með `cflag=1`).

Sjá [Smíða graf í kóða](/is/guide/build-a-graph) og
[Tilvísun](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Skilar hreinni, JSON-raðgeranlegri skyndimynd af reiknaðri rúmfræði grafsins —
staðsetningum hnúta, stjórnpunktum splína leggja, leggjamerkimiðum, afmörkunarkössum
klasa og heildarmörkum grafsins — allt í punktum.

- **`g`** — verður þegar að vera uppsett (með `render(g, ...)`, `getDrawOps(g)` eða
  `ctx.layout(g, engine)`); að kalla á `getLayout` á graf sem er ekki uppsett
  kastar í stað þess að skila hljóðlega allri rúmfræði sem núll.
- **`opts.yAxis`** — sjálfgefið `'down'`: skjáhnit, upphafspunktur efst til vinstri, y
  vex niður á við, og `bounds` er stöðlað að `(0, 0)`. `'up'` skilar
  upprunalegum Graphviz-hnitum (upphafspunktur neðst til vinstri, y vex upp á við) með
  `bounds.x`/`bounds.y` í hráa neðra vinstra horninu.
- **Kastar** `Error` með `code` `ERR_INVALID_STATE` ef `g` hefur ekki verið uppsett;
  `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` fyrir slæmt `g`
  eða `opts`. Sjá [Villur og undantekningar](/is/guide/errors).

`width`/`height` hnúta eru umbreytt í punkta (innra líkanið geymir
tommur); öll önnur hnit eru þegar í punktum. Sjá
[Lesa reiknaða rúmfræði](/is/guide/geometry) fyrir umfjöllun um hnitakerfið
og [Tegundir](/is/guide/types) / [Tilvísun](/reference/) fyrir fulla reitalista
`LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`, `ClusterGeometry` og
`BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Skrifvarin sýn á það sem þáttað (eða smíðað) graf inniheldur: hnúta þess, leggi,
hlutnet, eigindi og geymdar staðsetningar, án þess að reikna uppsetninguna. Að lesa allt
tekur tíma í takt við stærð grafsins, svo hún hentar mjög stórum skrám.

- **Aðgreindu hnúta eftir `index`, ekki `name`.** `"b"` og `<b>` eru tveir hnútar
  sem heita báðir `b`; `htmlName` segir hvor var skrifaður sem `<...>`.
  Leggur nefnir enda sína með vísi hnúts (`tail`, `head`).
- **Eigindi** eru eigin eigindi hlutarins og þau sjálfgildi sem voru í gildi þegar hann var
  búinn til. Eigindi sem aldrei var sett er ekki til staðar; eigindi sett sem `""` er skilað sem
  `""`.
- **Hlutnet** koma frá `subgraphs()`, klasar og önnur á hvaða dýpt sem er, hvert
  á eftir því sem inniheldur það. `parent` er vísir þess, eða `null` fyrir
  grafið sjálft.
- **Eigindi undirnets** eru aðeins þau sem voru sett í því hlutneti. Gildi sem það
  afritaði frá grafinu umhverfis eru ekki til staðar, svo í `xdot`-texta er `_draw_`
  síðunnar ekki endurtekið á venjulegu `{ ... }`. Eigindi grafsins sjálfs,
  svo sem `bgcolor`, koma frá `attributes()` lesarans.
- **Gildi með `html: true`** var skrifað sem `<...>` í skránni. Sýndu það sem
  texta; settu það ekki inn í síðu sem ívafsmál.
- **Sýnin er lifandi.** `render(g, 'dot')` geymir uppsetningu sína í grafinu, svo
  lestur á eftir skilar nýju `pos`, `width` og `height`. Ekki breyta
  grafinu meðan þú ferð í gegnum það. `position()` er byrjunin á `pos`, í punktum
  með y upp á við, eða `null`.
- **Kastar** `TypeError` `ERR_INVALID_ARG_TYPE` ef `g` er ekki hlutur.

Sjá [uppskriftina](/is/guide/recipes#_7b-telja-upp-hnuta-og-leggi-dot-skrar-an-uppsetningar) um útfært dæmi og
[Tegundir](/is/guide/types#lesa-þattað-graf-readgraph) fyrir `GraphReader`,
`NodeView`, `EdgeView`, `SubgraphView` og `AttributeView`. [Tilvísun](/reference/).

### `Graph`

Haldtegund endurútflutt úr innra líkaninu. Aðeins *tegundin* er
sýnd (ekki breytilegi flokkurinn) — merktu breytu sem geymir `.graph` smiðs
eða niðurstöðu `parse()` með henni, en smíðaðu hana ekki né skoðaðu reiti hennar
beint; notaðu [`readGraph`](#readgraph) til að lesa hnútana, leggina,
hlutnetin og eigindin sem það geymir, og `getLayout` eða `getDrawOps` fyrir reiknaða rúmfræði. Sumar
tegundirnar sem meðlimir þess nota (`Node`, `Edge`, `GraphInfo`, `GraphKind`,
`AttrKind`, `IdMap`) er líka hægt að flytja inn, aðeins sem tegundir; sjá
[Tegundir](/is/guide/types#graph).
[Tilvísun](/reference/).

## `@knowvah/dot-engine/render`

Úttak á mörgum sniðum og aðgangur að hráum teikniaðgerðum — lagið til að teikna
graf sem þegar hefur verið `parse`-að eða smíðað með smið.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Raðar upp og teiknar graf á umbeðnu sniðsstrengsformi.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — uppsetningarvél (sjálfgefið `'dot'`).
- **`opts.inlineImages`** — sjá [hér að neðan](#inlineimages).
- **Kastar** `RenderError` við uppsetningar- eða teiknibilun; `InternalError` við
  galla í dot-engine; `TypeError` með `code` fyrir ógildar röksemdir (þar á meðal
  óskráða vél eða snið). Sjá [Villur og undantekningar](/is/guide/errors).

`opts.engine` speglar `engine`-færibreytu `renderSvg`; `format` er ásinn sem
`renderSvg` sýnir ekki (`renderSvg` er harðkóðað á `'svg'`). Sjá
[Teikna á önnur snið](/is/guide/render-formats) og [Tilvísun](/reference/)
fyrir fullt `OutputFormat`-samband og lögun `RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (sjálfgefið `false`) fellir ytri myndir inn sem
`data:`-URI í stað hráu `xlink:href="src"`-umferðarinnar. Það hefur engin
áhrif nema leysir sé skráður með `setImageResolver` (hér að ofan) — og engin
áhrif á snið sem eru ekki SVG. Óstillt er úttakið bæti fyrir bæti eins og áður en
þessi valkostur kom til.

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

Sjá [Unnið með myndir](/is/guide/images) fyrir fulla leiðsögn, þar á meðal
úrlausn úr `fetch` í vafra og úr skráarkerfinu í Node.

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

Ósamstillt hliðstæða `render`: sömu snið og `engine`/`inlineImages`-valkostir,
auk ósamstilltra myndakróka fyrir hvert kall og forsóknar leturs. Hver myndakrókur keyrir í mesta lagi
einu sinni fyrir hvert aðgreint `src`; kast eða höfnun telst missir. `src` kemur úr DOT-
textanum, svo krókur sem sækir það eða les ætti að nota leyfislista yfir það sem hann tekur við.
Úttak er óhreinsað
markup fyrir markup-sniðin; sjá „Security“-kafla README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Raðar `g` upp, teiknar á xdot og skilar flötu, tegunduðu fylki teikniaðgerða — lögun hnúta,
textabilum, litum og leturgerðum sem gildum í aðgreindu sambandi (þrengdu á
`op.kind` í `switch`) — til að mata sérsniðna canvas/WebGL/PDF-teiknivél
án þess að snerta SVG eða strengjakóðun xdot. `opts.engine` er sjálfgefið
`DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Kastar** `ParseError` ef ekki er hægt að þátta milliliða-xdot-úttakið aftur
  (galli í dot-engine; ekki við því að búast í reynd); `RenderError` við
  uppsetningar-/teiknibilun; `InternalError` við hvern annan galla í dot-engine; `TypeError` með
  `code` fyrir ógildar röksemdir. Sjá [Villur og undantekningar](/is/guide/errors).

Sjá [Eigin teiknun með xdot-teikniaðgerðum](/is/guide/xdot-drawops) fyrir lista yfir tegundir aðgerða
og útfært canvas-dæmi, og [Tegundir](/is/guide/types) /
[Tilvísun](/reference/) fyrir fullt `XdotOp`-samband og lögun `Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

Sýn fyrir graf sem eru of stór til að sýna í heild: smáatriði haldast umhverfis einn hnút og
fjarlægir hnútar sameinast í færri atriði. Þetta er flutningur á grannfræðilega fiskauganu í
skoðaranum Smyrna í Graphviz. Það þarf staðsetningar, svo reiknaðu uppsetningu grafsins fyrst eða lestu
geymdar staðsetningar með [`readGraph`](#readgraph). Það vinnur eingöngu með tölur og hleður
hvorki þáttaranum né uppsetningarvélunum, svo það hentar web worker.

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

Undirbýr grafið einu sinni; `focus` gefur síðan sýnina umhverfis hvaða hnút sem er, skalaða til að
fylla `size` frá horni þess í 0, 0. Að undirbúa 150.000 hnúta tekur um eina sekúndu
og hver brennipunktur vel undir tíunda hluta úr sekúndu.

- **Atriði** er einn hnútur eða nokkrir sameinaðir. `ids`, `counts`,
  `representatives` og `positions` (x, síðan y) hafa eina færslu fyrir hvert atriði: nafn þess,
  hversu marga hnúta það inniheldur, einn af þeim hnútum og stað þess.
- **`ids`** nefna sömu hnúta með sama númeri í öllum sýnum eins
  `Fisheye`, svo þú getur fylgt atriði frá einum brennipunkti til þess næsta.
- **`itemOf`** hefur eina færslu fyrir hvern hnút: sæti atriðis hans í `ids`.
- **`edges`** eru pör af sætum í `ids`, hvert par einu sinni og ekkert frá atriði
  til sjálfs sín.
- **`fineNodes`** er um það bil hversu margir hnútar umhverfis brennipunktinn eru ósameinaðir;
  **`coarsening`** er hversu mörgum sinnum fleiri hnúta hvert grófara stig nær yfir;
  **`distortion`** er hversu sterkt atriðum er dreift jafnt; **`dist2Limit`**
  sameinar aðeins hnúta sem eru í mesta lagi tvo leggi hvor frá öðrum, ekki þrjá.
- **Fylkin eru þín.** Hver sýn hefur ný fylki, sem worker getur flutt.
  `createFisheye` afritar það sem það þarf úr inntaki sínu.
- **Sama inntak gefur sömu sýnir.** Þær geta verið ólíkar sýnum Smyrna, sem
  sjálfar eru ólíkar milli keyrslna: sjá
  [Þekkt frávik](/is/divergences#a17-topological-fisheye).
- **Kastar** `TypeError` `ERR_INVALID_ARG_TYPE` fyrir röksemd af rangri tegund,
  og `RangeError` `ERR_OUT_OF_RANGE` fyrir vísi án hnúts, staðsetningu sem
  er ekki endanleg, eða valkost eða stærð utan leyfilegs bils.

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
