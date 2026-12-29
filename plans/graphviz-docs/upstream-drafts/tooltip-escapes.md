<!-- SPDX-License-Identifier: EPL-2.0 -->
# Upstream draft: name codes in tooltips (#513)

Status: draft, nothing filed. The maintainer reads every line and files it.
The port changes only when the fix is filed and carried (ADR-0003, ADR-0008).

- Tried on a scratch build of the carried 16.1.3: the tests below fail in 5 of 7 cases
  without the patch and pass with it.
- The 9 upstream test inputs with a tooltip: identical SVG with and without it, apart
  from the version stamp of the build.
- Duplicate check on graphviz/graphviz (all issues, 2026-12-29): "tooltip escape",
  "tooltip \N", "tooltip escString". No duplicate; #1969, #2295 and #2387 are other things.
- **Changes behaviour:** `tooltip="\\N"` gives `\N` after it, as in a label. Today that is
  the only way to get the name. When this lands and is carried, correct
  `docs-site/docs/labels.md` and its claims, sample and translations.

## Issue text

Title: Object escapes (\N, \G, \E, \T, \H, \L) are not substituted in tooltips

`tooltip` is an `escString`, but the object escapes lose their backslash and are not
replaced:

```dot
digraph { a [label="step \N", tooltip="This is \N"]; }
```

`dot -Tsvg` writes the label `step a`, but `xlink:title="This is N"`. The same holds for
`edgetooltip`, `labeltooltip`, `headtooltip` and `tailtooltip`.

`preprocessTooltip` in `lib/common/emit.c` calls `interpretCRNL`, which maps any `\x` to
`x`. `strdup_and_subst_obj` runs afterwards and no longer finds the escapes. The comment
on `preprocessTooltip` says that substitution is expected.

## Patch

`interpretCRNL` leaves `\\` and the object escapes to `strdup_and_subst_obj`, which every
caller applies to the result.

```diff
--- a/lib/common/emit.c
+++ b/lib/common/emit.c
@@ -245,8 +245,9 @@
 }
 
 /* Map "\n" to ^J, "\r" to ^M and "\l" to ^J.
- * Map "\\" to backslash.
- * Map "\x" to x.
+ * Leave "\\" and the escapes that strdup_and_subst_obj replaces, such as "\N":
+ * every caller passes the result on to it.
+ * Map any other "\x" to x.
  * Mapping is done in place.
  * Return input string.
  */
@@ -266,6 +267,16 @@
       case 'r':
         *outs++ = '\r';
         break;
+      case 'E':
+      case 'G':
+      case 'H':
+      case 'L':
+      case 'N':
+      case 'T':
+      case '\\':
+        *outs++ = '\\';
+        *outs++ = c;
+        break;
       default:
         *outs++ = c;
         break;
```

## Test, for tests/test_regression.py

```python
@pytest.mark.parametrize(
    "escape,expected",
    [
        (r"\N", "a"),
        (r"\G", "g"),
        (r"\L", "text"),
        (r"\\N", r"\\N"),
        (r"one\ntwo", "one&#10;two"),
        (r"\x", "x"),
    ],
)
def test_tooltip_escapes(escape: str, expected: str):
    """object escapes should be substituted in a tooltip, as in a label"""
    source = f'digraph g {{ a [label="text", tooltip="{escape}"]; }}'
    svg = subprocess.check_output(["dot", "-Tsvg"], input=source, text=True)
    title = re.search(r'<a xlink:title="([^"]*)"', svg)
    assert title is not None, "tooltip missing"
    assert title.group(1) == expected.replace("\\\\", "\\"), "wrong tooltip"


def test_edge_tooltip_escapes():
    """the same for the tooltips of an edge and of its labels"""
    source = (
        r'digraph { a -> b [label=l, headlabel=h, taillabel=t, tooltip="\E", '
        r'labeltooltip="\L", headtooltip="\H", tailtooltip="\T"]; }'
    )
    svg = subprocess.check_output(["dot", "-Tsvg"], input=source, text=True)
    titles = set(re.findall(r'<a xlink:title="([^"]*)"', svg))
    assert titles == {"a&#45;&gt;b", "l", "b", "a"}
```
