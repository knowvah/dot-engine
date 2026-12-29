---
sourceHash: 2201f4c2c8d9f8d2f92bf54a51ad59839f7bac47ac1f3f2fe4c9b91c404852a4
---

<!-- SPDX-License-Identifier: EPL-2.0 -->

# Divergências conhecidas em relação ao Graphviz em C {#known-divergences-from-c-graphviz}

O @knowvah/dot-engine busca a maior fidelidade possível à implementação canônica
em C. O código-fonte em C é a especificação; uma diferença não listada é
tratada como defeito, não como comportamento aceito.

> **O que “corresponder” significa aqui.** O veredito de paridade do corpus
> chamado `conformant` é uma **tolerância determinística estreita**, *não* a
> igualdade literal, byte a byte, do SVG: as coordenadas numéricas e os caminhos devem
> concordar dentro de **±0.01**, e todo o conteúdo não numérico (tags, cores,
> texto) deve ser exatamente igual
> (`compareSvg(…, 'deterministic')`). Ao longo deste documento, “corresponder” e
> “conformante” referem-se a esse veredito de tolerância. Definição completa:
> [Conformidade](./conformance.md).

Quando a saída *de fato* difere, ela se enquadra em exatamente uma de quatro classes:

1. **Deltas aceitos** — diferenças que investigamos, entendemos até a causa
   raiz e **escolhemos deliberadamente não tornar conformantes**. Cada uma é limitada,
   caracterizada e justificada abaixo. Elas não são bugs e não serão
   “corrigidas” sem um motivo específico, definido separadamente.
2. **Cauda longa rastreada** — lacunas conhecidas que *serão* fechadas, cada uma com uma
   correção fixada no oráculo. Elas ficam, com contagens atuais, em
   [`test/corpus/PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md).
3. **Não objetivos** — limites de escopo intencionais (formatos e mecânicas que nunca
   nos propusemos a reproduzir).
4. **Correções upstream incorporadas (série U)** — um defeito upstream no oráculo que
   corrigimos e registramos como merge request do graphviz. O build do oráculo leva
   a correção como patch, de modo que o port e o oráculo concordam. Veja
   [Correções upstream incorporadas](#u-series).

Os registros autoritativos, atualizados continuamente, são
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md)
(painel de paridade por entrada em relação ao `dot` nativo) e
[`plans/port-catalog/README.md`](https://github.com/knowvah/dot-engine/blob/main/plans/port-catalog/README.md)
(inventário do status do port em nível de algoritmo).

A fonte da verdade **legível por máquina** sobre quais grafos são *aceitos* (classe 1
abaixo) é
[`test/corpus/accepted-divergences.json`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/accepted-divergences.json).
As ferramentas o cruzam no momento do relatório: o `PARITY-dot.md` separa os **deltas aceitos**
do backlog **rastreado**, e o portão de regras obtém sua lista de permissões a partir dele. As
seções em prosa abaixo explicam cada entrada (A1 está ativa; A2, A3, A6b e A8 estão encerradas e
mantidas como histórico; A10 não tem entrada ativa desde que o graphviz 16.1.3 tirou seus ids dos percursos). Dois
testes de CI impedem que esta lista apodreça em silêncio: `accepted-divergences.test.ts` garante que todo grafo
aceito ainda diverge, e `registry-staleness.test.ts` falha quando uma entrada de um registro por mecanismo
deixa de corresponder à sua linha de varredura registrada.

---

## Deltas aceitos (deliberadamente não os tornamos conformantes) {#accepted-deltas-we-deliberately-do-not-make-conformant}

Aceitamos um delta — em vez de perseguir a paridade byte a byte — somente quando **todas** as
condições a seguir são atendidas:

- A causa raiz é uma **restrição de portabilidade** (algo que o ambiente de execução
  JavaScript/navegador não consegue reproduzir exatamente), não um erro de lógica no port.
- A diferença é **imperceptível** e comprovadamente **limitada**.
- Uma correção teria **custo e raio de impacto desproporcionais** em relação à
  recompensa (tipicamente: tocaria uma primitiva compartilhada usada por centenas de
  grafos já conformantes, arriscando regressões por um ganho de uma fração de pixel).

Quando aceitamos um delta, nós o caracterizamos aqui para que quem consome nunca seja surpreendido.
Os grafos afetados por um delta aceito são validados contra um critério **estrutural /
de tolerância** em vez de um critério de bytes.

### A1. Determinismo de ponto flutuante (mecanismos baseados em forças) {#a1-floating-point-determinism-force-directed-engines}

**Afetados:** `neato`, `fdp`, `sfdp`, `circo`, `twopi`, `osage` (os mecanismos iterativos,
de modelo de molas). O *layout* do mecanismo `dot` **não** é afetado por esse
determinismo de modelo iterativo; os antigos deltas de ponto flutuante
no roteamento de splines do `dot` (A3, A8) estão encerrados e mantidos abaixo como histórico.

> **Escopo, historicamente uma ressalva não medida — agora parcialmente medida.** A
> **pesquisa SVG principal do mecanismo dot** (`test/corpus/survey.ts`) ainda é
> **somente dot**: o oráculo nativo roda sob `GVBINDIR=/tmp/ghl1613-carried`, que cria
> links simbólicos **apenas** para os plugins `core` + `dot_layout`
> (`test/corpus/gen-headless-gvbindir.sh` percorre exatamente `core dot_layout`
> — nenhum plugin de layout `neato`/`fdp`/`circo`/`twopi`/`osage`/`sfdp` está presente),
> e tanto o oráculo quanto o port são invocados com o mecanismo `dot`. Assim, ids do corpus
> como `*_neato` / `*_circo` / `root_twopi` são *nomes de arquivo* dispostos com
> `dot` nessa pesquisa, não com o seu mecanismo nativo, e A1 corresponde a **zero**
> grafos ali — não porque os mecanismos tenham se mostrado conformantes, mas porque
> aquela pesquisa em particular nunca os exercita.
>
> **Mas os seis mecanismos de A1 agora têm sua própria pesquisa com o mecanismo nativo**, via
> `test/corpus/engine-walk.ts` + `parity-report.ts` (independente de `GVBINDIR` —
> cada um executa `dot -K <engine> -Txdot` diretamente), em dois níveis diferentes de
> rigor documentados separadamente abaixo: `circo`/`twopi`/`osage` rodam com a mesma
> tolerância **determinística de ±0.01** da pesquisa do dot, com triagem de causa raiz por id
> (“Aceitação na trilha de mecanismo” abaixo); `neato`/`fdp`/`sfdp` rodam com uma
> tolerância de **caracterização de ±0.5** mais frouxa, com atribuição por id
> (“Caracterização dos mecanismos iterativos” abaixo). Números atuais entre mecanismos:
> [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md).

**Caracterização.** Esses mecanismos executam layouts numéricos iterativos cujos resultados
dependem do arredondamento de ponto flutuante — especificamente multiplicação-adição fundida (FMA) e
`Math.pow`, que podem diferir entre mecanismos JavaScript e arquiteturas de CPU. O
port acompanha a ordem das operações do C sempre que possível (`src/common/fma.ts`,
`src/common/arm-pow.ts`) — por exemplo, o `sfdp` se fixa em ~6 dígitos significativos em relação ao
oráculo nativo, com um PRNG equivalente e `fma` — mas a reprodução exata, com coordenadas
idênticas, **não é garantida entre plataformas**. A topologia é preservada; a
divergência potencial está nas coordenadas finas dos nós.

**Por que aceito.** Esta é uma restrição rígida de executar em JS, não uma escolha de projeto
— da mesma família que as sensibilidades de `hypot`/FMA de A3/A8 (desde então encerradas). Não há como garantir
resultados transcendentes/FMA idênticos bit a bit em todos os ambientes de execução visados, de modo que um critério
de bytes seria impossível de testar, e não apenas caro. **Avaliar A1** (em vez de
apenas ressalvá-lo) exigiu uma trilha de paridade separada com o mecanismo nativo — construída
em 2026-07-11 como `test/corpus/engine-walk.ts` + `parity-report.ts`, examinando cada
entrada sob o seu próprio mecanismo em vez de `dot`. O teto honesto desse trabalho é
**estreitar** A1 para “nenhuma divergência ativa na plataforma de referência”, nunca
eliminar a ressalva entre plataformas; os resultados até agora (abaixo) respeitam esse
teto: `circo`/`twopi`/`osage` fizeram emergir e tiveram a causa raiz identificada em um punhado
de instâncias genuínas de A1/A9, e `neato`/`fdp`/`sfdp` agora estão em 100/98.6/69.4%
dentro de 0.5pt do nativo no universo de 955 itens (graphviz 16.1.3), o que significa que a aritmética
portada (`fma.ts`, `arm-pow.ts`, PRNG equivalente) se sustenta na maioria dos grafos —
e todo id divergente do universo de 955 itens é atribuído individualmente por injeção (deriva do solver
vs. defeito do port) em vez de ser deixado como deriva sem triagem. Veja a caracterização dos mecanismos iterativos abaixo.

**Aceitação na trilha de mecanismo: família de setas do twopi.** <a id="a1-twopi-arrows-family"></a>
O bloco de citação acima descreve a pesquisa SVG do mecanismo dot, na qual A1 corresponde a zero
grafos; a **trilha xdot de mecanismo** separada do `twopi` (`parity-twopi.json`, oráculo nativo
`dot -K twopi -Txdot`, `test/corpus/engine-walk.ts`) *de fato* roda sob o seu
mecanismo nativo e faz emergir uma instância concreta e verificada de A1 em 9 ids do corpus:
`graphs-arrows`, `graphs-newarrows`, `graphs-arrowsize`, `linux.x86-arrows_dot`,
`macosx-arrows_dot`, `nshare-arrows_dot`, `share-newarrows`, `windows-newarrows`
e (adicionado em 2026-07-28, novo no universo de 905 itens) o irmão de directed/
`tree-graphs-directed-oldarrows` — cada um divergindo em uma única aresta dominante
(`Z->I` ou `i->Z`; 12–64 diferenças de operações de desenho). A injeção A/B (diário de decisões, 2026-07-10, entrada “injection A/B verdicts:
twopi arrows family EXONERATED...”) provou o mecanismo diretamente:
despejar o `ND_pos` de entrada do `spline_edges` nativo e injetá-lo no
`splineEdgesShifted` do port produz uma saída **totalmente conformante** em
`graphs-arrows` (`Z->I` torna-se idêntica byte a byte à do oráculo, mesma
spline de 7/14 pontos) — portanto a divergência é 100% deriva de posição de nós
pré-roteamento vinda do solver de remoção de sobreposição PRISM do `twopi`, e o
roteamento/emissão de splines do port está exonerado. O sintoma visível em 6 dos 8 ids
é uma inversão da contagem de pontos da bézier (`unfilled_bezier[ptCount]: 8 vs 14`): a
contagem de peças ajustadas do `Proutespline` é sensível a de que lado do limite de
um obstáculo a posição de nó deslocada cai, de modo que uma diferença de posição
abaixo de 1 ULP, a jusante da solução iterativa do PRISM, inverte a contagem de segmentos da spline ajustada (os outros 2 ids,
`graphs-arrowsize`/`nshare-arrows_dot`, mostram a mesma deriva como um delta menor
apenas de posição, sem inversão da contagem de peças). Aceito no nível da
trilha de mecanismo via `test/corpus/accepted-divergences-engines.json`, cruzado com
`PARITY-twopi.md` pelo `parity-report.ts` — o mesmo cruzamento que o `accepted.ts` faz
para o `PARITY-dot.md` da trilha dot. Os nove ids agora indicam `oracle-nondeterministic`
na trilha xdot do twopi, porque o próprio nativo varia neles: veja o parágrafo da decisão
abaixo.

A análise de causa raiz de `oldarrows` (2026-07-28) identificou o ponto exato da inversão
do sintoma de contagem de pontos da família. Seu leque `i`–`Z`–`I` é colinear em um diâmetro do anel, e
o `intersect()` do `directVis` do pathplan bloqueia uma linha de visada quando um vértice de obstáculo
está “sobre” o segmento — onde a tolerância de colinearidade de 1e-4 do `wind()`
faz até um nó a 270pt do segmento contar como colinear, e o
`inBetween()` (que presume colinearidade) então degenera para testar apenas a
**projeção em x**: o vértice bloqueia se e somente se o seu x cair estritamente dentro do
intervalo de largura de 1 ULP entre as coordenadas x das duas extremidades. Qual das duas
arestas radiais espelhadas se curva depende, portanto, da ordenação no último ULP de
três valores x nominalmente iguais vindos da solução do PRISM — o C curva `Z->I`
(o vértice de eixo do nó `i` cai dentro do seu intervalo), o port curva `i->Z`
(o vértice do nó `I` cai dentro do seu próprio). Replicar o `directVis` offline no
conjunto de obstáculos despejado de cada lado reproduz exatamente a decisão de cada lado,
e injetar o `ND_pos` pré-roteamento do oráculo no port resulta em 0 diferenças
(`attribution-twopi.json`) — roteamento e emissão são fiéis byte a byte.

**O nativo repete essas arestas desde [U13](#u13) (2026-12-26).** Antes disso, o nativo
desenhava `Z->I` e `i->Z` de duas ou três maneiras de uma execução para outra, porque o GTS
ordena as arestas por endereço de alocação e a remoção de sobreposição do twopi triangula por
`lib/neatogen/overlap.c:call_tri`. Por isso os nove ids indicam `oracle-nondeterministic`
na trilha xdot do twopi, cinco deles por uma fixação (*pin*) em
`test/corpus/oracle-nondeterministic.json`
([#391](https://github.com/knowvah/dot-engine/issues/391)). Agora 40 de 40 execuções dão uma
única saída para cada id. O port desenha `i->Z` como o nativo desde #336, e roteia `Z->I`
onde o nativo a desenha reta: 10, 20 ou 36 diferenças de operações de desenho, todas nessa
aresta. Injetar as posições pré-roteamento do nativo dá 0 diferenças em todos os nove
(`attribution-twopi.json`), de modo que o mecanismo acima ainda vale; mudaram apenas a aresta
que difere e o lado que a curva. As fixações foram removidas, e as nove entradas em
`accepted-divergences-engines.json` aceitam as linhas.

**Fixações (*pins*).** A lista de fixações está vazia. Uma fixação marca uma linha cuja saída
nativa varia de um jeito que os três sorteios extras do percurso muitas vezes não apanham; o
comentário do arquivo diz como medir uma. O registro que o próprio percurso faz desses sorteios
é mantido por build nativo (`oracle-env.ts:oracleBuildSig`), porque um patch incorporado pode
acabar com a variação.

<a id="a1-fdp-b143-json"></a>`graphs-b143` no `json` do fdp também estava fixado: o nativo
dava dois conjuntos de posições de rótulos de aresta. Ele dá um só desde [U13](#u13) (40 de 40
execuções), e o port é igual a ele.

`1855` é a variante **espelhada** radial/estrela do mesmo mecanismo de ponto flutuante do PRISM
pré-roteamento (aceita em 2026-07-11): suas 31 folhas são exatamente cocirculares, de modo que o
layout em estrela é simétrico por reflexão e a remoção de sobreposição do PRISM repousa em um
equilíbrio instável por simetria; uma diferença de 1 ULP entre o `cos`/`sin` do V8 e o da libm em 5
ângulos de folhas no `setAbsolutePos` do `circleLayout` seleciona a bacia espelhada oposta,
e todo o layout radial termina como o espelho exato, no eixo x, do
do oráculo (deslocamento máximo de nó de 6.04pt, bb preservada). A injeção A/B provou
as duas direções: alimentar o PRISM do port com as posições exatas do `circleLayout` do C reproduz o oráculo nó a nó (3e-14), e restaurar apenas as 5
posições de folhas divergentes em 1 ULP inverte todo o layout de volta para o espelho
do port. Análise de causa raiz completa: `.agent-notes/twopi-radial-drift-rca.md` (diário de decisões
2026-07-11).

A mesma estrela divergia na trilha `circo` (aceito em 2026-10-16, 599 diferenças
de operações de desenho, no máximo 0.71pt) até [U13](#u13), e passa desde então: a
triangulação não depende mais de endereços de alocação. Segue o registro. O port reproduz a
contração FMA e a ordem de avaliação do clang em `circpos.c`, de modo que 31 das 32 posições
que entram no PRISM são exatas bit a bit. A última difere em 1 ULP, porque o V8 e a
libm da Apple arredondam `cos`/`sin` de forma diferente em três ângulos de
filhos em `positionChildren`. A triangulação de Delaunay do PRISM então inverte
uma diagonal quase cocircular no eixo de simetria. Injeção A/B: com os valores
nativos de `cos`/`sin`, o port coincide com o oráculo. Com os valores do V8, o
build nativo produz o layout do oráculo em 22 de 30 execuções e o do port nas
outras 8, porque o GTS ordena suas arestas pelo endereço de alocação.

**Caracterização dos mecanismos iterativos: neato/fdp/sfdp.** <a id="a1-iterative-characterization"></a>
Diferentemente das trilhas de mecanismo `circo`/`twopi`/`osage` acima, mantidas em ±0.01,
`neato`/`fdp`/`sfdp` são comparados a ±0.5pt, e cada um dos seus ids divergentes está atribuído,
como descrito abaixo — o `engine-walk.ts` registra um campo `tolerance: 0.5`
para esses três e o `parity-report.ts` os apresenta em uma seção separada,
“Iterative engines (±0.5 characterization)”, do
[`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md),
explicitamente **não** comparável às taxas de aprovação determinísticas de ±0.01 em outras partes
deste documento. Contagens atuais contra o graphviz 16.1.3 (universo de 955 itens; a % de aprovação deixa de fora
entradas que o oráculo C não consegue renderizar e entradas cuja saída nativa varia de execução
para execução, conforme [Conformidade](./conformance.md)):

| mecanismo | examinados | dentro de ±0.5pt | não conformantes | erro do port / timeout | erro do oráculo | oráculo não determinístico |
|---|---:|---:|---:|---:|---:|---:|
| `neato` | 955 | 954 (100%) | 0 | 0 | 1 | 0 |
| `fdp`   | 955 | 936 (98.6%) | 13 | 0 | 6 | 0 |
| `sfdp`  | 955 | 663 (69.4%) | 292 | 0 | 0 | 0 |

