---
sourceHash: 743fb8b8b92ce0e7980303f19ee7c401618f6831dbc55ec3e79fc0d77d96a305
---

# API teatmik

Avalik pind on tahtlikult väike. Enamik kutsujaid vajab ainult `renderSvg`-i.
Millist sisendpunkti kasutada, vt [Ülevaade](/et/guide/overview); kujud, mida iga
funktsioon sisse võtab ja tagastab, kirjeldab [Tüübid](/et/guide/types), ning
genereeritud [Teatmik](/reference/) sisaldab ammendavaid signatuure, iga välja ja
iga ülelaadimist.

> Tüübideklaratsioonid (`.d.ts`) väljastab `npm run build` (samm `build:types`
> käivitab `tsc -p tsconfig.build.json`). `package.json` kaart `exports` seob
> igale sisendile `types`-tingimused, nii et `@knowvah/dot-engine`,
> `@knowvah/dot-engine/api` ja `@knowvah/dot-engine/render` lahendavad kõik
> tüübid redaktorites ja järgnevates ehitustes.
>
> Ehitus väljastab ka deklaratsioonikaardid (`.d.ts.map`) ja JS-i lähtekaardid,
> ning pakett tarnib oma `src/` lähtekoodi — nii viib „mine definitsiooni juurde“
> otse päris TypeScripti, mis teeb koodi lugemise ja PR-i avamise lihtsaks.

See leht on korraldatud kolme sisendpunkti järgi ([Ülevaade](/et/guide/overview)
selgitab, millal millegi järele haarata): juurpakett `@knowvah/dot-engine`
(parse + render ühe kutsega, pluss protsessiülene konfiguratsioon),
`@knowvah/dot-engine/api` (graafi koostamine koodis, arvutatud geomeetria
tagasilugemine) ja `@knowvah/dot-engine/render` (mitmevormingu väljund ning
toored joonistusoperatsioonid). Iga allolev funktsioon eksporditakse uuesti ka
juurpaketist (`export * from './api/index.js'` /
`export * from './render/index.js'` failis `src/index.ts`) — kõige importimine
paketist `@knowvah/dot-engine` töötab, kuid alamteega impordid on selgemad selles,
millist kihti te puudutate.

## `@knowvah/dot-engine` (juur)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Parsib DOT-lähtekoodi, käivitab nimetatud [paigutusmootori](/et/guide/engines),
renderdab SVG-ks ja tagastab SVG-sõne. See on ühe kutsega mugavusümbris: see
loob `GvcContext`-i, registreerib kaheksa sisseehitatud mootorit ja SVG-renderdaja,
paigutab, renderdab ja vabastab paigutuse — kui vajate neid samme eraldatuna,
vt allpool [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext).

