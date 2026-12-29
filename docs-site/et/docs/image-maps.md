---
description: Muutke pilt klõpsatavaks
sourceHash: 4950099c4e7bc5d8f8ecdf0d2894f6ff4cffaac48e5f965041f2c4fcf14739cb
---
<!-- SPDX-License-Identifier: EPL-2.0 -->

# Pildikaardid

Pildikaart ütleb, millised pildi osad on lingid. Seda on vaja, kui näitate joonist
elemendina `<img>`, näiteks SVG-st tehtud PNG-na. Määrake [`URL`](./links#url) sellele, mis
peab olema klõpsatav.

## cmapx ja cmapx_np {#cmapx}

<KeywordFacts ids="format:cmapx format:cmapx_np" />

HTML, mille saate oma lehele panna.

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

Viidake sellele pildilt oma graafi nimega:

```html
<img src="graph.png" usemap="#G">
```

`cmapx` järgib sõlme kuju. `cmapx_np` sisaldab ainult ristkülikuid ja jätab välja kõik muu,
näiteks servade jooned. dot-engine'is kirjutatakse selle nimi sidekriipsuga: `cmapx-np`.

Arvud on pildi pikslid, kui ühes tollis on neid 96. Kui teie pilt on suurem, määrake
vastavalt [`dpi`](./drawing-size#dpi).

## imap ja imap_np {#imap}

<KeywordFacts ids="format:imap format:imap_np" />

Sama veebiserveri jaoks, mis leiab lingi ise. See on vana viis; võimaluse korral kasutage
`cmapx`-i. dot-engine'is on teise nimi `imap-np`.

```dot sample
digraph {
  a [URL="https://example.com/a"]
  a -> b [URL="https://example.com/e"]
}
```
