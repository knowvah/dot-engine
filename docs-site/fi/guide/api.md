---
sourceHash: 743fb8b8b92ce0e7980303f19ee7c401618f6831dbc55ec3e79fc0d77d96a305
---

# API-viite

Julkinen rajapinta on tarkoituksella pieni. Useimmat kutsujat tarvitsevat vain
`renderSvg`-funktiota. Katso [Yleiskatsaus](/fi/guide/overview), mitä
sisääntulopistettä kannattaa käyttää, [Tyypit](/fi/guide/types), minkä muotoisia
arvoja kukin funktio ottaa vastaan ja palauttaa, sekä generoitu
[Viite](/reference/) tyhjentävistä allekirjoituksista, kaikista kentistä ja
kaikista ylikuormituksista.

> Tyyppimäärittelyt (`.d.ts`) tuotetaan komennolla `npm run build`
> (`build:types`-vaihe ajaa `tsc -p tsconfig.build.json`). `package.json`:n
> `exports`-kartta kytkee `types`-ehdot kullekin sisääntulopisteelle, joten
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api` ja `@knowvah/dot-engine/render`
> kaikki ratkaisevat tyypit editoreissa ja jatkokoontiversioissa.
>
> Koontiversio tuottaa myös määrittelykartat (`.d.ts.map`) ja JS-lähdekartat, ja
> paketti toimittaa omat `src/`-lähteensä — joten "siirry määrittelyyn" hyppää
> suoraan oikeaan TypeScriptiin, mikä tekee koodin lukemisesta ja PR:n
> avaamisesta helppoa.

Tämä sivu on jäsennelty kolmen sisääntulopisteen mukaan
([Yleiskatsaus](/fi/guide/overview) kertoo, milloin mitäkin kannattaa käyttää):
juuripaketti `@knowvah/dot-engine` (jäsennys + renderöinti yhdellä kutsulla sekä
prosessikohtainen globaali konfiguraatio), `@knowvah/dot-engine/api` (graafin
rakentaminen koodissa, lasketun geometrian lukeminen takaisin) ja
`@knowvah/dot-engine/render` (monimuototuloste ja raa'at piirto-operaatiot).
Jokainen alla oleva funktio uudelleenviedään myös juuripaketista
(`export * from './api/index.js'` / `export * from './render/index.js'`
tiedostossa `src/index.ts`) — kaiken tuonti paketista `@knowvah/dot-engine`
toimii, mutta alipolkutuonnit ovat eksplisiittisempiä siitä, mihin kerrokseen
kosket.

## `@knowvah/dot-engine` (juuri)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Jäsentää DOT-lähdekoodin, ajaa nimetyn [asettelumoottorin](/fi/guide/engines),
renderöi SVG:ksi ja palauttaa SVG-merkkijonon. Tämä on yhden kutsun
apufunktio: se luo `GvcContext`-olion, rekisteröi kahdeksan sisäänrakennettua
moottoria ja SVG-renderöijän, asettelee, renderöi ja vapauttaa asettelun —
katso alta [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext),
jos tarvitset nämä vaiheet erillisinä.

- **`dotSource`** — DOT-kielinen graafin lähdekoodi.
- **`engine`** — `EngineName`: jokin sisäänrakennetuista (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) tai mikä tahansa
  mukautettuna rekisteröity nimi.
- **Heittää** `DotEngineError`-virheen mistä tahansa syötteen ongelmasta:
  `ParseError`, jos `dotSource` on virheellinen, `RenderError`, jos asettelu
  tai renderöinti epäonnistuu, `InternalError` (`cause`-kentällä) dot-enginen
  virheestä. `TypeError`, jonka `code` on `ERR_INVALID_ARG_TYPE` /
  `ERR_INVALID_ARG_VALUE`, jos `dotSource` tai `engine` on virheellinen
  (mukaan lukien moottorin nimi, jota ei ole rekisteröity). Katso
  [Virheet ja poikkeukset](/fi/guide/errors).

Täysi allekirjoitus, JSDoc ja `GvError`-kenttäluettelo: [Viite](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

`renderSvg`-funktion tulosvakoinen sisarfunktio. Palauttaa (ei koskaan heitä)
mille tahansa DOT-syötteelle: `{ svg }` onnistuessaan tai `{ errors: [one] }`
ensimmäisestä epäonnistumisesta; `svg` ja `errors` ovat toisensa poissulkevia.
Se heittää vain virheellisistä argumenteista (`TypeError`
`ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Jokainen `errors`-merkintä on
tavallista, JSON-serialisoitavaa dataa (`type`, `code`, `message`,
`friendlyMessage` sekä `location` / `expected`, kun ne ovat saatavilla; ei
`cause`-kenttää, ei pinojälkeä), joten sen voi turvallisesti lähettää
worker-/postMessage-rajan yli tai serialisoida lokiin. Suosi tätä
`renderSvg` + `try`/`catch` -yhdistelmän sijaan, kun kutsuja haluaa haarautua
`code`- / `type`-arvon perusteella poikkeuksen nappaamisen sijaan. Katso
[Virheet ja poikkeukset](/fi/guide/errors).
[Viite](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Jäsentää DOT-lähdekoodin muistissa olevaksi graafimalliksi ilman asettelua
(**ei** asettele sitä). Hyödyllinen graafin tarkasteluun tai muokkaamiseen —
tai sen välittämiseen `@knowvah/dot-engine/api`:n `getLayout`- /
`@knowvah/dot-engine/render`:n `render`-funktiolle — ennen renderöintiä.

- **Heittää** `ParseError`-virheen syntaksivirheistä tai kaarten suuntarikkomuksista
  (esim. `->` suuntaamattomassa graafissa). `ParseError` laajentaa
  `DotEngineError`-luokkaa ja toteuttaa `GvError`-rajapinnan arvolla
  `type: 'syntax'`; se kantaa kentän `location: { line, column, offset? }`.
  `TypeError` `ERR_INVALID_ARG_TYPE`, jos `dotSource` ei ole merkkijono.
  [Virheet ja poikkeukset](/fi/guide/errors), [Viite](/reference/).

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

`instanceof DotEngineError` tarkoittaa, että dot-engine epäonnistui tällä
syötteellä. `RenderError` kattaa tunnetut asettelu-/renderöintivirheet (`type`
on `semantic` arvoille `UNKNOWN_LAYOUT` ja `UNSUPPORTED_FEATURE`).
`InternalError` on dot-enginen virhe; `cause` sisältää alkuperäisen virheen,
jos sellainen kääriytyi. Kutsujan virheet heittävät sen sijaan tavallisen
`TypeError`-/`RangeError`-/`Error`-virheen, jolla on `code`. `isGvError`
tarkistaa merkkijonomuotoisen `type`- ja `code`-kentän, joten se toimii
päällekkäisten bundlejen yli. Katso
[Virheet ja poikkeukset](/fi/guide/errors) kaikista koodeista ja siitä, mitä
kukin funktio voi heittää, [Tyypit](/fi/guide/types) `GvError`-muodosta ja
[Viite](/reference/) `GvErrorCode`-tyypin jäsenluettelosta.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Rekisteröi (tai tyhjentää arvolla `null`) prosessikohtaisen globaalin
tekstinmittaajan, jota asettelu käyttää selitteiden mitoittamiseen.
Tyhjentäminen palauttaa kirjaston oletuksen (selain: `CanvasTextMeasurer`;
päätön/Node: `EstimateTextMeasurer`, ellei LUT-mittaajaa ole kytketty — katso
[Tekstin mittaus](/fi/guide/text-measurement) täydestä ratkaisujärjestyksestä
sekä näiden funktioiden rinnalla viedyistä `CanvasTextMeasurer`- /
`EstimateTextMeasurer`- / `LutTextMeasurer`-toteutuksista).
[Viite](/reference/).

### `setImageSizer` / `setImageResolver`

Kaksi toisiinsa liittyvää mutta erillistä kuvakonfiguraation liitäntäkohtaa —
molemmat prosessikohtaisia globaaleja rekisterejä, jotka noudattavat samaa
mallia (rekisteröi takaisinkutsu, tyhjennä välittämällä `null`), ja molemmat
ovat tyhjiä operaatioita, kunnes kutsuja rekisteröi sellaisen:

- **`setImageSizer`** — ilmoittaa ulkoisen kuvan *luontaiset mitat*, jotta
  asettelumoottori voi varata tilaa HTML-`<IMG>`-solulle tai solmun
  `image=`-attribuutille ennen renderöintiä. `null`:n palauttaminen (tai
  mittaajan rekisteröimättä jättäminen) toistaa natiivin Graphvizin
  puuttuvan kuvan käyttäytymisen: varoituksen ja nollakoon.
- **`setImageResolver`** (uusi — katso [`inlineImages`](#inlineimages) alla) —
  toimittaa varsinaiset kuvan *tavut*, jotta SVG-renderöijä voi upottaa ne
  `data:`-URI:ksi sen sijaan, että se lähettäisi `xlink:href="src"` raakana
  läpivientinä.

Mittaaja palauttaa **luontaiset pikselit**. Asettelu muuntaa ne pisteiksi graafin `dpi`-arvolla (oletus 96) ja lisää solmun `image=`-kuvaan 2 pt:n täytteen; renderöijä piirtää kuvan tulosteen dpi-arvolla (SVG:lle ja xdotille 72, ellei `dpi`-arvoa ole asetettu), kuten natiivi Graphviz. Esimerkiksi 40×20 px:n kuva solmussa varaa asettelussa 30×15 pt (lisäksi täyte) ja piirretään SVG:ssä kokoon 40×20.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` voi palauttaa pelkän `Uint8Array`-arvon (MIME päätellään
`src`:n tiedostopäätteestä — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`;
mikä tahansa muu palautuu arvoon `application/octet-stream`) tai
`{ bytes, mime }` MIME-tyypin asettamiseksi eksplisiittisesti. Palauta `null`,
kun `src`:ää ei voi ratkaista — renderöijä palaa raakaan `src`-läpivientiin,
aivan kuin ratkaisijaa ei olisi rekisteröity. Ratkaisijan rekisteröinnillä ei
ole yksinään vaikutusta; sitä käytetään vain, kun `render`-funktion
`inlineImages`-valitsin on `true` (alla). Katso
[Kuvien käyttö](/fi/guide/images) esimerkkitoteutuksesta ja
[Viite](/reference/) molempien takaisinkutsutyyppien osalta.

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

Selitteissä voi olla LaTeX-kaavoja. dot-engine ei piirrä niitä itse, vaan kutsuu tässä
rekisteröimääsi renderöijää. Liitännäisessä
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
on sellainen, ja MathJax on siinä valmiina:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Se toimii Nodessa ja selaimessa. Tiedosto on noin 1,8 Mt, gzipillä 0,7 Mt, joten tuo se
vain, kun graafissa on kaavoja. Liitännäisen npm-sivulla kerrotaan, mitä se ei tue.

Attribuutti `labelformat=latex` tekee solmun, kaaren, klusterin tai graafin
attribuuteista `label`, `xlabel`, `headlabel` ja `taillabel` kaavan:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

Tagi `<MATH>` lisää kaavan HTML-tyyppiseen selitteeseen, tekstin viereen tai taulukon
soluun:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b & c]]></MATH>>];
}
```

Kaava on tekstinsisäisessä tyylissä viereisen tekstin peruslinjalla, ja sen koko ja väri
tulevat ympäröivästä `<FONT>`-tagista. Tagilla ei ole attribuutteja, eikä se sisällä
muita tageja. Kirjoita `&` ja `<` muodossa `&amp;` ja `&lt;`, tai laita lähdekoodi
osioon `<![CDATA[...]]>`; siellä merkkien `<` ja `>` on oltava pareittain, muuten DOT ei
löydä selitteen loppua.

**Ei siirrettävä.** C-kielisessä Graphvizissä ei ole kumpaakaan. Se piirtää selitteen,
jolla on `labelformat=latex`, tavallisena tekstinä ja ilmoittaa virheen tagista
`<MATH>`.

**Ohjausmerkit.** Kun käytössä on `labelformat=latex`, kenoviiva ottaa kaikki sitä
seuraavat kirjaimet, kuten TeXissä, joten `\Gamma` ja `\nu` ovat kreikkalaisia
kirjaimia. `\G`, `\N`, `\E`, `\T`, `\H` ja `\L` lisäävät nimiä tekstinä vain, kun
kirjain on yksin. `\n`, `\l` ja `\r` päättävät rivin samalla tavalla, ja jokainen rivi
on oma kaavansa. Laita niiden perään välilyönti: `x\n y` on kaksi riviä, mutta `x\ny` on
tuntematon komento `\ny`. Entiteettejä, kuten `&amp;`, ei pureta. Mikään näistä ei toimi
tagissa `<MATH>`.

**Virheet.** Selitteessä näkyy `Invalid LaTeX`, kun renderöijä ilmoittaa virheestä, ja
`Install a math renderer`, kun renderöijää ei ole. Yksityiskohdat menevät virhevirtaan
(katso [`agseterrf`](#agseterrf)); renderöinti ei epäonnistu.

**Rajoitukset.** `labelformat` ei vaikuta record-solmuihin eikä HTML-tyyppisiin
selitteisiin, ja niissä se antaa varoituksen. SVG saa piirroksen; xdot, json ja
`getDrawOps` saavat LaTeX-lähdekoodin tekstinä. Kaaren, jolla on `labelaligned=true`,
kaavat pysyvät pystyssä.

**Oma renderöijäsi** saa lähdekoodin, fonttikoon pisteinä ja arvon `display: true`
erillistä kaavatyyliä varten. Se palauttaa:

- `width` ja `height` pisteinä sekä `depth`, peruslinjan alapuolella olevan osan
  korkeudesta;
- `svg`, hyvin muodostetun merkkauksen `<g>`-elementin sisälle. Origo on peruslinjan
  vasen pää, y osoittaa alaspäin ja yksi yksikkö on yksi piste. Piirrä värillä
  `currentColor`, joka on selitteen `fontcolor`, äläkä käytä `id`-attribuutteja;
- tai `{ error }`, jos se ei osaa piirtää lähdekoodia tai ei tunne arvoa `format`.

Kutsu on synkroninen, koska asettelukin on. Poista renderöijä antamalla `null`.

**Tietoturva:** dot-engine kirjoittaa arvon `svg` tulosteeseen sellaisenaan, joten
renderöijän on huolehdittava sen turvallisuudesta. `@knowvah/dot-engine-mathjax` tekee
sen kaikille kaavoille. Omassa renderöijässäsi se on sinun vastuullasi.

`GvcContext.mathRenderer` sekä funktioiden `renderAsync`, `renderSvgAsync` ja
`renderSvgInto` valitsin `mathRenderer` ohittavat rekisteröidyn renderöijän.
[Viite](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Graphviz tulostaa varoituksensa ja virheensä stderriin, esimerkiksi
`Warning: table size too small for content`. Oletuksena kirjasto kirjoittaa ne
konsoliin: varoitukset metodilla `console.warn` ja virheet metodilla
`console.error`. `agseterrf` ohjaa ne sen sijaan omalle funktiollesi, kuten
cgraphin `agseterrf`. Se palauttaa korvaamansa funktion, ja `null` palauttaa
konsolin.

Funktio saa jokaisen viestin osissa, joissa Graphviz sen kirjoittaa: `"Warning"`
tai `"Error"`, sitten `": "` ja lopuksi teksti rivinvaihtoineen. Jatkorivillä ei
ole etuliitettä. Osat yhdistämällä saadaan teksti, jonka natiivi `dot` tulostaa
stderriin. Teksti välitetään ilman escape-merkintää; vain konsolipolku
käsittelee ohjausmerkit escapella. Asetus on prosessikohtainen ja säilyy
renderöintien yli. Viestit, jotka natiivi Graphviz kirjoittaa virhe-API:nsa ohi,
kuten ortho-moduulin puolisuunnikasvirheet, menevät edelleen konsoliin.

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

`renderSvgAsync` on `renderSvg`-funktion asynkroninen vastine: se esihakee
graafin tarvitsemat verkkofontit ja kuvadatan ja sitten asettelee ja
renderöi. `renderSvgInto` renderöi ja korvaa elementin, jonka tunniste on `id`,
lapsisolmut, ja puhdistaa SVG:n oletuksena (`trusted: true` ohittaa
puhdistuksen; `sanitize` korvaa sisäänrakennetun puhdistimen). Epäonnistumiset,
virheelliset argumentit mukaan lukien, ovat promisen hylkäyksiä samoilla
virheluokilla kuin `renderSvg`-funktiossa; puuttuva elementin tunniste hylkää
arvolla `ERR_INVALID_ARG_VALUE`. Fonttiongelmat eivät koskaan hylkää; ne
palautuvat `fontIssues`-kentässä. Katso
[Käyttö selaimessa](/fi/guide/browser) ja [Kuvien käyttö](/fi/guide/images)
sekä [Viite](/reference/).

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

Alemman tason orkestrointi kutsujille, jotka tarvitsevat asettelun ja
renderöinnin ohjausta erillisinä vaiheina. `renderSvg` on tarkalleen tämän
päällä oleva apufunktio: luo konteksti, rekisteröi moottorit/renderöijät,
`layout`, `renderWithContext`, `freeLayout`. Käytä näitä suoraan vain, kun
tarvitset tätä hallintaa — esimerkiksi rekisteröidäksesi vain osan
moottoreista, lisätäksesi oman `LayoutEngine`- tai `RendererPlugin`-liitännäisen
tai renderöidäksesi saman asettelun saaneen graafin useaan muotoon ilman
asettelun ajamista uudelleen (kutsu `layout` kerran, sitten
`renderWithContext` kullekin muodolle ja lopuksi `freeLayout`).
[Viite](/reference/).

## `@knowvah/dot-engine/api`

Ohjelmallinen rakentaminen, turvallinen kaarten lisäys ja lasketun geometrian
luku — kerros graafin rakentamiseen ilman käsin kirjoitettua DOT-tekstiä ja sen
asettelun lukemiseen takaisin tavallisena datana. Katso [Tyypit](/fi/guide/types)
`LayoutSnapshot`-tyypistä ja sen sisäkkäisistä muodoista.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Luo tuoreen graafin, joka on valmis luovutettavaksi funktioille `render` /
`getLayout` / `getDrawOps`. Oletukset: `directed: true`, `strict: false`,
`name: ''`. Palauttaa `GvGraphBuilder`-olion — `addNode`, `addEdge`,
`addSubgraph`, `setAttr`/`getAttr`, `setHtmlAttr` (HTML-taulukkoselitteille)
sekä `.graph`-ominaisuuden, joka paljastaa läpinäkymättömän `Graph`-kahvan.
Katso [Graafin rakentaminen koodissa](/fi/guide/build-a-graph) ja
[Viite](/reference/) täydellisistä `GvGraphBuilder`-/`GvNode`-/`GvEdge`-
rajapinnoista.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Alemman tason kaaren lisäyksen apufunktio `GvGraphBuilder.addEdge`:n taustalla
— viety suoraan kutsujille, jotka työskentelevät sisäisten
`Node`-/`Edge`-viitteiden kanssa (esim. kaaret, jotka lisätään `parse()`-
funktion palauttamaan graafiin) rakentajan läpinäkymättömien
`GvNode`-/`GvEdge`-kahvojen sijaan. Useimpien kutsujien tulisi käyttää
sen sijaan `createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — kaaren avain; oletuksena `''` (nimetön). Ohitetaan strict-
  graafin deduplikoinnissa, joka vertaa vain parin `(tail, head)` perusteella
  (suuntaamattomissa graafeissa symmetrisesti).
