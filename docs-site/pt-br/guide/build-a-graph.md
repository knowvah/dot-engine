---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Construir um grafo em código

`createGraph` constrói um grafo na memória sem escrever código-fonte DOT. Use-o
quando a estrutura do grafo vem do modelo de dados da sua aplicação, e não de uma
string DOT estática.

## Uso básico

```ts
import { createGraph, render } from '@knowvah/dot-engine';

const b = createGraph({ directed: true });

const a = b.addNode('a', { shape: 'box', label: 'Start' });
const c = b.addNode('c', { label: 'End' });

b.addEdge(a, c, { label: 'goes to' });
// Nodes can also be referenced by name string:
b.addEdge('a', 'c', { style: 'dashed' });

const svg = render(b.graph, 'svg');
```

`createGraph` retorna um `GvGraphBuilder`. Sua propriedade `.graph` é o objeto
`Graph` aceito por `render`, `getLayout` e `getDrawOps`.

## Opções

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Métodos do construtor

| Método | Descrição |
|---|---|
| `addNode(name, attrs?)` | Adiciona um nó; retorna um identificador `GvNode` |
| `addEdge(tail, head, attrs?)` | Adiciona uma aresta; `tail`/`head` podem ser um identificador `GvNode` ou uma string de nome |
| `addSubgraph(name, attrs?)` | Adiciona um subgrafo nomeado; retorna um `GvGraphBuilder` aninhado |
| `setAttr(k, v)` | Define um atributo no nível do grafo |
| `getAttr(k)` | Lê um atributo no nível do grafo |
| `.graph` | O `Graph` subjacente (um identificador para layout/renderização) |

## Atributos

Passe pares chave/valor de atributos DOT como objetos simples:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Qualquer atributo DOT válido é aceito; o @knowvah/dot-engine os repassa ao
mecanismo de layout sem alteração.

### Valores de string HTML

`node.setHtmlAttr('label', '<b>bold</b>')` define um valor de string HTML, como
`label=<<b>bold</b>>` faz no texto DOT. `getAttr` informa esse valor como
U+0001 seguido da sua marcação: `node.getAttr('label')` é
`'\u0001<b>bold</b>'`. O prefixo apenas informa a marca (flag): não é assim que
o valor é armazenado, e uma string que contém U+0001 é texto simples em todos os
outros lugares. Portanto, `setAttr(k, getAttr(k))` em um valor de string HTML
define o texto simples `\u0001<b>bold</b>`; use `setHtmlAttr` para copiar uma
string HTML. Um valor simples que começa com U+0001 é lido da mesma forma por
`getAttr`; para distinguir os dois, leia o grafo com `readGraph`, cujo
`AttributeView.html` é true somente para uma string HTML.

## Subgrafos

`addSubgraph` retorna um construtor com escopo no subgrafo. Os nós adicionados a
um subgrafo também são membros do grafo raiz:

```ts
const b = createGraph({ directed: true, name: 'pipeline' });

const cluster = b.addSubgraph('cluster_build', { label: 'CI', style: 'filled' });
cluster.addNode('compile');
cluster.addNode('test');
cluster.addEdge('compile', 'test');

b.addNode('deploy');
b.addEdge('test', 'deploy');

const svg = render(b.graph, 'svg');
```

Um novo subgrafo começa com os atributos de grafo que seu pai tem naquele
momento, como o `agsubg` do graphviz os copia. Um cluster adicionado sob uma
raiz com um `label` também mostra esse rótulo. Dê ao cluster `label: ''`, ou
qualquer outro valor, para impedir isso. `getAttr` no subgrafo retorna o valor
herdado.

Definir um atributo no pai mais tarde não altera os subgrafos que já existem.
Um subgrafo criado depois da mudança vê o novo valor:

```ts
const root = createGraph({ directed: true, name: 'G' });
root.setAttr('label', 'R1');
const a = root.addSubgraph('cluster_a');
a.getAttr('label');        // 'R1'

root.setAttr('label', 'R2');
a.getAttr('label');        // still 'R1'
const b = a.addSubgraph('cluster_b');
b.getAttr('label');        // 'R2'

a.setAttr('label', 'A');
a.addSubgraph('cluster_c').getAttr('label'); // 'A'
```

Um grafo construído dessa forma é desenhado como é desenhado o mesmo grafo
escrito como texto DOT, e isso coincide com o graphviz nos casos que os testes
fixam. Uma diferença conhecida afeta ambos: com `newrank=true`, a saída `-Tdot`
pode listar um nó de preenchimento (*fill node*) dentro do seu cluster onde o
graphviz não lista; o svg coincide.

## Comparação com `parse`

```ts
import { createGraph, parse, render } from '@knowvah/dot-engine';

// DOT string — convenient for static graphs
const g = parse('digraph { a -> b }');
const svg = render(g, 'svg');

// Builder — convenient when graph structure comes from code
const b = createGraph();
b.addEdge('a', 'b');
const svg2 = render(b.graph, 'svg');
```

Tanto `parse` quanto `createGraph` produzem um `Graph` que pode ser passado a
`render`, `getLayout` e `getDrawOps` de forma idêntica.
