---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Graafi koostamine koodis

`createGraph` koostab mälusisese graafi ilma DOT-lähtekoodi kirjutamata. Kasutage seda
siis, kui graafi struktuur tuleb teie rakenduse andmemudelist, mitte
staatilisest DOT-stringist.

## Põhikasutus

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

`createGraph` tagastab `GvGraphBuilder`-i. Selle `.graph` omadus on
`Graph`-objekt, mida aktsepteerivad `render`, `getLayout` ja `getDrawOps`.

## Valikud

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Koostaja meetodid

| Meetod | Kirjeldus |
|---|---|
| `addNode(name, attrs?)` | Lisab sõlme; tagastab `GvNode` käepideme |
| `addEdge(tail, head, attrs?)` | Lisab serva; `tail`/`head` võib olla `GvNode` käepide või nimestring |
| `addSubgraph(name, attrs?)` | Lisab nimega alamgraafi; tagastab pesastatud `GvGraphBuilder`-i |
| `setAttr(k, v)` | Seab graafitaseme atribuudi |
| `getAttr(k)` | Loeb graafitaseme atribuuti |
| `.graph` | Aluseks olev `Graph` (käepide paigutuse/renderduse jaoks) |

## Atribuudid

Andke DOT-i atribuutide võtme/väärtuse paarid tavaliste objektidena:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Aktsepteeritakse iga kehtivat DOT-i atribuuti; @knowvah/dot-engine annab need
paigutusmootorile edasi muutmata kujul.

### HTML-sõne väärtused

`node.setHtmlAttr('label', '<b>bold</b>')` seab HTML-sõne väärtuse, nagu
`label=<<b>bold</b>>` teeb DOT-tekstis. `getAttr` annab sellise väärtuse kujul
U+0001, millele järgneb selle märgistus: `node.getAttr('label')` on
`'\u0001<b>bold</b>'`. Eesliide üksnes teatab lipu: väärtust ei salvestata nii ja
sõne, mis sisaldab U+0001, on kõikjal mujal tavaline tekst.
Seega seab `setAttr(k, getAttr(k))` HTML-sõne väärtusel tavalise teksti
`\u0001<b>bold</b>`; HTML-sõne kopeerimiseks kasutage `setHtmlAttr`. Tavaline väärtus,
mis algab märgiga U+0001, loetakse `getAttr`-i kaudu samamoodi; nende kahe
eristamiseks lugege graafi `readGraph`-iga, mille `AttributeView.html` on tõene ainult
HTML-sõne korral.

## Alamgraafid

`addSubgraph` tagastab alamgraafile piiritletud koostaja. Alamgraafi lisatud
sõlmed on ka juurgraafi liikmed:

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

Uus alamgraaf alustab nende graafiatribuutidega, mis tema vanemal on sel
hetkel, nagu Graphvizi `agsubg` need kopeerib. Sildiga `label` juure alla lisatud klaster
näitab samuti seda silti. Selle peatamiseks andke klastrile `label: ''` või mis tahes muu
väärtus. Alamgraafi `getAttr` tagastab päritud väärtuse.

Vanema atribuudi hilisem seadmine ei muuda juba olemasolevaid
alamgraafe. Pärast muudatust loodud alamgraaf näeb uut väärtust:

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

Sel viisil koostatud graaf joonistub nagu sama graaf DOT-tekstina kirjutatult ja
testidega kinnitatud juhtudel ühtib see Graphviziga. Üks teadaolev erinevus
puudutab mõlemat: `newrank=true` korral võib `-Tdot` väljund paigutada täitesõlme
oma klastri sisse seal, kus Graphviz seda ei tee; SVG ühtib.

## Võrdlus funktsiooniga `parse`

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

Nii `parse` kui ka `createGraph` toodavad `Graph`-i, mille saab ühtemoodi anda
funktsioonidele `render`, `getLayout` ja `getDrawOps`.
