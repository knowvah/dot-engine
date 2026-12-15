// SPDX-License-Identifier: EPL-2.0
//
// DOT language grammar for Peggy (PEG parser generator).
// Derived from:
//   grammar.y  — Bison LALR(1) grammar (lib/cgraph/grammar.y)
//   scan.l     — Flex lexer          (lib/cgraph/scan.l)
//
// Architecture decision AD-11: this file is the canonical faithfulness
// artifact; every production cites its Bison rule or Flex token.

{{
  import { markHtml, textOf } from "../common/html-string.js";
  import { isIgnoredBom } from "./scan-chars.js";
}}

// ── Top-level rule ───────────────────────────────────────────────────────────
// grammar.y: graph : hdr body | error | /* empty */
// `end` is the offset just past the graph's closing brace: the last input the
// C scanner lexes (see GraphEof). The empty graph lexes everything.

Graph
  = _ s:OptStrict _ t:GraphType _ id:OptGraphName _ "{" _ stmts:StmtList _ "}" end:GraphEof
    {
      return {
        type: "graph",
        strict: s,
        directed: t,
        id: id,
        stmts: stmts,
        end: end
      };
    }
  / _ "" { return { type: "graph", strict: false, directed: false, id: null, stmts: [], end: text().length }; }

// grammar.y: graph : hdr body {freestack(); endgraph();} — endgraph calls
// scan.l:aglexeof, which unputs GRAPH_EOF_TOKEN ('@'), so the next token is
// EOF and nothing after the closing brace is ever lexed: agmemread reads one
// graph and ignores the rest, junk or a second graph alike.
GraphEof
  = .* { return offset(); }

// grammar.y: hdr : optstrict graphtype optgraphname
// grammar.y: optstrict : T_strict | /* empty */
OptStrict
  = StrictKw _ { return true; }
  / "" { return false; }

// grammar.y: graphtype : T_graph | T_digraph
// scan.l: "graph" → T_graph, "digraph" → T_digraph  (case-insensitive: see the keywords)
GraphType
  = DigraphKw { return true; }
  / GraphKw   { return false; }

// grammar.y: optgraphname : atom | /* empty */
OptGraphName
  = a:Atom _ { return a; }
  / "" { return null; }

// grammar.y: optstmtlist : stmtlist | /* empty */
// grammar.y: stmtlist : stmtlist stmt | stmt
StmtList
  = stmts:( s:Stmt _ { return s; } )* { return stmts; }

// grammar.y: stmt : attrstmt optsemi | compound optsemi
// grammar.y: optsemi : ';' | /* empty */
Stmt
  = s:AttrStmt _  ( ";" _ )?  { return s; }
  / s:Compound  _  ( ";" _ )?  { return s; }

// ── Attribute statement ───────────────────────────────────────────────────────
// grammar.y: attrstmt : attrtype optmacroname attrlist | graphattrdefs
// grammar.y: attrtype : T_graph | T_node | T_edge
// grammar.y: graphattrdefs : attrassignment  (bare key=value at graph level)
AttrStmt
  = t:AttrType _ m:OptMacroName attrs:AttrListReq
    {
      // grammar.y:attrstmt calls nomacros() when a macro name is present;
      // the attributes are still applied unchanged. lex-diagnostics.ts prints
      // the warning, in C's order, from the offsets recorded here.
      // Code review: this action has a side effect. A Set of offsets makes it
      // safe to run twice for one statement, but not for a statement that the
      // parse gives up. Revisit if the grammar gains alternatives that can
      // backtrack over an attribute statement.
      if (m) options.macroEnds.add(range().end);
      return { type: "attr", target: t, attrs: attrs };
    }
  / a:AttrAssignment
    { return { type: "assign", key: a.key, value: a.value }; }

// grammar.y: optmacroname : atom '=' | /* empty */
// @see lib/cgraph/grammar.y:nomacros -- agwarningf("attribute macros not implemented")
OptMacroName
  = Atom _ "=" _ { return true; }
  / "" { return false; }

// grammar.y: attrtype : T_graph | T_node | T_edge
AttrType
  = GraphKw  { return "graph"; }
  / NodeKw   { return "node"; }
  / EdgeKw   { return "edge"; }

// grammar.y: attrlist : optattr '[' optattrdefs ']'   (one or more bracket groups)
AttrListReq
  = _ "[" _ defs:AttrDefs _ "]" rest:AttrList
    { return defs.concat(rest); }

// grammar.y: optattr : attrlist | /* empty */
AttrList
  = AttrListReq
  / "" { return []; }

// grammar.y: optattrdefs : optattrdefs attrdefs | /* empty */
// grammar.y: attrdefs : attrassignment optseparator
// @see lib/cgraph/grammar.y:appendattr, listapp -- the list in written order
// grammar.y: optseparator : ';' | ',' | /* empty */
AttrDefs
  = pairs:( a:AttrAssignment _ ( [;,] _ )? { return a; } )*
    { return pairs; }

