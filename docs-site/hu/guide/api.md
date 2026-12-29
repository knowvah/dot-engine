---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# API-referencia

A nyilvános felület szándékosan kicsi. A legtöbb hívónak csak a `renderSvg`
kell. Hogy melyik belépési pontot érdemes használni, azt az
[Áttekintés](/hu/guide/overview) mondja meg; az egyes függvények által fogadott
és visszaadott alakokat a [Típusok](/hu/guide/types) írja le, a generált
[Referencia](/reference/) pedig kimerítő szignatúrákat, minden mezőt és minden
túlterhelést tartalmaz.

> A típusdeklarációkat (`.d.ts`) az `npm run build` állítja elő (a `build:types`
> lépés a `tsc -p tsconfig.build.json` parancsot futtatja). A `package.json`
> `exports` térképe minden belépési ponthoz bekötötte a `types` feltételeket,
> így a `@knowvah/dot-engine`, a `@knowvah/dot-engine/api`, a
> `@knowvah/dot-engine/render` és a `@knowvah/dot-engine/topfish` egyaránt feloldja a típusokat a szerkesztőkben és
> a downstream buildekben.
>
> A build deklarációs térképeket (`.d.ts.map`) és JS-forrástérképeket is
> előállít, a csomag pedig a `src/` forrásait is tartalmazza — így a „go to
> definition” közvetlenül a valódi TypeScriptre ugrik, ami megkönnyíti a kód
> olvasását és a PR megnyitását.

Ez az oldal belépési pontok szerint szerveződik (az [Áttekintés](/hu/guide/overview)
elmondja, mikor melyikhez érdemes nyúlni): a gyökér `@knowvah/dot-engine` csomag
(értelmezés + renderelés egy hívásban, valamint a folyamat-globális
konfiguráció), a `@knowvah/dot-engine/api` (gráf felépítése kódból, a kiszámított
geometria visszaolvasása) és a `@knowvah/dot-engine/render` (többformátumú
kimenet és nyers rajzolási műveletek). Az alábbi függvények mindegyike a gyökér
csomagból is újraexportálva van (`export * from './api/index.js'` /
`export * from './render/index.js'` a `src/index.ts`-ben) — mindent a
`@knowvah/dot-engine`-ből importálni működik, de az alútvonalas importok
explicitebben jelzik, melyik réteghez nyúl. A kivétel a
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), amelyet csak a saját
belépési pontja exportál.

## `@knowvah/dot-engine` (gyökér)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Értelmezi a DOT-forráskódot, lefuttatja a megnevezett
[elrendezésmotort](/hu/guide/engines), SVG-be renderel, és visszaadja az
SVG-sztringet. Ez az egyhívásos kényelmi burkoló: létrehoz egy `GvcContext`-et,
regisztrálja a nyolc beépített motort és az SVG-renderelőt, elrendez, renderel,
majd felszabadítja az elrendezést — ha ezeket a lépéseket szét kell választania,
lásd lent a [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext)
részt.

- **`dotSource`** — DOT nyelvű gráfforráskód.
- **`engine`** — `EngineName`: az egyik beépített (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) vagy bármely egyéni
  regisztrált név.
- **Kivételt dob**: `DotEngineError`-t a bemenettel kapcsolatos bármely hibára:
  `ParseError`-t, ha a `dotSource` érvénytelen, `RenderError`-t, ha az
  elrendezés vagy a renderelés meghiúsul, `InternalError`-t (`cause`-zal)
  dot-engine-hiba esetén. `TypeError`-t `ERR_INVALID_ARG_TYPE` /
  `ERR_INVALID_ARG_VALUE` `code` értékkel, ha a `dotSource` vagy az `engine`
  érvénytelen (beleértve a nem regisztrált motornevet is). Lásd: [Hibák és
  kivételek](/hu/guide/errors).

