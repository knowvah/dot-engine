---
sourceHash: aa2eca4f2f08a3f0795af58109b8e4f058b1562cdd54265c419e65b40abe1679
---

# Referência de tipos

Um mapa conceitual dos tipos públicos, agrupados por onde você os obtém:
`createGraph`/`parse` (construir + inspecionar), `getLayout` (snapshot de
geometria), `render`/`getDrawOps` (saída) e o pacote raiz (mecanismos, imagens,
medição de texto, erros). Cada entrada mostra um bloco de formato copiado do
código-fonte e uma descrição de uma linha. Para a documentação exaustiva campo a
campo (incluindo membros herdados e o JSDoc de cada propriedade), veja a
[referência TypeDoc](/reference/) gerada.

Esta página não repete o passo a passo do quadro de coordenadas — veja
[Ler a geometria calculada](/pt-br/guide/geometry) para isso. Ela retoma
brevemente a nota sobre o eixo y sempre que os campos de um tipo dependem do
quadro.

## Construir + inspecionar (`@knowvah/dot-engine` / `@knowvah/dot-engine/api`)

### `Graph`

Um handle para o modelo interno de grafo. Devolvido por `parse()` e por
`createGraph().graph`. Passe-o a `readGraph`, `render`, `getLayout` e
`getDrawOps`; não o construa nem o inspecione diretamente — o construtor e o
parser são as únicas maneiras suportadas de produzir um, e `readGraph` é a forma
de ler o que ele contém.

`@knowvah/dot-engine/api` e a entrada raiz também exportam alguns dos tipos que
seus membros usam, para que o código possa nomeá-los, por exemplo para anotar os
nós passados a `addEdge`:

| Tipo | O que é |
|---|---|
| `Node` | Um nó do modelo interno |
| `Edge` | Uma aresta do modelo interno; `addEdge` retorna uma |
| `GraphInfo` | O estado de layout que um grafo carrega (`Graph.info`) |
| `GraphKind` | `'directed'`, `'undirected'`, `'strict-directed'` ou `'strict-undirected'` |
| `AttrKind` | O tipo de objeto ao qual um atributo pertence: `'graph'`, `'node'` ou `'edge'` |
| `IdMap` | Os ids numéricos que o grafo dá a objetos sem nome próprio e os registrados para nomes locais (que começam com `%`) |

São apenas tipos: `Node`, `Edge` e `IdMap` são classes dentro da biblioteca, mas
nenhuma entrada exporta um construtor. Eles espelham o cgraph e carregam estado
de layout.

Os tipos que os membros deles usam vêm das mesmas duas entradas, exceto os do
próprio renderizador (`TextlabelT`, os rótulos de um `Edge.info`, e
`GvcContext`), que a entrada raiz exporta:

| Tipo | O que é |
|---|---|
| `AttrMap` | Os valores dos atributos de um grafo, nó ou aresta (`attrs`), por nome. Uma classe, exportada apenas como tipo. `get` retorna o texto de um valor; a iteração retorna a string armazenada, na qual um valor no estilo HTML começa com um caractere de marcação |
| `NodeInfo` | O estado de layout que um nó carrega (`Node.info`). `width` e `height` são em polegadas, `coord` em pontos |
| `EdgeInfo` | O estado de layout que uma aresta carrega (`Edge.info`): suas portas, rótulos e `spl`, a spline |
| `EdgeList` | Uma lista de arestas e o seu `size`, como `NodeInfo` as guarda |
| `Point` | `x` e `y` |
| `Box` | Um retângulo: `ll` (inferior esquerdo) e `ur` (superior direito) |
| `Port` | Onde uma aresta toca um nó: um ponto relativo ao centro do nó e como recortar ali |
| `Spline` | As curvas de uma aresta: uma lista de `Bezier` e a caixa delimitadora delas |
| `Bezier` | Uma curva: seus pontos de controle e as pontas de seta `sp` e `ep`, com os indicadores (flags) que dizem se estão definidas |
| `ArrowDrawOp` | Uma forma de uma ponta de seta: um `polygon`, `ellipse`, `polyline` ou `bezier`, restringido por `kind`, em pontos |
| `LayoutParams` | Os parâmetros de layout no nível do grafo: `size`, `ratio`, `dpi`, `margin` e assim por diante |
| `RatioKind` | Como `ratio` foi informado: `'none'`, `'value'`, `'fill'`, `'compress'`, `'auto'` ou `'expand'` |
| `FontnameKind` | O `fontnames` do grafo como número: 0 (nomes nativos, o padrão), 1 (`ps`) ou 2 (`svg`) |
| `RankTable` | Os ranks de um layout dot: um array de `RankEntry` |
| `RankEntry` | Um rank: seus nós em ordem e sua altura |
| `AdjMatrix` | Uma matriz de bits que o dot mantém para as arestas dentro de um rank |