// grammar.y: attrassignment : atom '=' atom
AttrAssignment
  = k:Atom _ "=" _ v:Atom
    { return { key: k, value: v }; }

// ── Compound (node/edge) statement ───────────────────────────────────────────
// grammar.y: compound : simple rcompound optattr
// grammar.y: {if ($2) endedge(scanner); else endnode(scanner);}
Compound
  = head:Simple _ chain:EdgeChain _ attrs:AttrList
    {
      if (chain.length > 0) return { type: "edge", nodes: [head, ...chain], attrs: attrs };
      // endnode binds the attributes after a lone subgraph and applies them to
      // no node.
      if (!Array.isArray(head)) return { ...head, attrs: attrs };
      return { type: "node", ids: head, attrs: attrs };
    }

// grammar.y: simple : nodelist | subgraph
// A list of NodeIds, or a SubgraphStmt.
Simple
  = Subgraph
  / NodeList

// grammar.y: nodelist : node | nodelist ',' node
// @see lib/cgraph/grammar.y:appendnode, listapp
NodeList
  = first:Node rest:( _ "," _ n:Node { return n; } )*
    { return [first].concat(rest); }

// grammar.y: node : atom | atom ':' atom | atom ':' atom ':' atom
// scan.l: NAME token is an atom; compass points are also atoms
Node
  = id:Atom _ ":" _ port:Atom _ ":" _ compass:Atom
    { return { id: id, port: port, compass: compass }; }
  / id:Atom _ ":" _ port:Atom
    { return { id: id, port: port, compass: null }; }
  / id:Atom
    { return { id: id, port: null, compass: null }; }

// grammar.y: rcompound : T_edgeop simple rcompound | /* empty */
// scan.l: "->" and "--" both return T_edgeop (direction validated by wrapper)
EdgeChain
  = EdgeOp _ s:Simple _ rest:EdgeChain
    { return [s, ...rest]; }
  / "" { return []; }

// scan.l: "->" | "--" → T_edgeop
EdgeOp "edge operator"
  = "->" / "--"

// ── Subgraph ──────────────────────────────────────────────────────────────────
// grammar.y: subgraph : optsubghdr body
// grammar.y: optsubghdr : T_subgraph atom | T_subgraph | /* empty */
Subgraph
  = SubgraphKw _ id:Atom _ "{" _ stmts:StmtList _ "}"
    { return { type: "subgraph", id: id, stmts: stmts }; }
  / SubgraphKw _ "{" _ stmts:StmtList _ "}"
    { return { type: "subgraph", id: null, stmts: stmts }; }
  / "{" _ stmts:StmtList _ "}"
    { return { type: "subgraph", id: null, stmts: stmts }; }

// ── Atoms / identifiers ───────────────────────────────────────────────────────
// grammar.y: atom : T_atom | qatom
// grammar.y: qatom : T_qatom | qatom '+' T_qatom   (string concatenation)
// concat prints both parts with %s and interns the result with agstrdup, so a
// joined string is plain text, html parts or not. One html string keeps its mark.
// @see lib/cgraph/grammar.y:concat
Atom
  = first:QAtom rest:( _ "+" _ s:QAtom { return s; } )*
    { return rest.length > 0 ? [first, ...rest].map(textOf).join("") : first; }
  / PlainAtom

// grammar.y: qatom : T_qatom  (a single quoted string or HTML string).
// Concatenation is ONLY via the '+' operator (handled by `Atom`,
// grammar.y: qatom '+' T_qatom). Two adjacent quoted strings with no '+'
// are NOT concatenated — they are separate tokens (e.g. `a="x" "B"->c`),
// so QAtom must not implicitly join them.
QAtom
  = QuotedString
  / HtmlString

// scan.l: ["] begins qstring state; ["] ends it → T_qatom
// scan.l applies exactly TWO transformations inside quoted strings:
//   \" → "   and   \<newline> → dropped (escaped line continuation).
// EVERYTHING else — \\, \n, \l, \r, \t, \N, \X — is kept verbatim;
// escape interpretation belongs to the consumers (make_simple_label,
// strdup_and_subst_obj0, interpretCRNL, record parsing).
// @see lib/cgraph/scan.l (qstring rules, :137-142), beginstr, addstr, endstr
QuotedString
  = '"' chars:QChar* '"'
    { return chars.join(""); }