A teljes szignatúra, a JSDoc és a `GvError` mezőlistája: [Referencia](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

A `renderSvg` eredményalapú testvére. Bármely DOT-bemenetre visszatér (soha nem
dob kivételt): `{ svg }` siker esetén, vagy `{ errors: [one] }` az első
hibánál; az `svg` és az `errors` kölcsönösen kizárják egymást. Csak érvénytelen
argumentumokra dob kivételt (`TypeError` `ERR_INVALID_ARG_TYPE` /
`ERR_INVALID_ARG_VALUE`). Az `errors` minden eleme egyszerű, JSON-ba
szerializálható adat (`type`, `code`, `message`, `friendlyMessage`, továbbá
`location` / `expected`, ha van; `cause` és veremnyom nélkül), így biztonságosan
átküldhető worker/postMessage határon, vagy szerializálható naplóba.
Részesítse előnyben a `renderSvg` + `try`/`catch` helyett, ha a hívó a `code` /
`type` alapján szeretne elágazni kivétel elkapása helyett. Lásd: [Hibák és
kivételek](/hu/guide/errors). [Referencia](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

A DOT-ot a memóriabeli gráfmodellbe értelmezi **elrendezés nélkül**. Hasznos, ha a
gráfot a [`readGraph`](#readgraph) függvénnyel szeretné vizsgálni, átalakítani, vagy
renderelés előtt átadni a `@knowvah/dot-engine/api` `getLayout` vagy a
`@knowvah/dot-engine/render` `render` függvényének.

**Bájtos bemenet.** A Graphviz bájtokat olvas, és egy DOT fájlnak nem kell érvényes
UTF-8-nak lennie (például egy régi Latin-1 fájlnak). Az ilyen fájlt `Uint8Array`-ként adja
át: azt a bájtot, amely egyetlen jól formált UTF-8 sorozatnak sem része, a könyvtár
megtartja, méri és kiírja, ahogy a graphviz teszi. A könyvtár által visszaadott
sztringekben ez egyetlen pár nélküli alacsony helyettesítőként jelenik meg (U+DC00 + a
bájt). Az ilyen kimenetet az `encodeBytes` függvénnyel írja ki, amely visszaalakítja
azzá a bájttá, ahol a `TextEncoder` U+FFFD-t írna; érvényes UTF-8 esetén egy renderelés
kimenetének `encodeBytes` eredménye egyenlő a `TextEncoder` eredményével. A
`Uint8Array`-nek a hívó saját realmjéből kell származnia (`instanceof`): egy iframe-ből
vagy egy `vm` kontextusból származót előbb másolja le a `new Uint8Array(other)`
hívással. A `renderSvg`, a `tryRenderSvg` és a `renderSvgAsync` csak sztringet fogad.

- **Kivételt dob**: `ParseError`-t szintaktikai hibákra vagy élirány-
  szabálysértésekre (pl. `->` irányítatlan gráfban). A `ParseError` kiterjeszti a
  `DotEngineError`-t, és `type: 'syntax'` értékkel implementálja a `GvError`-t;
  `location: { line, column, offset? }` értéket hordoz. `TypeError`
  `ERR_INVALID_ARG_TYPE`, ha a `dotSource` sem nem sztring, sem nem `Uint8Array`.
  [Hibák és kivételek](/hu/guide/errors), [Referencia](/reference/).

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

Az `instanceof DotEngineError` azt jelenti, hogy a dot-engine elbukott ezen a
bemeneten. A `RenderError` az ismert elrendezési/renderelési hibákat fedi le (a
`type` az `UNKNOWN_LAYOUT` és az `UNSUPPORTED_FEATURE` esetén `semantic`). Az
`InternalError` dot-engine-hiba; a `cause` az eredeti hibát tartalmazza, ha volt
becsomagolt. A hívó hibái ehelyett szabványos `TypeError` / `RangeError` /
`Error` kivételt dobnak `code` értékkel. Az `isGvError` sztring típusú `type` és
`code` meglétét ellenőrzi, így duplikált csomagokon át is működik. Minden kódot
és azt, hogy az egyes függvények mit dobhatnak, a [Hibák és
kivételek](/hu/guide/errors) ismerteti, a `GvError` alakját, valamint az
`Expectation` és a `DotEngineErrorOptions` típust a
[Típusok](/hu/guide/types#renderresult-es-a-hibak), a `GvErrorCode` tagjainak
listáját pedig a [Referencia](/reference/).

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Regisztrálja (vagy `undefined` értékkel törli) a folyamat-globális szövegmérőt,
amelyet az elrendezés a feliratok méretezéséhez használ; a `null` `TypeError`-t dob
`ERR_INVALID_ARG_TYPE` `code` értékkel. A `getTextMeasurer` `undefined` értéket ad
vissza, hacsak a hívó nem állított be mérőt. A törlés a könyvtár alapértelmezésére esik
vissza (böngésző: `CanvasTextMeasurer`; Worker: ugyanez egy `OffscreenCanvas` fölött;
fej nélküli/Node: `EstimateTextMeasurer`, a LUT-mérő pedig csak kifejezett kérésre — a
teljes feloldási sorrendet és az e függvények mellett exportált `CanvasTextMeasurer` /
`EstimateTextMeasurer` / `LutTextMeasurer` megvalósításokat lásd a
[Szövegmérés](/hu/guide/text-measurement) oldalon).
[Referencia](/reference/).

### `setImageSizer` / `setImageResolver`

Két rokon, mégis különálló képkonfigurációs bővítési pont — mindkettő
folyamat-globális nyilvántartás, ugyanazt a mintát követve (visszahívás
regisztrálása, `null` átadása a törléshez), mindkettő hatástalan, amíg a hívó
nem regisztrál egyet:

- **`setImageSizer`** — egy külső kép *belső méreteit* jelenti, hogy az
  elrendezésmotor a renderelés előtt helyet foglalhasson egy HTML `<IMG>`
  cellának vagy egy csúcs `image=` attribútumának. A `null` visszaadása (vagy
  ha nincs regisztrált méretező) a natív Graphviz hiányzó kép esetén mutatott
  viselkedését reprodukálja: figyelmeztetés és nulla méret.
- **`setImageResolver`** (új — lásd lent az [`inlineImages`](#inlineimages)
  részt) — a tényleges kép *bájtjait* adja meg, hogy az SVG-renderelő
  `data:` URI-ként beágyazhassa őket ahelyett, hogy az `xlink:href="src"`
  értéket nyersen átengedné.

A méretező **belső pixeleket** ad vissza. Az elrendezés ezeket pontokká alakítja a gráf `dpi` értékével (alapértelmezés 96), és a csúcs `image=` attribútumához 2 pt kitöltést ad; a megjelenítő a kimenet dpi értékén rajzolja a képet (SVG és xdot esetén 72, hacsak nincs `dpi` beállítva), ahogy a natív Graphviz is. Például egy 40×20 px-es kép egy csúcson az elrendezésben 30×15 pontot foglal (plusz a kitöltés), és SVG-ben 40×20 méretben rajzolódik ki.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

Az `ImageResolver` visszaadhat puszta `Uint8Array`-t (a MIME-típus a `src`
fájlkiterjesztéséből következik — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`,
`.webp`; minden más `application/octet-stream`-re esik vissza), vagy
`{ bytes, mime }` értéket a MIME-típus kifejezett megadásához. Adjon vissza
`null`-t, ha a `src` nem oldható fel — a renderelő a nyers `src` átengedésére
esik vissza, mintha nem lenne regisztrált feloldó. A feloldó regisztrálásának
önmagában nincs hatása; csak akkor kérdezi le, ha a `render` `inlineImages`
opciója `true` (lásd lent). Egy kidolgozott példát a [Munka
képekkel](/hu/guide/images) mutat, mindkét visszahívástípust pedig a
[Referencia](/reference/).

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

A feliratok LaTeX-képleteket is tartalmazhatnak. A dot-engine nem maga rajzolja meg
őket, hanem az itt regisztrált renderelőt hívja meg. A
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
bővítmény tartalmaz egyet, beépített MathJaxszal:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Node-ban és böngészőben is működik. A fájl körülbelül 1,8 MB, gzippel 0,7 MB, ezért csak
akkor importálja, ha egy gráfban képlet van. A bővítmény npm-oldala felsorolja, mit nem
támogat.

A `labelformat=latex` attribútum képletté teszi egy csúcs, egy él, egy klaszter vagy a
gráf `label`, `xlabel`, `headlabel` és `taillabel` attribútumát:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

A `<MATH>` címke képletet helyez egy HTML-szerű feliratba, szöveg mellé vagy egy
táblázat cellájába:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

A képlet szövegközi stílusú, a mellette lévő szöveg alapvonalán áll, mérete és színe
pedig az őt körülvevő `<FONT>` szerinti. A címkének nincsenek attribútumai, és nem
tartalmaz más címkét. A `&` és a `<` jelet `&amp;` és `&lt;` alakban írja, vagy tegye a
forrást `<![CDATA[...]]>` közé; ott a `<` és a `>` jelnek párban kell állnia, különben a
DOT nem találja a felirat végét.

**Nem hordozható.** A C nyelvű Graphviz egyiket sem ismeri. A `labelformat=latex`
feliratot egyszerű szövegként rajzolja ki, a `<MATH>` címkére pedig hibát jelez.

**Escape-sorozatok.** `labelformat=latex` esetén a fordított perjel az összes utána álló
betűt magához veszi, ahogy a TeX-ben, így a `\Gamma` és a `\nu` görög betű. A `\G`,
`\N`, `\E`, `\T`, `\H` és `\L` csak akkor illeszt be nevet, szövegként, ha a betű
egyedül áll. A `\n`, `\l` és `\r` ugyanígy lezár egy sort, és minden sor külön képlet.
Tegyen utánuk szóközt: az `x\n y` két sor, az `x\ny` viszont az ismeretlen `\ny`
parancs. Az olyan entitásokat, mint az `&amp;`, nem dekódolja. Ezek közül egyik sem
működik a `<MATH>` címkében.

**Hibák.** A felirat `Invalid LaTeX`, ha a renderelő hibát jelez, és
`Install a math renderer`, ha nincs renderelő. A részletek a hibafolyamba kerülnek (lásd
[`agseterrf`](#agseterrf)); a renderelés nem hiúsul meg.

**Korlátok.** A `labelformat` nincs hatással a record csúcsokra és a HTML-szerű
feliratokra, és ott figyelmeztetést ad. Az SVG a rajzot kapja; az xdot, a json és a
`getDrawOps` a LaTeX-forrást szövegként. A `labelaligned=true` élek képletei állva
maradnak.

**A saját renderelője** a forrást, a betűméretet pontban, valamint kiemelt stílus esetén
a `display: true` értéket kapja meg. Visszatérési értéke:

- `width` és `height` pontban, valamint `depth`, a magasság alapvonal alatti része;
- `svg`, jól formált jelölés egy `<g>` belsejébe. Az origó az alapvonal bal vége, az y
  lefelé mutat, és egy egység egy pont. A `currentColor` színnel rajzoljon, amely a
  felirat `fontcolor` értéke, és ne használjon `id`-ket;
- vagy `{ error }`, ha nem tudja megrajzolni a forrást, vagy nem ismeri a `format`
  értékét.

A hívás szinkron, mert az elrendezés is az. A renderelő eltávolításához adjon át `null`
értéket.

**Biztonság:** a dot-engine változtatás nélkül írja a kimenetbe az `svg` értékét, ezért
a renderelőnek kell gondoskodnia arról, hogy biztonságos legyen. A
`@knowvah/dot-engine-mathjax` ezt minden képletnél megteszi. Saját renderelő esetén ez
az Ön feladata.

A `GvcContext.mathRenderer`, valamint a `renderAsync`, a `renderSvgAsync` és a
`renderSvgInto` `mathRenderer` opciója elsőbbséget élvez a regisztrált renderelővel
szemben. [Referencia](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

A Graphviz a figyelmeztetéseit és hibáit a stderr-re írja, például
`Warning: table size too small for content`. Alapértelmezés szerint a könyvtár a
konzolra írja őket: a figyelmeztetéseket a `console.warn`, a hibákat a
`console.error` segítségével. Az `agseterrf` ehelyett az Ön függvényének adja át
őket, ahogy a cgraph `agseterrf` függvénye is. Visszaadja a lecserélt függvényt,
a `null` pedig visszaállítja a konzolt.

A függvény minden üzenetet darabokban kap, úgy, ahogy a Graphviz írja:
`"Warning"` vagy `"Error"`, majd `": "`, végül a szöveg a sorvéggel együtt. A
folytatósornak nincs előtagja. A darabok összefűzésével megkapjuk azt a
szöveget, amelyet a natív `dot` a stderr-re ír. Ezt a szöveget az `encodeBytes`
függvénnyel írja ki: egy üzenet tartalmazhat egy bájtot képviselő, pár nélküli
alacsony helyettesítőt, ahogy a bájtos bemenetnél a [`parse`](#parse-parseerror)
alatt le van írva. Két üzenet sztringbemenetnél is tartalmazhat ilyet, mert a
Graphviz egy karakter belsejében vágja el a szövegüket: a névbe átfutó számról
szóló figyelmeztetés (`2é` esetén a szöveg `2` és U+DCC3, az `é` első bájtja),
valamint a lezáratlan sztringről vagy HTML-sztringről szóló hiba 80 bájtos
részlete. A konzol U+FFFD-t mutat helyette, a `JSON.stringify` `\udcXX` alakban
írja ki, az `encodeURIComponent` pedig kivételt dob. Ha az Ön függvénye kivételt
dob, az üzenetet kiíró `parse` vagy renderelés meghiúsul.

A szöveg escape-elés nélkül érkezik; csak a konzolos út escape-eli a
vezérlőkaraktereket. Egy üzenet a DOT-forrásból származó sztringeket is
hordozhat, ezért a nem megbízható forrásból származó üzenetben maga escape-elje a
vezérlőkaraktereket, mielőtt terminálra vagy naplóba írja. A beállítás
folyamatszintű, és a renderelések között is megmarad. Azok az üzenetek,
amelyeket a natív Graphviz a hiba-API-ján kívül ír, például az ortho
trapéz-hibái, továbbra is a konzolra kerülnek.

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

A `renderSvgAsync` a `renderSvg` aszinkron megfelelője: előtölti a gráfhoz
szükséges webes betűtípusokat és képadatokat, majd elrendez és renderel. A
`renderSvgInto` renderel, és lecseréli az `id` azonosítójú elem gyermekeit,
alapértelmezés szerint megtisztítva az SVG-t (a `trusted: true` ezt kihagyja; a
`sanitize` leváltja a beépített tisztítót). A hibák, a hibás argumentumokat is
beleértve, Promise-elutasítások ugyanazokkal a hibaosztályokkal, mint a
`renderSvg`-nél; a hiányzó elemazonosító `ERR_INVALID_ARG_VALUE`-val utasít el,
a nem sztring `id` `ERR_INVALID_ARG_TYPE`-pal, a hiányzó `document` vagy
`DOMParser` `ERR_INVALID_STATE`-tel (ez `Error`, nem `TypeError`), a nem
értelmezhető SVG pedig `RenderError`-ral. Böngészőn kívül adja át a `document` és a
`domParser` értékét (bármely objektum, amelynek van `parseFromString(text, type)`
metódusa; a típusa [`SvgParserLike`](/hu/guide/types#svgparserlike)).
A betűtípus-problémák soha nem utasítanak el; a `fontIssues`-ban érkeznek vissza.
Lásd: [Használat böngészőben](/hu/guide/browser) és [Képek](/hu/guide/images),
az eredmények alakjához a [Típusok](/hu/guide/types), valamint a
[Referencia](/reference/).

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

Alacsonyabb szintű vezénylés azoknak a hívóknak, akiknek az elrendezést és a
renderelést külön lépésben kell vezérelniük. A `renderSvg` pontosan erre épülő
kényelmi burkoló: létrehoz egy kontextust, regisztrálja a motorokat/renderelőket,
`layout`, `renderWithContext`, `freeLayout`. Csak akkor nyúljon ezekhez
közvetlenül, ha erre a kontrollra van szüksége — például a motorok egy
részhalmazának regisztrálásához, egyéni `LayoutEngine` vagy `RendererPlugin`
hozzáadásához, vagy ugyanazon elrendezett gráf több formátumba rendereléséhez az
elrendezés újrafuttatása nélkül (egyszer hívja a `layout`-ot, majd formátumonként
a `renderWithContext`-et, végül a `freeLayout`-ot). A `bestRenderer(format)` az
adott formátumhoz regisztrált legjobb minőségű renderelőt adja vissza. Egy
kontextus `imageSizer`, `imageResolver` és `mathRenderer` mezője elsőbbséget élvez a
globális `setImageSizer`, `setImageResolver` és `setMathRenderer` beállításával
szemben. Az `inlineImages` (alapértéke `false`) azt teszi, amit a `render`
[`inlineImages`](#inlineimages) opciója: az SVG-renderelő minden képnél lekérdezi a
`setImageResolver`-rel regisztrált feloldót, és találat esetén `data:` URI-t ágyaz be.
A `LayoutEngine`, a `RendererPlugin`, a `DebugOptions` és a `RenderJob` (amelybe a
renderelő ír) típusként importálható, azok a felsorolt típusok (enumok) pedig,
amelyekkel a renderelő összehasonlít, például a `PenType`, értékként is; hogy melyik
mit csinál és mik a korlátai, azt lásd:
[Típusok](/hu/guide/types#gvccontext-tipusai), azt pedig, hogy mi változhat bennük
főverzió nélkül, [A típusok
kompatibilitása](/hu/guide/types#a-tipusok-kompatibilitasa) alatt.
[Referencia](/reference/).

## `@knowvah/dot-engine/api`

Programozott felépítés, biztonságos élbeszúrás és a kiszámított geometria
kiolvasása — az a réteg, amellyel kézzel írt DOT-szöveg nélkül építhet gráfot, és
az elrendezését egyszerű adatként olvashatja vissza. A `LayoutSnapshot`-ot és
beágyazott alakjait lásd a [Típusok](/hu/guide/types) oldalon.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Új gráfot hoz létre, amely készen áll a `render` / `getLayout` / `getDrawOps`
számára való átadásra. Alapértékek: `directed: true`, `strict: false`,
`name: ''`. `GvGraphBuilder`-t ad vissza — `addNode`, `addEdge`, `addSubgraph`,
`setAttr`/`getAttr`, `setHtmlAttr` (HTML-táblázatos feliratokhoz), valamint egy
`.graph` tulajdonság, amely a `Graph` kezelőt teszi elérhetővé.
Lásd: [Gráf felépítése kódból](/hu/guide/build-a-graph) és a
[Referencia](/reference/) a teljes `GvGraphBuilder`/`GvNode`/`GvEdge`
interfészekhez.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Alacsonyabb szintű élbeszúró segédfüggvény a `GvGraphBuilder.addEdge` alatt —
közvetlenül exportálva azoknak a hívóknak, akik a belső modell csúcsaival és
éleivel dolgoznak (pl. a `parse()` által visszaadott gráfra hozzáadott élek),
nem pedig az építő átlátszatlan `GvNode`/`GvEdge` kezelőivel. A `Node` és az
`Edge` típusként importálható; lásd: [Típusok](/hu/guide/types#graph). A legtöbb
hívónak inkább a `createGraph(...).addEdge(tail, head, attrs?)` hívást érdemes
használnia.

- **`name`** — az él kulcsa; alapértéke `''` (névtelen). A strict gráfos
  deduplikáció figyelmen kívül hagyja, amely egyedül a `(tail, head)` alapján
  egyeztet (irányítatlan gráfoknál szimmetrikusan).
- **Visszaadja** az új élt, vagy a meglévőt, ha a `g` strict, és már létezik
  `(tail, head)` él (az `agedge` viselkedését tükrözi `cflag=1` mellett).

Lásd: [Gráf felépítése kódból](/hu/guide/build-a-graph) és a
[Referencia](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

A gráf kiszámított geometriájának egyszerű, JSON-ba szerializálható
pillanatképét adja vissza — csúcspozíciók, élspline-vezérlőpontok, élfeliratok,
klaszterek befoglaló dobozai és a gráf teljes határai — mind pontban.

- **`g`** — már elrendezettnek kell lennie (a `render(g, ...)`, a
  `getDrawOps(g)` vagy a `ctx.layout(g, engine)` által); a `getLayout` meghívása
  még el nem rendezett gráfon kivételt dob ahelyett, hogy csendben csupa nulla
  geometriát adna vissza.
- **`opts.yAxis`** — alapértéke `'down'`: képernyőkoordináták, az origó a bal
  felső sarokban, az y lefelé nő, és a `bounds` `(0, 0)`-ra normalizált. A
  `'up'` natív Graphviz-koordinátákat ad vissza (az origó a bal alsó sarokban,
  az y felfelé nő), a `bounds.x`/`bounds.y` a nyers bal alsó sarokban.
- **Kivételt dob**: `Error`-t `ERR_INVALID_STATE` `code` értékkel, ha a `g` nincs
  elrendezve; `TypeError`-t `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`
  értékkel hibás `g` vagy `opts` esetén. Lásd: [Hibák és
  kivételek](/hu/guide/errors).

A csúcsok `width`/`height` értéke pontra van átváltva (a belső modell hüvelykben
tárolja); minden más koordináta már pontban van. A koordináta-rendszer
leírását lásd: [A kiszámított geometria kiolvasása](/hu/guide/geometry), a
teljes `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`, `ClusterGeometry` és
`BoundsGeometry` mezőlistákat pedig a [Típusok](/hu/guide/types) /
[Referencia](/reference/) tartalmazza.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Egy feldolgozott (vagy felépített) gráf tartalmának csak olvasható nézete: a csúcsai,
élei, részgráfjai, attribútumai és tárolt pozíciói, elrendezés nélkül. A teljes
kiolvasás ideje a gráf méretével arányos, ezért nagyon nagy fájlokhoz is megfelel.

- **A csúcsokat az `index` alapján különböztesse meg, ne a `name` alapján.** A `"b"` és
  a `<b>` két csúcs, mindkettő neve `b`; a `htmlName` mondja meg, melyiket írták
  `<...>` alakban. Az él a végpontjait csúcsindexszel nevezi meg (`tail`, `head`).
- **Az attribútumok** az elem sajátjai és a létrehozásakor érvényes alapértelmezések.
  A soha be nem állított attribútum hiányzik; a `""` értékre állított `""`-ként jön
  vissza.
- **A részgráfok** a `subgraphs()` hívásból jönnek, a klaszterek és a többiek bármilyen
  mélységben, mindegyik az után, amelyik tartalmazza. A `parent` annak az indexe, vagy
  `null`, ha maga a gráf.
- **Egy részgráf attribútumai** csak azok, amelyeket abban a részgráfban állítottak be.
  A körülötte lévő gráfból másolt értékek hiányoznak, így `xdot` szövegben az oldal
  `_draw_` attribútuma nem ismétlődik meg egy egyszerű `{ ... }` részgráfon. A gráf
  saját attribútumai, például a `bgcolor`, a reader `attributes()` metódusából jönnek.
- **A `html: true` értékű attribútumot** a fájlban `<...>` alakban írták. Jelenítse meg
  szövegként; ne illessze be egy oldalba jelölőkódként.
- **A nézet élő.** A `render(g, 'dot')` a gráfban tárolja az elrendezését, így az utána
  végzett olvasás az új `pos`, `width` és `height` értékeket adja vissza. Bejárás
  közben ne módosítsa a gráfot. A `position()` a `pos` kezdete pontban, felfelé mutató
  y-nal, vagy `null`.
- **Kivételt dob**: `TypeError`-t `ERR_INVALID_ARG_TYPE` értékkel, ha a `g` nem objektum.

Kidolgozott példát lásd [a receptben](/hu/guide/recipes#_7b-egy-dot-fajl-csucsainak-es-eleinek-listazasa-elrendezes-nelkul), a
`GraphReader`, `NodeView`, `EdgeView`, `SubgraphView` és `AttributeView` típust pedig a
[Típusok](/hu/guide/types#egy-feldolgozott-graf-olvasasa-readgraph) oldalon.
[Referencia](/reference/).

### `Graph`

A belső modellből újraexportált kezelőtípus. Csak a *típus* van kitéve (a
módosítható osztály nem) — jelölje vele azt a változót, amely egy építő `.graph`
értékét vagy egy `parse()` eredményét tartalmazza, de ne hozza létre és ne vizsgálja
közvetlenül a mezőit; a benne lévő csúcsokat, éleket, részgráfokat és
attribútumokat a [`readGraph`](#readgraph) függvénnyel, a kiszámított geometriát a
`getLayout` vagy a `getDrawOps` függvénnyel olvassa ki. A tagjai által használt
típusok némelyike (`Node`, `Edge`, `GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`)
szintén importálható, csak típusként; lásd: [Típusok](/hu/guide/types#graph).
[Referencia](/reference/).

## `@knowvah/dot-engine/render`

Többformátumú kimenet és nyers rajzolásiművelet-hozzáférés — az a réteg, amellyel
egy már `parse`-olt vagy építővel összeállított gráfot lehet renderelni.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Elrendez és renderel egy gráfot a kért formátumú sztringbe.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — elrendezésmotor (alapértéke `'dot'`).
- **`opts.inlineImages`** — lásd [lent](#inlineimages).
- **Kivételt dob**: `RenderError`-t elrendezési vagy renderelési hibánál;
  `InternalError`-t dot-engine-hibánál; `TypeError`-t `code` értékkel érvénytelen
  argumentumokra (beleértve a nem regisztrált motort vagy formátumot).
  Lásd: [Hibák és kivételek](/hu/guide/errors).

Az `opts.engine` a `renderSvg` `engine` paraméterét tükrözi; a `format` az a
tengely, amelyet a `renderSvg` nem tesz elérhetővé (a `renderSvg` fixen
`'svg'`). Lásd: [Renderelés más formátumokba](/hu/guide/render-formats) és a
[Referencia](/reference/) a teljes `OutputFormat` unióhoz és a `RenderOptions`
alakjához.

#### `inlineImages`

A `RenderOptions.inlineImages` (alapértéke `false`) a külső képeket `data:`
URI-ként ágyazza be a nyers `xlink:href="src"` átengedés helyett. Nincs hatása,
ha nincs feloldó regisztrálva a `setImageResolver` által (lásd fent) — és nincs
hatása a nem SVG formátumokra sem. Beállítatlanul a kimenet bájtra azonos
azzal, ami az opció megjelenése előtt volt.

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

A teljes útmutatót, beleértve a feloldást a böngészőben `fetch`-ből és Node-ban a
fájlrendszerből, lásd: [Munka képekkel](/hu/guide/images).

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

A `render` aszinkron megfelelője: ugyanazok a formátumok és `engine`/`inlineImages`
opciók, kiegészítve hívásonkénti aszinkron képkampókkal és betűtípus-előtöltéssel.
Minden képkampó legfeljebb egyszer fut le egy-egy különböző `src`-re; a dobott
kivétel vagy elutasítás találatmulasztásnak számít. Az `src` a DOT szövegből
származik, ezért az a kampó, amely lekéri vagy olvassa, csak engedélyezési lista
alapján fogadja el. A kimenet a jelölőnyelvi
formátumoknál szűretlen jelölés; lásd a README „Security” szakaszát.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Elrendezi a `g`-t, xdot-ba renderel, és lapos, típusos rajzolásiművelet-tömböt ad
vissza — csúcsalakzatok, szövegszakaszok, színek és betűtípusok megkülönböztetett
unióértékekként (az `op.kind` alapján szűkítve egy `switch`-ben) — egyéni
canvas/WebGL/PDF renderelő táplálására, SVG vagy az xdot sztringkódolásának
érintése nélkül. Az `opts.engine` alapértéke a `DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Kivételt dob**: `ParseError`-t, ha a közbenső xdot-kimenet nem értelmezhető
  újra (dot-engine-hiba; a gyakorlatban nem várt); `RenderError`-t
  elrendezési/renderelési hibánál; `InternalError`-t bármely más dot-engine-hibánál;
  `TypeError`-t `code` értékkel érvénytelen argumentumokra. Lásd:
  [Hibák és kivételek](/hu/guide/errors).

A műveletfajták listáját és egy kidolgozott canvas-példát lásd: [Egyéni
renderelés xdot rajzolási műveletekkel](/hu/guide/xdot-drawops), a teljes `XdotOp`
uniót és az `Xdot`/`XdotColor` alakokat pedig a [Típusok](/hu/guide/types) /
[Referencia](/reference/) tartalmazza.

## `@knowvah/dot-engine/topfish`

Nézet a teljes egészében meg nem jeleníthető, túl nagy gráfokhoz: a részletek egy csúcs
körül megmaradnak, a távoli csúcsok pedig kevesebb elemmé olvadnak össze. A Graphviz
Smyrna nevű megjelenítőjében lévő topologikus halszem portja. Pozíciókra van szüksége,
ezért előbb rendezze el a gráfot, vagy olvassa ki a tároltakat a
[`readGraph`](#readgraph) függvénnyel. Csak számokkal dolgozik, és sem az értelmezőt, sem
az elrendezéseket nem tölti be, ezért web workerhez is megfelel.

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

A gráfot egyszer készíti elő; a `focus` ezután bármely csúcs körüli nézetet ad, a `size`
méretét a 0, 0 sarokból kitöltő léptékben. 150 000 csúcs előkészítése körülbelül egy
másodperc, egy-egy fókusz pedig jóval kevesebb, mint egy tizedmásodperc.

- **Egy elem** egy csúcs vagy több összevont csúcs. Az `ids`, a `counts`, a
  `representatives` és a `positions` (x, majd y) elemenként egy bejegyzést tartalmaz: a
  nevét, hogy hány csúcsot tartalmaz, egyet ezek közül, és a helyét.
- **Az `ids`** ugyanazokat a csúcsokat ugyanazzal a számmal nevezi meg egy `Fisheye`
  minden nézetében, így egy elemet egyik fókusztól a másikig követhet.
- **Az `itemOf`** csúcsonként egy bejegyzést tartalmaz: az elemének helyét az `ids`
  tömbben.
- **Az `edges`** az `ids` tömbbeli helyek párjai, minden pár egyszer, és egyik sem megy
  egy elemből önmagába.
- **A `fineNodes`** körülbelül annyi, ahány csúcs a fókusz körül összevonatlan marad; a
  **`coarsening`** azt adja meg, hányszor több csúcsot fed le minden durvább szint; a
  **`distortion`** azt, milyen erősen terülnek szét egyenletesen az elemek; a
  **`dist2Limit`** csak a legfeljebb két élnyire lévő csúcsokat vonja össze, nem a
  háromnyira lévőket.
- **A tömbök az Öné.** Minden nézet újakat kap, amelyeket egy worker átadhat
  (transfer). A `createFisheye` lemásolja a bemenetéből, amire szüksége van.
- **Ugyanaz a bemenet ugyanazokat a nézeteket adja.** Ezek eltérhetnek a Smyrnáétól,
  amelyé futásról futásra is eltér: lásd [Ismert
  eltérések](/hu/divergences#a17-topological-fisheye).
- **Kivételt dob**: `TypeError`-t `ERR_INVALID_ARG_TYPE` értékkel rossz típusú
  argumentumra, és `RangeError`-t `ERR_OUT_OF_RANGE` értékkel csúcs nélküli indexre, nem
  véges pozícióra, vagy a tartományán kívüli opcióra vagy méretre.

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
