<!-- SPDX-License-Identifier: EPL-2.0 -->
# Architecture decisions

Agreed by the user on 2026-12-28. Contradicting one is a stop condition.

1. **Location.** In `docs-site/`, under `/docs/` on dot-engine.knowvah.com. A
   separate site would duplicate the language tooling.
2. **Structure is ours.** About 50 topic pages by what the reader wants to do.
   Every keyword has an entry, a sample and an anchor on a topic page, and an
   A–Z index finds it. *Rejected:* graphviz.org's one page per attribute.
3. **Features first.** The catalog is read from the code; assets are matched to
   it afterwards. The docs describe Graphviz as dot-engine runs it.
4. **Samples** are fenced blocks, `dot sample [engine=<name>]`: editor left,
   render right, loaded on scroll, never dot-explorer.
5. **PDFs.** Only the dot and neato guides. Link the research papers.
6. **Left out.** Gallery, downloads, FAQ, C build pages, unported tools, raster
   and GUI output, C library guides. One page lists what is not supported.
7. **Languages.** All 23. English ships first, marked English-only elsewhere;
   Spanish next, reviewed by the user; then the rest, German included.
8. **Credit.** Pages that adapt Graphviz text credit it (EPL-2.0). The site says
   it is independent of the Graphviz project.
9. **graphviz.gitlab.io** is read-only source material. Its `site-review`
   mission is dropped except for its evidence rule. File nothing on GitLab.
10. **Plugin docs** are built by dot-plugins at dot-plugins.knowvah.com, from
    issues filed there. The user adds DNS after the first deployment.

## Catalog {#catalog}

`docs-site/.vitepress/catalog/<kind>.json`, one array a kind, sorted by `id`:

```ts
interface FeatureEntry {
  id: string;                 // '<kind>:<name>', e.g. 'attribute:rankdir'
  kind: 'attribute' | 'type' | 'shape' | 'arrow' | 'style' | 'color'
      | 'html' | 'syntax' | 'engine' | 'format';
  name: string;
  origin: 'graphviz' | 'dot-engine';
  appliesTo: ('graph' | 'cluster' | 'subgraph' | 'node' | 'edge')[];
  engines: string[] | 'all';
  type: string | null;        // id of a 'type' entry, or a primitive
  default: string | null;
  minimum: string | null;
  values: string[] | null;    // closed value sets only
  status: 'works' | 'partial' | 'ignored' | 'throws' | 'removed';
  statusNote: string | null;  // required unless status is 'works'
  evidence: { c: string | null; port: string | null; render: string | null };
  noVisibleEffect: string | null; // reason, exempts it from the removal check
  assets: { ref: string; state: 'current' | 'wrong' | 'outdated' }[];
  topic: string | null;       // page under docs-site/docs/, set by T2
  docsTask?: number;          // issue for docs still to be written (T14a)
}
```

`statusNote` is shown to readers, so it is English in the catalog and
translated in the page prose, not in the facts box.

## Operational readiness

- **Observability:** N/A, a static site with no runtime service.
- **Rollback:** reversible, revert and redeploy. No library API, package or data
  format changes.
- **Scale:** build time, output size and search index, measured by T3.
- **Likely failures:** a broken docs deploy (the Docs workflow fails, the old
  site stays up); a sample that throws after an engine change (caught by
  `test/docs/samples.test.ts`); stale translations (banner, `docs:i18n-status`).
- **Compatibility:** existing URLs under `/guide/` do not move.

## Baseline (2026-12-28, 1c0848f3)

`npm run typecheck` clean. `npm test` green (three shards, 93 s on a loaded
machine). `npm run docs:build` 83 s, 211 MB, English search index 1.16 MB. Every
locale has stale pages, 10 in `cs`; T12 and T13 clear them.
