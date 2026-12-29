---
sourceHash: 07b7e7e3a7aa29b9677425a96afc5e05af6bd5e1124548e5bcbb758658dc840a
---
# Graafin rakentaminen koodissa

`createGraph` muodostaa muistinvaraisen graafin kirjoittamatta DOT-lähdekoodia. Käytä sitä,
kun graafin rakenne tulee sovelluksesi tietomallista eikä staattisesta DOT-merkkijonosta.

## Peruskäyttö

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

`createGraph` palauttaa `GvGraphBuilder`-olion. Sen `.graph`-ominaisuus on se
`Graph`-objekti, jonka `render`, `getLayout` ja `getDrawOps` hyväksyvät.

## Valinnat

```ts
createGraph(opts?: {
  directed?: boolean;  // default true
  strict?:   boolean;  // default false — strict graph forbids multi-edges
  name?:     string;   // graph name, default ''
}): GvGraphBuilder
```

## Rakentajan metodit

| Metodi | Kuvaus |
|---|---|
| `addNode(name, attrs?)` | Lisää solmu; palauttaa `GvNode`-kahvan |
| `addEdge(tail, head, attrs?)` | Lisää kaari; `tail`/`head` voi olla `GvNode`-kahva tai nimimerkkijono |
| `addSubgraph(name, attrs?)` | Lisää nimetty aligraafi; palauttaa sisäkkäisen `GvGraphBuilder`-olion |
| `setAttr(k, v)` | Aseta graafitason attribuutti |
| `getAttr(k)` | Lue graafitason attribuutti |
| `.graph` | Taustalla oleva `Graph` (kahva asettelua/renderöintiä varten) |

## Attribuutit

Anna DOT-attribuuttien avain–arvo-parit tavallisina objekteina:

```ts
b.addNode('server', { shape: 'cylinder', fillcolor: '#d0e8ff', style: 'filled' });
b.setAttr('rankdir', 'LR');
```

Mikä tahansa kelvollinen DOT-attribuutti hyväksytään; @knowvah/dot-engine välittää ne
asettelumoottorille muuttamattomina.

### HTML-merkkijonoarvot

`node.setHtmlAttr('label', '<b>bold</b>')` asettaa HTML-merkkijonoarvon, kuten
`label=<<b>bold</b>>` DOT-tekstissä. `getAttr` ilmoittaa tällaisen arvon merkkinä U+0001,
jota seuraa sen merkintäkieli: `node.getAttr('label')` on `'\u0001<b>bold</b>'`. Etuliite
vain kertoo lipun: arvoa ei tallenneta niin, ja merkkijono, jossa on U+0001, on kaikkialla
muualla tavallista tekstiä. Siksi `setAttr(k, getAttr(k))` HTML-merkkijonoarvolle asettaa
tavallisen tekstin `\u0001<b>bold</b>`; kopioi HTML-merkkijono `setHtmlAttr`-funktiolla.
Tavallinen arvo, joka alkaa merkillä U+0001, näyttää `getAttr`-funktiolla samalta; jos
haluat erottaa nämä kaksi, lue graafi `readGraph`-funktiolla, jonka `AttributeView.html`
on tosi vain HTML-merkkijonolle.

## Aligraafit

`addSubgraph` palauttaa aligraafiin rajatun rakentajan. Aligraafiin lisätyt solmut
ovat myös juurigraafin jäseniä:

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

Uusi aligraafi saa aluksi ne graafin attribuutit, jotka sen vanhemmalla on sillä
hetkellä, samaan tapaan kuin graphvizin `agsubg` kopioi ne. Jos juuressa on `label`, siihen
lisätty klusteri näyttää saman nimiön. Estä se antamalla klusterille `label: ''` tai jokin
muu arvo. Aligraafin `getAttr` palauttaa perityn arvon.

Attribuutin asettaminen vanhempaan myöhemmin ei muuta jo olemassa olevia aligraafeja.
Muutoksen jälkeen luotu aligraafi näkee uuden arvon:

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

Näin rakennettu graafi piirtyy samoin kuin sama graafi DOT-tekstiksi kirjoitettuna, ja
tulos vastaa graphvizia niissä tapauksissa, jotka testit kiinnittävät. Yksi tunnettu ero
koskee molempia: kun `newrank=true`, `-Tdot`-tuloste voi luetella täytesolmun sen klusterin
sisällä, vaikka graphviz ei niin tee; svg on sama.

## Verrattuna `parse`-funktioon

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

Sekä `parse` että `createGraph` tuottavat `Graph`-objektin, jonka voi antaa
`render`-, `getLayout`- ja `getDrawOps`-funktioille täysin samalla tavalla.
