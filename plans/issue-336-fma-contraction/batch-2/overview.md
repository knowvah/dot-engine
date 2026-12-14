<!-- SPDX-License-Identifier: EPL-2.0 -->

# Batch 2: `lib/common`, `lib/label`, core renderers

Every engine's output passes through these. Sequential and inline: the tasks share
the method and a few files. Run the README's gates 1-4 after T6.

| ID | Description | Rows | Agent | Depends On | Done |
|---|---|---|---|---|---|
| [T3](T3-shapes.md) | Node shapes (#236) | 67 | inline | T1, T2 | [x] |
| [T4](T4-arrows-and-clipping.md) | Arrowheads, clipping | 56 | inline | T3 | [x] |
| [T5](T5-edges-and-labels.md) | Self-edges, taper, midpoints, labels | 81 | inline | T4 | [x] |
| [T6](T6-emit-ellipse-color-html.md) | Page setup, multicolour, html, `wedged` | 97 | inline | T5 | [x] |

Each task's write-set is in its file.