Nenhuma entrada é mais não determinística. A saída do nativo variava de execução para execução
até o graphviz triangular sem o GTS ([U13](#u13)). `share-b51` e `graphs-b143` no `fdp`, e
`linux.x86-neatosplines_neato1` no `sfdp`, agora indicam o mesmo em todo sorteio, e passam.
`2620` e `windows-proc3d` no `fdp` também (40 de 40 execuções, 2026-12-26), e divergem por
deriva do solver. `1879` no `fdp` (`splines=compound`) era um erro do port até o roteamento de
arestas que evita clusters ser portado
([#354](https://github.com/knowvah/dot-engine/issues/354)); agora diverge somente por deriva do
solver. Quatro dos seis erros do oráculo do `fdp` são a
[renderização ignorada](#render-skip-16-1-2) no próprio `fdp`.

(O universo encolheu de 957 para 955 em 2026-12-25: `2783` e `2784` saíram dos percursos
desses mecanismos, do `circo` e do `twopi`
([A10](#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines)).)

(O fdp nativo travava e encerrava em `2239` e, em algumas execuções, em `2620`. O patch `0011`
([U8](#u8)) acaba com as duas falhas. `2239` agora renderiza do mesmo jeito sempre, e o port
difere somente por deriva do solver; o mesmo vale para `2620` desde [U13](#u13).)

(O universo cresceu de 942 para 957 com os percursos completos de 2026-12-16 a 12-18:
15 ids entraram no conjunto conformant do survey do `dot`, entre eles `2783` e `2784`.)

(O universo cresceu de 933 para 942 no graphviz 16.1.3 sem mudança no port. 11 ids entraram no conjunto conformant do survey do `dot`: `1367` (entrada fiel byte a byte, `678646ad`), os cinco ids da #314 cujas imagens o nativo agora encontra, e cinco entradas que a #298 admitiu. `2783` e `2784` saíram dele.)

(O universo cresceu de 898 para 933 no graphviz 16.1.2 sem mudança no port:
53 ids que correções anteriores do port já haviam tornado conformant entraram nas varreduras
quando o survey do `dot` foi executado de novo, e os 18 ids com renderização ignorada saíram.)

(A taxa de aprovação do `fdp` subiu de 77.5% porque a varredura anterior registrada
era anterior ao estado do port da missão anterior.
A taxa de aprovação do `neato` subiu de 90.5% quando os kernels de stress fundidos do
desassembly do 16.1 chegaram ao caminho kD de produção (continuações pós-16.1, parte 5,
T15): 83 ids que divergiam por deriva do solucionador agora passam, entre eles o resíduo
por id aceito anteriormente `2619_2`, cuja aceitação foi retirada; no graphviz 16.1.2 os dois ids do `neato` fora de ±0.5pt eram `2784` (A10) e `2371` (deriva A1); no 16.1.3, `2784` está fora dos percursos até o próximo survey do `dot` (#358) e `2371` é o único.)

(A primeira varredura, em 2026-07-11 com 762 itens, mediu 263/311/260 dentro de
±0.5pt — o salto para as taxas atuais veio de correções por id feitas desde então,
principalmente o tratamento não portado de `user_pos`/`P_SET` do neato, a consolidação da
inicialização de mecanismos e a correção de macro vs. função em `setEdgeType`.)

Diferentemente da primeira varredura, as linhas divergentes do universo de 955 itens são todas
atribuídas individualmente em relação ao graphviz 16.1.3: o harness de injeção
(`test/corpus/attribute-divergence.ts`) alimenta o `ND_pos` pré-roteamento do oráculo
nativo no port e compara de novo, e todo id divergente é `drift-exonerated` (o
roteamento e a emissão do port reproduzem exatamente o oráculo assim que a deriva do
solver é removida). Os últimos a serem atribuídos foram os recém-chegados do sfdp `2753` e
`2754` ([#257](https://github.com/knowvah/dot-engine/issues/257)) e `2825`
([#421](https://github.com/knowvah/dot-engine/issues/421)), em 2026-12-26. `1436` do fdp foi uma
exceção até a [#211](https://github.com/knowvah/dot-engine/issues/211), e `2717` do fdp até a
[#303](https://github.com/knowvah/dot-engine/issues/303) portar o `mapc` do 16.1.2 (veja
[ports do 16.1.2](#pending-16-1-2-ports)): o port agora dá o layout majoritário do nativo. No
graphviz 16.1.2, a própria saída do nativo para `2717` variava entre dois layouts (o majoritário
em 13 a 18 de 20 sorteios, conforme o formato); o 16.1.3 dá somente o layout majoritário, e
`2717` passa em todo percurso. `1436`, `2760`, `2768`, `2768_1`, `2768_2`, `2769`, `2769_1` e
`2769_2` do fdp eram um único defeito determinístico
([#224](https://github.com/knowvah/dot-engine/issues/224)) e passam em todo percurso desde que
ele foi corrigido: dois clusters, ou um cluster e um nó, de mesmo nome compartilham um nó
derivado no `deriveGraph` nativo, e o port construía dois. Se uma aresta sai do primeiro de dois
clusters irmãos de mesmo nome, o nativo sofre falha de segmentação (`agedge` em um nó de outro
grafo); o port desenha o grafo e ignora essa aresta enquanto posiciona os nós do cluster. Um era
um resíduo por id aceito separadamente: a deriva de `pow` da libm do host de `241_0` no sfdp
(rediagnosticada pelo T28; sua linha de injeção indica `drift-exonerated` desde `12dddc48`). Ela
está abaixo de 0.01 pt desde a [#450](https://github.com/knowvah/dot-engine/issues/450), e sua
aceitação foi retirada. O layout NaN do `2556` do sfdp era um segundo; ele é igual ao nativo
desde [#208](https://github.com/knowvah/dot-engine/issues/208) e sua aceitação foi aposentada
([A6b](#a6b-degenerate-nan-layout)). O `241_0` do fdp passa desde
`fix(T9): start swapped cdt faces at the new diagonal as gts does` (veja o parágrafo do
fdp em A9). `2471` do fdp e `2371` do sfdp mantinham posições de rótulos de aresta (`lp`) que
diferiam após a injeção, isto é, o posicionador de xlabel escolhia outro candidato. O
`2471` foi resolvido quando o `dotneato_closest` do port passou a arredondar como a
avaliação de De Casteljau fundida e o DIST2 do clang: as âncoras dos rótulos de aresta
diferiam em 1–2 ULP, o que invertia o teste estrito de inclusão do posicionador. O
`2371` foi resolvido quando a R-tree do port passou a copiar retângulos por valor, como
o C faz. O layout nativo do fdp para `2471` varia de execução para execução, então sua
linha registra uma execução. (O `42`
do sfdp é deriva A1, veja [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md).)
A aceitação de classe abaixo formaliza o conjunto exonerado; contagens atuais nos
painéis de cada mecanismo
([`PARITY-neato.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-neato.md),
[`PARITY-fdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-fdp.md),
[`PARITY-sfdp.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-sfdp.md)).

**Onde começa a deriva do solver do sfdp (parte 10, T2).** Um sfdp nativo instrumentado, rastreado contra o port em ids pequenos, diverge pela primeira vez no último bit de `pow(dist, 1-p)` na força repulsiva (`lib/sfdpgen/spring_electrical.c:625,617`; port `spring-electrical.ts:260`). Em `flatedge`, `pow(0x1.e82070708b236p+0, 0x1.6666666666666p+1)` dá `...8811p+2` no nativo e `...8812p+2` no port; `graphs-p` e `1767` começam do mesmo modo. O resfriamento adaptativo amplifica o bit: ele chega a `x[0]` na iteração 5, `max|dx|` é 2.4e-9 na iteração 100 e 3.9e-5 na 200, e o passo inverte na iteração 244. Duas execuções controladas confirmam. Com os bits do nativo em exatamente essas 8 chamadas, o trace de 62090 linhas de `flatedge` fica idêntico, e com o `pow` real do macOS atrás de um addon Node-API, 288 dos 292 ids que não passavam têm traces idênticos bit a bit (os outros 4, todos `overlap=false`, diferem só em `xfinal`). Ordem das operações e fusão no solver, multinível, quadtree e código esparso foram descartados. É a libm do host, aceita em A1 (veja o item `pow` na lista de lacunas conhecidas abaixo); `src/` não mudou, então as contagens continuam em 632 de 929. O experimento só de macOS chegou a cerca de 923 de 929; isso mede o `pow` do oráculo e não é algo que a biblioteca consiga fazer em qualquer host. `Math.pow` na força repulsiva passa em 153 dos 292, mas faz 6 ids que hoje passam regredirem, por isso não foi aplicado. A linha sfdp da tabela é igual à de [`PARITY.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY.md): 3 divergentes mais 291 aceitos dão os 294 no graphviz 16.1.3, e um id (`linux.x86-neatosplines_neato1`) consta lá como não determinístico do oráculo.

**Aceitação da classe A1-drift (mecanismos iterativos, pertinência calculada).**
<a id="a1-drift-iterative-engines"></a> `test/corpus/accepted-divergences-engines.json`
traz uma entrada de **classe** `"A1-drift"` por mecanismo iterativo (`neato`,
`fdp`, `sfdp`) — `{ class: true, attributionFile, ref }` — distinta das
entradas por id usadas pelas trilhas `circo`/`twopi`/`osage` acima (D2,
`plans/iterative-parity-campaign/decisions.md`). Diferentemente de uma entrada por id, a pertinência
à classe nunca é enumerada à mão no registro: o `parity-report.ts`
a calcula no momento do relatório a partir do `attribution-<engine>.json` correspondente
(o harness de atribuição por injeção de T1, `test/corpus/attribute-divergence.ts`)
— todo id divergente cujo `ND_pos` pré-roteamento nativo foi injetado no
port e comparado de novo, passando a conformar em ±0.5, recebe `verdict: 'drift-exonerated'` nesse
arquivo, o que significa que os solvers iterativos dos dois mecanismos convergiram para
layouts numericamente diferentes, mas cada um internamente consistente (uma diferença de acúmulo de
ponto flutuante conforme a caracterização de A1 acima, não um bug de roteamento
ou emissão do port). A evidência por id — formato do bucket, contagem de diferenças base vs. injetada,
detecção de translação uniforme/espelhamento — fica no próprio
artefato de atribuição, não duplicada neste documento nem no registro (D2). Um id
que depois passe a ser aprovado de vez, ou cuja nova atribuição mude o veredito,
sai da classe automaticamente na próxima regeneração do relatório — nenhuma edição de aceitação
obsoleta é necessária, e nenhuma falha de teste de guarda. Mecanismos cujo
`attribution-<engine>.json` ainda não foi gerado exibem a classe como
“attribution pending” com zero membros, idêntico a não ter nenhuma aceitação —
a entrada de classe pode preceder seus dados (veja
`test/corpus/accepted-divergences-engines.test.ts`).

### A2. Medição de texto (métricas de fonte) → layout dependente de rótulos — ENCERRADA <a id="a2-text-measurement-font-metrics-→-label-driven-layout-—-closed"></a> {#a2-text-measurement-font-metrics-label-driven-layout}

**Status (2026-07-01): encerrada.** Nenhum id do corpus é aceito sob esta classe
atualmente; a seção é mantida como documentação histórica do
mecanismo e do ponto de extensão `TextMeasurer` injetável que o neutralizou.
Correções sucessivas na medição de texto (a troca para o `EstimateTextMeasurer`,
métricas verticais sensíveis à fonte, a correção dos bytes UTF-8 não ASCII) resolveram quase
todas as divergências de layout dependentes de rótulos que costumavam viver aqui. O **`proc3d`** —
o antigo exemplo canônico de A2 — é totalmente **`conformant`** nos três
diretórios do corpus (`graphs-`/`share-`/`windows-proc3d`): bbox correspondente, zero
diferenças em dados de caminho, zero diferenças em âncoras de rótulo.

**Os últimos membros foram aposentados (2026-07-01).** A **família `NaN`**
(`graphs-NaN` / `share-NaN` / `windows-NaN`) foi mantida aqui muito depois de a sua
geometria de nós já corresponder exatamente ao C (76/76 pontos de referência). Seu
resíduo real — 8 extremidades de arestas retas em quatro pares opostos de ciclos de 2
(`Target↔TThread`, `Interp↔InterpF`, `Event↔Target`,
`AtomProperties↔NRAtom`) deslocadas 6–14 pt — foi rediagnosticado e revelou-se
**nenhum efeito de métrica de fonte**, mas dois defeitos do port no
roteamento de múltiplas arestas do dot (missão `plans/fix-nan-a2-retire/`,
`.agent-notes/nan-edge-endpoint-diagnosis.md`):

1. **Ordem das pistas de pares opostos.** O port reordenava cada grupo de
   arestas paralelas pela sequência original de criação antes de atribuir os deslocamentos de pista do Multisep; o C
   atribui as pistas na ordem coletada pelo edgecmp (representante direto de MAINGRAPH
   primeiro, membro invertido de AUXGRAPH em segundo — `dotsplines.c:419`,
   `make_regular_edge:1885-1907`). Um ciclo de 2 cujo membro invertido foi declarado primeiro
   desenhava cada aresta no corredor de 18 pt da outra.
2. **Adjacência plana espúria em arestas mescladas entre ranques.** O `markAdjacent`
   marcava entradas de `ND_other` sem a guarda de mesmo ranque do C
   (`flat.c:272-276`), deixando o curto-circuito de adjacência plana do `groupSize`
   engolir as quebras de grupo do portcmp.

Com os dois corrigidos fielmente, a família é **`conformant`** nos três
diretórios (por elemento: 0 nós, 0 arestas diferentes), e o mesmo mecanismo
fechou `42`, `clust2`, `ngk10_4` (structural-match → conformant) e moveu
`b124` de diverged para structural-match — todos em pares de ciclos de 2/paralelos.

**Os dois lados da pesquisa executam o mesmo estimador — a medição está neutralizada.**
O oráculo `dot` nativo roda sob um `GVBINDIR` headless
(`test/corpus/gen-headless-gvbindir.sh` → `/tmp/ghl1613-carried`) que cria links simbólicos apenas para os
plugins `core` e `dot_layout` — nenhum plugin de layout de texto `gd`/`pango`/`quartz`.
Com esse espaço vazio, o graphviz recorre ao seu
`estimate_textspan_size` embutido. O `EstimateTextMeasurer` do port em TypeScript
(`src/common/textmeasure.ts`) é um port fiel da mesma rotina e é
o padrão no Node, resolvido por `createMeasurer()`
(`src/common/textmeasure-factory.ts`). **Os dois lados de toda comparação de
paridade, portanto, medem o texto com o estimador idêntico** — os avanços reais de glifos
do FreeType/pango nunca entram na comparação. É por isso que uma regressão de veredito aqui
aponta para o código de layout, e não para uma fonte, e é por isso que
corrigir os próprios bugs do estimador (contagem de bytes UTF-8, sensibilidade à fonte
das métricas verticais) fechou a maior parte desta classe de uma vez, em vez de apenas
estreitar uma lacuna de métricas de fonte.

**O ponto de extensão `TextMeasurer` injetável.** Essa neutralização só é possível
porque a medição de texto é um ponto de extensão deliberado, não fixada em nenhum dos
mecanismos. O `TextMeasurer` é uma interface de um único método (`measure(text, font, size,
flags) → {w, h, …}`) injetada por dependência em todo ponto de chamada que dimensiona rótulos —
`polyInit`, `recordInit`, `initEdgeLabels` e `makeNodeLabel` recebem cada um o
medidor como parâmetro; nada mede texto por meio de um global. Ele é
fixado para testes/CI via `setTextMeasurer(...)` ou `GV_TEXT_MEASURER=estimate`.
O ponto de extensão também permite *provar* que um resíduo é apenas de medição: alimentar o port com as
larguras exatas que o C mediu (capturadas do oráculo) e verificar se o layout
então reproduz o C exatamente. Esse experimento foi o que originalmente licenciou o
veredito A2 para o `proc3d` (veja o apêndice histórico abaixo) — a técnica
continua válida. Seu inverso aposentou a classe: como a medição estava
comprovadamente neutralizada nos dois lados da pesquisa, o resíduo de arestas do `NaN` não podia
ser um efeito de métrica de fonte, o que forçou o rediagnóstico que encontrou os dois
defeitos de roteamento acima.

::: details Análise histórica (substituída em 2026-06-30) — mantida para registro
O material abaixo descreve um estado anterior desta classe, antes de a troca para o
`EstimateTextMeasurer`, as métricas verticais sensíveis à fonte e a
correção dos bytes UTF-8 não ASCII terem fechado a maior parte dela. Ele não descreve mais o comportamento
atual — é mantido apenas para que o raciocínio que levou até aqui não se perca. Em
particular: (1) os números de largura do “C nativo” na tabela de medição abaixo
são valores do **FreeType**, de um caminho de renderização com fontes reais; a pesquisa de paridade
nunca exercita esse caminho — os dois lados executam `estimate_textspan_size` (veja
acima) — portanto a tabela não reflete como a paridade é medida atualmente; (2)
as figuras de sobreposição e as renderizações golden/nosso abaixo retratam um `proc3d` **fora do corpus**
(`graphs/directed/proc3d.gv`, ~2620 pt) que não faz parte da
pesquisa de paridade; as variantes `proc3d` do corpus agora são conformantes com zero
diferenças, portanto não há sobreposição a mostrar para elas; (3) a narrativa de
x dos nós de `NaN`/`ratio=compress` abaixo está superada — a medição atual mostra que todos os 76 pontos de nós
correspondem exatamente, de modo que a cadeia erro de largura → deslocamento de nó que ela descreve não
vale mais para `NaN`.

**`NaN` sob `ratio=compress` (histórico).** A
família `NaN.gv` (`orientation=landscape; ratio=compress; size="16,10"`) era um
caso A2 cujo veredito na época caía em *diverged* em vez de
*structural-match*. O caminho do simplex de rede em x com compress era fiel — toda
entrada de restrição correspondia ao C (valor da restrição de largura, minlens de `containNodes`,
contagens de arestas auxiliares 471/peso 1612, `lrBalance` e todas as ordens de ranque idênticos)
*exceto* as meias-larguras de 9 nós, que o medidor reportava 0.5–1.03 pt
mais largas que no C. O empacotamento de peso 1000 do `ratio=compress` tornou as restrições de separação da esquerda para a direita,
normalmente folgadas, **ativas**, de modo que esse erro de largura subpixel — invisível sem compress — emergiu como um
deslocamento interno em x de −3..−5 pt. Esse deslocamento empurrou a spline reta `Target<->TThread` 0.55 pt
além de uma parede de caixa de nó, de modo que o roteador a dobrou em uma peça bézier extra (7
pts contra 4 do C) — um delta *estrutural*, daí *diverged*. Forçar as 9 larguras
para os valores do C reproduziu o C exatamente (x dos nós 53/76→0/76 fora; spline 7→4 pts),
confirmando que o resíduo era 100% métricas de fonte a montante, não o código de compress nem o de
splines, **para aquela divergência anterior**. Evidência completa (com uma comparação visual lado a lado
golden-vs-nosso + a sobreposição do delta de spline de 4 vs. 7 pontos):
`plans/fix-compress-xcoord/comparisons/nan-compress-xcoord.html` (texto
em prosa: `…/nan-compress-xcoord.md`).

**Exemplo de medição de métricas de fonte (histórico — FreeType vs. estimativa).**
O Graphviz nativo, quando executado com um plugin real de layout de texto (não o oráculo
headless usado pela pesquisa de paridade), mede o texto com avanços de glifos do FreeType/libgd.
O `EstimateTextMeasurer` do port não replica um rasterizador de glifos. Para a maioria das strings os dois concordam exatamente; para algumas, diferem por
uma fração de ponto. Exemplo medido — Times-Roman 14 pt, a string
`"/home/ek/work/src/lefty/lefty.c"` (31 caracteres):

| | largura |
|---|---|
| C nativo (FreeType) | 176.00 pt |
| @knowvah/dot-engine (estimativa) | 176.75 pt |
| delta | **+0.75 pt (+0.43%)** |

A outra linha de rótulo do mesmo nó, `"93736-32246"`, foi medida de forma **idêntica**
(96.00 pt nos dois) — o erro depende da string e se acumula por glifo,
não é um fator de escala uniforme. Essa diferença entre FreeType e estimativa é real, mas
**não** é o que a pesquisa de paridade mede (os dois lados executam `estimate`); só
importaria se a saída do @knowvah/dot-engine fosse comparada com uma renderização em C com fontes
reais fora desta pesquisa.

**Efeito a jusante na antiga divergência do `proc3d` (histórico).** A largura
do rótulo alimenta o tamanho do nó, que alimenta o layout:

1. Um rótulo mais largo → uma caixa de nó um pouco mais larga (para um nó *elipse*, a largura é
   ainda multiplicada por √2, de modo que +0.75 pt de texto → +0.53 pt de meia-largura).
2. As meias-larguras dos nós definem as restrições de separação da esquerda para a direita do
   simplex de rede de coordenadas x; essas restrições são arredondadas com `ROUND()` para
   inteiros, de modo que uma mudança subpixel de largura pode fazer uma restrição passar de *N* para
   *N+1*.
3. O simplex de rede então seleciona uma atribuição inteira de x diferente — mas igualmente ótima —,
   deslocando algumas posições x de nós em 1–2 unidades.

Para o `proc3d.gv` fora do corpus (`graphs/directed/proc3d.gv`, ~2620 pt, não membro da
pesquisa de paridade), isso produziu uma diferença de **≤ 3.55 pt** na extensão x
(**0.13%**), sobreposta abaixo — **verde = `dot` nativo em C (golden), vermelho =
@knowvah/dot-engine (nosso)**:

![Sobreposição golden vs. nosso do proc3d: verde = C, vermelho = @knowvah/dot-engine](/img/proc3d-overlay.svg)

Ampliada, a franja aparecia quase inteiramente nos longos rótulos ovais de
caminhos de arquivo:

![Sobreposição do proc3d, ampliada nos ovais largos de rótulos de caminho: verde = C, vermelho = @knowvah/dot-engine](/img/proc3d-overlay-zoom.png)

| Golden — `dot` nativo | Nosso — @knowvah/dot-engine |
|---|---|
| ![proc3d renderizado pelo Graphviz em C](/img/proc3d-golden.svg) | ![proc3d renderizado pelo @knowvah/dot-engine](/img/proc3d-ours.svg) |

A análise independente (causa raiz, números por métrica, comando de reprodução)
está em uma página própria:
[**proc3d — a divergência canônica de métricas de fonte A2 (histórica)**](/pt-br/divergences-proc3d-a2).
Essa página descreve uma divergência resolvida em uma entrada fora do corpus; as variantes
`proc3d` atuais do corpus são conformantes.

**Por que isto foi aceito na época.** Igualar byte a byte os avanços por glifo do FreeType
em toda fonte e string exigiria replicar suas tabelas de métricas, hinting e arredondamento — algo grande, frágil e ainda
sem garantia de exatidão. O medidor de texto é uma primitiva compartilhada: todo rótulo do
corpus passa por ele, de modo que uma correção voltada a uma string arriscava causar regressão em
outras por uma recompensa imperceptível.
:::

### A3. Desempate de `hypot` no roteamento de splines (`dot`) — ENCERRADA {#a3-hypot-tie-break-in-spline-routing-dot}

**Status (2026-10-12): encerrada.** Nenhum id do corpus é mais aceito nesta
classe; a seção é mantida como documentação histórica do mecanismo. Os antigos
membros (`2368`, `graphs-b100`, `graphs-b104`, `241_1`,
`2413_1`, `2413_2`, `graphs-decorate`, `2371`) são todos **`conformant`** na
varredura nova (`test/corpus/parity-probe.json`).

**Mecanismo, e o que o encerrou.** O ajustador de splines (`Proutespline` ->
`findMaxDev`, `src/pathplan/route.ts`) divide uma bézier ajustada no ponto
interior da rota de desvio máximo. Em um canal geometricamente simétrico, os
desvios candidatos diferem em ~1 ULP, então o vencedor é decidido pela aritmética
do último bit. Ao port havia sido atribuída uma lacuna irredutível (“o `hypot` da Apple
não coincide com nenhum `hypot` portátil”) e ele a compensava com um desempate tolerante,
equivariante à translação. Essa atribuição foi refutada: o empate é
decidido pela aritmética *exata* do C, que é reproduzível. O commit `cdf597bc`
(`fix(pathplan): split splines at C's max-deviation point bit for bit`) a portou:
`hypot` da libm para a distância (`route.c:448`), a comparação estrita `>` do C
(`route.c:139`) e a fusão `fp-contract` do clang na avaliação da bézier
(`route.c:137-138`), os determinantes de `mkspline` (`route.c:181-183`), `dot`
(459), `normv` (413), `B01` (488) e `B23` (494). O desempate tolerante
foi removido; o nó de `241_0` é fixado no quadro de roteamento do C, porque o C não é
equivariante à translação nesses empates. Isso encerrou `2368`, `2371`, `2413_1`,
`2413_2`, `graphs-b100`, `graphs-b104` e `graphs-decorate`. No graphviz 16.1.1, o `2368` voltou a divergir por um motivo não relacionado, a mudança de `flat_reorder` do nativo ([#158](#pending-16-1-1-ports)); ele volta a ser conformant agora que a mudança foi portada.

`241_1` não era um empate de `hypot`: foi encerrado por `87347711`
(`fix(dot): match port-less edge endpoints in flat-adjacent aux layout`). O C
agrupa toda aresta plana adjacente que compartilha uma aresta principal em uma única chamada de
`make_flat_adj_edges` e testa portas no grupo inteiro, de modo que um irmão
sem porta de uma aresta com porta é roteado pelo grafo auxiliar. O port
dividia o grupo pela presença de porta e roteava o irmão por
`makeSimpleFlat`, cujo recorte cai em um ponto diferente de `bezier_clip`
(54.28 vs 54.46 nativo).

As duas correções foram verificadas por varreduras novas do corpus sem regressões
(linhas do diário “T5 land” e “T6 land”,
`plans/plantuml-tracker-2/decision-journal.md`).

**Evidência anterior à correção (histórico).** `2368` era o membro de referência.
Seu arco `376->76` se dividia para o canto oposto ao do C; o grafo e os
caminhos desse arco no C e no port antes da correção são mantidos para registro.

::: details Definição do grafo (`2368.dot`)
```dot
digraph G {
  compound=true;
  concentrate=true;
  node[shape=box,fontsize="8",color="#909090",height="0.1"];
  edge[style="dashed",fontsize="8",color="#808080",arrowsize="0.5"];
  line7[label="#7"];
  {rank=same; line7;136;}
  line7 -> 136[style=invis];
  line11[label="#11"];
  line7 -> line11[weight=100,style=invis];
  {rank=same; line11;16;}
  line11 -> 16[style=invis];
  line16[label="#16"];
  line11 -> line16[weight=100,style=invis];
  {rank=same; line16;76;376;256;196;436;316;}
  line16 -> 316[style=invis];
  316 -> 76[style=invis];
  76 -> 376[style=invis];
  376 -> 256[style=invis];
  256 -> 196[style=invis];
  196 -> 436[style=invis];
  76 -> 376[label="from1"];
  376 -> 76[label="to1"];
  16 -> 76[label="ignore"];
  196 -> 376[label="from2"];
  376 -> 196[label="to2"];
  136 -> 196[label="ignore"];
  256 -> 436[label="to2"];
  256 -> 376[label="to1"];
  256 -> 316[label="as"];
  436 -> 256[label="from2"];
  376 -> 256[label="from1"];
}
```
:::

```
C    376->76 : M273.31,-4.56 C268.33,-3.14 263.11,-1.9  258.11,-1.15 250.49,0     242.34,-0.98 234.83,-2.8
port 376->76 : M277.29,-4.51 C268.27,-1.69 257.65,0.32  247.89,-1.15 244.92,-1.59 241.88,-2.21 238.85,-2.94
```


### A4. Oráculo em um estado reconhecidamente quebrado (a família init_rank / pathplan) {#a4-oracle-in-an-acknowledged-broken-state-the-init-rank-pathplan-family}

> **Desde o graphviz 16.1.2, o oráculo não escreve nada para esta família.** O `dot` agora
> ignora a renderização quando o layout relata um erro, então `1939`, `2470`, `2471` e
> `2796` são erros do oráculo no survey, não linhas
> conformant ou diverged; `1435` não é afetado. O port ainda os renderiza como descrito
> abaixo. Veja [renderização ignorada no 16.1.2](#render-skip-16-1-2). O texto abaixo
> descreve o estado até o graphviz 16.1.1.
>
> **`graphs-structs` não é mais um membro.** Um erro de arredondamento colocava o ponto final
> da sua aresta de porta de registro fora do polígono de roteamento. O oráculo com patches
> aceita esse ponto desde o graphviz!5265 ([U12](#u12)): ele roteia a aresta, e
> o port é igual a ele desde a [#450](https://github.com/knowvah/dot-engine/issues/450).
>
> **`1581` e `2825` não são mais membros.** Cada um tem um nó em um cluster e em um conjunto de
> ranks declarado depois dele, o que quebrava os ranks do cluster. O graphviz!5195 corrigiu essa
> causa ([U2](#u2)). O oráculo com patches tem a correção, e o port o segue desde a
> [#376](https://github.com/knowvah/dot-engine/issues/376): os dois grafos calculam o layout sem
> erro, e o port é igual ao nativo. O que se diz deles abaixo é o estado anterior a essa correção.

**Afetados (varredura do graphviz 16.1):** `1435` (structural-match, maxΔ 0.39 em
um ponto de controle de spline; era 503 contra o oráculo 15.x — a queda não foi
isolada por bisseção) e `1581` (diverged: contagem de filhos de nível superior 39 vs 22, maxΔ 0).
Os membros da família `1939` e `2825` são **conformantes** e não têm entrada, e
`2470` e `graphs-structs` juntaram-se a eles em 2026-07-11 (ambos passaram a conformantes
depois que as correções de adjacency-spill/chancmpid do ortho, do
`polylineMidpoint` com fmadd e de arredondamento half-even em empates foram integradas — o port agora reproduz exatamente
a saída de recuperação do oráculo, inclusive as mesmas arestas perdidas); suas
entradas de aceitação foram aposentadas. **`2796` e `2471` juntaram-se a eles
no graphviz 16.1** (ambos `conformant` na varredura nova, entradas de aceitação
aposentadas): o port e o oráculo 16.1 agora concordam na saída de recuperação de `init_rank`,
inclusive nas arestas perdidas. A causa não foi isolada por bisseção (o port do dotgen 16.1
`3cfbf55c` e a correção do consumo de arestas perdidas `5b6b9bfc` são
os candidatos); a descrição de `init_rank` abaixo é mantida como o mecanismo da
classe, e os dois ids são fixados como conformantes pela varredura de paridade.

`1581` e `2825` eram casos de recuperação de falhas (missão fix-element-count-bucket):
entradas de fuzzer/degeneradas em que os testes upstream afirmam **apenas**
que o dot não trava (`test_1581`: nenhuma violação do ASan; `test_2825`: nenhuma
falha quando `rebuild_vlists` retorna -1). O C encontra um `Error:` interno
(`install_in_rank` / `rebuild_vlists: lead is null`) e sua recuperação
descarta conteúdo do layout; o port chega às **mesmas decisões de exclusão
de ranksets** (paridade de avisos verificada: os mesmos nomes de nós/grafos nos avisos
“already in a rankset” do `mark_clusters`, cluster.c:317-320).

O `2825` agora está totalmente fechado. A missão fix-2825-rebuild-vlists (posterior ao 1581)
primeiro fechou a lacuna em uma camada: o port chega ao estado de erro interno
*exato* do C — stderr idêntico byte a byte, inclusive a ordem das mensagens
(`Error: rebuild_vlists: lead is null for rank 1` e depois a continuação
`agerr(AGPREV, ...)` sem prefixo `concentrate=true may not work
correctly.`) — com o `dotLayoutPipeline` propagando corretamente
a falha de `dot_position` para pular `dot_splines`/`dotneato_postprocess`,
igualando o `dotLayout` do C (`if (r != 0) return r;` depois de `dot_position`,
dotinit.c:322-325). Um acompanhamento (parte 2) então fechou a lacuna restante
na camada de renderização: o `emit_node` do C condiciona todo nó a `node_in_box(n,
job->clip)` (emit.c:1806-1809), e neste caminho de aborto `job->clip` é
degenerado porque `GD_bb` nunca foi definido por `set_aspect` (dentro da
cauda ignorada de `dot_position`) — assim, o C emite *zero* nós, apenas os quadros
de cluster (também degenerados). O port portou essa mesma condição `node_in_box`
(`src/gvc/device.ts:renderNode`, usando `job.bb`/`job.pad` como o
equivalente de página única de `job->clip`) e parou de recalcular uma
bbox plausível a partir das posições vivas dos nós quando `g.info.bb` não está definido
(`src/gvc/device.ts:render`, `job.bb = g.info.bb` literalmente, espelhando
`gvc->bb = GD_bb(g)` do `init_gvc`, emit.c:3272) — todo mecanismo de layout
já define `g.info.bb` por conta própria antes de `render()` rodar em todo
caminho sem aborto, então isso é idêntico byte a byte em grafos saudáveis e só altera a saída
neste caminho de aborto. O `2825` agora é `conformant` (saída de 4 elementos,
idêntica byte a byte à do oráculo). Veja
`.agent-notes/2825-rebuild-vlists-abort.md` para o rastreamento completo do mecanismo
das duas partes. O `1581` nunca chega ao estado inconsistente (um
bug *diferente* da janela de clusters upstream, não `rebuild_vlists`), então
dispõe seu grafo remanescente por inteiro; essa lacuna foi fechada com a
[#376](https://github.com/knowvah/dot-engine/issues/376). A saída do oráculo
em `1581` era entulho de recuperação, sem semântica definida upstream. Evidência:
[`1581`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1581.md). Em
todas essas entradas é o **oráculo em C** que está quebrado, segundo o
próprio graphviz: `2471`, `1939` e `1435` são
[`xfail(strict=True)`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/tests/test_regression.py)
upstream (issues
[#2471](https://gitlab.com/graphviz/graphviz/-/issues/2471),
[#1939](https://gitlab.com/graphviz/graphviz/-/issues/1939),
[#1435](https://gitlab.com/graphviz/graphviz/-/issues/1435), cf.
[#2796](https://gitlab.com/graphviz/graphviz/-/issues/2796)); a única tentativa de
correção, o [MR rascunho !4849](https://gitlab.com/graphviz/graphviz/-/merge_requests/4849),
continua um rascunho não integrado (última edição em 2026-03-20). O `graphs-structs` era a
antiga classe de perda de roteamento de registros (#102/#242/#274/#1323) que o
graphviz estável 15.0.0 renderiza corretamente — uma regressão do oráculo em build de
desenvolvimento, corrigida pelo graphviz!5265 ([U12](#u12)).

**O que o C faz.** Nos membros de `init_rank` (`2796`, `2471`, `1939`),
o grafo auxiliar de coordenadas x do dot nativo fecha um ciclo dirigido por meio de arestas
de restrição de parede de cluster; seu
[`init_rank`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/ns.c#L146)
não consegue percorrer todos os nós, imprime `Error: trouble in init_rank` e o
layout prossegue a partir desse estado de recuperação — em `2471`/`2796` terminando em
entulho de triangulação do `Pshortestpath` e arestas perdidas. Em `1435` e
`graphs-structs`, a etapa quebrada é o próprio pathplan (becos sem saída da triangulação por
ear-clip; uma aresta de porta de registro perdida).

**Entradas verificadas e depois tornadas fiéis (esta é a parte essencial).**
A missão `verify-oracle-bug-family`
([resumo](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/README.md))
despejou, linha a linha, o grafo de restrições que os dois lados alimentam no simplex de rede,
para cada membro da família — e descobriu que o comportamento “limpo” anterior do port nesta
família vinha de **quatro defeitos genuínos do port**, todos corrigidos:

1. O `flatEdges` pulava a chamada de
   [`rec_reset_vlists`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/flat.c#L333)
   do C, deixando janelas de ranque de clusters desatualizadas após a inserção de vnós
   de rótulos planos (só isso fazia o port perder **9** arestas em `2471`, onde o C
   perde 6).
2. A penalidade de aresta de mesmo `group` disparava em laços próprios em vez de
   extremidades do mesmo grupo não vazio
   ([`dot_init_edge`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/dotgen/dotinit.c#L66)).
3. `CL_CROSS` usava o valor `_WIN32` do C, 100; a plataforma do oráculo usa 1000
   ([`const.h`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/common/const.h#L141)).
4. Um beco sem saída da triangulação abortava o `Pshortestpath` em vez do
   avisar-e-continuar do C + recurso de linha reta
   ([`shortest.c:333`](https://gitlab.com/graphviz/graphviz/-/blob/9d6e3abfd2c7/lib/pathplan/shortest.c#L333)).

Após as correções, os despejos de restrições do NS da família são **idênticos linha a linha**
aos do C (253 chamadas de rank2 em `2471`; todas as chamadas em `1939`/`1435`/`graphs-structs`),
e o port acompanha o C pela recuperação reconhecidamente quebrada: as mesmas
arestas perdidas (`3->16` em 2796; as mesmas 6 em 2471), as mesmas árvores de elementos.
O `1939` tornou-se totalmente conformante. Os deltas numéricos residuais (e o
entulho de pathplan diferente do 1435) são comportamento *dentro* do estado de recuperação, que a
política do projeto deliberadamente não persegue.

**`2723` (falha de segmentação; fixado, não perseguido).** O `dot` nativo sofre falha de segmentação (saída 139)
em `tests/2723.dot` (não dirigido, grupos `rank=same`, arestas rotuladas), de modo que o C não
tem saída para igualar. A
[issue #2723](https://gitlab.com/graphviz/graphviz/-/issues/2723) upstream está aberta e
`tests/test_regression.py:test_2723` é `xfail`. O port lança
`InternalError` (`INTERNAL_ERROR`, com uma causa `TypeError` vinda de
`src/layout/dot/flat.ts:flatLabelYpos`, onde `rank[r-1]` é indefinido). Sem
um oráculo correto, a falha honesta permanece e o port não é alterado;
`src/layout/dot/flat-2723.test.ts` a fixa. Atualize esse teste se o upstream corrigir
a issue.

**Nota de política.** A postura anterior sobre A4 (“o port atende às expectativas da issue;
não replicar”) baseava-se na crença de que o grafo auxiliar acíclico do port vinha
de uma variante local benigna. Não vinha — vinha do
defeito (1), que comprovadamente extraviou o `2471`. A fidelidade ao código-fonte
em C venceu: o port agora reproduz os resultados reconhecidamente quebrados do C a partir de
entradas verificadas como idênticas, e toda entrada aqui deve ser **remedida
quando o upstream corrigir a issue correspondente** (a saída do oráculo
mudará; espere que esses ids acendam como regressões nessa atualização — isso
é proposital, não apodrecimento).

**Evidência.** Páginas de comparação por id (renderizações lado a lado + registros
de evidência):
[`2471`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2471.md),
[`1939`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1939.md),
[`1435`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/1435.md),
[`graphs-structs`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/graphs-structs.md),
[`adendo pós-correção do 2796`](https://github.com/knowvah/dot-engine/blob/main/plans/verify-oracle-bug-family/comparisons/2796-post.md)
(linha de base pré-correção preservada em
[`2796-cluster-ranking.md`](https://github.com/knowvah/dot-engine/blob/main/plans/fix-2796-cluster-ranking/comparisons/2796-cluster-ranking.md)).
Artefatos de diagnóstico: `.agent-notes/2471-stale-cluster-windows-missing-reset.md`,
`.agent-notes/1939-group-penalty-clcross-misports.md`.

### A5. Bytes de entrada inválidos (representação de codificação) {#a5-invalid-input-bytes-encoding-representation}

**Afetados:** nenhum no survey desde a #207. `1367` era a única entrada
(diverged, maxΔ 0, uma diferença estrutural); agora ele é **conformant** e sua
aceitação foi retirada. O que permanece em A5 é o limite da própria API de strings e
os dois parágrafos abaixo dele.

**O que diferia.** O `1367` contém um byte de continuação UTF-8 isolado (`0x80`) dentro de um
nome de nó. O C trata bytes de continuação isolados 0x80–0xBF como "caracteres válidos
que representam a si mesmos" (`lib/common/utils.c:htmlEntityUTF8`, sem aviso),
e o texto de `<title>` do nome do nó ignora completamente a conversão de charset (os bytes de `agnameof`
seguem direto para `gvputs_xml`). O SVG do oráculo, portanto, contém o
byte bruto e **não é UTF-8 válido**, apesar da codificação declarada. O
harness do corpus decodificava um arquivo assim como Latin-1 (`0x80 → U+0080`), então
o port emitia UTF-8 bem formado (`\xc2\x80`).

**Como foi encerrado.**
O [ADR-0005](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0005-byte-faithful-input.md)
dá ao port o modelo de bytes do C. `parse` recebe os bytes do arquivo como um
`Uint8Array`; um byte que não faz parte de nenhuma sequência UTF-8 bem formada é carregado
como um substituto baixo sem par (U+DC00 + byte), medido como um byte e
escrito de volta como esse byte por `encodeBytes`. Os workers do corpus agora leem e
escrevem bytes, de modo que a mesma mudança fechou o restante da família: `1472`
(larguras de rótulos, a contagem de bytes do `T` no xdot, os dois avisos de recurso Latin-1; igual byte a byte
ao nativo em `-Tdot` e `-Txdot`), as linhas `plain` de `graphs-b56` em
sete mecanismos e as linhas `json` de `share-Latin1` e `windows-Latin1`.

**O que uma string ainda não consegue fazer.** `renderSvg`, `tryRenderSvg` e
`renderSvgAsync` recebem uma string, assim como `parse(string)`. Uma string não tem
como dizer "o byte `0x80`": U+0080 é a sequência válida de dois bytes
`C2 80`, e é isso que o port mede e escreve para ele. Um chamador que
precise do resultado do nativo para um arquivo que não é UTF-8 válido dá a `parse` os
bytes. Este é o contrato da API, não uma divergência em nenhuma linha do corpus. Os
outros casos residuais estão listados no ADR-0005: uma sequência multibyte bem formada
em uma entrada de bytes `charset=latin1` (o C a converte byte a byte, o
port mantém o caractere) e rótulos no estilo HTML que contêm bytes inválidos.

**Avisos de `SIDES` em HTML mostram um byte como um caractere.** `sidesfn`
(`lib/common/htmllex.c`) avisa uma vez para cada byte do valor que não seja
`l`, `t`, `r` ou `b`. Ele imprime o byte com `%c` e o seu valor `char`
com sinal com `%d`. Para uma letra não ASCII (`é` é `0xC3 0xA9`), o nativo escreve
dois bytes isolados, então o seu stderr também não é UTF-8 válido. O port imprime os
mesmos dois avisos com os mesmos números (`-61`, `-87`). Como os seus avisos
são strings JS, ele mostra cada byte como o caractere com aquele ponto de
código Latin-1 (`Ã`, `©`). A #207 deixou isso como estava (fora do seu escopo).

**Algumas referências numéricas de caracteres em rótulos mantêm o seu caractere.**
`htmlEntityUTF8` (`lib/common/utils.c`) escreve ele mesmo o valor de uma referência como um a
três bytes. Para `&#127;`, `&#2047;`, um substituto (`&#55296;` a
`&#57343;`) e qualquer valor acima de `0xFFFF` (`&#128512;` dá `FF 98 80`),
esses bytes não são UTF-8 válido, e o nativo os escreve como estão. O
port escreve o caractere que a referência nomeia (U+FFFD para um substituto).
A largura do texto é estimada por byte, de modo que a largura do rótulo também pode diferir.
Os rótulos HTML não são afetados: o expat decodifica as suas referências para UTF-8 válido.
O modelo de bytes agora poderia guardar os bytes do nativo, mas escrevê-los mudaria
a saída da entrada em string, o que a decisão sobre a #207 excluiu; a questão
é a [#339](https://github.com/knowvah/dot-engine/issues/339).

**Um DEL bruto sob `charset=latin1` mantém o seu único byte.** `latin1ToUTF8`
(`lib/common/utils.c`) escreve um valor como um byte somente quando ele está abaixo de
`0x7F`, de modo que em um grafo `charset=latin1` o nativo escreve o byte `7F` como
`C1 BF`, que não é UTF-8 válido. O port mantém U+007F, como faz para
`&#127;`, tanto na entrada em string quanto na de bytes; é a mesma questão, a #339.

**Evidência.** Para o `1367`, o estado anterior à #207:
[página de comparação](https://github.com/knowvah/dot-engine/blob/main/plans/fix-element-count-bucket/comparisons/1367.md)
(renderização lado a lado + registro de evidência). Para o encerramento: a tabela de
linhas alcançadas em
[`plans/issue-207-byte-input/harness/survey-head.md`](https://github.com/knowvah/dot-engine/blob/main/plans/issue-207-byte-input/harness/survey-head.md)
e as 45 sondas do oráculo reexecutadas por `src/common/html-entities.bytes.test.ts`.

---

### A6. Estouro de canvas em `unsigned int` com entrada degenerada {#a6-unsigned-int-canvas-overflow-on-degenerate-input}

**Afetados:** nenhum. sfdp `2556` (um layout NaN) é igual ao nativo desde [#208](https://github.com/knowvah/dot-engine/issues/208); veja [A6b](#a6b-degenerate-nan-layout). `1314`
— uma entrada derivada de fuzzer (`fontsize="991836031967s8"`) cujo tamanho de fonte absurdo
infla o desenho para ~2.75e11 pt — é **conformante** no graphviz 16.1 e
sua aceitação foi aposentada: o port agora estreita o tamanho da página como a
conversão `ROUND` nativa faz (`47f3165d`) e monta o recorte da página na
ordem de `setup_page` (`da6c4a53`). Os parágrafos de mecanismo abaixo
descrevem a diferença original.

**O que acontece.** O C armazena `job->width` / `job->height` como **`unsigned int`**
(`gvcjob.h:327-328`). O `ROUND(...)` do enorme tamanho em pontos (`emit.c:1249-1250`)
estoura 32 bits e dá a volta módulo 2³², e o backend SVG o emite por meio de um
`%d` **com sinal** (`gvrender_core_svg.c:258-259`) — assim, o C imprime
`height="-425618343"`. O port mantém o valor matematicamente consistente (sem dar a volta).
Todos os outros valores — `cx/cy/rx/ry` da elipse do nó, o `translate` da raiz, o
polígono, o `font-size` do texto — são idênticos byte a byte; apenas a
largura/altura do `<svg>` de nível superior diferem.

**Por que não o perseguimos.** Replicar o estouro de inteiro de 32 bits do C não é um
comportamento de layout que valha a pena portar, e a entrada é degenerada. Reveja se o upstream
corrigir o estouro (por exemplo, ampliando o campo ou limitando o tamanho).

<a id="a6b-degenerate-nan-layout"></a>

#### A6b. Layout NaN degenerado (`sfdp`, `repulsiveforce` patológico) — ENCERRADA {#a6b-degenerate-nan-layout-sfdp-pathological-repulsiveforce}

**Status (2026-11-30): encerrada.** `2556` é igual ao nativo em `plain`,
`plain-ext`, `dot`, `xdot`, `svg` e `json` desde
[#208](https://github.com/knowvah/dot-engine/issues/208), e sua aceitação foi
aposentada. A seção é mantida como documentação histórica.

**Classe.** `repulsiveforce=100` (⇒ a força repulsiva usa `pow(dist, 101)`) leva o
solver de molas-elétricas a **NaN nos dois mecanismos**. O próprio oráculo nativo
emite todas as posições de nós e arestas como `nan` e uma caixa delimitadora
degenerada. O que diferia era apenas como cada lado escrevia esse layout.

**Mecanismo.** Esta seção costumava dizer que o C arredonda `NaN` para `int`. Isso
estava errado. `compute_bb` inicia sua caixa em `{INT_MAX, INT_MAX}` /
`{-INT_MAX, -INT_MAX}` (`lib/common/utils.c:596-597`) e a amplia com `fmin` /
`fmax` (`expandbp` e `expandbbf`, `lib/common/geomprocs.h:45-66`), que retornam o
outro operando quando um deles é NaN. Nenhuma caixa de nó e nenhum ponto de spline
entra na caixa, então ela mantém seus valores iniciais, e a translação pelo canto
inferior esquerdo resulta em `bb="0,0,-4.295e+09,-4.295e+09"`. O port começava em
±Infinity, ampliava a caixa com `Math.min` / `Math.max` (que retornam NaN) e
recorria a uma caixa zero.

**Encerrada ([#208](https://github.com/knowvah/dot-engine/issues/208)).** As duas
cópias de `compute_bb` do port usam os valores iniciais do C e `fmin` / `fmax`, e
comparam rótulos como `addLabelBB` faz (`src/common/compute-bb.ts`); `plain`
imprime `nan`, `inf` e `-0` como o `%.5g` do C faz (`lib/common/output.c:71`). As
operações de desenho de aresta que esta seção também listava já não diferiam
quando #208 começou: `xdot` diferia apenas em `bb` e no polígono de fundo. A mesma
mudança dá o layout NaN do nativo para neato `mode=sgd` quando os dois nós de um
termo coincidem (`lib/neatogen/sgd.c:223-225` não tem teste de zero; o port
costumava pular o termo).
Uma diferença em um layout assim continua aberta e não é aceita: quando todos os
pontos de uma aresta com rótulo são NaN, o nativo aborta em `polylineMidpoint`
(`lib/common/splines.c:1224`) e o port retorna saída
([#344](https://github.com/knowvah/dot-engine/issues/344)).

**Correções do port que tornaram isto alcançável (não afastadas por perseguição — bugs reais).** Antes
delas, o port nem sequer conseguia chegar ao estado degenerado: (1) `armPow`
(`src/common/arm-pow.ts`) lançava exceção em qualquer argumento fora do caminho rápido; agora ele porta o
ramo completo de casos especiais do `pow.c` da ARM, de modo que `pow(NaN, y) = NaN` como na libm. (2)
`bezierClip` (`src/common/splines-geom.ts`) entrava em laço infinito com pontos de controle NaN
porque seu teste de convergência era a negação ingênua do `while (ABS > .5)` do C
(equivalente para valores finitos, não para NaN); agora ele espelha o C exatamente e
termina com NaN. Ambas são fiéis ao C e afetam apenas entradas NaN.

---

### A7. Fronteira de arredondamento da parede de caixa por `round()` (`dot`) {#a7-round-box-wall-rounding-boundary-dot}

**Afetados:** `graphs-honda-tokoro` e (adicionado em 2026-07-28, novo no universo de
905 itens) seu irmão em `graphs/directed/`, `tree-graphs-directed-honda-tokoro`
(ambos structural-match, maxΔ ≈ 1 pt na única aresta `n012->n011`). O
irmão difere apenas por atributos `samearrowhead`, que não afetam o roteamento deste par
— sua geometria de `n012->n011` é idêntica byte a byte à do id aceito
tanto no lado do port quanto no do oráculo, de modo que o mecanismo abaixo se aplica literalmente.

**O que difere.** A parede de caixa do corredor de cabeça do `maximal_bbox` cai em
x=90 interno no C contra x=89 no port, para a porta `samehead` compartilhada dos dois
paralelos `n012->n011`. A construção de porta compartilhada (`buildSharedPort`) e o
agrupamento de paralelos são ambos conformantes byte a byte com o C; a lacuna de 1 px é puramente um
artefato de fronteira de arredondamento de `round()` — ~1e-14 de ruído de ponto flutuante a montante
empurra um valor que está exatamente sobre uma fronteira `.5` para o inteiro vizinho. A
fórmula de `maximal_bbox` do port já espelha exatamente a do C.

**Por que não o perseguimos.** `round()` é uma primitiva pela qual toda aresta roteada do
corpus passa; mexer no comportamento de sua fronteira para igualar este único caso é um
risco de regressão em todo o corpus por 1 px em 2 arestas — a mesma restrição de primitiva compartilhada
do arredondamento do casco de controle registrado em
`bbox-class-control-hull-vs-curve`. Diagnóstico completo:
`.agent-notes/honda-samehead-shared-port.md`.

---

### A8. Arredondamento `fp-contract`/FMA vs. IEEE estrito (`dot`) — ENCERRADA {#a8-fp-contract-fma-rounding-vs-strict-ieee-dot}

**Status (2026-10-12): encerrada.** Nenhum id do corpus é mais aceito nesta
classe; a seção é mantida como documentação histórica. Ambas as instâncias
conhecidas são **`conformant`**: `2620` (2026-07-11) e `2646` (2026-10-12).

**Decidido em cada local (2026-12-13, #336).** A saída do compilador do próprio oráculo
lista cada multiplicação-adição que o clang contrai. Para cada uma em uma função C que o
port possui, um registro (`plans/issue-336-fma-contraction/harness/ledger/`) informa o
que o port faz: ele a funde por meio de `fma()` (`src/common/fma.ts`), deixa-a simples
porque o produto é exato, ou deixa-a sem fundir onde o laço vetorial principal do
oráculo faz isso. As chamadas a `fmin`/`fmax` passam por `src/common/libm-fminmax.ts`.
`poly_init` já era fundido antes de #336. O que segue é histórico.

**Classe.** O clang arm64 compila o binário do oráculo com `-ffp-contract=on`,
fundindo sequências selecionadas de multiplicação-adição em instruções FMA únicas; o
port roda no V8, que aplica arredondamento IEEE-754 estrito. Em entradas
idênticas bit a bit, os dois divergem em 1-2 ULP em qualquer expressão que
o compilador tenha escolhido contrair. Duas instâncias eram conhecidas, em dois locais diferentes, com
dois mecanismos de amplificação diferentes:

- **2646** — o ULP surgia dentro da solução cúbica `points2coeff`/`solve3` de
  `Proutespline` e invertia diretamente a contagem de raízes do ajustador de splines.
- **2620** — o ULP surgia no laço de extensão dos vértices do polígono de `poly_init`
  (dimensionamento de nós) e era amplificado a jusante pelo truncamento fiel para inteiro por relax do `ortho`
  até uma inversão de empate de corredor de labirinto de mesmo custo.

**Encerrada: `2646` (`0cc05181`, `fix(pathplan): mirror clang fma contraction in
spline intersection`).** Três trechos longos de arestas em smode (`edge2575`, `edge3905`,
`edge15467`) terminam em uma parede de barreira com tangente paralela, de modo que a
cúbica de interseção de `splinefits` tem uma raiz quase dupla. `points2coeff`
monta essa cúbica por cancelamento catastrófico; o oráculo funde
`route.c:397-398` e `solvers.c:43`, então o port com IEEE estrito obtinha uma contagem de
raízes diferente em `solve3`, um cruzamento espúrio e uma metade extra de `a` (maxΔ
42.09). A conclusão anterior de que isso era irredutível (“emulação de FMA em software
em todo o ajustador de splines”, com uma correção parcial refutada) foi
refutada: os pontos de contração são finitos e enumeráveis. O port agora
espelha toda contração em `points2coeff` (`route.c:397-398`),
`splineintersectsline` (371-372, 374, 360-361, 383-384), `solve3`
(`solvers.c:41, 43, 46`) e seu `solve2` embutido (80, 85), e
`solve3`/`solve2`/`solve1` foram portados de novo para a forma do C. Todas as 42.432 chamadas capturadas de
`Proutespline` de `2646` são idênticas bit a bit ao oráculo (linha do diário
“T7 land”). Diagnóstico original (ainda válido para o mecanismo):
`plans/residual-cleanup/analysis/2646-fp-contract.md`.

**Afetados (histórico):** `2620` (era structural-match, maxΔ 585; 423 diferenças
em 24 caminhos de arestas + 22 pontas de seta). **Passou a conformante em 2026-07-11**:
o port fiel do transbordo do buffer de adjacência do `sgraph` + contenção bidirecional do `chancmpid`
(veja `.agent-notes/ortho-maze-circo-rca.md`) removeu a
divergência; a entrada de aceitação foi aposentada e esta seção é mantida como
documentação da classe A8.

**O que difere.** O pipeline `ortho` (`splines=ortho`) é conformante byte a byte
com o C dadas entradas idênticas — comprovado injetando a entrada exata do labirinto do C
(coordenadas, `xsize`/`ysize`) no estágio ortho do port: 378/378 segmentos roteados
saem idênticos byte a byte, de modo que nada em `src/ortho` está em falta.
A divergência real é de 1-2 ULP na *entrada* do labirinto: o `ysize` do nó (e, por
acúmulo dentro do ranque, `ND_coord.y`) calculado no laço de extensão de vértices do polígono de `poly_init`
do C (`shapes.c`), que sob
`-ffp-contract=on` funde `R.x += sidelength*cosx` em um FMA que é ~1
ULP maior que a aritmética IEEE estrita do port (ambos os lados implementam a
expressão aritmeticamente idêntica). O `2620` tem 173 nós de polígono de largura fracionária;
todos mostram C ≥ port por 1-2 ULP. Esse ULP é amplificado — não
introduzido — pelo relaxamento de Dijkstra do `ortho`, que trunca fielmente sua
distância acumulada a cada passo (`sgraph.c:165`, espelhado pelo port como
`Math.trunc`) sobre pesos derivados de extensões brutas de células
(`maze.c:257`). A geometria deslocada em ULP inverte um empate de corredor de custo igual
em 4 arestas roteadas (caminhos + suas pontas de seta); as demais diferenças são
efeito cascata de renumeração de ±1 trilha vindo dessas 4 inversões.

**Por que foi aceito na época (mostrado por um experimento controlado; histórico).** Um
harness autônomo em C variando apenas `-ffp-contract` reproduziu os dois lados
no vértice divergente do hexágono: `-ffp-contract=on` → `310.29250168188713`
(corresponde ao oráculo), `-ffp-contract=off` → `310.29250168188707` (corresponde ao
port), com a operação divergente isolada no vértice `i=3`
(`R.x=-0.50000000000000011` fundido vs. `-0.5` não fundido). Um segundo
experimento de injeção de entrada (única variável: valores de entrada do ortho) confirmou
o amplificador: alimentar o `orthoEdges` do próprio port com o `coord`/`xsize`/`ysize` exato do C
reduz as 4 divergências de corredor a 0 — o
código do ortho não tem defeito, é apenas sensível (como o próprio roteamento de custo de labirinto do C)
a um deslocamento de 1-2 ULP em sua entrada.
Na época isso foi aceito como um artefato de compilação; agora o port também o funde.
Diagnóstico completo: `plans/ortho-2620-residual/analysis/2620-ortho-route.md`.

**Exceção emulada (não aceita): `visibility.c:area2`.** Um ponto de contração
É reproduzido bit a bit em vez de aceito: o `area2` do pathplan
compila para `fnmul`+`fmadd` (primeiro produto exato − segundo arredondado), de modo que seu
sinal não é 0 para todo ponto sobre um segmento, nem mesmo para um ponto de consulta
igual bit a bit a uma extremidade do segmento. `src/pathplan/visibility.ts` funde o mesmo
produto, e `src/pathplan/triang.ts:area2Sign` toma o sinal: a diferença simples
decide onde os sinais simples e fundido comprovadamente concordam, e o valor fundido
decide nos casos próximos de zero. Até o graphviz!5265 ([U12](#u12)) a
função era `triang.c:ccw`, e o `Pshortestpath` falhava quando esse sinal colocava uma
extremidade fora de todos os triângulos (“destination point not in any triangle”):
o `makeMultiSpline` então recorria ao roteamento simples para todo ciclo de 2 coalescido.
Desde a [#450](https://github.com/knowvah/dot-engine/issues/450), uma extremidade menos de 1e-6 para fora toma o
triângulo mais próximo, nos dois lados.
<!-- Code review: the translated divergences pages still describe
triang.c:ccw and the pre-#450 routing failure as current; the stale banner is
the only signal. Revisit if the next translation pass skips divergences.md or
graphviz!5265 ships in a pinned release. -->

---

### A9. Trigonometria da libm com 1 ULP → inversão de empate cocircular da CDT (multispline de `circo`/`twopi`) {#a9-libm-trig-1-ulp-→-cdt-cocircular-tie-flip-circo-twopi-multispline}

**Classe.** O `Math.sin`/`Math.cos` do V8 não são idênticos bit a bit ao `sin`/`cos` da libm da Apple
(comprovado: discordância de 1 ULP em `2π·4.5/8`, um dos oito
ângulos de canto do obstáculo elipse). O arredondamento trigonométrico do V8 também depende da CPU e da versão do Node: nesse ângulo, Node 22–26 em arm64 retornam o valor 1 ULP fora, enquanto Node 26 em x64 e Node 20 em arm64 retornam o valor corretamente arredondado. As varreduras e as RCAs deste registro rodaram ao lado do oráculo no host macOS arm64 dele. Os cantos do octógono circunscrito de `makeObstacle`
herdam esse ULP, de modo que as coordenadas de entrada do roteador de triângulos diferem das
do oráculo em ≤6e-14. Layouts simétricos (nós de mesmo tamanho em um ranque/anel) tornam
os quadriláteros do roteador **exatamente cocirculares** em aritmética real, de modo que o
predicado exato de incírculo fica em um fio de navalha: o ULP de entrada inverte seu sinal, a
diagonal da triangulação de Delaunay restrita se inverte, e o polígono de corredor que falhava em
`Pshortestpath` no oráculo (“destination point not in any triangle” →
recurso de spline simples) tinha sucesso no port (ou vice-versa). As splines resultantes
diferiam em ~0.2–0.5pt. Desde o graphviz!5265 ([U12](#u12)), um corredor não falha mais porque o
arredondamento coloca um vértice para fora, de modo que esse efeito da classe desapareceu; uma
diagonal invertida ainda pode escolher outro corredor. Irmão de **A3**/**A8** (agora encerradas): uma restrição irredutível de
portabilidade de ponto flutuante abaixo da semântica do código-fonte em C — igualar
exigiria reproduzir em JS o arredondamento exato de `sin`/`cos` da libm da Apple.

**Nova linha de base no 16.1.** A geometria do corredor multispline não tinha a contração FMA do clang
(radicando do canto da elipse, `mkCtrlPts`, `DIST` = sqrt(fmadd), o produto escalar de
`line_intersect`); `f66ac638` (`fix(neato): mirror fma contraction in
multispline routing geometry`) a espelhou. `241_0` do twopi e do neato — que esta classe
atribuía ao empate cocircular abaixo — passaram a **conformantes**
(aceitações aposentadas), e o `42` do sfdp mostrou não ter empate algum (é deriva
A1, veja [`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)). `241_0` do fdp
passou depois a **conformante**, após uma segunda correção no port da triangulação (ordem
dos vértices das faces após a troca de uma aresta; veja o parágrafo do fdp abaixo). `241_0` do circo passou a **conformante** com `fix(T28): use host libm cos/sin for the
ellipse obstacle 8-gon`: em arm64, o `Math.sin(9π/8)` do V8 fica 1 ULP fora do valor da libm
corretamente arredondado, o que movia um canto de cada obstáculo elíptico e invertia o
corredor (aceitação aposentada). O port agora lê os nove valores de canto de uma tabela da libm do host, de modo que o resultado não depende mais do `Math.sin` do runtime. `241_0` do sfdp foi rediagnosticado pela mesma tarefa e
agora é A1 (veja o parágrafo do sfdp abaixo).

**Afetados:** `2343`, `2239`, `share-b29`, `windows-b29` (twopi,
1–2 diferenças de posição de rótulo de aresta cada — o ULP da libm surge na
trigonometria de vértice unitário de `poly_init` (`hypot`/`atan2`/`sin`), coloca a altura calculada
de um nó um ULP além do piso de tamanho mínimo em que o oráculo cai
exatamente, e se propaga por `floor()` no carregamento da R-tree de xlabels até uma
única inversão de candidato de rótulo. Uma correção com hypot corretamente arredondado foi tentada e
REFUTADA: ela corrigiu o `2343`, mas causou regressão no `2168_3`, cujo dimensionamento de octógono
passa pela mesma chamada em que o valor do oráculo NÃO é o corretamente
arredondado — nenhuma política determinística de hypot iguala o oráculo nos dois).
O `2168_1` originalmente estava nesta classe, mas passou a
conformante quando o port emulou o `ccw` com fp-contract do oráculo
(pathplan `triang.ts`): sua falha de corredor era governada pela rejeição de extremidade de vértice
do `pointintri` com FMA, que o port reproduzia
bit a bit, de modo que o empate de ULP da diagonal da CDT não aparecia mais ali. Desde o
graphviz!5265 ([U12](#u12)), o corredor não falha em nenhum dos lados, e
`2168_1` é igual ao nativo em neato, circo, fdp e sfdp.

**Por que aceito (irredutibilidade comprovada por um experimento controlado).** A
própria CDT está exonerada: o `mkSurface` do port é um port fiel da inserção incremental
do GTS 0.7.6 (`cdt.c`: divisão 1→3 + `swap_if_in_circle` recursivo, arestas de restrição
pré-criadas e não trocáveis, imposição de restrições por
`remove_intersected_*` + `triangulate_polygon`), e
um harness autônomo em C vinculado à **biblioteca GTS real** e alimentado com as entradas do roteador, idênticas bit a bit às do port,
reproduz a triangulação do port face a face
(2168_1: 22/22; 241_0: 185/185). A avaliação racional exata do determinante de incírculo
nos dois conjuntos de entrada confirma a inversão de sinal (+1 com as entradas do
port, −1 com as do oráculo). A variável residual — a diferença de 1 ULP na
trigonometria — foi isolada comparando diretamente os padrões de bits de `Math.sin`/`sin`.

**Aceitação na trilha de mecanismo (`accepted-divergences-engines.json`).**
<a id="a9-engine-track-twopi-circo"></a> As **trilhas xdot de mecanismo** do twopi/circo
(`parity-twopi.json` / `parity-circo.json`, oráculo nativo `dot -K <engine>
-Txdot`, `test/corpus/engine-walk.ts`, comparação semântica de operações de desenho com
±0.01 — veja `test/golden/compare-xdot.ts`) fazem emergir esse mesmo mecanismo
independentemente da pesquisa SVG do mecanismo dot citada acima: twopi `2239` (1
diferença de operação de desenho — a inversão de posição do texto de rótulo de aresta `_ldraw_`, o mesmo
ULP de trigonometria de vértice unitário de `poly_init` propagando-se pela cadeia
de `floor()` da R-tree de xlabels; `2343`, `share-b29` e `windows-b29`, originalmente aceitos
sob esta entrada, foram *corrigidos* em 2026-07-11 pela contração fmadd fiel
em `polylineMidpoint` — veja o parágrafo da família b29 abaixo) e circo `241_0` (41
diferenças de operações de desenho, Δ≈0.2pt na bézier roteada da aresta `1->2` — a mesma
inversão de corredor por diagonal da CDT; diário de decisões, 2026-07-10, entrada “CDT rewritten as
faithful GTS port; 2168_3 outline-ring obstacle; 56/osage bb clobber; A9
filed”; **aposentada em 2026-10-23** — conformante desde que o port usa `cos`/`sin` da
libm do host para o octógono do obstáculo, veja a nova linha de base no 16.1 acima). Aceito no nível da trilha de mecanismo via
`test/corpus/accepted-divergences-engines.json`, cruzado com
`PARITY-twopi.md`/`PARITY-circo.md` pelo `parity-report.ts` — o mesmo cruzamento que o
`accepted.ts` faz para o `PARITY-dot.md` da trilha dot.

**circo `2475_2` e `2095_1` — empate de hypot do closestNode cocircular
(corrigido).** Em um componente de 28 nós deste grafo de 10762 nós, o
`getRotation` do circo (`circpos.c:73-92`) escolhe o nó de bloco mais próximo da
origem do layout via `hypot` para decidir a rotação do sub-bloco. Dois nós
cocirculares são efetivamente equidistantes; o `Math.hypot` corretamente
arredondado do V8 e o `hypot` da libm da Apple arredondam essa distância com 2
ULP de diferença, o que inverte o `<` estrito, seleciona um nó diferente e
gira/reflete o sub-bloco em ~20° (18 nós se movem, máx. 296.7pt; os outros 10744
nós são idênticos bit a bit, assim como a árvore de blocos, a ordem do círculo e
todo `centerAngle`). `2095_1` caía no mesmo empate (2197 diferenças de operações
de desenho, três rotações rígidas de blocos). Ambos ficaram aceitos até
2026-10-16, quando a busca do nó mais próximo passou a usar o modelo exato bit a
bit do `hypot` da Apple no port (`src/common/libm-hypot.ts`); agora ambos estão
conformes. Reprodução autônoma: `.agent-notes/circo-2475-590-repro.dot`; análise
de causa raiz completa: `.agent-notes/circo-b81-2475-rca.md`.

**twopi `2470` — ULP de coordenada radial amplificado pela R-tree de xlabels.**
(Histórico desde o graphviz 16.1.2: o `2470` saiu de todo percurso de engine com
[a renderização ignorada](#render-skip-16-1-2), e suas entradas nos registros foram retiradas.
O `twopi` nativo ainda o renderiza.)
O 2470 é um grafo de 140 arestas cujos rótulos de aresta HTML `<table>` se agrupam em
âncoras radiais quase coincidentes. Na família neato, os rótulos de aresta são posicionados
como rótulos externos pelo posicionador guloso de xlabels (`label/xlabels.c`), que
escolhe o canto candidato de menor sobreposição por meio de uma R-tree ordenada por Hilbert.
As splines e as coordenadas de nós do port correspondem ao oráculo na
precisão de emissão (zero diferenças de spline/nó/bbox, mesmo a 1e-7), mas o `ND_coord.y` radial de um nó
difere em ~2 ULP (`sin`/`cos` da libm da Apple vs. `Math` do V8) — muito
abaixo do critério de conformidade, porém ele cruza a fronteira de `floor(pos.y − sz.y/2)`
exatamente em 0 em `objplpmks`, invertendo o retângulo da R-tree desse objeto em
uma unidade. A mudança na ordem de Hilbert/agrupamento da árvore faz o `RTreeSearch` podar
um ramo diferente, de modo que ~140 rótulos pulam cada um para o canto candidato vizinho
(cada diferença é um passo fixo de (+largura, −altura de linha)). O posicionador, a ordem de objetos,
o arredondamento de retângulos, o `CombineRect` (que espelha fielmente a peculiaridade de min-min do C)
e a chave de Hilbert int32 foram verificados um a um como fiéis; a
divergência é o ULP de trigonometria radial a montante, irredutível pelo mesmo motivo
que o `1855` do twopi. Aceito em 2026-07-11; análise de causa raiz completa:
`.agent-notes/twopi-2470-rca.md` (que também documenta que a “aprovação” matinal do id
foi um artefato de um binário de oráculo desatualizado, não uma regressão do port).

**osage `1855` — borrão de fp-contract em vértices de obstáculo (osage, corrigido).** Distinto da entrada de espelho radial
do `1855` do twopi acima: no osage, os centros dos nós são exatos bit a bit em relação
ao oráculo, e as 110 diferenças de operações de desenho são três arestas roteadas por obstáculos
colocadas no lado espelhado de uma linha de nós (X exato bit a bit, Y espelhado). Os
vértices do obstáculo octógono vindos de
`circumscribed_polygon_corner_about_ellipse` (`neatosplines.c:301`) diferem
do C em 3–4 ULP porque o `-ffp-contract=on` do clang funde as cadeias `a·b±c`
em `ellipse_tangent_slope`/`line_intersection` em FMAs de arredondamento único,
enquanto o V8 arredonda cada operação: o arredondamento fundido do C colapsa uma coluna de calha
de valores x de cantos em um único double idêntico bit a bit (exatamente colinear),
e o do port a divide em dois valores com 1 ULP de diferença. Isso inverte o teste de tangência
`clear()` de visibilidade — a calha deixa de ser bloqueada —, adicionando ~20
arestas de visibilidade, e o Dijkstra resolve o empate de homotopia cima/baixo para o
lado espelhado. Experimento controlado: injetar as coordenadas exatas de obstáculo do C
no port, de resto intocado, produz **zero** arestas divergentes,
exonerando por completo a cadeia de arranjo legal, visibilidade, Dijkstra e spline; injetar apenas `cos`/`sin` da libm do C
não tem efeito. Aceito
em 2026-07-11; análise de causa raiz completa: `.agent-notes/osage-spline-family-rca.md`. Corrigido
por `af7e291b`, que modela as multiplicações-adições fundidas do oráculo: a varredura de
2026-12-16 tem o `1855` do osage passando em xdot, json e plain, então suas entradas de
mecanismos, json e plain foram retiradas. A mesma varredura retira as entradas json de
`2183`, `56` e `graphs-viewport` no fdp, que agora conformam.

**Família b29 (twopi, corrigida).** As quatro variantes b29 compartilhavam um mesmo fio
de navalha: o rótulo de aresta `EqmtTyp` (`Node14732->Node14731`) ficava em um empate
exato de seleção de lado do placeLabels cujo resultado dependia de deriva de 1 ULP do
layout do twopi nos objetos ao redor. Com a contração fmadd fiel em `polylineMidpoint`
(correção da família states, 2026-07-11), a âncora do rótulo do port passou a ser
idêntica bit a bit à do oráculo, e ainda assim o empate continuava resolvendo de modo
oposto em duas das quatro variantes (`graphs-b29`, `linux.i386-b29`), enquanto as outras
duas (`share-b29`, `windows-b29`) conformavam — e a diferença de rótulo A9 aceita do
`2343` foi totalmente eliminada. Limite: 1 operação de desenho, Δ12pt em y do rótulo. Em
2026-10-20, toda avaliação de Bézier no port passou a usar um único `bezier()` fundido,
assim como o clang contrai o `Bezier` do graphviz (`e37e72f0`). Isso eliminou a deriva a
montante: `graphs-b29` e `linux.i386-b29` agora também conformam, e suas aceitações
foram retiradas. Análise de causa raiz completa: `.agent-notes/twopi-states-rca.md`.

O mesmo fio de navalha do placeLabels aparecia na trilha do **osage** (aceito em
2026-07-11, análise de causa raiz completa: `.agent-notes/osage-small-tail-rca.md`):
`linux.i386-b29` e `share-b29` (2 diferenças de operações de desenho cada — a âncora x
de um rótulo de aresta cai em 878.28 contra 841.06, posicionada simetricamente em torno
do ponto médio de spline idêntico bit a bit, 859.67, isto é, ±metade da largura do
rótulo; as duas variantes espelham uma à outra) e `1652` (2 diferenças de operações de
desenho — duas arestas, cada uma inverte uma âncora de rótulo em torno de um ponto médio
idêntico, uma em x e uma em y, com splines e pontas de seta idênticas bit a bit; o
oráculo renderiza por completo, portanto não se trata do instável timeout nativo já
conhecido). Em todos os casos a geometria da aresta era exata bit a bit e apenas o
empate de seleção de lado do rótulo resolvia de modo oposto em entornos com deriva de 1
ULP. O `bezier()` fundido de 2026-10-20 (`e37e72f0`) eliminou essa deriva também: os
três agora conformam, assim como o `2371` do osage não aceito, e suas aceitações foram
retiradas.

A trilha do osage traz o trio `polypoly` (`graphs-polypoly`,
`share-polypoly`, `windows-polypoly`; aceito em 2026-07-11, análise de causa raiz completa em
`.agent-notes/patchwork-tail-rca.md`): a única operação divergente é o
transcendental puro `cos(π+θ)` em um vértice de quadrilátero distorcido com orientação 180 —
o `Math.cos` do V8 é corretamente arredondado, enquanto o `cos` da libm da Apple carrega um
erro de ±1 ULP dependente do argumento (de modo que só sob a libm `|cos(π+θ)| ≠
|cos(θ)|`); o delta de 1 ULP no tamanho do nó alimenta o `GRID`/`ceil` do pack, desfaz um
empate de perímetro, e o qsort coloca dois componentes nas células de empacotamento um do outro —
uma troca rígida de nós inteiros, sem erro de forma ou de roteamento. Nenhuma reescrita
determinística consegue reproduzir um transcendental de libm que não é corretamente arredondado,
a forma clássica de A9.

O mesmo mecanismo foi confirmado em 2026-07-28 no irmão maior
`tree-graphs-directed-polypoly` (`graphs/directed/polypoly.gv`, novo no
universo de 905 itens; 112 diferenças de operações de desenho, somente osage). A operação divergente
é o mesmo ponto de 1 ULP em `cos(π+θ)` do nó `9004` — os valores de `bb.x` do C e do port
correspondem à análise de causa raiz original byte a byte —, mas nesta entrada de 76 nós a
propagação passa pelo `arrayRects` do osage: o `acmpf` ordena as células de pack
pela soma bruta `width+height`, e a largura 1 ULP maior da libm faz com que
`9004` seja ordenado estritamente antes de seus irmãos rotacionados `9000/9002/9006`, enquanto
o valor corretamente arredondado do V8 deixa um empate exato de 4 vias para o
qsort instável ordenar de outra forma — células diferentes em ordem de linhas, uma troca
`9002`/`9006` e uma cascata de `fmax` de largura de coluna deslocando 8 vizinhos em x.
Alimentar o `arrayRects` do próprio port com os tamanhos de nós do C versus os tamanhos de nós do port
reproduz os 10 nós movidos da varredura com deltas em x idênticos byte a byte,
fechando a cadeia causal.

Duas outras instâncias de trilha de mecanismo tiveram a causa raiz identificada e foram aceitas em 2026-07-11
(análise de causa raiz completa: `.agent-notes/circo-edge-tail-rca.md`): twopi `241_0` (6 diferenças
de operações de desenho, atribuídas então ao mesmo empate de incírculo cocircular da CDT da
entrada do circo acima; **aposentado no graphviz 16.1** — é conformante desde
`f66ac638`, portanto a inversão de corredor 14 pt vs. 8 pt era a contração FMA
não espelhada, não um empate) e circo
`windows-tree` (10 diferenças de operações de desenho em uma aresta de leque — a trigonometria de posicionamento do circo
coloca `node2.y` um único ULP acima de `node8.y` em torno do valor exatamente simétrico 18.0, e a seleção de porta de cabeça dinâmica do `closestSide`
inverte TOP/BOTTOM
nesse empate exato; as posições dos nós e as caixas são, de resto, idênticas bit a bit às do
oráculo; **retirado em 2026-10-18** — é conforme desde que o DIST2 do port usa a forma fundida do clang, que resolve esse empate exato como o C).

**Trilha de mecanismo do sfdp — `241_0` (reclassificado de A9 → A1, 2026-10-23; retirado em
2026-12-24).** Ele não tem diferença acima de 0.01 pt desde o graphviz!5265
([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)): a deriva abaixo ainda existe e
move somente os últimos dígitos, porque os dois lados agora roteiam todos os corredores do
grafo (o nativo leva quatro pontos finais pelo novo ramo). O restante deste
parágrafo é histórico.
<a id="a9-sfdp-fp-ties"></a> A trilha xdot de mecanismo do sfdp (`parity-sfdp.json`,
`dot -Ksfdp -Txdot` nativo, ±0.5) listava aqui `241_0` como o empate de incírculo
cocircular da CDT. `fix(T28)` o rediagnosticou com um sfdp nativo instrumentado:

- `241_0` — 7 diferenças de operações de desenho na aresta 1->2 (`ptCount 8 vs 20`). O
  layout deriva a partir do primeiro termo de força repulsiva, em que o `pow(dist, 2)` da
  libm do macOS retorna 1 ULP abaixo do arredondamento correto (nível mais grosseiro,
  iteração 22; veja a entrada sobre o `pow` da libm do host nas lacunas de fidelidade de
  layout), e o resfriamento adaptativo o amplifica até posições no fio da navalha, nas
  quais a aresta 1->2 é roteada de forma diferente. Injetar os valores nativos de `pow`
  torna idênticas todas as linhas de rastreamento e o xdot final. O resíduo de roteamento
  visto com posições injetadas era em parte um artefato da injeção e em parte o
  `Math.sin(9π/8)` do V8 (1 ULP fora em arm64) no octógono do obstáculo, que o port agora toma da libm do host (a
  correção que também tornou `241_0` do circo conformante). O que restava era deriva A1.

> **`42` do sfdp reclassificado de A9 → deriva A1 (sincronização com o graphviz 16.1).** Ele estava listado
> aqui como um empate de incírculo da CDT/libm. A missão descobriu outra coisa
> ([`comparisons/sfdp-42.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/sfdp-42.md)): a antiga inversão de corredor
> era um erro de port de FMA no lado do port, na geometria do corredor multispline,
> corrigido por `f66ac638` (`fix(neato): mirror fma contraction in multispline
> routing geometry`); com posições nativas injetadas, o port agora reproduz
> o xdot nativo exatamente. O resíduo restante (deslocamentos de nós de 0.06-0.65 pt) é
> deriva iterativa, semeada por uma discordância de 1 ULP entre o `pow(dist, 2)` da libm da Apple
> e o `pow` ARM do port no nível mais grosso, amplificada
> pelos níveis mais finos — A1 (veja [A1](#a1-floating-point-determinism-force-directed-engines)).

> **`2095` reclassificado de A9 → A1-drift (2026-07-22).** Ele estava listado anteriormente
> aqui como “o irmão do hypot” (deriva abaixo de 0.7pt nas arestas de um nó de
> nome vazio `""->"4"`). Esse resíduo era um **artefato do harness**: a regex `GVTS_POS` do
> injetor de atribuição exigia ≥1 caractere de nome, de modo que o nó de nome `""` nunca
> era injetado e arrastava suas duas arestas incidentes. Com o injetor corrigido para casar
> nomes vazios (`(.+)`→`(.*)`, `src/layout/neato/splines.ts`), o `2095` do sfdp
> é injetado com **0 de resíduo** — pura deriva de forças, coberta pela classe
> A1-drift calculada, não um empate de PF de roteamento. Sua aceitação por id foi removida de
> `accepted-divergences-engines.json`. (Mesma constatação do `2095` do fdp abaixo.)

**Experimento controlado recente (2026-07-21).** Uma sonda de `hypot` nativo vs. V8
(`plans/sfdp-tracked-divergences/batch-2/hypot-ulp-probe.txt`): compilar o
`hypot` do C do sistema e comparar com o `Math.hypot` do Node em entradas representativas de desvio de
aresta plana mostra uma discordância de 1 ULP em 2 de 6 (Δ 7.1e-15 e
5.7e-14) — o fio de navalha do limiar de divisão que inverte a contagem de subdivisões.
Irredutível: nenhum hypot portátil reproduz a libm da Apple (o precedente do `arm-pow.ts`
para a mesma fronteira). `sfdp.241_0`, outrora aceito nesta classe,
era deriva A1 desde o T28 e foi retirado (veja acima).
`sfdp.42` **não** faz parte desta classe: sua entrada de registro é A1 (`comparisons/sfdp-42.md`), e a
sonda acima não a explicou.

A trilha xdot de mecanismo do **fdp** (`parity-fdp.json`, `dot -Kfdp -Txdot` nativo,
±0.5) costumava mostrar o mesmo grafo, `241_0`, como parte desta classe: com as
posições pré-roteamento exatas do oráculo injetadas, restavam 11 diferenças numéricas de
`unfilled_bezier` em uma aresta (`0->1#0`, maxΔ 3.39pt), atribuídas ao empate
de incírculo cocircular. Essa atribuição estava errada.
`fix(T9): start swapped
cdt faces at the new diagonal as gts does` (2026-10-22) encontrou um erro de port: o
`swap_if_in_circle` do GTS constrói suas duas novas faces como
`gts_face_new(en, e5, e2)` e `gts_face_new(en, e3, e4)` (`cdt.c:509-511`), e
`gts_triangle_vertices` lê uma face a partir da ordem de suas arestas, então o nativo as
lista como (v3, v4, v2) e (v4, v3, v1); o port armazenava ambas rotacionadas em uma posição, e o
`triCenter` do roteador multispline somava os vértices nessa ordem. Com a ordem
corrigida, o `241_0` do fdp coincide com o nativo em todas as trilhas (xdot pass, json
conformante, plain e stderr iguais), e suas entradas em `accepted-divergences-engines.json`
e `accepted-divergences-json.json` foram aposentadas. O `2095` do fdp, por outro lado, é **A1-drift, não A9**: injetar o
único nó de nome vazio (depois que o injetor de atribuição foi corrigido para casar
nós de nome `""`) reduz seu resíduo a zero — a “cauda A9” anterior era o
nó vazio não injetado arrastando suas arestas incidentes. A aceitação do `2095` do sfdp foi
o mesmo ponto cego — uma nova regeneração da atribuição do sfdp (2026-07-22) com o injetor
corrigido confirmou que ele também é injetado com 0, e sua aceitação foi removida (veja a
nota `2095 reclassificado` acima).

**sfdp `2168_3` — `sin` da libm da Apple com 1 ULP em `poly_init` (resolvido em 2026-12-24).** Desde o graphviz!5265 ([U12](#u12), [#450](https://github.com/knowvah/dot-engine/issues/450)), os dois lados roteiam a aresta e não imprimem nada, e o xdot é igual byte a byte; a diferença de `sin` ainda existe e não muda nenhuma saída. O restante deste parágrafo é histórico. **Afetado:** sfdp `2168_3` (somente stderr: o port emite um aviso `Pshortestpath` a mais; a execução da trilha xdot passa, pois ambos os lados recorrem a linhas retas). **O que difere:** `shapes.c:2329` calcula `temp = GAP / sin(gamma)` (port `src/common/poly-sizing.ts:379`); para gamma = 1.0092081171617377, a libm do macOS retorna 0.8464104077694533 e o V8 o valor corretamente arredondado 0.8464104077694532 (1 ULP). A diferença chega ao roteador multispline (`neatosplines.c:428,444` → `multispline.c:598`) como ponto 10/18 do roteador, y 28.391789367446776 contra …78; o trapézio cocircular (pontos 9, 10, 15, 16) é então triangulado com outra diagonal de Delaunay, de modo que o polígono de corredor da aresta 1 difere e `Pshortestpath` falha no polígono do port. **Por que aceito:** um experimento controlado que injeta apenas esse valor de `sin` torna stderr, triângulos, polígonos e xdot idênticos ao nativo (`atan2` sozinho não); as posições do sfdp são idênticas bit a bit, e foram descartados o predicado incircle, o pathplan, o hypot de `makeObstacle` e a ordem aritmética do anel de contorno. Igualá-lo exige um modelo exato em bits do `sin` da Apple, cujo código-fonte não é público; nenhum código portátil consegue reproduzi-lo (mesma fronteira do precedente `arm-pow.ts`). **Evidência:** [`plans/post-16-1-followups-2/decision-journal.md`](https://github.com/knowvah/dot-engine/blob/main/plans/post-16-1-followups-2/decision-journal.md), linha 2026-10-20 T13.

---

### A10. Limite de tamanho do `Map` do V8 no empacotamento de poliominós (`2784`, cinco mecanismos baseados em empacotamento) {#a10-v8-map-size-limit-in-polyomino-packing-2784-five-pack-based-engines}

**Situação no graphviz 16.1.3: ativa, mas fora dos percursos e sem entradas desde
2026-12-25** (último parágrafo desta seção). O 16.1.3 satura o tamanho da página
([#358](https://github.com/knowvah/dot-engine/issues/358),
`lib/common/emit.c:init_job_pagination`), e o port também, então `2783` e `2784`
são conformant no survey do `dot`. O limite em si não mudou. O port lança
`Map maximum size exceeded` nos dois ids, nos cinco mecanismos, em xdot, `json` e
imagemap (30 de 30 execuções, 2026-12-14). O oráculo 16.1.3 com patches conclui: em `2783`
com `circo` ele imprime o step 2147483647 e 2.011.656.764 células, os mesmos números a que o
port chega, com 68,4 GB residentes (2026-12-15).

O restante desta seção descreve o graphviz 16.1.2.

**Afetados:** `2784` e `2783` em `circo`, `twopi`, `neato`, `fdp` e `sfdp`. O port
lança erro nas varreduras xdot, `json` e imagemap dos cinco mecanismos. Nas varreduras
`plain`, o próprio oráculo nativo não termina dentro do orçamento de 300 s da varredura,
então essas linhas são erros do oráculo (`2783` em `sfdp` `plain-ext` é a exceção: o
nativo termina e o port lança erro). O nativo leva de 180 a 410 s nessas entradas, então
uma linha `json` ou imagemap também pode aparecer como erro do oráculo quando a máquina
está carregada. No `dot`, no `osage` e no `patchwork`, ambos passam.

O `2783` tem a mesma forma do `2784` e entrou nas varreduras no graphviz 16.1.2. No
16.1.2, suas 15 linhas de erro do port não tinham entrada no registro, então os dashboards as
mostravam como erros do port não aceitos, e o mesmo ocorria com as linhas `json` do `2784` em
`twopi`, `neato`, `fdp` e `sfdp`. De `1ac8efd5` até as entradas do 16.1.3 acima, nenhuma das
30 linhas tinha uma.

**O que acontece.** `lib/pack/pack.c` registra as células que um componente ocupa em
um `PointSet`. Para `2784` (um único nó com 3e16 pt de altura, `splines="ortho"`), a
aritmética inteira fiel de `step`/posicionamento precisa de 2.011.656.764 células; o nativo
16.1.0 conclui em 482 s usando 67,3 GB residentes (pico de 101 GB). O `PointSet` do port
é um `Map` do JavaScript, que o V8 limita a 2^24 entradas, então ele lança
`Map maximum size exceeded`.

**Por que aceito.** Um limite de runtime abaixo do código, não uma lacuna de lógica; a causa é
a aritmética fiel de `97fcccd8` (antes dela o port calculava um layout pequeno e
errado e nunca chegava ao limite). O resultado aceito é um erro lançado
em vez de um veredito `diverged`, por isso, até 2026-12-26, as entradas em
`accepted-divergences-engines.json`, `accepted-divergences-json.json` e
`accepted-divergences-map.json` declaravam `verdict: "port-error"` com
`errIncludes: "Map maximum size exceeded"`. Evidência:
[`comparisons/2784-pack-cells.md`](https://github.com/knowvah/dot-engine/blob/main/comparisons/2784-pack-cells.md).

**Excluídos dos percursos desde 2026-12-25.** Os dois ids estão em
`test/corpus/engine-exclusions.json` para esses cinco mecanismos: o nativo precisa de minutos
e de cerca de 65 GB a cada vez para confirmar esse limite. Suas entradas de registro foram
retiradas. Uma falha diferente nesses ids
não apareceria mais nos percursos.

### A11. Ordem das faces de Delaunay no GTS com entrada degenerada — ENCERRADA {#a11-gts-delaunay-face-order-on-degenerate-input}

Encerrada por [U13](#u13): o oráculo triangula sem o GTS e dá suas faces em uma ordem fixa, que o port segue ([#433](https://github.com/knowvah/dot-engine/issues/433)). O GTS numerava as faces na ordem de uma tabela indexada por ponteiro, então a própria ordem do nativo mudava entre execuções: 60 execuções sobre uma entrada degenerada deram 22 saídas. `test/triangulation/oracle.test.ts` compara as faces com as do C, em ordem.

### A12. Sem o prefixo `<stdin>: ` nos erros do lexer {#a12-no-stdin-prefix-on-lexer-errors}

**Afetados:** Erros de sintaxe DOT relatados pelo lexer (`aagerror`) no stderr.

**O que difere.** A CLI nativa `dot`, ao ler a entrada padrão, imprime `<stdin>: syntax error in line N …`; o port imprime a mesma mensagem sem o prefixo `<stdin>: `.

**Por que aceito.** `aagerror` (`lib/cgraph/scan.l:157`) acrescenta `InputFile: ` somente quando `InputFile` está definido. A CLI o define como `<stdin>` ao ler a entrada padrão; o ponto de entrada de biblioteca `agmemread`, que o port espelha, o deixa indefinido e não imprime prefixo. O port não tem CLI, então não há `InputFile` a informar. A sonda de stderr normaliza o prefixo na comparação.

### A13. Cor de preenchimento liberada na reprodução de `_background` (svg) — ENCERRADA {#a13-freed-fill-in-the-background-replay}

O graphviz 16.1.3 libera as cores das paradas de um `bgcolor` em gradiente depois que o `emit_xdot` reproduz as operações de desenho do grafo, não antes (issue upstream [2884](https://gitlab.com/graphviz/graphviz/-/issues/2884)). Uma operação sem cor de preenchimento própria agora imprime a primeira parada do gradiente também na saída nativa, como o port sempre fez. `src/gvc/emit-xdot.test.ts` e `draw-replay-a13` comparam os dois exatamente.

### A14. Uma aresta auxiliar por par de clusters irmãos (`2475_1`, dot) {#a14-one-auxiliary-edge-per-pair-of-sibling-clusters}

**Afetados:** `2475_1` no `dot`, um grafo com 5.711 clusters irmãos. Com o heap padrão do V8 (4.192 MB na máquina de referência), a renderização do port termina em `JavaScript heap out of memory`; por isso a pesquisa do dot dá a este único id um heap maior (`PORT_HEAP_MB` em `test/corpus/survey.ts`).

**O que acontece.** `separate_subclust` (`lib/dotgen/position.c:454`) adiciona ao grafo de restrições da coordenada x uma aresta auxiliar para cada par de clusters irmãos cujos intervalos de `rank` se sobrepõem, e todas permanecem alocadas até `remove_aux_edges`. Em `2475_1` todos os pares se sobrepõem: 16.304.905 arestas. O nativo 16.1.0 gasta cerca de 423 B em cada uma e atinge um pico de 8,41 GB residentes. O port constrói as mesmas arestas na mesma ordem (`separateSubclust`, `src/layout/dot/position-cluster.ts`).

**Por que aceito.** O crescimento é do próprio algoritmo em C, quadrático no número de clusters irmãos, e o pico do nativo sozinho é o dobro do heap padrão do V8. A parte própria do port foi removida: uma aresta auxiliar custava 995 B, porque cada uma carregava também dois objetos `Port` e um `Map` de atributos vazio; agora custa 458 B. Na tabela, `cN` são os primeiros N clusters de `2475_1`, e cada célula traz o pico de memória residente e o tempo de execução.

| Entrada | Pares de clusters | Nativo 16.1.0 | Port antes da correção | Port |
|---|---:|---|---|---|
| c400 | 79.800 | 89 MB, 0,8 s | 539 MB, 6,0 s | 374 MB, 5,4 s |
| c800 | 319.600 | 257 MB, 4,8 s | 812 MB, 27 s | 665 MB, 26 s |
| c1600 | 1.279.200 | 844 MB, 35 s | 2.424 MB, 131 s | 1.621 MB, 131 s |
| `2475_1` | 16.304.905 | 8,41 GB, 1.412 s | `JavaScript heap out of memory` | 10,15 GB, 4.197 s, `conformant` |

Evidência: [issue #145](https://github.com/knowvah/dot-engine/issues/145).

### A15. Strings de cor escapadas em `fill=` e `stroke=` do svg {#a15-colour-strings-escaped-in-svg-fill-and-stroke}

**Afetados:** Saída svg para uma lista de cores cujo primeiro item é um nome de cor conhecido e cujos itens seguintes contêm `"`, `&`, `<` ou `>`, no preenchimento de um nó de ponto ou no preenchimento de uma ponta de seta, por exemplo `fillcolor="red:\" onclick=\"x"`.

**O que difere.** Para svg, um nome de cor conhecido mantém a string inteira da lista, e o nativo a grava bruta no atributo (`svg_print_paint`, `plugin/core/gvrender_core_svg.c:126`), de modo que `"` encerra o atributo e `onclick="x"` vira um atributo à parte: `<ellipse fill="red:" onclick="x" …>`. O port escapa a string como XML: `<ellipse fill="red:&quot; onclick=&quot;x" …>`. O preenchimento do texto (`svg_textspan`) é escapado da mesma forma. Uma string de cor sem esses quatro caracteres é gravada byte a byte como o nativo a grava.

**Por que aceito.** É uma correção de segurança, feita por decisão do mantenedor (#319, 2026-12-11) no lugar da regra do ADR-0003 de que só uma correção upstream carregada pode mudar o comportamento do port: a saída do nativo permite que um DOT não confiável adicione atributos, como manipuladores de eventos, ao SVG. Issue upstream: https://gitlab.com/knowvah/graphviz/-/work_items/20. `src/render/svg-color-sink.test.ts` fixa a saída escapada para a sonda `plans/issue-319-render-audit/harness/probes/review/color-sink.gv`.

### A16. Um caractere parcial no fim de uma string xdot é descartado {#a16-partial-character-in-an-xdot-string}

**Afetados:** texto xdot escrito à mão ou por outra ferramenta, quando a contagem de bytes de uma string termina dentro de um caractere multibyte. Esse texto vem de três lugares: `_background`, um atributo de desenho armazenado que o `-Tjson` lê de volta (por exemplo, `_tldraw_`) e um que o `getDrawOps` lê porque o renderizador não o substituiu (por exemplo, `_draw_` em um nó invisível). O Graphviz nunca escreve uma contagem assim. Não se conhece nenhuma entrada do corpus que contenha uma.

**O que difere.** A string termina no seu último caractere inteiro. O nativo (`lib/xdot/xdot.c:parseString`) mantém também os primeiros bytes do seguinte, que não são UTF-8 válido: `T 1 2 0 5 1 -ÿ` tem o texto `""` no port e o byte único `C3` no nativo. Uma mensagem que nomeia a string muda com ela: para `S 5 -bold中` o nativo avisa que o estilo `bold` + `E4` não é suportado, e o port lê o estilo suportado `bold` e não imprime nada. O número de operações e o indicador de erro de análise são os mesmos: os dois param na contagem e descartam as operações depois dela, sem aviso.

**Por que aceito.** Decisão do mantenedor na [#330](https://github.com/knowvah/dot-engine/issues/330): o fluxo de operações segue o C, e o caractere parcial é descartado. `src/xdot/parse-string-bytes.test.ts` o fixa em relação à saída da libxdot.

### A17. Olho de peixe topológico: posições finitas onde o C divide por zero {#a17-topological-fisheye}

**Afetados:** somente `@knowvah/dot-engine/topfish`, para um grafo de um nó, um cujos nós estão todos em um mesmo lugar ou em uma mesma linha, ou um com tantos nós em um mesmo lugar que uma vizinhança inteira (até 41 itens) não tem extensão.

**O que difere.** O `rescale_layout_polar` do Smyrna (`lib/topfish/rescale_layout.c`) divide pela altura do layout e pelo comprimento médio das arestas em volta de cada item, e dá NaN ou infinito quando um deles é 0. O port sempre dá posições finitas dentro da área. Ele também mostra o foco como um item próprio quando mais de `fineNodes` nós estão sobre ele, onde o C pode mesclá-lo. Quatro coisas não têm efeito sobre quais figuras estão certas, mas fazem as do port diferirem de uma execução específica do Smyrna: a ordem dos vizinhos (a do C segue endereços de memória), a escolha entre duas diagonais de pontos em um círculo, os números aleatórios (fixos aqui) e a área, que não é truncada para números inteiros.

**Por que aceito.** Um visualizador não consegue desenhar um nó em NaN. O [ADR-0009](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0009-topological-fisheye.md) lista cada diferença com o seu motivo. `test/topfish/oracle.test.ts` compara cada passo com o do C e fixa para quais grafos o C não dá posição finita; `src/topfish/topfish.test.ts` verifica a do port nos mesmos grafos.

### A18. Remoção de sobreposição: as arestas de Delaunay de pontos em um círculo — ENCERRADA {#a18-delaunay-edges}

Encerrada por [U13](#u13): o oráculo agora segue as mesmas regras que o port ([ADR-0010](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0010-exact-delaunay-triangulation.md)), e todas as 14 linhas xdot aceitas passam, assim como suas linhas `json`, imagemap e `plain`. Não resta nenhuma entrada. De 2026-12-23 ([#430](https://github.com/knowvah/dot-engine/issues/430)) até então, o port tomava a diagonal a partir do ponto de menor número entre quatro pontos em um círculo, onde o nativo tomava a que o GTS por acaso alcançava, e o port mantinha arestas da envoltória convexa que o GTS deixava de fora. A [página de comparação](https://github.com/knowvah/dot-engine/blob/main/comparisons/delaunay-a18.md) guarda o registro.

---

## Correções upstream incorporadas (série U) {#u-series}

O oráculo de conformidade é o graphviz 16.1.3 mais os patches em
`test/corpus/oracle-patches/`
([ADR-0003](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0003-upstream-fix-forward.md),
[ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
A correção U1 foi integrada upstream depois da tag 16.1.3, como `e0c59b69a` (graphviz 17.0.0).
O patch incorporado é agora esse commit integrado, aplicado por cherry-pick sobre a tag
16.1.3.
Uma linha só entra na série U depois que seu merge request upstream é registrado
(ADR-0003, D2); o patch é incorporado a partir daí, e o port segue a correção do
C. Uma correção que existe apenas como branch ou issue no fork fica onde está
(por exemplo, em A15 ou na parte 10). Uma entrada da série U não é um delta aceito:
o port e o oráculo com patches concordam, e o patch é removido quando a correção
chega a uma versão que fixamos.

U2 a U4 foram incorporados em 2026-12-12, antes do port
([#374](https://github.com/knowvah/dot-engine/issues/374)). O port segue U2
desde a [#376](https://github.com/knowvah/dot-engine/issues/376), U3 desde a
[#377](https://github.com/knowvah/dot-engine/issues/377) e U4 desde a
[#378](https://github.com/knowvah/dot-engine/issues/378).

| U# | Correção | Upstream (MR/issue) | Patch | Status | Remover quando |
|---|---|---|---|---|---|
| U1 {#u1} | `canon` em `-Tplain` e `-Tplain-ext` não lê mais memória liberada ao imprimir um rótulo que não precisa de aspas ([#266](https://github.com/knowvah/dot-engine/issues/266)) | [graphviz!5152](https://gitlab.com/graphviz/graphviz/-/merge_requests/5152) / [graphviz#2876](https://gitlab.com/graphviz/graphviz/-/issues/2876) | `0001-cgraph-agstrcanon-fix-always-return-the-caller-s-buf.patch` (upstream `e0c59b69a`) | integrado upstream (17.0.0), incorporado ao 16.1.3 | na mudança da fixação para uma versão que contenha `e0c59b69a` |
| U2 {#u2} | Um nó que está em um cluster e em um conjunto de ranks sai do cluster, seja qual for o primeiro na entrada, de modo que clusters e conjuntos de ranks não são mais unidos: `rank.c:collapse_sets` executa os conjuntos de ranks antes dos clusters. Altera 1308, 1308_1, 1514, 1581, 2521, 2759, 2759_1, 2760, 2761, 2761_1, 2762, 2762_1 e 2825 | [graphviz!5195](https://gitlab.com/graphviz/graphviz/-/merge_requests/5195) / [graphviz#2760](https://gitlab.com/graphviz/graphviz/-/issues/2760) | `0002-dotgen-rank-fix-collapse-rank-sets-before-clusters.patch` (upstream `7bc51aef8`) | integrado upstream, incorporado ao 16.1.3; o port o segue desde a [#376](https://github.com/knowvah/dot-engine/issues/376) | na mudança da fixação para uma versão que contenha a correção integrada |
| U3 {#u3} | Um conjunto restrito ao primeiro e ao último rank ao mesmo tempo fica no primeiro, com um aviso, em vez de formar um ciclo (`trouble in init_rank`): `rank.c:minmax_edges`. Um conjunto está no primeiro rank como `min` ou `source`, e no último como `max` ou `sink`. Altera 1328 e 2745 | [graphviz!5211](https://gitlab.com/graphviz/graphviz/-/merge_requests/5211) / [graphviz#2745](https://gitlab.com/graphviz/graphviz/-/issues/2745) | `0003-dotgen-minmax_edges-fix-do-not-put-one-set-on-both-t.patch` (upstream `4807dd738`) | integrado upstream, incorporado ao 16.1.3; o port o segue desde a [#377](https://github.com/knowvah/dot-engine/issues/377) | na mudança da fixação para uma versão que contenha a correção integrada |
| U4 {#u4} | `concentrate=true`: as pontas finais (head) de arestas mescladas são recortadas no próprio nó, arestas repetidas de e para clusters são desenhadas uma vez, e arestas para portas diferentes de um nó não são mais descartadas. Altera 2764, 2764_1, 2765, 2765_1 e graphs-b15 | [graphviz!5212](https://gitlab.com/graphviz/graphviz/-/merge_requests/5212) / [graphviz#732](https://gitlab.com/graphviz/graphviz/-/issues/732), [graphviz#695](https://gitlab.com/graphviz/graphviz/-/issues/695), [graphviz#449](https://gitlab.com/graphviz/graphviz/-/issues/449) | `0004-common-clip_and_install-fix-detect-reversed-edges-by.patch`, `0005-dotgen-fix-concentrate-repeated-edges-to-and-from-cl.patch`, `0006-dotgen-mergevirtual-fix-compare-ports-when-reusing-a.patch` (upstream `864ff4d98`, `9d92fadfd`, `8ef1a9aee`) | integrado upstream, incorporado ao 16.1.3; o port o segue desde a [#378](https://github.com/knowvah/dot-engine/issues/378) | na mudança da fixação para uma versão que contenha a correção integrada |
| U5 {#u5} | O neato não libera mais um polígono duas vezes, nem vaza memória, quando o roteamento de uma única aresta falha: `multispline.c:genroute`, `neatosplines.c:makeSpline` | [graphviz!5184](https://gitlab.com/graphviz/graphviz/-/merge_requests/5184) / [graphviz#2883](https://gitlab.com/graphviz/graphviz/-/issues/2883) | `0007`, `0008`, `0009` (upstream `6ff8b0fc9` sem o aumento de revisão dos plugins, `842a7cf1f`, `54fcdfaab`) | integrado upstream, incorporado ao 16.1.3; só memória, nada a portar | na mudança da fixação para uma versão que contenha a correção integrada |
| U6 {#u6} | `mode=hier` com mais dimensões que nós não escreve mais além dos vetores de direção: `stress.c:sparse_stress_subspace_majorization_kD` | [graphviz!5193](https://gitlab.com/graphviz/graphviz/-/merge_requests/5193) / [graphviz#2888](https://gitlab.com/graphviz/graphviz/-/issues/2888) | `0010` (upstream `7ca2a9cbe`) | integrado upstream, incorporado ao 16.1.3; o port o segue | na mudança da fixação para uma versão que contenha a correção integrada |
| U7 {#u7} | `mode=KK` com `model=circuit` ou `model=mds` indexa suas matrizes pelo id do nó, não pelo número de sequência. `model=circuit` agora dá um layout circuit em um grafo conexo; antes, sempre avisava e usava caminhos mais curtos: `circuit.c:circuit_model`, `neatoinit.c:mds_model` | [graphviz!5194](https://gitlab.com/graphviz/graphviz/-/merge_requests/5194) / [graphviz#2889](https://gitlab.com/graphviz/graphviz/-/issues/2889) | `0012` (upstream `4e1ec91f8`) | integrado upstream, incorporado ao 16.1.3; o port o segue | na mudança da fixação para uma versão que contenha a correção integrada |
| U8 {#u8} | O fdp limpa os ponteiros de nós derivados quando libera o grafo derivado, e o libera quando o layout de um cluster falha: `fdpgen/layout.c` | [graphviz!5198](https://gitlab.com/graphviz/graphviz/-/merge_requests/5198), [graphviz!5200](https://gitlab.com/graphviz/graphviz/-/merge_requests/5200) / [graphviz#2891](https://gitlab.com/graphviz/graphviz/-/issues/2891) | `0011`, `0013`, `0014`, `0015` (upstream `e1cdadf8f`, `5d3e7ce8d`, `a8503da7c`, `92b342996`) | integrado upstream, incorporado ao 16.1.3; o port também os limpa, sem mudança na saída | na mudança da fixação para uma versão que contenha a correção integrada |
| U9 {#u9} | O `gvpack` mantém seus clones de clusters fora dos registros de entrada e para somente em erros, não em avisos | [graphviz!5202](https://gitlab.com/graphviz/graphviz/-/merge_requests/5202), [graphviz!5203](https://gitlab.com/graphviz/graphviz/-/merge_requests/5203), [graphviz!5221](https://gitlab.com/graphviz/graphviz/-/merge_requests/5221) / [graphviz#2239](https://gitlab.com/graphviz/graphviz/-/issues/2239), [graphviz#2892](https://gitlab.com/graphviz/graphviz/-/issues/2892) | `0016`, `0017`, `0018` (upstream `9f697e4cc`, `b257aea96`, `ff376b9dd`) | integrado upstream, incorporado ao 16.1.3; o `gvpack` não está portado | na mudança da fixação para uma versão que contenha a correção integrada |
| U10 {#u10} | `TB_balance` soma os pesos das arestas em 64 bits: `common/ns.c` | [graphviz!5230](https://gitlab.com/graphviz/graphviz/-/merge_requests/5230) / [graphviz#2899](https://gitlab.com/graphviz/graphviz/-/issues/2899) | `0019` (upstream `fc6e494c4`) | integrado upstream, incorporado ao 16.1.3; nada a portar: o port soma os pesos como doubles, que não dão a volta | na mudança da fixação para uma versão que contenha a correção integrada |
| U11 {#u11} | A remoção de sobreposição prism só considera que dois nós se sobrepõem quando eles de fato se sobrepõem. Desde o Graphviz 12.0.0, quaisquer dois nós em altura parecida contavam, por mais distantes que estivessem, então o prism os mantinha separados e não conseguia encolher um layout que tinha espaço. Uma posição NaN não faz mais a varredura travar e encerrar: `overlap.c:get_overlap_graph`, `comp_scan_points` | [graphviz!5263](https://gitlab.com/graphviz/graphviz/-/merge_requests/5263) / [graphviz#2919](https://gitlab.com/graphviz/graphviz/-/issues/2919), [graphviz#2556](https://gitlab.com/graphviz/graphviz/-/issues/2556) | `0025`, `0026` | registrado | quando for fixada uma versão que o contenha |
| U12 {#u12} | Um ponto final de aresta que um erro de arredondamento coloca logo fora do polígono de roteamento (menos de 1e-6) não faz mais o `Pshortestpath` falhar: o triângulo mais próximo o recebe. Antes, o dot perdia a aresta, e os outros mecanismos a desenhavam, e quaisquer arestas paralelas, em um único caminho de recurso: `shortest.c:Pshortestpath`, `findtri`; `triang.c:ccw` passa a ser `area2`. Altera graphs-structs, tree-doc-dotguide-structs, tree-doc-infosrc-record e tree-graphs-directed-structs no dot, e alguns de 2168_1 a 2168_4, 241_0, 241_1, 42 e tree-graphs-undirected-ngk10_4 no circo, twopi, neato, fdp e sfdp | [graphviz!5265](https://gitlab.com/graphviz/graphviz/-/merge_requests/5265) | `0027`, `0028` | registrado; o port o segue desde a [#450](https://github.com/knowvah/dot-engine/issues/450) | quando for fixada uma versão que o contenha |
| U13 {#u13} | A triangulação de Delaunay não usa mais o GTS. Ela é exata, toma a diagonal a partir do ponto de menor número entre os pontos de um mesmo círculo e dá o mesmo resultado em toda execução. Atende à remoção de sobreposição prism, ao `smoothing` do sfdp e ao roteamento de arestas em torno de obstáculos, onde outros triângulos podem dar outra rota: `delaunay.c:delaunay_tri`, `get_triangles`, `UG_graph`, `mkSurface`; novos `triangulation.c`, `delaunator.c`, `constrained.c`, `predicates.c`. Encerra A11 e A18 | [graphviz!5266](https://gitlab.com/graphviz/graphviz/-/merge_requests/5266), [graphviz!5267](https://gitlab.com/graphviz/graphviz/-/merge_requests/5267), [graphviz!5268](https://gitlab.com/graphviz/graphviz/-/merge_requests/5268), [graphviz!5269](https://gitlab.com/graphviz/graphviz/-/merge_requests/5269) / [graphviz#2920](https://gitlab.com/graphviz/graphviz/-/issues/2920) | `0029` a `0036` | registrado (os três últimos como rascunhos); o port o segue desde a [#433](https://github.com/knowvah/dot-engine/issues/433) | quando for fixada uma versão que o contenha |

**Histórico do U1.** Até o patch 0001, o rótulo liberado era um bug aceito do oráculo
(classe A4, "canon() use-after-free"). `canon` (`lib/common/output.c`) liberava
a referência feita por `agstrdup` antes de retornar a string, então o nativo imprimia um
rótulo vazio ou ilegível para texto como `\N` seguido de outro texto. O port
imprimia o texto correto. O oráculo com patches também imprime esse texto. Das 64
entradas `plain` aceitas que se apoiavam nisso, 57 foram retiradas: todo id em todo
mecanismo, exceto `graphs-b56`. As 7 entradas de `graphs-b56` ficaram, com um novo motivo:
o nativo grava o byte Latin-1 bruto desse rótulo sob `charset=latin1`, e o port
imprimia UTF-8. A #207 retirou essas 7 também: com entrada em bytes, o port grava o
mesmo byte bruto ([A5](#a5-invalid-input-bytes-encoding-representation)).
O upstream corrigiu o defeito na origem: o `e0c59b69a` integrado faz o
`agstrcanon` (`lib/cgraph/write.c`) sempre retornar o buffer do chamador, e no
16.1.3 esse commit substituiu o patch original de `output.c`.

## Ports pendentes do 16.1.1 {#pending-16-1-1-ports}

O oráculo passou do graphviz 16.1.0 para o 16.1.1 ([ADR-0002](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0002-graphviz-16.1.1-oracle.md)). Cada mudança upstream abaixo afasta alguns ids do port, que ali ainda segue o 16.1.0, até que a mudança seja portada. As contagens vêm da classificação da nova linha de base (`plans/graphviz-16-1-1-rebaseline/classification/`), que rastreou até uma causa cada mudança de veredito entre os dois oráculos. Não são deltas aceitos: cada um é trabalho em aberto na sua issue.

| issue | mudança upstream | ids que mudaram no 16.1.1 | engines |
|---|---|---|---|
| [#158](https://github.com/knowvah/dot-engine/issues/158) | `flat_reorder` ignora um rank cujas arestas planas de entrada são restritas | 34 ids do survey conformant → diverged (23) ou structural-match (11), entre eles `2368` e `2592`; `2854_1` e `2855` não travam mais no nativo e agora são conformant. Goldens: `dot-newrank-cluster-ranksame`, `dot-pack-flat-label` e 10 `pt-issue-*` fixtures (`test/golden/known-failing.json`) | `dot`; os 34 ids também saem de todo percurso de engine, que pega os ids conformant do survey |
| [#164](https://github.com/knowvah/dot-engine/issues/164) | permutação de segmentos ortho a partir do `rand()` da libc | 6: circo `1658` (agora um erro do oráculo), `1880`, `1990`; twopi `2168_5`, `2183`, `2643` | `circo`, `twopi` (`splines=ortho`) |
| [#149](https://github.com/knowvah/dot-engine/issues/149) | `write_body` escreve as arestas depois dos nós de um corpo, na ordem de criação | 2: `1514`, `1581` | `-Tdot`, `-Txdot` saída |
| [#162](https://github.com/knowvah/dot-engine/issues/162) | fazer o layout falhar quando uma aresta auxiliar é longa demais | 1: `1314` | `dot` |
| [#159](https://github.com/knowvah/dot-engine/issues/159) | `flat_edges` conta arestas `other` rotuladas e não adjacentes para o rank abomination | 1: `2723` (o nativo travava no 16.1.0; agora ele sai com 1 e um SVG, que o port ainda não produz) | `dot` |
| [#151](https://github.com/knowvah/dot-engine/issues/151) | rejeitar um caminho cujas caixas são todas degeneradas | 1: `2778` (mesmo padrão de `2723`) | `dot` |
| [#163](https://github.com/knowvah/dot-engine/issues/163) | o atributo não documentado `compact` é removido | nenhum id do corpus; goldens `dot-newrank-compact-three`, `dot-newrank-compact-weak` | `dot` |
| [#150](https://github.com/knowvah/dot-engine/issues/150), [#152](https://github.com/knowvah/dot-engine/issues/152)–[#157](https://github.com/knowvah/dot-engine/issues/157), [#160](https://github.com/knowvah/dot-engine/issues/160), [#161](https://github.com/knowvah/dot-engine/issues/161), [#165](https://github.com/knowvah/dot-engine/issues/165) | o restante das mudanças de comportamento do 16.1.1 | nenhum no corpus ou nos goldens | — |

As entradas que chegam a cada mudança são rastreadas em [#148](https://github.com/knowvah/dot-engine/issues/148).

**Status no graphviz 16.1.2:** toda issue desta tabela está fechada e sua mudança foi
portada. A tabela é mantida como histórico. Os 34 ids da #158, os 4 da #160, o `2783`
(#164) e 14 entradas que o 16.1.1 adicionou voltaram a ser conformant no `dot` e estão de volta em
todas as varreduras.

## Ports do 16.1.2 {#pending-16-1-2-ports}

O oráculo passou do graphviz 16.1.1 para o 16.1.2
([ADR-0004](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0004-graphviz-16.1.2-oracle.md)).
A classificação da nova linha de base
(`plans/graphviz-16-1-2-rebaseline/classification/`) rastreou até uma causa cada resultado que
mudou. Apenas duas mudanças upstream movem um resultado do corpus: a renderização ignorada,
descrita na próxima seção, e a mudança de `mapc`. Nenhuma é um delta aceito. A mudança de
`mapc` está portada ([#303](https://github.com/knowvah/dot-engine/issues/303)): o `mapc` agora
procura o nome de uma extremidade de aresta no mapa de clusters e mantém o cluster quando
`is_a_cluster` vale, de modo que uma extremidade que nomeia um cluster `cluster=true` ou com
variação de maiúsculas vira uma aresta de cluster, como no nativo. Seu único id no corpus,
`2717` no fdp (o nativo travava e encerrava no 16.1.1 e renderiza no 16.1.2), tinha um nó extra
`domestic_cats`; agora ele é igual ao layout majoritário do nativo em svg, xdot, `-Tdot`,
`plain` e `json`, e o imagemap já era conformant. O `2717` do nativo é não determinístico: em
20 sorteios por formato ele dá um de dois layouts, o majoritário em 13 (`plain`) a 18 (`json`)
deles (`plans/issue-303-mapc-is-a-cluster/harness/survey.md`). A renderização ignorada não está
portada ([#299](https://github.com/knowvah/dot-engine/issues/299)): o port mantém o
comportamento da libgvc e renderiza depois de um erro de layout. Seus 26 ids do survey do `dot`
e 5 ids de mecanismo são erros do oráculo, e seus 3 goldens mantêm a referência do 16.1.1; veja
[renderização ignorada no 16.1.2](#render-skip-16-1-2).

O graphviz 16.1.2 adiciona sete entradas. A [#298](https://github.com/knowvah/dot-engine/issues/298)
admitiu seis delas no corpus: `2745`, `2762`, `2762_1`, `2764`, `2764_1`
e `2870_3`. `2762`, `2762_1`, `2764` e `2764_1` são conformant em svg, xdot,
`-Tdot`, `plain`, `json` e no imagemap; `2745` era uma renderização ignorada até o
oráculo com patches aceitar o graphviz!5211 ([U3](#u3)). `2764` e
`2764_1` são as entradas upstream para o recurso alternativo de `conc_slope` quando um nó não
tem arestas de entrada ou de saída, que a [#301](https://github.com/knowvah/dot-engine/issues/301)
portou: nessas duas entradas, o port então restringia a inclinação final de uma aresta
como o 16.1.2 faz, e o desenho era o mesmo, porque o trecho da rota que essa inclinação
molda fica dentro do nó head. Nenhuma saída mudou então nas 21 entradas `concentrate=true`
do corpus (126 linhas de id e formato no `dot`), inclusive as dessas duas.
Desde o graphviz!5212 ([U4](#u4)), a aresta repetida que chegava ao recurso alternativo
não é roteada, então nenhuma das duas entradas chega mais a ele.
`2870_3` lançava erro no port até a [#300](https://github.com/knowvah/dot-engine/issues/300)
portar a mudança que o corrigiu no nativo (`flat_edges` ignora laços próprios na
varredura de `other`, de modo que um laço rotulado no rank 0 não adiciona mais um rank vazio); ele agora
é conformant nos mesmos seis formatos. A sétima, `2760`, foi
colocada em quarentena como `oracle-crash`: o nativo 16.1.2 morre nela com uma falha de
segmentação, e o upstream marca o seu teste como falha esperada. O oráculo 16.1.3 com patches
a renderiza ([U2](#u2)), e o port é igual a ele nos mesmos seis formatos
desde a [#376](https://github.com/knowvah/dot-engine/issues/376), então a
[#357](https://github.com/knowvah/dot-engine/issues/357) a admitiu.
O 16.1.3 sem patches ainda morre nela com uma falha de segmentação.

A [#298](https://github.com/knowvah/dot-engine/issues/298) também admitiu seis
entradas que estavam em quarentena como `oracle-crash` mas não fazem o oráculo travar e encerrar:
`2746`, `2761`, `2761_1` e três arquivos fora de
`tests/`, `tree-doc-infosrc-record`, `tree-doc-dotguide-structs` e
`tree-graphs-directed-structs`. O nativo 16.1.2 sai com 1 em cada uma com um erro de
layout, então as seis eram renderizações ignoradas; `2761` e `2761_1` renderizam desde que o oráculo
incorpora o [U2](#u2), e os três ids `tree-*` desde que incorpora o [U12](#u12).

**Situação no graphviz 16.1.3:** [#298](https://github.com/knowvah/dot-engine/issues/298), [#300](https://github.com/knowvah/dot-engine/issues/300)–[#303](https://github.com/knowvah/dot-engine/issues/303)
e [#314](https://github.com/knowvah/dot-engine/issues/314) estão fechadas e portadas, e a [#299](https://github.com/knowvah/dot-engine/issues/299) foi fechada como não
portada (a renderização ignorada, próxima seção).

## Ports do 16.1.3 {#pending-16-1-3-ports}

O oráculo passou do graphviz 16.1.2 para o 16.1.3
([ADR-0006](https://github.com/knowvah/dot-engine/blob/main/docs/adr/0006-graphviz-16.1.3-oracle.md)).
A classificação do rebaseline (`plans/graphviz-16-1-3-rebaseline/classification/`) rastreou cada resultado que mudou até uma causa: uma mudança do 16.1.3, um commit do port na main, um registro desatualizado ou variância do nativo. Duas mudanças upstream movem um resultado do corpus. Nenhuma é um delta aceito; cada uma é trabalho em aberto na sua issue, rastreado a partir da [#363](https://github.com/knowvah/dot-engine/issues/363), a menos que sua linha diga que está portada.

| issue | mudança upstream | ids que mudaram no 16.1.3 | mecanismos |
|---|---|---|---|
| [#358](https://github.com/knowvah/dot-engine/issues/358) | `ranksep` e `init_job_pagination` saturam (`f9c0849b3`, `9602a6669`) | 2: `2783` e `2784`, conformant → structural-match no survey do `dot`. Ambos saíram de todos os percursos (56 linhas). Portado: os dois são iguais ao nativo no `dot` de novo, e as tabelas mudam no próximo survey | `dot`; todo percurso de mecanismo os perde |
| [#362](https://github.com/knowvah/dot-engine/issues/362) | `deriveGraph` e `genPorts` do fdp ordenam os nós por `ND_id` (`eb0eda57c`, upstream 2879) | 10 linhas em 7 ids, todos não determinísticos no oráculo no 16.1.2 e determinísticos agora. `1652`, `2108`, `2371` e `2475_2` passam; `2475_1` diverge por deriva do solver; no `json`, `share-b124` é conformant e `tree-doc-infosrc-plugins` aceito. O port já ordena pela criação, como o 16.1.3 | `fdp` |
| [#359](https://github.com/knowvah/dot-engine/issues/359), [#360](https://github.com/knowvah/dot-engine/issues/360), [#361](https://github.com/knowvah/dot-engine/issues/361), [#365](https://github.com/knowvah/dot-engine/issues/365) | saturação de peso em `basic_merge` (#359: portada, com o restante de `basic_merge` e `merge_oneway`. Um grafo cujos pesos mesclados passavam de INT_MAX lançava erro e agora é desenhado. As outras somas de peso dão a volta como as do nativo desde a [#403](https://github.com/knowvah/dot-engine/issues/403): `merge_chain`, o fator de `group` e o `merge` do newrank. Uma soma que dá a volta até um peso negativo lança o erro de limite de 32 bits, onde o nativo trava e encerra ou sai com 1; veja [#397](https://github.com/knowvah/dot-engine/issues/397)); operações de texto de `_background`; barras invertidas escapadas em `parseString` (#361: a análise está portada, com a [#330](https://github.com/knowvah/dot-engine/issues/330); as operações de texto que ela alimenta em `_background` não são desenhadas até a #360); `pack` lê `sortv` como sem sinal (#365: portado. Um `sortv` negativo agora dá a volta e ordena seu componente por último, como o nativo faz; o port o lia como 0 e o ordenava primeiro. A leitura segue a libc do macOS, que lê no máximo 512 caracteres do número, o que a glibc não faz, então um oráculo compilado no Linux lê um `sortv` mais longo de outro jeito. Os componentes do dot só recebem um `sortv` de um subgrafo `_cc_<n>` do usuário, que o port ainda não reutiliza, [#349](https://github.com/knowvah/dot-engine/issues/349)) | nenhum nos percursos do corpus nem nos goldens | `dot`; xdot; xdot; `pack` |

### Entradas do 16.1.3 {#inputs-16-1-3}

O graphviz 16.1.3 adiciona sete entradas: `2750`, `2753`, `2754`, `2879`, `2880`,
`xdot_span` e `xdot_slash_span`. Elas ficaram em quarentena como `pending-input`
até a [#357](https://github.com/knowvah/dot-engine/issues/357) admiti-las,
com `2760` (seção anterior).

- **Conformant no `dot`:** seis delas e `2760` são iguais ao nativo 16.1.3 com patches
  em svg, xdot, `-Tdot`, `plain`, `json` e no imagemap.
  - `2753` e `2754` são uma mesma entrada duas vezes: `flat_edges` com `nslimit1=0`.
  - `2880` usa `splines=ortho`.
  - `xdot_span` e `xdot_slash_span` não desenham nenhuma operação `T` em nenhum dos lados.
    A segunda etapa do upstream para `xdot_slash_span` (`neato -n1`) aguarda a
    [#399](https://github.com/knowvah/dot-engine/issues/399).
- **`2750` no `dot`:** o nativo sai com 1 sem saída. A saída vem da
  biblioteca, não da renderização ignorada do comando `dot` (próxima seção):
  `lib/common/ns.c:x_cutval` relata `Error: overflow when computing edge
  weight sum` e sai. O port imprime a mesma linha e lança um
  `RenderError` (`src/layout/dot/ns-range.ts:cutvalOverflow`). Por isso sua linha
  no survey indica `oracle-error`.
- **Outros mecanismos:** nos sete outros mecanismos, todos os oito ids são iguais ao nativo
  nos mesmos seis formatos, exceto estes:

| ids | mecanismo | diferença | causa | issue |
|---|---|---|---|---|
| `2753`, `2754` | `sfdp` | o triângulo é desenhado em outra orientação | [A1](#a1-floating-point-determinism-force-directed-engines): `pow(dist, 2)` em `spring_electrical_embedding` arredonda um quase empate de modo diferente na libm do macOS e no `pow` do port; `pcp_rotate` transforma a deriva em uma rotação | [#257](https://github.com/knowvah/dot-engine/issues/257) |
| `2750` | `sfdp` | as posições derivam no máximo 0.037 pt | A1, o mesmo quase empate de `pow` | [#257](https://github.com/knowvah/dot-engine/issues/257) |

Os oito ids ainda não têm linhas no survey nem nos percursos. Eles entram no survey e nos
percursos na próxima execução completa do mantenedor. A classificação é
`plans/issue-357-corpus-1613-inputs/classification.md`.

## Renderização ignorada no 16.1.2 (não portada, #299) {#render-skip-16-1-2}

O graphviz 16.1.3 mantém a renderização ignorada; as contagens desta seção são no 16.1.3.

Desde o graphviz 16.1.2, o comando `dot` não renderiza quando o layout relatou um
erro (commit upstream `19b33b581`, `cmd/dot/dot.c:main`): ele sai com 1 e não escreve
nada. O graphviz 16.1.1 também saía com 1, mas escrevia o documento com o layout pela metade. O
port ainda renderiza essas entradas, como o 16.1.1 fazia.

O mantenedor decidiu na [#299](https://github.com/knowvah/dot-engine/issues/299):
não portar. Em um erro de layout (`agerr` no nível de erro), o `dot` nativo 16.1.2
não escreve nada e sai com 1. O port renderiza o desenho e relata o erro
por `console.error`, ou a um handler definido com `agseterrf`, como fazem o
`gvLayout` seguido do `gvRender` da libgvc. Um desenho renderizado depois de um erro
relatado vem de um layout que falhou no meio do caminho, então pode estar incompleto.

Um programa que queira a renderização ignorada do `dot` pode construí-la a partir do relato do erro:
instale um handler com `agseterrf`, renderize, restaure o handler anterior (a
chamada o retorna) e descarte o desenho quando o handler tiver recebido o pedaço
`"Error"`. Cada mensagem chega ao handler em pedaços: o nível (`"Error"`
ou `"Warning"`), depois `": "`, depois o texto. O handler vale para o processo inteiro,
não por renderização, e substitui o console: sem handler, os erros vão para
`console.error` e os avisos para `console.warn`.

- A mudança upstream está no comando, não na biblioteca. Em
  `cmd/dot/dot.c:main` (linhas 70-77 no 16.1.2), o laço sobre os grafos de entrada
  chama `agreseterrors()` depois de `gvLayoutJobs` e chama `gvRenderJobs` somente
  quando ela retorna 0. O ramo `-P` (`gvPluginsGraph`, linhas 61-63) ainda
  calcula o layout e renderiza sem a verificação.
  `agreseterrors` (`lib/cgraph/agerror.c:185`) retorna o maior nível de erro que
  o `agerr` viu desde a última redefinição e o limpa, de modo que um aviso não faz a
  renderização ser ignorada, e um erro faz.
- Nenhuma função de biblioteca chama `agreseterrors`. No 16.1.2, quem a chama são o `dot`
  (`cmd/dot/dot.c:71` e `:75`) e a GUI Qt `gvedit`
  (`cmd/gvedit/csettings.cpp:405`), dois programas.
- Portanto, um programa que linka a libgvc e chama `gvLayout` e depois `gvRender` ainda
  obtém o desenho depois de um erro de layout. O port é uma biblioteca e faz o que
  a libgvc faz.

A sonda é `digraph { ordering=bogus; a -> b }`
(`plans/issue-299-render-skip-docs/harness/`):

| build | código de saída | saída | relato do erro |
|---|---|---|---|
| `dot` nativo 16.1.2 com patches, `-Tsvg` | 1 | 0 bytes | stderr `Error: ordering 'bogus' not recognized.` |
| `dot` nativo 16.1.1 com patches, `-Tsvg` | 1 | 1306 bytes | a mesma linha |
| port, `renderSvg(src, 'dot')` | n/a | 1294 bytes, 2 nós | `console.error`: `Error: ordering 'bogus' not recognized.` |
| port, com um handler definido por `agseterrf` | n/a | o desenho | o handler recebe `"Error"`, `": "`, `"ordering 'bogus' not recognized.\n"` |

Sem um documento nativo, não há o que comparar, então cada linha abaixo é um
erro do oráculo, não uma divergência e não um delta aceito. Nem toda linha
`oracle-error` é uma renderização ignorada: a saída nativa de `2750` vem da
biblioteca ([entradas do 16.1.3](#inputs-16-1-3)), por isso ele não está nesta tabela.

**Survey do `dot`, 26 ids**, pelo primeiro erro que o layout relata. 25 estavam no
survey no 16.1.1 (todos conformant, exceto `2781` e `2781_1`, que eram
structural matches). O outro 1 foi admitido pela
[#298](https://github.com/knowvah/dot-engine/issues/298): `2746`. A nova execução
do survey no 16.1.3 o registra como erro do oráculo.

| primeiro erro | ids |
|---|---|
| `trouble in init_rank` | `1213-1`, `1213-2`, `1939`, `2471`, `2796` |
| `in checkpath, all bounding boxes are below threshold` | `2773`, `2773_1`, `2774`, `2774_1`, `2776`, `2778`, `2780` |
| `Edge length … larger than maximum … allowed` | `1314`, `2758`, `2776_1`, `2781`, `2781_1` |
| `in routesplines, Pshortestpath failed` | `1332`, `2470` |
| `in routesplines, Proutespline failed` | `2746` |
| `in routesplines, illegal values of prev … and next …` | `2723` |
| `lost … edge` | `1323`, `1323_1` |
| `Syntax error: non-space string used before <TABLE>` | `2516` |
| `No or improper image file` | `2619_1`, `2619_2` |

Outros quatro ids, `1581`, `2761`, `2761_1` e `2825`, estavam na tabela
(`install_in_rank` e `rebuild_vlists: lead is null for rank 1`) até o
oráculo com patches aceitar o graphviz!5195 ([U2](#u2)). O nativo agora renderiza os quatro, e
o port é igual a ele desde a [#376](https://github.com/knowvah/dot-engine/issues/376). Suas linhas
no survey continuam como erros do oráculo até o próximo survey completo. Em `2761` e `2761_1`, o
port lançava erro, porque o layout de um componente empacotado ignora uma etapa de
minimização de cruzamentos que falhou ([#235](https://github.com/knowvah/dot-engine/issues/235)). Essa
lacuna continua aberta no código, mas nenhuma entrada conhecida chega mais a ela.

Outros dois ids, `1328` e `2745`, estavam na linha `trouble in init_rank` até
o oráculo com patches aceitar o graphviz!5211 ([U3](#u3)). O nativo agora renderiza os dois, com
um aviso, e o port é igual a ele desde a
[#377](https://github.com/knowvah/dot-engine/issues/377). Suas linhas no survey continuam como
erros do oráculo até o próximo survey completo.

Outros quatro ids, `graphs-structs`, `tree-doc-infosrc-record`,
`tree-doc-dotguide-structs` e `tree-graphs-directed-structs`, estavam na
linha `Pshortestpath failed` até o oráculo com patches aceitar o graphviz!5265
([U12](#u12)). O nativo agora roteia a aresta de porta de registro deles, e o port é igual a ele
desde a [#450](https://github.com/knowvah/dot-engine/issues/450). Suas linhas no survey
continuam como erros do oráculo até o próximo survey completo. `1332` e `2470` ainda falham, nos
dois lados: `triangulation failed` vem primeiro, e os triângulos feitos até
então estão a 9.8 e 450 pt do ponto final.
<!-- Code review: these distances and the four-end-point count of sfdp 241_0
come from an uncommitted findtri trace of libpathplan. Revisit if the figures
must be re-derived, for example when graphviz!5265 changes upstream. -->

Desde a
[#302](https://github.com/knowvah/dot-engine/issues/302), o port relata o
`in routesplines, Proutespline failed` e o `lost 00 1 edge` de `2746` como o nativo faz, e
ainda escreve um documento onde o nativo não escreve nenhum (a renderização ignorada, não
portada, [#299](https://github.com/knowvah/dot-engine/issues/299)); o
teste é `src/layout/dot/proutespline-fail-2746.test.ts`.

Outros cinco ids, `1879`, `2619`, `2821_0`, `2821_1` e `2821_2`, constavam na
linha de imagem até a
[#314](https://github.com/knowvah/dot-engine/issues/314): o harness executava o nativo
a partir da raiz do repositório, onde as imagens que suas entradas citam não são encontradas.
O nativo agora roda a partir da raiz do corpus, como faz a suíte de testes upstream, e os
workers do port dimensionam imagens como o nativo
(`test/corpus/corpus-image-sizer.ts`). A nova execução do survey no 16.1.3 encontrou todos os
cinco conformant, e eles voltaram a todos os percursos.

**Todos os outros percursos.** Os percursos `-Tdot`, xdot, `json`, imagemap e `plain` e
todos os sete percursos de mecanismo pegam seus ids do conjunto conformant do survey. Dos
29 ids examinados que deixaram de renderizar no 16.1.2 (os 25 acima, e `1328`,
`1581`, `2825` e `graphs-structs`, que renderizam de novo), 16 estavam nesse conjunto, então esses 16
não são mais percorridos em nenhum mecanismo ou formato: `1213-1`, `1213-2`, `1323`, `1323_1`, `1328`, `1332`, `1581`,
`1939`, `2470`, `2471`, `2516`, `2619_1`, `2619_2`, `2796`, `2825` e
`graphs-structs`. Suas entradas aceitas nos registros por mecanismo foram
retiradas. A maioria deles ainda renderiza no nativo nos outros mecanismos (89 dos
112 pares de id e mecanismo), então os mecanismos perdem cobertura que poderiam manter.
<!-- Code review: the "89 of the 112" count was taken before #377 made 1328
render on dot, and before #450 made graphs-structs. Revisit if the other-engine pair counts are re-derived. -->
`1879` e `2619` também ficaram fora dos percursos até a #314, e voltaram a eles na
nova execução do 16.1.3; `1328`, `1581`, `2825` e `graphs-structs` voltam a eles no
próximo survey completo.

**No próprio mecanismo, 5 ids** (linhas xdot, `json`, imagemap e `plain`, todas
aprovadas no 16.1.1):

| mecanismo | ids | erro |
|---|---|---|
| `twopi` | `2095` | `use of weight=0 creates disconnected component` |
| `fdp` | `1221`, `1767`, `2721`, `graphs-b53` | `node … is contained in two non-comparable clusters` (o port ainda não imprime este, [#256](https://github.com/knowvah/dot-engine/issues/256)) |

Os registros de erro do oráculo rotulam esses cinco como `native-crash`, porque o
classificador não tem outra classe para "toda tentativa falhou"; o nativo sai com 1 sem
saída e não trava nem encerra de forma anormal.

**Goldens, 3:** `pt-issue-31-inline`, `pt-issue-31-rubebe` e
`pt-issue-31-zuduxu` mantêm sua referência do graphviz 16.1.1, porque o 16.1.2 e o 16.1.3
não escrevem nenhuma (`test/golden/inputs/PROVENANCE.md`).

## Cauda longa rastreada (atributos e casos de borda do `dot`) {#tracked-long-tail-dot-attribute-edge-case}

Nos **padrões**, o mecanismo `dot` corresponde ao binário C com uma tolerância
determinística estreita no corpus golden (o veredito `conformant`; veja a nota no
início). As diferenças restantes são a **cauda longa de atributos e
casos de borda** — a parte historicamente difícil de qualquer port do Graphviz. Diferentemente dos
deltas aceitos acima, estas *serão* fechadas; elas são rastreadas ao vivo, com
contagens, em
[`PARITY-dot.md`](https://github.com/knowvah/dot-engine/blob/main/test/corpus/PARITY-dot.md):

| Categoria | O que difere |
|---|---|
| **path-structure** | Roteamento de splines de arestas em configurações específicas (por exemplo, alguns casos de arestas planas e de corredores densos). |
| **element-count** | Um recurso que emite mais/menos elementos SVG que o C em certos grafos. |
| **color-stroke** | Diferenças na emissão de traço/preenchimento para atributos de estilo específicos. |
| **parser-gap** | Um pequeno número de entradas DOT que o parser ainda não aceita por completo. |

Se o seu grafo usa apenas atributos comuns e o mecanismo `dot`, você quase
certamente está no caminho de correspondência com tolerância determinística. Se um layout parecer errado, consulte o `PARITY-dot.md` para
essa classe de entrada — provavelmente é um item rastreado com uma missão de correção fixada no oráculo,
não uma incógnita.

> **Nota sobre os casos dependentes de rótulos.** A classe de medição de texto (A2) está encerrada —
> nenhum grafo `dot` é aceito sob ela atualmente. Um grafo que hoje está em
> structural-match é uma lacuna rastreada, não um delta de métricas de fonte.

### Pontas de seta de arestas opostas com `concentrate=true` {#concentrate-true-opposing-edge-arrowheads}

Quando `concentrate=true` mescla um par antiparalelo (`A->B; B->A`) em uma única
aresta sobrevivente, essa aresta deve desenhar uma ponta de seta em **ambas** as extremidades. Isso agora está
portado (o ramo `conc_opp_flag` de `arrow_flags`; veja
`src/common/splines-clip.ts:arrowFlags`), de modo que `graphs-b135`, `167` e `2087`
correspondem (a divergência de `element-count` por ponta de seta ausente e seu efeito colateral de `@d`
de spline sem recorte desapareceram).

Alguns grafos com concentrate **mantêm um resíduo separado, preexistente**, que a
correção da ponta de seta **não** resolve — é um delta de posição de **coordenada x** de nó
(simplex de rede de x / porta de bússola), não um defeito de ponta de seta:

- **`graphs-b15`, `graphs-b69`** — os grandes grafos “elevador” de registros/clusters.
  O concentrate é ativado e mescla corretamente; o resíduo é um delta de ~1pt em x de nó
  que se amplifica em uma diferença de `element-count`/`@d` de spline. A emissão da
  ponta de seta em si agora está correta (o b69 ganha seus polígonos de ponta de seta ausentes). Veja
  a nota de agente `b69-concentrate-undermerge` para a causa raiz da coordenada x.
- **`1453`** — ainda diverge por uma causa de `element-count` de nível superior sem relação
  com a ponta de seta do conc_opp_flag.
- **`2825`** — na época desta correção de ponta de seta, divergia por uma causa de
  `element-count` de nível superior sem relação com o conc_opp_flag (nenhuma mesclagem de par oposto
  é disparada ali); desde então fechado pela missão fix-2825-rebuild-vlists,
  veja A4 acima. Ele calcula o layout sem erro desde a #376.

Esses são itens rastreados de coordenada x / estruturais, **não** bugs de ponta de seta.

### Lacunas de fidelidade de layout da missão de fidelidade 2.0 (neato, sfdp, fdp, twopi, circo) {#layout-fidelity-gaps-from-the-2-0-fidelity-mission-neato-sfdp-fdp-twopi-circo}

A missão de fidelidade 2.0 fez com que valores de atributos não portados falhassem de forma explícita (veja a
tabela `UNSUPPORTED_FEATURE` em
[Erros e exceções](https://github.com/knowvah/dot-engine/blob/main/docs-site/guide/errors.md)).
Ela deixou o seguinte, registrado em `plans/v2-fidelity/decision-journal.md`.

**Explícito.** Somente o `label_scheme=1` e `3` do sfdp com `overlap=prism` ou `false`, nos
quais o nativo trava e encerra ([abaixo](#native-crashes-port-gaps)).

**Lacunas conhecidas, ainda silenciosas.** O port renderiza estas sem erro e
difere do Graphviz nativo. Encontradas pela missão `v2-silent-gaps`
(`plans/v2-silent-gaps/decision-journal.md`); não são deltas aceitos.

- **O aviso “Unrecognized overlap value” de `getAdjustMode` não é emitido.**
- **Vértices de polígonos rotacionados podem diferir do nativo nos últimos bits
  (irredutível: biblioteca matemática do host).** O `poly_init` orienta cada vértice com
  `atan2`, `hypot`, `sin` e `cos`. Com entradas idênticas bit a bit, a libm do macOS e
  o V8 retornam últimos bits diferentes (por exemplo, `atan2(0x3fd6a09e667f3bce,
  0xbfd6a09e667f3bca)`: libm `…21d1`, V8 `…21d2`; `hypot` no vértice seguinte:
  libm `…fffd`, V8 `…fffe`), de modo que uma caixa com `orientation=20` tem y do vértice
  `-18` no port e `-17.999999999999996` no nativo. O próprio Graphviz nativo
  varia com a libm da plataforma, e um navegador não consegue chamá-la. A aritmética própria do port
  corresponde à do C (ordem de `RADIANS` corrigida; 776 de 1664 coordenadas de
  vértices amostradas são idênticas bit a bit, as demais diferem apenas pela libm). Efeito:
  veredictos de `polyOverlap` de toque exato podem se inverter; com vértices nativos, todo
  veredito corresponde.
- **O sfdp pode diferir do nativo no macOS (irredutível: `pow` da libm do host).**
  Diagnosticado com um sfdp nativo instrumentado: as posições permanecem idênticas bit a bit
  até que um termo de força repulsiva, `pow(dist, 1 - p)` (`spring_electrical.c`,
  `p = -1`, portanto `pow(x, 2)`), retorna 1 ulp a menos que `x*x` na libm do macOS
  (`pow(1.4116727416983157, 2)`: libm `1.9928199296540394`, corretamente arredondado
  `…396`; no macOS `pow(v, 2) != v*v` para 20 de 16201 `v` amostrados). Isso altera
  o `Fnorm` da iteração no último bit; o resfriamento adaptativo do sfdp o amplifica
  em um layout diferente (frequentemente espelhado). O `armPow` do port é o `pow` das
  optimized-routines da ARM (glibc ≥ 2.28), isto é, o que o Graphviz no Linux calcula;
  o oráculo no macOS é o ponto fora da curva. Descartados: semeadura (valores explícitos de `start=`
  correspondem), `pcp_rotate` (a mesma entrada dá a mesma saída), posições e o
  termo atrativo (idênticos bit a bit). Exemplo: um triângulo isolado `a--b; a--c; b--c`
  com a semente padrão.
- **O fdp pode diferir do nativo por causa de `cos`/`sin` da libm do host.** O
  fdp segue o Graphviz posterior ao 15.0.0 (repulsão pela distância hypot,
  `Mlimit`), com o `hypot` da libm do host reproduzido bit a bit
  (`src/common/libm-hypot.ts`, 0 divergências em 400k amostras). O `atan2` nos
  pontos de porta de cluster (`layout.c:getEdgeList`, `tlayout.c:initPositions`)
  é calculado com arredondamento correto (`src/common/libm-atan2.ts`, 0 erros em
  100k amostras), o que coincide com a libm do macOS, exceto nas raras entradas
  em que o macOS não arredonda corretamente (cerca de 0,4% das entradas
  aleatórias; `windows-KW91` e `share-b106` encontram uma). O `conc_slope` do
  dot (`splines.c`, com `concentrate=true`; no port, `concSlope`) chama o mesmo
  modelo em suas quatro chamadas a `atan2` desde
  [#370](https://github.com/knowvah/dot-engine/issues/370); todas as outras
  chamadas a `atan2` usam `Math.atan2`. `cos`/`sin` no
  posicionamento das portas (`T_Wd * cos(alpha)`) não são modelados (decisão
  sobre #209), e uma diferença de 1 ulp ali entre a libm do macOS e
  `Math.cos`/`Math.sin` do V8 ainda move o layout: no macOS,
  `cos(-2.3840764867756761)` fica a 1 ulp do valor do V8, e o laço de forças do
  fdp amplia isso para cerca de 3 polegadas. A entrada golden
  `parallel-cluster-ldbxtried` e as linhas do corpus `graphs-ldbxtried`,
  `tree-graphs-directed-ldbxtried`, `share-ldbxtried`, `graphs-b15`,
  `graphs-b51`, `2796`, `tree-doc-infosrc-plugins` e
  `tree-doc-dotguide-compound` (um `bb` de cluster deslocado em 1.6e-14) diferem
  só por isso: com os valores do macOS injetados, igualam o nativo (graphviz
  16.1.3).
- **A ordem de empates do VPSC segue a ordem de criação, não o endereço de heap.** O `IncVPSC::splitBlocks` nativo percorre um `std::set<Block*>` ordenado por endereço de heap enquanto insere nele, e `CmpNodePos` desempata posições pelo endereço; a saída nativa de `overlap=vpsc|ipsep` e de `mode=ipsep` com restrições varia de uma execução para outra quando há empate de posições (um caso deu 21 resultados distintos em 300 execuções). O port ordena os empates pela ordem de criação e sempre visita os blocos novos, então sua saída é determinística. Os empates de eventos de varredura seguem o libc++: o port inclui um port do seu `std::sort`, então a ordem de empates coincide com a nativa. Ela equivale a uma execução nativa amostrada nos casos de empate verificados. O caso de 40 nós (`dir1 n40`), que antes não coincidia com nenhum de 29 resultados nativos amostrados, está explicado: em 332 execuções nativas, a `libvpsc.a` do oráculo deu 17 saídas distintas, enquanto uma cópia nativa que ordena apenas `Blocks` por índice de criação deu 1 em 332, e o port é igual a essa saída bit a bit. A ordem de endereço dos blocos é toda a diferença nesse caso; a afirmação foi medida apenas em `dir1 n40` (acompanhamento 110).

### `dim`, `dimen` e `z` (neato, sfdp) {#dim-dimen-and-z-neato-sfdp}

neato e sfdp calculam o layout em `dim` dimensões em todos os modos, limitadas ao `MAXDIM` (10) do C. `dim=3` sozinho calcula em 3-D mas imprime 2 coordenadas; `dimen=3` sozinho define `dim` como 3 e imprime 3; `dim=11 dimen=11` imprime 10. A coordenada z só está disponível pelos atributos `pos` e `z`; `getLayout` não muda. fdp, circo, twopi, osage e patchwork continuam em 2-D, como o C impõe. `mode=hier` acima de 2-D parte de um layout de (`dim`-1) dimensões por meio de `opt_smart_init` (`constrained_majorization.c:95`, `stress.c:874`), que está portado; um grafo `mode=hier` sem aresta dirigida ou sem hierarquia agora é renderizado em vez de lançar erro. `mode=major start=self` ainda lança erro. O ramo do renderizador `GVRENDER_DOES_Z` (`lib/common/emit.c:1660,2734`) não está portado: precisa de um dispositivo que desenhe z, e nenhum aqui desenha.

### Falhas nativas e variação por endereços do heap (parte 10) {#native-crashes-and-heap-address-variation-part-10}

Cada item diz o que o nativo faz e o que o port faz.

- **`mode=hier dim=3` com `len=0.001`.** O nativo morre por sinal: 3 de 8 execuções com 19 nós (SIGBUS) e 8 de 8 com 27 nós (SIGBUS, SIGSEGV, SIGTRAP). A pilha é `mfm_alloc` sob `stress_majorization_kD_mkernel`, o que mostra corrupção do heap; o ponto exato não está provado. O port renderiza, e onde o nativo sobrevive (19 nós, 5 de 8 execuções) é idêntico byte a byte.
- **Os segundos layouts do fdp no mesmo grafo variam com endereços do heap no nativo.** `deriveGraph` e `genPorts` comparam ponteiros de nós (`lib/fdpgen/layout.c:466,501,637`). Em 12 execuções nativas cada, o render 2 de `graphs-fdp` como `plain` cai em 2 classes (1 e 11 execuções) e `1581` como `dot` em 2 classes (8 e 4 execuções); o port é idêntico byte a byte à classe de 1 execução de `plain` e fica a menos de 5e-13 da classe de 4 execuções de `dot`. Um nativo recompilado com essas três comparações sobre `ND_id` se repete 8 de 8 e é idêntico byte a byte ao port em `plain`. Uma escolha só do port: o `attach_attrs` nativo termina com `undoClusterEdges` (`lib/common/output.c:403-404`). Os escritores `json` e `json0` do port desfazem os proxies antes de escrever, como o C faz; seus escritores `dot` e `xdot` leem os proxies `__0:`, então para eles o desfazer roda no próximo layout, não na renderização.
  Issue no fork: https://gitlab.com/knowvah/graphviz/-/work_items/4 (branch `fix/fdp-pointer-compare`).
- **neato em um subgrafo.** O nativo saiu com 139 ao dispor ambos os subgrafos do único grafo testado, um subgrafo simples e um cluster. O port devolve uma saída.
- **`sep` ou `esep` sem um número.** Para um valor vazio, espaços ou um `+` sozinho,
  `sscanf` retorna EOF, que `parseFactor` (`lib/neatogen/adjust.c:1019`) toma por
  sucesso: o nativo continua com dois números não inicializados. O port não lê nenhuma
  margem do atributo, então vale a margem padrão.

### Falhas do nativo e travamentos nos ports de 2026-12 {#native-crashes-port-gaps}

- **`label_scheme=1` ou `3` com `overlap=prism` ou `false` (sfdp).** O nativo
  trava e encerra em toda execução: `get_edge_label_matrix` (`lib/sfdpgen/post_process.c`)
  deixa `x00` nulo nesses esquemas, e `StressMajorizationSmoother_smooth`
  o lê. O port lança `UNSUPPORTED_FEATURE`. Os esquemas `2` e `4` renderizam, mas
  o próprio nativo variava entre execuções em alguns grafos na última medição, com o GTS
  ([U13](#u13)).
- **`splines=compound` com uma aresta que começa dentro de outro nó (fdp).**
  O nativo nunca termina: `Pobspath` (`lib/pathplan/cvt.c`) volta a partir de um
  nó sem predecessor e lê `dad[-1]`. O port encerra essa volta e
  desenha a aresta.
- **Pesos de arestas cujos valores de corte passam de 2147483647 (dot).** O nativo soma os valores
  de corte em um `int` (`treeupdate`, `lib/common/ns.c`). Quando essa soma dá a volta, o nativo
  muitas vezes entra em laço sem fim ou trava e encerra. O port mantém a soma exata e desenha o
  grafo. Onde o nativo também desenha um, os dois foram iguais
  ([#403](https://github.com/knowvah/dot-engine/issues/403)).
- **`ratio` com rótulos de aresta sob `neato -n2` ou `-n3`.** O nativo lê texto de rótulo
  que já liberou, e trava e encerra. O port mantém os rótulos.

### Resultados da parte 11

- **Strings longas na saída `xdot` e `dot` (fechado).** O nativo quebra um valor entre aspas com uma barra invertida final após 128 colunas, ou após o `linelength` do grafo raiz quando é 0 ou pelo menos 60 (`lib/cgraph/write.c:160-195,670-677`). O port agora quebra as strings da família `_draw_` do mesmo jeito, idênticas byte a byte ao nativo.
- **fdp `json` e `json0` com arestas para clusters (fechado).** O nativo desfaz os proxies de arestas de cluster antes de escrever o json (`lib/common/output.c:403`); o port imprimia os proxies `__0:` e agora os desfaz primeiro. O fdp nativo 16.1.1 terminava com 139 em `2717` em todos os formatos; o 16.1.2 o renderiza, e desde a [#303](https://github.com/knowvah/dot-engine/issues/303) o `json` do port é igual ao layout majoritário do nativo (o `2717` do nativo variava entre dois no 16.1.2; o 16.1.3 dá somente esse).
- **`mode=sgd` em 2-D (aceito, A1).** O port modela o `hypot` da libm do macOS em `lib/neatogen/sgd.c:223` com `src/common/libm-hypot.ts`. O layout ainda difere do nativo no último bit de `exp` (`sgd.c:216`), em no máximo 0,01 ponto no grafo testado. Um modelo de `exp` do macOS não está planejado (#133, PR 119). Quando os dois nós de um termo coincidem, o layout é NaN, como o do nativo ([#208](https://github.com/knowvah/dot-engine/issues/208); veja [A6b](#a6b-degenerate-nan-layout)).
- **Um subgrafo renderizado antes de sua raiz, em fdp e osage (fechado).** O nativo imprime os valores de atributo armazenados (uma renderização posterior mantém `_draw_`, `_ldraw_` e `xdotversion` de uma anterior), imprime `inf` e `nan` como o printf do C e testa a caixa de spline de cada aresta contra o recorte da página (`edge_in_box`, `lib/common/emit.c:2692`). O port agora faz as três coisas e iguala o nativo, exceto um valor da caixa delimitadora de um cluster na deriva própria do fdp (1.6e-11 contra -3.3e-11). O próprio fdp nativo varia com os endereços do heap (`lib/fdpgen/layout.c:466,501,637`), inclusive na primeira renderização de `graphs-fdp`, então a comparação usa o nativo sem essas comparações. Como efeito colateral, `1581` em svg ganha dois grupos `<g id="edgeN">` vazios para laços próprios rotulados, como o nativo.

---

## Intencionalmente não portado (não objetivos) {#intentionally-not-ported-non-goals}

Estes são limites de escopo deliberados, não bugs. A biblioteca visa **SVG**
(mais os formatos de texto intermediários `json` / `xdot` / `dot` / `plain` / imagemap).

- **Outros formatos de saída.** Raster (PNG/JPG/GIF/WebP/BMP), PostScript/PDF/EPS
  e backends de GUI/interativos estão fora do escopo. Use a saída SVG e converta
  depois se precisar de um raster.
- **Paginação por `page=` para SVG.** O `dot` nativo também não pagina SVG (o
  dispositivo SVG não define nenhum sinalizador de paginação), de modo que `page=` é uma operação nula neste caminho nas duas
  implementações — documentado aqui apenas por ser um ponto comum de
  confusão.
- **`gvpr`** (a linguagem de script de processamento de grafos) — fora do escopo.
- **Wrappers de conveniência em C++** (`cgraph++`, `gvc++`) — a API em C é portada
  primeiro; uma camada de conveniência idiomática em TypeScript, se desejada, seria um
  pacote separado.
- **`fontnames=svg|ps` na medição de texto no navegador.** No navegador, o
  medidor de canvas constrói sua fonte a partir da lista de famílias `fontnames=native` do alias PostScript
  (`Times-Roman` → `Times, serif`), a mesma
  face que o emissor SVG renderiza por padrão. O `TextMeasurer` não carrega nenhum contexto
  de grafo, de modo que grafos que definem `fontnames=svg` ou `fontnames=ps` são medidos
  contra a lista nativa enquanto o SVG nomeia a família svg/ps. Pesos de alias
  que o CSS não define (`book`, `demi`, `light`, `medium`, `roman`)
  são emitidos literalmente, como no C; os navegadores os ignoram e renderizam peso
  normal, e o medidor mede o peso normal para corresponder. A saída no Node
  não é afetada (ele nunca usa o medidor de canvas).
- **Entrada com vários grafos e o `NULL` da entrada vazia.** `parse` e `renderSvg` leem
  uma string DOT como o `agmemread` do cgraph faz. Depois da chave de fechamento do
  primeiro grafo, `endgraph` (`lib/cgraph/grammar.y`) chama `aglexeof`
  (`lib/cgraph/scan.l`), que devolve um token de fim de arquivo, de modo que nada depois
  dessa chave é analisado lexicamente: texto restante, strings ou comentários não
  terminados e grafos adicionais são ignorados sem erro nem aviso. A CLI `dot`, em vez
  disso, chama `agread` de novo e renderiza todos os grafos de um arquivo, então um
  arquivo com dois grafos gera lá dois documentos SVG e aqui um só (a renderização do
  port coincide com o primeiro documento da CLI nos arquivos do corpus com vários grafos
  `1845`, `2835` e `graphs-multi`, que continuam em quarentena). Para renderizar vários
  grafos, divida a fonte e chame `renderSvg` uma vez por grafo. Para entrada vazia ou só
  com comentários, `agmemread` retorna `NULL` e a CLI não imprime nada; `parse` retorna
  em vez disso um grafo não direcionado vazio e `renderSvg` o renderiza, porque a API
  retorna um `Graph` e um SVG por chamada.
- **Ignorar a renderização depois de um erro de layout.** Desde o graphviz 16.1.2, o
  comando `dot` não escreve nada e sai com 1 quando o layout relata um erro. Nenhuma função
  de biblioteca faz isso, então o port renderiza como o `gvLayout` e o
  `gvRender` da libgvc fazem e relata o erro por `console.error` ou `agseterrf`
  ([renderização ignorada no 16.1.2](#render-skip-16-1-2),
  [#299](https://github.com/knowvah/dot-engine/issues/299)).
- **Mecânicas exclusivas do nativo** substituídas por equivalentes seguros para o navegador: o carregamento dinâmico de
  plugins (`dlopen`) é substituído pelo registro estático de mecanismos/renderizadores;
  leituras do sistema de arquivos (fontes, imagens, configuração) são substituídas por
  callbacks fornecidos por quem chama (por exemplo, `setImageSizer`). O comportamento é preservado; o mecanismo difere.

- **Tipo de imagem e avisos de `imagepath`.** Uma imagem conhecida apenas via `setImageSizer` (sem bytes do resolver) não tem tipo e, por isso, não imprime o aviso `No loadimage plugin`; o nativo sempre lê o arquivo e, portanto, sempre conhece o tipo. `GV_FILE_PATH` e `SERVER_NAME` não são respeitadas, e o host nunca é consultado sobre o nome `<dir>/<name>` de `imagepath`.

---

## Relatar uma divergência {#reporting-a-divergence}

Se você encontrar uma saída que difere da do C e que **não** seja um delta aceito acima,
não esteja no `PARITY-dot.md` e não seja um não objetivo, isso é um bug que vale a pena relatar — o código-fonte
em C é a especificação, e divergências não listadas são tratadas como defeitos, não como
comportamento aceito.
