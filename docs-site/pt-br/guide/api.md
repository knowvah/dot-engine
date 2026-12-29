---
sourceHash: 488c3d744a40cac5194209ef1e741cd6a1fe61dfe6f698ccf2aaebcca514bd2f
---

# Referência da API

A superfície pública é intencionalmente pequena. A maioria dos chamadores só
precisa de `renderSvg`. Veja a [Visão geral](/pt-br/guide/overview) para saber
qual ponto de entrada usar, [Tipos](/pt-br/guide/types) para os formatos que cada
função consome e devolve, e a [Referência](/reference/) gerada para assinaturas
exaustivas, todos os campos e todas as sobrecargas.

> As declarações de tipo (`.d.ts`) são emitidas por `npm run build` (a etapa
> `build:types` executa `tsc -p tsconfig.build.json`). O mapa `exports` do
> `package.json` conecta condições `types` para cada entrada, de modo que
> `@knowvah/dot-engine`, `@knowvah/dot-engine/api`, `@knowvah/dot-engine/render`
> e `@knowvah/dot-engine/topfish` resolvem tipos nos editores e em builds downstream.
>
> A build também emite mapas de declaração (`.d.ts.map`) e source maps de JS, e
> o pacote distribui seus fontes em `src/` — assim, "ir para a definição" leva
> direto ao TypeScript real, o que facilita ler o código e abrir um PR.