- **`dotSource`** — DOT-keeles graafi lähtekood.
- **`engine`** — `EngineName`: üks sisseehitatud mootoritest (`dot`, `neato`,
  `fdp`, `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) või mis tahes
  eraldi registreeritud nimi.
- **Viskab** `DotEngineError`-i mis tahes sisendiprobleemi korral: `ParseError`,
  kui `dotSource` on kehtetu, `RenderError`, kui paigutus või renderdamine
  ebaõnnestub, `InternalError` (koos `cause`-iga) dot-engine'i vea korral.
  `TypeError`-i koodiga `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`, kui
  `dotSource` või `engine` on kehtetu (sh mootorinimi, mis ei ole registreeritud).
  Vt [Vead ja erandid](/et/guide/errors).

Täielik signatuur, JSDoc ja `GvError` väljade loend: [Teatmik](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

`renderSvg`-i tulemustüüpi õde. Tagastab (ei viska kunagi) mis tahes DOT-sisendi
korral: `{ svg }` edu korral või `{ errors: [one] }` esimese ebaõnnestumise korral;
`svg` ja `errors` välistavad teineteist. Viskab ainult kehtetute argumentide
korral (`TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Iga kirje
väljal `errors` on tavaline JSON-iks serialiseeritav andmeobjekt (`type`, `code`,
`message`, `friendlyMessage`, pluss `location` / `expected`, kui need on olemas;
ei mingit `cause`-i ega pinujälge), seega on seda ohutu saata üle
worker/postMessage piiri või serialiseerida logisse. Eelistage seda
`renderSvg` + `try`/`catch` asemel, kui kutsuja soovib hargneda `code` / `type`
järgi, mitte erandit püüda. Vt [Vead ja erandid](/et/guide/errors).
[Teatmik](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Parsib DOT-i mälusiseseks graafimudeliks **ilma** seda paigutamata. Kasulik
graafi kontrollimiseks või teisendamiseks — või selle andmiseks
`@knowvah/dot-engine/api` funktsioonile `getLayout` / `@knowvah/dot-engine/render`
funktsioonile `render` — enne renderdamist.

- **Viskab** `ParseError`-i süntaksivigade või serva suuna rikkumiste korral (nt
  `->` suunamata graafis). `ParseError` laiendab `DotEngineError`-it ja
  implementeerib `GvError`-i väärtusega `type: 'syntax'`; sellel on
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE`, kui
  `dotSource` ei ole sõne. [Vead ja erandid](/et/guide/errors),
  [Teatmik](/reference/).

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

`instanceof DotEngineError` tähendab, et dot-engine ebaõnnestus selle sisendi
peal. `RenderError` katab teadaolevad paigutus-/renderdusvead (`type` on
`semantic` koodide `UNKNOWN_LAYOUT` ja `UNSUPPORTED_FEATURE` korral).
`InternalError` on dot-engine'i viga; `cause` hoiab algset viga, kui see
mähiti. Kutsuja eksimused viskavad selle asemel standardse `TypeError`-i /
`RangeError`-i / `Error`-i koos `code`-iga. `isGvError` kontrollib sõne-`type`-i
ja `code`-i olemasolu, seega töötab see üle dubleeritud komplektide. Iga koodi
ja selle kohta, mida iga funktsioon visata võib, vt
[Vead ja erandid](/et/guide/errors), `GvError`-i kuju kohta [Tüübid](/et/guide/types)
ning `GvErrorCode`-i liikmete loendi kohta [Teatmik](/reference/).

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registreerib (või tühistab väärtusega `null`) protsessiülese tekstimõõtja, mida
paigutuse ajal siltide suuruse määramiseks küsitakse. Tühistamine taastab
teegi vaikeväärtuse (brauser: `CanvasTextMeasurer`; peata/Node:
`EstimateTextMeasurer`, välja arvatud juhul, kui LUT-mõõtja on ühendatud — täieliku
lahendusjärjekorra ning nende funktsioonidega koos eksporditud
`CanvasTextMeasurer` / `EstimateTextMeasurer` / `LutTextMeasurer` teostuste
kohta vt [Teksti mõõtmine](/et/guide/text-measurement)).
[Teatmik](/reference/).

### `setImageSizer` / `setImageResolver`

Kaks seotud, kuid erinevat pildikonfiguratsiooni liidespunkti — mõlemad on
protsessiülesed registrid sama mustriga (registreeri tagasikutse, tühistamiseks
anna `null`), mõlemad ei tee midagi, kuni kutsuja ühe registreerib:

- **`setImageSizer`** — teatab välise pildi *omamõõtmed*, et paigutusmootor
  saaks enne renderdamist reserveerida ruumi HTML-i `<IMG>`-lahtrile või sõlme
  atribuudile `image=`. `null` tagastamine (või sizeri registreerimata jätmine)
  taasloob natiivse Graphvizi puuduva pildi käitumise: hoiatus ja nullsuurus.
- **`setImageResolver`** (uus — vt allpool [`inlineImages`](#inlineimages)) —
  annab tegelikud pildi *baidid*, et SVG-renderdaja saaks need `data:`
  URI-na sisse liita, selle asemel et väljastada `xlink:href="src"` toorelt
  läbilastuna.

Mõõtja annab tagasi **omapikslid**. Paigutus teisendab need punktideks graafi `dpi` juures (vaikimisi 96) ja lisab sõlme `image=` puhul 2 pt polsterdust; renderdaja joonistab pildi väljundi dpi juures (SVG ja xdot puhul 72, kui `dpi` pole seatud), nagu natiivne Graphviz. Näiteks 40×20 px pilt sõlmel reserveerib paigutuses 30×15 pt (pluss polsterdus) ja joonistatakse SVG-s mõõtmetega 40×20.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` võib tagastada paljas `Uint8Array` (MIME tuletatakse `src`-i
faililaiendist — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`; kõik muu
taandub väärtusele `application/octet-stream`) või `{ bytes, mime }`, et MIME-tüüp
selgesõnaliselt määrata. Tagastage `null`, kui `src`-i ei saa lahendada —
renderdaja taandub toorele `src`-i läbilaskele, nagu poleks resolverit
registreeritud. Resolveri registreerimine ei mõjuta iseenesest midagi; seda
küsitakse ainult siis, kui `render`-i valik `inlineImages` on `true` (allpool).
Töönäite kohta vt [Piltidega töötamine](/et/guide/images) ning mõlema
tagasikutse tüübi kohta [Teatmik](/reference/).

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

Sildid võivad sisaldada LaTeX-i valemeid. dot-engine neid ise ei joonista, vaid kutsub
välja renderdaja, mille te siin registreerite. Pluginas
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
on see olemas koos sisseehitatud MathJaxiga:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

See töötab Node'is ja brauseris. Fail on umbes 1,8 MB, gzip-iga 0,7 MB, seega importige
see ainult siis, kui graafis on valemeid. Plugina npm-i lehel on kirjas, mida see ei
toeta.

Atribuut `labelformat=latex` muudab tipu, serva, klastri või graafi atribuudid `label`,
`xlabel`, `headlabel` ja `taillabel` valemiks:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Element `<MATH>` paneb valemi HTML-laadsesse silti, teksti kõrvale või tabeli lahtrisse:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b & c]]></MATH>>];
}
```

Valem on reasiseses stiilis kõrvaloleva teksti alusjoonel ning ümbritseva `<FONT>`-i
suuruse ja värviga. Sellel elemendil pole atribuute ja see ei sisalda teisi elemente.
Kirjutage `&` ja `<` kujul `&amp;` ja `&lt;` või pange lähtetekst plokki
`<![CDATA[...]]>`; seal peavad `<` ja `>` olema paaris, muidu ei leia DOT sildi lõppu.

**Pole porditav.** C-keelses Graphvizis pole kumbagi. See joonistab sildi, millel on
`labelformat=latex`, tavalise tekstina ja teatab `<MATH>`-i korral veast.

**Paojadad.** Kui kasutusel on `labelformat=latex`, võtab kurakaldkriips kaasa kõik
järgnevad tähed nagu TeX-is, seega on `\Gamma` ja `\nu` kreeka tähed. `\G`, `\N`, `\E`,
`\T`, `\H` ja `\L` lisavad nimesid tekstina ainult siis, kui täht on üksi. `\n`, `\l` ja
`\r` lõpetavad samamoodi rea ning iga rida on omaette valem. Pange nende järele tühik:
`x\n y` on kaks rida, aga `x\ny` on tundmatu käsk `\ny`. Olemeid nagu `&amp;` ei
dekodeerita. Ükski neist paojadadest ei tööta `<MATH>`-is.

**Vead.** Sildil on `Invalid LaTeX`, kui renderdaja teatab veast, ja
`Install a math renderer`, kui renderdajat pole. Üksikasjad lähevad veavoogu (vt
[`agseterrf`](#agseterrf)); renderdamine ei nurju.

**Piirangud.** `labelformat` ei mõjuta record-tippe ega HTML-laadseid silte ja annab
nende puhul hoiatuse. SVG saab joonise; xdot, json ja `getDrawOps` saavad LaTeX-i
lähteteksti tekstina. Serv, millel on `labelaligned=true`, hoiab oma valemid püsti.

**Teie enda renderdaja** saab lähteteksti, kirjasuuruse punktides ja väärtuse
`display: true` eraldi rea stiili jaoks. See tagastab:

- `width` ja `height` punktides ning `depth`, kõrguse selle osa, mis jääb alusjoonest
  allapoole;
- `svg`, korrektse märgistuse `<g>`-elemendi sisu jaoks. Alguspunkt on alusjoone vasak
  ots, y osutab alla ja üks ühik on üks punkt. Joonistage värviga `currentColor`, mis on
  sildi `fontcolor`, ja ärge kasutage `id`-sid;
- või `{ error }`, kui see ei saa lähteteksti joonistada või ei tunne väärtust `format`.

Kutse on sünkroonne, sest paigutus on seda. Renderdaja eemaldamiseks andke `null`.

**Turvalisus:** dot-engine kirjutab `svg` väljundisse muutmata kujul, seega peab
renderdaja tagama, et see on ohutu. `@knowvah/dot-engine-mathjax` teeb seda iga valemi
puhul. Oma renderdaja puhul vastutate selle eest teie.

`GvcContext.mathRenderer` ning funktsioonide `renderAsync`, `renderSvgAsync` ja
`renderSvgInto` valik `mathRenderer` on registreeritud renderdaja ees ülimuslikud.
[Teatmik](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz kirjutab oma hoiatused ja vead stderr-i, näiteks
`Warning: table size too small for content`. Vaikimisi kirjutab teek need
konsooli: hoiatused meetodiga `console.warn`, vead meetodiga `console.error`.
`agseterrf` suunab need hoopis teie funktsioonile, nagu teeb cgraphi
`agseterrf`. See tagastab asendatud funktsiooni ja `null` taastab konsooli.

Funktsioon saab iga teate tükkidena, nii nagu Graphviz need kirjutab:
`"Warning"` või `"Error"`, seejärel `": "` ja siis tekst koos reavahetusega.
Jätkurea ees pole prefiksit. Tükkide ühendamisel saadakse tekst, mille natiivne
`dot` stderr-i kirjutab. Tekst antakse edasi ilma põgenduseta; juhtmärke
põgenetakse ainult konsooliteel. Säte kehtib kogu protsessile ja säilib
renderduste vahel. Teated, mida natiivne Graphviz kirjutab oma veateegist mööda,
näiteks ortho trapetsite tõrked, lähevad endiselt konsooli.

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

`renderSvgAsync` on `renderSvg`-i asünkroonne vaste: see eellaeb graafi vajatavad
veebifondid ja pildiandmed, seejärel paigutab ja renderdab. `renderSvgInto`
renderdab ja asendab elemendi id-ga `id` lapsed, puhastades SVG vaikimisi
(`trusted: true` jätab selle vahele; `sanitize` asendab sisseehitatud puhastaja).
Ebaõnnestumised, sh vigased argumendid, on lubaduse tagasilükkamised samade
veaklassidega nagu `renderSvg`-il; puuduva elemendi id tagasilükkab koodiga
`ERR_INVALID_ARG_VALUE`. Fondiprobleemid ei lükka kunagi tagasi; need tulevad
tagasi väljal `fontIssues`. Vt [Kasutamine brauseris](/et/guide/browser) ja
[Piltidega töötamine](/et/guide/images) ning [Teatmik](/reference/).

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

Madalama taseme orkestreerimine kutsujatele, kes peavad paigutust ja
renderdamist eraldi sammudena juhtima. `renderSvg` on mugavusümbris just selle
kohal: loo kontekst, registreeri mootorid/renderdajad, `layout`,
`renderWithContext`, `freeLayout`. Haarake nende järele otse ainult siis, kui
vajate seda kontrolli — näiteks et registreerida mootorite alamhulk, lisada
oma `LayoutEngine` või `RendererPlugin` või renderdada sama paigutatud graaf
mitmesse vormingusse paigutust uuesti käivitamata (kutsuge `layout` üks kord,
seejärel `renderWithContext` iga vormingu jaoks, seejärel `freeLayout`).
[Teatmik](/reference/).

## `@knowvah/dot-engine/api`

Programmiline koostamine, turvaline serva lisamine ja arvutatud geomeetria
väljalugemine — kiht graafi koostamiseks ilma DOT-teksti käsitsi kirjutamata ja
selle paigutuse tavaandmetena tagasilugemiseks. `LayoutSnapshot`-i ja selle
pesastatud kujude kohta vt [Tüübid](/et/guide/types).

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Loob värske graafi, mis on valmis üleandmiseks funktsioonidele `render` /
`getLayout` / `getDrawOps`. Vaikeväärtused: `directed: true`, `strict: false`,
`name: ''`. Tagastab `GvGraphBuilder`-i — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (HTML-tabelisiltide jaoks) ning omaduse
`.graph`, mis paljastab läbipaistmatu `Graph`-käepideme. Vt
[Graafi koostamine koodis](/et/guide/build-a-graph) ning täielike
`GvGraphBuilder`/`GvNode`/`GvEdge` liideste kohta [Teatmik](/reference/).

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Madalama taseme serva lisamise abifunktsioon, mis on `GvGraphBuilder.addEdge`-i
aluseks — eksporditud otse kutsujatele, kes töötavad sisemiste
`Node`/`Edge`-viidetega (nt servad, mis on lisatud `parse()`-i tagastatud
graafile), mitte koostaja läbipaistmatute `GvNode`/`GvEdge` käepidemetega.
Enamik kutsujaid peaks selle asemel kasutama
`createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — serva võti; vaikimisi `''` (anonüümne). Strict-graafi
  dedubleerimisel eiratakse, mis sobitab ainult `(tail, head)` järgi
  (suunamata graafide puhul sümmeetriliselt).
- **Tagastab** uue serva või olemasoleva, kui `g` on strict ja serv
  `(tail, head)` on juba olemas (peegeldab `agedge`-i väärtusega `cflag=1`).

Vt [Graafi koostamine koodis](/et/guide/build-a-graph) ja
[Teatmik](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

```ts
function readGraph(g: Graph): GraphReader;
```

Tagastab graafi arvutatud geomeetria tavalise, JSON-iks serialiseeritava
hetktõmmise — sõlmede positsioonid, servade splaini kontrollpunktid, servasildid,
klastrite piirdekastid ja graafi üldised piirid — kõik punktides.

- **`g`** — peab olema juba paigutatud (läbi `render(g, ...)`, `getDrawOps(g)` või
  `ctx.layout(g, engine)`); `getLayout` kutsumine veel paigutamata graafi peal
  viskab, selle asemel et vaikselt anda tagasi nullgeomeetriat.
- **`opts.yAxis`** — vaikimisi `'down'`: ekraanikoordinaadid, alguspunkt vasakul
  üleval, y kasvab allapoole ning `bounds` on normaliseeritud väärtusele
  `(0, 0)`. `'up'` tagastab natiivsed Graphvizi koordinaadid (alguspunkt vasakul
  all, y kasvab ülespoole), kus `bounds.x`/`bounds.y` on toores vasak alumine
  nurk.
- **Viskab** `Error`-i koodiga `ERR_INVALID_STATE`, kui `g` ei ole paigutatud;
  `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` vigase `g` või
  `opts` korral. Vt [Vead ja erandid](/et/guide/errors).

Sõlme `width`/`height` teisendatakse punktideks (sisemine mudel salvestab
tollides); iga muu koordinaat on juba punktides. Koordinaatsüsteemi kirjelduse
leiate jaotisest [Arvutatud geomeetria lugemine](/et/guide/geometry), täielikud
väljaloendid `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`, `ClusterGeometry`
ja `BoundsGeometry` kohta aga jaotistest [Tüübid](/et/guide/types) ja
[Teatmik](/reference/).

### `Graph`

Läbipaistmatu käepidemetüüp, mis on sisemisest mudelist uuesti eksporditud.
Paljastatakse ainult *tüüp* (mitte muudetav klass) — annoteerige sellega
muutuja, mis hoiab koostaja `.graph`-i või `parse()` tulemust, kuid ärge
konstrueerige ega kontrollige selle välju otse; kasutage oleku tagasilugemiseks
koostajat, `getLayout`-i või `getDrawOps`-i. [Teatmik](/reference/).

## `@knowvah/dot-engine/render`

Mitmevormingu väljund ja toorete joonistusoperatsioonide juurdepääs — kiht juba
`parse`-itud või koostajaga loodud graafi renderdamiseks.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Paigutab graafi ja renderdab selle nõutud vormingu sõneks.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — paigutusmootor (vaikimisi `'dot'`).
- **`opts.inlineImages`** — vt [allpool](#inlineimages).
- **Viskab** `RenderError`-i paigutus- või renderdusvea korral; `InternalError`-i
  dot-engine'i vea korral; `TypeError`-i koos `code`-iga kehtetute argumentide
  korral (sh registreerimata mootor või vorming). Vt
  [Vead ja erandid](/et/guide/errors).

`opts.engine` peegeldab `renderSvg`-i parameetrit `engine`; `format` on telg,
mida `renderSvg` ei paljasta (`renderSvg` on kõvakodeeritud väärtusele `'svg'`).
Vt [Renderdamine teistesse vormingutesse](/et/guide/render-formats) ning täieliku
liidu `OutputFormat` ja kuju `RenderOptions` kohta [Teatmik](/reference/).

#### `inlineImages`

`RenderOptions.inlineImages` (vaikimisi `false`) liidab välised pildid sisse
`data:` URI-dena, selle asemel et väljastada toores `xlink:href="src"`
läbilaskmine. See ei mõjuta midagi, kui resolverit ei ole registreeritud
`setImageResolver`-iga (ülal) — ega mõjuta mitte-SVG vorminguid. Määramata
jätmisel on väljund baidi-baidilt identne sellega, mis oli enne selle valiku
olemasolu.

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

Täieliku juhendi, sh brauseris `fetch`-ist ja Node'is failisüsteemist
lahendamise kohta vt [Piltidega töötamine](/et/guide/images).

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

`render`-i asünkroonne vaste: samad vormingud ning valikud `engine`/`inlineImages`,
pluss kutsepõhised asünkroonsed pildikonksud ja fondi eellaadimine. Iga pildikonks
käivitatakse iga erineva `src`-i kohta kõige rohkem üks kord; viskamine või
tagasilükkamine on möödalask. Väljund on märgendivormingute puhul
puhastamata märgend; vt README jaotist „Security“.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Paigutab `g`, renderdab xdot-vormingusse ja tagastab lameda, tüübitud
joonistusoperatsioonide massiivi — sõlmekujud, tekstilõigud, värvid ja fondid
diskrimineeritud liidu väärtustena (kitsendage `switch`-is `op.kind` järgi) —
oma canvase/WebGL-i/PDF-i renderdaja toitmiseks ilma SVG-d või xdot-i
sõnekodeeringut puudutamata. `opts.engine` on vaikimisi `DEFAULT_DRAW_ENGINE`
(`'dot'`).

- **Viskab** `ParseError`-i, kui vahepealset xdot-väljundit ei saa uuesti parsida
  (dot-engine'i viga; praktikas ei ole oodata); `RenderError`-i
  paigutus-/renderdusvea korral; `InternalError`-i mis tahes muu dot-engine'i vea
  korral; `TypeError`-i koos `code`-iga kehtetute argumentide korral. Vt
  [Vead ja erandid](/et/guide/errors).

Operatsiooniliikide loendi ja töönäitega canvase kohta vt
[Oma renderdus xdot-iga](/et/guide/xdot-drawops) ning täieliku liidu `XdotOp` ja
kujude `Xdot`/`XdotColor` kohta [Tüübid](/et/guide/types) ja
[Teatmik](/reference/).

## `@knowvah/dot-engine/topfish`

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
