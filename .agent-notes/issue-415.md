# issue-415 mission (chkNum's lead byte for string input): observations (2026-12-22)

## Observation: two messages hold an escape for well-formed string input
- **Context**: writing ADR-0005 decision 8, whose draft said chkNum's warning is the only one.
- **Finding**: `src/parser/number-scan.ts:yytextOf` (chkNum's `yytext`) and
  `src/parser/scan-token.ts:firstBytes` (`%.80s`, the `String starting:` excerpt after an unterminated
  string or HTML string) both cut a character by bytes and write U+DC80 to U+DCFF. The second did so
  before #415. No other `decodeBytes` call in `src/` cuts a well-formed string.
- **Impact**: "string input never gives an escape" holds for the graph and render output, not for
  what `agseterrf` receives. Compare messages with native as `encodeBytes(text)`, not as text.
- **Confidence**: High (probed: `x` and 60 times `é` in an unclosed string ends in U+DCC3; `é`
  alone does not, because byte 80 is then a character boundary)
