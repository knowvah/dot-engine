<!-- SPDX-License-Identifier: EPL-2.0 -->
# Size test: 50 more pages in 24 languages

T3 (#472), 2026-12-28, on this branch with the T4 sample component in place.

**The site can hold the new pages, but not with today's settings.** With 50
pages a language, the build runs out of memory at Node's default heap size. It
passes with an 8 GB heap: 72 s and 771 MB, against limits of 10 minutes and
1 GB. Turning on VitePress's `metaChunk` cuts the output to 238 MB.

## Measurements

Placeholder pages in a scratch copy: 1,000–1,500 words, 8–12 `dot sample`
blocks, sidebar entries, in each of the 24 languages. "Build" is
`vitepress build` alone, on a 12-core Mac with 96 GB of memory, one run each.

| Pages a language | Settings | Build | HTML pages | Output | Largest index | Peak memory |
|---|---|---|---|---|---|---|
| 13 | as today | 55 s | 1,253 | 327 MB | 1.29 MB | 5.0 GB |
| 25 | as today | 71 s | 1,541 | 451 MB | 1.40 MB | 5.1 GB |
| 50 | as today | **fails after 70 s, out of memory** | 0 | – | – | 5.4 GB |
| 50 | 8 GB heap | 72 s | 2,141 | 771 MB | 1.62 MB | 6.9 GB |
| 50 | 8 GB heap, `metaChunk` | 71 s | 2,141 | **238 MB** | 1.62 MB | 6.9 GB |

Baseline before the new pages (decisions.md): the full `npm run docs:build`
takes 83 s, 211 MB, English index 1.16 MB. The steps before `vitepress build`
are included there and not in the table; the new pages do not affect them.

## Against GitHub Pages' limits

From [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits),
read on 2026-12-28:

| Limit | Value | 50 pages, 8 GB heap | With `metaChunk` |
|---|---|---|---|
| Published site | 1 GB | 771 MB | 238 MB |
| Deployment timeout | 10 minutes | 14 s today, at 211 MB; not measured larger | same |
| Bandwidth, soft | 100 GB a month | not measured | not measured |

The mission's own limit of 10 minutes for the build is not in danger. The last
Docs run on GitHub spent 92 s in `npm run docs:build`.

## What the size is made of

Of today's 211 MB, 147 MB is HTML, 29 MB JavaScript and 10 MB search indexes.
About half of each HTML page (78 of 154 KB) is `__VP_SITE_DATA__`: the
navigation and sidebars of all 24 languages, repeated in every page. Each new
sidebar entry therefore makes every page of the site larger, which is why the
output grows faster than the page count. `metaChunk: true` moves that data into
one shared file.

## Needed before batch 4

Neither file is in a task's write-set, so both need the user's decision.

1. **A larger heap for the build.** Set
   `NODE_OPTIONS=--max-old-space-size=8192` for `docs:build`, in `package.json`
   or `.github/workflows/docs.yml`. 25 pages still build without it. A standard
   `ubuntu-latest` runner has 16 GB for public repositories
   ([runner sizes](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)),
   and the build peaks at 6.9 GB. Not tried on a runner.
2. **`metaChunk: true`** in `docs-site/.vitepress/config.ts`. Not required to
   fit, but it leaves room and makes every page lighter to load.
   VitePress marks the option experimental.

No placeholder page is in the branch.

## The finished site

Measured on 2026-12-29 with all 58 pages in 24 languages, an 8 GB heap and
`metaChunk`, on the same Mac, while tests ran beside it.

| Build | HTML pages | Output | Largest index |
|---|---|---|---|
| 100 s | 2,333 | 229 MB | 1.34 MB |

Far below the limits of 10 minutes and 1 GB.