O último grupo é o estado de trabalho de um mecanismo de layout, mantido em
`Node.info.alg`. Só é útil para código que trabalha dentro daquele mecanismo:

| Tipo | O que é |
|---|---|
| `NodeAlgData` | A união dos tipos abaixo, restringida por `kind` |
| `DotAlgData`, `NeatoAlgData`, `PatchworkAlgData` | Reservados: dot, neato e patchwork não armazenam nenhum registro, então nenhum nó tem um destes |
| `FdpAlgData`, `FdpDndata` | fdp: um nó do grafo de entrada e um nó de um grafo derivado |
| `CircoNData`, `CircoCData` | circo: o registro com que um nó começa e o registro de trabalho que o substitui e que os nós conservam depois de um layout (todos menos o primeiro) |
| `TwopiAlgData` | twopi: o lugar do nó na árvore de anéis |
| `OsageAlgData` | osage: o cluster que é dono do nó |

Esses tipos permitem nomear o que você tem em mãos; não são a forma de lê-lo.
Para ler um grafo, use [`readGraph`](#ler-um-grafo-analisado-readgraph); para ler
sua geometria, use [`getLayout`](#snapshot-de-geometria-getlayout); e para
construir um grafo, use `createGraph`.

### `CreateGraphOptions`

```ts
interface CreateGraphOptions {
  directed?: boolean;
  strict?: boolean;
  name?: string;
}
```

Opções de `createGraph`. `directed`/`strict` selecionam um dos quatro
`GraphKind`s (direcionado, não direcionado, strict direcionado, strict não
direcionado); `name` define o nome do grafo (padrão `''`).

### `GvNode`

```ts
interface GvNode {
  readonly name: string;
  setAttr(k: string, v: string): void;
  setHtmlAttr(k: string, v: string): void;
  getAttr(k: string): string | undefined;
}
```

Handle opaco de um nó do grafo devolvido por `builder.addNode(...)`.
`setHtmlAttr` marca o valor como um rótulo de tipo HTML (equivalente a
`label=<...>` no texto DOT) para que o mecanismo de layout o meça como marcação.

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

Handle opaco de uma aresta do grafo devolvida por `builder.addEdge(...)`.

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

Devolvido por `createGraph(...)`. `addSubgraph` devolve um construtor aninhado
restrito àquele subgrafo; os nós adicionados por meio dele também são membros do
grafo raiz. `.graph` é o ponto de entrega para `render`/`getLayout`/`getDrawOps`.
Veja [Construir um grafo em código](/pt-br/guide/build-a-graph).

## Ler um grafo analisado (`readGraph`)

`readGraph(g)` retorna estas visões dos nós, arestas, subgrafos e atributos de um
grafo, sem layout. Veja [`readGraph`](/pt-br/guide/api#readgraph) para as regras.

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

`directed` é true para `digraph`. `attributes()` dá os atributos definidos para
o próprio grafo, como `bgcolor`. `nodes()`, `edges()` e `subgraphs()` iteram em
ordem de criação. Os quatro recomeçam a cada vez que são iterados. A visão é
viva: as contagens e iterações mostram o grafo como ele está no momento da
leitura.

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

- `index`: o lugar do nó em `nodes()`, a partir de 0; é isto, e não `name`, a sua
  identidade.
- `name`: o nome como texto; `htmlName` é true se ele foi escrito como `<...>`.
- `attributes()`: seus próprios atributos e os valores padrão de `node [...]` em
  vigor quando ele foi criado. Um que nunca foi definido está ausente; um
  definido como `""` é `""`.
- `position()`: o começo de `pos`, em pontos com y apontando para cima, ou `null`
  se não há `pos` ou se ele não começa com dois números finitos.

### `EdgeView`

```ts
interface EdgeView {
  readonly index: number;
  readonly tail: number;
  readonly head: number;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: o lugar da aresta em `edges()`, a partir de 0.
- `tail` / `head`: o `NodeView.index` do nó de onde a aresta parte e do nó aonde
  ela chega.
- `attributes()`: seus próprios atributos e os valores padrão de `edge [...]` em
  vigor quando ela foi criada, pelas mesmas regras dos de um nó.

### `SubgraphView`

```ts
interface SubgraphView {
  readonly index: number;
  readonly name: string;
  readonly parent: number | null;
  attributes(): Iterable<AttributeView>;
}
```

- `index`: o lugar do subgrafo em `subgraphs()`, a partir de 0; é isto, e não
  `name`, a sua identidade.
- `name`: o nome como texto. Um escrito sem nome tem o nome que o graphviz lhe
  dá, `%` e um número.
- `parent`: o `SubgraphView.index` do subgrafo que contém este, ou `null` se é o
  próprio grafo que o contém.
- `attributes()`: apenas o que foi definido neste subgrafo. Um valor que ele
  copiou do grafo ao redor está ausente.

### `AttributeView`

```ts
interface AttributeView {
  readonly key: string;
  readonly value: string;
  readonly html: boolean;
}
```

`value` é o texto; para uma string HTML, a marcação entre `<` e `>`. `html` é
true se o valor foi escrito como `<...>`: ele vem do arquivo, então mostre-o como
texto e nunca o insira em uma página como marcação.

## Snapshot de geometria (`getLayout`)

::: tip Quadro de coordenadas
As coordenadas nativas do graphviz têm y para cima (origem no canto inferior
esquerdo). `getLayout` usa `yAxis: 'down'` como padrão (origem no canto superior
esquerdo, convenção de tela) e inverte toda coordenada y; passe
`{ yAxis: 'up' }` para obter as coordenadas nativas do graphviz. Passo a passo
completo: [Ler a geometria calculada](/pt-br/guide/geometry).
:::

### `YAxis` / `GeometryOptions`

```ts
type YAxis = 'up' | 'down';
type GeometryOptions = { yAxis?: YAxis };
```

Opções de `getLayout`. Padrão `yAxis: 'down'`.

### `LayoutSnapshot`

```ts
interface LayoutSnapshot {
  bounds: BoundsGeometry;
  nodes: NodeGeometry[];
  edges: EdgeGeometry[];
  clusters: ClusterGeometry[];
}
```

Snapshot simples e serializável em JSON da geometria calculada de um grafo,
devolvido por `getLayout(g, opts?)`. `clusters` lista todo subgrafo cluster de
forma recursiva (clusters aninhados recebem, cada um, a sua própria entrada); a
lista fica vazia para grafos sem clusters.

### `BoundsGeometry`

```ts
interface BoundsGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}
```

Caixa delimitadora geral, em pontos. Com `yAxis: 'down'`, `x`/`y` são
normalizados para `(0, 0)`. Com `yAxis: 'up'`, `x`/`y` são o canto inferior
esquerdo bruto da caixa delimitadora do grafo.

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

Geometria por nó. `x`/`y` são o centro do nó. `width`/`height` estão em
**pontos** — o modelo os armazena em polegadas (`ND_width`/`ND_height`);
`getLayout` multiplica por 72 antes de devolver.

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

Geometria por aresta. `points` concatena, em ordem, todos os pontos de controle
de Bézier da spline roteada (vazio se a aresta não tem spline roteada). `label`
só está presente quando a aresta tem um rótulo central.

`tailLabel` e `headLabel` são as posições dos rótulos de porta
`taillabel`/`headlabel`. Cada um só está presente depois que o layout o
posicionou — a mesma condição em que `render()` emite o seu `<text>` — de modo
que um rótulo de porta que não pôde ser posicionado (uma aresta sem spline
roteada, por exemplo) é reportado como ausente, e não como um rótulo na origem.

`xlabel` é a posição do rótulo externo `xlabel`. Ao contrário de `label`, ela é
escolhida pela busca de posicionamento por forças do graphviz entre posições
candidatas ao redor da aresta, então não pode ser derivada de `label` nem do
ponto médio da spline. Ela tem a mesma regra de "apenas se posicionado": um
xlabel declarado que a busca não conseguiu encaixar é reportado como ausente,
exatamente como `render()` se recusa a desenhá-lo.

`sp` e `ep` são os pontos de fixação da seta nas extremidades tail e head. Quando
uma extremidade tem uma seta, a spline é encurtada para deixar espaço para ela e
a seta se estende do ponto de controle terminal até este ponto — de modo que um
consumidor que desenha as próprias pontas de seta lê a ponta aqui, em vez de
extrapolar uma. Cada um só está presente quando aquela extremidade de fato tem
uma seta; assim, uma aresta simples `digraph { a -> b }` reporta `ep` e nenhum
`sp`, e `arrowhead=none` não reporta nenhum dos dois.

Estes são os pontos de fixação na fronteira do nó. O renderizador do próprio
graphviz recua o polígono da seta que ele desenha a partir deles por uma
quantidade que depende da espessura da linha (penwidth), então `ep` é o ponto
*até* o qual se desenha uma seta, e não uma cópia da ponta renderizada.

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

Caixa delimitadora por cluster. `name` é o nome do subgrafo cluster (por
exemplo, `cluster6`); clusters aninhados codificam a hierarquia no nome, então
nenhum vínculo explícito com o pai é exposto. Segue a mesma convenção de quadro
de `BoundsGeometry`.

`label` é o posicionamento do título do cluster, presente apenas quando o
cluster declara um. Seus `x`/`y` são o **centro** do espaço do rótulo — como em
`EdgeGeometry.label`, e não o canto da caixa `x`/`y` acima — e `width`/`height`
são o tamanho medido do texto, de modo que a caixa do rótulo é
`[x - width/2, x + width/2] × [y - height/2, y + height/2]` e sempre fica dentro
da caixa do cluster. Observe que este é o *centro* do rótulo, enquanto o
`<text>` que `render()` emite carrega a linha de base, que fica mais abaixo.

## Renderização (`@knowvah/dot-engine/render`)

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

União fechada dos formatos aceitos por `render(g, format, opts?)`. Veja
[Renderizar para outros formatos](/pt-br/guide/render-formats).

### `RenderOptions`

```ts
interface RenderOptions {
  engine?: EngineName;
  yInvert?: boolean;
  inlineImages?: boolean;
  nop?: 1 | 2 | 3;
}
```

Opções de `render`. `engine` tem como padrão `'dot'`. `inlineImages` (novo) tem
como padrão `false`; quando `true`, o emissor de SVG incorpora imagens externas
(`image=`/HTML `<IMG>`) como URIs `data:` consultando o resolver registrado por
`setImageResolver` — uma falha do resolver ou a ausência de registro recai na
passagem direta de `src`. Não tem efeito em formatos que não sejam SVG. Veja
[Trabalhar com imagens](/pt-br/guide/images).

`yInvert` é `false` por padrão; quando `true`, os formatos `dot`, `xdot`, `json`
e `plain` contam y a partir do topo do desenho, como faz `dot -y`. `svg`,
`cmapx` e `imap` sempre fazem isso e não mudam.

`nop` desenha um grafo que já tem posições, como faz `neato -n`. Só o mecanismo
`neato` a lê. `1` mantém as posições dos nós, `2` também as das arestas, e `3`
recorta essas arestas novamente nos nós. Um nó sem posição gera `RENDER_ERROR`.
Os mecanismos `nop` e `nop2` fazem o mesmo que `1` e `2`.

::: warning `yAxis` não é um campo de `RenderOptions`
`yAxis` pertence a `getLayout`. `render` escreve em seus formatos de texto
coordenadas nativas com y para cima, a menos que você defina `yInvert`.
:::

### Renderização (assíncrona): `AsyncRenderResult` / `AsyncSvgResult` / `RenderSvgIntoResult`

```ts
interface AsyncRenderResult {
  output: string;
  fontIssues: FontIssue[];
}
```

Aquilo em que `renderAsync` se resolve: a saída `output` no formato solicitado e
as variantes de fonte web que falharam ou excederam o tempo limite
(`fontIssues`, vazio quando todas carregaram). Problemas de fonte nunca rejeitam.

```ts
interface AsyncSvgResult {
  svg: string;
  fontIssues: FontIssue[];
}
```

Aquilo em que `renderSvgAsync` se resolve: o mesmo, com a saída chamada `svg`.

```ts
interface RenderSvgIntoResult {
  element: SVGSVGElement;
  fontIssues: FontIssue[];
}
```

Aquilo em que `renderSvgInto` se resolve: o elemento `<svg>` raiz que ele inseriu
na página e os problemas de fonte.

### Renderização (assíncrona): `AsyncImageSize` / `AsyncImageBytes`

```ts
type AsyncImageSize = { w: number; h: number } | null;
```

Aquilo em que `AsyncRenderOptions.imageSizer` se resolve: o tamanho intrínseco de
uma imagem em pixels, ou `null` quando não há resultado (assim como um throw ou
uma rejeição).

```ts
type AsyncImageBytes = { bytes: Uint8Array; mime?: string } | Uint8Array | null;
```

Aquilo em que `AsyncRenderOptions.imageResolver` se resolve: os bytes da imagem
(com um tipo MIME opcional; caso contrário, inferido da extensão do arquivo), ou
`null` quando não há resultado. Consultado apenas quando `inlineImages` é `true`.

### `DrawOpsOptions`

```ts
interface DrawOpsOptions {
  engine?: EngineName;
}
```

Opções de `getDrawOps`. `engine` tem como padrão `'dot'`.

### `Xdot`

```ts
interface Xdot {
  ops: XdotOp[];
  flags: number;
}
```

Resultado analisado de um fluxo de atributo xdot: o array decodificado de
operações de desenho mais uma máscara de bits de flags com o status da análise.
`getDrawOps` devolve apenas o `XdotOp[]` achatado, reunindo todos os atributos
de desenho do grafo, na ordem de pintura (grafo → clusters, os externos antes
dos internos → nós → arestas) — veja [Renderização própria com
xdot](/pt-br/guide/xdot-drawops) para a tabela completa de tipos de operação e o
exemplo de canvas.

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

Uma única operação de desenho xdot decodificada, discriminada por `kind`. Cada
variante carrega uma propriedade de carga com o nome do seu formato — restrinja
por `kind` em um `switch` para acessá-la com segurança. As coordenadas estão em
pontos, no quadro nativo com y para cima (inverta para um canvas com y para
baixo — veja o guia indicado acima).

### `XdotColor`

```ts
type XdotColor =
  | { type: 'none'; clr: string }
  | { type: 'linear'; ling: XdotLinearGrad }
  | { type: 'radial'; ring: XdotRadialGrad };
```

Uma cor xdot de preenchimento/traço já resolvida: uma cor sólida ou um gradiente
linear/radial (`XdotLinearGrad`/`XdotRadialGrad`, abaixo).

### Tipos de carga `Xdot*`

As cargas de `XdotOp` e `XdotColor`, exportadas por `@knowvah/dot-engine/render`
e pela entrada raiz. Comprimentos e coordenadas são em pontos, com y para cima.

| Tipo | Campos | O que é |
|---|---|---|
| `XdotRect` | `x`, `y`, `w`, `h` | O centro e os semieixos de uma elipse, ou o canto inferior esquerdo, a largura e a altura de uma imagem |
| `XdotPolyline` | `pts` | Os pontos de um polígono, curva de Bézier ou polilinha: um array de `XdotPoint` |
| `XdotPoint` | `x`, `y`, `z` | Um ponto; `z` é sempre 0 |
| `XdotText` | `x`, `y`, `align`, `width`, `text` | Uma linha de texto; `x`, `y` está na linha de base, na extremidade esquerda, no centro ou na extremidade direita do texto, conforme `align` indica |
| `XdotAlign` | | `'left'`, `'center'` ou `'right'` |
| `XdotFont` | `size`, `name` | A fonte do texto que vem a seguir |
| `XdotImage` | `pos`, `name` | Uma imagem e o `XdotRect` que ela preenche. `name` é o caminho ou URL que o grafo informa: não confiável quando o código DOT também não é, então verifique-o antes de carregá-lo |
| `XdotLinearGrad` | `x0`, `y0`, `x1`, `y1`, `stops` | Um gradiente de um ponto a outro |
| `XdotRadialGrad` | `x0`, `y0`, `r0`, `x1`, `y1`, `r1`, `stops` | Um gradiente de um círculo a outro |
| `XdotColorStop` | `frac`, `color` | Uma entrada de `stops`: uma posição ao longo do gradiente, de 0 a 1, e a cor ali. `color`, assim como o `clr` de um `XdotColor`, é texto não verificado: um atributo `_draw_` no código DOT pode colocar qualquer coisa ali, então escape-o |

## Pacote raiz (`@knowvah/dot-engine`)

### `EngineName`

```ts
type BuiltinEngine =
  | 'dot' | 'neato' | 'fdp' | 'sfdp' | 'circo' | 'twopi' | 'osage' | 'patchwork'
  | 'nop' | 'nop1' | 'nop2';

type EngineName = BuiltinEngine | (string & {});
```

Um nome de mecanismo de layout. O registro é aberto (mecanismos personalizados
podem ser registrados em um `GvcContext`), então qualquer string é aceita;
`(string & {})` mantém o autocompletar do editor para os embutidos sem fechar o
conjunto. Veja [Mecanismos de layout](/pt-br/guide/engines).

### Tipos de `GvcContext`

O que um [`GvcContext`](/pt-br/guide/api#gvccontext-renderwithcontext) recebe:

| Tipo | O que é |
|---|---|
| `LayoutEngine` | Um mecanismo de layout para `register`: um nome `type`, `layout(g)` e `cleanup(g)` |
| `RendererPlugin` | Um formato de saída para `register`: um nome `type`, um `quality` e os métodos chamados para cada parte do desenho |
| `DebugOptions` | O `options.debug` do construtor: indicadores (flags) reservados para diagnósticos de layout. O contexto os armazena, mas nada os lê ainda, então definir um não tem efeito |
| `DebugRecord` | O que `DebugOptions.emit` receberia, restringido por `kind`. Nada envia um ainda |

Um `RendererPlugin` seu desenha ele mesmo a spline e as pontas de seta de uma
aresta, em `beginEdge`, a partir de `e.info`. Em seguida, a biblioteca envia os
rótulos da aresta por `textspan`, `mapLabel`, `attachmentPolyline`, `beginAnchor`
e `endAnchor`, e, para um rótulo no estilo HTML, também pelos métodos de forma,
`usershape` e `emitMapRect`, como faz para todo renderizador. Depois deles, ela
chama `endEdge`. Portanto, o que um plugin desenha em `endEdge` vem depois dos
rótulos.

A versão 2.21 e todas as anteriores a ela não enviavam os rótulos de uma aresta.
Um renderizador escrito para uma delas pode precisar de uma mudança:

- Se ele desenha os rótulos a partir de `e.info`, deve parar, ou cada rótulo
  aparece duas vezes.
- Se ele desenha a spline em `endEdge`, deve fazer isso em `beginEdge`, ou os
  rótulos vêm primeiro.
- Se ele abre um link em volta da aresta inteira, deve fechá-lo também em
  `beginEdge`, ou os links dos rótulos ficam aninhados nele.
- Se ele envolve um renderizador embutido: os renderizadores svg e de mapa agora
  desenham uma aresta em `beginEdge`, não em `endEdge`, então verifique onde o
  wrapper acrescenta a própria saída.

Não desenhe nada, preenchimento incluído, enquanto `job.obj.pen` for
`PenType.None`. A biblioteca retém o texto de um objeto assim, mas ainda chama os
métodos de forma.

Toda string que os métodos de um plugin recebem ou leem de `job` vem do código
DOT sem escape, inclusive cores e nomes de fontes, então escape-as para o formato
que você escreve.

Estes são os tipos que os métodos de um plugin recebem, ou alcançam por meio de
`job`. A entrada raiz os exporta, apenas como tipos:

| Tipo | O que é |
|---|---|
| `RenderJob` | Uma renderização: `write` acrescenta à saída, e `obj` é o estado do objeto que está sendo desenhado. Também guarda a caixa do grafo, as configurações de página e a camada. Uma classe, exportada apenas como tipo |
| `ObjState` | A caneta, o preenchimento, o texto do rótulo, os links e as dicas do objeto (`job.obj`). Enquanto a caixa, a borda ou o preenchimento de uma tabela ou célula HTML é desenhado, ele é em vez disso um estado de pintura compartilhado: `type` é `Node`, e ele não tem pai, rótulo nem link. A biblioteca o constrói; não escreva um você mesmo |
| `GVColor` | Uma cor, restringida por `type`: `'rgba'` (cada parte de 0 a 1), `'hsva'` (0 a 1), `'string'` (texto, normalmente um nome, não verificado) ou `'none'` |
| `TextSpan` | Uma linha de texto de rótulo com sua fonte, tamanho, cor e justificação, para `textspan`. `mathSvg` guarda o desenho se a linha for uma fórmula |
| `TextlabelT` | Um rótulo inteiro, para `mapLabel`: seu texto, fonte, posição e tamanho |

Os enums que esses tipos usam também são valores. Importe um para comparar com
ele, por exemplo `job.obj?.pen === PenType.None`:

| Enum | Membros | Onde é usado |
|---|---|---|
| `PenType` | `None` 0, `Dashed` 1, `Dotted` 2, `Solid` 3 | `ObjState.pen` |
| `FillType` | `None` 0, `Solid` 1, `Linear` 2, `Radial` 3 | `ObjState.fill` |
| `ObjType` | `RootGraph` 0, `Cluster` 1, `Node` 2, `Edge` 3 | `ObjState.type` |
| `EmitState` | `GDraw` 0, `CDraw` 1, `TDraw` 2, `HDraw` 3, `GLabel` 4, `CLabel` 5, `TLabel` 6, `HLabel` 7, `NDraw` 8, `EDraw` 9, `NLabel` 10, `ELabel` 11 | `ObjState.emitState`: a parte que está sendo desenhada. A primeira letra é o grafo, um cluster, a ponta inicial (tail) ou final (head) de uma aresta, um nó ou uma aresta. `TDraw` e `HDraw` nunca ocorrem ali: um renderizador desenha ele mesmo as pontas de seta, durante `EDraw` |
| `MapShape` | `Rectangle` 0, `Circle` 1, `Polygon` 2 | `ObjState.urlMapShape` |
| `LabelType` | `Plain` 0, `Html` 1 | `RendererPlugin.beginLabel`, que nada chama ainda |

### `SvgParserLike`

A parte de `DOMParser` que `renderSvgInto` usa: `parseFromString(source,
'image/svg+xml')`, retornando um `Document`. Passe um como
`RenderSvgIntoOptions.domParser` quando a janela do documento não tiver
`DOMParser` (ou, para um documento sem janela, quando o escopo global não tiver).

Ele precisa informar marcação ruim como o `DOMParser` faz, com um elemento
`parsererror` no resultado, ou lançar um erro; caso contrário, um documento
parcial é inserido. A análise também não pode executar nenhum script nem carregar
nenhum recurso, porque o limpador embutido trabalha sobre o documento analisado.

### `ImageSizer`

```ts
type ImageSizer = (src: string) => { w: number; h: number } | null;

function setImageSizer(sizer: ImageSizer | null): void;
```

Registra um callback que devolve as dimensões intrínsecas de uma imagem externa
referenciada por `image=` ou por uma célula HTML `<IMG>`, para o dimensionamento
do layout. Retorne `null` quando o tamanho for desconhecido (corresponde ao
comportamento do C para imagem ausente — uma célula de tamanho zero mais um
aviso). Passe `null` a `setImageSizer` para limpar um sizer definido
anteriormente. Veja [Uso no navegador](/pt-br/guide/browser).

### `ImageResolver`

```ts
type ImageResolver = (
  src: string,
) => { bytes: Uint8Array; mime?: string } | Uint8Array | null;

function setImageResolver(fn: ImageResolver | null): void;
```

Registra um callback que devolve os bytes brutos de uma imagem externa,
consultado quando `RenderOptions.inlineImages` é `true`. Um retorno de
`Uint8Array` simples infere o tipo MIME a partir da extensão do arquivo de
`src`. `null` (vindo do resolver, ou sem resolver registrado) recai na passagem
direta de `src`. Veja [Trabalhar com imagens](/pt-br/guide/images).

### `AgUserErrF`

```ts
type AgUserErrF = (message: string) => number | void;

function agseterrf(fn: AgUserErrF | null): AgUserErrF | null;
```

Recebe as mensagens de aviso e de erro do Graphviz no lugar do console, nos
pedaços que o Graphviz nativo escreve no stderr. O valor de retorno é ignorado.
`agseterrf` retorna a função anterior; `null` restaura o console. Veja
[`agseterrf`](/pt-br/guide/api#agseterrf).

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

Medição de texto plugável, instalada por `setTextMeasurer` (três embutidos são
distribuídos: `EstimateTextMeasurer`, `LutTextMeasurer`, `CanvasTextMeasurer`).
`yoffsetCenterline`/`yoffsetLayout` são métricas verticais opcionais (linha de
base→linha central, linha de base→ascendente); omita-as para recair nos padrões
calibrados pelo pango. Veja [Medição de texto](/pt-br/guide/text-measurement).

```ts
interface TextVariantFlags {
  readonly bold?: boolean;
  readonly italic?: boolean;
}
```

A variante de fonte em que um rótulo é medido, como o `textfont_t.flags` do
graphviz a carrega; um campo ausente significa sem negrito, sem itálico.

### `RenderResult` e erros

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

`tryRenderSvg(dotSource, engine)` é a contrapartida em estilo de resultado de
`renderSvg`: ela devolve `{ svg }` em caso de sucesso ou `{ errors: [one] }` na
primeira falha, em vez de lançar. Ela retorna para qualquer entrada DOT e só
lança para argumentos inválidos. As entradas de `errors` são dados simples, sem
`cause` e sem stack.

`expected` lista o que o parser teria aceitado na posição do erro.
`GvExpectation` é um apelido (alias) do próprio `Expectation` do parser, uma
união discriminada por `type`; os dois nomes são exportados. Também o são os seus
membros e os tipos que eles usam:

| Tipo | `type` | Outros campos |
|---|---|---|
| `LiteralExpectation` | `'literal'` | `text`: o texto exato; `ignoreCase`: se maiúsculas e minúsculas importam |
| `ClassExpectation` | `'class'` | `parts`: os caracteres, como `ClassParts`; `inverted`: qualquer caractere menos esses; `ignoreCase` |
| `AnyExpectation` | `'any'` | Nenhum: qualquer caractere |
| `EndExpectation` | `'end'` | Nenhum: o fim da entrada |
| `OtherExpectation` | `'other'` | `description`: o nome de uma regra da gramática |

`ClassParts` é um array cujos itens são caracteres únicos ou `ClassRange`s; um
`ClassRange` é um par, o primeiro e o último caractere de um intervalo.

Todo erro do dot-engine lançado estende o `DotEngineError` abstrato e implementa
`GvError`:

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

`renderSvg` lança `ParseError` para código-fonte DOT inválido, `RenderError` para
falhas nas etapas de layout/renderização e `InternalError` para um bug do
dot-engine. Erros do chamador lançam um `TypeError` / `RangeError` / `Error`
padrão cujo `code` é um `UsageErrorCode` (`'ERR_INVALID_ARG_TYPE' |
'ERR_INVALID_ARG_VALUE' | 'ERR_OUT_OF_RANGE' | 'ERR_INVALID_STATE'`); esses não
são `GvError`s. Chamadores que querem erros estruturados sem `try`/`catch` devem
usar `tryRenderSvg`. Veja [Erros e exceções](/pt-br/guide/errors) para cada
código.

`DotEngineErrorOptions` é o tipo das `options` que os construtores de
`DotEngineError`, `RenderError` e `InternalError` recebem: o `ErrorOptions` padrão
(`cause`) mais `context`.

## Compatibilidade dos tipos

O pacote segue o semver, e estas regras dizem o que conta como mudança
incompatível em um tipo exportado. Uma mudança incompatível exige uma versão
principal.

- **Exportações.** Remover ou renomear uma exportação é uma mudança incompatível.
- **Campos.** Renomear, excluir ou mudar o tipo de um campo de um tipo exportado
  é incompatível. Acrescentar um não é: um campo novo tem um valor padrão
  sensato, então o código existente continua funcionando.
- **Interfaces que você implementa** (`RendererPlugin`, `LayoutEngine`,
  `SvgParserLike`). Um novo membro obrigatório ou um parâmetro alterado é
  incompatível. Membros novos são opcionais, com um padrão sensato quando
  ausentes.

<!-- Code review: these rules do not say whether a change to which methods are
called, or in what order, is breaking. Revisit if the maintainer rules on it
(ADR-0007, amendment of 2026-12-24). -->

## Relações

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

## Qual tipo vem de qual chamada

| Chamada | Devolve |
|---|---|
| `createGraph(opts?)` | `GvGraphBuilder` |
| `builder.addNode(name, attrs?)` | `GvNode` |
| `builder.addEdge(tail, head, attrs?)` | `GvEdge` |
| `builder.addSubgraph(name, attrs?)` | `GvGraphBuilder` (aninhado) |
| `parse(dotSource)` | `Graph` |
| `readGraph(g)` | `GraphReader` (`nodes()` → `NodeView`, `edges()` → `EdgeView`, `subgraphs()` → `SubgraphView`, `attributes()` → `AttributeView`) |
| `render(g, format, opts?)` | `string` |
| `getLayout(g, opts?)` | `LayoutSnapshot` |
| `getDrawOps(g, opts?)` | `XdotOp[]` |
| `renderSvg(dotSource, engine)` | `string` (lança `DotEngineError`, ou um `TypeError` de uso) |
| `tryRenderSvg(dotSource, engine)` | `RenderResult` |

Para cada campo de cada tipo acima — inclusive os que esta página resume — veja
a [referência TypeDoc](/reference/) gerada. Para o aprofundamento sobre o quadro
de coordenadas (com exemplos completos), veja
[Ler a geometria calculada](/pt-br/guide/geometry).
