---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Construirea unui graf în cod

`createGraph` construiește un graf în memorie fără a scrie sursă DOT. Folosiți-l
atunci când structura grafului provine din modelul de date al aplicației dumneavoastră, nu
dintr-un șir DOT static.

## Utilizare de bază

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

`createGraph` returnează un `GvGraphBuilder`. Proprietatea sa `.graph` este obiectul
`Graph` acceptat de `render`, `getLayout` și `getDrawOps`.

## Opțiuni

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Metodele constructorului

| Metodă | Descriere |
|---|---|
| `addNode(name, attrs?)` | Adaugă un nod; returnează un handle `GvNode` |
| `addEdge(tail, head, attrs?)` | Adaugă o muchie; `tail`/`head` poate fi un handle `GvNode` sau un șir cu nume |
| `addSubgraph(name, attrs?)` | Adaugă un subgraf cu nume; returnează un `GvGraphBuilder` imbricat |
| `setAttr(k, v)` | Setează un atribut la nivel de graf |
| `getAttr(k)` | Citește un atribut la nivel de graf |
| `.graph` | `Graph`-ul de bază (un handle pentru aranjare/randare) |

## Atribute

Transmiteți perechi cheie/valoare de atribute DOT ca obiecte simple:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Orice atribut DOT valid este acceptat; @knowvah/dot-engine le transmite motorului de
aranjare neschimbate.

### Valori de tip șir HTML

`node.setHtmlAttr('label', '<b>bold</b>')` setează o valoare de tip șir HTML, așa cum face
`label=<<b>bold</b>>` în text DOT. `getAttr` raportează o astfel de valoare ca U+0001 urmat
de marcajul ei: `node.getAttr('label')` este `'\u0001<b>bold</b>'`. Prefixul doar semnalează
indicatorul: valoarea nu este stocată astfel, iar un șir care conține U+0001 este text simplu
oriunde altundeva. Așadar, `setAttr(k, getAttr(k))` pe o valoare de tip șir HTML setează
textul simplu `\u0001<b>bold</b>`; folosiți `setHtmlAttr` pentru a copia un șir HTML. O
valoare simplă care începe cu U+0001 se citește la fel prin `getAttr`; pentru a le deosebi pe
cele două, citiți graful cu `readGraph`, al cărui `AttributeView.html` este adevărat doar
pentru un șir HTML.

## Subgrafuri

`addSubgraph` returnează un constructor cu domeniul limitat la subgraf. Nodurile adăugate
într-un subgraf sunt de asemenea membre ale grafului rădăcină:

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

Un subgraf nou pornește cu atributele de graf pe care părintele său le are în acel moment,
așa cum le copiază `agsubg` din graphviz. Un cluster adăugat sub o rădăcină cu `label`
afișează și el acea etichetă. Dați clusterului `label: ''`, sau orice altă valoare, pentru a
opri acest lucru. `getAttr` pe subgraf returnează valoarea moștenită.

Setarea ulterioară a unui atribut pe părinte nu modifică subgrafurile care există deja. Un
subgraf creat după modificare vede noua valoare:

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

Un graf construit astfel se desenează la fel ca același graf scris ca text DOT, iar rezultatul
coincide cu graphviz în cazurile fixate de teste. O diferență cunoscută le afectează pe
ambele: cu `newrank=true`, ieșirea `-Tdot` poate enumera un nod de umplere în interiorul
clusterului său, acolo unde graphviz nu o face; svg-ul coincide.

## Comparație cu `parse`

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

Atât `parse`, cât și `createGraph` produc un `Graph` care poate fi transmis identic către
`render`, `getLayout` și `getDrawOps`.
