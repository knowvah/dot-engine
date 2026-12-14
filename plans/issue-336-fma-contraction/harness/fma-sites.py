# SPDX-License-Identifier: EPL-2.0
"""List every fused multiply-add and fmin/fmax site of the oracle's C sources.

Recompiles each C/C++ file of the carried build with that build's own flags plus
`-g -Xclang -disable-llvm-passes -S` (the build is ThinLTO, so this gives LLVM IR)
and reads `llvm.fmuladd` / `llvm.minnum` / `llvm.maxnum` with their source lines.
clang decides contraction here, per expression; `-O3` IR loses some line numbers.

Usage: python3 fma-sites.py <workdir> [<build dir>] > sites.tsv
The build dir defaults to ORACLE_GRAPHVIZ_BUILD of test/corpus/oracle-paths.mjs, so after
an oracle upgrade the default is the new oracle. Only <workdir> is written. The oracle,
its version and the compiler go to stderr: contraction is the compiler's choice, so
the list holds for the version that built the oracle. `compare-sites.mjs` compares the
output with the ledger.
"""
import concurrent.futures, glob, os, re, shlex, subprocess, sys

ORACLE_PATHS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../test/corpus/oracle-paths.mjs')
R = B = ''   # source and build roots, set by main()
COMPILERS = {}  # 'C' / 'CXX' -> the build's own compiler
CALL = re.compile(r'call [^@]*@(llvm\.(?:fmuladd|fma|minnum|maxnum)\.\w+|f(?:min|max)f?|fma)\(.*?!dbg !(\d+)')


def read(path, **options):
    with open(path, **options) as f:
        return f.read()


def jobs():
    makes = glob.glob(B + '/lib/**/flags.make', recursive=True)
    for fm in makes + glob.glob(B + '/plugin/**/flags.make', recursive=True):
        flags = dict(re.findall(r'^(C(?:XX)?_\w+) = (.*)$', read(fm), re.M))
        mk = read(os.path.join(os.path.dirname(fm), 'build.make'))
        for src in sorted(set(re.findall(r'-c (\S+\.(?:c|cpp))$', mk, re.M))):
            yield os.path.join(R, src), flags


def fail(why):
    sys.exit(f'fma-sites: {why}')


def oracle(name):
    """A constant exported by oracle-paths.mjs."""
    js = f"import * as o from {os.path.realpath(ORACLE_PATHS)!r}; process.stdout.write(o.{name})"
    return subprocess.run(['node', '--input-type=module', '-e', js], check=True, capture_output=True, text=True).stdout


def read_compilers():
    """The compilers CMake recorded; warns when one has been updated since the build."""
    for x in ('C', 'CXX'):
        found = glob.glob(f'{B}/CMakeFiles/*/CMake{x}Compiler.cmake')
        if not found: fail(f'no CMake{x}Compiler.cmake under {B}')
        info = dict(re.findall(r'^set\((\w+) "([^"]*)"\)', read(found[0]), re.M))
        COMPILERS[x] = cc = info[f'CMAKE_{x}_COMPILER']
        now = subprocess.run([cc, '-dumpfullversion', '-dumpversion'], capture_output=True, text=True).stdout.split()
        built = info.get(f'CMAKE_{x}_COMPILER_VERSION', '?')
        print(f'# {x}: {cc}, oracle built with {built}, now {now[0] if now else "?"}', file=sys.stderr)
        if now and not built.startswith(now[0]):
            print(f'# WARNING: {x} compiler version changed; the list may not describe the oracle', file=sys.stderr)


def compile_ir(job, out):
    src, flags = job
    x = 'CXX' if src.endswith('cpp') else 'C'
    dst = os.path.join(out, os.path.relpath(src, R).replace('/', '__') + '.ll')
    opts = shlex.split(' '.join(flags.get(f'{x}_{k}', '') for k in ('DEFINES', 'INCLUDES', 'FLAGS')))
    r = subprocess.run([COMPILERS[x], *opts, '-g', '-Xclang', '-disable-llvm-passes', '-S', src, '-o', dst],
                       capture_output=True, text=True, cwd=out)
    if r.returncode != 0: raise RuntimeError(f'{src} does not compile:\n{r.stderr}')
    return dst


def kind_of(name):
    if 'min' in name: return 'min'
    return 'max' if 'max' in name else 'fma'


def sites_of(ll):
    text = read(ll, errors='replace')
    md = dict(re.findall(r'^!(\d+) = (.*)$', text, re.M))

    def field(d, k):
        m = re.search(k + r': !?"?([^",)]*)', d)
        if m is None: raise RuntimeError(f'{ll}: no {k} in {d}')
        return m[1]

    for m in CALL.finditer(text):
        loc = md[m[2]]
        node = md[field(loc, 'scope')]
        while 'DISubprogram(' not in node: node = md[field(node, 'scope')]
        f = md[field(node, 'file')]
        path = field(f, 'filename')
        if not path.startswith('/'): path = os.path.join(field(f, 'directory'), path)
        path = os.path.normpath(path).replace(R + '/', '')
        ty = 'f32' if 'f32' in m[1] or m[1] in ('fminf', 'fmaxf') else 'f64'
        yield path, field(node, 'name'), int(field(loc, 'line')), int(field(loc, 'column')), kind_of(m[1]), ty


def main():
    global R, B
    if len(sys.argv) not in (2, 3): fail('usage: fma-sites.py <workdir> [<build dir>] > sites.tsv')
    out = os.path.abspath(sys.argv[1])
    default = len(sys.argv) == 2
    B = oracle('ORACLE_GRAPHVIZ_BUILD') if default else os.path.abspath(sys.argv[2])
    R = os.path.dirname(B)
    print(f'# oracle {oracle("ORACLE_VERSION") if default else "(given)"}: {B}', file=sys.stderr)
    work = list(jobs())
    if not work: fail(f'no flags.make with C sources under {B}: is the oracle built there?')
    read_compilers()
    os.makedirs(out, exist_ok=True)
    try:
        with concurrent.futures.ThreadPoolExecutor(4) as ex:
            files = list(ex.map(lambda j: compile_ir(j, out), work))
        rows = sorted({s for ll in files for s in sites_of(ll)})
    except RuntimeError as err: fail(err)
    if not rows: fail('no site found: the IR pattern no longer matches this compiler')
    print(f'# {len(files)} files, {len(rows)} sites', file=sys.stderr)
    sources = {}
    print('c_file\tc_function\tline\tcol\tkind\ttype\ttext')
    for r in rows:
        if r[0] not in sources: sources[r[0]] = read(os.path.join(R, r[0])).split('\n')
        line = sources[r[0]][r[2] - 1].strip().replace('\t', ' ')
        print('\t'.join(map(str, r)) + '\t' + line)


if __name__ == '__main__':
    main()
