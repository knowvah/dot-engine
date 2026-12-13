// SPDX-License-Identifier: EPL-2.0
// Rewrites expected.json: what the patched Graphviz build reports for each case in
// cases.json. Run it by hand after changing a case or moving the oracle:
//
//   node test/read-graph/regenerate.mjs
//
// CI only reads expected.json, so it needs no Graphviz.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORACLE_GRAPHVIZ_BUILD, ORACLE_VERSION } from '../corpus/oracle-paths.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const EXPECTED = join(HERE, 'expected.json');
const LIBRARIES = ['cgraph', 'cdt'];
const SOURCE_LIB = join(dirname(ORACLE_GRAPHVIZ_BUILD), 'lib');
const VERSION_HEADER = join(ORACLE_GRAPHVIZ_BUILD, 'graphviz_version.h');

/** The version the build itself was made from, e.g. `16.1.3`. */
function buildVersion() {
  const line = /^#define\s+PACKAGE_VERSION\s+"(\d+\.\d+\.\d+)/m.exec(readFileSync(VERSION_HEADER, 'utf8'));
  if (line === null) throw new Error(`No PACKAGE_VERSION in ${VERSION_HEADER}`);
  return line[1];
}

function checkBuild() {
  const missing = [VERSION_HEADER, SOURCE_LIB, ...LIBRARIES.map((name) => join(ORACLE_GRAPHVIZ_BUILD, 'lib', name))]
    .filter((path) => !existsSync(path));
  if (missing.length > 0) throw new Error(`The Graphviz build is incomplete. Missing:\n  ${missing.join('\n  ')}`);
  const version = buildVersion();
  if (version !== ORACLE_VERSION) throw new Error(`The Graphviz build is ${version}, not ${ORACLE_VERSION}`);
  return version;
}

function compile(folder) {
  const program = join(folder, 'dump');
  const includes = [SOURCE_LIB, ...LIBRARIES.map((name) => join(SOURCE_LIB, name)), ORACLE_GRAPHVIZ_BUILD];
  const links = LIBRARIES.flatMap((name) => {
    const path = join(ORACLE_GRAPHVIZ_BUILD, 'lib', name);
    return [`-L${path}`, `-l${name}`, `-Wl,-rpath,${path}`];
  });
  const args = ['-std=c17', '-Wall', '-Wextra', '-Werror', join(HERE, 'dump.c'), '-o', program];
  execFileSync('cc', [...args, ...includes.map((path) => `-I${path}`), ...links], { stdio: 'inherit' });
  return program;
}

function main() {
  const graphviz = checkBuild();
  const folder = mkdtempSync(join(tmpdir(), 'read-graph-'));
  try {
    const program = compile(folder);
    const cases = JSON.parse(readFileSync(join(HERE, 'cases.json'), 'utf8')).map(({ id, dot }) => ({
      id, dot, ...JSON.parse(execFileSync(program, { input: dot, encoding: 'utf8' })),
    }));
    writeFileSync(EXPECTED, `${JSON.stringify({ graphviz, cases }, null, 1)}\n`);
    console.log(`Wrote ${cases.length} cases from Graphviz ${graphviz}`);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
