# T7: document it

**Task:** add `readGraph` to the README's API section, with a short example.

**Writes:** `README.md`

**Reads:** `README.md:440-480`; [decisions 1 to 4 and 8](../decisions.md)

**Say**

- What it is for: reading a parsed graph without laying it out.
- `index` identifies a node; names can repeat, because `<b>` and `"b"` differ.
- An attribute that was never set is absent.
- A value with `html: true` came from the file. Show it as text, never as markup.
- After `render(g, 'dot')`, `pos`, `width` and `height` come from the layout.
- Do not change the graph while reading it.

**Done when**

- Given the example copied into a file, it runs and prints what the README says.
- `docs-site/guide/` is unchanged.

**Quality bar:** batch gates pass.
**Observability:** N/A, documentation only.
**Rollback:** reversible.
**Commit:** `docs(T7): document readGraph in the README`
