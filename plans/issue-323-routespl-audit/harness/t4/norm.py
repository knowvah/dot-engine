import re,sys
def f(m):
    try: return repr(float(m.group(0)))
    except: return m.group(0)
for l in sys.stdin:
    print(re.sub(r'-?\d+\.?\d*(?:e[-+]?\d+)?', lambda m: (str(int(float(m.group(0)))) if float(m.group(0)).is_integer() and abs(float(m.group(0)))<1e15 else repr(float(m.group(0)))), l.rstrip('\n')))