Esta página é organizada por ponto de entrada (a
[Visão geral](/pt-br/guide/overview) explica quando recorrer a cada um): o pacote
raiz `@knowvah/dot-engine` (parse + render em uma única chamada, mais a
configuração global do processo), `@knowvah/dot-engine/api` (construir um grafo
em código, ler de volta a geometria calculada) e `@knowvah/dot-engine/render`
(saída em vários formatos e operações de desenho brutas). Toda função abaixo
também é reexportada pelo pacote raiz (`export * from './api/index.js'` /
`export * from './render/index.js'` em `src/index.ts`) — importar tudo de
`@knowvah/dot-engine` funciona, mas as importações por subcaminho deixam mais
explícito em qual camada você está mexendo. A exceção é
[`@knowvah/dot-engine/topfish`](#knowvah-dot-engine-topfish), que só é exportado
pelo seu próprio ponto de entrada.

## `@knowvah/dot-engine` (raiz)

### `renderSvg`

```ts
function renderSvg(dotSource: string, engine: EngineName): string;
```

Analisa o código-fonte DOT, executa o [mecanismo de layout](/pt-br/guide/engines)
indicado, renderiza para SVG e devolve a string SVG. Este é o wrapper de
conveniência de uma só chamada: ele constrói um `GvcContext`, registra os oito
mecanismos embutidos e o renderizador SVG, calcula o layout, renderiza e libera
o layout — veja [`GvcContext` / `renderWithContext`](#gvccontext-renderwithcontext)
abaixo se você precisar dessas etapas separadas.

- **`dotSource`** — código-fonte de grafo na linguagem DOT.
- **`engine`** — `EngineName`: um dos embutidos (`dot`, `neato`, `fdp`,
  `sfdp`, `circo`, `twopi`, `osage`, `patchwork`) ou qualquer nome registrado
  de forma personalizada.
- **Lança** um `DotEngineError` para qualquer problema com a entrada:
  `ParseError` se `dotSource` for inválido, `RenderError` se o layout ou a
  renderização falhar, `InternalError` (com `cause`) para um bug do dot-engine.
  Um `TypeError` com `code` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`
  se `dotSource` ou `engine` for inválido (inclusive um nome de mecanismo que
  não esteja registrado). Veja [Erros e exceções](/pt-br/guide/errors).

Assinatura completa, JSDoc e a lista de campos de `GvError`:
[Referência](/reference/).

### `tryRenderSvg` / `RenderResult`

```ts
function tryRenderSvg(dotSource: string, engine: EngineName): RenderResult;
```

Irmã de `renderSvg` em estilo de resultado. Retorna (nunca lança) para qualquer
entrada DOT: `{ svg }` em caso de sucesso ou `{ errors: [one] }` na primeira
falha; `svg` e `errors` são mutuamente exclusivos. Ela só lança para argumentos
inválidos (`TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE`). Cada
entrada em `errors` é um dado simples e serializável em JSON (`type`, `code`,
`message`, `friendlyMessage`, mais `location` / `expected` quando presentes;
sem `cause`, sem stack trace), então é seguro enviá-la através de uma fronteira
de worker/postMessage ou serializá-la em um log. Prefira-a a `renderSvg` +
`try`/`catch` quando o chamador quiser ramificar por `code` / `type` em vez de
capturar uma exceção. Veja [Erros e exceções](/pt-br/guide/errors).
[Referência](/reference/).

### `parse` / `ParseError`

```ts
function parse(dotSource: string | Uint8Array): Graph;
function encodeBytes(text: string): Uint8Array;
```

Analisa o DOT para o modelo de grafo em memória **sem** calcular o layout. É
útil para inspecionar o grafo com [`readGraph`](#readgraph), transformá-lo ou
entregá-lo ao `getLayout` de `@knowvah/dot-engine/api` ou ao `render` de
`@knowvah/dot-engine/render` — antes de renderizar.

**Entrada em bytes.** O Graphviz lê bytes, e um arquivo DOT não precisa ser
UTF-8 válido (um arquivo Latin-1 antigo, por exemplo). Passe um arquivo assim
como um `Uint8Array`: um byte que não faz parte de nenhuma sequência UTF-8 bem
formada é mantido, medido e escrito como o graphviz faz. Nas strings que a
biblioteca retorna, ele aparece como um substituto baixo sem par (U+DC00 + o
byte). Escreva essa saída com `encodeBytes`, que o transforma de volta nesse
byte onde `TextEncoder` escreveria U+FFFD; para UTF-8 válido, `encodeBytes` da
saída de uma renderização é igual a `TextEncoder`. O `Uint8Array` precisa vir do
próprio realm do chamador (`instanceof`): copie antes um que venha de um iframe
ou de um contexto `vm` com `new Uint8Array(other)`. `renderSvg`, `tryRenderSvg`
e `renderSvgAsync` aceitam apenas strings.

- **Lança** `ParseError` para erros de sintaxe ou violações de direção de aresta
  (por exemplo, `->` em um grafo não direcionado). `ParseError` estende
  `DotEngineError` e implementa `GvError` com `type: 'syntax'`; carrega um
  `location: { line, column, offset? }`. `TypeError` `ERR_INVALID_ARG_TYPE` se
  `dotSource` não for nem uma string nem um `Uint8Array`. [Erros e exceções](/pt-br/guide/errors),
  [Referência](/reference/).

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

`instanceof DotEngineError` significa que o dot-engine falhou com esta entrada.
`RenderError` cobre falhas conhecidas de layout/renderização (`type` é
`semantic` para `UNKNOWN_LAYOUT` e `UNSUPPORTED_FEATURE`). `InternalError` é um
bug do dot-engine; `cause` guarda o erro original quando um foi encapsulado. Erros
do chamador lançam, em vez disso, um `TypeError` / `RangeError` / `Error` padrão
com um `code`. `isGvError` verifica a presença de `type` e `code` como strings,
então funciona entre bundles duplicados. Veja
[Erros e exceções](/pt-br/guide/errors) para cada código e o que cada função
pode lançar, [Tipos](/pt-br/guide/types#renderresult-e-erros) para o formato de
`GvError` e os tipos `Expectation` e `DotEngineErrorOptions`, e a
[Referência](/reference/) para a lista de membros de `GvErrorCode`.

### `setTextMeasurer` / `getTextMeasurer`

```ts
function setTextMeasurer(measurer: TextMeasurer | undefined): void;
function getTextMeasurer(): TextMeasurer | undefined;
```

Registra (ou limpa, com `undefined`) o medidor de texto global do processo,
consultado durante o layout para dimensionar rótulos; `null` lança um
`TypeError` com `code` `ERR_INVALID_ARG_TYPE`. `getTextMeasurer` retorna
`undefined`, a menos que o chamador tenha definido um. Limpá-lo volta ao padrão
da biblioteca (navegador: `CanvasTextMeasurer`; Worker: o mesmo sobre um
`OffscreenCanvas`; headless/Node: `EstimateTextMeasurer`, com o medidor LUT
apenas por adesão explícita (opt-in) — veja
[Medição de texto](/pt-br/guide/text-measurement) para a ordem de resolução
completa e as implementações `CanvasTextMeasurer` / `EstimateTextMeasurer` /
`LutTextMeasurer` exportadas junto com essas funções).
[Referência](/reference/).

### `setImageSizer` / `setImageResolver`

Dois pontos de extensão de configuração de imagem, relacionados mas distintos —
ambos são registros globais do processo que seguem o mesmo padrão (registre um
callback, passe `null` para limpar), e ambos não fazem nada até que um chamador
registre um:

- **`setImageSizer`** — informa as *dimensões intrínsecas* de uma imagem externa
  para que o mecanismo de layout possa reservar espaço para uma célula HTML
  `<IMG>` ou um atributo `image=` de nó antes da renderização. Retornar `null`
  (ou não ter nenhum sizer registrado) reproduz o comportamento do Graphviz
  nativo para imagem ausente: um aviso e tamanho zero.
- **`setImageResolver`** (novo — veja [`inlineImages`](#inlineimages) abaixo) —
  fornece os *bytes* reais da imagem para que o renderizador SVG possa
  incorporá-los como um URI `data:` em vez de emitir `xlink:href="src"` como
  passagem direta.

O medidor retorna **pixels intrínsecos**. O layout os converte em pontos no `dpi` do grafo (padrão 96) e, para o `image=` de um nó, soma 2 pt de preenchimento; o renderizador desenha a imagem no dpi da saída (72 para SVG e xdot, a menos que `dpi` seja definido), como o Graphviz nativo. Por exemplo, uma imagem de 40×20 px em um nó reserva 30×15 pt (mais o preenchimento) no layout e é desenhada com 40×20 em SVG.

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;
function setImageSizer(sizer: ImageSizer | null): void;

type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;
function setImageResolver(fn: ImageResolver | null): void;
```

`ImageResolver` pode retornar um `Uint8Array` simples (MIME inferido a partir da
extensão do arquivo de `src` — `.png`, `.jpg`/`.jpeg`, `.gif`, `.svg`, `.webp`;
qualquer outra recai em `application/octet-stream`) ou `{ bytes, mime }` para
definir o tipo MIME explicitamente. Retorne `null` quando `src` não puder ser
resolvido — o renderizador recai na passagem direta de `src`, como se nenhum
resolver estivesse registrado. Registrar um resolver não tem efeito por si só;
ele só é consultado quando a opção `inlineImages` de `render` é `true` (abaixo).
Veja [Trabalhar com imagens](/pt-br/guide/images) para um exemplo completo e a
[Referência](/reference/) para os dois tipos de callback.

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

Os rótulos podem conter fórmulas LaTeX. O dot-engine não as desenha: ele chama o
renderizador que você registra aqui. O plugin
[`@knowvah/dot-engine-mathjax`](https://www.npmjs.com/package/@knowvah/dot-engine-mathjax)
traz um, com o MathJax embutido:

```bash
npm i @knowvah/dot-engine @knowvah/dot-engine-mathjax
```

```ts
import { renderSvg, setMathRenderer } from '@knowvah/dot-engine';
import { createMathRenderer } from '@knowvah/dot-engine-mathjax';

setMathRenderer(createMathRenderer());
const svg = renderSvg('digraph { a [label=<<MATH>E = mc^2</MATH>>] }', 'dot');
```

Ele funciona no Node e no navegador. O arquivo tem cerca de 1,8 MB, ou 0,7 MB com gzip;
por isso, importe-o apenas quando um grafo tiver fórmulas. A página do plugin no npm
lista o que ele não suporta.

O atributo `labelformat=latex` transforma em fórmula `label`, `xlabel`, `headlabel` e
`taillabel` de um nó, de uma aresta, de um cluster ou do grafo:

```dot
digraph {
  a [labelformat=latex, label="\Gamma = \frac{a}{b}"];
}
```

A tag `<MATH>` coloca uma fórmula em um rótulo de tipo HTML, ao lado de texto ou em uma
célula de tabela:

```dot
digraph {
  a [label=<Energy: <MATH>E = mc^2</MATH>>];
  b [label=<<MATH><![CDATA[a < b, c > d]]></MATH>>];
}
```

A fórmula fica no estilo em linha, na linha de base do texto ao lado, com o tamanho e a
cor do `<FONT>` em volta dela. A tag não aceita atributos nem contém outras tags.
Escreva `&` e `<` como `&amp;` e `&lt;`, ou coloque o código em `<![CDATA[...]]>`; ali,
`<` e `>` precisam estar em pares, senão o DOT não encontra o fim do rótulo.

**Não é portável.** O Graphviz em C não tem nenhum dos dois. Ele desenha um rótulo com
`labelformat=latex` como texto simples e informa um erro para `<MATH>`.

**Escapes.** Com `labelformat=latex`, uma barra invertida leva todas as letras que a
seguem, como no TeX; assim, `\Gamma` e `\nu` são letras gregas. `\G`, `\N`, `\E`, `\T`,
`\H` e `\L` inserem nomes, como texto, somente quando a letra está sozinha. `\n`, `\l` e
`\r` terminam uma linha do mesmo modo, e cada linha é uma fórmula própria. Coloque um
espaço depois deles: `x\n y` são duas linhas, mas `x\ny` é o comando desconhecido `\ny`.
Entidades como `&amp;` não são decodificadas. Nenhum desses escapes funciona em
`<MATH>`.

**Erros.** O rótulo mostra `Invalid LaTeX` quando o renderizador informa um erro, e
`Install a math renderer` quando não há nenhum. Os detalhes vão para o fluxo de erros
(veja [`agseterrf`](#agseterrf)); a renderização não falha.

**Limites.** `labelformat` não tem efeito em nós record nem em rótulos de tipo HTML, e
gera um aviso neles. O SVG recebe o desenho; xdot, json e `getDrawOps` recebem o código
LaTeX como texto. Uma aresta com `labelaligned=true` mantém suas fórmulas na horizontal.

**Seu próprio renderizador** recebe o código, o tamanho da fonte em pontos e
`display: true` para o estilo de destaque. Ele retorna:

- `width` e `height` em pontos, e `depth`, a parte da altura abaixo da linha de base;
- `svg`, marcação bem formada para o interior de um `<g>`. A origem é a extremidade
  esquerda da linha de base, y aponta para baixo e uma unidade é um ponto. Pinte com
  `currentColor`, que é o `fontcolor` do rótulo, e não use `id`s;
- ou `{ error }` se não puder desenhar o código ou não conhecer o `format`.

A chamada é síncrona, porque o layout é. Passe `null` para remover o renderizador.

**Segurança:** o dot-engine escreve `svg` na saída como está, então o renderizador
precisa garantir que ele seja seguro. `@knowvah/dot-engine-mathjax` faz isso para
qualquer fórmula. No seu próprio renderizador, isso cabe a você.

`GvcContext.mathRenderer` e a opção `mathRenderer` de `renderAsync`, `renderSvgAsync` e
`renderSvgInto` têm precedência sobre o registrado. [Referência](/reference/).

### `agseterrf`

```ts
type AgUserErrF = (message: string) => number | void;
function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

O Graphviz imprime seus avisos e erros no stderr, por exemplo
`Warning: table size too small for content`. Por padrão, a biblioteca os escreve
no console: avisos com `console.warn`, erros com `console.error`. `agseterrf` os
envia para a sua função, como faz o `agseterrf` do cgraph. Ela retorna a função
que substitui, e `null` restaura o console.

A função recebe cada mensagem nos pedaços que o Graphviz escreve: `"Warning"` ou
`"Error"`, depois `": "`, depois o texto com o seu fim de linha. Uma linha de
continuação não tem prefixo. Juntar os pedaços resulta no texto que o `dot`
nativo imprime no stderr. Escreva esse texto com `encodeBytes`: uma mensagem
pode conter um substituto baixo sem par que representa um byte, como descrito
para a entrada em bytes em [`parse`](#parse-parseerror). Duas mensagens podem
conter um também com entrada em string, porque o Graphviz corta o texto delas
dentro de um caractere: o aviso sobre um número que emenda em um nome (para
`2é`, o texto é `2` e U+DCC3, o primeiro byte de `é`) e o trecho de 80 bytes no
erro sobre uma string ou string HTML não terminada. Um console mostra U+FFFD no
lugar dele, `JSON.stringify` o escreve como `\udcXX` e `encodeURIComponent` lança
um erro. Se a sua função lançar um erro, o `parse` ou a renderização que
imprimiu a mensagem falha.

O texto é passado sem escape; apenas o caminho do console escapa caracteres de
controle. Uma mensagem pode carregar strings do código-fonte DOT, então escape
você mesmo os caracteres de controle antes de escrever em um terminal ou em um
log uma mensagem vinda de uma fonte não confiável. A configuração vale para o
processo inteiro e persiste entre renderizações. As mensagens que o Graphviz nativo
escreve fora da sua API de erros, como as falhas de trapézio do ortho, continuam
indo para o console.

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

`renderSvgAsync` é a contrapartida assíncrona de `renderSvg`: ela pré-carrega as
fontes web e os dados de imagem de que o grafo precisa e então calcula o layout
e renderiza. `renderSvgInto` renderiza e substitui os filhos do elemento com id
`id`, sanitizando o SVG por padrão (`trusted: true` pula a sanitização;
`sanitize` substitui o limpador embutido). Falhas, inclusive argumentos
inválidos, são rejeições de promise com as mesmas classes de erro de `renderSvg`;
um id de elemento ausente rejeita com `ERR_INVALID_ARG_VALUE`, um `id` que não
é string com `ERR_INVALID_ARG_TYPE`, um `document` ou `DOMParser` ausente com
`ERR_INVALID_STATE` (um `Error`, não um `TypeError`) e um SVG que não pode ser
analisado com um `RenderError`. Fora de um navegador, passe `document` e
`domParser` (qualquer objeto com `parseFromString(text, type)`; o tipo dele é
[`SvgParserLike`](/pt-br/guide/types#svgparserlike)). Problemas de fonte nunca
rejeitam; eles voltam em `fontIssues`. Veja
[Uso no navegador](/pt-br/guide/browser) e
[Trabalhar com imagens](/pt-br/guide/images), [Tipos](/pt-br/guide/types) para
os formatos dos resultados e a [Referência](/reference/).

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

Orquestração de nível mais baixo para chamadores que precisam conduzir o layout
e a renderização como etapas separadas. `renderSvg` é um wrapper de conveniência
sobre exatamente isso: construir um contexto, registrar mecanismos/renderizadores,
`layout`, `renderWithContext`, `freeLayout`. Recorra a eles diretamente apenas
quando precisar desse controle — por exemplo, para registrar um subconjunto de
mecanismos, adicionar um `LayoutEngine` ou `RendererPlugin` personalizado, ou
renderizar o mesmo grafo com layout calculado para vários formatos sem executar o
layout de novo (chame `layout` uma vez, depois `renderWithContext` para cada
formato e, por fim, `freeLayout`). `bestRenderer(format)` retorna o
renderizador registrado de maior qualidade para um formato. `imageSizer`,
`imageResolver` e `mathRenderer` em um contexto têm precedência sobre os
`setImageSizer`, `setImageResolver` e `setMathRenderer` globais. `inlineImages`
(padrão `false`) faz o que a opção [`inlineImages`](#inlineimages) de `render`
faz: o renderizador SVG pede cada imagem ao resolver registrado com
`setImageResolver` e, quando a obtém, a incorpora como um URI `data:`.
`LayoutEngine`, `RendererPlugin`, `DebugOptions` e `RenderJob` (aquilo em que um
renderizador escreve) podem ser importados como tipos, e os enums com os quais
um renderizador compara, como `PenType`, como valores; veja
[Tipos](/pt-br/guide/types#tipos-de-gvccontext) para o que cada um faz e os seus
limites, e [Compatibilidade dos tipos](/pt-br/guide/types#compatibilidade-dos-tipos)
para o que pode mudar neles sem uma versão principal.
[Referência](/reference/).

## `@knowvah/dot-engine/api`

Construção programática, inserção segura de arestas e leitura da geometria
calculada — a camada para construir um grafo sem escrever DOT à mão e ler seu
layout de volta como dados simples. Veja [Tipos](/pt-br/guide/types) para
`LayoutSnapshot` e seus formatos aninhados.

### `createGraph`

```ts
function createGraph(opts?: {
  directed?: boolean;
  strict?:   boolean;
  name?:     string;
}): GvGraphBuilder;
```

Cria um grafo novo, pronto para ser entregue a `render` / `getLayout` /
`getDrawOps`. Padrões: `directed: true`, `strict: false`, `name: ''`. Devolve um
`GvGraphBuilder` — `addNode`, `addEdge`, `addSubgraph`, `setAttr`/`getAttr`,
`setHtmlAttr` (para rótulos de tabela HTML) e uma propriedade `.graph` que expõe
o handle `Graph`. Veja [Construir um grafo em código](/pt-br/guide/build-a-graph)
e a [Referência](/reference/) para as interfaces completas
`GvGraphBuilder`/`GvNode`/`GvEdge`.

### `addEdge`

```ts
function addEdge(g: Graph, tail: Node, head: Node, name?: string): Edge;
```

Auxiliar de inserção de arestas de nível mais baixo, subjacente a
`GvGraphBuilder.addEdge` — exportado diretamente para chamadores que trabalham
com os nós e as arestas do modelo interno (por exemplo, arestas adicionadas a um
grafo devolvido por `parse()`) em vez dos handles opacos `GvNode`/`GvEdge` do
construtor. `Node` e `Edge` podem ser importados como tipos; veja
[Tipos](/pt-br/guide/types#graph). A maioria dos chamadores deve usar
`createGraph(...).addEdge(tail, head, attrs?)`.

- **`name`** — chave da aresta; o padrão é `''` (anônima). Ignorada na
  deduplicação de grafos strict, que compara apenas `(tail, head)` (simétrica
  para grafos não direcionados).
- **Retorna** a nova aresta, ou a existente se `g` for strict e já existir uma
  aresta `(tail, head)` (espelha `agedge` com `cflag=1`).

Veja [Construir um grafo em código](/pt-br/guide/build-a-graph) e a
[Referência](/reference/).

### `getLayout`

```ts
function getLayout(g: Graph, opts?: { yAxis?: 'up' | 'down' }): LayoutSnapshot;
```

Devolve um snapshot simples e serializável em JSON da geometria calculada do
grafo — posições de nós, pontos de controle das splines das arestas, rótulos de
aresta, caixas delimitadoras de clusters e os limites gerais do grafo — tudo em
pontos.

- **`g`** — precisa já ter o layout calculado (via `render(g, ...)`,
  `getDrawOps(g)` ou `ctx.layout(g, engine)`); chamar `getLayout` em um grafo
  cujo layout ainda não foi calculado lança um erro em vez de devolver
  silenciosamente uma geometria toda zerada.
- **`opts.yAxis`** — padrão `'down'`: coordenadas de tela, origem no canto
  superior esquerdo, y cresce para baixo, e `bounds` é normalizado para `(0, 0)`.
  `'up'` devolve as coordenadas nativas do Graphviz (origem no canto inferior
  esquerdo, y cresce para cima) com `bounds.x`/`bounds.y` no canto inferior
  esquerdo bruto.
- **Lança** `Error` com `code` `ERR_INVALID_STATE` se o layout de `g` não foi
  calculado; `TypeError` `ERR_INVALID_ARG_TYPE` / `ERR_INVALID_ARG_VALUE` para
  um `g` ou `opts` inválido. Veja [Erros e exceções](/pt-br/guide/errors).

`width`/`height` dos nós são convertidos para pontos (o modelo interno armazena
polegadas); toda outra coordenada já está em pontos. Veja
[Ler a geometria calculada](/pt-br/guide/geometry) para a descrição do sistema de
coordenadas e [Tipos](/pt-br/guide/types) / [Referência](/reference/) para as
listas completas de campos de `LayoutSnapshot`, `NodeGeometry`, `EdgeGeometry`,
`ClusterGeometry` e `BoundsGeometry`.

### `readGraph`

```ts
function readGraph(g: Graph): GraphReader;
```

Uma visão somente leitura do que um grafo analisado (ou construído) contém: seus
nós, arestas, subgrafos, atributos e posições armazenadas, sem calcular o
layout. Ler tudo leva um tempo proporcional ao tamanho do grafo, por isso ela
serve para arquivos muito grandes.

- **Distinga os nós pelo `index`, não pelo `name`.** `"b"` e `<b>` são dois nós
  que se chamam ambos `b`; `htmlName` diz qual deles foi escrito como `<...>`.
  Uma aresta identifica suas pontas pelo índice do nó (`tail`, `head`).
- **Atributos** são os próprios do item e os valores padrão em vigor quando ele
  foi criado. Um que nunca foi definido está ausente; um definido como `""` é
  retornado como `""`.
- **Subgrafos** vêm de `subgraphs()`, clusters e outros em qualquer
  profundidade, cada um depois daquele que o contém. `parent` é o índice desse,
  ou `null` para o próprio grafo.
- **Os atributos de um subgrafo** são apenas os definidos naquele subgrafo.
  Valores que ele copiou do grafo ao redor estão ausentes, por isso no texto
  `xdot` o `_draw_` da página não se repete em um `{ ... }` simples. Os
  atributos do próprio grafo, como `bgcolor`, vêm do `attributes()` do reader.
- **Um valor com `html: true`** foi escrito como `<...>` no arquivo. Mostre-o
  como texto; não o insira em uma página como marcação.
- **A visão é viva.** `render(g, 'dot')` grava seu layout no grafo, por isso uma
  leitura depois dele retorna os novos `pos`, `width` e `height`. Não altere o
  grafo enquanto itera sobre ele. `position()` é o começo de `pos`, em pontos
  com y apontando para cima, ou `null`.
- **Lança** `TypeError` `ERR_INVALID_ARG_TYPE` se `g` não for um objeto.

Veja [a receita](/pt-br/guide/recipes#_7b-listar-os-nos-e-as-arestas-de-um-arquivo-dot-sem-calcular-o-layout)
para um exemplo completo e
[Tipos](/pt-br/guide/types#ler-um-grafo-analisado-readgraph) para `GraphReader`,
`NodeView`, `EdgeView`, `SubgraphView` e `AttributeView`.
[Referência](/reference/).

### `Graph`

Tipo de handle reexportado do modelo interno. Apenas o *tipo* é exposto (não a
classe mutável) — use-o para anotar uma variável que guarda o `.graph` de um
construtor ou o resultado de `parse()`, mas não construa nem inspecione seus
campos diretamente; use [`readGraph`](#readgraph) para ler os nós, arestas,
subgrafos e atributos que ele contém, e `getLayout` ou `getDrawOps` para a
geometria calculada. Alguns dos tipos que seus membros usam (`Node`, `Edge`,
`GraphInfo`, `GraphKind`, `AttrKind`, `IdMap`) também podem ser importados,
apenas como tipos; veja [Tipos](/pt-br/guide/types#graph).
[Referência](/reference/).

## `@knowvah/dot-engine/render`

Saída em vários formatos e acesso bruto às operações de desenho — a camada para
renderizar um grafo já analisado com `parse` ou construído pelo construtor.

### `render`

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  RenderOptions,
): string;
```

Calcula o layout e renderiza um grafo para a string do formato solicitado.

- **`format`** — `OutputFormat`: `'svg' | 'dot' | 'xdot' | 'json' | 'plain' |
  'plain-ext' | 'imap' | 'cmapx'`.
- **`opts.engine`** — mecanismo de layout (padrão `'dot'`).
- **`opts.inlineImages`** — veja [abaixo](#inlineimages).
- **Lança** `RenderError` em falha de layout ou renderização; `InternalError`
  em um bug do dot-engine; `TypeError` com um `code` para argumentos inválidos
  (inclusive um mecanismo ou formato não registrado). Veja
  [Erros e exceções](/pt-br/guide/errors).

`opts.engine` espelha o parâmetro `engine` de `renderSvg`; `format` é o eixo que
`renderSvg` não expõe (`renderSvg` é fixado em `'svg'`). Veja
[Renderizar para outros formatos](/pt-br/guide/render-formats) e a
[Referência](/reference/) para a união completa `OutputFormat` e o formato de
`RenderOptions`.

#### `inlineImages`

`RenderOptions.inlineImages` (padrão `false`) incorpora imagens externas como
URIs `data:` em vez da passagem direta de `xlink:href="src"`. Não tem efeito a
menos que um resolver esteja registrado via `setImageResolver` (acima) — e
nenhum efeito em formatos que não sejam SVG. Se não for definida, a saída é
idêntica, byte a byte, à de antes de essa opção existir.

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

Veja [Trabalhar com imagens](/pt-br/guide/images) para o guia completo,
incluindo a resolução a partir de `fetch` no navegador e a partir do sistema de
arquivos no Node.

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

Contrapartida assíncrona de `render`: mesmos formatos e opções
`engine`/`inlineImages`, mais hooks assíncronos de imagem por chamada e
pré-carregamento de fontes. Cada hook de imagem é executado no máximo uma vez por
`src` distinto; um throw ou reject conta como ausência de resultado. `src` vem do
texto DOT, então um hook que o busque ou leia deve ter uma lista de permissões
do que aceita. A saída é
marcação não sanitizada para os formatos de marcação; veja a seção "Security" do
README.

### `getDrawOps` / `DEFAULT_DRAW_ENGINE`

```ts
const DEFAULT_DRAW_ENGINE: EngineName; // 'dot'

function getDrawOps(g: Graph, opts?: { engine?: EngineName }): XdotOp[];
```

Calcula o layout de `g`, renderiza para xdot e devolve um array plano e tipado
de operações de desenho — formas de nós, trechos de texto, cores e fontes como
valores de uma união discriminada (restrinja por `op.kind` em um `switch`) — para
alimentar um renderizador próprio de canvas/WebGL/PDF sem tocar em SVG nem na
codificação em string do xdot. `opts.engine` tem como padrão
`DEFAULT_DRAW_ENGINE` (`'dot'`).

- **Lança** `ParseError` se a saída xdot intermediária não puder ser reanalisada
  (um bug do dot-engine; não esperado na prática); `RenderError` em falha de
  layout/renderização; `InternalError` em qualquer outro bug do dot-engine;
  `TypeError` com um `code` para argumentos inválidos. Veja
  [Erros e exceções](/pt-br/guide/errors).

Veja [Renderização própria com xdot](/pt-br/guide/xdot-drawops) para a lista de
tipos de operação e um exemplo completo de canvas, e [Tipos](/pt-br/guide/types) /
[Referência](/reference/) para a união completa `XdotOp` e os formatos
`Xdot`/`XdotColor`.

## `@knowvah/dot-engine/topfish`

Uma visão para grafos grandes demais para mostrar por inteiro: o detalhe fica em
volta de um nó, e os nós distantes se mesclam em menos itens. É um port do olho
de peixe topológico do Smyrna, o visualizador do Graphviz. Ela precisa de
posições, então calcule antes o layout do grafo ou leia as armazenadas com
[`readGraph`](#readgraph). Funciona apenas com números e não carrega nem o
parser nem os layouts, por isso é adequada a um web worker.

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

Prepara o grafo uma vez; depois, `focus` dá a visão em volta de qualquer nó,
dimensionada para preencher `size` a partir do seu canto em 0, 0. Preparar
150.000 nós leva cerca de um segundo, e cada foco bem menos de um décimo de
segundo.

- **Um item** é um nó ou vários nós mesclados. `ids`, `counts`,
  `representatives` e `positions` (x, depois y) têm uma entrada por item: seu
  nome, quantos nós ele contém, um desses nós e seu lugar.
- **`ids`** nomeiam os mesmos nós com o mesmo número em todas as visões de um
  `Fisheye`, para que você possa acompanhar um item de um foco ao próximo.
- **`itemOf`** tem uma entrada por nó: o lugar do seu item em `ids`.
- **`edges`** são pares de lugares em `ids`, cada par uma única vez, e nenhum de
  um item para ele mesmo.
- **`fineNodes`** é aproximadamente quantos nós em volta do foco ficam sem
  mesclar; **`coarsening`** é quantas vezes mais nós cada nível mais grosseiro
  abrange; **`distortion`** é a intensidade com que os itens são espalhados
  uniformemente; **`dist2Limit`** mescla apenas nós a no máximo duas arestas de
  distância, não três.
- **Os arrays são seus.** Cada visão tem arrays novos, que um worker pode
  transferir. `createFisheye` copia o que precisa da entrada.
- **A mesma entrada dá as mesmas visões.** Elas podem diferir das do Smyrna,
  cujas próprias visões diferem de uma execução para outra: veja
  [Divergências conhecidas](/pt-br/divergences#a17-topological-fisheye).
- **Lança** `TypeError` `ERR_INVALID_ARG_TYPE` para um argumento do tipo errado,
  e `RangeError` `ERR_OUT_OF_RANGE` para um índice sem nó, uma posição que não é
  finita ou uma opção ou tamanho fora do seu intervalo.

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
