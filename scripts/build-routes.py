#!/usr/bin/env python3
"""Builds app/resources/data/routes.js: real callsigns on routes each airline currently flies.
   build-routes.py <standing-data clone> <airline_routes.json>, run from the repository root
Callsigns and their routes: github.com/vradarserver/standing-data (CC0).
Which airline flies which route now: github.com/Jonty/airline-route-data (used only as a filter)."""
import csv, glob, json, re, sys, collections
sd, cur = sys.argv[1:3]
J = json.load(open(cur)); H = json.load(open("scripts/airline-hubs.json"))
AP = {a[0]: a for a in json.loads(re.search(r"\[\[.*\]\]", open("app/resources/data/airports.js", encoding="utf-8").read(), re.S)[0])}
def near(la, lo):
    b = min(AP.values(), key=lambda a: (a[4]-la)**2 + (a[5]-lo)**2)
    return b[0] if abs(b[4]-la) < .06 and abs(b[5]-lo) < .06 else None
fix = {}
for v in J.values():
    k = v.get("icao")
    if k: fix[k] = k if k in AP else near(float(v["latitude"]), float(v["longitude"]))
icao = {k: v.get("icao") for k, v in J.items()}
IATA = {"EZY": {"U2","EC","DS"}, "RYR": {"FR","RK"}, "WZZ": {"W6","W9","W4","5W"}}
PRE = {"BAW": ["BAW","CFE","EFW"], "EZY": ["EZY","EJU","EZS"], "RYR": ["RYR","RUK"], "WZZ": ["WZZ","WUK","WMT"]}
out, gone = {}, collections.Counter()
for code, A in H["al"].items():
    ia = IATA.get(code, {A["iata"]})
    now = {(icao[f], icao.get(r["iata"])) for f, v in J.items() for r in v["routes"] if any(c["iata"] in ia for c in r["carriers"])}
    cs = collections.defaultdict(list)
    for p in PRE.get(code, [code]):
        for fn in sorted(glob.glob(f"{sd}/routes/schema-01/{p[0]}/{p}-*.csv")):
            for r in csv.DictReader(open(fn, encoding="utf-8-sig")):
                a = r["AirportCodes"].split("-")
                if len(a) == 2 and tuple(a) in now and r["Callsign"].startswith(p) and not r["Number"].startswith("0"): cs[(p, a[0], a[1])].append(r["Number"])
    net = {}
    for h in A["hubs"]:
        raw = [k for k, v in fix.items() if v == h] or [h]
        best = max(PRE.get(code, [code]), key=lambda p: sum(1 for k in cs if k[0] == p and k[1] in raw))
        D = {}
        for (p, a, b), o in cs.items():
            if p != best or a not in raw: continue
            back = cs.get((p, b, a)); d = fix.get(b)
            if not d:
                gone[b] += 1; continue
            if not back: continue
            num = sorted(int(x) for x in o if x.isdigit()); nb = {int(x) for x in back if x.isdigit()}
            pairs = [f"{n}/{m}" for n in num for m in (n+1, n-1) if m in nb and n < 9000][:3]
            if not pairs and num and nb: pairs = [f"{num[0]}/{min(nb)}"]
            al = lambda L: sorted((x for x in L if re.search("[A-Z]", x)), key=lambda x: (sum(map(ord, x)) * 7919) % 101)
            pairs += [f"{x}/{y}" for x, y in list(zip(al(o), al(back)))[:3]]
            if pairs: D[d] = " ".join(pairs)
        if len(D) >= H["min"].get(code, 1): net[h] = {"p": best, "d": dict(sorted(D.items()))}
    out[code] = net
    print(code, {h: (n["p"], len(n["d"])) for h, n in net.items()}, "none:", [h for h in A["hubs"] if h not in net])
print("airports not in the app:", gone.most_common(20))
js = "window.ROUTES = " + json.dumps(out, separators=(",", ":")) + ";\n"
open("app/resources/data/routes.js", "w").write(js); print(len(js)//1024, "KB")
