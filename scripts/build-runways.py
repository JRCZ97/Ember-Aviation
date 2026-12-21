#!/usr/bin/env python3
"""Builds app/resources/data/runways.js from OurAirports (public domain) runways.csv:
   build-runways.py <runways.csv>, run from the repository root.
   {ICAO: [[id, lat, lon, displaced m, other id, lat, lon, displaced m, width m], ...]}"""
import csv, json, re, sys
AP = {a[0] for a in json.loads(re.search(r"\[\[.*\]\]", open("app/resources/data/airports.js", encoding="utf-8").read(), re.S)[0])}
out = {}
n = lambda v: float(v) if v else 0
for r in csv.DictReader(open(sys.argv[1], encoding="utf-8")):
    k = r["airport_ident"]
    if k not in AP or r["closed"] == "1" or n(r["length_ft"]) < 2600 or not all(r[c] for c in ("le_latitude_deg","le_longitude_deg","he_latitude_deg","he_longitude_deg")): continue
    out.setdefault(k, []).append([r["le_ident"], round(n(r["le_latitude_deg"]),5), round(n(r["le_longitude_deg"]),5), round(n(r["le_displaced_threshold_ft"])*.3048), r["he_ident"], round(n(r["he_latitude_deg"]),5), round(n(r["he_longitude_deg"]),5), round(n(r["he_displaced_threshold_ft"])*.3048), round(n(r["width_ft"])*.3048) or 45])
js = "window.RUNWAYS = " + json.dumps(out, separators=(",", ":")) + ";\n"
open("app/resources/data/runways.js", "w").write(js); print(len(out), "airports", len(js)//1024, "KB; e.g. EGLL", out.get("EGLL"))