QChar
  = '\\"'        { return '"'; }
  / '\\\n'       { return ''; }           // scan.l:140 escaped newline ignored
  / '\\' c:.    { return '\\' + c; }     // scan.l:139,142 escapes kept verbatim
  / [^"\\]

// scan.l: [<] begins hstring state; tracks html_nest for matching '>'
// Content between outer <> is returned verbatim (including inner <>).
// scan.l:endstr_html interns it with agstrdup_html: markHtml prefixes the
// html mark (U+DFFF, which no input holds), cgraph's aghtmlstr flag.
// @see lib/cgraph/scan.l:endstr_html ; lib/cgraph/refstr.c:agstrdup_html
HtmlString
  = "<" content:HtmlContent ">"
    { return markHtml(content); }

HtmlContent
  = chars:HtmlChar*
    { return chars.join(""); }

HtmlChar
  = nested:"<" content:HtmlContent ">"
    { return "<" + content + ">"; }
  / [^<>]

// scan.l: {NAME} → T_atom (case-sensitive identifier)
// scan.l: {NUMBER} → T_atom  (numeric literal returned as string)
// Keywords are excluded from plain atoms to avoid ambiguity.
PlainAtom
  = NumericLiteral
  / !ReservedWord n:Name { return n; }

// scan.l: NAME = {LETTER}({LETTER}|{DIGIT})*
// scan.l: LETTER = [A-Za-z_\200-\377]  (underscore + ASCII letters + high bytes)
// scan.l treats any byte >= 0x80 as a NAME character; on UTF-8 input that is
// any non-ASCII code point, so the class spans \x80–￿ (the BMP: Cyrillic,
// CJK, etc.), not just the Latin-1 \x80–\xFF range.
Name
  = first:[A-Za-z_\x80-￿] rest:[A-Za-z_0-9\x80-￿]*
    { return first + rest.join(""); }

// scan.l: NUMBER = [-]?(({DIGIT}+(\.{DIGIT}*)?)|(\.{DIGIT}+))(\.|{LETTER})?
// There is no exponent: `1e5` lexes as NUMBER `1e`, which chkNum splits into
// `1` and the NAME `e5`. The optional trailing '.'/LETTER is always split off
// by chkNum (yyless), so it is never part of the atom; its warning is emitted
// by number-scan.ts. Returned as string per spec requirement.
NumericLiteral
  = s:( "-"? ( [0-9]+ ( "." [0-9]* )? / "." [0-9]+ ) )
    { return Array.isArray(s) ? s.flat(Infinity).filter(x => x !== null && x !== undefined).join("") : String(s); }

// ── Case-insensitive keywords ─────────────────────────────────────────────────
// scan.l's keyword rules are written in lower case; flex builds the scanner
// with --case-insensitive (lib/cgraph/CMakeLists.txt), so they match in any
// case. On a tie with NAME the rule written first, the keyword, wins; a longer
// NAME (`graphs`) beats it, hence !NameContinue.
StrictKw   = [Ss][Tt][Rr][Ii][Cc][Tt]    !NameContinue
GraphKw    = [Gg][Rr][Aa][Pp][Hh]        !NameContinue
DigraphKw  = [Dd][Ii][Gg][Rr][Aa][Pp][Hh] !NameContinue
NodeKw     = [Nn][Oo][Dd][Ee]            !NameContinue
EdgeKw     = [Ee][Dd][Gg][Ee]            !NameContinue
SubgraphKw = [Ss][Uu][Bb][Gg][Rr][Aa][Pp][Hh] !NameContinue

NameContinue = [A-Za-z_0-9\x80-￿]

// Reserved word set — used to exclude keywords from PlainAtom
ReservedWord
  = ( [Ss][Tt][Rr][Ii][Cc][Tt]
    / [Dd][Ii][Gg][Rr][Aa][Pp][Hh]
    / [Gg][Rr][Aa][Pp][Hh]
    / [Nn][Oo][Dd][Ee]
    / [Ee][Dd][Gg][Ee]
    / [Ss][Uu][Bb][Gg][Rr][Aa][Pp][Hh]
    ) !NameContinue

// ── Whitespace and comments ───────────────────────────────────────────────────
// scan.l: [ \t\r] → ignored whitespace
// scan.l: \n → line_num++
// scan.l: "/*" → BEGIN(comment) ... "*"+"/" → BEGIN(INITIAL)
// scan.l: "//".*  → ignored C++-style comment
// scan.l: ^"#".* → ppDirective (preprocessor line directives, ignored here)
// scan.l: "#".*  → ignored shell-like comment
// scan.l: "\xEF\xBB\xBF" → ignored BOM, when NAME's match is no longer: a
//   LETTER or DIGIT after it makes it the start of a NAME (scan-chars.ts:isIgnoredBom)
_ = ( [ \t\r\n]+ / BlockComment / LineComment / ShellComment / IgnoredBom )*

// A predicate, not a literal: a failed predicate adds nothing to Peggy's
// "Expected ..." list, so a parse error's message is the same as without the rule.
IgnoredBom
  = &{ return isIgnoredBom(input, offset()); } .

BlockComment
  = "/*" ( !"*/" . )* "*/"

LineComment
  = "//" [^\n]* ( "\n" / !. )

// scan.l: "#".* → ignore shell-like comments (also preprocessor directives)
ShellComment
  = "#" [^\n]* ( "\n" / !. )
