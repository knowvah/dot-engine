// SPDX-License-Identifier: EPL-2.0
/**
 * The words that the live samples show. `SAMPLE_TEXTS` are translated, each in
 * `<locale>.ts`; `KEPT` are the same in every language. A test finds a word of
 * a sample that is in neither list; the typecheck finds a missing translation.
 */

export const SAMPLE_TEXTS = [
  'client', 'server', 'order', 'item', 'small', 'large', 'gap', 'one', 'two', 'three', 'four',
  'many', 'on', 'cut', 'stop', 'scar', 'made by us', 'go right', 'go left', 'next', 'back',
  'Shop', 'cart', 'Bank', 'check', 'pay', 'boss', 'report', 'Kitchen', 'cook', 'dish', 'drink',
  'outer', 'inner', 'send', 'worker', 'team', 'company', 'plan', 'build', 'write', 'test', 'ship',
  'eleven', 'a hundred', 'has', 'person', 'car', 'owner', 'far', 'left', 'middle', 'right', 'end',
  'start', 'first', 'second', 'along', 'the edge', 'a long label', 'all the same', 'yes', 'no',
  'a long text', 'wake', 'eat', 'work', 'parent', 'child', 'brother', 'sister', 'apple', 'pear',
  'plum', 'red', 'green', 'blue', 'other', 'user', 'teams', 'below', 'up', 'down', 'key', 'guide',
  'docs', 'the table', 'the first', 'the second', 'Name', 'Age', 'top', 'tea', 'cake', 'total',
  'too long', 'low', 'roomy', 'fit', 'Water', 'O at', 'bold', 'italic', 'both', 'under', 'over',
  'through', 'the longest line', 'code', 'some', 'shown', 'not shown', 'some <B>bold</B> text',
  'or not', 'login', 'draw', 'look', 'change it', 'A title at the top', 'start here', 'quickly',
  'where am I?', 'Two steps', 'wash the cups', 'dry the cups', 'then', 'plain text', 'step \\N',
  'This is \\\\N', 'This is \\G', 'node \\N of \\G', 'shop', 'link', 'from \\T\\nto \\H\\n(\\E)',
  'home', 'the widest line\\nshort\\l', 'Open the page of a', 'from a to b', 'more', 'The start',
  'A step', 'The line', 'The label', 'in', 'The head', 'out', 'The tail', 'Energy:', 'make tea',
  'first_step', 'one long', 'label', 'another', 'long label', 'the whole line',
  'the rest of the line', 'say \\"hi\\"', 'breakfast', 'lunch', 'dinner', 'day', 'some text',
  'still long', 'long text', 'fruit', 'nuts', 'hazel', 'pecan', 'rent', 'food', 'bus', 'hub',
  'gold', 'bronze', 'silver', 'any', 'idea', 'budget', 'The graph', 'step', 'outside',
  'in stock?', 'done', 'same text', 'notes', 'app', 'users', 'a file', 'a package', 'a folder',
  'a database', 'a program', 'a server', 'release', 'web', 'phone', 'copies of', 'save', 'fix',
  'draft', 'review', 'final', 'read the file', 'find the words', 'count them', 'trial',
  'check card', 'west', 'east', 'mail server', 'web server', 'file server', 'database', 'backup',
  'printer', 'phones', 'join', 'least', 'fixed', 'root', 'the name', 'course', 'institute',
  'student', 'grade', 'number', 'C-I', 'S-C', 'S-I', 'Read', 'file', 'lexer', 'parser', 'tree',
  'errors', 'Layout', 'ranks', 'ordering', 'places', 'routes', 'fonts', 'sizes', 'Draw', 'shapes',
  'labels', 'lines', 'page', 'colors', 'DOT source', 'layout engine', 'Build', 'Layout + Read',
  'Render',
] as const;

export type SampleWords = Readonly<Record<(typeof SAMPLE_TEXTS)[number], string>>;

/** Names, code, colour schemes, formulas, and texts that show how something is written. */
export const KEPT: readonly string[] = [
  'ann', 'Ann', 'bob', 'cho', 'café', '&copy; caf&eacute;', '&alpha; &rarr; &beta;', '3 pm',
  'forward', 'node', 'gfp', 'SVG', 'reds', 'purples', 'oranges', 'greys', 'greens', 'blues',
  'pubugn', 'pubu', 'orrd', 'gnbu', 'bupu', 'bugn', 'ylorrd', 'ylorbr', 'ylgnbu', 'ylgn', 'rdpu',
  'purd', 'rdbu', 'puor', 'prgn', 'piyg', 'brbg', 'spectral', 'rdylgn', 'rdylbu', 'rdgy',
  'pastel1', 'paired', 'dark2', 'accent', 'set3', 'set2', 'set1', 'pastel2', 'id', 'int', 'name',
  'text', '\\frac', '\\sqrt', '\\sum_', '\\Delta x', 'E = mc^2', 'x &lt; \\pi', 'edgelabel',
  'src', 'main.ts', 'ok', 'ok?', 'main', 'parse', 'run', 'init', 'cleanup', 'print', 'compare',
  'regular', '\\begin', 'aligned', '&= x^2 + 2x + 1\n\\end', 'svg', 'name0', 'name1', 'name2', '\\Gamma = \\frac',
  'pipeline', 'types', 'api', 'eng', 'snap', 'Graph', 'createGraph()', 'parse()', '.graph',
  'render()', 'getLayout()', '(dot · neato · fdp · sfdp ·', 'circo · twopi · osage · patchwork)',
  'SVG / JSON / xdot /', 'DOT / imagemap', 'LayoutSnapshot', '(nodes, edges, bounds)',
  'createGraph', 'GvGraphBuilder', 'GvNode', 'GvEdge', 'NodeGeometry', 'EdgeGeometry',
  'ClusterGeometry', 'BoundsGeometry', 'OutputString', 'string', 'XdotOpArray', 'XdotOp[]',
  'addNode', 'addEdge', 'GraphReader', 'readGraph', 'getLayout', 'render', 'getDrawOps',
];
