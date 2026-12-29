---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Construire un graphe en code

`createGraph` construit un graphe en mémoire sans écrire de source DOT. Utilisez-le
lorsque la structure du graphe provient du modèle de données de votre application plutôt que d’une
chaîne DOT statique.

## Utilisation de base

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

`createGraph` renvoie un `GvGraphBuilder`. Sa propriété `.graph` est l’objet
`Graph` accepté par `render`, `getLayout` et `getDrawOps`.

## Options

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Méthodes du constructeur

| Méthode | Description |
|---|---|
| `addNode(name, attrs?)` | Ajoute un nœud ; renvoie un handle `GvNode` |
| `addEdge(tail, head, attrs?)` | Ajoute une arête ; `tail`/`head` peuvent être un handle `GvNode` ou une chaîne de nom |
| `addSubgraph(name, attrs?)` | Ajoute un sous-graphe nommé ; renvoie un `GvGraphBuilder` imbriqué |
| `setAttr(k, v)` | Définit un attribut au niveau du graphe |
| `getAttr(k)` | Lit un attribut au niveau du graphe |
| `.graph` | Le `Graph` sous-jacent (un handle pour la disposition/le rendu) |

## Attributs

Passez les paires clé/valeur d’attributs DOT sous forme d’objets simples :

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Tout attribut DOT valide est accepté ; @knowvah/dot-engine les transmet au
moteur de disposition sans modification.

### Valeurs qui sont des chaînes HTML

`node.setHtmlAttr('label', '<b>bold</b>')` définit une valeur de type chaîne HTML, comme le
fait `label=<<b>bold</b>>` dans du texte DOT. `getAttr` renvoie une telle valeur sous la forme
de U+0001 suivi de son balisage : `node.getAttr('label')` vaut `'\u0001<b>bold</b>'`. Le
préfixe ne fait que signaler l’indicateur : ce n’est pas ainsi que la valeur est stockée, et
une chaîne qui contient U+0001 est du texte simple partout ailleurs. `setAttr(k, getAttr(k))`
sur une valeur de type chaîne HTML définit donc le texte simple `\u0001<b>bold</b>` ; utilisez
`setHtmlAttr` pour copier une chaîne HTML. Une valeur simple qui commence par U+0001 se lit de
la même façon avec `getAttr` ; pour distinguer les deux, lisez le graphe avec `readGraph`,
dont `AttributeView.html` n’est vrai que pour une chaîne HTML.

## Sous-graphes

`addSubgraph` renvoie un constructeur limité au sous-graphe. Les nœuds ajoutés à un
sous-graphe sont aussi membres du graphe racine :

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

Un nouveau sous-graphe commence avec les attributs de graphe que son parent possède à ce
moment-là, comme les copie `agsubg` de graphviz. Un cluster ajouté sous une racine qui a un
`label` affiche lui aussi cette étiquette. Donnez au cluster `label: ''`, ou toute autre
valeur, pour l’éviter. `getAttr` sur le sous-graphe renvoie la valeur héritée.

Définir plus tard un attribut sur le parent ne change pas les sous-graphes qui existent déjà.
Un sous-graphe créé après la modification voit la nouvelle valeur :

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

Un graphe construit ainsi se dessine comme se dessine le même graphe écrit en texte DOT, et
cela concorde avec graphviz dans les cas que les tests épinglent. Une différence connue
touche les deux : avec `newrank=true`, la sortie `-Tdot` peut lister un nœud de remplissage à
l’intérieur de son cluster là où graphviz ne le fait pas ; le svg concorde.

## Comparaison avec `parse`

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

`parse` comme `createGraph` produisent un `Graph` qui peut être passé de la même façon à
`render`, `getLayout` et `getDrawOps`.
