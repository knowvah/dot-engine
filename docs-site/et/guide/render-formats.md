---
sourceHash: 4316f174ed89f7dd50f1674a990b67ff5e636cf0b4e75b18d2123201d8bbf947
---

# Renderdamine teistesse vormingutesse

`render` paigutab graafi ja annab tulemuse sõnena soovitud vormingus. See
aktsepteerib mis tahes `Graph`-i, mille on loonud `parse` või `createGraph`.

## Signatuur

```ts
function render(
  g:      Graph,
  format: OutputFormat,
  opts?:  { engine?: string },
): string;
```

`engine` vaikeväärtus on `'dot'`. Täieliku loendi leiate jaotisest
[Paigutusmootorid](/et/guide/engines).

## Vormingud

```ts
type OutputFormat =
  | 'svg'        // SVG markup
  | 'dot'        // DOT source with layout attributes added
  | 'xdot'       // DOT + xdot draw instructions (_draw_ attributes)
  | 'json'       // Full graph as JSON (graphviz json format)
  | 'plain'      // Whitespace-separated node/edge geometry (plain text)
  | 'plain-ext'  // plain, extended with port info
  | 'imap'       // HTML image-map (server-side; clickable areas)
  | 'cmapx';     // HTML client-side image-map
```

`render` võtab vastu ka kolm nime, mida tüüp ei loetle. Kirjutage TypeScriptis
tüübiteisendus, näiteks `'json0' as OutputFormat`.

| Nimi | Mis see on |
|---|---|
| `'json0'` | `'json'` ilma joonistussammudeta |
| `'imap-np'` | `'imap'` ristkülikuga iga sõlme jaoks ja ilma millegita servade joonte jaoks |
| `'cmapx-np'` | `'cmapx'` ristkülikuga iga sõlme jaoks ja ilma millegita servade joonte jaoks |

## Millal mida kasutada

| Vorming | Tüüpiline kasutus |
|---|---|
| `'svg'` | Veebilehtedele lisamine; inimloetav; skaleerub kadudeta |
| `'dot'` | Silumine; paigutuse säilimisega edasi andmine teistele Graphvizi tööriistadele |
| `'xdot'` | Oma renderdajale andmine `getDrawOps` kaudu |
| `'json'` | Masinloetavad graafiandmed tööriistadele või kontrollimiseks |
| `'plain'` | Kerge geomeetriaväljund; skriptides lihtne parsida |
| `'plain-ext'` | Nagu `'plain'`, lisaks portide koordinaadid servadel |
| `'imap'` | Serveripoolne klõpsatav pildikaart `<img>`-siltide jaoks |
| `'cmapx'` | Kliendipoolne `<map>`-element `<img>`-siltide jaoks |

## Näited

```ts
import { parse, render } from '@knowvah/dot-engine';

const g = parse(`
  digraph {
    rankdir = LR;
    a [label="Node A"];
    b [label="Node B"];
    a -> b [label="edge"];
  }
`);

// SVG — most common output
const svg = render(g, 'svg');

// Annotated DOT (layout coordinates embedded)
const laid = render(g, 'dot');

// JSON for inspection
const json = render(g, 'json');

// Plain-text geometry
const plain = render(g, 'plain');
```

## Teise mootori kasutamine

```ts
import { createGraph, render } from '@knowvah/dot-engine';

const b = createGraph({ directed: false });
b.addNode('x'); b.addNode('y'); b.addNode('z');
b.addEdge('x', 'y'); b.addEdge('y', 'z'); b.addEdge('z', 'x');

// neato uses a spring-model layout
const svg = render(b.graph, 'svg', { engine: 'neato' });
```

## Seos funktsiooniga `renderSvg`

`renderSvg(dot, engine)` on mugavusfunktsioon, mis kutsub `parse` ja `render`
ühe sammuga ning piirdub SVG-väljundiga. Kasutage otse `render`-it, kui vajate
muud vormingut kui SVG või kui teil on juba olemas `Graph`-objekt.

```ts
// Equivalent
const svg1 = renderSvg(dotSource, 'dot');

const svg2 = render(parse(dotSource), 'svg', { engine: 'dot' });
```