- **Palauttaa** uuden kaaren tai olemassa olevan, jos `g` on strict ja
  `(tail, head)`-kaari on jo olemassa (jäljittelee `agedge`-funktiota arvolla
  `cflag=1`).

Katso [Graafin rakentaminen koodissa](/fi/guide/build-a-graph) ja
[Viite](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

```ts
function readGraph(g: Graph): GraphReader;
```

Palauttaa tavallisen, JSON-serialisoitavan tilannekuvan graafin lasketusta
geometriasta — solmujen sijainnit, kaarten splinen ohjauspisteet, kaarten
selitteet, klusterien rajauslaatikot ja koko graafin rajat — kaikki pisteinä.

- **`g`** — täytyy olla jo asettelun saanut (`render(g, ...)`, `getDrawOps(g)`
  tai `ctx.layout(g, engine)` kautta); `getLayout`-kutsu graafille, jota ei ole
  vielä asetettu, heittää virheen eikä hiljaa palauta pelkkiä nollia sisältävää
  geometriaa.
- **`opts.yAxis`** — oletus `'down'`: näyttökoordinaatit, origo vasemmassa
  yläkulmassa, y kasvaa alaspäin, ja `bounds` normalisoidaan arvoon `(0, 0)`.
  `'up'` palauttaa natiivit Graphviz-koordinaatit (origo vasemmassa
  alakulmassa, y kasvaa ylöspäin), ja `bounds.x`/`bounds.y` ovat raa'assa
  vasemmassa alakulmassa.
- **Heittää** `Error`-virheen, jonka `code` on `ERR_INVALID_STATE`, jos `g`:tä
  ei ole asetettu; `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`
  virheelliselle `g`:lle tai `opts`:lle. Katso
  [Virheet ja poikkeukset](/fi/guide/errors).

Solmun `width`/`height` muunnetaan pisteiksi (sisäinen malli tallentaa
tuumina); kaikki muut koordinaatit ovat jo pisteinä. Katso
[Lasketun geometrian lukeminen](/fi/guide/geometry) koordinaatistokuvauksesta
sekä [Tyypit](/fi/guide/types) / [Viite](/reference/) täydellisistä
`LayoutSnapshot`-, `NodeGeometry`-, `EdgeGeometry`-, `ClusterGeometry`- ja
`BoundsGeometry`-kenttäluetteloista.

### `Graph`

Läpinäkymätön kahvatyyppi, joka on viety uudelleen sisäisestä mallista. Vain
*tyyppi* on esillä (ei muokattavaa luokkaa) — merkitse sillä muuttuja, joka
sisältää rakentajan `.graph`-arvon tai `parse()`-tuloksen, mutta älä rakenna
tai tarkastele sen kenttiä suoraan; käytä rakentajaa, `getLayout`- tai
`getDrawOps`-funktiota tilan lukemiseen takaisin. [Viite](/reference/).

## `@knowvah/dot-engine/render`

Monimuototuloste ja raaka piirto-operaatioiden käyttö — kerros jo
`parse`:lla jäsennetyn tai rakentajalla muodostetun graafin renderöintiin.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Asettelee ja renderöi graafin pyydettyyn muotoon merkkijonoksi.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — asettelumoottori (oletus `'dot'`).
- **`opts.inlineImages`** — katso [alla](#inlineimages).
- **Heittää** `RenderError`-virheen asettelun tai renderöinnin
  epäonnistuessa; `InternalError`-virheen dot-enginen virheessä; `TypeError`-
  virheen, jolla on `code`, virheellisistä argumenteista (mukaan lukien
  rekisteröimätön moottori tai muoto). Katso
  [Virheet ja poikkeukset](/fi/guide/errors).

`opts.engine` vastaa `renderSvg`-funktion `engine`-parametria; `format` on akseli,
jota `renderSvg` ei tarjoa (`renderSvg` on kovakoodattu arvoon `'svg'`). Katso
[Renderöinti muihin muotoihin](/fi/guide/render-formats) ja
[Viite](/reference/) täydestä `OutputFormat`-unionista ja
`RenderOptions`-muodosta.

#### `inlineImages`

`RenderOptions.inlineImages` (oletus `false`) upottaa ulkoiset kuvat
`data:`-URI:ina raa'an `xlink:href="src"`-läpiviennin sijaan. Sillä ei ole
vaikutusta, ellei ratkaisijaa ole rekisteröity `setImageResolver`-funktiolla
(yllä) — eikä vaikutusta muihin kuin SVG-muotoihin. Asettamattomana tuloste on
tavu tavulta identtinen sen kanssa, mitä se oli ennen tämän valitsimen
olemassaoloa.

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

Katso [Kuvien käyttö](/fi/guide/images) täydestä oppaasta, mukaan lukien
ratkaiseminen `fetch`-kutsulla selaimessa ja tiedostojärjestelmästä Nodessa.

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

`render`-funktion asynkroninen vastine: samat muodot ja `engine`-/
`inlineImages`-valitsimet sekä kutsukohtaiset asynkroniset kuvakoukut ja
fonttien esihaku. Kukin kuvakoukku ajetaan enintään kerran kutakin erillistä
`src`-arvoa kohden; heitto tai hylkäys lasketaan huteriksi. Tuloste on
puhdistamatonta merkintäkieltä merkintäkielimuodoille; katso README:n
"Security"-osio.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Asettelee `g`:n, renderöi xdotiksi ja palauttaa tasaisen, tyypitetyn
piirto-operaatiotaulukon — solmujen muodot, tekstivälit, värit ja fontit
erottelevan unionin arvoina (kavenna `op.kind`:n mukaan `switch`-lauseessa) —
oman canvas-/WebGL-/PDF-renderöijän syöttämiseen koskematta SVG:hen tai
xdotin merkkijonokoodaukseen. `opts.engine` on oletuksena
`DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Heittää** `ParseError`-virheen, jos välivaiheen xdot-tulostetta ei voi
  jäsentää uudelleen (dot-enginen virhe; ei odotettavissa käytännössä);
  `RenderError`-virheen asettelun/renderöinnin epäonnistuessa;
  `InternalError`-virheen mistä tahansa muusta dot-enginen virheestä;
  `TypeError`-virheen, jolla on `code`, virheellisistä argumenteista. Katso
  [Virheet ja poikkeukset](/fi/guide/errors).

Katso [Oma renderöinti xdotilla](/fi/guide/xdot-drawops) operaatiotyyppien
luettelosta ja läpikäydystä canvas-esimerkistä sekä [Tyypit](/fi/guide/types) /
[Viite](/reference/) täydestä `XdotOp`-unionista ja `Xdot`-/`XdotColor`-
muodoista.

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
