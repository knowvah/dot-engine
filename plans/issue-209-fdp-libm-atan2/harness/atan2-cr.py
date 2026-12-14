# SPDX-License-Identifier: EPL-2.0
# Issue #209: inputs and correctly rounded atan2 results (mpmath, BSD-3, dev only;
# pinned in requirements.txt, see README.md).
#   python3 atan2-cr.py gen <n> <seed> <in.txt>   random "<y> <x>" hex pairs
#   python3 atan2-cr.py cr <in.txt> <out.txt>     correctly rounded atan2 per line
#   python3 atan2-cr.py cmp <in.txt> <a.txt> <b.txt> [...]  mismatch counts per pair of files
# Rounding: the mpf is converted through an exact Fraction, so subnormal results are
# rounded once; a Ziv interval test at doubling precision proves each result.
import math, random, struct, sys
from fractions import Fraction
import mpmath

def to_double(v):
    sign, man, exp, _ = v._mpf_
    if not man: return 0.0
    r = float(Fraction(int(man)) * (Fraction(2) ** int(exp)))
    return -r if sign else r

def cr_atan2(y, x):
    # Finite non-zero operands only: mpf has no signed zero or infinity semantics here;
    # the special values are tested against Annex F directly (T1).
    # Code review: the Ziv check assumes mpmath's atan2 error at p bits is within
    # 2^-(p-16) relative; an assumption, not a proof. Revisit if mpmath changes
    # its atan2 or a vector is disputed (re-run at a second precision/library).
    # Ziv check: mpmath's result at p bits is within 2^-(p-16) relative of atan2, so
    # rounding both ends of that interval to the same double proves the result. An
    # mpf rounded onto a double midpoint (a tiny atan(t) = t - t^3/3 at p < 3 log2(1/t)
    # bits) fails the check and the precision doubles; atan2 of non-zero rationals is
    # irrational, so it is never a midpoint and the loop ends.
    if y == 0 or x == 0 or not (abs(y) < float('inf') and abs(x) < float('inf')):
        raise SystemExit(f"special operand not supported: {y!r} {x!r}")
    prec = 400
    while True:
        with mpmath.workprec(prec + 32):
            v = mpmath.atan2(mpmath.mpf(y), mpmath.mpf(x))
            eps = abs(v) * mpmath.mpf(2) ** -(prec - 16)
            lo, hi = to_double(v - eps), to_double(v + eps)
        if lo == hi and (lo != 0 or (v - eps) * (v + eps) > 0):
            break
        prec *= 2
        if prec > 1 << 16:
            raise SystemExit(f"precision too low for {y.hex()} {x.hex()}")
    return -0.0 if lo == 0 and y < 0 else lo

def rnd(rng):
    k = rng.random()
    if k < 0.5: return rng.uniform(-2000, 2000)
    if k < 0.8: return rng.choice([-1, 1]) * 2 ** rng.uniform(-60, 60)
    v = struct.unpack('<d', struct.pack('<Q', rng.getrandbits(64)))[0]
    return v if math.isfinite(v) and v != 0 else 1.5

def read(path):
    with open(path) as f:
        return [l.split() for l in f if l.strip()]

cmd = sys.argv[1]
if cmd == 'gen':
    rng = random.Random(int(sys.argv[3]))
    with open(sys.argv[4], 'w') as f:
        for _ in range(int(sys.argv[2])): f.write(f"{rnd(rng).hex()} {rnd(rng).hex()}\n")
elif cmd == 'cr':
    with open(sys.argv[3], 'w') as f:
        for y, x in read(sys.argv[2]):
            f.write(cr_atan2(float.fromhex(y), float.fromhex(x)).hex() + "\n")
elif cmd == 'cmp':
    files = [[float.fromhex(l[0]) for l in read(p)] for p in sys.argv[3:]]
    n = len(files[0])
    for i in range(len(files)):
        for j in range(i + 1, len(files)):
            d = sum(1 for a, b in zip(files[i], files[j]) if a != b or (a == 0 and str(a) != str(b)))
            print(f"{sys.argv[3 + i]} vs {sys.argv[3 + j]}: {d} of {n} differ")
