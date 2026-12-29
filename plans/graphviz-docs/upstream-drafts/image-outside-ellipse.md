<!-- SPDX-License-Identifier: EPL-2.0 -->
# Upstream draft: pictures larger than the node (#511)

Status: draft, nothing filed. The maintainer reads every line and files it.
There is no patch on purpose: both possible fixes change existing drawings, so upstream
has to say first which behaviour it wants.

Duplicate check on graphviz/graphviz (all issues, 2026-12-29): "imagescale ellipse",
"image node size svg dpi", "image larger than node". No duplicate.

## Issue text

Title: imagescale=true draws the image outside of any shape that is not a box

With `imagescale=true`, the corners of an image are outside the outline of an ellipse, a
circle, a diamond, a hexagon or a star, however large the node is:

```dot
digraph { a [image="p.png", imagescale=true, label="", shape=ellipse, width=4, height=3]; }
```

With an image of 40 × 20 px, `dot -Tsvg` of 16.1.3 writes:

| shape | outline | image |
|---|---|---|
| box | 288 × 216 | 288 × 144, inside |
| ellipse | 288 × 216 | 288 × 144, corners outside |
| diamond | 288 × 216 | 288 × 144, corners outside |
| hexagon | 288 × 216 | 288 × 144, corners outside |

`gvrender_usershape` (`lib/gvc/gvrender.c`) scales the image to the bounding box of the
outline. Only in a box is that the space inside the shape. For an ellipse of width `pw`
and height `ph`, the largest scale that keeps the corners of an `iw` × `ih` image inside
is `1 / sqrt((iw/pw)^2 + (ih/ph)^2)`.

A second cause makes an image without `imagescale` stick out in SVG: `poly_init` sizes
the node for the image at 96 dpi, and `gvrender_usershape` computes the size of the image
again with `job->dpi`, which is 72 for SVG. So the image is a third larger than the node
was made for.

Is it intended that the image fills the bounding box? If not, should it be scaled to fit
inside the outline, or should the node grow instead? Both change existing drawings.
