---
description: Faceți o imagine accesibilă cu un clic
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Hărți de imagine

O hartă de imagine spune ce părți ale unei imagini sunt linkuri. Aveți nevoie de una dacă
afișați desenul ca `<img>`, cum ar fi un PNG pe care l-ați făcut din SVG. Stabiliți
[`URL`](./links#url) pe ce trebuie să poată fi accesat cu un clic.

## cmapx și cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML pe care îl puteți pune în pagina dumneavoastră.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  b [URL="https://example.com/b"]
  a -> b
}
```

```html
<map id="G" name="G">
<area shape="rect" id="node1" href="https://example.com/a" title="a" alt="" coords="5,5,77,53"/>
<area shape="rect" id="node2" href="https://example.com/b" title="b" alt="" coords="5,101,77,149"/>
</map>
```

Faceți trimitere la ea din imagine, cu numele grafului:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` urmează forma unui nod. `cmapx_np` are doar dreptunghiuri și lasă deoparte tot restul,
cum ar fi liniile muchiilor. În dot-engine, numele lui se scrie cu cratimă: `cmapx-np`.

Numerele sunt pixeli ai unei imagini la 96 pe inch. Dacă a dumneavoastră este mai mare,
stabiliți [`dpi`](./drawing-size#dpi) să se potrivească.

## imap și imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

La fel pentru un server web care găsește singur linkul. Aceasta este o metodă veche; folosiți
`cmapx` dacă puteți. În dot-engine, numele celui de-al doilea este `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
