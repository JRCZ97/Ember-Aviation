// Ember Aviation · fly any private jet, any registration, from any home base
"use strict";
const DESK = typeof Neutralino !== "undefined" && !!window.NL_PORT;
if (DESK) { try { Neutralino.init(); } catch (e) {} }
const UPDATE_URL = "https://raw.githubusercontent.com/JRCZ97/Ember-Aviation/main/update/update_manifest.json";
const APPVER = () => window.NL_APPVERSION || "1.0.0", DISPVER = () => window.NL_DISPLAYVER || "1.00";
const $ = id => document.getElementById(id), esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const R = n => Math.floor(Math.random() * n), pick = a => a[R(a.length)], wpick = (a, w) => { let t = w.reduce((x, y) => x + y, 0), r = Math.random() * t; for (let i = 0; i < a.length; i++) { if ((r -= w[i]) < 0) return a[i]; } return a[a.length - 1]; };
const fmtN = n => Math.round(n).toLocaleString("en-GB");
const hm = min => `${Math.floor(min / 60)}:${String(Math.round(min % 60)).padStart(2, "0")}`;

// ---------- airports ----------
const AP = {}; (window.AIRPORTS || []).forEach(([i, n, c, k, la, lo, tz, rw]) => { AP[i] = {i, n, c, k, la, lo, tz, rw}; });
const nm = (a, b) => { const A = AP[a], B = AP[b]; if (!A || !B) return 0; const r = Math.PI / 180, d = Math.sin((B.la - A.la) * r / 2) ** 2 + Math.cos(A.la * r) * Math.cos(B.la * r) * Math.sin((B.lo - A.lo) * r / 2) ** 2; return 3440.065 * 2 * Math.asin(Math.sqrt(d)); };
const where = k => AP[k] ? `${AP[k].c}${AP[k].k ? ", " + AP[k].k : ""}` : k;
const tLocal = (t, tz) => { try { return new Date(t).toLocaleTimeString("en-GB", {hour: "2-digit", minute: "2-digit", timeZone: tz || "UTC"}); } catch (e) { return new Date(t).toISOString().slice(11, 16); } };
const dLocal = (t, tz) => { try { return new Date(t).toLocaleDateString("en-GB", {weekday: "short", day: "numeric", month: "short", timeZone: tz || "UTC"}); } catch (e) { return new Date(t).toISOString().slice(0, 10); } };
const tzOf = k => (AP[k] && AP[k].tz) || "UTC";

// ---------- aircraft types: cruise kt, range nm (typical load), seats, runway m, fuel kg/h, charter £/h, ICAO type ----------
const TYPES = [
  ["King Air 350i", 312, 1800, 9, 1000, 330, 1900, "B350"], ["Pilatus PC-12 NGX", 285, 1800, 8, 800, 230, 1700, "PC12"], ["Embraer Phenom 100EV", 406, 1178, 5, 1000, 300, 2100, "E50P"],
  ["HondaJet Elite II", 422, 1547, 6, 1100, 330, 2300, "HDJT"], ["Cessna Citation M2 Gen2", 404, 1550, 7, 1000, 330, 2200, "C25M"], ["Cessna Citation CJ3+", 416, 2040, 9, 1050, 420, 2800, "C25B"],
  ["Cessna Citation CJ4 Gen2", 451, 2165, 9, 1100, 500, 3000, "C25C"], ["Embraer Phenom 300E", 464, 2010, 9, 1000, 540, 3100, "E55P"], ["Pilatus PC-24", 440, 2000, 8, 900, 520, 3100, "PC24"],
  ["Learjet 75 Liberty", 465, 2080, 8, 1400, 600, 3200, "LJ75"], ["Cessna Citation XLS Gen2", 441, 2100, 9, 1050, 650, 3500, "C56X"], ["Cessna Citation Latitude", 446, 2700, 9, 1200, 700, 4200, "C680"],
  ["Embraer Praetor 500", 466, 3340, 9, 1300, 780, 4600, "E545"], ["Embraer Praetor 600", 466, 4018, 12, 1350, 850, 5500, "E550"], ["Cessna Citation Longitude", 483, 3500, 12, 1500, 900, 5200, "C700"],
  ["Bombardier Challenger 350", 470, 3200, 10, 1500, 900, 5800, "CL35"], ["Bombardier Challenger 650", 470, 4000, 12, 1750, 1100, 7000, "CL60"], ["Gulfstream G280", 482, 3600, 10, 1500, 950, 6000, "G280"],
  ["Dassault Falcon 2000LXS", 470, 4000, 10, 1450, 1000, 6500, "F2TH"], ["Dassault Falcon 900LX", 470, 4750, 12, 1600, 1100, 7500, "F900"], ["Dassault Falcon 6X", 488, 5500, 14, 1700, 1250, 9500, "FA6X"],
  ["Dassault Falcon 7X", 488, 5950, 14, 1750, 1250, 9000, "FA7X"], ["Dassault Falcon 8X", 488, 6450, 14, 1800, 1300, 9500, "FA8X"], ["Gulfstream G450", 476, 4350, 14, 1800, 1250, 8000, "GLF4"],
  ["Gulfstream G550", 488, 6750, 16, 1800, 1350, 10000, "GLF5"], ["Gulfstream G600", 488, 6500, 16, 1700, 1350, 10500, "GA6C"], ["Gulfstream G650ER", 488, 7500, 16, 1800, 1450, 12000, "GLF6"],
  ["Gulfstream G700", 488, 7750, 19, 1900, 1500, 13000, "GA7C"], ["Bombardier Global 6500", 488, 6600, 14, 1900, 1400, 11000, "GL5T"], ["Bombardier Global 7500", 488, 7700, 17, 1800, 1550, 14000, "GL7T"],
  ["Airbus ACJ320neo", 450, 6000, 19, 2100, 2200, 16000, "A20N"], ["Boeing BBJ (737-700)", 450, 6000, 19, 2200, 2300, 17000, "B737"]].map(([name, kt, range, seats, rw, burn, rate, icao]) => ({name, kt, range, seats, rw, burn, rate, icao}));
const typeOf = A => A && A.custom ? A.custom : (TYPES.find(t => t.name === (A && A.type)) || TYPES[22]);

// ---------- state ----------
// the desktop save file can't have a dot in its name, so it has its own key
const KEY = "emberAviation.v1", FKEY = "emberAviation";
let ST = null, LOADED = false, SAVET = null, SAVEBAD = false;
const fresh = () => ({v: 1, pilot: "", fleet: [], sel: null, offers: [], trips: [], set: {cur: "GBP", cs: "reg", prefix: "EMA", auto: true, freq: "normal", capital: 0, theme: "light"}, seq: 100, nextOffer: 0, lastVer: null, made: Date.now()});
async function load() {
  let raw = null, web = null; try { if (DESK) raw = await Neutralino.storage.getData(FKEY); } catch (e) { /* no save file yet */ }
  try { web = localStorage.getItem(KEY); } catch (e) {}
  const at = x => { try { return JSON.parse(x).saved || 1; } catch (e) { return 0; } }; if (web && at(web) > (raw ? at(raw) : 0)) raw = web;   // whichever was saved last
  try { ST = Object.assign(fresh(), raw ? JSON.parse(raw) : {}); ST.set = Object.assign(fresh().set, ST.set || {}); } catch (e) { ST = fresh(); }
  LOADED = true;
}
function save() { if (!LOADED) return; clearTimeout(SAVET); SAVET = setTimeout(saveNow, 300); }
async function saveNow() { if (!LOADED) return; ST.saved = Date.now(); const raw = JSON.stringify(ST); try { localStorage.setItem(KEY, raw); } catch (e) {} if (DESK) { try { await Neutralino.storage.setData(FKEY, raw); SAVEBAD = false; } catch (e) { if (!SAVEBAD) toast("Your progress couldn't be saved to disk. Save a backup from Settings."); SAVEBAD = true; } } }
const ac = () => ST.fleet.find(a => a.id === ST.sel) || ST.fleet[0] || null;
const byTrip = id => ST.trips.find(t => t.id === id);

// ---------- money ----------
const FX = {GBP: 1, EUR: 1.17, USD: 1.27};
const money = (gbp, cur) => { cur = cur || ST.set.cur; return new Intl.NumberFormat("en-GB", {style: "currency", currency: cur, maximumFractionDigits: 0}).format(Math.round(gbp * FX[cur])); };
const NA = /United States|Canada|Puerto Rico|Mexico/, ME = /UAE|United Arab Emirates|Qatar|Saudi Arabia|Kuwait|Bahrain|Oman/, EU = /United Kingdom|France|Germany|Switzerland|Italy|Spain|Portugal|Netherlands|Belgium|Austria|Ireland|Norway|Sweden|Denmark|Finland|Poland|Czech|Greece|Croatia|Monaco|Luxembourg|Iceland|Malta|Hungary|Slovakia|Slovenia|Romania|Bulgaria|Estonia|Latvia|Lithuania|Cyprus|Serbia/;
const fuelPrice = k => { const c = (AP[k] || {}).k || ""; return NA.test(c) ? .72 : ME.test(c) ? .58 : EU.test(c) ? .95 : .88; };
const HUBS = new Set(["EGLF", "EGLC", "EGKB", "EGGW", "LFPB", "LFMN", "LSGG", "LSZH", "KTEB", "KVNY", "KPBI", "KHPN", "LIML", "LEIB", "OMDB", "EGLL", "LFPG"]);
const feeFor = k => { const rw = (AP[k] || {}).rw || 2000; return Math.round((rw >= 3000 ? 1100 : rw >= 2000 ? 650 : 380) * (HUBS.has(k) ? 1.6 : 1)); };
const RANKS = [["First Officer", 0, 55], ["Captain", 150, 95], ["Senior Captain", 500, 130], ["Training Captain", 1000, 160], ["Chief Pilot", 2500, 200]];
const flownLegs = () => ST.trips.flatMap(t => t.legs.filter(L => L.done).map(L => ({...L, trip: t})));
const totalHours = () => flownLegs().reduce((a, L) => a + (L.act || L.blk), 0) / 60;
const rankOf = h => { h = h == null ? totalHours() : h; let r = RANKS[0]; RANKS.forEach(x => { if (h >= x[1]) r = x; }); return r; };

// ---------- clients and destinations ----------
const FN = ["James", "Olivia", "Henry", "Sophia", "Alexander", "Charlotte", "Lucas", "Amelia", "Daniel", "Isabella", "Marcus", "Elena", "Rafael", "Chloé", "Kenji", "Aisha", "Matteo", "Ingrid", "Omar", "Priya", "Sebastian", "Natalia", "Tomás", "Freya", "Hugo", "Leila", "Nikolai", "Grace", "Andrés", "Mei"];
const SN = ["Ashworth", "Delacroix", "Hartmann", "Rossi", "Lindqvist", "Al-Farsi", "Okafor", "Castellanos", "Whitmore", "Nakamura", "Van der Berg", "Beaumont", "Fitzgerald", "Moreau", "Schneider", "Kapoor", "Sullivan", "Ivanova", "Laurent", "Montague", "Brennan", "Esposito", "Wainwright", "Haddad", "Novak"];
const CO = ["Halden Capital", "Northgate Holdings", "Aurelia Partners", "Brightwater Energy", "Meridian Pharma", "Kestrel Ventures", "Solent Shipping", "Atlas Mining Group", "Corvid Media", "Larkspur Hotels", "Thorne & Vale LLP", "Pinnacle Motorsport", "Hollis Architects", "Orion Biotech", "Saltire Distilleries", "Ravel Fashion House", "Blackrock Ridge Estates", "Vantage Logistics", "Elysian Wealth", "Tidewater Yachts"];
const PURPOSE = {
  business: ["a board meeting", "an investor roadshow", "contract signing", "a site visit", "a product launch", "a conference keynote", "due diligence meetings"],
  leisure: ["a family holiday", "a long weekend away", "a birthday celebration", "a wedding", "an anniversary trip", "a villa stay"],
  ski: ["a ski week in the Alps", "a family ski holiday", "a heli-ski trip"], beach: ["a summer villa holiday", "a yacht pick-up", "a week on the coast"],
  event: ["the Monaco Grand Prix", "a Champions League final", "Wimbledon", "fashion week", "an art fair", "a film premiere", "a golf major", "a concert tour"]};
const REQ = ["sushi platter and champagne on board", "vegan catering", "a small dog travelling in the cabin", "two sets of golf clubs", "skis and boot bags", "extra baggage: eight suitcases", "a birthday cake for the flight", "quiet cabin: the client wants to sleep", "Wi-Fi for a video call en route", "a fast turnaround: wheels up within 20 minutes of arrival", "a hot breakfast", "children's car seats at the destination"];
const DEST = {
  business: ["EGLF", "EGLC", "EGKB", "LFPB", "LSGG", "LSZH", "EDDM", "EDDF", "EHAM", "EBBR", "LIML", "LIRA", "LEMD", "LEBL", "EIDW", "EKCH", "ESSA", "ENGM", "LOWW", "LKPR", "EPWA", "LTFM", "OMDB", "OTHH", "OERK", "KTEB", "KHPN", "KBED", "KVNY", "KIAD", "KDAL", "KSJC", "CYYZ", "CYUL", "VHHH", "WSSS", "RJTT", "YSSY", "FAOR", "HKJK", "VABB", "EGPH", "EGCC"],
  leisure: ["LFMN", "LEPA", "LEIB", "LEMG", "LPFR", "LGAV", "LGMK", "LGSR", "LIEO", "LIRN", "LFKJ", "LFTH", "LDDU", "GMMX", "HECA", "OMDB", "KPBI", "KMIA", "MMUN", "MYNN", "TBPB", "TNCM", "LCLK", "LPMA", "GCTS"],
  ski: ["LSGS", "LFLB", "LOWI", "LSZS", "LOWS", "LFLS", "LSGG", "LIMJ", "KASE", "KEGE", "KJAC", "KSUN", "CYYC"], beach: ["LFMN", "LEIB", "LEPA", "LGMK", "LGSR", "LIEO", "LFKJ", "LFTH", "LPFR", "LDSP", "LCPH", "MYNN", "TBPB", "MMSD"],
  event: ["LFMN", "LEBL", "EGLF", "LFPB", "LIML", "LSZH", "OMDB", "KLAS", "KVNY", "KTEB", "EDDM"]};
function clientMake(A) {
  const T = typeOf(A), mo = new Date().getMonth(), ski = mo >= 11 || mo <= 3, summer = mo >= 4 && mo <= 8;
  const kind = wpick(["business", "leisure", "ski", "beach", "event"], [40, 25, ski ? 18 : 2, summer ? 18 : 3, 8]);
  const corp = kind === "business" || (kind === "event" && Math.random() < .5), name = `${pick(["Mr", "Ms", "Mrs", "Dr"])} ${pick(FN)} ${pick(SN)}`;
  return {kind, name, company: corp ? pick(CO) : null, purpose: pick(PURPOSE[kind]), pax: Math.max(1, Math.min(T.seats, 1 + R(Math.min(T.seats, kind === "business" ? 5 : 8)))), req: Math.random() < .6 ? pick(REQ) : null, vip: Math.random() < .15};
}
const okApt = (k, T) => AP[k] && AP[k].la != null && (AP[k].rw || 0) >= T.rw;
function destFor(from, T, kind, exclude) {
  const max = T.range * .9, ok = k => k !== from && !(exclude || []).includes(k) && okApt(k, T) && (d => d >= 120 && d <= max)(nm(from, k));
  const pref = (DEST[kind] || DEST.business).filter(ok); if (pref.length && Math.random() < .8) return pick(pref);
  const all = [...new Set(Object.values(DEST).flat())].filter(ok); if (all.length && Math.random() < .6) return pick(all);
  const any = Object.keys(AP).filter(k => ok(k) && (AP[k].rw || 0) >= 1800); return any.length ? pick(any) : null;
}

// ---------- trips ----------
const blockMin = (a, b, T) => Math.round((nm(a, b) / T.kt * 60 + 22) / 5) * 5;
function nextCS(A, n) { if (ST.set.cs === "reg") return Array(n).fill(A.reg.replace(/-/g, "")); const s0 = ST.seq = (ST.seq || 100) + n; return Array.from({length: n}, (_, i) => `${(ST.set.prefix || "EMA").toUpperCase()}${s0 - n + i + 1}`); }
function makeTrip(A, when) {
  const T = typeOf(A), from = A.loc || A.base; if (!AP[from]) return null; const C = clientMake(A);
  // where the client boards: usually where the aircraft is, sometimes a nearby airport (a positioning leg first)
  let pick0 = from; if (Math.random() < .25) { const near = Object.keys(AP).filter(k => k !== from && okApt(k, T) && (d => d >= 40 && d <= 250)(nm(from, k)) && (AP[k].rw || 0) >= 1800); if (near.length) pick0 = pick(near); }
  const d1 = destFor(pick0, T, C.kind); if (!d1) return null;
  const shape = wpick(["one", "return", "tour"], [45, 38, 17]); const stops = [pick0, d1];
  if (shape === "return") stops.push(pick0); if (shape === "tour") { const d2 = destFor(d1, T, Math.random() < .5 ? C.kind : "business", stops); if (d2) stops.push(d2); }
  const t0 = dayTime(Math.round(((when || Date.now()) + (2 + R(46)) * 3600000) / 900000) * 900000, pick0), legs = []; let t = t0;
  if (pick0 !== from) { const blk = blockMin(from, pick0, T); legs.push({a: from, b: pick0, dep: t - (blk + 60) * 60000, blk, pax: 0, pos: true}); }
  for (let i = 0; i < stops.length - 1; i++) { const blk = blockMin(stops[i], stops[i + 1], T); legs.push({a: stops[i], b: stops[i + 1], dep: t, blk, pax: C.pax}); t += blk * 60000; if (i < stops.length - 2) { t += (shape === "return" ? (1 + R(5)) * 864e5 - blk * 60000 + R(8) * 3600000 : (3 + R(30)) * 3600000); t = dayTime(Math.max(t, legs[legs.length - 1].dep + (blk + 90) * 60000), stops[i + 1]); } }
  legs.forEach(L => { L.d = Math.round(nm(L.a, L.b)); L.fuel = Math.round((L.blk / 60) * T.burn * 1.08 + T.burn * .75); }); const cs = nextCS(A, legs.length); legs.forEach((L, i) => L.cs = cs[i]);
  if (legs.some(L => L.d > T.range * .95)) return null;
  const occ = legs.filter(L => !L.pos).reduce((a, L) => a + L.blk, 0) / 60, pos = legs.filter(L => L.pos).reduce((a, L) => a + L.blk, 0) / 60, nights = nightsOf(legs);
  const quote = Math.round((occ * T.rate + pos * T.rate * .5 + nights * 1500 + legs.length * 250) * (C.vip ? 1.15 : 1) / 50) * 50;
  return {id: Date.now() + R(1e5), ac: A.id, reg: A.reg, type: T.name, client: C, shape, legs, quote, made: Date.now(), expires: Date.now() + 3 * 3600000, status: "offer"};
}
// clients fly between 07:00 and 21:59 local time at the airport they leave from
const hourIn = (t, k) => { try { return +new Intl.DateTimeFormat("en-GB", {hour: "2-digit", hourCycle: "h23", timeZone: tzOf(k)}).format(t); } catch (e) { return new Date(t).getUTCHours(); } };
function dayTime(t, k) { for (let i = 0; i < 24 && (hourIn(t, k) < 7 || hourIn(t, k) > 21); i++) t += 3600000; return t; }
function nightsOf(legs) { let n = 0; for (let i = 0; i < legs.length - 1; i++) { const gap = legs[i + 1].dep - (legs[i].dep + legs[i].blk * 60000); if (gap > 8 * 3600000) n += Math.ceil(gap / 864e5); } return n; }
function estCosts(trip) { const A = ST.fleet.find(a => a.id === trip.ac), T = typeOf(A), legs = trip.legs, mins = legs.reduce((a, L) => a + (L.act || L.blk), 0);
  const fuel = legs.reduce((a, L) => a + (L.fuelUsed || L.fuel) * fuelPrice(L.a), 0), fees = legs.reduce((a, L) => a + feeFor(L.b), 0), nights = nightsOf(legs), crew = nights * 450, cat = legs.reduce((a, L) => a + L.pax * 35, 0), mx = mins / 60 * T.rate * .5;   // maintenance, lease and insurance: about half the hourly charter rate
  return {fuel: Math.round(fuel), fees, crew, cat, mx: Math.round(mx), total: Math.round(fuel + fees + crew + cat + mx), nights, hours: mins / 60}; }
function pilotPay(trip) { const c = estCosts(trip), r = rankOf(); return Math.round(c.hours * r[2] + c.nights * 85 + (trip.rating >= 4.6 ? 250 : 0)); }
function genOffers(n, A) { A = A || ac(); if (!A) return 0; let k = 0; for (let i = 0; i < n * 4 && k < n; i++) { const t = makeTrip(A); if (t) { ST.offers.unshift(t); k++; } } ST.offers = ST.offers.slice(0, 12); save(); return k; }

// ---------- actions ----------
function accept(id) { const o = ST.offers.find(x => x.id === id); if (!o) return; ST.offers = ST.offers.filter(x => x.id !== id); o.status = "booked"; o.booked = Date.now(); ST.trips.push(o); save(); toast(`Booked: ${o.client.name}, ${o.legs.map(L => L.a).concat(o.legs[o.legs.length - 1].b).join(" – ")}.`); show("trips"); }
function decline(id) { ST.offers = ST.offers.filter(x => x.id !== id); save(); render(); }
function legFlown(tid, i, act, fpm, fuelUsed, note) { const t = byTrip(tid); if (!t) return; const L = t.legs[i]; L.done = Date.now(); L.act = act || L.blk; if (fpm) L.fpm = fpm; if (fuelUsed) L.fuelUsed = fuelUsed; if (note) L.note = note; t.status = "flying";
  const A = ST.fleet.find(a => a.id === t.ac); if (A) { A.loc = L.b; A.hours = (A.hours || 0) + L.act / 60; A.cycles = (A.cycles || 0) + 1; } save(); render(); }
function completeTrip(tid) { const t = byTrip(tid); if (!t || t.legs.some(L => !L.done)) return; const late = t.legs.some(L => L.act > L.blk * 1.15), fp = t.legs.filter(L => L.fpm).map(L => Math.abs(L.fpm));
  let r = 4.5 + (Math.random() - .5) * .4; fp.forEach(f => { r += f < 120 ? .25 : f < 250 ? .08 : f < 400 ? -.2 : -.6; }); if (late) r -= .3; if (t.client.vip) r -= .1; t.rating = Math.max(1, Math.min(5, Math.round(r * 2) / 2));
  t.costs = estCosts(t); t.revenue = t.quote; t.profit = t.revenue - t.costs.total; t.pay = pilotPay(t); t.status = "done"; t.doneAt = Date.now(); save();
  toast(`Trip complete: ${money(t.revenue)} revenue, ${money(t.profit)} profit, ${money(t.pay)} for you. ${t.client.name} rated it ${t.rating}/5.`); checkAch(); render(); }
function cancelTrip(tid) { const t = byTrip(tid); if (!t) return; if (t.legs.some(L => L.done)) { toast("Legs have been flown: complete the trip instead."); return; } t.status = "cancelled"; t.revenue = 0; t.costs = {total: Math.round(t.quote * .1)}; t.profit = -t.costs.total; t.pay = 0; t.doneAt = Date.now(); save(); toast(`Trip cancelled: ${money(t.costs.total)} cancellation cost to the company.`); render(); }
function ferry(A, to, why) { const T = typeOf(A), from = A.loc || A.base; if (!AP[to] || to === from) return toast("Choose a different airport."); if (nm(from, to) > T.range * .95) return toast(`Too far for a ${T.name} in one leg.`); const blk = blockMin(from, to, T);
  const L = {a: from, b: to, dep: Math.round((Date.now() + 3600000) / 900000) * 900000, blk, pax: 0, pos: true, d: Math.round(nm(from, to)), fuel: Math.round(blk / 60 * T.burn * 1.08 + T.burn * .75), cs: nextCS(A, 1)[0]};
  ST.trips.push({id: Date.now(), ac: A.id, reg: A.reg, type: T.name, client: {kind: "ferry", name: "Ember Aviation", company: null, purpose: why || "a positioning flight", pax: 0}, shape: "ferry", legs: [L], quote: 0, made: Date.now(), status: "booked", ferry: true}); save(); show("trips"); }

// ---------- achievements ----------
const ACH = [["First charter", s => s.trips >= 1, "Complete your first trip"], ["Ten trips", s => s.trips >= 10, "Complete 10 trips"], ["Fifty trips", s => s.trips >= 50, "Complete 50 trips"], ["100 hours", s => s.hours >= 100, "Log 100 hours"], ["500 hours", s => s.hours >= 500, "Log 500 hours"],
  ["Globetrotter", s => s.countries >= 10, "Land in 10 countries"], ["Airport collector", s => s.apts >= 50, "Land at 50 airports"], ["Ocean crossing", s => s.long >= 1, "Fly a leg over 3,000 nm"], ["Butter", s => s.butter >= 1, "Log a landing under 60 fpm"], ["Five stars", s => s.five >= 5, "Get five 5-star ratings"],
  ["First million", s => s.rev >= 1e6, "Bring in £1,000,000 of charter revenue"], ["Fleet owner", s => s.fleet >= 3, "Run three aircraft"]];
function careerStats() { const L = flownLegs(), done = ST.trips.filter(t => t.status === "done" && !t.ferry);
  return {trips: done.length, hours: totalHours(), apts: new Set(L.map(x => x.b)).size, countries: new Set(L.map(x => (AP[x.b] || {}).k)).size, long: L.filter(x => x.d >= 3000).length, butter: L.filter(x => x.fpm && Math.abs(x.fpm) < 60).length, five: done.filter(t => t.rating >= 5).length,
    rev: done.reduce((a, t) => a + (t.revenue || 0), 0), fleet: ST.fleet.length, nm: L.reduce((a, x) => a + (x.d || 0), 0), pay: ST.trips.reduce((a, t) => a + (t.pay || 0), 0)}; }
function checkAch() { const s = careerStats(); ST.ach = ST.ach || {}; ACH.forEach(([n, f]) => { if (!ST.ach[n] && f(s)) { ST.ach[n] = Date.now(); toast(`Achievement: ${n}`); } }); save(); }

// ---------- UI ----------
const PAGES = [["dash", "Dashboard"], ["req", "Requests"], ["trips", "Trips"], ["fleet", "Fleet"], ["log", "Logbook"], ["fin", "Money"], ["car", "Career"], ["set", "Settings"]];
let PAGE = "dash";
function toast(t) { const e = $("toast"); e.textContent = t; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("on"), 4200); }
function notify(title, body) { if (DESK) Neutralino.os.showNotification(title, body).catch(() => {}); }
function show(p) { PAGE = p; render(); }
function navHTML() { const live = ST.trips.filter(t => ["booked", "flying"].includes(t.status)).length; return PAGES.map(([k, n]) => `<button class="${k === PAGE ? "on" : ""}" data-nav="${k}"><span>${n}</span>${k === "req" && ST.offers.length ? `<b class="n">${ST.offers.length}</b>` : k === "trips" && live ? `<b class="n">${live}</b>` : ""}</button>`).join(""); }
function render() {
  if (!LOADED) return; document.documentElement.dataset.theme = ST.set.theme === "dark" ? "dark" : "light";
  $("nav").innerHTML = navHTML(); const s = careerStats(), rk = rankOf(s.hours);
  $("me").innerHTML = `<b>${esc(ST.pilot || "Pilot")}</b><small>${rk[0]} · ${s.hours.toFixed(1)} h</small><small>Earned ${money(s.pay)}</small>`;
  $("acSel").innerHTML = ST.fleet.map(a => `<option value="${a.id}"${a.id === (ac() || {}).id ? " selected" : ""}>${esc(a.reg)} · ${esc(typeOf(a).name)} · at ${esc(a.loc || a.base)}</option>`).join("") || `<option>No aircraft yet</option>`;
  $("findBtn").disabled = !ac();
  $("title").textContent = PAGES.find(p => p[0] === PAGE)[1];
  document.querySelectorAll(".pane").forEach(p => p.classList.toggle("on", p.id === `pane-${PAGE}`));
  ({dash: rDash, req: rReq, trips: rTrips, fleet: rFleet, log: rLog, fin: rFin, car: rCar, set: rSet})[PAGE]();
}
const routeHTML = legs => `<div class="route">${[legs[0].a, ...legs.map(L => L.b)].map((k, i) => `${i ? "<i></i>" : ""}<span title="${esc(where(k))}">${k}</span>`).join("")}</div>`;
function legsTable(t, live) {
  return `<div class="scroll"><table><thead><tr><th>Flight</th><th>From</th><th>To</th><th>Departs (local)</th><th class="n">Block</th><th class="n">Distance</th><th class="n">Pax</th><th class="n">Fuel</th>${live ? "<th></th>" : ""}</tr></thead><tbody>${t.legs.map((L, i) => `<tr>
    <td><b>${esc(L.cs)}</b>${L.pos ? `<div class="why">positioning</div>` : ""}</td><td><b>${L.a}</b><div class="why">${esc(where(L.a))}</div></td><td><b>${L.b}</b><div class="why">${esc(where(L.b))}</div></td>
    <td>${dLocal(L.dep, tzOf(L.a))} ${tLocal(L.dep, tzOf(L.a))}<div class="why">arrives ${tLocal(L.dep + L.blk * 60000, tzOf(L.b))} local</div></td><td class="n">${hm(L.act || L.blk)}${L.act ? `<div class="why">planned ${hm(L.blk)}</div>` : ""}</td><td class="n">${fmtN(L.d)} nm</td><td class="n">${L.pax}</td><td class="n">${fmtN(L.fuel)} kg</td>
    ${live ? `<td class="n">${L.done ? `<span class="chip ok">Flown${L.fpm ? ` · ${L.fpm} fpm` : ""}</span>` : (i === 0 || t.legs[i - 1].done) ? `<button class="ghost" data-sb="${t.id}:${i}">SimBrief</button> <button data-flown="${t.id}:${i}">Mark flown</button>` : `<span class="why">after ${esc(t.legs[i - 1].cs)}</span>`}</td>` : ""}</tr>`).join("")}</tbody></table></div>`;
}
function clientLine(t) { const C = t.client; return `${esc(C.name)}${C.company ? ` · ${esc(C.company)}` : ""} · ${C.pax} passenger${C.pax === 1 ? "" : "s"} · ${esc(C.purpose)}${C.vip ? ` <span class="chip gold">VIP</span>` : ""}`; }
function offerHTML(o) { const c = estCosts(o), A = ST.fleet.find(a => a.id === o.ac);
  return `<div class="offer"><div class="row"><span class="chip navy">${esc(o.reg)}</span><span class="chip">${{one: "One way", return: "Return", tour: "Multi-stop", ferry: "Ferry"}[o.shape]}</span><span class="why">${clientLine(o)}</span><span class="sp"></span><b style="font-family:Barlow;font-size:20px">${money(o.quote)}</b></div>
    <div style="margin:10px 0">${routeHTML(o.legs)}</div>${o.client.req ? `<p class="why" style="margin:0 0 8px">Request: ${esc(o.client.req)}</p>` : ""}${legsTable(o)}
    <div class="row" style="margin-top:10px"><span class="why">About ${hm(c.hours * 60)} flying · ${c.nights} night${c.nights === 1 ? "" : "s"} away · estimated profit <b>${money(o.quote - c.total)}</b> · your pay about <b>${money(c.hours * rankOf()[2] + c.nights * 85)}</b> · ${A && A.loc !== o.legs[0].a ? "" : ""}respond within ${Math.max(0, Math.round((o.expires - Date.now()) / 60000))} min</span><span class="sp"></span><button class="ghost" data-decline="${o.id}">Decline</button><button class="gold" data-accept="${o.id}">Accept</button></div></div>`; }
function rDash() {
  const A = ac(), s = careerStats(), rk = rankOf(s.hours), nx = RANKS[RANKS.indexOf(rk) + 1], live = ST.trips.filter(t => ["booked", "flying"].includes(t.status)), mk = new Date().toISOString().slice(0, 7), month = ST.trips.filter(t => t.doneAt && new Date(t.doneAt).toISOString().slice(0, 7) === mk);
  $("pane-dash").innerHTML = !A ? `<div class="card"><h2>Welcome to Ember Aviation</h2><p>Add your first aircraft to start taking charters: any registration, any type, any home base.</p><button class="gold" data-addac>Add an aircraft</button></div>` : `
    <div class="grid g4">${[["Trips completed", fmtN(s.trips)], ["Hours", s.hours.toFixed(1)], ["Your earnings", money(s.pay)], ["Company profit this month", money(month.reduce((a, t) => a + (t.profit || 0), 0))]].map(([k, v]) => `<div class="card stat"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
    <div class="grid g2"><div class="card"><h2>${esc(A.reg)} · ${esc(typeOf(A).name)}</h2><p class="why">Home base ${esc(A.base)} (${esc(where(A.base))}) · now at <b>${esc(A.loc || A.base)}</b> (${esc(where(A.loc || A.base))}) · ${(A.hours || 0).toFixed(1)} h · ${A.cycles || 0} landings</p>
      <div class="row"><button class="gold" data-find>Find requests</button>${(A.loc || A.base) !== A.base ? `<button class="ghost" data-home="${A.id}">Fly home to ${esc(A.base)}</button>` : ""}<button class="ghost" data-ferry="${A.id}">Ferry flight</button></div></div>
      <div class="card"><h2>${esc(rk[0])}</h2><p class="why">${s.hours.toFixed(1)} hours${nx ? ` · ${(nx[1] - s.hours).toFixed(1)} h to ${nx[0]}` : " · top rank"} · paid ${money(rk[2])} per block hour</p>${nx ? `<div class="bar"><i style="width:${Math.min(100, (s.hours - rk[1]) / (nx[1] - rk[1]) * 100)}%"></i></div>` : ""}</div></div>
    <div class="card"><h2>Next up</h2>${live.length ? live.map(t => { const i = t.legs.findIndex(L => !L.done), L = t.legs[i]; return `<div class="row" style="margin-bottom:8px"><span class="chip navy">${esc(t.reg)}</span><b>${esc(L.cs)} ${L.a} → ${L.b}</b><span class="why">${dLocal(L.dep, tzOf(L.a))} ${tLocal(L.dep, tzOf(L.a))} local · ${esc(t.client.name)}</span><span class="sp"></span><button class="ghost" data-nav="trips">Open</button></div>`; }).join("") : `<p class="why">Nothing booked. ${ST.offers.length ? `${ST.offers.length} request${ST.offers.length === 1 ? "" : "s"} waiting.` : "Press Find requests."}</p>`}</div>`;
}
function rReq() { const own = ST.offers.filter(o => ST.fleet.some(a => a.id === o.ac)); $("pane-req").innerHTML = `<div class="card"><div class="row"><h2>Charter requests</h2><span class="sp"></span><span class="why">${ST.set.auto ? "New requests arrive while the app is open." : "Automatic requests are off (Settings)."}</span><button class="gold" data-find>Find requests</button></div></div>${own.length ? own.map(offerHTML).join("") : `<div class="card"><p class="why">No requests right now.</p></div>`}`; }
function rTrips() { const live = ST.trips.filter(t => ["booked", "flying"].includes(t.status)), past = ST.trips.filter(t => ["done", "cancelled"].includes(t.status)).slice(-8).reverse();
  $("pane-trips").innerHTML = (live.length ? live.map(t => { const all = t.legs.every(L => L.done); return `<div class="card"><div class="row"><span class="chip navy">${esc(t.reg)}</span><span class="chip ${t.status === "flying" ? "gold" : ""}">${t.status === "flying" ? "In progress" : "Booked"}</span><span class="why">${t.ferry ? "Ferry flight" : clientLine(t)}</span><span class="sp"></span>${t.ferry ? "" : `<b>${money(t.quote)}</b>`}</div>
      <div style="margin:10px 0">${routeHTML(t.legs)}</div>${t.client.req ? `<p class="why">Request: ${esc(t.client.req)}</p>` : ""}${legsTable(t, true)}
      <div class="row" style="margin-top:10px"><span class="sp"></span>${t.legs.some(L => L.done) ? "" : `<button class="red" data-cancel="${t.id}">Cancel trip</button>`}<button class="gold" data-complete="${t.id}" ${all ? "" : "disabled"}>Complete trip</button></div></div>`; }).join("") : `<div class="card"><p class="why">No trips booked. Accept a request to start flying.</p></div>`)
    + (past.length ? `<div class="card"><h2>Recent trips</h2><table><thead><tr><th>Completed</th><th>Aircraft</th><th>Route</th><th>Client</th><th class="n">Revenue</th><th class="n">Profit</th><th class="n">Your pay</th><th class="n">Rating</th></tr></thead><tbody>${past.map(t => `<tr><td>${dLocal(t.doneAt, "Europe/London")}</td><td>${esc(t.reg)}</td><td>${[t.legs[0].a, ...t.legs.map(L => L.b)].join("–")}</td><td>${t.ferry ? "Ferry" : esc(t.client.name)}${t.status === "cancelled" ? ` <span class="chip red">Cancelled</span>` : ""}</td><td class="n">${money(t.revenue || 0)}</td><td class="n ${t.profit < 0 ? "bad" : ""}">${money(t.profit || 0)}</td><td class="n">${money(t.pay || 0)}</td><td class="n">${t.rating ? `<span class="stars">${"★".repeat(Math.round(t.rating))}</span> ${t.rating}` : "–"}</td></tr>`).join("")}</tbody></table></div>` : ""); }
function rFleet() { $("pane-fleet").innerHTML = `<div class="card"><div class="row"><h2>Your fleet</h2><span class="sp"></span><button class="gold" data-addac>Add an aircraft</button></div><p class="why">Any registration, any type, any home base. Requests start from where each aircraft is now.</p>
  <div class="grid g3">${ST.fleet.map(A => { const T = typeOf(A), tr = ST.trips.filter(t => t.ac === A.id && t.status === "done"); return `<div class="ac ${A.id === (ac() || {}).id ? "on" : ""}" data-sel="${A.id}"><div class="row"><b style="font-family:Barlow;font-size:20px">${esc(A.reg)}</b><span class="sp"></span><span class="chip">${esc(T.icao || "")}</span></div><div class="why">${esc(T.name)}${A.nick ? ` · ${esc(A.nick)}` : ""}</div>
    <p style="margin:8px 0 4px">Base <b>${esc(A.base)}</b> · now at <b>${esc(A.loc || A.base)}</b></p><p class="why" style="margin:0">${(A.hours || 0).toFixed(1)} h · ${A.cycles || 0} landings · ${tr.length} trips · profit ${money(tr.reduce((a, t) => a + (t.profit || 0), 0))}</p>
    <p class="why" style="margin:4px 0 8px">${T.kt} kt · ${fmtN(T.range)} nm · ${T.seats} seats · ${fmtN(T.rw)} m runway · ${money(T.rate)}/h</p><div class="row"><button class="ghost" data-editac="${A.id}">Edit</button>${(A.loc || A.base) !== A.base ? `<button class="ghost" data-home="${A.id}">Fly home</button>` : ""}<button class="ghost" data-ferry="${A.id}">Ferry</button></div></div>`; }).join("") || `<p class="why">No aircraft yet.</p>`}</div></div>`; }
function rLog() { const L = flownLegs().sort((a, b) => b.done - a.done);
  $("pane-log").innerHTML = `<div class="card"><div class="row"><h2>Logbook</h2><span class="sp"></span><span class="why">${L.length} legs · ${totalHours().toFixed(1)} h</span><button class="ghost" data-csv>Export CSV</button></div><div class="scroll"><table><thead><tr><th>Date</th><th>Flight</th><th>Aircraft</th><th>Route</th><th class="n">Block</th><th class="n">Distance</th><th class="n">Landing</th><th class="n">Pax</th><th>Client</th></tr></thead><tbody>${L.map(x => `<tr><td>${new Date(x.done).toLocaleDateString("en-GB")}</td><td>${esc(x.cs)}</td><td>${esc(x.trip.reg)}<div class="why">${esc(x.trip.type)}</div></td><td><b>${x.a}–${x.b}</b>${x.note ? `<div class="why">${esc(x.note)}</div>` : ""}</td><td class="n">${hm(x.act || x.blk)}</td><td class="n">${fmtN(x.d)} nm</td><td class="n">${x.fpm ? `${x.fpm} fpm` : "–"}</td><td class="n">${x.pax}</td><td>${x.pos ? "Positioning" : esc(x.trip.client.name)}</td></tr>`).join("") || `<tr><td colspan="9" class="why">No flights logged yet.</td></tr>`}</tbody></table></div></div>`; }
function monthRows() { const M = {}; ST.trips.filter(t => t.doneAt && ["done", "cancelled"].includes(t.status)).forEach(t => { const k = new Date(t.doneAt).toISOString().slice(0, 7), m = M[k] = M[k] || {k, rev: 0, cost: 0, fuel: 0, fees: 0, crew: 0, other: 0, pay: 0, trips: 0, hrs: 0}; m.rev += t.revenue || 0; m.cost += (t.costs || {}).total || 0; m.fuel += (t.costs || {}).fuel || 0; m.fees += (t.costs || {}).fees || 0; m.crew += (t.costs || {}).crew || 0; m.other += ((t.costs || {}).cat || 0) + ((t.costs || {}).mx || 0); m.pay += t.pay || 0; m.trips++; m.hrs += (t.costs || {}).hours || 0; }); return Object.values(M).sort((a, b) => b.k.localeCompare(a.k)); }
function rFin() { const rows = monthRows(), all = rows.reduce((t, m) => ({rev: t.rev + m.rev, cost: t.cost + m.cost, pay: t.pay + m.pay}), {rev: 0, cost: 0, pay: 0}), bal = (+ST.set.capital || 0) + all.rev - all.cost - all.pay, last = rows.slice(0, 6).reverse(), mx = Math.max(1, ...last.map(m => Math.max(m.rev, m.cost + m.pay)));
  const bars = last.length ? `<svg viewBox="0 0 ${last.length * 90} 170" style="width:100%;max-width:${last.length * 120}px;height:190px">${last.map((m, i) => { const h1 = m.rev / mx * 130, h2 = (m.cost + m.pay) / mx * 130; return `<rect x="${i * 90 + 14}" y="${140 - h1}" width="26" height="${h1}" rx="4" fill="#E0603A"></rect><rect x="${i * 90 + 44}" y="${140 - h2}" width="26" height="${h2}" rx="4" fill="#2F6BEA"></rect><text x="${i * 90 + 42}" y="160" font-size="11" text-anchor="middle" fill="currentColor">${new Date(m.k + "-01").toLocaleDateString("en-GB", {month: "short", year: "2-digit"})}</text>`; }).join("")}</svg><p class="why"><span style="color:#E0603A">■</span> revenue <span style="color:#2F6BEA">■</span> costs and pilot pay</p>` : "";
  const byAc = ST.fleet.map(A => { const T = ST.trips.filter(t => t.ac === A.id && t.doneAt); return {A, rev: T.reduce((a, t) => a + (t.revenue || 0), 0), prof: T.reduce((a, t) => a + (t.profit || 0), 0), n: T.length}; });
  $("pane-fin").innerHTML = `<div class="grid g4">${[["Company balance", money(bal)], ["Revenue (all time)", money(all.rev)], ["Company profit (all time)", money(all.rev - all.cost)], ["Your earnings (all time)", money(all.pay)]].map(([k, v]) => `<div class="card stat"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
    <div class="card"><h2>Last six months</h2>${bars || `<p class="why">Complete a trip to see the money.</p>`}</div>
    <div class="card"><h2>By month</h2><div class="scroll"><table><thead><tr><th>Month</th><th class="n">Trips</th><th class="n">Hours</th><th class="n">Revenue</th><th class="n">Fuel</th><th class="n">Fees</th><th class="n">Crew nights</th><th class="n">Catering, maintenance, lease and insurance</th><th class="n">Profit</th><th class="n">Your pay</th></tr></thead><tbody>${rows.map(m => `<tr><td>${new Date(m.k + "-01").toLocaleDateString("en-GB", {month: "long", year: "numeric"})}</td><td class="n">${m.trips}</td><td class="n">${m.hrs.toFixed(1)}</td><td class="n">${money(m.rev)}</td><td class="n">${money(m.fuel)}</td><td class="n">${money(m.fees)}</td><td class="n">${money(m.crew)}</td><td class="n">${money(m.other)}</td><td class="n ${m.rev - m.cost < 0 ? "bad" : ""}">${money(m.rev - m.cost)}</td><td class="n">${money(m.pay)}</td></tr>`).join("") || `<tr><td colspan="10" class="why">Nothing yet.</td></tr>`}</tbody></table></div></div>
    <div class="card"><h2>By aircraft</h2><table><thead><tr><th>Aircraft</th><th class="n">Trips</th><th class="n">Revenue</th><th class="n">Profit</th></tr></thead><tbody>${byAc.map(x => `<tr><td><b>${esc(x.A.reg)}</b> <span class="why">${esc(typeOf(x.A).name)}</span></td><td class="n">${x.n}</td><td class="n">${money(x.rev)}</td><td class="n">${money(x.prof)}</td></tr>`).join("")}</tbody></table>
    <p class="why">Revenue is the charter price. Costs are fuel (by region), landing and handling fees, crew hotels for nights away, catering, and running costs per hour (about 60% of the charter rate for aircraft you manage for an owner, about a third for your own aircraft, whose checks, repairs and payments are in the company account below). Quotes include at least an hour per passenger leg and pass landing fees on to the client. Your pay is per block hour by rank, plus £85 a night away and a £250 bonus for a 4.6-star trip or better.</p></div>`; }
let MAP = null;
function rCar() { const s = careerStats(), rk = rankOf(s.hours), nx = RANKS[RANKS.indexOf(rk) + 1];
  $("pane-car").innerHTML = `<div class="grid g4">${[["Rank", rk[0]], ["Hours", s.hours.toFixed(1)], ["Trips", fmtN(s.trips)], ["Distance", `${fmtN(s.nm)} nm`], ["Airports", s.apts], ["Countries", s.countries], ["Your earnings", money(s.pay)], ["Average rating", (() => { const r = ST.trips.filter(t => t.rating); return r.length ? (r.reduce((a, t) => a + t.rating, 0) / r.length).toFixed(2) : "–"; })()]].map(([k, v]) => `<div class="card stat"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
    <div class="grid g2"><div class="card"><h2>Ranks</h2>${RANKS.map(r => `<div class="ach ${s.hours >= r[1] ? "" : "off"}"><b>${r[0]}</b><span class="why">${r[1]} h · ${money(r[2])} per block hour</span></div>`).join("")}${nx ? `<p class="why">${(nx[1] - s.hours).toFixed(1)} h to ${nx[0]}.</p>` : ""}</div>
    <div class="card"><h2>Achievements</h2>${ACH.map(([n, , d]) => `<div class="ach ${ST.ach && ST.ach[n] ? "" : "off"}"><b>${ST.ach && ST.ach[n] ? "★" : "☆"} ${n}</b><span class="why">${d}${ST.ach && ST.ach[n] ? ` · ${new Date(ST.ach[n]).toLocaleDateString("en-GB")}` : ""}</span></div>`).join("")}</div></div>
    <div class="card"><h2>Route map</h2><div id="map"></div></div>`;
  setTimeout(drawMap, 30); }
function drawMap() { const el = $("map"); if (!el || typeof L === "undefined") return; if (MAP) { MAP.remove(); MAP = null; }
  MAP = L.map(el, {worldCopyJump: true}).setView([50, 0], 3); let fails = 0; const esri = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", {maxZoom: 16, attribution: "Esri"});
  esri.on("tileerror", () => { if (++fails === 4) { MAP.removeLayer(esri); L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom: 18, attribution: "© OpenStreetMap"}).addTo(MAP); } }); esri.addTo(MAP);
  const legs = flownLegs(), pts = []; legs.forEach(x => { const a = AP[x.a], b = AP[x.b]; if (!a || !b) return; L.polyline([[a.la, a.lo], [b.la, b.lo]], {color: "#B08A45", weight: 2, opacity: .8}).addTo(MAP); pts.push([a.la, a.lo], [b.la, b.lo]); });
  [...new Set(legs.flatMap(x => [x.a, x.b]))].forEach(k => { const a = AP[k]; if (a) L.circleMarker([a.la, a.lo], {radius: 4, color: "#141E3C", fillColor: "#141E3C", fillOpacity: 1}).bindTooltip(`${k} · ${a.n}`).addTo(MAP); });
  ST.fleet.forEach(A => { const a = AP[A.loc || A.base]; if (a) L.circleMarker([a.la, a.lo], {radius: 7, color: "#B08A45", fillColor: "#fff", fillOpacity: 1, weight: 3}).bindTooltip(`${A.reg} at ${A.loc || A.base}`).addTo(MAP); });
  if (pts.length) MAP.fitBounds(pts, {padding: [30, 30], maxZoom: 7}); }
function rSet() { const S = ST.set; $("pane-set").innerHTML = `<div class="grid g2"><div class="card"><h2>Pilot and display</h2><div class="grid" style="gap:10px"><label>Your name<input id="sName" value="${esc(ST.pilot)}"></label>
    <label>Currency<select id="sCur">${Object.keys(FX).map(c => `<option ${c === S.cur ? "selected" : ""}>${c}</option>`).join("")}</select></label><label>Theme<select id="sTheme"><option value="light">Light</option><option value="dark" ${S.theme === "dark" ? "selected" : ""}>Dark</option></select></label>
    <label>Callsign<select id="sCs"><option value="reg">The registration (e.g. GEAVA)</option><option value="num" ${S.cs === "num" ? "selected" : ""}>Flight numbers that run on (e.g. EMA101, EMA102)</option></select></label><label>Flight-number prefix<input id="sPre" value="${esc(S.prefix)}" maxlength="3"></label>
    <label>Company starting capital (£)<input id="sCap" type="number" value="${+S.capital || 0}"></label></div></div>
    <div class="card"><h2>Charter requests</h2><label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="sAuto" style="width:auto" ${S.auto ? "checked" : ""}> New requests arrive while the app is open</label>
    <label style="margin-top:10px">How often<select id="sFreq">${[["quiet", "Quiet: every 1 to 3 hours"], ["normal", "Normal: every 30 to 90 minutes"], ["busy", "Busy: every 10 to 30 minutes"]].map(([k, n]) => `<option value="${k}" ${S.freq === k ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
    <div class="card"><h2>Back up</h2><p class="why">Your logbook, fleet and money are saved on this computer and kept through updates. Make a copy to move to another PC.</p><div class="row"><button class="ghost" data-backup>Save a backup</button><button class="ghost" data-restore>Restore a backup</button><input type="file" id="restoreFile" accept=".json" hidden></div></div>
    <div class="card"><h2>Updates</h2><p id="updStatus" class="why">Version ${DISPVER()}.</p><button class="ghost" data-upd>Check for updates</button></div></div>`; }

// ---------- modals ----------
function modal(html) { $("modal").innerHTML = `<div class="ov" data-ovbg><div class="card">${html}</div></div>`; }
const closeModal = () => { $("modal").innerHTML = ""; };
function acForm(A) { A = A || {}; const custom = !!A.custom, C = A.custom || {};
  modal(`<h2>${A.id ? "Edit aircraft" : "Add an aircraft"}</h2><div class="grid" style="gap:10px;margin-top:10px"><label>Registration<input id="fReg" value="${esc(A.reg || "")}" placeholder="e.g. G-EAVA, N650GX, HB-JLA" style="text-transform:uppercase"></label>
    <label>Aircraft type<select id="fType">${TYPES.map(t => `<option ${!custom && t.name === A.type ? "selected" : ""}>${esc(t.name)}</option>`).join("")}<option value="__custom" ${custom ? "selected" : ""}>Another type (enter its numbers)</option></select></label>
    <div id="fCustom" ${custom ? "" : "hidden"} class="grid g2" style="gap:8px"><label>Type name<input id="cName" value="${esc(C.name || "")}"></label><label>ICAO type code<input id="cIcao" value="${esc(C.icao || "")}" maxlength="4"></label><label>Cruise speed (kt)<input id="cKt" type="number" value="${C.kt || 450}"></label><label>Range (nm)<input id="cRange" type="number" value="${C.range || 3000}"></label><label>Seats<input id="cSeats" type="number" value="${C.seats || 8}"></label><label>Runway needed (m)<input id="cRw" type="number" value="${C.rw || 1500}"></label><label>Fuel burn (kg/h)<input id="cBurn" type="number" value="${C.burn || 800}"></label><label>Charter rate (£/h)<input id="cRate" type="number" value="${C.rate || 5000}"></label></div>
    <label>Home base (ICAO)<input id="fBase" value="${esc(A.base || "")}" placeholder="e.g. EGGW" maxlength="4" style="text-transform:uppercase" list="aptList"></label><datalist id="aptList">${Object.values(AP).filter(a => a.rw >= 1200).slice(0, 3000).map(a => `<option value="${a.i}">${esc(a.n)}, ${esc(a.c)}</option>`).join("")}</datalist><p class="why" id="fBaseTxt" style="margin:0"></p>
    <label>Nickname (optional)<input id="fNick" value="${esc(A.nick || "")}"></label>${A.id ? `<label>Where it is now (ICAO)<input id="fLoc" value="${esc(A.loc || A.base)}" maxlength="4" style="text-transform:uppercase"></label>` : ""}</div>
    <div class="row" style="margin-top:14px">${A.id ? `<button class="red" data-delac="${A.id}">Remove</button>` : ""}<span class="sp"></span><button class="ghost" data-close>Cancel</button><button class="gold" data-saveac="${A.id || ""}">Save</button></div>`);
  const upd = () => { const k = $("fBase").value.trim().toUpperCase(); $("fBaseTxt").textContent = AP[k] ? `${AP[k].n}, ${where(k)} · longest runway ${fmtN(AP[k].rw)} m` : k.length === 4 ? "That airport isn't in the database." : ""; }; $("fBase").addEventListener("input", upd); upd();
  $("fType").addEventListener("change", e => { $("fCustom").hidden = e.target.value !== "__custom"; }); }
function saveAc(id) { const reg = $("fReg").value.trim().toUpperCase(), base = $("fBase").value.trim().toUpperCase(), ty = $("fType").value; if (!reg) return toast("Enter a registration."); if (!AP[base]) return toast("Enter a home base from the airport list (ICAO code).");
  let custom = null; if (ty === "__custom") { const n = id => +$(id).value || 0; custom = {name: $("cName").value.trim() || "Custom jet", icao: $("cIcao").value.trim().toUpperCase(), kt: n("cKt"), range: n("cRange"), seats: Math.max(1, n("cSeats")), rw: n("cRw"), burn: n("cBurn"), rate: n("cRate")}; if (custom.kt < 150 || custom.range < 300) return toast("Check the speed and range."); }
  if (id) { const A = ST.fleet.find(a => a.id === +id); Object.assign(A, {reg, base, type: custom ? null : ty, custom, nick: $("fNick").value.trim()}); const lc = $("fLoc") && $("fLoc").value.trim().toUpperCase(); if (lc && AP[lc]) A.loc = lc; }
  else { if (ST.fleet.some(a => a.reg === reg)) return toast(`${reg} is already in your fleet.`); const A = {id: Date.now(), reg, base, loc: base, type: custom ? null : ty, custom, nick: $("fNick").value.trim(), hours: 0, cycles: 0, added: Date.now()}; ST.fleet.push(A); ST.sel = A.id; checkAch(); }
  save(); closeModal(); render(); }
function flownForm(tid, i) { const t = byTrip(tid), L = t.legs[i];
  modal(`<h2>${esc(L.cs)} ${L.a} → ${L.b}</h2><p class="why">Planned block ${hm(L.blk)} · ${fmtN(L.fuel)} kg fuel. All fields are optional.</p><div class="grid g2" style="gap:10px"><label>Actual block time (h:mm)<input id="lBlk" placeholder="${hm(L.blk)}"></label><label>Landing rate (fpm)<input id="lFpm" type="number" placeholder="e.g. 140"></label><label>Fuel used (kg)<input id="lFuel" type="number" placeholder="${fmtN(L.fuel)}"></label><label>Notes<input id="lNote" placeholder="e.g. ILS 27, light turbulence"></label></div>
    <div class="row" style="margin-top:14px"><span class="sp"></span><button class="ghost" data-close>Cancel</button><button class="gold" data-saveflown="${tid}:${i}">Log the leg</button></div>`); }
function ferryForm(A, home) { if (home) return ferry(A, A.base, `back to ${A.base}`); modal(`<h2>Ferry ${esc(A.reg)}</h2><p class="why">Position the aircraft with no passengers. It costs fuel and fees but earns nothing.</p><label>To (ICAO)<input id="ferTo" maxlength="4" style="text-transform:uppercase" list="aptList2"></label><datalist id="aptList2">${Object.values(AP).filter(a => a.rw >= 1200).map(a => `<option value="${a.i}">${esc(a.n)}</option>`).join("")}</datalist>
  <div class="row" style="margin-top:14px"><span class="sp"></span><button class="ghost" data-close>Cancel</button><button class="gold" data-doferry="${A.id}">Book the ferry</button></div>`); }
function sbLink(t, i) { const L = t.legs[i], A = ST.fleet.find(a => a.id === t.ac), T = typeOf(A); return `https://www.simbrief.com/system/dispatch.php?orig=${L.a}&dest=${L.b}&type=${encodeURIComponent(T.icao || "")}&reg=${encodeURIComponent(t.reg)}&callsign=${encodeURIComponent(L.cs)}&pax=${L.pax}`; }
const openURL = u => { if (DESK) Neutralino.os.open(u).catch(() => {}); else window.open(u, "_blank", "noopener"); };

// ---------- files ----------
async function saveFile(name, text) { if (DESK) { try { const p = await Neutralino.os.showSaveDialog("Save", {defaultPath: name}); if (p) { await Neutralino.filesystem.writeFile(p, text); toast("Saved."); } return; } catch (e) {} }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], {type: "text/plain"})); a.download = name; a.click(); }
function csv() { const rows = [["date", "flight", "registration", "type", "from", "to", "block_minutes", "distance_nm", "landing_fpm", "pax", "client"]].concat(flownLegs().sort((a, b) => a.done - b.done).map(x => [new Date(x.done).toISOString().slice(0, 10), x.cs, x.trip.reg, x.trip.type, x.a, x.b, x.act || x.blk, x.d, x.fpm || "", x.pax, x.pos ? "Positioning" : x.trip.client.name]));
  saveFile("Ember Aviation logbook.csv", rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n")); }

// ---------- updates ----------
const newer = (a, b) => { const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
let updating = false, installed = null;
const updMsg = t => { const e = $("updStatus"); if (e) e.textContent = t; };
async function checkUpdates(manual) {
  if (!DESK) { updMsg("Updates work in the desktop app."); return; } if (updating) return; if (installed) { updMsg(`Version ${installed} is installed. Restart to use it.`); return; }
  updating = true; updMsg("Checking GitHub for updates…");
  try { const man = await (await fetch(`${UPDATE_URL}?t=${Date.now()}`, {cache: "no-store"})).json();
    if (man.applicationId && window.NL_APPID && man.applicationId !== window.NL_APPID) throw new Error("wrong app");
    if (!newer(man.version, APPVER())) { updMsg(`You're up to date (version ${DISPVER()}).`); updating = false; return; }
    updMsg(`Downloading version ${man.displayVersion || man.version}…`); const res = await fetch(`${man.resourcesURL}?t=${Date.now()}`, {cache: "no-store"}); if (!res.ok) throw new Error("download failed");
    const buf = await res.arrayBuffer(); if (buf.byteLength < 50000) throw new Error("download too small"); if (man.size && buf.byteLength !== man.size) throw new Error("download incomplete");
    if (man.sha256 && window.crypto && crypto.subtle) { const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", buf))].map(b => b.toString(16).padStart(2, "0")).join(""); if (h !== man.sha256) throw new Error("download didn't match"); }
    await saveNow(); const path = `${window.NL_PATH}/resources.neu`; try { await Neutralino.filesystem.copy(path, `${path}.bak`, {overwrite: true}); } catch (e) {}
    await Neutralino.filesystem.writeBinaryFile(path, buf); installed = man.displayVersion || man.version; updating = false;
    updMsg(`Version ${installed} is installed. Restarting…`); notify("Ember Aviation updated", `Version ${installed} is ready.`); autoRestart();
  } catch (e) { updating = false; updMsg(manual ? "Couldn't reach GitHub. Check your connection and try again." : "Couldn't check for updates (offline?)."); } }
function autoRestart() { const idle = () => !document.querySelector(".ov"); const go = () => { if (!idle()) return setTimeout(go, 30000); toast("Update installed. Restarting in 10 seconds…"); setTimeout(async () => { await saveNow(); Neutralino.app.restartProcess(); }, 10000); }; setTimeout(go, 1500); }
async function whatsNew() { const v = DISPVER(); if (!ST.lastVer) { ST.lastVer = v; save(); return; } if (ST.lastVer === v) return; const prev = ST.lastVer; ST.lastVer = v; save();
  try { const md = await (await fetch("changelog.md", {cache: "no-store"})).text(), sec = md.split(/\n## /).slice(1).filter(s => newer(s.split("\n")[0].trim().replace(/^(\d+)\.(\d+)$/, "1.$1.$2"), prev.replace(/^(\d+)\.(\d+)$/, "1.$1.$2")) || s.split("\n")[0].trim() === v);
    if (sec.length) modal(`<h2>What's new in Ember Aviation ${esc(v)}</h2>${sec.map(s => `<h3>${esc(s.split("\n")[0])}</h3><ul>${s.split("\n").filter(l => /^\s*- /.test(l)).map(l => `<li>${esc(l.replace(/^\s*- /, "").replace(/\*\*/g, ""))}</li>`).join("")}</ul>`).join("")}<div class="row"><span class="sp"></span><button class="gold" data-close>Got it</button></div>`); } catch (e) {} }

// ---------- events ----------
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b;
  if ((b = g("[data-nav]"))) return show(b.dataset.nav);
  if (g("[data-find]") || g("#findBtn")) { const n = genOffers(3); toast(n ? `${n} new request${n === 1 ? "" : "s"} for ${ac().reg}.` : "No suitable requests from here right now. Try again, or ferry the aircraft somewhere busier."); return show("req"); }
  if ((b = g("[data-accept]"))) return accept(+b.dataset.accept);
  if ((b = g("[data-decline]"))) return decline(+b.dataset.decline);
  if ((b = g("[data-flown]"))) { const [t, i] = b.dataset.flown.split(":").map(Number); return flownForm(t, i); }
  if ((b = g("[data-saveflown]"))) { const [t, i] = b.dataset.saveflown.split(":").map(Number), m = /^(\d+):(\d{1,2})$/.exec($("lBlk").value.trim()), act = m ? +m[1] * 60 + +m[2] : 0; legFlown(t, i, act, Math.abs(+$("lFpm").value) || 0, +$("lFuel").value || 0, $("lNote").value.trim()); return closeModal(); }
  if ((b = g("[data-sb]"))) { const [t, i] = b.dataset.sb.split(":").map(Number); return openURL(sbLink(byTrip(t), i)); }
  if ((b = g("[data-complete]"))) return completeTrip(+b.dataset.complete);
  if ((b = g("[data-cancel]"))) { if (b.dataset.sure) return cancelTrip(+b.dataset.cancel); b.dataset.sure = 1; b.textContent = "Press again to cancel"; return; }
  if (g("[data-addac]")) return acForm();
  if ((b = g("[data-editac]"))) return acForm(ST.fleet.find(a => a.id === +b.dataset.editac));
  if ((b = g("[data-saveac]"))) return saveAc(b.dataset.saveac);
  if ((b = g("[data-delac]"))) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Press again to remove"; return; } ST.fleet = ST.fleet.filter(a => a.id !== +b.dataset.delac); ST.offers = ST.offers.filter(o => o.ac !== +b.dataset.delac); if (!ac()) ST.sel = null; save(); closeModal(); return render(); }
  if ((b = g("[data-sel]")) && !g("button")) { ST.sel = +b.dataset.sel; save(); return render(); }
  if ((b = g("[data-home]"))) return ferryForm(ST.fleet.find(a => a.id === +b.dataset.home), true);
  if ((b = g("[data-ferry]"))) return ferryForm(ST.fleet.find(a => a.id === +b.dataset.ferry));
  if ((b = g("[data-doferry]"))) { const A = ST.fleet.find(a => a.id === +b.dataset.doferry), to = $("ferTo").value.trim().toUpperCase(); closeModal(); return ferry(A, to); }
  if (g("[data-close]") || (e.target.dataset && "ovbg" in e.target.dataset)) return closeModal();
  if (g("[data-csv]")) return csv();
  if (g("[data-backup]")) return saveFile(`Ember Aviation backup ${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({app: "EmberAviation", at: Date.now(), state: ST}));
  if (g("[data-restore]")) return $("restoreFile").click();
  if (g("[data-upd]")) return checkUpdates(true);
  if (g("[data-start]")) { const n = $("oName").value.trim(); if (!n) return toast("Enter your name."); ST.pilot = n; save(); closeModal(); render(); return acForm(); }
});
document.addEventListener("change", e => { const t = e.target, S = ST.set;
  if (t.id === "acSel") { ST.sel = +t.value; save(); return render(); }
  if (t.id === "sName") ST.pilot = t.value.trim(); if (t.id === "sCur") S.cur = t.value; if (t.id === "sTheme") S.theme = t.value; if (t.id === "sCs") S.cs = t.value; if (t.id === "sPre") S.prefix = t.value.trim().toUpperCase().slice(0, 3) || "EMA";
  if (t.id === "sCap") S.capital = +t.value || 0; if (t.id === "sAuto") S.auto = t.checked; if (t.id === "sFreq") { S.freq = t.value; ST.nextOffer = 0; }
  if (t.id === "restoreFile" && t.files[0]) { t.files[0].text().then(x => { try { const j = JSON.parse(x); if (j.app !== "EmberAviation" || !j.state) throw 0; ST = Object.assign(fresh(), j.state); save(); render(); toast("Backup restored."); } catch (e) { toast("That isn't an Ember Aviation backup."); } }); return; }
  if (/^s[A-Z]/.test(t.id)) { save(); render(); } });

// ---------- requests arrive while the app is open ----------
const FREQ = {quiet: [60, 180], normal: [30, 90], busy: [10, 30]};
function tick() { if (!LOADED) return; const now = Date.now(); let ch = false;
  ST.offers.forEach(o => { if (now > o.expires) ch = true; }); ST.offers = ST.offers.filter(o => now <= o.expires);
  if (ST.set.auto && ac()) { if (!ST.nextOffer) { const f = FREQ[ST.set.freq] || FREQ.normal; ST.nextOffer = now + (f[0] + R(f[1] - f[0])) * 60000; ch = true; }
    else if (now >= ST.nextOffer) { ST.nextOffer = 0; const busy = busyNow(ac()); if (!busy && ST.offers.length < 8 && genOffers(1)) { const o = ST.offers[0]; toast(`New request: ${o.client.name}, ${o.legs.map(L => L.a).concat(o.legs[o.legs.length - 1].b).join(" – ")}, ${money(o.quote)}.`); notify("Ember Aviation · new charter request", `${o.client.name}: ${o.legs[0].a} to ${o.legs[o.legs.length - 1].b} for ${o.reg}, ${money(o.quote)}.`); } ch = true; } }
  if (ch) { save(); if (["req", "dash"].includes(PAGE) && !document.querySelector(".ov")) render(); else $("nav").innerHTML = navHTML(); } }

// ---------- start ----------
(async () => {
  await load(); render();
  if (!ST.pilot) modal(`<h2>Welcome to Ember Aviation</h2><p>Fly any private jet, any registration, from any home base. Charter clients send requests; you fly them in your simulator and build a career.</p><label>Your name<input id="oName" placeholder="e.g. Alex Morgan"></label><div class="row" style="margin-top:14px"><span class="sp"></span><button class="gold" data-start>Next: add an aircraft</button></div>`);
  else whatsNew();
  setInterval(tick, 20000); setTimeout(tick, 1500);
  if (DESK) { setTimeout(() => checkUpdates(false), 4000); setInterval(() => checkUpdates(false), 6 * 3600000); Neutralino.events.on("windowClose", async () => { await saveNow(); Neutralino.app.exit(); }); }
})();

// ==================== 0.02: X-Plane live connection, settings drawer, "What's new" pop-up ====================
// ---------- X-Plane 12 web API (port 8086): dataref ids over REST, live values over a WebSocket ----------
const XP = {ws: null, ok: false, ids: {}, v: {}, ver: "v1", retry: 0, vsBuf: [], phase: "off", leg: null, last: null};
const DR = {lat: "sim/flightmodel/position/latitude", lon: "sim/flightmodel/position/longitude", alt: "sim/flightmodel/position/elevation", gs: "sim/flightmodel/position/groundspeed", vs: "sim/flightmodel/position/vh_ind_fpm",
  gnd: "sim/flightmodel/failures/onground_any", agl: "sim/flightmodel/position/y_agl", g: "sim/flightmodel/forces/g_nrml", fuel: "sim/flightmodel/weight/m_fuel_total", tail: "sim/aircraft/view/acf_tailnum"};
async function getJSON(url) {
  try { const r = await fetch(url, {headers: {Accept: "application/json"}}); if (!r.ok) throw new Error("HTTP " + r.status); return await r.json(); }
  catch (e) { if (!DESK) throw e; const out = await Neutralino.os.execCommand(`curl -g -s -f -m 10 -H "Accept: application/json" "${url}"`); if (out.exitCode !== 0 || !out.stdOut) throw new Error("not reachable"); return JSON.parse(out.stdOut); } }
const simS = () => (ST.sim = Object.assign({auto: true, port: 8086, log: true}, ST.sim || {}));
async function xpConnect() {
  clearTimeout(XP.retry); if (XP.ws) return; const S = simS(), port = Math.max(1, Math.min(65535, parseInt(S.port, 10) || 8086)), base = `http://localhost:${port}`;
  try { try { const c = await getJSON(`${base}/api/capabilities`), v = c && c.api && c.api.versions; XP.ver = v && v.length ? v[v.length - 1] : "v1"; } catch (e) { XP.ver = "v1"; }
    const list = await getJSON(`${base}/api/${XP.ver}/datarefs?${Object.values(DR).map(n => "filter[name]=" + n).join("&")}`); XP.ids = {};
    (list.data || []).forEach(d => { const k = Object.keys(DR).find(k => DR[k] === d.name); if (k) XP.ids[d.id] = k; }); if (!Object.keys(XP.ids).length) throw new Error("no datarefs");
  } catch (e) { xpPill(); return xpRetry(); }
  const ws = new WebSocket(`ws://localhost:${port}/api/${XP.ver}`); XP.ws = ws; let opened = false;
  const to = setTimeout(() => { if (!opened) { ws.onclose = null; try { ws.close(); } catch (e) {} XP.ws = null; xpRetry(); } }, 5000);
  ws.onopen = () => { opened = true; clearTimeout(to); XP.ok = true; XP.phase = "unknown"; XP.vsBuf = []; ws.send(JSON.stringify({req_id: 1, type: "dataref_subscribe_values", params: {datarefs: Object.keys(XP.ids).map(id => ({id: +id}))}})); toast("Connected to X-Plane."); xpPill(); };
  ws.onmessage = ev => { let msg; try { msg = JSON.parse(ev.data); } catch (e) { return; } if (msg.type !== "dataref_update_values") return;
    for (const [id, val] of Object.entries(msg.data || {})) { const k = XP.ids[id]; if (!k) continue; XP.v[k] = k === "tail" ? (() => { try { return atob(val).replace(/\0.*$/s, "").trim(); } catch (e) { return ""; } })() : (Array.isArray(val) ? val[0] : val); }
    xpTick(); };
  ws.onclose = () => { clearTimeout(to); const was = XP.ok; XP.ws = null; XP.ok = false; if (was) toast("Lost the connection to X-Plane."); xpPill(); xpRetry(); };
  ws.onerror = () => {}; }
function xpRetry() { clearTimeout(XP.retry); if (simS().auto && !XP.ws) XP.retry = setTimeout(xpConnect, 8000); }
function xpDisconnect() { simS().auto = false; save(); clearTimeout(XP.retry); if (XP.ws) { const w = XP.ws; XP.ws = null; XP.ok = false; w.onclose = null; try { w.close(); } catch (e) {} } xpPill(); }
const nmTo = (k, la, lo) => { const A = AP[k]; if (!A) return 1e9; const r = Math.PI / 180, d = Math.sin((A.la - la) * r / 2) ** 2 + Math.cos(la * r) * Math.cos(A.la * r) * Math.sin((A.lo - lo) * r / 2) ** 2; return 3440.065 * 2 * Math.asin(Math.min(1, Math.sqrt(d))); };
const nearestApt = (la, lo) => { let b = null, bd = 1e9; for (const k in AP) { const d = nmTo(k, la, lo); if (d < bd) { bd = d; b = k; } } return [b, bd]; };
// the next leg waiting to be flown on any booked trip
function nextLegs() { return ST.trips.filter(t => ["booked", "flying"].includes(t.status)).map(t => { const i = t.legs.findIndex(L => !L.done); return i < 0 ? null : {t, i, L: t.legs[i]}; }).filter(Boolean); }
// flight phases: parked → taxi out (off blocks) → airborne → landed (landing rate) → parked at the destination (on blocks) → leg logged
function xpTick() {
  const v = XP.v, now = Date.now(); if (v.lat == null || v.gs == null) return; const kt = v.gs * 1.943844, gnd = !!v.gnd, S = simS();
  if (!gnd) { XP.vsBuf.push([now, v.vs || 0]); XP.vsBuf = XP.vsBuf.filter(x => now - x[0] < 600); }   // the last moment before the wheels touch, not the flare before it
  if (XP.phase === "unknown") XP.phase = gnd ? (kt < 2 ? "parked" : "taxi") : "air";
  if (gnd && kt > 3 && XP.phase === "parked") { XP.phase = "taxi"; const cand = nextLegs().filter(x => nmTo(x.L.a, v.lat, v.lon) < 5);
    if (cand.length && !XP.leg) { const c = cand.sort((a, b) => a.L.dep - b.L.dep)[0]; XP.leg = {tid: c.t.id, i: c.i, off: now, fuel0: v.fuel || 0}; toast(`Off blocks: ${c.L.cs} ${c.L.a} → ${c.L.b}.`); if (c.t.status === "booked") { c.t.status = "flying"; save(); } } }
  if (!gnd && kt > 50 && XP.phase !== "air") { XP.phase = "air"; if (XP.leg) XP.leg.toff = now; }
  if (gnd && XP.phase === "air") { const fpm = Math.round(Math.abs(Math.min(0, ...XP.vsBuf.map(x => x[1]), v.vs || 0))); XP.phase = "landed"; XP.vsBuf = [];
    const [apt] = nearestApt(v.lat, v.lon); XP.last = {fpm, g: v.g ? +v.g.toFixed(2) : null, apt, t: now}; if (XP.leg) { XP.leg.fpm = fpm; XP.leg.landApt = apt; XP.leg.g = XP.last.g; }
    toast(`Touchdown at ${apt}: ${fpm} fpm${XP.last.g ? `, ${XP.last.g} g` : ""} · ${fpm < 120 ? "smooth" : fpm < 250 ? "good" : fpm < 400 ? "firm" : "hard"} landing.`); }
  if (gnd && XP.phase === "landed" && kt < 1) { XP.parkT = XP.parkT || now; if (now - XP.parkT > 30000) { XP.phase = "parked"; XP.parkT = 0; xpOnBlocks(); } } else if (kt >= 1) XP.parkT = 0;
  if (gnd && XP.phase === "taxi" && kt < 1 && !XP.leg) XP.phase = "parked";
  const lp = $("xpLive"); if (lp && !document.hidden && now - (XP.lastDraw || 0) > 1000) { XP.lastDraw = now; lp.innerHTML = xpLiveHTML(); } }
function xpOnBlocks() { const X = XP.leg; XP.leg = null; if (!X) return; const t = byTrip(X.tid); if (!t) return; const L = t.legs[X.i]; if (!L || L.done) return;
  if (nmTo(L.b, XP.v.lat, XP.v.lon) > 5) { toast(`Parked at ${X.landApt || "another airport"}, not ${L.b}: mark the leg yourself if you diverted.`); return; }
  const act = Math.max(5, Math.round((Date.now() - X.off) / 60000)), fuel = X.fuel0 && XP.v.fuel ? Math.max(0, Math.round(X.fuel0 - XP.v.fuel)) : 0;
  if (!simS().log) { toast(`On blocks at ${L.b}: ${hm(act)} block, ${X.fpm || "–"} fpm. Mark the leg flown when you're ready.`); return; }
  legFlown(t.id, X.i, act, X.fpm || 0, fuel, `Logged from X-Plane: landed at ${X.fpm} fpm${X.g ? `, ${X.g} g` : ""}`); toast(`${L.cs} logged from X-Plane: ${hm(act)} block, ${X.fpm} fpm, ${fmtN(fuel)} kg fuel.`); notify("Ember Aviation · leg logged", `${L.cs} ${L.a}–${L.b}: ${hm(act)} block, landed at ${X.fpm} fpm.`); }
function xpLiveHTML() { const v = XP.v; if (!XP.ok) return `<span class="why">X-Plane isn't connected. ${simS().auto ? "Looking for it on port " + simS().port + "…" : "Connect it in Settings."}</span>`;
  const ph = {parked: "Parked", taxi: "Taxiing", air: "Airborne", landed: "Landed, taxiing in", unknown: "Connected"}[XP.phase] || "Connected", L = XP.leg && byTrip(XP.leg.tid) ? byTrip(XP.leg.tid).legs[XP.leg.i] : null;
  return `<div class="row"><span class="chip ok">X-Plane live</span>${v.tail ? `<span class="chip">${esc(v.tail)}</span>` : ""}<b>${ph}</b>${L ? `<span class="why">on ${esc(L.cs)} ${L.a} → ${L.b}</span>` : ""}<span class="sp"></span><span class="why">${fmtN((v.alt || 0) * 3.28084)} ft · ${fmtN((v.gs || 0) * 1.943844)} kt GS · ${fmtN(v.vs || 0)} fpm${XP.last ? ` · last landing ${XP.last.fpm} fpm at ${XP.last.apt}` : ""}</span></div>`; }
function xpPill() { const p = $("xpPill"); if (!p) return; p.className = "chip " + (XP.ok ? "ok" : simS().auto ? "red" : ""); p.textContent = XP.ok ? `X-Plane: connected${XP.v.tail ? " · " + XP.v.tail : ""}` : simS().auto ? "X-Plane: not found" : "X-Plane: off"; }

// ---------- settings: a drawer that slides out over the page ----------
document.head.insertAdjacentHTML("beforeend", `<style>
#drawer{position:fixed;top:0;right:0;bottom:0;width:min(460px,100%);background:var(--bg);box-shadow:-18px 0 50px rgba(10,14,28,.25);transform:translateX(105%);transition:transform .28s ease;z-index:40;overflow:auto;padding:22px 20px}
#drawer.on{transform:none}#drawerBg{position:fixed;inset:0;background:rgba(10,14,28,.35);z-index:39;opacity:0;pointer-events:none;transition:opacity .28s}#drawerBg.on{opacity:1;pointer-events:auto}
#drawer .card{margin-bottom:12px}#drawer .grid.g2{grid-template-columns:1fr}
#xpPill{cursor:pointer}</style>`);
document.body.insertAdjacentHTML("beforeend", `<div id="drawerBg" data-closedrawer></div><div id="drawer" role="dialog" aria-label="Settings"><div class="row" style="margin-bottom:12px"><h2 style="font-size:22px">Settings</h2><span class="sp"></span><button class="ghost" data-closedrawer aria-label="Close settings">Close ✕</button></div><div id="drawerBody"></div></div>`);
{ const top = document.querySelector(".top"); top.insertBefore(Object.assign(document.createElement("span"), {id: "xpPill", className: "chip", title: "Simulator connection: open Settings"}), $("acSel")); top.insertAdjacentHTML("beforeend", `<button class="ghost" data-opendrawer aria-label="Settings">⚙ Settings</button>`); }
function openDrawer() { rSet(); $("drawerBody").innerHTML = simCardHTML() + $("pane-set").innerHTML; $("pane-set").innerHTML = ""; $("drawer").classList.add("on"); $("drawerBg").classList.add("on"); }
function closeDrawer() { $("drawer").classList.remove("on"); $("drawerBg").classList.remove("on"); }
function simCardHTML() { const S = simS(); return `<div class="card"><h2>X-Plane live</h2><p class="why">Connects to X-Plane 12's built-in web API. Off blocks, take-off, touchdown (with your landing rate) and on blocks are picked up automatically, and each leg is logged when you park at its destination.</p>
  <label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="xAuto" style="width:auto" ${S.auto ? "checked" : ""}> Connect automatically</label>
  <label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink);margin-top:6px"><input type="checkbox" id="xLog" style="width:auto" ${S.log ? "checked" : ""}> Log legs automatically when I park at the destination</label>
  <label style="margin-top:8px">Web API port<input id="xPort" type="number" value="${+S.port || 8086}"></label><div class="row" style="margin-top:10px"><button class="${XP.ok || XP.ws ? "ghost" : "gold"}" data-xp>${XP.ok || XP.ws ? "Disconnect" : "Connect now"}</button><span class="why" id="xpWhy">${XP.ok ? "Connected." : "In X-Plane 12: Settings › Network › enable the web API (port 8086)."}</span></div></div>`; }
const _show = show; show = function (p) { if (p === "set") return openDrawer(); return _show(p); };
document.addEventListener("click", e => { if (e.target.closest("[data-opendrawer]") || e.target.closest("#xpPill")) return openDrawer(); if (e.target.closest("[data-closedrawer]")) return closeDrawer();
  if (e.target.closest("[data-xp]")) { if (XP.ok || XP.ws) xpDisconnect(); else { simS().auto = true; save(); xpConnect(); } setTimeout(() => { if ($("drawer").classList.contains("on")) openDrawer(); }, 300); } }, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeDrawer(); closeModal(); } });
document.addEventListener("change", e => { const t = e.target, S = simS(); if (t.id === "xAuto") { S.auto = t.checked; save(); if (S.auto) xpConnect(); else xpDisconnect(); } if (t.id === "xLog") { S.log = t.checked; save(); } if (t.id === "xPort") { S.port = +t.value || 8086; save(); xpDisconnect(); S.auto = true; xpConnect(); } });
// the Settings page is now the drawer; keep the rest of the drawer in step after a change
{ const _r = render; render = function () { if (PAGE === "set") PAGE = "dash"; _r(); xpPill(); if (PAGE === "trips") { const c = $("pane-trips"); if (c && !$("xpLive")) c.insertAdjacentHTML("afterbegin", `<div class="card" id="xpLive">${xpLiveHTML()}</div>`); } if ($("drawer") && $("drawer").classList.contains("on") && !document.activeElement.closest("#drawer")) openDrawer(); }; }

// ---------- "What's new" after every update: every section above the version you had ----------
whatsNew = async function () { const v = DISPVER(); if (!ST.lastVer) { ST.lastVer = v; save(); return; } if (ST.lastVer === v) return; const prev = ST.lastVer; ST.lastVer = v; save();
  try { const md = await (await fetch("changelog.md", {cache: "no-store"})).text(), all = md.split(/\n## /).slice(1), out = [];
    for (const s of all) { const h = s.split("\n")[0].trim(); if (h === prev) break; out.push(s); }
    const known = all.some(x => x.split("\n")[0].trim() === prev), sec = known && out.length ? out : all.slice(0, 1);   // from a version not in the list (such as 1.00): just the newest changes
    if (sec.length) modal(`<h2>What's new in Ember Aviation ${esc(v)}</h2>${sec.map(s => `<h3>${esc(s.split("\n")[0])}</h3><ul>${s.split("\n").filter(l => /^\s*- /.test(l)).map(l => `<li style="margin-bottom:6px">${esc(l.replace(/^\s*- /, "").replace(/\*\*/g, ""))}</li>`).join("")}</ul>`).join("")}<div class="row"><span class="sp"></span><button class="gold" data-close>Got it</button></div>`); } catch (e) {} };
if (DESK) setTimeout(() => { if (simS().auto) xpConnect(); else xpPill(); }, 2500); else setTimeout(xpPill, 500);
setInterval(() => { const lp = $("xpLive"); if (lp && !XP.ok) lp.innerHTML = xpLiveHTML(); }, 5000);

// ==================== 0.03: every aircraft type with its own performance; routes matched to range, take-off and landing distances; legs picker; company and type of operation ====================
(window.AIRPORTS || []).forEach(a => { if (AP[a[0]]) AP[a[0]].el = a[8] || 0; });
// [name, cruise kt, range nm, seats, take-off distance m (MTOW, sea level), landing distance m (unfactored), fuel kg/h, charter £/h, ICAO type]
const TYPES3 = [
  ["Pilatus PC-12 NGX", 290, 1800, 8, 790, 660, 230, 1700, "PC12"], ["Daher TBM 960", 330, 1730, 5, 730, 740, 200, 1500, "TBM9"], ["Cessna Grand Caravan EX", 195, 900, 10, 700, 500, 180, 1200, "C208"],
  ["Beechcraft King Air 260", 310, 1720, 8, 1020, 1070, 300, 1700, "BE20"], ["King Air 350i", 312, 1800, 9, 1000, 1100, 330, 1900, "B350"], ["Piaggio P.180 Avanti EVO", 400, 1470, 7, 990, 870, 280, 2000, "P180"],
  ["Cirrus Vision Jet G2+", 311, 1275, 5, 620, 530, 150, 1500, "SF50"], ["Eclipse 550", 375, 1125, 4, 750, 700, 180, 1500, "EA50"], ["Cessna Citation Mustang", 340, 1150, 4, 950, 750, 250, 1800, "C510"],
  ["Embraer Phenom 100EV", 406, 1178, 5, 970, 740, 300, 2100, "E50P"], ["HondaJet Elite II", 422, 1547, 6, 1170, 900, 330, 2300, "HDJT"], ["Cessna Citation M2 Gen2", 404, 1550, 7, 970, 780, 330, 2200, "C25M"],
  ["Cessna Citation CJ1+", 380, 1300, 5, 1000, 830, 300, 2000, "C525"], ["Cessna Citation CJ2+", 418, 1600, 6, 1050, 900, 380, 2400, "C25A"], ["Cessna Citation CJ3+", 416, 2040, 9, 1050, 870, 420, 2800, "C25B"],
  ["Cessna Citation CJ4 Gen2", 451, 2165, 9, 1030, 900, 500, 3000, "C25C"], ["Beechcraft Premier IA", 450, 1200, 6, 1200, 930, 450, 2400, "PRM1"], ["Hawker 400XP", 450, 1400, 7, 1200, 1000, 550, 2500, "BE40"],
  ["Nextant 400XTi", 460, 2000, 7, 1100, 1000, 520, 2700, "BE40"], ["Embraer Phenom 300E", 464, 2010, 9, 970, 780, 540, 3100, "E55P"], ["Pilatus PC-24", 440, 2000, 8, 893, 724, 520, 3100, "PC24"],
  ["Learjet 45XR", 457, 1900, 8, 1500, 840, 600, 3000, "LJ45"], ["Dassault Falcon 8X", 488, 6450, 14, 1800, 660, 1300, 9500, "FA8X"], ["Learjet 75 Liberty", 465, 2080, 8, 1350, 850, 600, 3200, "LJ75"],
  ["Learjet 60XR", 465, 2400, 7, 1650, 1050, 700, 3300, "LJ60"], ["Cessna Citation Excel", 430, 1850, 8, 1100, 960, 650, 3300, "C56X"], ["Cessna Citation XLS Gen2", 441, 2100, 9, 1070, 960, 650, 3500, "C56X"],
  ["Cessna Citation Sovereign+", 460, 3200, 9, 1100, 900, 700, 3900, "C680"], ["Cessna Citation Latitude", 446, 2700, 9, 1110, 960, 700, 4200, "C68A"], ["Cessna Citation X+", 527, 3460, 9, 1590, 1100, 1000, 5000, "C750"],
  ["Cessna Citation Longitude", 483, 3500, 12, 1500, 1030, 900, 5200, "C700"], ["Embraer Praetor 500", 466, 3340, 9, 1290, 860, 780, 4600, "E545"], ["Embraer Praetor 600", 466, 4018, 12, 1350, 860, 850, 5500, "E550"],
  ["Embraer Legacy 500", 466, 3125, 9, 1280, 820, 800, 4500, "E550"], ["Embraer Legacy 650E", 459, 3900, 13, 1750, 1200, 1300, 7500, "E135"], ["Embraer Lineage 1000E", 470, 4600, 19, 2000, 1450, 2100, 14000, "E190"],
  ["Hawker 800XP", 447, 2540, 8, 1560, 900, 800, 3500, "H25B"], ["Hawker 900XP", 448, 2900, 8, 1550, 900, 800, 3800, "H25B"], ["Hawker 4000", 470, 3200, 8, 1590, 900, 900, 4800, "HA4T"],
  ["Gulfstream G150", 470, 2950, 8, 1600, 1100, 800, 4000, "G150"], ["Gulfstream G200", 459, 3400, 9, 1850, 1000, 900, 4500, "GALX"], ["Gulfstream G280", 482, 3600, 10, 1490, 1000, 950, 6000, "G280"],
  ["Bombardier Challenger 300", 470, 3100, 9, 1490, 790, 900, 5500, "CL30"], ["Bombardier Challenger 350", 470, 3400, 10, 1460, 720, 900, 5800, "CL35"], ["Bombardier Challenger 3500", 470, 3400, 10, 1460, 720, 900, 6000, "CL35"],
  ["Bombardier Challenger 604", 459, 4000, 12, 1780, 850, 1100, 6200, "CL60"], ["Bombardier Challenger 650", 470, 4000, 12, 1720, 850, 1100, 7000, "CL60"], ["Bombardier Challenger 850", 459, 2800, 15, 1800, 1500, 1400, 7000, "CRJ2"],
  ["Dassault Falcon 50EX", 459, 3200, 9, 1430, 1080, 850, 5000, "FA50"], ["Dassault Falcon 2000S", 470, 3350, 10, 1300, 700, 950, 6000, "F2TH"], ["Dassault Falcon 2000LXS", 470, 4000, 10, 1400, 690, 1000, 6500, "F2TH"],
  ["Dassault Falcon 900LX", 470, 4750, 12, 1600, 700, 1100, 7500, "F900"], ["Dassault Falcon 6X", 488, 5500, 14, 1740, 680, 1250, 9500, "FA6X"], ["Dassault Falcon 7X", 488, 5950, 14, 1740, 630, 1250, 9000, "FA7X"],
  ["Gulfstream GIV-SP", 459, 4200, 14, 1600, 980, 1300, 7000, "GLF4"], ["Gulfstream G450", 476, 4350, 14, 1700, 960, 1250, 8000, "GLF4"], ["Gulfstream G500", 488, 5300, 16, 1600, 900, 1250, 9500, "GA5C"],
  ["Gulfstream G550", 488, 6750, 16, 1800, 880, 1350, 10000, "GLF5"], ["Gulfstream G600", 488, 6600, 16, 1740, 920, 1350, 10500, "GA6C"], ["Gulfstream G650ER", 488, 7500, 16, 1920, 990, 1450, 12000, "GLF6"],
  ["Gulfstream G700", 488, 7750, 19, 1910, 980, 1500, 13000, "GA7C"], ["Gulfstream G800", 488, 8000, 19, 1830, 1000, 1500, 13500, "GA8C"], ["Bombardier Global Express XRS", 488, 6150, 14, 1890, 800, 1450, 10500, "GLEX"],
  ["Bombardier Global 5500", 488, 5900, 14, 1640, 670, 1350, 10000, "GL5T"], ["Bombardier Global 6500", 488, 6600, 14, 1880, 700, 1400, 11000, "GL5T"], ["Bombardier Global 7500", 488, 7700, 17, 1770, 740, 1550, 14000, "GL7T"],
  ["Bombardier Global 8000", 516, 8000, 17, 1770, 740, 1600, 15000, "GL7T"], ["Airbus ACJ TwoTwenty", 450, 5650, 18, 1500, 1350, 1800, 14000, "BCS1"], ["Airbus ACJ319neo", 450, 6750, 19, 1900, 1450, 2100, 15000, "A19N"],
  ["Airbus ACJ320neo", 450, 6000, 19, 2100, 1500, 2200, 16000, "A20N"], ["Boeing BBJ (737-700)", 450, 6000, 19, 2000, 1500, 2300, 17000, "B737"], ["Boeing BBJ MAX 8", 450, 6640, 19, 2200, 1600, 2200, 18000, "B38M"],
  ["Airbus ACJ330neo", 470, 10700, 40, 2700, 1900, 5700, 50000, "A339"], ["Boeing BBJ 787-8", 488, 9945, 40, 2700, 1750, 5400, 45000, "B788"]]
  .map(([name, kt, range, seats, to, ld, burn, rate, icao]) => ({name, kt, range, seats, to, ld, rw: to, burn, rate, icao}));
TYPES.length = 0; TYPES3.forEach(t => TYPES.push(t));   // index 22 stays the Falcon 8X, the fallback for an unknown type
const perf = T => ({...T, to: T.to || T.rw || 1500, ld: T.ld || Math.round((T.rw || 1500) * .55)});
const elevOf = k => (AP[k] && AP[k].el) || 0, rwOf = k => (AP[k] && AP[k].rw) || 0;
const toReq = (T, k, d) => { const P = perf(T); return Math.round(P.to * (.72 + .28 * Math.min(1, d / P.range)) * (1 + .07 * elevOf(k) / 1000)); };   // lighter on short legs, longer at high airports
const ldReq = (T, k) => { const P = perf(T); return Math.round(P.ld / .6 * (1 + .04 * elevOf(k) / 1000)); };   // landing distance with the 60% safety factor
// London City's steep approach: only the smaller types are cleared for it
const lcyOK = (T, k) => k !== "EGLC" || !(T.al || /ACJ|BBJ/.test(T.name)) || ["E190", "E290", "E175", "AT76", "DH8D"].includes(T.icao);
const legOK = (T, a, b) => { const d = nm(a, b); return lcyOK(T, a) && lcyOK(T, b) && AP[a] && AP[b] && d >= 40 && d <= T.range * .92 && rwOf(a) >= toReq(T, a, d) && rwOf(b) >= ldReq(T, b); };

// ---------- types of operation ----------
const OPS = {charter: "Charter operator", corporate: "Corporate flight department", gov: "Government / state", private: "Private owner", sport: "Sports team", tour: "Music / entertainment tour"};
const govOf = A => A.company && /government|ministry|state|royal|air force|presiden|parliament|cabinet/i.test(A.company) ? A.company : `Government of ${(AP[A.base] || {}).k || "the country"}`;
const CAPS = ["EGWU", "EGLL", "LFPB", "EDDB", "LIRA", "LEMD", "EHAM", "EBBR", "LSZB", "LSGG", "LOWW", "EPWA", "LKPR", "LHBP", "LGAV", "LTAC", "EIDW", "ENGM", "ESSA", "EKCH", "EFHK", "LPPT", "OMAA", "OERK", "OTHH", "HECA", "GMME", "HKJK", "FAOR", "DNAA", "VIDP", "ZBAA", "RJTT", "RKSS", "WSSS", "WIII", "YSCB", "NZWN", "CYOW", "MMMX", "SBBR", "SAEZ", "SCEL", "SKBO", "KIAD", "KJFK", "LYBE", "LROP", "LBSF", "LDZA", "LJLJ", "LZIB", "EVRA", "EYVI", "EETN", "BIKF", "LMML", "LCLK", "OJAI", "OBBI", "OOMS", "VTBS", "WMKK", "RPLL", "VVNB", "DTTA", "DAAG", "HAAB", "HTDA"];
const GOVP = [["a state visit", null], ["bilateral talks", null], ["a NATO summit", "EBBR"], ["the UN General Assembly", "KJFK"], ["an EU Council meeting", "EBBR"], ["a G20 summit", null], ["a trade mission", null], ["a climate conference", null], ["talks at the United Nations in Geneva", "LSGG"], ["a visit to embassy staff", null], ["the repatriation of citizens", null]];
const GOVL = ["The Prime Minister", "The President", "The Minister of Foreign Affairs", "The Minister of Trade", "The Minister of Defence", "The Minister of Health", "A member of the Royal Family", "A parliamentary delegation", "The Chief of the Defence Staff"];
const CITY = ["EGLL", "EGCC", "LFPG", "LFLL", "LFML", "EDDM", "EDDF", "EDDL", "EDDH", "LIMC", "LIRF", "LEMD", "LEBL", "LPPT", "EHAM", "EBBR", "LOWW", "LSZH", "EKCH", "ESSA", "ENGM", "EPWA", "LKPR", "LHBP", "LTFM", "LGAV", "EIDW", "EGPH", "EGBB", "OMDB", "OTHH", "KJFK", "KLAX", "KORD", "KATL", "KDFW", "KMIA", "KBOS", "KSFO", "KLAS", "CYYZ", "CYVR", "MMMX", "SBGR", "SAEZ", "RJTT", "VHHH", "WSSS", "YSSY", "YMML"];
function clientOp(A) {
  const op = A.op || "charter", T = typeOf(A), co = A.company || "";
  if (op === "charter") { const C = clientMake(A); if (co) C.operator = co; return C; }
  if (op === "corporate") return {kind: "business", op, name: `${pick(["The CEO", "The CFO", "The Chair", "The COO", "A board delegation", "The sales director", "The founder"])} of ${co || "the company"}`, company: co || null, purpose: pick(PURPOSE.business), pax: Math.max(1, Math.min(T.seats, 1 + R(Math.min(T.seats, 7)))), req: Math.random() < .35 ? pick(["Wi-Fi for a video call en route", "a working lunch on board", "printed board papers at each seat", "a car waiting at the steps"]) : null};
  if (op === "gov") { const ctry = (AP[A.base] || {}).k || "", NATO = /United Kingdom|France|Germany|Italy|Spain|Portugal|Netherlands|Belgium|Luxembourg|Norway|Denmark|Iceland|Poland|Czech|Slovakia|Hungary|Romania|Bulgaria|Greece|Turkey|Estonia|Latvia|Lithuania|Croatia|Slovenia|Albania|Montenegro|North Macedonia|Finland|Sweden|United States|Canada/, EUm = /France|Germany|Italy|Spain|Portugal|Netherlands|Belgium|Luxembourg|Ireland|Austria|Denmark|Sweden|Finland|Poland|Czech|Slovakia|Hungary|Romania|Bulgaria|Greece|Croatia|Slovenia|Estonia|Latvia|Lithuania|Malta|Cyprus/;
    const [why, at] = pick(GOVP.filter(([w]) => (!/NATO/.test(w) || NATO.test(ctry)) && (!/EU Council/.test(w) || EUm.test(ctry)))); const MON = /United Kingdom|Norway|Sweden|Denmark|Netherlands|Belgium|Spain|Luxembourg|Monaco|Liechtenstein|Japan|Thailand|Saudi Arabia|UAE|United Arab Emirates|Qatar|Jordan|Morocco|Bahrain|Oman|Kuwait|Brunei|Malaysia|Canada|Australia|New Zealand|Bhutan|Cambodia|Eswatini|Lesotho|Tonga/; return {kind: "gov", op, name: pick(GOVL.filter(x => !/Royal/.test(x) || MON.test(ctry))), company: govOf(A), purpose: why, fixed: at, pax: Math.max(2, Math.min(T.seats, 3 + R(T.seats))), req: pick(["armed close-protection officers on board", "a secure communications check before departure", "the press pool travels in the rear cabin", "diplomatic clearance obtained for every country on the route", "a red-carpet arrival: on blocks exactly on time"]), vip: true}; }
  if (op === "private") return {kind: wpick(["leisure", "ski", "beach", "business"], [45, 20, 25, 10]), op, name: co ? `${co}` : "The owner", company: null, purpose: pick([...PURPOSE.leisure, ...PURPOSE.ski, ...PURPOSE.beach]), pax: Math.max(1, Math.min(T.seats, 1 + R(T.seats))), req: Math.random() < .5 ? pick(REQ) : null};
  if (op === "sport") return {kind: "sport", op, name: co || "The team", company: null, purpose: pick(["an away match", "a cup tie", "a pre-season training camp", "a league fixture", "a cup final"]), pax: T.seats, req: pick(["kit and physio equipment: 600 kg in the hold", "a post-match meal for the squad", "an ice bath delivered to the hotel", "no media at the arrival airport"])};
  return {kind: "tour", op, name: co || "The artist", company: null, purpose: pick(["the next show on the tour", "a festival headline slot", "an awards ceremony", "a TV appearance"]), pax: Math.max(2, Math.min(T.seats, 4 + R(T.seats))), req: pick(["the artist's own catering list", "a quiet cabin: the artist is resting before the show", "instrument cases in the cabin", "a car to the venue at arrival"])};
}
function destPick(from, T, C, excl) {
  const ok = k => k !== from && !(excl || []).includes(k) && legOK(T, from, k), d0 = (C.fixed && ok(C.fixed)) ? C.fixed : null; if (d0) return d0;
  const pools = {gov: CAPS, sport: CITY, tour: CITY, business: DEST.business, leisure: DEST.leisure, ski: DEST.ski, beach: DEST.beach, event: DEST.event}, pref = (pools[C.kind] || DEST.business).filter(ok);
  if (pref.length && Math.random() < .8) return pick(pref);
  const curated = [...new Set([...Object.values(DEST).flat(), ...CAPS, ...CITY])].filter(ok); if (curated.length && Math.random() < .6) return pick(curated);
  const big = Object.keys(AP).filter(k => rwOf(k) >= 1800 && ok(k)); if (big.length && Math.random() < .7) return pick(big);
  const any = Object.keys(AP).filter(ok); return any.length ? pick(any) : null; }
const DWELL = {gov: [20, 60], sport: [18, 48], tour: [20, 40], business: [3, 28], leisure: [48, 160], ski: [96, 170], beach: [72, 170], event: [24, 72]};
// the whole trip: the number of legs chosen in the picker (or a natural mix), each leg checked against the aircraft's range and runway needs
makeTrip = function (A, when) {
  const T = typeOf(A), from = A.loc || A.base; if (!AP[from]) return null; const C = clientOp(A), want = +ST.set.legs || 0;
  const N = want || (C.kind === "tour" ? 3 + R(3) : C.kind === "gov" ? wpick([2, 3, 4], [55, 30, 15]) : wpick([1, 2, 3, 4], [38, 42, 13, 7]));
  const stops = [from]; let pos = false;
  if (!want && (A.op || "charter") === "charter" && Math.random() < .2) { const near = Object.keys(AP).filter(k => k !== from && rwOf(k) >= 1500 && legOK(T, from, k) && (d => d >= 40 && d <= 250)(nm(from, k))); if (near.length) { stops.push(pick(near)); pos = true; } }
  while (stops.length - 1 - (pos ? 1 : 0) < N) { const cur = stops[stops.length - 1], last = stops.length - (pos ? 1 : 0) === N;
    if (last && N >= 2 && Math.random() < .55 && legOK(T, cur, stops[pos ? 1 : 0]) && ftOK(cur, stops[pos ? 1 : 0], T) && stops[pos ? 1 : 0] !== cur) { stops.push(stops[pos ? 1 : 0]); break; }   // the last leg takes them home
    const nx = destPick(cur, T, C, stops.slice(Math.max(0, stops.length - 2))); if (!nx) return null; stops.push(nx); }
  const t0 = dayTime(Math.round(((when || Date.now()) + (2 + R(46)) * 3600000) / 900000) * 900000, stops[pos ? 1 : 0]), legs = []; let t = t0;
  for (let i = 0; i < stops.length - 1; i++) { const a = stops[i], b = stops[i + 1], blk = blockMin(a, b, T), isPos = pos && i === 0;
    const dep = isPos ? t0 - (blk + 60) * 60000 : t; legs.push({a, b, dep, blk, pax: isPos ? 0 : C.pax, pos: isPos});
    if (!isPos) { t = dep + blk * 60000; const [lo, hi] = DWELL[C.kind] || [3, 28]; t = dayTime(Math.round((t + (lo + R(hi - lo)) * 3600000) / 900000) * 900000, b); } }
  legs.forEach(L => { L.d = Math.round(nm(L.a, L.b)); L.fuel = Math.round((L.blk / 60) * T.burn * 1.08 + T.burn * .75); L.toReq = toReq(T, L.a, L.d); L.ldReq = ldReq(T, L.b); });
  if (legs.some(L => !legOK(T, L.a, L.b))) return null; const cs = nextCS(A, legs.length); legs.forEach((L, i) => L.cs = cs[i]);
  const occ = legs.filter(L => !L.pos).reduce((a, L) => a + L.blk, 0) / 60, ph = legs.filter(L => L.pos).reduce((a, L) => a + L.blk, 0) / 60, nights = nightsOf(legs), mult = {gov: 1.1, corporate: 1, private: .9, sport: 1.05, tour: 1.05}[C.op] || (C.vip ? 1.15 : 1);
  const quote = Math.round((occ * T.rate + ph * T.rate * .5 + nights * 1500 + legs.length * 250) * mult / 50) * 50, shape = legs.length === 1 ? "one" : stops[stops.length - 1] === stops[pos ? 1 : 0] ? (legs.length - (pos ? 1 : 0) === 2 ? "return" : "tour") : "tour";
  return {id: Date.now() + R(1e5), ac: A.id, reg: A.reg, type: T.name, company: A.company || "", op: A.op || "charter", client: C, shape, legs, quote, made: Date.now(), expires: Date.now() + 3 * 3600000, status: "offer"}; };

// ---------- the legs picker and the operator on each request ----------
{ const sel = document.createElement("select"); sel.id = "legSel"; sel.style.width = "auto"; sel.setAttribute("aria-label", "Number of legs"); $("findBtn").before(sel); }
function legSelFill() { const s = $("legSel"); if (!s) return; const v = String(ST.set.legs || ""); s.innerHTML = [["", "Any number of legs"], ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => [String(n), `${n} leg${n > 1 ? "s" : ""}`])].map(([k, l]) => `<option value="${k}" ${k === v ? "selected" : ""}>${l}</option>`).join(""); }
document.addEventListener("change", e => { if (e.target.id === "legSel") { ST.set.legs = +e.target.value || 0; save(); } });
{ const _r = render; render = function () { _r(); legSelFill(); }; }
// runways and operation on the request card
offerHTML = (f => function (o) { let h = f(o); try {
    const tight = o.legs.map(L => [L, rwOf(L.a) - (L.toReq || 0), rwOf(L.b) - (L.ldReq || 0)]), worst = tight.reduce((w, x) => Math.min(w, x[1], x[2]), 1e9), wl = tight.find(x => x[1] === worst || x[2] === worst);
    const perfLine = `<p class="why" style="margin:6px 0 0">Performance: every leg within ${esc(o.type)} range and runway limits.${wl ? ` Tightest: ${wl[1] === worst ? `take-off from ${wl[0].a} needs about ${fmtN(wl[0].toReq)} m of ${fmtN(rwOf(wl[0].a))} m` : `landing at ${wl[0].b} needs about ${fmtN(wl[0].ldReq)} m of ${fmtN(rwOf(wl[0].b))} m`}${elevOf(worst === wl[1] ? wl[0].a : wl[0].b) > 2000 ? ` (high airport, ${fmtN(elevOf(worst === wl[1] ? wl[0].a : wl[0].b))} ft)` : ""}.` : ""}</p>`;
    const opChip = o.op && o.op !== "charter" ? `<span class="chip gold">${esc(OPS[o.op])}</span>` : "", co = o.company ? `<span class="chip">${esc(o.company)}</span>` : "";
    h = h.replace('<div style="margin:10px 0">', `${opChip || co ? `<div class="row" style="margin-top:6px">${co}${opChip}</div>` : ""}<div style="margin:10px 0">`).replace(/(<div class="row" style="margin-top:10px">)/, perfLine + "$1"); } catch (e) {} return h; })(offerHTML);

// ---------- aircraft form: company, type of operation, performance of the chosen type ----------
acForm = (f => function (A) { f(A); A = A || {}; const nick = $("fNick").closest("label");
  nick.insertAdjacentHTML("beforebegin", `<label>Company or operator name<input id="fCo" value="${esc(A.company || "")}" placeholder="e.g. Ember Aviation, Halden Capital, Government of Ireland, Red Bull Racing"></label>
    <label>Type of operation<select id="fOp">${Object.entries(OPS).map(([k, l]) => `<option value="${k}" ${k === (A.op || "charter") ? "selected" : ""}>${l}</option>`).join("")}</select></label><p class="why" id="fOpTxt" style="margin:0"></p><p class="why" id="fPerf" style="margin:0"></p>`);
  const C = A.custom || {}; $("cRw").closest("label").outerHTML = `<label>Take-off distance (m)<input id="cRw" type="number" value="${C.to || C.rw || 1500}"></label><label>Landing distance (m)<input id="cLd" type="number" value="${C.ld || Math.round((C.rw || 1500) * .55)}"></label>`;
  const optxt = {charter: "Random charter clients: business, holidays, ski and beach trips, events.", corporate: "Your company's executives on business: meetings, roadshows, site visits.", gov: "Heads of government, ministers and delegations: state visits, summits, capitals. The government is the base country's unless you name another.", private: "The owner's family and friends: holidays, ski trips, villas.", sport: "The squad to away fixtures and training camps, with full cabins.", tour: "The artist and crew on multi-city tours."};
  const upd = () => { $("fOpTxt").textContent = optxt[$("fOp").value]; const ty = $("fType").value, T = TYPES.find(t => t.name === ty); $("fPerf").textContent = T ? `${T.name}: ${T.kt} kt, ${fmtN(T.range)} nm range, ${T.seats} seats, take-off ${fmtN(T.to)} m, landing ${fmtN(T.ld)} m (unfactored), ${fmtN(T.burn)} kg/h, ${money(T.rate)} per hour.` : ""; };
  $("fOp").addEventListener("change", upd); $("fType").addEventListener("change", upd); upd(); })(acForm);
saveAc = (f => function (id) { const co = $("fCo") ? $("fCo").value.trim() : "", op = $("fOp") ? $("fOp").value : "charter", reg = $("fReg").value.trim().toUpperCase(), ld = $("cLd") ? +$("cLd").value || 0 : 0;
  f(id); const A = ST.fleet.find(a => a.reg === reg); if (A) { A.company = co; A.op = op; if (A.custom) { A.custom.to = A.custom.rw; A.custom.ld = ld || Math.round(A.custom.rw * .55); } save(); render(); } })(saveAc);
// the datalist of bases covers every airport in the database
{ const _af = acForm; acForm = function (A) { _af(A); const dl = $("aptList"); if (dl) dl.innerHTML = Object.values(AP).map(a => `<option value="${a.i}">${esc(a.n)}, ${esc(a.c)}</option>`).join(""); }; }
ferryForm = (f => function (A, home) { f(A, home); const dl = $("aptList2"); if (dl) dl.innerHTML = Object.values(AP).map(a => `<option value="${a.i}">${esc(a.n)}, ${esc(a.c)}</option>`).join(""); })(ferryForm);
// a ferry also has to fit the aircraft's performance
ferry = (f => function (A, to, why) { const T = typeOf(A), from = A.loc || A.base; if (AP[to] && AP[from] && to !== from && !legOK(T, from, to)) { const d = nm(from, to); return toast(d > T.range * .92 ? `Too far for a ${T.name} in one leg (${fmtN(d)} nm).` : rwOf(to) < ldReq(T, to) ? `${to}'s runway (${fmtN(rwOf(to))} m) is too short to land a ${T.name}: it needs about ${fmtN(ldReq(T, to))} m.` : `${from}'s runway is too short to take off for that distance.`); } return f(A, to, why); })(ferry);
// fleet cards show the company and operation
rFleet = (f => function () { f(); document.querySelectorAll("#pane-fleet .ac").forEach(el => { const A = ST.fleet.find(a => a.id === +el.dataset.sel); if (!A) return; const w = el.querySelector(".why"); if (w) w.insertAdjacentHTML("afterend", `<div class="row" style="margin-top:6px">${A.company ? `<span class="chip">${esc(A.company)}</span>` : ""}<span class="chip gold">${esc(OPS[A.op || "charter"])}</span></div>`); }); })(rFleet);

// =====================================================================
// 0.04: tablet home screen with glass app icons; a callsign per aircraft
// =====================================================================
// ---------- callsign per aircraft ----------
// three letters (an airline-style code such as GIA) give running flight numbers GIA101, GIA102…;
// anything else (such as PKGHG) is flown as it is on every leg; empty falls back to the Settings choice
const csClean = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
const csNumbered = c => /^[A-Z]{3}$/.test(c);
const csPreview = (c, A) => { c = csClean(c); const n = (A && A.csSeq) || 100; if (!c) return ST.set.cs === "num" ? `Uses the Settings choice: flight numbers ${(ST.set.prefix || "EMA").toUpperCase()}${(ST.seq || 100) + 1}, ${(ST.set.prefix || "EMA").toUpperCase()}${(ST.seq || 100) + 2}…` : "Uses the Settings choice: the registration without the dash."; return csNumbered(c) ? `Flight numbers ${c}${n + 1}, ${c}${n + 2}, ${c}${n + 3}… for this aircraft.` : `Every leg flies as ${c}.`; };
nextCS = (f => function (A, n) { const c = csClean(A && A.cs); if (!c) return f(A, n); if (csNumbered(c)) { const s0 = A.csSeq = (A.csSeq || 100) + n; return Array.from({length: n}, (_, i) => `${c}${s0 - n + i + 1}`); } return Array(n).fill(c); })(nextCS);
acForm = (f => function (A) { f(A); A = A || {}; const r = $("fReg"); if (!r || $("fCs")) return;
  r.closest("label").insertAdjacentHTML("afterend", `<label>Callsign<input id="fCs" value="${esc(A.cs || "")}" placeholder="e.g. GIA (numbered flights) or PKGHG (fixed)" maxlength="8" style="text-transform:uppercase" spellcheck="false"></label>
    <label style="display:flex;flex-direction:row;gap:8px;align-items:center">First flight number<input id="fCsN" type="number" min="1" max="9899" value="${(A.csSeq || 100) + 1}" style="width:110px"></label><p class="why" id="fCsP" style="margin:-4px 0 0"></p>`);
  const upd2 = () => { const c = csClean($("fCs").value); $("fCsN").closest("label").style.display = csNumbered(c) ? "flex" : "none"; $("fCsP").textContent = csPreview(c, {csSeq: (+$("fCsN").value || 101) - 1}); };
  $("fCs").addEventListener("input", upd2); $("fCsN").addEventListener("input", upd2); upd2(); })(acForm);
saveAc = (f => function (id) { const fc = $("fCs"), raw = fc ? fc.value : "", c = csClean(raw), reg = $("fReg").value.trim().toUpperCase(), first = $("fCsN") ? Math.max(1, Math.min(9899, Math.round(+$("fCsN").value || 101))) : 101;
  if (fc && raw.trim() && c.length < 2) return toast("A callsign needs at least two letters or numbers.");
  const before = ST.fleet.length; f(id); const A = id ? ST.fleet.find(a => a.id === +id) : ST.fleet.find(a => a.reg === reg);
  if (A && fc && (id || ST.fleet.length > before)) { const was = csClean(A.cs); A.cs = c; if (csNumbered(c) && (c !== was || (A.csSeq || 100) !== first - 1)) A.csSeq = first - 1; save(); render(); } })(saveAc);
rFleet = (f => function () { f(); document.querySelectorAll("#pane-fleet .ac").forEach(el => { const A = ST.fleet.find(a => a.id === +el.dataset.sel); if (!A || !A.cs) return; const h = el.querySelector(".row"); if (h) h.querySelector(".sp").insertAdjacentHTML("afterend", `<span class="chip gold" title="Callsign">${esc(csNumbered(csClean(A.cs)) ? csClean(A.cs) + " ###" : csClean(A.cs))}</span>`); }); })(rFleet);

// ---------- tablet home ----------
const HI = {
  req: '<path d="M4 13h4l2 3h4l2-3h4"/><path d="M5.5 6.5 4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5l-1.5-6.5A2 2 0 0 0 16.6 5H7.4a2 2 0 0 0-1.9 1.5z"/>',
  trips: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16"/>',
  fleet: '<path d="M10.2 21 12 19.6l1.8 1.4v-1.6L12.9 18v-4.6l7.6 2.4v-1.7l-7.6-4.8V4.6a.9.9 0 0 0-1.8 0v4.7L3.5 14.1v1.7l7.6-2.4V18l-.9 1.4z"/>',
  log: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7.5h6M9 11h4"/>',
  fin: '<path d="M16.5 6.5A4 4 0 0 0 9 8.5V17"/><path d="M6.5 12.5h7"/><path d="M6.5 19.5h11"/><path d="M9 17c0 1.4-1 2.5-2.5 2.5"/>',
  car: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.2 7 21l5-2.6 5 2.6-1.5-7.8"/><path d="m12 6.3.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z"/>',
  dash: '<rect x="3.5" y="3.5" width="7" height="9" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.8"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.8"/><rect x="3.5" y="15.5" width="7" height="5" rx="1.8"/>',
  find: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/><path d="M8 10.5h5M10.5 8v5"/>',
  add: '<path d="M12 5v14M5 12h14"/>',
  xp: '<path d="M4.9 19.1a10 10 0 0 1 0-14.2M19.1 4.9a10 10 0 0 1 0 14.2"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4"/><circle cx="12" cy="12" r="1.8"/>',
  sb: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/>',
  grid: '<circle cx="6" cy="6" r="1.6"/><circle cx="12" cy="6" r="1.6"/><circle cx="18" cy="6" r="1.6"/><circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/><circle cx="6" cy="18" r="1.6"/><circle cx="12" cy="18" r="1.6"/><circle cx="18" cy="18" r="1.6"/>',
  upd: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>'
};
const hic = (k, s) => `<svg viewBox="0 0 24 24" width="${s || 36}" height="${s || 36}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HI[k] || ""}</svg>`;
// [key, label, icon, tint, what it does]
const APPSH = [["req", "Requests", "req", "#D9A441", "nav"], ["trips", "Trips", "trips", "#4C8DF6", "nav"], ["fleet", "Fleet", "fleet", "#2BB3A3", "nav"], ["log", "Logbook", "log", "#8E6CF0", "nav"],
  ["fin", "Money", "fin", "#2FB36B", "nav"], ["car", "Career", "car", "#F08A3C", "nav"], ["dash", "Overview", "dash", "#5D7BD6", "nav"], ["find", "Find flights", "find", "#E0B860", "find"],
  ["add", "Add aircraft", "add", "#58A6C9", "add"], ["sb", "SimBrief", "sb", "#E2554F", "sb"], ["xp", "X-Plane", "xp", "#35C2E0", "xp"], ["set", "Settings", "set", "#9AA3BA", "nav"]];
const DOCK = ["home", "req", "trips", "fleet", "fin", "set"];
const hAttr = a => a[4] === "nav" ? `data-nav="${a[0]}"` : a[4] === "find" ? "data-find" : a[4] === "add" ? "data-addac" : a[4] === "xp" ? "data-opendrawer" : `data-sbnext`;
function hBadge(k) { const live = ST.trips.filter(t => ["booked", "flying"].includes(t.status)).length; const n = k === "req" ? ST.offers.length : k === "trips" ? live : 0; return n ? `<b class="gbad">${n > 99 ? "99+" : n}</b>` : ""; }
const gIcon = (a, big) => `<button class="gapp" ${hAttr(a)} title="${esc(a[1])}" style="--t:${a[3]}"><span class="gi${big ? "" : " sm"}">${hic(a[2], big ? 38 : 28)}${hBadge(a[0])}</span>${big ? `<span class="gl">${esc(a[1])}</span>` : ""}</button>`;
function nextLeg() { const L = []; ST.trips.filter(t => ["booked", "flying"].includes(t.status)).forEach(t => { const i = t.legs.findIndex(x => !x.done); if (i >= 0) L.push({t, i, L: t.legs[i]}); }); return L.sort((a, b) => a.L.dep - b.L.dep)[0] || null; }
const greet = () => { const h = new Date().getHours(); return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };
function rHome() {
  const el = $("pane-home"); if (!el) return; const A = ac(), s = careerStats(), rk = rankOf(s.hours), nx = RANKS[RANKS.indexOf(rk) + 1], nl = nextLeg(), now = new Date(), mk = now.toISOString().slice(0, 7);
  const month = ST.trips.filter(t => t.doneAt && new Date(t.doneAt).toISOString().slice(0, 7) === mk), mProfit = month.reduce((a, t) => a + (t.profit || 0), 0), mPay = month.reduce((a, t) => a + (t.pay || 0), 0);
  const T = A ? typeOf(A) : null, at = A ? (A.loc || A.base) : "", csTxt = A ? (A.cs ? (csNumbered(csClean(A.cs)) ? `${csClean(A.cs)}${(A.csSeq || 100) + 1} next` : csClean(A.cs)) : (ST.set.cs === "num" ? `${(ST.set.prefix || "EMA").toUpperCase()} numbers` : A.reg.replace(/-/g, ""))) : "";
  el.innerHTML = `<div class="hwrap">
    <div class="hhead"><div><div class="hclock">${tLocal(Date.now(), Intl.DateTimeFormat().resolvedOptions().timeZone)}</div><div class="hdate">${new Intl.DateTimeFormat("en-GB", {weekday: "long", day: "numeric", month: "long"}).format(now)}</div></div>
      <div class="hhi"><b>${greet()}${ST.pilot ? ", " + esc(ST.pilot.split(/\s+/)[0]) : ""}</b><span>${esc(rk[0])} · ${s.hours.toFixed(1)} h · Ember Aviation</span></div></div>
    <div class="hwid">
      <div class="gw wide" ${nl ? 'data-nav="trips"' : "data-find"}><small>${nl ? (nl.t.status === "flying" ? "Flying now" : "Next flight") : "Next flight"}</small>${nl ? `<b class="big">${nl.L.a} <i>${hic("fleet", 20)}</i> ${nl.L.b}</b><span>${esc(nl.L.cs)} · ${esc(nl.t.reg)} · departs ${tLocal(nl.L.dep, tzOf(nl.L.a))} local, ${dLocal(nl.L.dep, tzOf(nl.L.a))}</span><span class="dim">${esc(where(nl.L.a))} to ${esc(where(nl.L.b))} · ${hm(nl.L.blk)} · ${nl.L.pax} pax</span>` : `<b class="big">Nothing booked</b><span>${A ? `Tap to find requests for ${esc(A.reg)} at ${esc(at)}.` : "Add an aircraft to start taking charters."}</span>`}</div>
      <div class="gw" ${A ? 'data-nav="fleet"' : "data-addac"}><small>Aircraft</small>${A ? `<b class="big">${esc(A.reg)}</b><span>${esc(T.name)}</span><span class="dim">${esc(csTxt)} · at ${esc(at)}${A.company ? " · " + esc(A.company) : ""}</span>${ST.fleet.length > 1 ? `<div class="hcyc"><button class="gbtn" data-hcyc="-1" aria-label="Previous aircraft">‹</button><span>${ST.fleet.indexOf(A) + 1} of ${ST.fleet.length}</span><button class="gbtn" data-hcyc="1" aria-label="Next aircraft">›</button></div>` : ""}` : `<b class="big">No aircraft</b><span>Tap to add one.</span>`}</div>
      <div class="gw" data-nav="car"><small>This month</small><b class="big">${money(mPay)}</b><span>your pay · company profit ${money(mProfit)}</span><span class="dim">${month.length} trip${month.length === 1 ? "" : "s"}${nx ? ` · ${Math.max(0, nx[1] - s.hours).toFixed(1)} h to ${esc(nx[0])}` : ""}</span>${nx ? `<div class="gbar"><i style="width:${Math.min(100, (s.hours - rk[1]) / Math.max(1, nx[1] - rk[1]) * 100).toFixed(0)}%"></i></div>` : ""}</div>
    </div>
    <div class="hgrid">${APPSH.map(a => gIcon(a, true)).join("")}</div></div>`;
}
function sbarHTML() { const now = new Date(); return `<div class="sbl"><img src="img/logo-dark.png" alt="Ember Aviation"></div><div class="sbc">${new Intl.DateTimeFormat("en-GB", {weekday: "short", day: "numeric", month: "short"}).format(now)} · <b>${tLocal(Date.now(), Intl.DateTimeFormat().resolvedOptions().timeZone)}</b></div>
  <div class="sbr"><span class="sbx ${XP.ok ? "on" : ""}" data-opendrawer title="X-Plane">${hic("xp", 15)} ${XP.ok ? "X-Plane" : "Sim off"}</span>${ST.offers.length ? `<span class="sbx" data-nav="req">${hic("req", 15)} ${ST.offers.length}</span>` : ""}<span class="sbme" data-nav="car">${esc((ST.pilot || "P").split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase())}</span></div>`; }
function dockHTML() { return DOCK.map(k => { if (k === "home") return `<button class="gapp" data-nav="home" title="Home" style="--t:#C9A45E"><span class="gi sm${PAGE === "home" ? " cur" : ""}">${hic("grid", 26)}</span></button><span class="dsep"></span>`; const a = APPSH.find(x => x[0] === k); return gIcon(a, false).replace('class="gi sm"', `class="gi sm${PAGE === k ? " cur" : ""}"`); }).join(""); }
document.head.insertAdjacentHTML("beforeend", `<style>
body.tab{display:block;background:#0B1430;color:var(--ink)}
body.tab aside{display:none}
#wall{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(1100px 700px at 88% -8%,rgba(70,125,230,.55),transparent 60%),radial-gradient(900px 620px at -5% 108%,rgba(217,182,110,.5),transparent 62%),radial-gradient(640px 420px at 55% 118%,rgba(176,138,69,.32),transparent 70%),linear-gradient(162deg,#0A1330 0%,#13234E 46%,#1A2C5A 70%,#2A2540 100%)}
#wall svg{position:absolute;inset:0;width:100%;height:100%;opacity:.5}
#sbar{position:fixed;top:0;left:0;right:0;height:40px;z-index:30;display:flex;align-items:center;padding:0 18px;color:#fff;font-size:13px;gap:12px;text-shadow:0 1px 2px rgba(0,0,0,.25)}
#sbar .sbl{flex:1}#sbar .sbl img{height:20px;display:block;opacity:.95}#sbar .sbc{flex:none;color:rgba(255,255,255,.85)}#sbar .sbc b{color:#fff}
#sbar .sbr{flex:1;display:flex;justify-content:flex-end;gap:8px;align-items:center}
.sbx{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:99px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);cursor:pointer;font-weight:600;font-size:12px}
.sbx.on{background:rgba(46,200,120,.25);border-color:rgba(110,230,160,.5)}
.sbme{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;background:linear-gradient(145deg,#D9B66E,#9C7634);cursor:pointer}
body.tab main{position:fixed;z-index:10;top:48px;left:18px;right:18px;bottom:108px;overflow:auto;padding:22px 26px 30px;border-radius:28px;background:rgba(246,245,241,.93);backdrop-filter:blur(30px) saturate(150%);-webkit-backdrop-filter:blur(30px) saturate(150%);border:1px solid rgba(255,255,255,.5);box-shadow:0 30px 80px rgba(4,8,24,.45)}
[data-theme=dark] body.tab main{background:rgba(14,20,39,.9);border-color:rgba(255,255,255,.12)}
body.tab main.home{background:transparent;border-color:transparent;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;top:40px;padding:10px 26px 30px}
body.tab main.home .top{display:none}
body.tab main.anim{animation:gopen .24s cubic-bezier(.2,.8,.3,1)}
@keyframes gopen{from{opacity:0;transform:scale(.965) translateY(10px)}to{opacity:1;transform:none}}
.hwrap{max-width:1040px;margin:0 auto;color:#fff}
.hhead{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin:18px 4px 22px}
.hclock{font-family:Barlow;font-weight:600;font-size:76px;line-height:.95;letter-spacing:-.01em;text-shadow:0 2px 18px rgba(0,0,0,.25)}
.hdate{font-size:18px;color:rgba(255,255,255,.85);margin-top:6px}
.hhi{text-align:right}.hhi b{display:block;font-family:Barlow;font-size:24px;font-weight:600}.hhi span{color:rgba(255,255,255,.75);font-size:13.5px}
.hwid{display:grid;grid-template-columns:2fr 1.3fr 1.3fr;gap:16px;margin-bottom:30px}
@media(max-width:1000px){.hwid{grid-template-columns:1fr 1fr}.hwid .wide{grid-column:1/-1}}
.gw{position:relative;border-radius:24px;padding:16px 18px;min-height:132px;cursor:pointer;display:flex;flex-direction:column;gap:3px;color:#fff;overflow:hidden;
  background:linear-gradient(150deg,rgba(255,255,255,.22),rgba(255,255,255,.07));backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);
  border:1px solid rgba(255,255,255,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 14px 36px rgba(3,8,26,.3);transition:transform .15s}
.gw:hover{transform:translateY(-2px)}.gw small{font-size:11.5px;text-transform:uppercase;letter-spacing:.1em;color:rgba(255,255,255,.7);font-weight:600}
.gw .big{font-family:Barlow;font-size:28px;font-weight:600;display:flex;align-items:center;gap:8px;margin:2px 0}.gw .big i{display:inline-flex;transform:rotate(90deg);opacity:.8}
.gw span{font-size:13.5px}.gw .dim{color:rgba(255,255,255,.7);font-size:12.5px}
.gbar{height:6px;border-radius:6px;background:rgba(255,255,255,.18);overflow:hidden;margin-top:auto}.gbar i{display:block;height:100%;background:linear-gradient(90deg,#D9B66E,#F3DDA6)}
.hcyc{display:flex;align-items:center;gap:8px;margin-top:auto;font-size:12px;color:rgba(255,255,255,.75)}
.gbtn{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.25);color:#fff;width:28px;height:28px;padding:0;border-radius:50%;font-size:16px;line-height:1}
.hgrid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:28px 14px;justify-items:center;padding:0 4px;max-width:900px;margin:0 auto}@media(max-width:820px){.hgrid{grid-template-columns:repeat(4,minmax(0,1fr))}}
body.tab #toast{bottom:122px}
@media(max-height:820px){.hclock{font-size:58px}.hhead{margin:6px 4px 14px}.gw{min-height:112px;padding:13px 16px}.gw .big{font-size:24px}.hwid{margin-bottom:22px}.hgrid{gap:20px 14px}.gi{width:74px;height:74px;border-radius:22px}}
.gapp{background:none;border:0;padding:0;color:#fff;display:flex;flex-direction:column;align-items:center;gap:9px;cursor:pointer;font-weight:500}
.gi{position:relative;width:84px;height:84px;border-radius:25px;display:grid;place-items:center;color:#fff;overflow:visible;
  background:radial-gradient(120% 90% at 30% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 55%),linear-gradient(155deg,color-mix(in srgb,var(--t) 62%,transparent),color-mix(in srgb,var(--t) 22%,transparent));
  backdrop-filter:blur(18px) saturate(170%);-webkit-backdrop-filter:blur(18px) saturate(170%);border:1px solid rgba(255,255,255,.5);
  box-shadow:inset 0 1px 1px rgba(255,255,255,.7),inset 0 -12px 22px color-mix(in srgb,var(--t) 30%,transparent),0 12px 28px rgba(3,8,26,.38);transition:transform .15s ease,box-shadow .15s}
.gi::after{content:"";position:absolute;left:8%;right:8%;top:4%;height:42%;border-radius:20px 20px 40% 40%;background:linear-gradient(rgba(255,255,255,.38),rgba(255,255,255,0));pointer-events:none}
.gi svg{filter:drop-shadow(0 1px 2px rgba(0,0,0,.3));position:relative;z-index:1}
.gapp:hover .gi{transform:translateY(-3px) scale(1.04);box-shadow:inset 0 1px 1px rgba(255,255,255,.7),inset 0 -12px 22px color-mix(in srgb,var(--t) 30%,transparent),0 18px 36px rgba(3,8,26,.45)}
.gapp:active .gi{transform:scale(.95)}
.gl{font-size:13.5px;text-shadow:0 1px 3px rgba(0,0,0,.45)}
.gbad{position:absolute;top:-6px;right:-6px;z-index:2;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#E5484D;color:#fff;font-size:12px;font-weight:700;display:grid;place-items:center;border:2px solid rgba(255,255,255,.9);box-shadow:0 2px 6px rgba(0,0,0,.3)}
#dock{position:fixed;z-index:30;bottom:16px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:30px;
  background:linear-gradient(150deg,rgba(255,255,255,.26),rgba(255,255,255,.09));backdrop-filter:blur(26px) saturate(170%);-webkit-backdrop-filter:blur(26px) saturate(170%);border:1px solid rgba(255,255,255,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 18px 40px rgba(3,8,26,.45)}
.gi.sm{width:60px;height:60px;border-radius:18px}.gi.sm::after{border-radius:14px 14px 40% 40%}
.gi.cur{outline:2px solid rgba(255,255,255,.9);outline-offset:3px}
.dsep{width:1px;height:42px;background:rgba(255,255,255,.3)}
.top .hbtn{display:inline-flex;align-items:center;gap:6px;background:var(--fill);color:var(--ink)}
@media(max-width:700px){.hclock{font-size:56px}.gi{width:70px;height:70px;border-radius:21px}#dock{gap:8px}.gi.sm{width:50px;height:50px}}
</style>`);
{ document.body.classList.add("tab");
  document.body.insertAdjacentHTML("afterbegin", `<div id="wall"><svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ct" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient></defs>
    <path d="M-50 760 C 380 620 760 560 1180 330 S 1560 120 1680 60" stroke="url(#ct)" stroke-width="2.2" fill="none"/><path d="M-50 790 C 400 650 780 590 1200 360 S 1580 150 1700 90" stroke="url(#ct)" stroke-width="1.2" fill="none" opacity=".7"/>
    <circle cx="1280" cy="170" r="240" fill="#fff" opacity=".035"/><circle cx="260" cy="880" r="320" fill="#F1D8A0" opacity=".05"/></svg></div><div id="sbar"></div>`);
  document.body.insertAdjacentHTML("beforeend", `<nav id="dock" aria-label="Dock"></nav>`);
  const m = document.querySelector("main"); if (m && !$("pane-home")) m.insertAdjacentHTML("afterbegin", `<section class="pane" id="pane-home"></section>`);
  const top = document.querySelector(".top"); if (top && !document.querySelector(".top .hbtn")) top.insertAdjacentHTML("afterbegin", `<button class="hbtn" data-nav="home" title="Home (Esc)">${hic("grid", 18)}Home</button>`); }
PAGES.unshift(["home", "Home"]);
PAGE = "home";
let LASTPAGE = null;
{ const _r = render; render = function () {
  if (!LOADED) return _r();
  const home = PAGE === "home";
  if (home) { PAGE = "dash"; try { _r(); } finally { PAGE = "home"; } document.querySelectorAll(".pane").forEach(p => p.classList.toggle("on", p.id === "pane-home")); $("title").textContent = "Home"; rHome(); }
  else _r();
  const m = document.querySelector("main"); m.classList.toggle("home", home);
  if (LASTPAGE !== PAGE) { m.classList.remove("anim"); void m.offsetWidth; if (!home) m.classList.add("anim"); m.scrollTop = 0; LASTPAGE = PAGE; }
  $("sbar").innerHTML = sbarHTML(); $("dock").innerHTML = dockHTML(); }; }
{ const _xp = xpPill; xpPill = function () { const r = _xp.apply(this, arguments); const s = $("sbar"); if (s && LOADED) s.innerHTML = sbarHTML(); return r; }; }
document.addEventListener("click", e => {
  const c = e.target.closest("[data-hcyc]"); if (c) { e.stopPropagation(); const i = ST.fleet.indexOf(ac()), n = ST.fleet.length; if (n) { ST.sel = ST.fleet[(i + +c.dataset.hcyc + n) % n].id; save(); render(); } return; }
  if (e.target.closest("[data-sbnext]")) { const nl = nextLeg(); const url = nl ? sbLink(nl.t, nl.i) : "https://dispatch.simbrief.com/home"; if (!nl) toast("No flight booked yet: opening SimBrief."); if (DESK) Neutralino.os.open(url); else window.open(url, "_blank"); return; }
}, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && PAGE !== "home" && !document.querySelector(".ov") && !($("drawer") && $("drawer").classList.contains("on"))) show("home"); });
setInterval(() => { try { if (!LOADED) return; $("sbar").innerHTML = sbarHTML(); if (PAGE === "home" && !document.querySelector(".ov")) { const a = document.activeElement; if (!a || !a.closest || !a.closest("#pane-home")) rHome(); } $("dock").innerHTML = dockHTML(); } catch (e) {} }, 20000);

// =====================================================================
// 0.05: callsign styles (GIA1, GIA21, GIA101, GIA1001, GIA23F, GIA3FY, GIA45FG)
// picked to suit who is flying; a restart button once an update is installed
// =====================================================================
const CSF = [["n1", "GIA1", "1 digit"], ["n2", "GIA21", "2 digits"], ["n3", "GIA101", "3 digits"], ["n4", "GIA1001", "4 digits"], ["n2a", "GIA23F", "2 digits and a letter"], ["n1aa", "GIA3FY", "1 digit and 2 letters"], ["n2aa", "GIA45FG", "2 digits and 2 letters"]];
const CSF_ALL = CSF.map(f => f[0]);
const csLet = () => "ABCDEFGHJKLMNPQRSTUVWXYZ"[R(24)];
const csDig = (n, lo) => { lo = lo || 1; let s = String(lo + R(9 - lo + 1)); while (s.length < n) s += R(10); return s; };
// one random flight number in a style; the top principal always gets 1
function csMakeF(f, top) {
  if (top) return f === "n1" ? "1" : f === "n2" ? "10" : f === "n3" ? "100" : f === "n4" ? "1000" : f === "n2a" ? "10A" : f === "n1aa" ? "1AA" : "10AA";
  return f === "n1" ? String(2 + R(8)) : f === "n2" ? csDig(2) : f === "n3" ? String(200 + R(800)) : f === "n4" ? csDig(4) : f === "n2a" ? csDig(2) + csLet() : f === "n1aa" ? csDig(1) + csLet() + csLet() : csDig(2) + csLet() + csLet(); }
// which styles suit which flight, best first
const CSPREF = {top: ["n1", "n2", "n3"], gov: ["n3", "n2", "n4", "n2a"], vip: ["n3", "n2", "n2a", "n4"], business: ["n2a", "n1aa", "n2aa", "n3"], private: ["n1aa", "n2a", "n2aa", "n3"], sport: ["n2aa", "n1aa", "n2a", "n3"], tour: ["n2aa", "n1aa", "n2a", "n3"], charter: ["n3", "n4", "n2a"], pos: ["n4", "n3", "n2aa", "n2a"]};
const csTop = C => !!C && (C.kind === "gov" || C.op === "gov") && /President|Prime Minister/i.test(C.name || "") && !/Vice|Deputy/i.test(C.name || "");
function csClass(C, L) { if (L && L.pos) return "pos"; if (!C) return "charter"; if (csTop(C)) return "top"; const op = C.op || "charter";
  if (C.kind === "gov" || op === "gov") return "gov"; if (op === "corporate" || (C.kind === "business" && C.company && Math.random() < .5)) return "business"; if (op === "private") return "private"; if (op === "sport" || C.kind === "sport") return "sport"; if (op === "tour" || C.kind === "tour") return "tour"; if (C.vip) return "vip"; return "charter"; }
const csFmts = A => { const f = (A && Array.isArray(A.csFmt) ? A.csFmt : CSF_ALL).filter(x => CSF_ALL.includes(x)); return f.length ? f : CSF_ALL; };
function csFor(A, cls, used) { const c = csClean(A.cs), ok = csFmts(A), pref = CSPREF[cls] || CSPREF.charter, f = pref.find(x => ok.includes(x)) || ok[0];
  if (cls === "top") return c + csMakeF(f, true);
  for (let i = 0; i < 30; i++) { const best = pref.filter(x => ok.includes(x)).slice(0, 2), s = c + csMakeF(best.length > 1 && Math.random() < .15 ? best[1] : f, false); if (!used.has(s) && !/^[A-Z]{3}1$/.test(s)) return s; }
  return c + csMakeF(f, false); }
const csAuto = A => !!A && A.csMode === "auto" && csNumbered(csClean(A.cs));
// ferry flights and anything else that asks for a callsign without a client
nextCS = (f => function (A, n) { if (!csAuto(A)) return f(A, n); const used = new Set(); return Array.from({length: n}, () => { const s = csFor(A, "pos", used); used.add(s); return s; }); })(nextCS);
makeTrip = (f => function (A) { const t = f.apply(this, arguments); try { if (t && csAuto(A)) { const used = new Set(); let topCs = null;
  t.legs.forEach(L => { const cls = csClass(t.client, L); if (cls === "top") { L.cs = topCs = topCs || csFor(A, "top", used); return; } L.cs = csFor(A, cls, used); used.add(L.cs); }); } } catch (e) { console.error(e); } return t; })(makeTrip);
const csAutoTxt = A => { const c = csClean(A && A.cs) || "GIA", ok = csFmts(A), ex = cls => { const f = (CSPREF[cls]).find(x => ok.includes(x)) || ok[0]; return cls === "top" ? c + csMakeF(f, true) : c + (CSF.find(x => x[0] === f)[1].slice(3)); };
  return `Matched to the flight: ${ex("top")} for a president or prime minister, ${ex("gov")} for ministers and VIPs, ${ex("business")} for company flights, ${ex("sport")} for teams and tours, ${ex("pos")} for empty positioning legs.`; };
acForm = (f => function (A) { f(A); A = A || {}; const n = $("fCsN"); if (!n || $("fCsM")) return; const lab = n.closest("label"), fm = csFmts(A);
  lab.insertAdjacentHTML("beforebegin", `<label id="fCsMW">Flight numbers<select id="fCsM"><option value="seq">Running numbers (GIA101, GIA102, GIA103…)</option><option value="auto" ${A.csMode === "auto" ? "selected" : ""}>Random, matched to who is flying</option></select></label>`);
  lab.insertAdjacentHTML("afterend", `<div id="fCsF" style="display:flex;flex-wrap:wrap;gap:6px 14px">${CSF.map(([k, ex, d]) => `<label style="flex-direction:row;align-items:center;gap:6px;color:var(--ink);font-size:13px" title="${d}"><input type="checkbox" value="${k}" style="width:auto" ${fm.includes(k) ? "checked" : ""}><span data-csx="${k}">${ex}</span></label>`).join("")}</div>`);
  const upd = () => { const c = csClean($("fCs").value), num = csNumbered(c), auto = num && $("fCsM").value === "auto";
    $("fCsMW").style.display = num ? "flex" : "none"; lab.style.display = num && !auto ? "flex" : "none"; $("fCsF").style.display = auto ? "flex" : "none";
    document.querySelectorAll("#fCsF [data-csx]").forEach(s => s.textContent = (c || "GIA") + CSF.find(x => x[0] === s.dataset.csx)[1].slice(3));
    if (auto) { const ok = [...document.querySelectorAll("#fCsF input:checked")].map(i => i.value); $("fCsP").textContent = ok.length ? csAutoTxt({cs: c, csFmt: ok}) : "Tick at least one style."; } };
  ["fCs", "fCsN"].forEach(id => $(id).addEventListener("input", upd)); $("fCsM").addEventListener("change", upd); $("fCsF").addEventListener("change", upd); upd(); })(acForm);
saveAc = (f => function (id) { const m = $("fCsM") ? $("fCsM").value : null, fm = $("fCsF") ? [...document.querySelectorAll("#fCsF input:checked")].map(i => i.value) : null, reg = $("fReg").value.trim().toUpperCase(), c = $("fCs") ? csClean($("fCs").value) : "";
  if (m === "auto" && csNumbered(c) && fm && !fm.length) return toast("Tick at least one callsign style.");
  const before = ST.fleet.length; f(id); const A = id ? ST.fleet.find(a => a.id === +id) : ST.fleet.find(a => a.reg === reg);
  if (A && m && (id || ST.fleet.length > before)) { A.csMode = m; if (fm) A.csFmt = fm; save(); render(); } })(saveAc);
rFleet = (f => function () { f(); document.querySelectorAll("#pane-fleet .ac").forEach(el => { const A = ST.fleet.find(a => a.id === +el.dataset.sel); if (!csAuto(A)) return; el.querySelectorAll('.chip[title="Callsign"]').forEach(ch => { ch.textContent = `${csClean(A.cs)} · matched`; ch.title = csAutoTxt(A); }); }); })(rFleet);
rHome = (f => function () { f(); try { const A = ac(); if (csAuto(A)) { const d = document.querySelector('#pane-home .gw[data-nav="fleet"] .dim'); if (d) d.innerHTML = d.innerHTML.replace(new RegExp("^" + csClean(A.cs) + "\\d+ next"), `${csClean(A.cs)} · matched callsigns`); } } catch (e) {} })(rHome);

// ---------- restart button after an update ----------
document.head.insertAdjacentHTML("beforeend", `<style>
#updBar{position:fixed;z-index:45;top:50px;left:50%;transform:translate(-50%,calc(-100% - 80px));visibility:hidden;transition:transform .35s cubic-bezier(.2,.8,.3,1),visibility 0s .35s;display:flex;align-items:center;gap:14px;padding:12px 14px 12px 18px;border-radius:20px;color:#fff;max-width:calc(100vw - 30px);
  background:linear-gradient(150deg,rgba(40,56,104,.82),rgba(20,30,60,.86));backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);border:1px solid rgba(255,255,255,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 18px 44px rgba(3,8,26,.45)}
#updBar.on{transform:translate(-50%,0);visibility:visible;transition:transform .35s cubic-bezier(.2,.8,.3,1)}#updBar b{font-family:Barlow;font-size:17px;display:block}#updBar span{font-size:12.5px;color:rgba(255,255,255,.78)}
#updBar .gold{white-space:nowrap}#updBar .ghost{background:rgba(255,255,255,.14);color:#fff}
.sbx.upd{background:rgba(217,182,110,.35);border-color:rgba(243,221,166,.7)}
</style>`);
document.body.insertAdjacentHTML("beforeend", `<div id="updBar" role="alertdialog" aria-live="polite" aria-label="Update ready"><div style="display:flex;align-items:center;gap:12px"><span style="display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:rgba(217,182,110,.35);color:#fff">${hic("upd", 22)}</span><div><b id="updBarT">Update installed</b><span>Restart Ember Aviation to finish. Your trips and logbook are saved.</span></div></div><button class="gold" data-restartnow>Restart now</button><button class="ghost" data-updlater>Later</button></div>`);
function updShow() { if (!installed) return; $("updBarT").textContent = `Ember Aviation ${installed} is installed`; $("updBar").classList.add("on"); }
async function restartNow() { const b = document.querySelector("[data-restartnow]"); if (b) { b.disabled = true; b.textContent = "Restarting…"; } try { await saveNow(); } catch (e) {} try { if (DESK) await Neutralino.app.restartProcess(); else location.reload(); } catch (e) { location.reload(); } }
// replaces the old automatic restart: the pilot chooses when
autoRestart = function () { updShow(); try { render(); } catch (e) {} };
sbarHTML = (f => function () { const h = f(); return installed ? h.replace('<div class="sbr">', `<div class="sbr"><span class="sbx upd" data-restartnow title="Restart to finish the update">${hic("upd", 15)} Restart to update</span>`) : h; })(sbarHTML);
checkUpdates = (f => async function (manual) { const r = await f.apply(this, arguments); try { if (installed) { const u = $("updStatus"); if (u && !u.querySelector("[data-restartnow]")) u.insertAdjacentHTML("beforeend", ` <button class="gold" data-restartnow style="margin-left:8px">Restart now</button>`); } } catch (e) {} return r; })(checkUpdates);
document.addEventListener("click", e => { if (e.target.closest("[data-restartnow]")) { e.preventDefault(); e.stopPropagation(); restartNow(); return; } if (e.target.closest("[data-updlater]")) { $("updBar").classList.remove("on"); toast("The update finishes the next time you open Ember Aviation, or tap Restart to update at the top."); } }, true);
rSet = (f => function () { f(); try { if (installed) { const u = $("updStatus"); if (u) u.innerHTML = `Version ${esc(installed)} is installed. <button class="gold" data-restartnow style="margin-left:8px">Restart now</button>`; } } catch (e) {} })(rSet);
// ---------- fleet: group by operator or type ----------
document.head.insertAdjacentHTML("beforeend", `<style>
.fgseg{display:inline-flex;background:var(--fill);border-radius:12px;padding:3px;gap:2px}.fgseg button{background:transparent;color:var(--mute);padding:6px 12px;border-radius:9px;font-weight:600;font-size:13px}.fgseg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(20,30,60,.12)}
.fgrp{margin-top:14px}.fgh{display:flex;align-items:center;gap:10px;width:100%;background:transparent;color:var(--ink);padding:8px 4px;border-bottom:1px solid var(--line);border-radius:0;text-align:left}
.fgh b{font-family:Barlow;font-size:17px}.fgh .why{font-weight:500}.fgh .car{margin-left:auto;transition:transform .2s;color:var(--mute)}.fgrp.shut .car{transform:rotate(-90deg)}.fgrp.shut .grid{display:none}.fgrp .grid{margin-top:12px}
</style>`);
const FGK = {op: ["Operator", A => (A.company || "").trim() || "No operator set"], type: ["Type", A => typeOf(A).name]};
rFleet = (f => function () { f(); try {
  const card = document.querySelector("#pane-fleet .card"), grid = card && card.querySelector(".grid.g3"); if (!card || !grid || !ST.fleet.length) return;
  const g = ST.set.fleetGroup || "none", shut = ST.set.fleetShut = ST.set.fleetShut || {};
  const hdr = card.querySelector(".row"); if (hdr && !$("fgSeg")) hdr.querySelector(".sp").insertAdjacentHTML("afterend", `<span class="why">Group by</span><div class="fgseg" id="fgSeg" role="group" aria-label="Group the fleet by">${[["none", "None"], ["op", "Operator"], ["type", "Type"]].map(([k, n]) => `<button data-fgroup="${k}" class="${k === g ? "on" : ""}" aria-pressed="${k === g}">${n}</button>`).join("")}</div>`);
  if (g === "none" || !FGK[g]) return;
  const els = [...grid.querySelectorAll(".ac")], G = {};
  els.forEach(el => { const A = ST.fleet.find(a => a.id === +el.dataset.sel); if (!A) return; const k = FGK[g][1](A); (G[k] = G[k] || []).push([A, el]); });
  const keys = Object.keys(G).sort((a, b) => (/^No operator/.test(a) ? 1 : 0) - (/^No operator/.test(b) ? 1 : 0) || a.localeCompare(b));
  const wrap = document.createElement("div");
  keys.forEach(k => { const list = G[k].sort((x, y) => x[0].reg.localeCompare(y[0].reg)), id = g + ":" + k, sec = document.createElement("div"); sec.className = "fgrp" + (shut[id] ? " shut" : "");
    const sub = g === "op" ? [...new Set(list.map(([A]) => typeOf(A).name))] : [...new Set(list.map(([A]) => (A.company || "").trim()).filter(Boolean))], hrs = list.reduce((a, [A]) => a + (A.hours || 0), 0);
    sec.innerHTML = `<button class="fgh" data-fgshut="${esc(id)}" aria-expanded="${!shut[id]}"><b>${esc(k)}</b><span class="chip">${list.length} aircraft</span><span class="why">${esc(sub.slice(0, 3).join(" · "))}${sub.length > 3 ? ` +${sub.length - 3} more` : ""} · ${hrs.toFixed(1)} h</span><span class="car">▾</span></button><div class="grid g3"></div>`;
    const gg = sec.querySelector(".grid"); list.forEach(([, el]) => gg.appendChild(el)); wrap.appendChild(sec); });
  grid.replaceWith(wrap);
} catch (e) { console.error(e); } })(rFleet);
document.addEventListener("click", e => {
  const b = e.target.closest("[data-fgroup]"); if (b) { ST.set.fleetGroup = b.dataset.fgroup; save(); rFleet(); return; }
  const h = e.target.closest("[data-fgshut]"); if (h) { const s = ST.set.fleetShut = ST.set.fleetShut || {}, id = h.dataset.fgshut; s[id] = !s[id]; if (!s[id]) delete s[id]; save(); h.parentElement.classList.toggle("shut", !!s[id]); h.setAttribute("aria-expanded", String(!s[id])); }
});

// =====================================================================
// 0.06: passengers react to your flying, company messages in flight,
// maintenance and wear, buying, financing and leasing aircraft, empty-leg
// sales, returning clients and contracts, and big events driving demand
// =====================================================================
const DAY = 864e5, HOUR = 36e5;
const monthKey = t => new Date(t).toISOString().slice(0, 7);
// ---------- company account: purchases, lease and loan payments, maintenance, contract minimums ----------
const ledger = () => (ST.ledger = ST.ledger || []);
function book(amount, kind, note, A) { ledger().push({id: Date.now() + R(1e5), t: Date.now(), amount: Math.round(amount), kind, note, reg: A ? A.reg : null}); save(); }
function balance() { const rows = monthRows(), all = rows.reduce((t, m) => ({rev: t.rev + m.rev, cost: t.cost + m.cost, pay: t.pay + m.pay}), {rev: 0, cost: 0, pay: 0}); return (+ST.set.capital || 0) + all.rev - all.cost - all.pay + ledger().reduce((a, x) => a + x.amount, 0); }
const LEDK = {buy: "Aircraft purchase", sale: "Aircraft sale", deposit: "Loan deposit", loan: "Loan repayment", payoff: "Loan paid off", lease: "Lease payment", leaseend: "Lease return fee", check: "Scheduled check", defect: "Defect repair", insp: "Inspection", gotem: "Engineering go-team", contract: "Contract minimum", tip: "Tips", el: "Empty-leg sale", acars: "In-flight decision"};

// ---------- 9. events ----------
// dates are approximate and repeat every year unless a year is given
const EVENTS = [
  {k: "xmas", n: "Christmas and New Year holidays", a: "12-18", b: "01-04", apts: ["TFFJ", "TNCM", "KASE", "KEGE", "KPBI", "MYNN", "LSGS", "LSZS", "LFLB", "LOWS"], kinds: ["leisure", "ski", "beach"], m: 1.3, p: "the Christmas and New Year holidays"},
  {k: "wef", n: "World Economic Forum, Davos", a: "01-17", b: "01-23", apts: ["LSZS", "LSZH", "LSGG", "LSZR"], kinds: ["business", "gov"], m: 1.4, p: "the World Economic Forum in Davos"},
  {k: "sb27", y: 2027, n: "Super Bowl LXI, Los Angeles", a: "02-08", b: "02-15", apts: ["KVNY", "KLAX", "KBUR", "KSNA"], kinds: ["event", "leisure", "business", "sport"], m: 1.45, p: "the Super Bowl"},
  {k: "half", n: "February half-term ski week", a: "02-12", b: "02-22", apts: ["LSGS", "LSZS", "LFLB", "LOWI", "LOWS", "LFLS"], kinds: ["ski", "leisure"], m: 1.25, p: "a half-term ski week"},
  {k: "chelt", n: "Cheltenham Festival", a: "03-09", b: "03-14", apts: ["EGBJ", "EGGD", "EGBB"], kinds: ["event", "leisure", "business"], m: 1.25, p: "the Cheltenham Festival"},
  {k: "masters", n: "The Masters, Augusta", a: "04-05", b: "04-12", apts: ["KAGS", "KDNL"], kinds: ["event", "business"], m: 1.35, p: "the Masters"},
  {k: "coach", n: "Coachella", a: "04-09", b: "04-20", apts: ["KTRM", "KPSP"], kinds: ["event", "leisure", "tour"], m: 1.3, p: "Coachella"},
  {k: "derby", n: "Kentucky Derby", a: "04-29", b: "05-03", apts: ["KSDF", "KLOU", "KLEX"], kinds: ["event", "leisure"], m: 1.3, p: "the Kentucky Derby"},
  {k: "cannes", n: "Cannes Film Festival", a: "05-11", b: "05-23", apts: ["LFMD", "LFMN"], kinds: ["event", "leisure", "business", "tour"], m: 1.35, p: "the Cannes Film Festival"},
  {k: "monaco", n: "Monaco Grand Prix", a: "05-26", b: "06-01", apts: ["LFMN", "LFMD"], kinds: ["event", "leisure", "business", "sport"], m: 1.5, p: "the Monaco Grand Prix"},
  {k: "pas", y: "odd", n: "Paris Air Show", a: "06-13", b: "06-21", apts: ["LFPB", "LFPG", "LFPO"], kinds: ["business", "gov"], m: 1.3, p: "the Paris Air Show"},
  {k: "ascot", n: "Royal Ascot", a: "06-14", b: "06-20", apts: ["EGLF", "EGKB", "EGLC"], kinds: ["event", "leisure"], m: 1.3, p: "Royal Ascot"},
  {k: "wimb", n: "Wimbledon", a: "06-27", b: "07-12", apts: ["EGLF", "EGKB", "EGLC"], kinds: ["event", "leisure", "sport"], m: 1.25, p: "Wimbledon"},
  {k: "bgp", n: "British Grand Prix, Silverstone", a: "07-01", b: "07-06", apts: ["EGTC", "EGTK", "EGBK", "EGBB"], kinds: ["event", "sport", "leisure"], m: 1.35, p: "the British Grand Prix"},
  {k: "med", n: "Summer in the Mediterranean", a: "07-10", b: "08-31", apts: ["LFMN", "LIEO", "LEIB", "LGMK", "LGSR", "LDDU", "LEPA", "LFKJ"], kinds: ["leisure", "beach"], m: 1.2, p: "a summer holiday in the Mediterranean"},
  {k: "uso", n: "US Open tennis, New York", a: "08-24", b: "09-13", apts: ["KTEB", "KHPN", "KLGA"], kinds: ["event", "sport", "business"], m: 1.2, p: "the US Open"},
  {k: "ryder27", y: 2027, n: "Ryder Cup, Adare Manor", a: "09-13", b: "09-20", apts: ["EINN", "EICK", "EIKY"], kinds: ["event", "sport", "leisure"], m: 1.4, p: "the Ryder Cup"},
  {k: "sgp", n: "Singapore Grand Prix", a: "09-30", b: "10-06", apts: ["WSSL", "WSSS"], kinds: ["event", "sport", "business"], m: 1.3, p: "the Singapore Grand Prix"},
  {k: "dxb", y: "odd", n: "Dubai Airshow", a: "11-14", b: "11-20", apts: ["OMDW", "OMDB"], kinds: ["business", "gov"], m: 1.3, p: "the Dubai Airshow"},
  {k: "lvgp", n: "Las Vegas Grand Prix", a: "11-17", b: "11-23", apts: ["KLAS", "KHND", "KVGT"], kinds: ["event", "sport", "leisure"], m: 1.4, p: "the Las Vegas Grand Prix"},
  {k: "basel", n: "Art Basel Miami Beach", a: "12-01", b: "12-07", apts: ["KOPF", "KMIA", "KFLL"], kinds: ["event", "business", "leisure"], m: 1.3, p: "Art Basel Miami Beach"},
  {k: "adgp", n: "Abu Dhabi Grand Prix", a: "12-03", b: "12-08", apts: ["OMAD", "OMAA"], kinds: ["event", "sport", "leisure"], m: 1.35, p: "the Abu Dhabi Grand Prix"}];
// every dated instance of the events in the next N days (including any running now)
function evWindows(days) { const now = Date.now(), out = [], y0 = new Date().getUTCFullYear();
  for (const y of [y0 - 1, y0, y0 + 1]) for (const e of EVENTS) { if (e.y === "odd" && y % 2 === 0) continue; if (typeof e.y === "number" && e.y !== y) continue;
    const s = Date.parse(`${y}-${e.a}T00:00:00Z`), f0 = Date.parse(`${y}-${e.b}T23:59:59Z`), f = f0 < s ? Date.parse(`${y + 1}-${e.b}T23:59:59Z`) : f0;
    if (f >= now && s <= now + days * DAY) out.push({...e, s, f, id: `${e.k}${y}`}); }
  return out.sort((a, b) => a.s - b.s); }
// demand runs from five days before an event to its end
const evActive = () => evWindows(1).filter(e => Date.now() >= e.s - 5 * DAY && Date.now() <= e.f).concat(evWindows(6).filter(e => e.s > Date.now() && e.s - Date.now() <= 5 * DAY)).filter((e, i, a) => a.findIndex(x => x.id === e.id) === i);
const evName = e => e.n;
const dRange = (a, b) => { const f = t => new Date(t).toLocaleDateString("en-GB", {day: "numeric", month: "short", timeZone: "UTC"}); return `${f(a)} to ${f(b)}`; };
destPick = (f => function (from, T, C, excl) {
  try { if (!C.event && C.kind !== "ferry") { const evs = evActive().filter(e => e.kinds.includes(C.kind) || (C.op && e.kinds.includes(C.op))); if (evs.length && Math.random() < .45) { const e = pick(evs), ok = e.apts.filter(k => k !== from && !(excl || []).includes(k) && AP[k] && legOK(T, from, k)); if (ok.length) { C.event = e.id; C.eventN = e.n; C.eventM = e.m; C.purpose = e.p; return pick(ok); } } } } catch (x) {}
  return f.apply(this, arguments); })(destPick);

// ---------- 8. returning clients and contracts ----------
const clients = () => (ST.clients = ST.clients || {});
const contracts = () => (ST.contracts = ST.contracts || []);
const cliKey = C => !C || C.kind === "ferry" || C.kind === "airline" ? null : (C.op === "corporate" || C.op === "gov" || C.op === "sport" || C.op === "tour" || C.op === "private") ? `${C.op}|${C.company || C.name}` : `charter|${C.name}|${C.company || ""}`;
const cliAvg = c => c && c.trips ? c.rSum / c.trips : 0;
const cliOf = t => clients()[t.client && t.client.key || cliKey(t.client)];
const activeContract = key => contracts().find(c => c.key === key && c.status === "active" && c.until > Date.now());
let FORCECLI = null;
clientOp = (f => function (A) {
  const C = f.apply(this, arguments); if (!C) return C;
  try {
    if (FORCECLI) { const K = FORCECLI; if ((A.op || "charter") === "charter") { C.name = K.name; C.company = K.company; } if (K.req) C.req = K.req; C.key = K.key; C.repeat = true; return C; }
    // charter aircraft: a happy past client may come back
    if ((A.op || "charter") === "charter" && C.kind !== "gov") { const fans = Object.values(clients()).filter(c => c.op === "charter" && c.trips >= 1 && cliAvg(c) >= 4 && !c.lost); if (fans.length && Math.random() < Math.min(.45, .12 + fans.length * .04)) { const K = pick(fans); C.name = K.name; C.company = K.company; if (K.req && Math.random() < .7) C.req = K.req; C.repeat = true; } }
    C.key = cliKey(C); const K = clients()[C.key]; if (K && K.trips) C.repeat = true;
  } catch (x) {} return C; })(clientOp);
makeTrip = (f => function (A) { const t = f.apply(this, arguments); if (!t) return t; try {
  const C = t.client, TT = typeOf(A), pl = t.legs.filter(L => !L.pos);
  // like real operators: at least an hour billed per passenger leg, and landing and handling fees passed on
  const minB = pl.reduce((a, L) => a + Math.max(0, 60 - L.blk), 0) / 60 * TT.rate, fees = t.legs.reduce((a, L) => a + feeFor(L.b), 0); t.quote = Math.round((t.quote + minB + fees) / 50) * 50; t.feesIn = Math.round(fees); if (C.eventM) { t.quote = Math.round(t.quote * C.eventM / 50) * 50; t.event = C.eventN; }
  const K = activeContract(C.key); if (K) { t.contract = K.id; t.quote = Math.round(t.quote * .95 / 50) * 50; }
} catch (x) {} return t; })(makeTrip);
function cliUpdate(t) { const key = t.client.key || cliKey(t.client); if (!key) return null; const c = clients()[key] = clients()[key] || {key, name: t.client.name, company: t.client.company || null, op: t.client.op || "charter", trips: 0, rSum: 0, spend: 0, regs: {}, first: Date.now(), reviews: []};
  c.trips++; c.rSum += t.rating || 4; c.spend += t.revenue || 0; c.last = Date.now(); c.regs[t.reg] = (c.regs[t.reg] || 0) + 1; if (t.client.req) c.req = t.client.req; if (t.review) c.reviews = [{t: Date.now(), r: t.rating, text: t.review}].concat(c.reviews || []).slice(0, 5);
  if (cliAvg(c) < 2.8 && c.trips >= 2) c.lost = true; else if (t.rating >= 4) c.lost = false;
  return c; }
const prefReg = c => c && c.regs ? Object.entries(c.regs).sort((a, b) => b[1] - a[1])[0][0] : null;
// a client who keeps coming back is offered a contract: guaranteed hours a month at a slightly lower rate
function contractOffer(c, t) { if (!c || c.lost || activeContract(c.key) || (ST.cofs || []).some(o => o.key === c.key)) return null; const need = c.op === "gov" ? 2 : 3; if (c.trips < need || cliAvg(c) < 4.2) return null;
  const A = ST.fleet.find(a => a.id === t.ac), T = typeOf(A), minH = Math.max(4, Math.min(40, Math.round((c.op === "gov" ? 18 : c.op === "corporate" ? 14 : 8) * (T.range > 5000 ? 1.4 : 1)))), rate = Math.round(T.rate * .95 / 50) * 50;
  const o = {id: Date.now() + R(1e4), key: c.key, name: c.company || c.name, op: c.op, reg: A ? A.reg : null, minH, rate, months: c.op === "gov" ? 12 : 6, retainer: c.op === "gov" ? Math.round(T.rate * 6 / 100) * 100 : 0, made: Date.now(), expires: Date.now() + 7 * DAY};
  (ST.cofs = ST.cofs || []).push(o); save(); return o; }
function contractAccept(id) { const o = (ST.cofs || []).find(x => x.id === id); if (!o) return; ST.cofs = ST.cofs.filter(x => x.id !== id);
  contracts().push({id: o.id, key: o.key, name: o.name, op: o.op, reg: o.reg, minH: o.minH, rate: o.rate, retainer: o.retainer, from: Date.now(), until: Date.now() + o.months * 30 * DAY, months: o.months, status: "active", hrs: {}}); save(); toast(`Contract signed with ${o.name}: ${o.minH} hours a month for ${o.months} months.`); render(); }
function contractDecline(id) { ST.cofs = (ST.cofs || []).filter(x => x.id !== id); save(); render(); }
const tripHrs = t => t.legs.filter(L => !L.pos).reduce((a, L) => a + (L.act || L.blk), 0) / 60;

// ---------- 1. passengers react to your flying ----------
// in flight: the g-load is sampled to measure turbulence and rough handling
XP.st = null;
xpTick = (f => function () { const r = f.apply(this, arguments); try { const v = XP.v, now = Date.now();
  if (XP.leg && XP.phase === "air" && v.g != null) { const S = XP.leg.st = XP.leg.st || {n: 0, s: 0, s2: 0, gmax: 1, gmin: 1, t: 0};
    if (now - S.t > 250) { S.t = now; const g = +v.g; S.n++; S.s += g; S.s2 += g * g; S.gmax = Math.max(S.gmax, g); S.gmin = Math.min(S.gmin, g); } }
  acarsTick(); } catch (e) {} return r; })(xpTick);
xpOnBlocks = (f => function () { const X = XP.leg; if (X) { const t = byTrip(X.tid), L = t && t.legs[X.i]; if (L) { const S = X.st; XP.legx = {tid: X.tid, i: X.i, off: X.off, g: X.g,
  turb: S && S.n > 20 ? Math.sqrt(Math.max(0, S.s2 / S.n - (S.s / S.n) ** 2)) : null, gmax: S ? S.gmax : null, gmin: S ? S.gmin : null}; } } return f.apply(this, arguments); })(xpOnBlocks);
// one leg's score out of 100 and what the passengers said about it
function legScore(t, L, x) { if (L.pos && !L.elSold) return null; let s = 86; const fb = [];
  const fpm = Math.abs(L.fpm || 0); if (fpm) { if (fpm < 100) { s += 8; fb.push(["+", `the landing at ${L.b} was so smooth nobody noticed the touchdown`]); } else if (fpm < 180) { s += 4; fb.push(["+", `a lovely gentle arrival into ${L.b}`]); } else if (fpm < 300) {} else if (fpm < 450) { s -= 10; fb.push(["-", `the landing at ${L.b} was firm`]); } else { s -= 22; fb.push(["-", `the arrival into ${L.b} was a real jolt: drinks went everywhere`]); } }
  if (x) { if (x.g && x.g > 1.8) { s -= 8; fb.push(["-", "the touchdown felt heavy"]); }
    if (x.turb != null) { if (x.turb > .25) { s -= 16; fb.push(["-", "it was a very bumpy ride"]); } else if (x.turb > .14) { s -= 8; fb.push(["-", "some turbulence spoiled the meal service"]); } else if (x.turb < .05) { s += 3; fb.push(["+", "the flight was silky smooth"]); } }
    if ((x.gmax && x.gmax > 1.6) || (x.gmin != null && x.gmin < .4)) { s -= 7; fb.push(["-", "some of the manoeuvring felt abrupt"]); }
    if (x.off && L.dep) { const late = (x.off - L.dep) / 60000; if (late > 90) { s -= 22; fb.push(["-", `we left ${Math.round(late / 60 * 10) / 10} hours late`]); } else if (late > 45) { s -= 13; fb.push(["-", `we left ${Math.round(late)} minutes late`]); } else if (late > 15) { s -= 5; fb.push(["-", `a ${Math.round(late)}-minute delay leaving ${L.a}`]); } else if (late > -20) { s += 2; fb.push(["+", "we left right on time"]); } } }
  (L.acars || []).forEach(m => { if (m.d) { s += m.d; if (m.fb) fb.push([m.d >= 0 ? "+" : "-", m.fb]); } });
  (L.mel || []).forEach(m => { s -= 3; fb.push(["-", m]); });
  return {s: Math.max(0, Math.min(100, Math.round(s))), fb}; }
legFlown = (f => function (tid, i) { const t = byTrip(tid), A = t && ST.fleet.find(a => a.id === t.ac);
  if (A && mxDown(A)) { toast(`${A.reg} is grounded (${mxWhy(A)}). Sort it out in the Hangar before flying.`); return; }
  const L = t && t.legs[i], x = XP.legx && XP.legx.tid === tid && XP.legx.i === i ? XP.legx : null; XP.legx = null;
  if (L && A) L.mel = mxMelNow(A);
  const r = f.apply(this, arguments);
  try { if (L && L.done) { const sc = legScore(t, L, x); if (sc) { L.sat = sc.s; L.fb = sc.fb; } if (x) { L.turb = x.turb != null ? +x.turb.toFixed(3) : null; L.late = x.off ? Math.round((x.off - L.dep) / 60000) : null; } mxAfterLeg(A, L); elAfterLeg(t, L); save(); render(); } } catch (e) { console.error(e); }
  return r; })(legFlown);
const STARS = r => `<span class="stars">${"★".repeat(Math.floor(r))}${r % 1 ? "½" : ""}</span>`;
function reviewText(t) { const all = t.legs.flatMap(L => L.fb || []), neg = all.filter(x => x[0] === "-"), pos = all.filter(x => x[0] === "+"), who = t.client.name.replace(/^The /, "the ");
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  if (t.rating >= 4.5) return `"${cap(pos.length ? pos.slice(0, 2).map(x => x[1]).join(", and ") : "faultless from start to finish")}. We'll be flying with Ember again." · ${who}`;
  if (t.rating >= 3.5) return `"${cap(pos.length ? pos[0][1] : "a good trip overall")}${neg.length ? `, though ${neg[0][1]}` : ""}." · ${who}`;
  return `"${cap(neg.length ? neg.slice(0, 2).map(x => x[1]).join(", and ") : "not the standard we expect")}. Not what we pay for." · ${who}`; }
completeTrip = (f => function (tid) { const t = byTrip(tid); if (!t || t.legs.some(L => !L.done)) return f.apply(this, arguments);
  const r = f.apply(this, arguments); if (t.status !== "done") return r;
  try { const sc = t.legs.filter(L => L.sat != null && !L.pos).map(L => L.sat), el = t.legs.reduce((a, L) => a + (L.elSold ? L.elSold.price : 0), 0);
    if (sc.length) { const avg = sc.reduce((a, b) => a + b, 0) / sc.length; t.sat = Math.round(avg); t.rating = Math.max(1, Math.min(5, Math.round((1 + avg / 25) * 2) / 2)); }
    t.tip = 0; if (!t.ferry && t.rating >= 4.5) t.tip = Math.round(t.quote * (t.rating >= 5 ? .05 : .025) * (t.client.vip ? 1.5 : 1) / 50) * 50;
    t.elRev = el; t.revenue = (t.quote || 0) + t.tip + el; if (t.acx) t.costs.total += t.acx; if (t.acx) t.costs.other = (t.costs.other || 0) + t.acx; t.profit = t.revenue - t.costs.total; t.pay = pilotPay(t);
    if (!t.ferry) { t.review = reviewText(t); const c = cliUpdate(t); const K = activeContract(t.client.key); if (K) { const mk = monthKey(Date.now()); K.hrs[mk] = (K.hrs[mk] || 0) + tripHrs(t); }
      const off = contractOffer(c, t); save(); render();
      modal(`<h2>${esc(t.client.name)} rated the trip ${t.rating}/5</h2><div style="font-size:26px;margin:4px 0 8px">${STARS(t.rating)}</div><p style="font-size:15px;line-height:1.5">${esc(t.review)}</p>
        ${t.legs.filter(L => L.sat != null && !L.pos).map(L => `<div class="row" style="margin:4px 0"><b>${esc(L.cs)} ${L.a}–${L.b}</b><span class="chip ${L.sat >= 85 ? "ok" : L.sat >= 65 ? "" : "red"}">${L.sat}/100</span><span class="why">${esc((L.fb || []).map(x => (x[0] === "+" ? "✓ " : "✗ ") + x[1]).join(" · "))}</span></div>`).join("")}
        <div class="grid g4" style="margin-top:12px">${[["Charter price", money(t.quote)], ["Tip", money(t.tip)], ...(el ? [["Empty-leg sales", money(el)]] : []), ["Company profit", money(t.profit)], ["Your pay", money(t.pay)]].map(([k, v]) => `<div class="stat"><small>${k}</small><b style="font-size:20px">${v}</b></div>`).join("")}</div>
        ${c && c.trips > 1 ? `<p class="why">${esc(c.company || c.name)} has now flown ${c.trips} trips with you, averaging ${cliAvg(c).toFixed(1)}/5.${c.lost ? " They won't be booking again for now." : ""}</p>` : ""}
        ${off ? `<div class="card" style="background:var(--fill);margin-top:12px"><h3 style="margin-top:0">Contract offer from ${esc(off.name)}</h3><p>${off.minH} guaranteed hours a month for ${off.months} months at ${money(off.rate)} an hour${off.retainer ? `, plus a ${money(off.retainer)} monthly standby retainer` : ""}. They'll send requests more often, and pay for unflown hours at the end of each month.</p><div class="row"><span class="sp"></span><button class="ghost" data-cdecl="${off.id}">Not now</button><button class="gold" data-cacc="${off.id}">Sign the contract</button></div></div>` : ""}
        <div class="row" style="margin-top:12px"><span class="sp"></span><button class="gold" data-close>Done</button></div>`);
    } else { save(); render(); if (el) toast(`Ferry complete. Empty-leg seats earned ${money(el)}.`); }
  } catch (e) { console.error(e); } return r; })(completeTrip);

// ---------- 2. company messages in flight (ACARS) ----------
const ACX = [
  {k: "early", w: 3, need: L => L.blk >= 50, txt: (t, L) => `${t.client.name} asks if you can get to ${L.b} 15 minutes early: a meeting has moved.`, o: [["Push the speed", 6, "you pushed to get us there early", L => ({cost: Math.round(L.fuel * .06 * fuelPrice(L.a))})], ["Explain it isn't possible", -4, "they couldn't get us there any earlier"]]},
  {k: "unwell", w: 2, need: L => L.blk >= 40, txt: (t, L) => `Cabin: a passenger is feeling unwell. Pale and dizzy but conscious.`, o: [["Continue, the cabin crew look after them", 0, null, L => Math.random() < .25 ? {d: -12, fb: "a passenger needed a doctor when we landed"} : {d: 3, fb: "the crew looked after a passenger who felt unwell"}], ["Divert to the nearest airport", 6, "they diverted when a passenger was ill, which was the right call", L => ({divert: "near"})]]},
  {k: "wx", w: 2, need: L => L.blk >= 40, txt: (t, L) => `Dispatch: ${L.b} has dropped below landing minimums in fog. Forecast to lift in about 30 minutes.`, o: [["Hold for 30 minutes", -3, "we held for half an hour waiting for the fog", L => ({cost: Math.round(typeOf(ST.fleet.find(a => a.reg === L.reg) || {}).burn * .5 * fuelPrice(L.a))})], ["Divert to the alternate, car onwards", -7, "we diverted for fog and finished by car", L => ({divert: "alt", cost: 900})]]},
  {k: "wifi", w: 3, need: L => L.pax > 0, txt: () => `Cabin: the Wi-Fi has stopped working and the client has a call in 20 minutes.`, o: [["Reset the system and offer the satphone (£250)", 4, "the crew sorted a satphone for an important call", () => ({cost: 250})], ["Apologise", -4, "the Wi-Fi failed"]]},
  {k: "cater", w: 2, need: L => L.pax > 0, txt: (t) => `Cabin: ${t.client.name} would like champagne for a celebration. The catering order didn't include any.`, o: [["Open the reserve bottle (£180)", 4, "an unexpected bottle of champagne", () => ({cost: 180})], ["Offer what's on board", -2, null]]},
  {k: "dest", w: 1, need: (L, t) => L.pax > 0 && !t.client.op && L !== t.legs[t.legs.length - 1], txt: (t, L) => `${t.client.name} would like to stay an extra night at ${L.b} before the next leg.`, o: [["Agree: rebook the next leg a day later (+£1,500)", 5, "the crew happily rearranged the trip", (L, t) => ({later: 1, rev: 1500})], ["Keep to the schedule", -3, "they wouldn't move the schedule for us"]]}];
let ACARSM = null;
function acarsTick() { const X = XP.leg; if (!X || XP.phase !== "air" || !X.toff || ACARSM) return; const t = byTrip(X.tid), L = t && t.legs[X.i]; if (!L || L.pos) return;
  const now = Date.now(); if (X.acAt == null) { X.acAt = X.toff + (6 + R(Math.max(4, Math.min(30, L.blk * .5)))) * 60000; X.acN = 0; }
  if (now < X.acAt || X.acN >= (L.blk > 150 ? 2 : 1)) return; X.acN++; X.acAt = now + (15 + R(25)) * 60000; if (Math.random() > .7) return;
  const done = (L.acars || []).map(m => m.k), opts = ACX.filter(a => a.need(L, t) && !done.includes(a.k)); if (!opts.length) return;
  const a = wpick(opts, opts.map(o => o.w)); ACARSM = {tid: t.id, i: X.i, k: a.k, t: now, txt: a.txt(t, L)}; acarsShow(); notify("Ember Aviation · company message", ACARSM.txt); }
function acarsShow() { const m = ACARSM, el = $("acars"); if (!m || !el) return; const a = ACX.find(x => x.k === m.k);
  el.innerHTML = `<div class="ach2"><span class="acl">ACARS · ${esc(byTrip(m.tid).legs[m.i].cs)}</span><span class="why" style="color:rgba(255,255,255,.7)">${tLocal(m.t, Intl.DateTimeFormat().resolvedOptions().timeZone)}</span></div><p>${esc(m.txt)}</p><div class="row">${a.o.map((o, j) => `<button class="${j ? "ghost" : "gold"}" data-acx="${j}">${esc(o[0])}</button>`).join("")}</div><small class="acw">No reply in 4 minutes and the crew take the second option.</small>`;
  el.classList.add("on"); clearTimeout(m.to); m.to = setTimeout(() => acarsPick(1, true), 4 * 60000); }
function acarsPick(j, auto) { const m = ACARSM; if (!m) return; ACARSM = null; clearTimeout(m.to); $("acars").classList.remove("on"); const t = byTrip(m.tid); if (!t) return; const L = t.legs[m.i], a = ACX.find(x => x.k === m.k), o = a.o[j];
  let d = o[1], fb = o[2], x = o[3] ? o[3](Object.assign({reg: t.reg}, L), t) || {} : {}; if (x.d != null) { d = x.d; fb = x.fb; }
  L.acars = (L.acars || []).concat({k: m.k, t: m.t, txt: m.txt, choice: o[0], d, fb, auto: !!auto});
  if (x.cost) { t.acx = (t.acx || 0) + x.cost; }
  if (x.rev) t.quote += x.rev;
  if (x.later) { for (let k = m.i + 1; k < t.legs.length; k++) t.legs[k].dep += DAY; }
  if (x.divert) acarsDivert(t, m.i, x.divert);
  save(); render(); toast(auto ? `No reply: the crew chose "${o[0]}".` : `Sent: ${o[0]}.`); }
function acarsDivert(t, i, why) { const L = t.legs[i], A = ST.fleet.find(a => a.id === t.ac), T = typeOf(A), v = XP.v, orig = L.b;
  const fits = k => k !== orig && AP[k] && AP[k].la != null && rwOf(k) >= ldReq(T, k) && rwOf(k) >= 1500;
  let alt = null; if (why === "near" && v.lat != null) { let bd = 1e9; for (const k in AP) { if (!fits(k)) continue; const d = nmTo(k, v.lat, v.lon); if (d < bd) { bd = d; alt = k; } } }
  else { const c = Object.keys(AP).filter(k => fits(k) && (d => d >= 25 && d <= 160)(nm(orig, k))).sort((a, b) => nm(orig, a) - nm(orig, b)); alt = c[0]; }
  if (!alt) { toast("No suitable airport for a diversion: continuing."); return; }
  L.divFrom = orig; L.b = alt; L.d = Math.round(nm(L.a, alt)); L.ldReq = ldReq(T, alt);
  // the trip carries on from where it was going: a short hop back with the passengers (illness) or empty (fog: they went by car)
  const next = t.legs[i + 1], hop = {a: alt, b: orig, dep: Date.now() + (why === "near" ? 3 : 1.5) * HOUR, blk: blockMin(alt, orig, T), pax: why === "near" ? L.pax : 0, pos: why !== "near", d: Math.round(nm(alt, orig)), cs: nextCS(A, 1)[0], added: why};
  hop.fuel = Math.round(hop.blk / 60 * T.burn * 1.08 + T.burn * .75);
  if (why === "near" || next) t.legs.splice(i + 1, 0, hop);
  toast(`Diverting to ${alt} (${where(alt)}).${why === "near" || next ? ` A leg back to ${orig} has been added.` : ""}`); }
document.head.insertAdjacentHTML("beforeend", `<style>
#acars{position:fixed;z-index:46;top:52px;right:18px;width:min(420px,calc(100vw - 36px));padding:14px 16px;border-radius:20px;color:#fff;transform:translateX(120%);visibility:hidden;transition:transform .35s cubic-bezier(.2,.8,.3,1),visibility 0s .35s;
  background:linear-gradient(150deg,rgba(18,40,64,.92),rgba(10,20,40,.94));backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);border:1px solid rgba(110,200,255,.45);box-shadow:0 18px 44px rgba(3,8,26,.5)}
#acars.on{transform:none;visibility:visible;transition:transform .35s cubic-bezier(.2,.8,.3,1)}#acars p{margin:8px 0 12px;font-size:15px;line-height:1.45}#acars .ghost{background:rgba(255,255,255,.14);color:#fff}
.ach2{display:flex;justify-content:space-between}.acl{font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.08em;color:#7FD3FF;font-weight:700}.acw{display:block;margin-top:8px;color:rgba(255,255,255,.55);font-size:11.5px}
</style>`);
document.body.insertAdjacentHTML("beforeend", `<div id="acars" role="alertdialog" aria-label="Company message"></div>`);

// ---------- 5. maintenance and wear ----------
const MXA = 400, MXC = 2400, MXT = 250;   // A-check every 400 h, C-check every 2,400 h, tyres and brakes every 250 landings
const AOGS = [["Bird strike: engine inspection needed", 8, 3], ["Hydraulic leak, No. 2 system", 6, 2], ["Starter-generator failure", 10, 3.5], ["Bleed-air leak warning", 7, 2.5], ["Flat tyre found on the walkaround", 3, .8], ["Cracked windshield outer ply", 14, 4], ["Pitot heat failure", 4, 1]];
// [defect, hours it can be deferred, what passengers notice (or nothing), hours to fix, cost × hourly rate]
const MELS = [["APU inoperative", 96, "there was no air conditioning on the ground until the engines started", 6, 1], ["Cabin Wi-Fi inoperative", 120, "the Wi-Fi didn't work", 3, .4], ["Galley oven inoperative", 120, "only cold food was available", 3, .3], ["One cabin seat won't recline", 240, "one of the seats was broken", 2, .2], ["Lavatory flush inoperative", 72, "the lavatory was out of order", 3, .3], ["Autothrottle inoperative", 120, null, 4, .8], ["Cabin reading light out", 240, null, 1, .1]];
const MRO = k => rwOf(k) >= 1800;
function mxS(A) { if (!A) return {}; if (!A.mx) { const h = A.hours || 0, c = A.cycles || 0; A.mx = {cond: 95 - R(6), nextA: (Math.floor(h / MXA) + 1) * MXA, nextC: (Math.floor(h / MXC) + 1) * MXC, nextT: c + MXT - R(80), aog: [], mel: [], down: null}; } const M = A.mx; M.aog = M.aog || []; M.mel = M.mel || []; return M; }
const mxDue = A => { const M = mxS(A), h = A.hours || 0, c = A.cycles || 0, o = []; if (h >= M.nextA - 25) o.push({k: "A", n: "A-check", over: h - M.nextA, hard: h > M.nextA + 40, h: 36, cost: typeOf(A).rate * 6}); if (h >= M.nextC - 60) o.push({k: "C", n: "C-check", over: h - M.nextC, hard: h > M.nextC + 120, h: 240, cost: typeOf(A).rate * 55});
  if (c >= M.nextT - 10) o.push({k: "T", n: "Tyre and brake change", over: c - M.nextT, hard: c > M.nextT + 12, h: 6, cost: typeOf(A).rate * .9, cyc: true}); return o; };
function mxTickA(A) { const M = mxS(A), now = Date.now(); let ch = false;
  if (M.down && M.down.until <= now) { const d = M.down; M.down = null; ch = true; if (d.kind === "A") { M.nextA += MXA; M.cond = Math.min(100, M.cond + 6); } if (d.kind === "C") { M.nextC += MXC; M.nextA = Math.max(M.nextA, (Math.floor((A.hours || 0) / MXA) + 1) * MXA); M.cond = 99; M.mel = []; } if (d.kind === "T") { M.nextT = (A.cycles || 0) + MXT; M.cond = Math.min(100, M.cond + 2); }
    if (d.kind === "aog") M.aog = M.aog.filter(x => x.id !== d.id); if (d.kind === "mel") M.mel = M.mel.filter(x => x.id !== d.id); toast(`${A.reg} is serviceable again: ${d.label} finished.`); notify("Ember Aviation · aircraft serviceable", `${A.reg}: ${d.label} finished.`); }
  return ch; }
const mxDown = A => { if (!A) return false; const M = mxS(A), now = Date.now(); return !!(M.down && M.down.until > now) || M.aog.length > 0 || M.mel.some(m => m.until < now) || mxDue(A).some(d => d.hard); };
const mxWhy = A => { const M = mxS(A), now = Date.now(); if (M.down && M.down.until > now) return `${M.down.label} until ${dLocal(M.down.until, tzOf(A.loc || A.base))} ${tLocal(M.down.until, tzOf(A.loc || A.base))}`; if (M.aog.length) return `AOG: ${M.aog[0].n}`; const m = M.mel.find(x => x.until < now); if (m) return `${m.n}: deferral expired`; const d = mxDue(A).find(x => x.hard); return d ? `${d.n} overdue` : "serviceable"; };
const mxMelNow = A => mxS(A).mel.filter(m => m.pax).map(m => m.pax);
function mxAfterLeg(A, L) { if (!A) return; const M = mxS(A), fpm = Math.abs(L.fpm || 0), T = typeOf(A);
  M.cond = Math.max(30, M.cond - ((L.act || L.blk) / 60 * .25 + .4 + (fpm > 450 ? 3 : fpm > 300 ? 1 : 0)));
  if (fpm > 600 || (L.fb && L.fb.some(x => /heavy/.test(x[1])) && fpm > 400)) { M.aog.push({id: Date.now(), n: `Hard-landing inspection after ${fpm} fpm at ${L.b}`, fixH: 10, mult: 1.2, at: L.b, t: Date.now()}); mxAlert(A, `Hard landing at ${L.b}: ${A.reg} needs an inspection before it flies again.`); return; }
  const p = .025 + (100 - M.cond) / 100 * .12; if (Math.random() > p) return;
  if (Math.random() < .35) { const d = pick(AOGS); M.aog.push({id: Date.now(), n: d[0], fixH: d[1], mult: d[2], at: L.b, t: Date.now()}); mxAlert(A, `${A.reg} is AOG at ${L.b}: ${d[0]}.`); }
  else { const open = M.mel.map(m => m.n), d = MELS.filter(x => !open.includes(x[0])); if (!d.length) return; const x = pick(d); M.mel.push({id: Date.now(), n: x[0], until: Date.now() + x[1] * HOUR, pax: x[2], fixH: x[3], mult: x[4], t: Date.now()}); toast(`${A.reg}: ${x[0]}. Deferred under the MEL for ${Math.round(x[1] / 24)} days.`); } }
function mxAlert(A, txt) { notify("Ember Aviation · aircraft on ground", txt); setTimeout(() => { if (!document.querySelector(".ov")) modal(`<h2>${esc(A.reg)} is grounded</h2><p>${esc(txt)}</p><p class="why">Open the Hangar to choose between a local repair and the Ember Engineering go-team.</p><div class="row"><span class="sp"></span><button class="ghost" data-close>Later</button><button class="gold" data-mxopen>Open the Hangar</button></div>`); else toast(txt); }, 150); }
// a repair or check: where it can happen, how long and how much
function mxQuote(A, what, id) { const T = typeOf(A), at = A.loc || A.base, big = MRO(at), M = mxS(A);
  if (what === "aog" || what === "gt") { const d = M.aog.find(x => x.id === id); if (!d) return null; if (what === "gt") { const far = nm(A.base, at); return {h: d.fixH + 3 + far / 450, cost: T.rate * d.mult * 1.7 + 1500 + far * 2, label: `Ember Engineering go-team: ${d.n}`, kind: "aog", id, led: "gotem"}; }
    return {h: d.fixH * (big ? 2.5 : 5) + (big ? 4 : 30), cost: T.rate * d.mult, label: `Local repair: ${d.n}`, kind: "aog", id, led: "defect"}; }
  if (what === "mel") { const d = M.mel.find(x => x.id === id); if (!d) return null; return {h: d.fixH * (big ? 1.5 : 4), cost: T.rate * d.mult, label: `Fixing ${d.n}`, kind: "mel", id, led: "defect"}; }
  const d = mxDue(A).find(x => x.k === what) || {k: what, n: {A: "A-check", C: "C-check", T: "Tyre and brake change"}[what], h: {A: 36, C: 240, T: 6}[what], cost: T.rate * {A: 6, C: 55, T: .9}[what]}; return {h: d.h, cost: d.cost, label: d.n, kind: what, led: what === "T" ? "insp" : "check", needMRO: what !== "T"}; }
function mxStart(A, what, id) { const q = mxQuote(A, what, id), M = mxS(A); if (!q) return; if (M.down && M.down.until > Date.now()) return toast(`${A.reg} is already in the hangar.`);
  if (q.needMRO && !MRO(A.loc || A.base)) return toast(`${A.loc || A.base} has no maintenance facility for a ${q.label}. Ferry ${A.reg} to a bigger airport first.`);
  if (ST.trips.some(t => t.ac === A.id && t.status === "flying")) return toast("Finish the trip in progress first.");
  M.down = {kind: q.kind, id: q.id, label: q.label, from: Date.now(), until: Date.now() + q.h * HOUR, cost: Math.round(q.cost)}; book(-q.cost, q.led, q.label, A); toast(`${A.reg}: ${q.label} started, about ${q.h < 48 ? Math.round(q.h) + " hours" : Math.round(q.h / 24) + " days"}.`); render(); }
genOffers = (f => function (n, A) { A = A || ac(); if (A && mxDown(A)) { if (n >= 2) setTimeout(() => toast(`${A.reg} can't take requests: ${mxWhy(A)}. See the Hangar.`), 50); return 0; } return f.apply(this, arguments); })(genOffers);
accept = (f => function (id) { const o = ST.offers.find(x => x.id === id), A = o && ST.fleet.find(a => a.id === o.ac); if (A && mxDown(A)) { const M = mxS(A); if (!(M.down && M.down.until < o.legs[0].dep && !M.aog.length)) return toast(`${A.reg} is grounded (${mxWhy(A)}). Fix it in the Hangar first.`); } return f.apply(this, arguments); })(accept);

// ---------- 6. buying, financing and leasing aircraft ----------
// list price from the hourly charter rate: about £4.5m for a PC-12, £55m for a G650ER
const typePrice = T => { const r = Math.max(800, T.rate || 3000); return Math.round((r <= 12000 ? 55e6 * Math.pow(r / 12000, 1.28) : 55e6 * Math.pow(r / 12000, .9)) / 1e5) * 1e5; };
const FACT = [[/Gulfstream/, "KSAV"], [/Global|Challenger/, "CYUL"], [/Falcon/, "LFPB"], [/Embraer|Phenom|Praetor|Lineage/, "KMLB"], [/Citation|King Air|Cessna|Beech|Hawker|Learjet/, "KICT"], [/Pilatus/, "LSZC"], [/Honda/, "KGSO"], [/Airbus|ACJ/, "LFBO"], [/Boeing|BBJ/, "KBFI"], [/TBM|Daher/, "LFBT"], [/Cirrus/, "KDLH"]];
const factOf = T => (FACT.find(([re]) => re.test(T.name)) || [0, "KTEB"])[1];
const OWNK = {own: "Owned", loan: "Financed", lease: "Leased", managed: "Managed"};
const ownOf = A => A.own || {kind: "managed"};
const APR = .069, LOANM = 120;
const loanMonthly = P => { const r = APR / 12; return Math.round(P * r / (1 - Math.pow(1 + r, -LOANM))); };
const leaseMonthly = (price, used) => Math.round(price * (used ? .011 : .0095) / 10) * 10;
function valueNow(A) { const o = ownOf(A); if (!o.price) return 0; const yrs = (Date.now() - o.since) / (365 * DAY), M = mxS(A); return Math.round(o.price * Math.pow(.93, yrs) * (.85 + .15 * M.cond / 100) * Math.max(.6, 1 - ((A.hours || 0) - (o.h0 || 0)) / 30000) / 1e4) * 1e4; }
const SELLERS = ["N", "N", "N", "G-", "D-A", "F-H", "HB-J", "VP-C", "OE-H", "M-", "9H-", "C-G", "EC-", "I-"];
function mktReg() { const p = pick(SELLERS), L = () => "ABCDEFGHJKLMNPRSTUVWXYZ"[R(23)]; return p === "N" ? `N${100 + R(899)}${L()}${L()}` : p === "M-" ? `M-${L()}${L()}${L()}${L()}` : p.length === 4 ? p + L() + L() : p.endsWith("-") ? p + L() + L() + L() + (p === "G-" || p === "EC-" || p === "I-" || p === "9H-" || p === "C-G" ? L() : "") : p + L() + L() + L(); }
function mktList() { const day = new Date().toISOString().slice(0, 10); if (ST.mkt && ST.mkt.day === day && ST.mkt.list) return ST.mkt.list;
  const types = TYPES.filter(T => T.rate), hubs = [...HUBS].filter(k => AP[k]), yr = new Date().getFullYear(), list = [];
  for (let i = 0; i < 14; i++) { const T = pick(types), age = 1 + R(18), hours = Math.round(age * (220 + R(260))), cond = 68 + R(30), loc = pick(hubs.length ? hubs : ["KTEB"]);
    const price = Math.round(typePrice(T) * Math.pow(.93, age) * (.85 + .15 * cond / 100) * (1 - Math.min(.25, hours / 40000)) / 1e4) * 1e4; list.push({id: `${day}-${i}`, type: T.name, year: yr - age, hours, cycles: Math.round(hours * (.6 + Math.random() * .5)), cond, loc, price, reg: mktReg(), used: true}); }
  ST.mkt = {day, list: list.sort((a, b) => a.price - b.price)}; save(); return ST.mkt.list; }
let PENDBUY = null, MKTF = {q: "", max: 0};
function buyForm(id, newType) { let x; if (newType) { const T = TYPES.find(t => t.name === newType); if (!T) return; x = {id: "new", type: T.name, year: new Date().getFullYear(), hours: 0, cycles: 0, cond: 100, loc: factOf(T), price: typePrice(T), reg: "", used: false}; } else x = mktList().find(l => l.id === id); if (!x) return;
  const bal = balance(), dep = Math.round(x.price * .2), lm = leaseMonthly(x.price, x.used), T = TYPES.find(t => t.name === x.type);
  modal(`<h2>${x.used ? `${esc(x.reg)} · ` : "New "}${esc(x.type)}</h2><p class="why">${x.used ? `${x.year} · ${fmtN(x.hours)} h · ${fmtN(x.cycles)} landings · condition ${x.cond}%` : `Factory new, ${x.year}`} · at ${esc(x.loc)} (${esc(where(x.loc))}) · ${T ? `${T.seats} seats, ${fmtN(T.range)} nm` : ""}</p>
    <p style="font-family:Barlow;font-size:28px;margin:4px 0 10px">${money(x.price)}</p><p class="why">Company balance: <b>${money(bal)}</b></p>
    <div class="grid" style="gap:10px">${[["cash", "Pay cash", `${money(x.price)} now. Lowest running cost; the aircraft holds its value on your books.`, bal >= x.price], ["loan", "Finance it", `${money(dep)} deposit, then ${money(loanMonthly(x.price - dep))} a month for 10 years at ${(APR * 100).toFixed(1)}% APR.`, bal >= dep], ["lease", "Lease it", `${money(lm)} a month, first month now. No deposit; hand it back any time for one month's fee.`, bal >= lm]]
      .map(([k, n, d, ok]) => `<label style="flex-direction:row;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:14px;padding:10px 12px;color:var(--ink);${ok ? "" : "opacity:.5"}"><input type="radio" name="buyHow" value="${k}" style="width:auto;margin-top:3px" ${ok ? "" : "disabled"} ${k === (bal >= x.price ? "cash" : bal >= dep ? "loan" : "lease") ? "checked" : ""}><span><b>${n}</b><br><span class="why">${d}${ok ? "" : " Not enough in the company account."}</span></span></label>`).join("")}</div>
    <p class="why">Owned, financed and leased aircraft have lower running costs per hour than managed aircraft (you're not paying an owner), but checks, repairs and the monthly payments come out of the company account. Set a starting balance in Settings.</p>
    <div class="row" style="margin-top:12px"><span class="sp"></span><button class="ghost" data-close>Cancel</button><button class="gold" data-buynext="${esc(x.id)}" data-buytype="${esc(x.used ? "" : x.type)}" ${bal >= Math.min(x.price, dep, lm) ? "" : "disabled"}>Next: register it</button></div>`); }
function buyNext(id, type) { const how = (document.querySelector('input[name="buyHow"]:checked') || {}).value; if (!how) return toast("Choose how to pay."); const x = type ? {id: "new", type, year: new Date().getFullYear(), hours: 0, cycles: 0, cond: 100, loc: factOf(TYPES.find(t => t.name === type)), price: typePrice(TYPES.find(t => t.name === type)), reg: "", used: false} : mktList().find(l => l.id === id); if (!x) return;
  closeModal(); acForm({reg: x.reg, type: x.type, base: x.loc}); PENDBUY = {...x, how};
  const h = document.querySelector(".ov h2"); if (h) h.textContent = `Register your ${x.used ? "" : "new "}${x.type}`; const s = document.querySelector(".ov [data-saveac]"); if (s) s.textContent = how === "lease" ? "Sign the lease" : how === "loan" ? "Sign the finance" : "Buy it"; }
acForm = (f => function () { PENDBUY = null; return f.apply(this, arguments); })(acForm);
saveAc = (f => function (id) { const P = PENDBUY, before = ST.fleet.length; f.apply(this, arguments); if (!P || id || ST.fleet.length <= before) return; PENDBUY = null; const A = ST.fleet[ST.fleet.length - 1];
  const dep = Math.round(P.price * .2), lm = leaseMonthly(P.price, P.used);
  A.loc = P.loc; A.hours = P.hours; A.cycles = P.cycles; A.year = P.year; A.mx = null; mxS(A).cond = P.cond;
  if (P.how === "cash") { A.own = {kind: "own", price: P.price, since: Date.now(), h0: P.hours}; book(-P.price, "buy", `Bought ${A.reg} (${P.type})`, A); }
  if (P.how === "loan") { A.own = {kind: "loan", price: P.price, since: Date.now(), h0: P.hours, left: P.price - dep, monthly: loanMonthly(P.price - dep)}; book(-dep, "deposit", `Deposit on ${A.reg}`, A); }
  if (P.how === "lease") { A.own = {kind: "lease", price: P.price, since: Date.now(), h0: P.hours, monthly: lm}; book(-lm, "lease", `First lease payment, ${A.reg}`, A); }
  if (ST.mkt && ST.mkt.list) ST.mkt.list = ST.mkt.list.filter(l => l.id !== P.id); save(); render();
  toast(`${A.reg} joins the fleet at ${A.loc}${A.loc !== A.base ? `. Ferry it to ${A.base} or take requests from where it is` : ""}.`); })(saveAc);
function sellForm(id) { const A = ST.fleet.find(a => a.id === id); if (!A) return; const o = ownOf(A); if (ST.trips.some(t => t.ac === A.id && ["booked", "flying"].includes(t.status))) return toast(`${A.reg} has trips booked. Finish or cancel them first.`);
  if (o.kind === "lease") return modal(`<h2>Return ${esc(A.reg)} to the lessor</h2><p>The return fee is one month's payment: <b>${money(o.monthly)}</b>.</p><div class="row"><span class="sp"></span><button class="ghost" data-close>Keep it</button><button class="red" data-sellgo="${A.id}">Return it</button></div>`);
  const v = valueNow(A), pay = o.kind === "loan" ? Math.round(o.left) : 0;
  modal(`<h2>Sell ${esc(A.reg)}</h2><p>A broker values it at <b>${money(v)}</b> (bought for ${money(o.price)}; condition ${Math.round(mxS(A).cond)}%, ${fmtN(A.hours || 0)} h).</p>${pay ? `<p>The loan of ${money(pay)} is paid off from the sale.</p>` : ""}<p>The company account receives <b class="${v - pay < 0 ? "bad" : ""}">${money(v - pay)}</b>.</p><div class="row"><span class="sp"></span><button class="ghost" data-close>Keep it</button><button class="red" data-sellgo="${A.id}">Sell it</button></div>`); }
function sellGo(id) { const A = ST.fleet.find(a => a.id === id); if (!A) return; const o = ownOf(A);
  if (o.kind === "lease") book(-o.monthly, "leaseend", `Returned ${A.reg} to the lessor`, A); else { const v = valueNow(A); book(v, "sale", `Sold ${A.reg}`, A); if (o.kind === "loan" && o.left > 0) book(-o.left, "payoff", `Loan paid off, ${A.reg}`, A); }
  ST.fleet = ST.fleet.filter(a => a.id !== id); ST.offers = ST.offers.filter(x => x.ac !== id); if (ST.sel === id) ST.sel = ST.fleet[0] ? ST.fleet[0].id : null; save(); closeModal(); toast(`${A.reg} has left the fleet.`); render(); }
// running cost per hour: managed aircraft pay the owner; your own aircraft only pay consumables and insurance (checks and repairs are booked separately)
estCosts = (f => function (trip) { const c = f.apply(this, arguments); try { const A = ST.fleet.find(a => a.id === trip.ac), T = typeOf(A), k = ownOf(A || {}).kind, mx = Math.round(c.hours * T.rate * (k === "managed" ? 0.62 : 0.32)); c.total += mx - c.mx; c.mx = mx; } catch (e) {} return c; })(estCosts);

// ---------- 7. empty legs ----------
const elPrice = (t, L) => { const A = ST.fleet.find(a => a.id === t.ac), T = typeOf(A); return Math.round(L.blk / 60 * T.rate * .42 / 50) * 50; };
const elLegs = () => ST.trips.filter(t => ["booked", "flying"].includes(t.status)).flatMap(t => t.legs.map((L, i) => ({t, L, i})).filter(x => x.L.pos && !x.L.done));
function elTick(dt) { const now = Date.now(), evA = evActive().flatMap(e => e.apts);
  elLegs().forEach(({t, L}) => { if (L.elOff || L.elSold || L.dep < now + HOUR) return; const p = .1 * (HUBS.has(L.b) || HUBS.has(L.a) ? 1.5 : 1) * (evA.includes(L.b) ? 2 : 1) * (L.blk > 90 ? 1.2 : 1);
    if (Math.random() < p * dt / 3600) { const A = ST.fleet.find(a => a.id === t.ac), T = typeOf(A), pax = 1 + R(Math.max(1, Math.min(T.seats - 1, 5))), name = `${pick(["Mr", "Ms", "Mrs", "Dr"])} ${pick(FN)} ${pick(SN)}`;
      L.elSold = {name, pax, price: elPrice(t, L), t: now}; L.pax = pax; save(); toast(`Empty leg sold: ${name} booked ${L.cs} ${L.a}–${L.b} for ${money(L.elSold.price)}.`); notify("Ember Aviation · empty leg sold", `${name}, ${pax} passenger${pax > 1 ? "s" : ""}: ${L.a} to ${L.b}, ${money(L.elSold.price)}.`); } }); }
function elAfterLeg(t, L) {}

// ---------- monthly payments, contracts, maintenance timers, empty-leg sales, event demand ----------
function monthEnd() { const cur = monthKey(Date.now()); if (!ST.monthRun) { ST.monthRun = cur; save(); return; } let n = 0;
  while (ST.monthRun < cur && n++ < 12) { const m = ST.monthRun, nd = new Date(m + "-01T00:00:00Z"); nd.setUTCMonth(nd.getUTCMonth() + 1); const nx = nd.toISOString().slice(0, 7);
    ST.fleet.forEach(A => { const o = A.own; if (!o) return; if (o.kind === "lease") book(-o.monthly, "lease", `Lease payment, ${A.reg} (${nx})`, A);
      if (o.kind === "loan" && o.left > 0) { const int = o.left * APR / 12, pay = Math.min(o.monthly, o.left + int); o.left = Math.max(0, o.left - (pay - int)); book(-pay, "loan", `Loan repayment, ${A.reg} (${nx})`, A); if (!o.left) { o.kind = "own"; toast(`${A.reg} is paid off: it's yours outright.`); } } });
    contracts().forEach(K => { if (K.from > Date.parse(nx + "-01T00:00:00Z")) return; if (K.until < Date.parse(m + "-01T00:00:00Z")) return; const h = K.hrs[m] || 0, short = Math.max(0, K.minH - h);
      if (short > 0) book(short * K.rate * .75, "contract", `${K.name}: ${short.toFixed(1)} unflown contract hours in ${m}`); if (K.retainer) book(K.retainer, "contract", `${K.name}: standby retainer, ${m}`); });
    ST.monthRun = nx; }
  contracts().forEach(K => { if (K.status === "active" && K.until < Date.now()) { K.status = "ended"; toast(`The contract with ${K.name} has ended.`); const c = clients()[K.key]; if (c && cliAvg(c) >= 4.2) { const T = typeOf(ST.fleet.find(a => a.reg === K.reg)); (ST.cofs = ST.cofs || []).push({id: Date.now() + R(1e4), key: K.key, name: K.name, op: K.op, reg: K.reg, minH: K.minH + 2, rate: K.rate, months: K.months, retainer: K.retainer, made: Date.now(), expires: Date.now() + 7 * DAY, renew: true}); } } });
  ST.cofs = (ST.cofs || []).filter(o => o.expires > Date.now()); save(); }
function contractReqs() { contracts().filter(K => K.status === "active" && K.until > Date.now()).forEach(K => { const A = ST.fleet.find(a => a.reg === K.reg) || ac(); if (!A || mxDown(A)) return;
  if (ST.offers.some(o => o.client.key === K.key) || ST.trips.some(t => t.client.key === K.key && ["booked", "flying"].includes(t.status))) return; if (Date.now() - (K.lastReq != null ? K.lastReq : K.from - 3 * DAY + 2 * HOUR) < (2 + R(3)) * DAY) return;
  const c = clients()[K.key] || {}; FORCECLI = {key: K.key, name: c.name || K.name, company: c.company || null, req: c.req}; const n = genOffers(1, A); FORCECLI = null; K.lastReq = Date.now(); save(); if (n) { const o = ST.offers[0]; toast(`Contract request from ${K.name}: ${o.legs[0].a} to ${o.legs[o.legs.length - 1].b}.`); notify("Ember Aviation · contract request", `${K.name}: ${o.legs[0].a} to ${o.legs[o.legs.length - 1].b} for ${o.reg}.`); } }); }
let T06 = Date.now();
function tick06() { if (!LOADED) return; const now = Date.now(), dt = Math.min(600, (now - T06) / 1000); T06 = now; let ch = false;
  try { ST.fleet.forEach(A => { if (mxTickA(A)) ch = true; }); } catch (e) { console.error(e); }
  try { monthEnd(); contractReqs(); elTick(dt); } catch (e) { console.error(e); }
  try { if (ST.nextOffer && evActive().length && ST._evAdj !== ST.nextOffer) { ST.nextOffer = now + (ST.nextOffer - now) * .6; ST._evAdj = ST.nextOffer; } } catch (e) {}
  if (ch && !document.querySelector(".ov")) render(); }
setInterval(tick06, 20000); setTimeout(tick06, 3000);

// ---------- new pages: Hangar, Market, Clients, Events ----------
Object.assign(HI, {mx: '<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-7h10v7"/><path d="M10 17.5h4"/>', mkt: '<path d="M3.5 9h17l-1.4 10.2a2 2 0 0 1-2 1.8H6.9a2 2 0 0 1-2-1.8z"/><path d="M8.5 9 12 3.5 15.5 9"/><path d="M9.5 13.5h5"/>',
  cli: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.6"/><path d="M15.8 14.2a5 5 0 0 1 6 4.8"/>', ev: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m12 12.6.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>'});
APPSH.splice(6, 0, ["mx", "Hangar", "mx", "#7C8796", "nav"], ["mkt", "Market", "mkt", "#C77D3A", "nav"], ["cli", "Clients", "cli", "#C2508C", "nav"], ["ev", "Events", "ev", "#3FA6E0", "nav"]);
PAGES.push(["mx", "Hangar"], ["mkt", "Aircraft market"], ["cli", "Clients and contracts"], ["ev", "Events"]);
{ const m = document.querySelector("main"); ["mx", "mkt", "cli", "ev"].forEach(k => { if (!$("pane-" + k)) m.insertAdjacentHTML("beforeend", `<section class="pane" id="pane-${k}"></section>`); }); }
hBadge = (f => function (k) { if (k === "mx") { const n = ST.fleet.filter(mxDown).length; return n ? `<b class="gbad">${n}</b>` : ""; } if (k === "cli") { const n = (ST.cofs || []).length; return n ? `<b class="gbad">${n}</b>` : ""; } return f.apply(this, arguments); })(hBadge);
const X06 = {mx: () => rMx(), mkt: () => rMkt(), cli: () => rCli(), ev: () => rEv()};
{ const _r = render; render = function () { const p = PAGE; if (!LOADED || !X06[p]) return _r();
  PAGE = "dash"; try { _r(); } finally { PAGE = p; } document.querySelectorAll(".pane").forEach(x => x.classList.toggle("on", x.id === "pane-" + p)); $("title").textContent = PAGES.find(x => x[0] === p)[1];
  const m = document.querySelector("main"); if (LASTPAGE !== p) { m.classList.remove("anim"); void m.offsetWidth; m.classList.add("anim"); m.scrollTop = 0; LASTPAGE = p; } $("dock").innerHTML = dockHTML(); X06[p](); }; }
const bar = (v, c) => `<div class="bar" style="margin:4px 0"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${c || "var(--gold)"}"></i></div>`;
function rMx() { const now = Date.now();
  $("pane-mx").innerHTML = `<div class="card"><h2>Hangar</h2><p class="why">Checks come due by flying hours and landings. Hard landings and worn aircraft break more often. Aircraft that are grounded can't take requests or fly until they're fixed.</p></div>` + (ST.fleet.map(A => { const M = mxS(A), T = typeOf(A), at = A.loc || A.base, due = mxDue(A), down = M.down && M.down.until > now, h = A.hours || 0, c = A.cycles || 0;
    const st = down ? `<span class="chip gold">In work</span>` : mxDown(A) ? `<span class="chip red">Grounded</span>` : due.length || M.mel.length ? `<span class="chip gold">Serviceable · items open</span>` : `<span class="chip ok">Serviceable</span>`;
    return `<div class="card"><div class="row"><b style="font-family:Barlow;font-size:20px">${esc(A.reg)}</b><span class="why">${esc(T.name)} · at ${esc(at)}${MRO(at) ? "" : " (no maintenance facility)"}</span><span class="sp"></span>${st}</div>
      <div class="grid g4" style="margin-top:10px"><div><small class="why">Condition</small><b style="display:block;font-family:Barlow;font-size:22px">${Math.round(M.cond)}%</b>${bar(M.cond, M.cond > 80 ? "var(--ok)" : M.cond > 60 ? "var(--amber)" : "var(--red)")}</div>
        <div><small class="why">A-check (every ${MXA} h)</small><b style="display:block;font-family:Barlow;font-size:22px">${M.nextA - h > 0 ? `in ${Math.round(M.nextA - h)} h` : `${Math.round(h - M.nextA)} h overdue`}</b>${bar((1 - (M.nextA - h) / MXA) * 100)}</div>
        <div><small class="why">C-check (every ${fmtN(MXC)} h)</small><b style="display:block;font-family:Barlow;font-size:22px">${M.nextC - h > 0 ? `in ${fmtN(M.nextC - h)} h` : `${Math.round(h - M.nextC)} h overdue`}</b>${bar((1 - (M.nextC - h) / MXC) * 100)}</div>
        <div><small class="why">Tyres and brakes</small><b style="display:block;font-family:Barlow;font-size:22px">${M.nextT - c > 0 ? `${M.nextT - c} landings left` : `${c - M.nextT} landings over`}</b>${bar((1 - (M.nextT - c) / MXT) * 100)}</div></div>
      ${down ? `<p><b>${esc(M.down.label)}</b>: ready ${dLocal(M.down.until, tzOf(at))} ${tLocal(M.down.until, tzOf(at))} local · ${money(M.down.cost)}</p>${bar((now - M.down.from) / (M.down.until - M.down.from) * 100, "var(--ok)")}` : ""}
      ${M.aog.map(d => { const l = mxQuote(A, "aog", d.id), g = mxQuote(A, "gt", d.id); return `<div class="offer" style="border-color:var(--red)"><b class="bad">AOG: ${esc(d.n)}</b><div class="why">At ${esc(d.at)} since ${dLocal(d.t, tzOf(d.at))}.</div><div class="row" style="margin-top:8px"><button class="ghost" data-mxgo="${A.id}:aog:${d.id}" ${down ? "disabled" : ""}>Local repair · about ${Math.round(l.h)} h · ${money(l.cost)}</button><button class="gold" data-mxgo="${A.id}:gt:${d.id}" ${down ? "disabled" : ""}>Ember Engineering go-team · about ${Math.round(g.h)} h · ${money(g.cost)}</button></div></div>`; }).join("")}
      ${M.mel.map(d => { const q = mxQuote(A, "mel", d.id), exp = d.until < now; return `<div class="offer"><b class="${exp ? "bad" : "warn"}">MEL: ${esc(d.n)}</b><div class="why">${exp ? "Deferral expired: the aircraft is grounded until it's fixed." : `Deferred until ${dLocal(d.until, tzOf(at))}.`}${d.pax ? ` Passengers will notice: ${esc(d.pax)}.` : ""}</div><div class="row" style="margin-top:8px"><button class="ghost" data-mxgo="${A.id}:mel:${d.id}" ${down ? "disabled" : ""}>Fix it here · about ${Math.round(q.h)} h · ${money(q.cost)}</button></div></div>`; }).join("")}
      ${due.length ? `<div class="row" style="margin-top:8px">${due.map(d => { const q = mxQuote(A, d.k); return `<button class="${d.hard ? "gold" : "ghost"}" data-mxgo="${A.id}:${d.k}" ${down ? "disabled" : ""}>${d.hard ? "Overdue: " : d.over > 0 ? "Due: " : "Due soon: "}${esc(d.n)} · ${q.h < 48 ? Math.round(q.h) + " h" : Math.round(q.h / 24) + " days"} · ${money(q.cost)}</button>`; }).join("")}</div>` : ""}
    </div>`; }).join("") || `<div class="card"><p class="why">No aircraft yet.</p></div>`); }
function rMkt() { const L = mktList(), bal = balance(), q = MKTF.q.toLowerCase(), F = L.filter(l => (!q || l.type.toLowerCase().includes(q) || l.loc.toLowerCase().includes(q)) && (!MKTF.max || l.price <= MKTF.max));
  $("pane-mkt").innerHTML = `<div class="grid g4"><div class="card stat"><small>Company balance</small><b>${money(bal)}</b></div><div class="card stat"><small>Aircraft you own or finance</small><b>${ST.fleet.filter(a => a.own && a.own.kind !== "lease").length}</b></div><div class="card stat"><small>Leased</small><b>${ST.fleet.filter(a => a.own && a.own.kind === "lease").length}</b></div><div class="card stat"><small>Managed for owners</small><b>${ST.fleet.filter(a => !a.own).length}</b></div></div>
    <div class="card"><div class="row"><h2>For sale today</h2><span class="sp"></span><input id="mkQ" placeholder="Type or airport" value="${esc(MKTF.q)}" style="width:200px"><select id="mkMax" style="width:auto"><option value="0">Any price</option>${[5e6, 1e7, 2e7, 4e7, 8e7].map(v => `<option value="${v}" ${MKTF.max === v ? "selected" : ""}>Up to ${money(v)}</option>`).join("")}</select></div><p class="why">New listings every day. Prices depend on age, hours and condition.</p>
    <div class="scroll"><table><thead><tr><th>Aircraft</th><th>Year</th><th class="n">Hours</th><th class="n">Condition</th><th>Location</th><th class="n">Price</th><th class="n">Lease / month</th><th></th></tr></thead><tbody>${F.map(l => `<tr><td><b>${esc(l.type)}</b><div class="why">${esc(l.reg)}</div></td><td>${l.year}</td><td class="n">${fmtN(l.hours)}</td><td class="n">${l.cond}%</td><td>${esc(l.loc)}<div class="why">${esc(where(l.loc))}</div></td><td class="n"><b>${money(l.price)}</b></td><td class="n">${money(leaseMonthly(l.price, true))}</td><td class="n"><button class="gold" data-buy="${esc(l.id)}">View</button></td></tr>`).join("") || `<tr><td colspan="8" class="why">Nothing matches.</td></tr>`}</tbody></table></div></div>
    <div class="card"><h2>Order a new aircraft</h2><p class="why">Factory new, delivered at the manufacturer's delivery centre.</p><div class="row"><select id="mkNew" style="width:auto;min-width:280px">${TYPES.filter(t => t.rate).map(t => `<option>${esc(t.name)}</option>`).join("")}</select><span class="why" id="mkNewP"></span><span class="sp"></span><button class="gold" data-buynew>View</button></div></div>
    <div class="card"><h2>Your aircraft</h2><table><thead><tr><th>Aircraft</th><th>How it's held</th><th class="n">Value now</th><th class="n">Monthly</th><th class="n">Loan left</th><th></th></tr></thead><tbody>${ST.fleet.map(A => { const o = ownOf(A); return `<tr><td><b>${esc(A.reg)}</b> <span class="why">${esc(typeOf(A).name)}</span></td><td>${OWNK[o.kind]}</td><td class="n">${o.price ? money(valueNow(A)) : "–"}</td><td class="n">${o.monthly ? money(o.monthly) : "–"}</td><td class="n">${o.left ? money(o.left) : "–"}</td><td class="n">${o.kind === "managed" ? `<span class="why">Remove it from Edit</span>` : `<button class="ghost" data-sell="${A.id}">${o.kind === "lease" ? "Return" : "Sell"}</button>`}</td></tr>`; }).join("")}</tbody></table></div>`;
  const up = () => { const T = TYPES.find(t => t.name === $("mkNew").value); $("mkNewP").textContent = T ? `${money(typePrice(T))} · lease ${money(leaseMonthly(typePrice(T)))} a month · delivered at ${factOf(T)}` : ""; }; $("mkNew").addEventListener("change", up); up(); }
function rCli() { const C = Object.values(clients()).sort((a, b) => (b.last || 0) - (a.last || 0)), K = contracts(), mk = monthKey(Date.now());
  $("pane-cli").innerHTML = ((ST.cofs || []).length ? `<div class="card"><h2>Contract offers</h2>${ST.cofs.map(o => `<div class="offer"><div class="row"><b>${esc(o.name)}</b>${o.renew ? `<span class="chip">Renewal</span>` : ""}<span class="sp"></span><span class="why">answer by ${dLocal(o.expires, "Europe/London")}</span></div><p>${o.minH} guaranteed hours a month for ${o.months} months at ${money(o.rate)} an hour${o.retainer ? `, plus a ${money(o.retainer)} standby retainer each month` : ""}${o.reg ? `, flown on ${esc(o.reg)}` : ""}.</p><div class="row"><span class="sp"></span><button class="ghost" data-cdecl="${o.id}">Decline</button><button class="gold" data-cacc="${o.id}">Sign</button></div></div>`).join("")}</div>` : "")
    + `<div class="card"><h2>Contracts</h2>${K.length ? `<table><thead><tr><th>Client</th><th>Runs</th><th class="n">Guaranteed</th><th class="n">This month</th><th class="n">Rate</th><th>Status</th></tr></thead><tbody>${K.slice().reverse().map(k => `<tr><td><b>${esc(k.name)}</b>${k.reg ? `<div class="why">${esc(k.reg)}</div>` : ""}</td><td>${dLocal(k.from, "Europe/London")} to ${dLocal(k.until, "Europe/London")}</td><td class="n">${k.minH} h/month</td><td class="n">${(k.hrs[mk] || 0).toFixed(1)} h ${k.status === "active" ? bar((k.hrs[mk] || 0) / k.minH * 100, "var(--ok)") : ""}</td><td class="n">${money(k.rate)}/h${k.retainer ? `<div class="why">+${money(k.retainer)}/month</div>` : ""}</td><td>${k.status === "active" ? `<span class="chip ok">Active</span>` : `<span class="chip">Ended</span>`}</td></tr>`).join("")}</tbody></table><p class="why">Unflown guaranteed hours are paid at 75% of the rate at the end of each month.</p>` : `<p class="why">Clients who fly with you three times (governments twice) and rate you 4.2 or better offer a contract.</p>`}</div>`
    + `<div class="card"><h2>Clients</h2>${C.length ? `<div class="scroll"><table><thead><tr><th>Client</th><th class="n">Trips</th><th class="n">Rating</th><th class="n">Spent</th><th>Prefers</th><th>Last review</th></tr></thead><tbody>${C.map(c => `<tr><td><b>${esc(c.company && c.op !== "charter" ? c.company : c.name)}</b>${c.company && c.op === "charter" ? `<div class="why">${esc(c.company)}</div>` : ""}${c.lost ? ` <span class="chip red">Lost</span>` : activeContract(c.key) ? ` <span class="chip ok">Contract</span>` : ""}</td><td class="n">${c.trips}</td><td class="n">${STARS(Math.round(cliAvg(c) * 2) / 2)} ${cliAvg(c).toFixed(1)}</td><td class="n">${money(c.spend)}</td><td>${esc(prefReg(c) || "")}${c.req ? `<div class="why">${esc(c.req)}</div>` : ""}</td><td class="why" style="max-width:380px">${c.reviews && c.reviews[0] ? esc(c.reviews[0].text) : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="why">Your clients appear here after their first trip.</p>`}</div>`; }
function rEv() { const W = evWindows(400), now = Date.now();
  $("pane-ev").innerHTML = `<div class="card"><h2>Events and seasons</h2><p class="why">From five days before an event until it ends, more requests head there and they pay more. Empty legs into event airports sell faster. Dates are approximate.</p></div>` + `<div class="grid g3">${W.map(e => { const on = now >= e.s - 5 * DAY && now <= e.f, live = now >= e.s && now <= e.f;
    return `<div class="card" style="margin:0;${on ? "box-shadow:0 0 0 2px var(--gold)" : ""}"><div class="row"><b style="font-family:Barlow;font-size:18px">${esc(e.n)}</b><span class="sp"></span>${live ? `<span class="chip ok">On now</span>` : on ? `<span class="chip gold">Demand rising</span>` : `<span class="chip">in ${Math.ceil((e.s - now) / DAY)} days</span>`}</div><p style="margin:6px 0">${dRange(e.s, e.f)}</p><p class="why" style="margin:0">Prices +${Math.round((e.m - 1) * 100)}% · ${e.apts.slice(0, 4).map(k => `${k}${AP[k] ? ` (${esc(AP[k].c)})` : ""}`).join(", ")}</p></div>`; }).join("")}</div>`; }
// ---------- requests: empty legs, events and contract offers; returning-client chips on each request ----------
rReq = (f => function () { f(); try { const el = elLegs(), ev = evActive(), p = $("pane-req");
  const top = (ev.length ? `<div class="card evban"><div class="row"><b style="font-family:Barlow;font-size:18px">${ev.map(e => esc(e.n)).join(" · ")}</b><span class="sp"></span><button class="ghost" data-nav="ev">All events</button></div><p class="why" style="margin:4px 0 0">Peak demand: more requests and higher prices to ${[...new Set(ev.flatMap(e => e.apts))].slice(0, 6).join(", ")}.</p></div>` : "")
    + ((ST.cofs || []).length ? `<div class="card"><div class="row"><b>${ST.cofs.length} contract offer${ST.cofs.length > 1 ? "s" : ""} waiting</b><span class="sp"></span><button class="gold" data-nav="cli">Review</button></div></div>` : "")
    + (el.length ? `<div class="card"><h2>Empty legs for sale</h2><p class="why">Positioning and ferry legs are offered at about 60% off. If someone books one, the fare goes to the company when the trip is complete.</p><table><thead><tr><th>Flight</th><th>Route</th><th>Departs</th><th class="n">Price</th><th>Status</th><th></th></tr></thead><tbody>${el.map(({t, L, i}) => `<tr><td><b>${esc(L.cs)}</b><div class="why">${esc(t.reg)}</div></td><td>${L.a} → ${L.b}</td><td>${dLocal(L.dep, tzOf(L.a))} ${tLocal(L.dep, tzOf(L.a))}</td><td class="n">${money(L.elSold ? L.elSold.price : elPrice(t, L))}</td><td>${L.elSold ? `<span class="chip ok">Sold: ${esc(L.elSold.name)}, ${L.elSold.pax} pax</span>` : L.elOff ? `<span class="chip">Not listed</span>` : L.dep < Date.now() + HOUR ? `<span class="chip">Closed</span>` : `<span class="chip gold">Listed</span>`}</td><td class="n">${L.elSold ? "" : `<button class="ghost" data-eltog="${t.id}:${i}">${L.elOff ? "List it" : "Withdraw"}</button>`}</td></tr>`).join("")}</tbody></table></div>` : "");
  if (top) p.insertAdjacentHTML("afterbegin", top); } catch (e) { console.error(e); } })(rReq);
offerHTML = (f => function (o) { let h = f(o); try { const C = o.client, c = clients()[C.key], chips = [];
  if (c && c.trips) chips.push(`<span class="chip ok" title="${esc(c.reviews && c.reviews[0] ? c.reviews[0].text : "")}">Returning client · ${c.trips} trip${c.trips > 1 ? "s" : ""} · ${cliAvg(c).toFixed(1)}★${prefReg(c) ? ` · usually ${esc(prefReg(c))}` : ""}</span>`);
  if (o.contract) chips.push(`<span class="chip navy">Contract · 5% contract rate</span>`); if (o.event) chips.push(`<span class="chip gold">${esc(o.event)} · peak price</span>`);
  if (c && c.req && C.req === c.req) chips.push(`<span class="chip">Their usual: ${esc(c.req)}</span>`);
  const A = ST.fleet.find(a => a.id === o.ac); if (A && mxS(A).mel.some(m => m.pax)) chips.push(`<span class="chip red" title="Fix it in the Hangar first">Open defect: passengers will notice</span>`);
  if (chips.length) h = h.replace('<div style="margin:10px 0">', `<div class="row" style="margin-top:8px">${chips.join("")}</div><div style="margin:10px 0">`); } catch (e) {} return h; })(offerHTML);
legsTable = (f => function (t, live) { let h = f.apply(this, arguments); try { const notes = []; t.legs.forEach(L => {
    if (L.divFrom) notes.push(`<b>${esc(L.cs)}</b> diverted to ${L.b} (planned ${L.divFrom}).`); if (L.added) notes.push(`<b>${esc(L.cs)}</b> was added after the diversion.`);
    (L.acars || []).forEach(m => notes.push(`<b>${esc(L.cs)}</b> ACARS: ${esc(m.txt)} → <i>${esc(m.choice)}</i>${m.auto ? " (no reply)" : ""}`));
    if (L.elSold) notes.push(`<b>${esc(L.cs)}</b> empty leg sold to ${esc(L.elSold.name)} (${L.elSold.pax} pax) for ${money(L.elSold.price)}.`);
    if (L.sat != null) notes.push(`<b>${esc(L.cs)}</b> passengers: ${L.sat}/100${(L.fb || []).length ? ` · ${esc(L.fb.map(x => (x[0] === "+" ? "✓ " : "✗ ") + x[1]).join(" · "))}` : ""}`); });
  const A = ST.fleet.find(a => a.id === t.ac); if (live && A && mxDown(A)) notes.unshift(`<b class="bad">${esc(A.reg)} is grounded: ${esc(mxWhy(A))}.</b> Fix it in the Hangar before the next leg.`);
  if (notes.length) h += `<div class="why" style="margin-top:8px;line-height:1.6">${notes.join("<br>")}</div>`; } catch (e) {} return h; })(legsTable);
// ---------- fleet cards: status, ownership, sell; money: the company account ----------
rFleet = (f => function () { f(); try { document.querySelectorAll("#pane-fleet .ac").forEach(el => { const A = ST.fleet.find(a => a.id === +el.dataset.sel); if (!A) return; const o = ownOf(A), M = mxS(A), down = mxDown(A);
  const r = el.querySelectorAll(".row"), last = r[r.length - 1]; el.querySelector(".why").insertAdjacentHTML("afterend", `<div class="row" style="margin-top:6px"><span class="chip ${down ? "red" : "ok"}">${down ? esc(mxWhy(A)) : "Serviceable"}</span><span class="chip">${OWNK[o.kind]}</span><span class="why">Condition ${Math.round(M.cond)}%</span></div>`);
  if (last && o.kind !== "managed") last.insertAdjacentHTML("beforeend", `<button class="ghost" data-sell="${A.id}">${o.kind === "lease" ? "Return lease" : "Sell"}</button>`); if (last && (down || mxDue(A).length || M.mel.length)) last.insertAdjacentHTML("beforeend", `<button class="ghost" data-nav="mx">Hangar</button>`); }); } catch (e) { console.error(e); } })(rFleet);
rFin = (f => function () { f(); try { const s = document.querySelector("#pane-fin .stat b"); if (s) s.textContent = money(balance()); const L = ledger().slice().reverse(), byM = {}; ledger().forEach(x => { const k = monthKey(x.t); byM[k] = (byM[k] || 0) + x.amount; });
  $("pane-fin").insertAdjacentHTML("beforeend", `<div class="card"><h2>Company account</h2><p class="why">Aircraft purchases and sales, loan and lease payments, checks and repairs, contract minimums. These are on top of the trip costs above, and the company balance includes them.</p>
    ${Object.keys(byM).length ? `<div class="row" style="margin-bottom:8px">${Object.entries(byM).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 6).map(([k, v]) => `<span class="chip ${v < 0 ? "red" : "ok"}">${new Date(k + "-01").toLocaleDateString("en-GB", {month: "short", year: "numeric"})}: ${money(v)}</span>`).join("")}</div>` : ""}
    <div class="scroll"><table><thead><tr><th>Date</th><th>What</th><th>Aircraft</th><th class="n">Amount</th></tr></thead><tbody>${L.slice(0, 40).map(x => `<tr><td>${dLocal(x.t, "Europe/London")}</td><td>${esc(x.note || LEDK[x.kind] || x.kind)}<div class="why">${esc(LEDK[x.kind] || "")}</div></td><td>${esc(x.reg || "")}</td><td class="n ${x.amount < 0 ? "bad" : "ok"}">${money(x.amount)}</td></tr>`).join("") || `<tr><td colspan="4" class="why">Nothing yet.</td></tr>`}</tbody></table></div></div>`); } catch (e) { console.error(e); } })(rFin);
// ---------- home: what's coming up ----------
rHome = (f => function () { f(); try { const ev = evWindows(45).filter(e => e.f > Date.now()).slice(0, 3), w = document.querySelector("#pane-home .hwid"); if (!w || !ev.length) return;
  w.insertAdjacentHTML("afterend", `<div class="hev">${ev.map(e => { const on = Date.now() >= e.s - 5 * DAY; return `<button class="gw hevi" data-nav="ev"><small>${Date.now() >= e.s ? "On now" : on ? "Demand rising" : `In ${Math.ceil((e.s - Date.now()) / DAY)} days`}</small><b>${esc(e.n)}</b><span class="dim">${dRange(e.s, e.f)} · +${Math.round((e.m - 1) * 100)}% · ${e.apts.slice(0, 3).join(", ")}</span></button>`; }).join("")}</div>`); } catch (e) {} })(rHome);
document.head.insertAdjacentHTML("beforeend", `<style>.evban{background:linear-gradient(135deg,rgba(217,182,110,.28),rgba(217,182,110,.07)),var(--card);border:1px solid rgba(176,138,69,.35)}.evban b{color:var(--ink)}.evban .why{color:var(--mute)}
.hev{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:-12px 0 28px}.hevi{min-height:0;text-align:left;font:inherit;padding:12px 16px}.hevi b{font-family:Barlow;font-size:17px;font-weight:600}@media(max-width:1000px){.hev{grid-template-columns:1fr}}@media(max-height:820px){.hev{margin:-8px 0 18px}}</style>`);
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b;
  if ((b = g("[data-acx]"))) return acarsPick(+b.dataset.acx);
  if (g("[data-mxopen]")) { closeModal(); return show("mx"); }
  if ((b = g("[data-mxgo]"))) { const [id, w, x] = b.dataset.mxgo.split(":"); const A = ST.fleet.find(a => a.id === +id); if (A) mxStart(A, w, x ? +x : undefined); return; }
  if ((b = g("[data-buy]"))) return buyForm(b.dataset.buy); if (g("[data-buynew]")) return buyForm(null, $("mkNew").value);
  if ((b = g("[data-buynext]"))) return buyNext(b.dataset.buynext, b.dataset.buytype);
  if ((b = g("[data-sell]"))) { e.stopPropagation(); return sellForm(+b.dataset.sell); } if ((b = g("[data-sellgo]"))) return sellGo(+b.dataset.sellgo);
  if ((b = g("[data-cacc]"))) { closeModal(); return contractAccept(+b.dataset.cacc); } if ((b = g("[data-cdecl]"))) { closeModal(); return contractDecline(+b.dataset.cdecl); }
  if ((b = g("[data-eltog]"))) { const [tid, i] = b.dataset.eltog.split(":").map(Number), t = byTrip(tid); if (t && t.legs[i]) { t.legs[i].elOff = !t.legs[i].elOff; save(); render(); } return; }
}, true);
document.addEventListener("input", e => { if (e.target.id === "mkQ") { MKTF.q = e.target.value; const pos = e.target.selectionStart; rMkt(); const q = $("mkQ"); q.focus(); q.setSelectionRange(pos, pos); } });
document.addEventListener("change", e => { if (e.target.id === "mkMax") { MKTF.max = +e.target.value; rMkt(); } });

// =====================================================================
// 0.08: the aircraft form shows the chosen type's figures and updates them when the type changes;
// adjust any figure to match your own aircraft
// =====================================================================
const PF = [["cKt", "kt"], ["cRange", "range"], ["cSeats", "seats"], ["cRw", "to"], ["cLd", "ld"], ["cBurn", "burn"], ["cRate", "rate"]];
const pfOf = T => { const P = perf(T); return {kt: P.kt, range: P.range, seats: P.seats, to: P.to, ld: P.ld, burn: P.burn, rate: P.rate}; };
acForm = (f => function (A) { f.apply(this, arguments); A = A || {}; const box = $("fCustom"), sel = $("fType"); if (!box || !sel || $("fPfHead")) return;
  const C = A.custom || {}, base = C.base && TYPES.find(t => t.name === C.base);
  if (base) { sel.value = base.name; }
  if ($("fPerf")) $("fPerf").style.display = "none";
  box.hidden = false; box.style.gridTemplateColumns = "repeat(auto-fit,minmax(128px,1fr))"; box.insertAdjacentHTML("beforebegin", `<div class="row" id="fPfHead" style="margin:4px 0 -2px"><b style="font-size:13px">Performance</b><span class="why" id="fPfNote"></span><span class="sp"></span><button class="ghost" id="fPfReset" type="button" hidden style="padding:4px 10px;font-size:12px">Use the standard figures</button></div>`);
  const nameL = $("cName").closest("label"), icaoL = $("cIcao").closest("label"), cur = () => { const o = {}; PF.forEach(([id, k]) => o[k] = +$(id).value || 0); return o; };
  let edited = !!base;
  const fill = T => { const v = pfOf(T); PF.forEach(([id, k]) => { $(id).value = v[k]; }); };
  const note = () => { const ty = sel.value, T = TYPES.find(t => t.name === ty), custom = ty === "__custom"; nameL.style.display = icaoL.style.display = custom ? "" : "none";
    const diff = T && PF.some(([id, k]) => Math.round(+$(id).value || 0) !== Math.round(pfOf(T)[k]));
    $("fPfNote").textContent = custom ? "Enter your type's figures." : diff ? `Adjusted from the standard ${T.name}.` : `Standard figures for the ${T.name}. Change any of them to match your aircraft.`; $("fPfReset").hidden = custom || !diff; };
  if (!base && sel.value !== "__custom") { const T = TYPES.find(t => t.name === sel.value); if (T) fill(T); }
  if (base) PF.forEach(([id, k]) => { if (C[k] != null) $(id).value = C[k]; });
  sel.addEventListener("change", () => { box.hidden = false; const T = TYPES.find(t => t.name === sel.value); if (T) fill(T); else { $("cName").value = ""; $("cIcao").value = ""; } edited = false; note(); });
  PF.forEach(([id]) => $(id).addEventListener("input", () => { edited = true; note(); }));
  $("fPfReset").addEventListener("click", () => { const T = TYPES.find(t => t.name === sel.value); if (T) fill(T); edited = false; note(); });
  note(); })(acForm);
// a listed type with adjusted figures is saved as that type with your numbers
saveAc = (f => function (id) { const sel = $("fType"), T = sel && TYPES.find(t => t.name === sel.value); let over = null;
  if (T && $("cKt")) { const v = pfOf(T); if (PF.some(([i, k]) => Math.round(+$(i).value || 0) !== Math.round(v[k]))) { over = T.name; sel.insertAdjacentHTML("beforeend", `<option value="__custom" id="fTmpC"></option>`); sel.value = "__custom"; $("cName").value = T.name; $("cIcao").value = T.icao || ""; } }
  const reg = $("fReg").value.trim().toUpperCase(), n0 = ST.fleet.length; f.apply(this, arguments);
  const A = id ? ST.fleet.find(a => a.id === +id) : (ST.fleet.length > n0 ? ST.fleet.find(a => a.reg === reg) : null);
  if (A) { if (over && A.custom) A.custom.base = over; save(); render(); }
  else if (over && sel) { sel.value = over; const t = $("fTmpC"); if (t) t.remove(); } })(saveAc);

// =====================================================================
// 0.09: choose how long each flight should be; a searchable aircraft picker
// =====================================================================
// ---------- flight time per leg ----------
const FT = [[0, "Any flight time"], [40, "Under an hour"], [60, "About 1 hour"], [90, "About 1½ hours"], [120, "About 2 hours"], [180, "About 3 hours"], [240, "About 4 hours"], [300, "About 5 hours"], [360, "About 6 hours"], [480, "About 8 hours"], [600, "About 10 hours"], [720, "About 12 hours"]];
// the block time window for a choice: ±20% (at least ±15 minutes); "under an hour" means 25 to 60 minutes
const ftWin = m => m === 40 ? [25, 60] : [Math.round(m - Math.max(15, m * .2)), Math.round(m + Math.max(15, m * .2))];
const ftOK = (from, k, T) => { const m = +ST.set.ftime || 0; if (!m) return true; const b = blockMin(from, k, T), [lo, hi] = ftWin(m); return b >= lo && b <= hi; };
const ftMax = T => Math.round((T.range * .92 / T.kt * 60 + 22) / 5) * 5;   // the longest block time the type can fly in one go
destPick = (f => function (from, T, C, excl) { const m = +ST.set.ftime || 0; if (!m || (C && C.kind === "ferry")) return f.apply(this, arguments);
  for (let i = 0; i < 6; i++) { const ev = C.event; const r = f.apply(this, arguments); if (r && ftOK(from, r, T)) return r; if (!ev && C.event) { delete C.event; delete C.eventN; delete C.eventM; } }
  const ok = k => k !== from && !(excl || []).includes(k) && AP[k] && legOK(T, from, k) && ftOK(from, k, T);
  const cur = [...new Set([...Object.values(DEST).flat(), ...CAPS, ...CITY, ...evActive().flatMap(e => e.apts)])].filter(ok); if (cur.length && Math.random() < .7) return pick(cur);
  const [lo, hi] = ftWin(m), dLo = Math.max(40, (lo - 22) / 60 * T.kt), dHi = (hi - 22) / 60 * T.kt, fa = AP[from], dLat = dHi / 60 + 1;
  const big = Object.keys(AP).filter(k => { const a = AP[k]; if (!a || a.la == null || Math.abs(a.la - fa.la) > dLat) return false; const d = nm(from, k); return d >= dLo && d <= dHi && rwOf(k) >= 1800 && ok(k); }); if (big.length) return pick(big);
  const any = Object.keys(AP).filter(k => { const a = AP[k]; if (!a || a.la == null || Math.abs(a.la - fa.la) > dLat) return false; const d = nm(from, k); return d >= dLo && d <= dHi && ok(k); }); return any.length ? pick(any) : null; })(destPick);
genOffers = (f => function (n, A) { A = A || ac(); const m = +ST.set.ftime || 0; if (A && m && ftWin(m)[0] > ftMax(typeOf(A))) { if (n >= 2) setTimeout(() => toast(`A ${typeOf(A).name} can fly about ${hm(ftMax(typeOf(A)))} at most in one go. Choose a shorter flight time.`), 60); return 0; }
  const k = f.apply(this, arguments); if (!k && m && n >= 2) setTimeout(() => toast(`Nothing of about ${FT.find(x => x[0] === m)[1].replace(/^About /, "").replace(/^Under an hour$/, "under an hour")} from ${(A.loc || A.base)} right now. Try again, or choose another flight time.`), 80); return k; })(genOffers);
{ const sel = document.createElement("select"); sel.id = "ftSel"; sel.style.width = "auto"; sel.setAttribute("aria-label", "Flight time per leg"); const ls = $("legSel"); (ls || $("findBtn")).after(sel); if (!ls) $("findBtn").before(sel); }
function ftFill() { const s = $("ftSel"); if (!s) return; const A = ac(), mx = A ? ftMax(typeOf(A)) : 1e9, v = +ST.set.ftime || 0; s.innerHTML = FT.map(([k, l]) => `<option value="${k}" ${k === v ? "selected" : ""} ${k && ftWin(k)[0] > mx ? "disabled" : ""}>${l}${k && ftWin(k)[0] > mx ? " (too far)" : ""}</option>`).join(""); }
document.addEventListener("change", e => { if (e.target.id === "ftSel") { ST.set.ftime = +e.target.value || 0; save(); } });

// ---------- aircraft picker: search, groups, status ----------
document.head.insertAdjacentHTML("beforeend", `<style>
#acPick{display:inline-flex;align-items:center;gap:10px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:6px 12px 6px 8px;min-width:240px;max-width:340px;text-align:left;font-weight:500}
#acPick .ab{flex:none;width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:var(--navy);color:#fff;font:700 11px Barlow,Inter,sans-serif}
#acPick .tx{flex:1;min-width:0;line-height:1.2}#acPick .tx b{display:block;font-family:Barlow;font-size:15px}#acPick .tx small{display:block;color:var(--mute);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#acPick .cv{color:var(--mute)}
#acPop{position:fixed;z-index:48;width:min(440px,calc(100vw - 24px));max-height:min(560px,70vh);display:none;flex-direction:column;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:18px;box-shadow:0 24px 60px rgba(4,8,24,.35);overflow:hidden}
#acPop.on{display:flex}#acPop .hd{padding:12px;border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:8px}#acPop .ls{overflow:auto;padding:6px}
#acPop .gh{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mute);font-weight:700;padding:10px 10px 4px}
#acPop .it{display:flex;align-items:center;gap:10px;width:100%;background:transparent;color:var(--ink);padding:8px 10px;border-radius:10px;text-align:left;font-weight:500}
#acPop .it:hover,#acPop .it.kb{background:var(--fill)}#acPop .it.on{box-shadow:inset 3px 0 0 var(--gold)}#acPop .it b{font-family:Barlow;font-size:15px;min-width:78px}#acPop .it .m{flex:1;min-width:0;font-size:12.5px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#acPop .dot{width:8px;height:8px;border-radius:50%;flex:none}#acPop .seg{display:inline-flex;background:var(--fill);border-radius:10px;padding:2px}#acPop .seg button{background:transparent;color:var(--mute);padding:4px 10px;border-radius:8px;font-size:12px}#acPop .seg button.on{background:var(--card);color:var(--ink)}
</style>`);
{ const s = $("acSel"); s.style.display = "none"; s.insertAdjacentHTML("afterend", `<button id="acPick" type="button" aria-haspopup="listbox" aria-expanded="false" title="Choose an aircraft (Ctrl+K)"></button>`); document.body.insertAdjacentHTML("beforeend", `<div id="acPop" role="dialog" aria-label="Choose an aircraft"></div>`); }
let APQ = "", APK = 0;
const acStat = A => { if (mxDown(A)) return ["var(--red)", "Grounded"]; if (ST.trips.some(t => t.ac === A.id && t.homeRun && t.status === "booked")) return ["#9AA3BA", "Going home"]; const t = ST.trips.find(x => x.ac === A.id && ["booked", "flying"].includes(x.status)); if (t) return t.status === "flying" ? ["var(--gold)", "On a trip"] : ["#4C8DF6", "Booked"]; return ["var(--ok)", "Available"]; };
function acPickLabel() { const b = $("acPick"), A = ac(); if (!b) return; if (!A) { b.innerHTML = `<span class="tx"><b>No aircraft</b><small>Add one to start</small></span>`; return; } const T = typeOf(A), s = acStat(A);
  b.innerHTML = `<span class="ab">${esc(A.reg.replace(/[^A-Z0-9]/gi, "").slice(-3))}</span><span class="tx"><b>${esc(A.reg)}</b><small>${esc(T.name)} · at ${esc(A.loc || A.base)} · <span style="color:${s[0]}">${s[1]}</span></small></span>${ST.fleet.length > 1 ? `<span class="cv">▾</span>` : ""}`; }
function acPopRender() { const p = $("acPop"); if (!p.classList.contains("on")) return; const q = APQ.trim().toLowerCase(), g = ST.set.pickGroup || "op", cur = ac();
  const match = A => { if (!q) return true; const T = typeOf(A); return [A.reg, A.reg.replace(/-/g, ""), T.name, T.icao, A.company, A.loc, A.base, A.cs, A.nick].some(x => x && String(x).toLowerCase().includes(q)); };
  const L = ST.fleet.filter(match), key = A => g === "type" ? typeOf(A).name : g === "loc" ? `${A.loc || A.base} · ${(AP[A.loc || A.base] || {}).c || ""}` : g === "none" ? "" : ((A.company || "").trim() || "No operator set"), G = {};
  L.forEach(A => (G[key(A)] = G[key(A)] || []).push(A)); const keys = Object.keys(G).sort((a, b) => (/^No operator/.test(a) ? 1 : 0) - (/^No operator/.test(b) ? 1 : 0) || a.localeCompare(b)); let idx = 0; APK = Math.min(APK, Math.max(0, L.length - 1));
  p.querySelector(".ls").innerHTML = keys.map(k => `${k ? `<div class="gh">${esc(k)} · ${G[k].length}</div>` : ""}${G[k].sort((a, b) => a.reg.localeCompare(b.reg)).map(A => { const T = typeOf(A), s = acStat(A), i = idx++; return `<button class="it ${A === cur ? "on" : ""} ${i === APK ? "kb" : ""}" data-pickac="${A.id}" data-i="${i}" role="option" aria-selected="${A === cur}"><span class="dot" style="background:${s[0]}" title="${s[1]}"></span><b>${esc(A.reg)}</b><span class="m">${esc(T.name)} · ${esc(A.loc || A.base)}${A.company && g !== "op" ? " · " + esc(A.company) : ""}</span><span class="why">${s[1]}</span></button>`; }).join("")}`).join("") || `<p class="why" style="padding:12px">No aircraft match "${esc(APQ)}".</p>`;
  p.querySelector(".cnt").textContent = `${L.length} of ${ST.fleet.length}`; const kb = p.querySelector(".it.kb"); if (kb) kb.scrollIntoView({block: "nearest"}); }
function acPopOpen() { if (!ST.fleet.length) return acForm(); const p = $("acPop"), b = $("acPick"), r = b.getBoundingClientRect(); APQ = ""; APK = Math.max(0, 0);
  p.innerHTML = `<div class="hd"><input id="acQ" placeholder="Search registration, type, operator, airport or callsign" autocomplete="off" spellcheck="false"><div class="row" style="gap:8px"><span class="why">Group by</span><div class="seg">${[["op", "Operator"], ["type", "Type"], ["loc", "Location"], ["none", "None"]].map(([k, n]) => `<button data-pg="${k}" class="${(ST.set.pickGroup || "op") === k ? "on" : ""}">${n}</button>`).join("")}</div><span class="sp"></span><span class="why cnt"></span></div></div><div class="ls" role="listbox"></div>`;
  p.style.top = Math.min(r.bottom + 6, window.innerHeight - 200) + "px"; p.style.left = Math.max(12, Math.min(r.left, window.innerWidth - p.offsetWidth - 12 || r.left)) + "px"; p.classList.add("on"); b.setAttribute("aria-expanded", "true");
  const w = p.getBoundingClientRect().width; p.style.left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12)) + "px"; acPopRender(); $("acQ").focus(); }
function acPopClose() { const p = $("acPop"); if (!p.classList.contains("on")) return; p.classList.remove("on"); $("acPick").setAttribute("aria-expanded", "false"); }
function acChoose(id) { ST.sel = +id; save(); acPopClose(); render(); }
document.addEventListener("click", e => { const t = e.target;
  if (t.closest("#acPick")) { e.stopPropagation(); $("acPop").classList.contains("on") ? acPopClose() : acPopOpen(); return; }
  const it = t.closest("[data-pickac]"); if (it) { e.stopPropagation(); return acChoose(it.dataset.pickac); }
  const pg = t.closest("[data-pg]"); if (pg) { e.stopPropagation(); ST.set.pickGroup = pg.dataset.pg; save(); $("acPop").querySelectorAll("[data-pg]").forEach(x => x.classList.toggle("on", x === pg)); APK = 0; acPopRender(); return; }
  if (!t.closest("#acPop")) acPopClose(); }, true);
document.addEventListener("input", e => { if (e.target.id === "acQ") { APQ = e.target.value; APK = 0; acPopRender(); } });
document.addEventListener("keydown", e => { const p = $("acPop");
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && LOADED && !document.querySelector(".ov")) { e.preventDefault(); if (PAGE === "home") show("fleet"); setTimeout(acPopOpen, 30); return; }
  if (!p || !p.classList.contains("on")) return; const items = [...p.querySelectorAll("[data-pickac]")];
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); acPopClose(); return; }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); APK = Math.max(0, Math.min(items.length - 1, APK + (e.key === "ArrowDown" ? 1 : -1))); items.forEach((x, i) => x.classList.toggle("kb", i === APK)); if (items[APK]) items[APK].scrollIntoView({block: "nearest"}); return; }
  if (e.key === "Enter" && items[APK]) { e.preventDefault(); acChoose(items[APK].dataset.pickac); } }, true);
window.addEventListener("resize", acPopClose);
{ const _r = render; render = function () { _r.apply(this, arguments); try { acPickLabel(); ftFill(); } catch (e) {} }; }
{ const m = document.querySelector("main"); if (m) m.addEventListener("scroll", acPopClose); }

// =====================================================================
// 0.10: a passenger list and a detailed brief for every request; the type lists in A–Z order by manufacturer
// =====================================================================
const FNM = ["James", "Henry", "Alexander", "Lucas", "Daniel", "Marcus", "Rafael", "Kenji", "Matteo", "Omar", "Sebastian", "Tomás", "Hugo", "Nikolai", "Andrés", "William", "Oliver", "Thomas", "Edward", "George", "Arjun", "Luca", "Felix", "Samuel", "Jonas", "Pierre", "Ahmed", "Hiroshi", "Diego", "Charles", "Benedict", "Rory", "Theo", "Karim", "Lars"];
const FNF = ["Olivia", "Sophia", "Charlotte", "Amelia", "Isabella", "Elena", "Chloé", "Aisha", "Ingrid", "Priya", "Natalia", "Freya", "Leila", "Grace", "Mei", "Emily", "Harriet", "Camille", "Sofia", "Anna", "Yasmin", "Clara", "Lucia", "Hannah", "Zara", "Beatrice", "Inès", "Maya", "Astrid", "Nadia", "Victoria", "Imogen", "Margaux"];
const SN2 = SN.concat(["Carrington", "Okonkwo", "Bianchi", "Fernández", "Lindström", "Petrov", "Takahashi", "Grant", "Mercer", "Achterberg", "Dubois", "Kowalski", "Rahman", "Silva", "O'Neill", "Weber", "Costa", "Harrington", "Vasquez", "Ellison"]);
const sexOf = f => FNF.includes(f) ? "f" : FNM.includes(f) ? "m" : null;
// a seeded random source, so a returning client or minister keeps the same name and age
const srand = str => { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const rp = (a, rnd) => a[Math.floor((rnd || Math.random)() * a.length)], rint = (lo, hi, rnd) => lo + Math.floor((rnd || Math.random)() * (hi - lo + 1));
// Mr for men, Master for boys; Miss for girls and some young women, Mrs when married (travelling with a spouse), otherwise Ms; now and then Dr
function titleFor(sex, age, married, rnd) { rnd = rnd || Math.random; if (age < 16) return sex === "m" ? "Master" : "Miss"; if (age >= 30 && rnd() < .07) return "Dr"; if (sex === "m") return "Mr"; if (married) return "Mrs"; return age < 28 && rnd() < .6 ? "Miss" : "Ms"; }
function person(o) { const rnd = o.rnd || Math.random, sex = o.sex || (rnd() < .5 ? "m" : "f"), f = o.f || rp(sex === "m" ? FNM : FNF, rnd), l = o.l || rp(SN2, rnd), age = o.age || rint(o.a || 25, o.b || 65, rnd);
  return {t: o.t || titleFor(sex, age, o.married, rnd), f, l: sex === "m" ? l.replace(/ova$/, "ov") : l, age, sex, role: o.role || "", note: o.note || ""}; }
const pName = p => `${p.t} ${p.f} ${p.l}`;
// charter clients get a first name that matches their title
clientMake = (f => function () { const C = f.apply(this, arguments); try { const sex = Math.random() < .5 ? "m" : "f", age = rint(32, 70); const p = person({sex, age, married: sex === "f" && Math.random() < .5}); C.name = pName(p); } catch (e) {} return C; })(clientMake);
const DIET = ["vegetarian", "vegan", "gluten-free", "nut allergy", "halal", "kosher", "no shellfish", "dairy-free", "diabetic"];
const MENU = {morning: ["a hot breakfast: eggs Benedict, smoked salmon, fresh fruit and pastries", "a continental breakfast with fresh juice and good coffee", "bircher muesli, berries, yoghurt and croissants"], day: ["a cold lunch: lobster salad, sushi selection and cheeses", "sandwiches, a mezze platter and fruit", "a hot lunch: grilled sea bass with seasonal vegetables"], evening: ["a three-course dinner with a wine pairing", "canapés and champagne, then a light supper", "a tasting menu from a local restaurant"]};
function leadFromName(C, rnd) { const m = /^(Mr|Mrs|Ms|Miss|Dr|Master)\s+(\S+)\s+(.+)$/.exec(C.name || ""); if (!m) return null; const sex = m[1] === "Mr" || m[1] === "Master" ? "m" : m[1] === "Dr" ? (sexOf(m[2]) || "m") : "f"; return person({t: m[1], f: m[2], l: m[3], sex, age: rint(32, 70, srand(C.name)), rnd}); }
function manifest(t) { const C = t.client, n = Math.max(1, C.pax || 1), seed = srand((C.key || C.name) + "|lead"), L = [], used = new Set(), add = p => { used.add(p.f + p.l); L.push(p); }, op = C.op || "charter";
  const fresh = o => { let p; for (let i = 0; i < 8; i++) { p = person(o); if (!used.has(p.f + p.l)) break; } return p; };
  if (op === "gov" || C.kind === "gov") { const role = C.name.replace(/^The /, "").replace(/^A /, ""), dele = /delegation/i.test(role), royal = /Royal/i.test(role);
    if (dele) { for (let i = 0; i < Math.min(n, 3 + R(4)); i++) add(fresh({a: 38, b: 70, role: i ? "Member of Parliament" : "Delegation leader, Member of Parliament"})); }
    else add(person({rnd: seed, a: 45, b: 72, role: royal ? "Member of the Royal Family" : role.replace(/^Minister/, "Minister"), note: "Principal"}));
    const staff = royal ? ["Private Secretary", "Equerry", "Lady-in-waiting", "Press secretary", "Protection officer (armed)", "Protection officer (armed)", "Royal household staff"] : /Defence Staff/.test(role) ? ["Military assistant", "Staff officer", "Aide-de-camp", "Protection officer (armed)", "Communications officer", "Policy adviser"]
      : ["Principal Private Secretary", "Special adviser", "Press secretary", "Head of Protocol", "Protection officer (armed)", "Protection officer (armed)", "Interpreter", "Government doctor", "Senior official", "Senior official", "Diary secretary", "Official photographer", "Protection officer (armed)", "Policy adviser"];
    for (let i = 0; L.length < n; i++) add(fresh({a: 26, b: 60, role: staff[i % staff.length] + (i >= staff.length ? " (support)" : "")})); }
  else if (op === "sport" || C.kind === "sport") { const st = ["Team manager", "Head coach", "Assistant coach", "Team doctor", "Physiotherapist", "Kit manager", "Media officer"], pos = ["Goalkeeper", "Defender", "Defender", "Defender", "Midfielder", "Midfielder", "Midfielder", "Forward", "Forward"]; const sx = Math.random() < .25 ? "f" : "m";
    st.slice(0, Math.min(n, n > 10 ? 7 : 3)).forEach(r => add(fresh({a: 32, b: 62, role: r}))); for (let i = 0; L.length < n; i++) add(fresh({sex: sx, a: 18, b: 34, role: `Player · ${pos[i % pos.length]}${i === 0 ? " (captain)" : ""}`})); }
  else if (op === "tour" || C.kind === "tour") { add(person({rnd: seed, a: 22, b: 55, role: "Artist", note: `performing as ${C.name}`})); const r = ["Tour manager", "Personal assistant", "Security", "Guitarist", "Drummer", "Bassist", "Keyboards", "Backing vocalist", "Sound engineer", "Lighting designer", "Stylist", "Photographer", "Publicist", "Security"];
    for (let i = 0; L.length < n; i++) add(fresh({a: 23, b: 55, role: r[i % r.length]})); }
  else if (op === "corporate" || C.kind === "business" || (C.kind === "event" && C.company)) { const lr = (/^The (CEO|CFO|Chair|COO|founder|sales director)/i.exec(C.name) || [])[1], lead = leadFromName(C) || person({rnd: seed, a: 40, b: 68});
    lead.role = lr ? ({CEO: "Chief Executive Officer", CFO: "Chief Financial Officer", COO: "Chief Operating Officer", Chair: "Chair", founder: "Founder", "sales director": "Sales Director"}[lr] || lr) : rp(["Chief Executive Officer", "Managing Director", "Founder", "Senior Partner", "Chair", "Head of M&A"]); add(lead);
    const r = ["Chief Financial Officer", "General Counsel", "Head of Strategy", "Executive Assistant", "Investor Relations Director", "Chief of Staff", "Board member", "Head of Communications", "Senior Analyst", "Security adviser", "Board member", "Associate"]; for (let i = 0; L.length < n; i++) add(fresh({a: 27, b: 62, role: r[i % r.length]})); }
  else { // families, friends and owners
    const fam_ = /^(?:The\s+)?([A-Z][\w'-]+(?:\s[A-Z][\w'-]+)?)\s+family$/i.exec((C.name || "").trim()), lead = (op === "private" ? (leadFromName(C) || person({rnd: seed, a: 45, b: 72, l: fam_ ? fam_[1] : undefined, role: "Owner"})) : leadFromName(C) || person({a: 34, b: 70})); if (op === "private") lead.role = "Owner"; if (!lead.role) lead.role = "Lead passenger"; add(lead);
    const fam = C.kind === "event" ? Math.random() < .4 : Math.random() < .8;
    if (fam && L.length < n) { const sp = person({sex: lead.sex === "m" ? (Math.random() < .93 ? "f" : "m") : (Math.random() < .93 ? "m" : "f"), l: lead.l, a: Math.max(25, lead.age - 8), b: lead.age + 4, married: true, role: "Spouse"}); if (lead.sex === "f" && lead.t === "Ms" && sp.sex === "m") lead.t = "Mrs"; add(sp);
      const kids = Math.min(n - L.length, lead.age < 58 ? R(4) : 0); for (let i = 0; i < kids; i++) { const s = Math.random() < .5 ? "m" : "f"; add(person({sex: s, l: lead.l, age: rint(3, Math.min(19, lead.age - 22)), role: s === "m" ? "Son" : "Daughter"})); }
      if (kids && L.length < n && Math.random() < .5) add(fresh({sex: "f", a: 21, b: 45, role: "Nanny"})); }
    for (let i = 0; L.length < n; i++) add(fresh({a: Math.max(21, lead.age - 12), b: lead.age + 10, role: C.kind === "event" ? "Guest" : rp(["Friend", "Friend", "Family friend", "Guest"])})); }
  // a few dietary needs and notes
  L.forEach(p => { if (Math.random() < .14) p.diet = rp(DIET); if (p.age < 12 && Math.random() < .5) p.note = p.note || "child seat"; });
  return L.slice(0, n); }
const cityOf = k => (AP[k] && AP[k].c) || k;
function briefFor(t) { const C = t.client, op = C.op || "charter", L = t.legs.filter(x => !x.pos), first = L[0] || t.legs[0], last = t.legs[t.legs.length - 1], dest = first.b, P = C.pl || [], out = [], hr = hourIn(first.dep, first.a);
  const why = {business: `${C.purpose} in ${cityOf(dest)}${C.company ? ` for ${C.company}` : ""}. ${rp(["Meetings start an hour after landing", "A working lunch is booked near the airport", "They need to be back the same evening if the schedule allows", "Documents to review on board"])}.`,
    leisure: `${C.purpose} in ${cityOf(dest)}: ${rp(["a villa in the hills above the town", "a suite at the best hotel in town", "a private estate with a chef", "friends' house on the coast"])}.`, ski: `${C.purpose}: ${rp(["a catered chalet", "a ski-in, ski-out hotel", "a private chalet with a chef and driver"])} near ${cityOf(dest)}.`,
    beach: `${C.purpose} near ${cityOf(dest)}: ${rp(["a yacht waiting in the harbour", "a beach villa for the week", "a boutique hotel on the water"])}.`, event: `${C.purpose}${C.event ? "" : ` near ${cityOf(dest)}`}. ${rp(["Hospitality tickets are booked", "They're guests of a sponsor", "A table is booked for the evening"])}.`,
    gov: `${C.purpose[0].toUpperCase() + C.purpose.slice(1)} in ${cityOf(dest)}. Diplomatic clearance and landing permission requested; a protocol officer meets the aircraft.`, sport: `${C.purpose[0].toUpperCase() + C.purpose.slice(1)} in ${cityOf(dest)}. The squad trains on arrival; the return is straight after the match.`,
    tour: `${C.purpose[0].toUpperCase() + C.purpose.slice(1)} in ${cityOf(dest)}. Soundcheck in the afternoon, show at 20:00; the next city the following day.`}[C.kind] || `${C.purpose} in ${cityOf(dest)}.`;
  out.push(["Purpose", why[0].toUpperCase() + why.slice(1)]);
  out.push(["Ground transport", op === "gov" ? "Motorcade at the aircraft steps; police escort arranged by the host government." : op === "sport" ? "Team coach airside at both ends." : op === "tour" ? "Two cars and a van for the equipment, airside." : /LFMN|LFMD/.test(dest) ? "Helicopter transfer to Monaco, or a car to the steps." : C.kind === "ski" ? "4x4 transfer to the resort, about an hour." : `${P.length > 4 ? "Two cars" : "A car"} to the steps; driver holds a name board for ${P[0] ? pName(P[0]) : C.name}.`]);
  const bags = P.reduce((a, p) => a + (p.age < 12 ? 1 : 1 + R(2)), 0), xtra = C.kind === "ski" ? `, ${Math.max(1, P.filter(p => p.age >= 8).length)} pairs of skis and boot bags` : op === "sport" ? ", about 600 kg of kit and medical equipment" : op === "tour" ? ", instruments and flight cases (about 450 kg)" : /golf/i.test(C.purpose || "") ? `, ${Math.max(1, Math.round(P.length / 2))} golf bags` : "";
  out.push(["Baggage", `${bags} bags${xtra}.`]);
  const meal = hr < 10 ? "morning" : hr < 17 ? "day" : "evening", diets = P.filter(p => p.diet).map(p => `${p.diet} (${p.f} ${p.l})`); out.push(["Catering", `${rp(MENU[meal])}${diets.length ? `. Dietary: ${diets.join(", ")}` : ""}${P.some(p => p.age < 12) ? ". Children's meals for the younger passengers" : ""}.`]);
  if (C.req) out.push(["Special request", C.req[0].toUpperCase() + C.req.slice(1) + "."]);
  const sec = P.filter(p => /armed/.test(p.role)).length; if (sec) out.push(["Security", `${sec} armed protection officer${sec > 1 ? "s" : ""} on board: firearms carriage approved by both states. Passenger list not shared with handling agents.`]);
  else if (C.vip) out.push(["Discretion", "High-profile client: no names to the handling agent, use the private terminal, no photographs."]);
  if (t.legs.length > 1 && L.length > 1) out.push(["Schedule", L.map((x, i) => `${x.a}→${x.b} ${dLocal(x.dep, tzOf(x.a))} ${tLocal(x.dep, tzOf(x.a))}`).join(" · ") + "."]);
  const pa = P.find(p => /Assistant|assistant|Private Secretary|Tour manager|Team manager|Chief of Staff|Delegation leader/.test(p.role)); out.push(["Contact", pa ? `${pName(pa)}, ${pa.role}` : `${P[0] ? pName(P[0]) : C.name} directly`]);
  return out; }
makeTrip = (f => function (A) { const t = f.apply(this, arguments); if (!t || !t.client || t.client.kind === "ferry") return t; try { t.client.pl = manifest(t); t.client.brief = briefFor(t); const p0 = t.client.pl[0]; if (p0 && (t.client.op === "gov" || t.client.kind === "gov")) t.client.leadName = pName(p0); } catch (e) { console.error(e); } return t; })(makeTrip);
document.head.insertAdjacentHTML("beforeend", `<style>.mfst{margin-top:10px;border:1px solid var(--line);border-radius:14px;padding:0 14px}.mfst summary{cursor:pointer;padding:10px 0;font-weight:600;list-style:none;display:flex;gap:8px;align-items:center}.mfst summary::-webkit-details-marker{display:none}.mfst summary::before{content:"▸";color:var(--mute);transition:transform .2s}.mfst[open] summary::before{transform:rotate(90deg)}
.mfst .mg{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;padding-bottom:12px}@media(max-width:900px){.mfst .mg{grid-template-columns:1fr}}.mfst td,.mfst th{padding:5px 6px;font-size:13px}.mfst dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:6px 12px;font-size:13px}.mfst dt{color:var(--mute);font-weight:600}.mfst dd{margin:0}</style>`);
legsTable = (f => function (t) { let h = f.apply(this, arguments); try { const C = t.client; if (!C || !C.pl || !C.pl.length) return h;
  const sum = `${C.pl.length} passenger${C.pl.length > 1 ? "s" : ""}${C.leadName ? ` · ${esc(C.leadName)}` : ` · lead ${esc(pName(C.pl[0]))}${C.pl[0].role && C.pl[0].role !== "Lead passenger" ? `, ${esc(C.pl[0].role)}` : ""}`}`;
  h += `<details class="mfst"><summary>Passengers and trip brief <span class="why" style="font-weight:500">${sum}</span></summary><div class="mg"><div class="scroll"><table><thead><tr><th>#</th><th>Name</th><th class="n">Age</th><th>Role</th><th>Notes</th></tr></thead><tbody>${C.pl.map((p, i) => `<tr><td class="why">${i + 1}</td><td><b>${esc(pName(p))}</b></td><td class="n">${p.age}</td><td>${esc(p.role)}</td><td class="why">${esc([p.note, p.diet].filter(Boolean).join(" · "))}</td></tr>`).join("")}</tbody></table></div>
    <dl>${(C.brief || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></div></details>`; } catch (e) {} return h; })(legsTable);
// ---------- the type lists in A–Z order, grouped by manufacturer ----------
const MAKER = n => /^King Air/.test(n) ? "Beechcraft" : /^HondaJet/.test(n) ? "Honda" : n.split(" ")[0];
const typeSorted = () => TYPES.filter(t => t.rate).slice().sort((a, b) => MAKER(a.name).localeCompare(MAKER(b.name)) || a.name.localeCompare(b.name, "en", {numeric: true}));
function typeOptions(sel) { const G = {}; typeSorted().forEach(t => (G[MAKER(t.name)] = G[MAKER(t.name)] || []).push(t)); return Object.entries(G).map(([m, L]) => `<optgroup label="${esc(m)}">${L.map(t => `<option value="${esc(t.name)}" ${t.name === sel ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</optgroup>`).join(""); }
acForm = (f => function () { f.apply(this, arguments); try { const s = $("fType"); if (!s || s.dataset.sorted) return; const v = s.value; s.innerHTML = typeOptions(v) + `<option value="__custom" ${v === "__custom" ? "selected" : ""}>Another type (enter its numbers)</option>`; s.value = v; s.dataset.sorted = 1; } catch (e) {} })(acForm);
rMkt = (f => function () { f.apply(this, arguments); try { const s = $("mkNew"); if (s) { const v = s.value; s.innerHTML = typeOptions(v); s.value = v; s.dispatchEvent(new Event("change")); } } catch (e) {} })(rMkt);

// =====================================================================
// 0.11: live map: your X-Plane aircraft, its track and planned route, the flight's numbers, the fleet and bookings
// =====================================================================
DR.hdg = "sim/flightmodel/position/true_psi";
XP.trail = []; XP.trailLeg = null;
const toRad = d => d * Math.PI / 180, toDeg = r => r * 180 / Math.PI;
function gcPts(a, b, n) { const [la1, lo1, la2, lo2] = [a[0], a[1], b[0], b[1]].map(toRad), d = 2 * Math.asin(Math.sqrt(Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2)); if (d < 1e-6) return [a, b]; const out = [];
  for (let i = 0; i <= n; i++) { const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d), x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2), y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2), z = A * Math.sin(la1) + B * Math.sin(la2); out.push([toDeg(Math.atan2(z, Math.hypot(x, y))), toDeg(Math.atan2(y, x))]); }
  for (let i = 1; i < out.length; i++) { while (out[i][1] - out[i - 1][1] > 180) out[i][1] -= 360; while (out[i][1] - out[i - 1][1] < -180) out[i][1] += 360; } return out; }
const brg = (la1, lo1, la2, lo2) => { const p1 = toRad(la1), p2 = toRad(la2), dl = toRad(lo2 - lo1); return (toDeg(Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl))) + 360) % 360; };
// the track: a point every few seconds while X-Plane is connected and moving
xpTick = (f => function () { const r = f.apply(this, arguments); try { const v = XP.v, now = Date.now(); if (v.lat == null) return r; const legKey = XP.leg ? `${XP.leg.tid}:${XP.leg.i}` : null;
  if (legKey !== XP.trailLeg) { if (legKey) XP.trail = []; XP.trailLeg = legKey; if (PAGE === "live") setTimeout(liveStatic, 0); }
  const kt = (v.gs || 0) * 1.943844, last = XP.trail[XP.trail.length - 1];
  if (kt > 2 && (!last || now - last[3] > 4000)) { if (last) XP.trk = brg(last[0], last[1], v.lat, v.lon); XP.trail.push([v.lat, v.lon, v.alt || 0, now]); if (XP.trail.length > 4000) XP.trail.splice(0, 500); }
  if (PAGE === "live" && now - (XP.liveT || 0) > 1000) { XP.liveT = now; liveUpdate(); } } catch (e) {} return r; })(xpTick);
let LM = null, LML = {}, LFOLLOW = true, LFIT = false;
const planeSVG = (c, s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="M10.2 21 12 19.6l1.8 1.4v-1.6L12.9 18v-4.6l7.6 2.4v-1.7l-7.6-4.8V4.6a.9.9 0 0 0-1.8 0v4.7L3.5 14.1v1.7l7.6-2.4V18l-.9 1.4z" fill="${c}" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
const liveLeg = () => { if (XP.leg) { const t = byTrip(XP.leg.tid); if (t) return {t, i: XP.leg.i, L: t.legs[XP.leg.i], live: true}; } const n = nextLeg(); return n ? {t: n.t, i: n.i, L: n.L, live: false} : null; };
function rLive() { const p = $("pane-live"); if (!p) return;
  if (!$("liveMap")) { p.innerHTML = `<div class="lmw"><div id="liveMap"></div><div class="lmside"><div class="card" id="lmFlight"></div><div class="card"><div class="row"><h2 style="font-size:16px;margin:0">Fleet</h2><span class="sp"></span><label class="lmck"><input type="checkbox" id="lmShowBk" checked> Booked flights</label></div><div id="lmFleet"></div></div></div>
      <div class="lmbar"><button class="ghost" id="lmFollow"></button><button class="ghost" id="lmFit">Whole flight</button><button class="ghost" id="lmAll">Whole fleet</button></div></div>`;
    if (LM) { try { LM.remove(); } catch (e) {} LM = null; } }
  if (!LM && typeof L !== "undefined") { LM = L.map("liveMap", {worldCopyJump: true, zoomControl: true}).setView([50, 0], 4); LML = {}; liveTiles(); LML.fleet = L.layerGroup().addTo(LM); LML.bk = L.layerGroup().addTo(LM); LML.route = L.layerGroup().addTo(LM);
    LML.trail = L.polyline([], {color: "#D9A441", weight: 3.5, opacity: .95}).addTo(LM); LM.on("dragstart", () => { if (LFOLLOW) { LFOLLOW = false; liveBtns(); } }); LFIT = true; }
  setTimeout(() => { if (LM) LM.invalidateSize(); }, 60); liveStatic(); liveUpdate(); liveBtns(); }
function liveTiles() { const dark = document.documentElement.dataset.theme === "dark", key = dark ? "d" : "l"; if (LML.tk === key) return; if (LML.tiles) LM.removeLayer(LML.tiles); LML.tk = key; let fails = 0;
  const t = L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${dark ? "Dark" : "Light"}_Gray_Base/MapServer/tile/{z}/{y}/{x}`, {maxZoom: 16, attribution: "Esri"});
  t.on("tileerror", () => { if (++fails === 4 && LML.tiles === t) { LM.removeLayer(t); LML.tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom: 18, attribution: "© OpenStreetMap"}).addTo(LM); } }); LML.tiles = t.addTo(LM); }
const aptMark = (k, c, big) => { const a = AP[k]; return L.marker([a.la, a.lo], {icon: L.divIcon({className: "lmapt", html: `<span style="--c:${c}" class="${big ? "big" : ""}">${k}</span>`, iconSize: null})}).bindTooltip(`${k} · ${esc(a.n)}, ${esc(where(k))}`); };
function liveStatic() { if (!LM) return; liveTiles(); LML.fleet.clearLayers(); LML.bk.clearLayers(); LML.route.clearLayers(); const ll = liveLeg(), showBk = !$("lmShowBk") || $("lmShowBk").checked;
  // other aircraft where they are parked
  ST.fleet.forEach(A => { const k = A.loc || A.base, a = AP[k]; if (!a || (ll && ll.live && ll.t.ac === A.id)) return; const s = acStat(A);
    L.marker([a.la, a.lo], {icon: L.divIcon({className: "lmac", html: `<div class="lmacb"><i style="background:${s[0]}"></i>${esc(A.reg)}</div>`, iconSize: null, iconAnchor: [0, 0]})}).bindTooltip(`${esc(A.reg)} · ${esc(typeOf(A).name)} · ${s[1]} at ${k}`).on("click", () => { ST.sel = A.id; save(); render(); }).addTo(LML.fleet); });
  // booked flights, dashed
  if (showBk) ST.trips.filter(t => ["booked", "flying"].includes(t.status)).forEach(t => t.legs.forEach((x, i) => { if (x.done || (ll && ll.t === t && ll.i === i)) return; const a = AP[x.a], b = AP[x.b]; if (!a || !b) return;
    L.polyline(gcPts([a.la, a.lo], [b.la, b.lo], 48), {color: x.pos ? "#9AA3BA" : "#4C8DF6", weight: 2, opacity: .7, dashArray: "6 7"}).bindTooltip(`${esc(x.cs)} ${x.a}→${x.b} · ${esc(t.reg)} · ${dLocal(x.dep, tzOf(x.a))} ${tLocal(x.dep, tzOf(x.a))}${x.pos ? " · positioning" : ""}`).addTo(LML.bk); }));
  // the current or next leg
  if (ll && AP[ll.L.a] && AP[ll.L.b]) { const a = AP[ll.L.a], b = AP[ll.L.b], gc = gcPts([a.la, a.lo], [b.la, b.lo], 96); L.polyline(gc, {color: "#141E3C", weight: 6, opacity: .25}).addTo(LML.route); L.polyline(gc, {color: ll.live ? "#B08A45" : "#4C8DF6", weight: 2.5, opacity: .9, dashArray: ll.live ? null : "8 6"}).addTo(LML.route);
    aptMark(ll.L.a, "#141E3C", true).addTo(LML.route); aptMark(ll.L.b, "#B08A45", true).addTo(LML.route); if (ll.L.divFrom && AP[ll.L.divFrom]) aptMark(ll.L.divFrom, "#D7262E").addTo(LML.route); LML.gc = gc; } else LML.gc = null;
  // the fleet list beside the map
  const fl = $("lmFleet"); if (fl) fl.innerHTML = ST.fleet.slice().sort((x, y) => x.reg.localeCompare(y.reg)).map(A => { const s = acStat(A), k = A.loc || A.base; return `<button class="lmrow ${A === ac() ? "on" : ""}" data-lmac="${A.id}"><i style="background:${s[0]}"></i><b>${esc(A.reg)}</b><span>${esc(typeOf(A).name)}</span><span class="why">${k}</span></button>`; }).join("") || `<p class="why">No aircraft yet.</p>`;
  if (LFIT) { LFIT = false; liveFit(); } }
function liveFit(all) { if (!LM) return; const pts = []; const ll = liveLeg();
  if (!all && ll && AP[ll.L.a] && AP[ll.L.b]) { pts.push([AP[ll.L.a].la, AP[ll.L.a].lo], [AP[ll.L.b].la, AP[ll.L.b].lo]); if (XP.ok && XP.v.lat != null) pts.push([XP.v.lat, XP.v.lon]); (LML.gc || []).forEach(p => pts.push(p)); }
  else ST.fleet.forEach(A => { const a = AP[A.loc || A.base]; if (a) pts.push([a.la, a.lo]); });
  if (XP.ok && XP.v.lat != null && !pts.length) pts.push([XP.v.lat, XP.v.lon]);
  if (pts.length > 1) LM.fitBounds(pts, {padding: [40, 40], maxZoom: 9}); else if (pts.length) LM.setView(pts[0], 8); }
function liveBtns() { const b = $("lmFollow"); if (b) { b.textContent = LFOLLOW && XP.ok ? "Following the aircraft" : "Follow the aircraft"; b.className = LFOLLOW && XP.ok ? "gold" : "ghost"; b.disabled = !XP.ok; } }
function liveUpdate() { if (!LM || !$("liveMap")) return; const v = XP.v, on = XP.ok && v.lat != null, ll = liveLeg(), box = $("lmFlight");
  if (on) { const hdg = v.hdg != null ? +v.hdg : (XP.trk || 0), ic = L.divIcon({className: "lmme", html: `<div style="transform:rotate(${hdg}deg)">${planeSVG("#B08A45", 34)}</div>`, iconSize: [34, 34], iconAnchor: [17, 17]});
    if (!LML.me) LML.me = L.marker([v.lat, v.lon], {icon: ic, zIndexOffset: 1000}).addTo(LM); else { LML.me.setLatLng([v.lat, v.lon]); LML.me.setIcon(ic); }
    LML.trail.setLatLngs(XP.trail.map(p => [p[0], p[1]]).concat([[v.lat, v.lon]])); if (LFOLLOW) LM.panTo([v.lat, v.lon], {animate: true, duration: .8}); }
  else if (LML.me) { LM.removeLayer(LML.me); LML.me = null; }
  if (!box) return; const kt = (v.gs || 0) * 1.943844, alt = Math.round((v.alt || 0) * 3.28084), phase = {parked: "Parked", taxi: "Taxiing", air: "Airborne", landed: "Landed", unknown: "Connected", off: "Off"}[XP.phase] || XP.phase;
  if (!ll && !on) { box.innerHTML = `<h2 style="font-size:16px">Live flight</h2><p class="why">No flight booked and X-Plane isn't connected. Accept a request, then fly it in X-Plane to see it here live.</p>`; return; }
  const L_ = ll && ll.L, dTo = on && L_ && AP[L_.b] ? nmTo(L_.b, v.lat, v.lon) : null, tot = L_ ? nm(L_.a, L_.b) : 0, prog = dTo != null && tot ? Math.max(0, Math.min(1, 1 - dTo / tot)) : 0, eta = dTo != null && kt > 60 ? Date.now() + dTo / kt * HOUR : null;
  const stat = (k, x) => `<div><small>${k}</small><b>${x}</b></div>`;
  box.innerHTML = `<div class="row" style="margin-bottom:6px"><h2 style="font-size:16px;margin:0">${ll && ll.live ? "Live flight" : on ? "X-Plane live" : "Next flight"}</h2><span class="sp"></span><span class="chip ${on ? "ok" : ""}">${on ? phase : "X-Plane off"}</span></div>
    ${L_ ? `<div class="lmroute"><div><b>${L_.a}</b><small>${esc(cityOf(L_.a))}</small></div><div class="lmmid"><span>${esc(L_.cs)} · ${esc(ll.t.reg)}</span><div class="bar"><i style="width:${(prog * 100).toFixed(1)}%"></i></div><span class="why">${fmtN(tot)} nm · ${hm(L_.blk)} planned</span></div><div style="text-align:right"><b>${L_.b}</b><small>${esc(cityOf(L_.b))}</small></div></div>` : ""}
    ${on ? `<div class="lmstats">${stat("Altitude", `${fmtN(alt)} ft`)}${stat("Ground speed", `${Math.round(kt)} kt`)}${stat("Vertical speed", `${v.vs != null ? (v.vs > 0 ? "+" : "") + fmtN(v.vs) : "–"} fpm`)}${stat("Heading", `${String(Math.round(v.hdg != null ? +v.hdg : (XP.trk || 0)) % 360).padStart(3, "0")}°`)}${dTo != null ? stat("To go", `${fmtN(dTo)} nm`) : ""}${eta ? stat("ETA", `${tLocal(eta, tzOf(L_.b))} local`) : ""}${v.fuel != null ? stat("Fuel", `${fmtN(v.fuel)} kg`) : ""}${XP.last ? stat("Last landing", `${XP.last.fpm} fpm`) : ""}</div>`
      : `<p class="why" style="margin:8px 0 0">${L_ ? `Departs ${dLocal(L_.dep, tzOf(L_.a))} ${tLocal(L_.dep, tzOf(L_.a))} local. ` : ""}Connect X-Plane (Settings) to see your aircraft move.</p>`}
    ${ll && ll.t.client && ll.t.client.pl ? `<p class="why" style="margin:8px 0 0">${ll.t.client.pl.length} on board · ${esc(ll.t.client.leadName || pName(ll.t.client.pl[0]))}</p>` : ""}`; liveBtns(); }
// page, icon and dock
PAGES.push(["live", "Live map"]); X06.live = () => rLive();
{ const m = document.querySelector("main"); if (!$("pane-live")) m.insertAdjacentHTML("beforeend", `<section class="pane" id="pane-live"></section>`); }
Object.assign(HI, {live: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/><circle cx="16.5" cy="10" r="1.6" fill="currentColor"/>'});
APPSH.splice(2, 0, ["live", "Live map", "live", "#2E9E8F", "nav"]); DOCK.splice(3, 0, "live");
document.head.insertAdjacentHTML("beforeend", `<style>
.lmw{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:14px;height:calc(100vh - 330px);min-height:300px}
#liveMap{border-radius:18px;height:100%;background:#dfe3ea;z-index:0}.lmside{overflow:auto;display:flex;flex-direction:column;gap:0;min-height:0}.lmside .card:last-child{margin-bottom:0}.lmside .card{margin-bottom:12px}
@media(max-width:1000px){.lmw{grid-template-columns:1fr;height:auto}#liveMap{height:calc(100vh - 380px);min-height:260px}}
.lmbar{position:absolute;left:12px;top:12px;margin-left:44px;z-index:500;display:flex;gap:8px}.lmbar button{box-shadow:0 2px 10px rgba(10,20,40,.2)}.lmbar .ghost{background:var(--card)}
.lmapt span{display:inline-block;transform:translate(-50%,-50%);background:var(--c);color:#fff;font:700 11px Barlow,Inter,sans-serif;padding:2px 6px;border-radius:7px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.25);white-space:nowrap}.lmapt span.big{font-size:12.5px;padding:3px 8px}
.lmacb{display:inline-flex;align-items:center;gap:5px;transform:translate(-50%,-50%);background:rgba(255,255,255,.92);color:#16203A;font:600 11px Inter,sans-serif;padding:2px 7px 2px 5px;border-radius:9px;box-shadow:0 1px 5px rgba(0,0,0,.25);white-space:nowrap;cursor:pointer}.lmacb i{width:8px;height:8px;border-radius:50%}
.lmme div{filter:drop-shadow(0 2px 3px rgba(0,0,0,.45));transition:transform .8s linear}
.lmroute{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;margin:6px 0 10px}.lmroute b{font-family:Barlow;font-size:22px;display:block}.lmroute small{color:var(--mute);font-size:11.5px}.lmmid{text-align:center;font-size:12.5px}.lmmid .bar{margin:4px 0}
.lmstats{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}.lmstats small{display:block;color:var(--mute);font-size:11.5px}.lmstats b{font-family:Barlow;font-size:19px}
.lmrow{display:flex;align-items:center;gap:8px;width:100%;background:transparent;color:var(--ink);padding:7px 6px;border-radius:9px;text-align:left;font-weight:500;font-size:13px}.lmrow:hover{background:var(--fill)}.lmrow.on{box-shadow:inset 3px 0 0 var(--gold)}.lmrow i{width:8px;height:8px;border-radius:50%;flex:none}.lmrow b{font-family:Barlow;min-width:70px}.lmrow span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lmrow .why{flex:none}
.lmck{flex-direction:row;align-items:center;gap:6px;color:var(--ink)}.lmck input{width:auto}
[data-theme=dark] #liveMap{background:#1b2236}
</style>`);
document.addEventListener("click", e => { const t = e.target;
  if (t.closest("#lmFollow")) { LFOLLOW = !LFOLLOW; liveBtns(); if (LFOLLOW) liveUpdate(); return; }
  if (t.closest("#lmFit")) { LFOLLOW = false; liveBtns(); liveFit(); return; } if (t.closest("#lmAll")) { LFOLLOW = false; liveBtns(); liveFit(true); return; }
  const r = t.closest("[data-lmac]"); if (r) { const A = ST.fleet.find(a => a.id === +r.dataset.lmac), a = A && AP[A.loc || A.base]; if (a && LM) { LFOLLOW = false; liveBtns(); LM.setView([a.la, a.lo], 8); } if (A) { ST.sel = A.id; save(); liveStatic(); acPickLabel(); } } });
document.addEventListener("change", e => { if (e.target.id === "lmShowBk") liveStatic(); });
// leaving the page keeps the map; coming back refreshes the routes and the fleet
show = (f => function (p) { if (p === "live") LFIT = !XP.ok; return f.apply(this, arguments); })(show);
// redraw when X-Plane connects or disconnects
xpPill = (f => function () { const r = f.apply(this, arguments); try { if (PAGE === "live" && XP._lmOk !== XP.ok) { XP._lmOk = XP.ok; liveStatic(); liveUpdate(); } } catch (e) {} return r; })(xpPill);

// =====================================================================
// 0.12: aircraft away from base go home when operations decide: on the next request, later the same day, in a few days or about a week
// =====================================================================
const busyAc = A => busyNow(A);
const away = A => A && A.base && (A.loc || A.base) !== A.base;
// next request home 30%, same day 25%, a few days 25%, about a week 20%
function homeRoll(A) { if (!away(A)) { A.home = null; return; } const now = Date.now(), x = Math.random();
  A.home = x < .3 ? {mode: "next", due: now + (2 + R(3)) * DAY, made: now} : x < .55 ? {mode: "day", due: now + (1.5 + Math.random() * 4.5) * HOUR, made: now} : x < .8 ? {mode: "days", due: now + (1 + Math.random() * 3) * DAY, made: now} : {mode: "week", due: now + (5 + Math.random() * 3) * DAY, made: now}; }
const homeTxt = A => { const h = A.home; if (!h || !away(A)) return ""; if (h.trip) return `Going home to ${A.base}: positioning flight booked`; if (h.mode === "next") return `Next request takes it home to ${A.base}`;
  return `Back to ${A.base} ${h.mode === "day" ? "later today" : `around ${dLocal(h.due, tzOf(A.loc || A.base))}`}`; };
// the positioning flight home (with a fuel stop if it's too far for one leg); it goes on sale as an empty leg
// the shortest chain of fuel stops (each stop costs the equivalent of 150 nm), using airports with 1,800 m or more of runway
function routeVia(T, from, to) { const K = Object.keys(AP).filter(k => (k === to || k === from || rwOf(k) >= 1800) && AP[k].la != null), n = K.length, la = new Float64Array(n), lo = new Float64Array(n), cl = new Float64Array(n), idx = {};
  K.forEach((k, i) => { idx[k] = i; la[i] = AP[k].la * Math.PI / 180; lo[i] = AP[k].lo * Math.PI / 180; cl[i] = Math.cos(la[i]); });
  const D = (i, j) => { const a = Math.sin((la[j] - la[i]) / 2) ** 2 + cl[i] * cl[j] * Math.sin((lo[j] - lo[i]) / 2) ** 2; return 6880.2 * Math.asin(Math.min(1, Math.sqrt(a))); };   // nm
  const s0 = idx[from], z = idx[to], R_ = T.range * .92, band = R_ / 60 * Math.PI / 180; if (s0 == null || z == null) return null;
  const h = i => { const d = D(i, z); return d + 150 * Math.max(0, Math.ceil(d / R_) - 1); }, g = new Float64Array(n).fill(1e12), prev = new Int32Array(n).fill(-1), closed = new Uint8Array(n), heap = [];
  const push = (f, i) => { heap.push([f, i]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
  g[s0] = 0; push(h(s0), s0); let it = 0;
  while (heap.length && it++ < 4000) { const [, u] = pop(); if (closed[u]) continue; closed[u] = 1; if (u === z) break;
    for (let k = 0; k < n; k++) { if (closed[k] || Math.abs(la[k] - la[u]) > band) continue; const e = D(u, k); if (e > R_ || e < 40) continue; const nd = g[u] + e + 150; if (nd >= g[k]) continue; if (!legOK(T, K[u], K[k])) continue; g[k] = nd; prev[k] = u; push(nd + h(k) - (k === z ? 0 : 0), k); } }
  if (prev[z] < 0) return null; const path = [z]; while (path[0] !== s0) path.unshift(prev[path[0]]); return path.length <= 10 ? path.map(i => K[i]) : null; }
function homeFerry(A) { const T = typeOf(A), from = A.loc || A.base, to = A.base; if (!AP[from] || !AP[to]) return null; let stops = [from, to];
  if (!legOK(T, from, to)) { stops = routeVia(T, from, to); if (!stops) return null; }
  let t = dayTime(Math.round((Date.now() + (60 + R(60)) * 60000) / 900000) * 900000, from); const legs = [];
  for (let i = 0; i < stops.length - 1; i++) { const a = stops[i], b = stops[i + 1], blk = blockMin(a, b, T); legs.push({a, b, dep: t, blk, pax: 0, pos: true, d: Math.round(nm(a, b)), fuel: Math.round(blk / 60 * T.burn * 1.08 + T.burn * .75), toReq: toReq(T, a, nm(a, b)), ldReq: ldReq(T, b), cs: nextCS(A, 1)[0]}); t += (blk + 45) * 60000; }
  const trip = {id: Date.now() + R(1e4), ac: A.id, reg: A.reg, type: T.name, client: {kind: "ferry", name: "Ember Aviation", company: null, purpose: `returning to base at ${to}`, pax: 0}, shape: "ferry", legs, quote: 0, made: Date.now(), status: "booked", ferry: true, homeRun: true};
  ST.trips.push(trip); A.home = Object.assign(A.home || {}, {trip: trip.id}); save();
  const L0 = legs[0]; toast(`Operations: ${A.reg} is going home. ${L0.cs} ${from} → ${to}${stops.length > 2 ? ` via ${stops.slice(1, -1).join(", ")}` : ""} departs ${tLocal(L0.dep, tzOf(from))} local, ${dLocal(L0.dep, tzOf(from))}.`);
  notify("Ember Aviation · positioning home", `${A.reg}: ${from} to ${to}, departs ${tLocal(L0.dep, tzOf(from))} local ${dLocal(L0.dep, tzOf(from))}.`); return trip; }
function homeTick() { if (!LOADED) return; const now = Date.now(); let ch = false;
  ST.fleet.forEach(A => { if (!away(A)) { if (A.home) { A.home = null; ch = true; } return; } if (busyAc(A)) return; if (typeof mxDown === "function" && mxDown(A)) return;
    if (!A.home) { homeRoll(A); ch = true; return; }
    if (A.home.trip) { if (!byTrip(A.home.trip) || !["booked", "flying"].includes(byTrip(A.home.trip).status)) { A.home.trip = null; homeRoll(A); ch = true; } return; }
    if (now >= A.home.due) { if (A.home.mode === "next") { A.home = {mode: "day", due: now + (1 + Math.random() * 3) * HOUR, made: now}; ch = true; return; } ST.offers = ST.offers.filter(o => o.ac !== A.id); if (homeFerry(A)) ch = true; else { A.home.due = now + DAY; ch = true; } } });
  if (ch) { save(); if (!document.querySelector(".ov") && ["fleet", "home", "trips", "live"].includes(PAGE)) render(); } }
setInterval(homeTick, 30000); setTimeout(homeTick, 4000);
// a finished trip that leaves the aircraft away from base starts a new plan
completeTrip = (f => function (tid) { const r = f.apply(this, arguments); try { const t = byTrip(tid), A = t && ST.fleet.find(a => a.id === t.ac); if (A && t.status === "done") { if (away(A)) homeRoll(A); else A.home = null; save(); } } catch (e) {} return r; })(completeTrip);
// "next request": the first new request for that aircraft is a one-way flight home with a client going that way
let HOMEFORCE = null;
destPick = (f => function (from, T, C, excl) { if (HOMEFORCE && HOMEFORCE !== from && legOK(T, from, HOMEFORCE) && (typeof ftOK !== "function" || ftOK(from, HOMEFORCE, T))) return HOMEFORCE; return f.apply(this, arguments); })(destPick);
genOffers = (f => function (n, A) { A = A || ac(); try { if (A && A.home && A.home.mode === "next" && !A.home.trip && away(A) && !(typeof mxDown === "function" && mxDown(A)) && !ST.offers.some(o => o.ac === A.id && o.homeward)) {
    const keep = ST.set.legs; ST.set.legs = 1; HOMEFORCE = A.base; let t = null; for (let i = 0; i < 8 && !t; i++) { const x = makeTrip(A); if (x && x.legs[x.legs.length - 1].b === A.base) t = x; } HOMEFORCE = null; ST.set.legs = keep;
    if (t) { t.homeward = true; ST.offers.unshift(t); save(); return 1 + f.call(this, Math.max(0, n - 1), A); } } } catch (e) { HOMEFORCE = null; } return f.apply(this, arguments); })(genOffers);
offerHTML = (f => function (o) { let h = f(o); try { if (o.homeward) h = h.replace('<div style="margin:10px 0">', `<div class="row" style="margin-top:8px"><span class="chip ok">Takes ${esc(o.reg)} home to ${esc((ST.fleet.find(a => a.id === o.ac) || {}).base || "")}</span></div><div style="margin:10px 0">`); } catch (e) {} return h; })(offerHTML);
// show the plan on the fleet cards, the Hangar-style status and the trip list
rFleet = (f => function () { f(); try { document.querySelectorAll("#pane-fleet .ac").forEach(el => { const A = ST.fleet.find(a => a.id === +el.dataset.sel), tx = A && homeTxt(A); if (!tx) return; const w = el.querySelector(".why"); if (w) w.insertAdjacentHTML("afterend", `<div class="why" style="margin-top:4px">↩ ${esc(tx)}</div>`); }); } catch (e) {} })(rFleet);
legsTable = (f => function (t) { let h = f.apply(this, arguments); if (t && t.homeRun) h = `<p class="why" style="margin:0 0 6px">Positioning ${esc(t.reg)} back to its home base, booked by operations. The seats are on sale as empty legs.</p>` + h; return h; })(legsTable);
// the version, always visible in the status bar
sbarHTML = (f => function () { return f().replace('<div class="sbl">', `<div class="sbl"><span class="sbv" title="Ember Aviation version ${esc(DISPVER())} · Settings › Updates">v${esc(DISPVER())}</span>`); })(sbarHTML);
document.head.insertAdjacentHTML("beforeend", `<style>#sbar .sbl{display:flex;align-items:center;gap:10px}#sbar .sbl img{order:0}.sbv{order:1;font-size:11px;font-weight:600;color:rgba(255,255,255,.75);background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);padding:1px 7px;border-radius:99px;letter-spacing:.02em}</style>`);
// the map fills exactly the space left in the window (side by side), so nothing is cut off at any size
function liveFitBox() { const w = document.querySelector(".lmw"), m = document.querySelector("main"); if (!w || !m || PAGE !== "live") return; if (window.innerWidth <= 1000) { w.style.height = ""; return; }
  const mb = m.getBoundingClientRect(), wb = w.getBoundingClientRect(), pad = parseFloat(getComputedStyle(m).paddingBottom) || 0, h = Math.max(300, Math.floor(mb.bottom - pad - (wb.top - mb.top + mb.top) - 2 + m.scrollTop * 0));
  w.style.height = h + "px"; if (LM) LM.invalidateSize(); }
rLive = (f => function () { const r = f.apply(this, arguments); requestAnimationFrame(liveFitBox); return r; })(rLive);
window.addEventListener("resize", () => requestAnimationFrame(liveFitBox));

// =====================================================================
// 0.14: SimBrief flight plan import by username (never an API key): planned fuel, route and times on each leg,
// compared with what was flown; the planned route on the live map
// =====================================================================
const sbS = () => (ST.sb = Object.assign({user: "", auto: true}, ST.sb || {}));
const sbNum = x => { const n = parseFloat(x); return isFinite(n) ? n : 0; };
function sbParse(j) { if (!j || !j.origin || !j.destination) throw new Error(j && j.fetch && j.fetch.status ? j.fetch.status : "No flight plan found for that username.");
  const P = j.params || {}, G = j.general || {}, F = j.fuel || {}, Tm = j.times || {}, W = j.weights || {}, A = j.aircraft || {}, lbs = String(P.units || "kgs").toLowerCase().startsWith("lb"), kg = x => Math.round(sbNum(x) * (lbs ? .45359 : 1));
  const alt = Array.isArray(j.alternate) ? j.alternate[0] : j.alternate, fx = (j.navlog && j.navlog.fix) ? [].concat(j.navlog.fix) : [];
  return {id: String(P.request_id || P.time_generated || Date.now()), gen: sbNum(P.time_generated) * 1000 || Date.now(), orig: j.origin.icao_code, dest: j.destination.icao_code, alt: alt && alt.icao_code || "",
    cs: (j.atc && j.atc.callsign) || `${G.icao_airline || ""}${G.flight_number || ""}`, reg: A.reg || "", type: A.icaocode || "", route: G.route || "", fl: sbNum(G.initial_altitude), dist: Math.round(sbNum(G.route_distance || G.air_distance)),
    ete: Math.round(sbNum(Tm.est_time_enroute) / 60), block: Math.round(sbNum(Tm.est_block) / 60), ci: G.costindex || "",
    fuel: {ramp: kg(F.plan_ramp), tof: kg(F.plan_takeoff), burn: kg(F.enroute_burn), taxi: kg(F.taxi), land: kg(F.plan_landing), res: kg(F.reserve), altb: kg(F.alternate_burn), cont: kg(F.contingency), extra: kg(F.extra)},
    tow: kg(W.est_tow), ldw: kg(W.est_ldw), mtow: kg(W.max_tow), pax: sbNum(W.pax_count),
    fixes: fx.map(f => [sbNum(f.pos_lat), sbNum(f.pos_long), f.ident || "", f.type || ""]).filter(f => f[0] || f[1])}; }
async function sbFetch() { const u = sbS().user.trim(); if (!u) throw new Error("Add your SimBrief username in Settings first."); if (!/^[\w.\-@ ]{2,40}$/.test(u)) throw new Error("That SimBrief username doesn't look right.");
  return sbParse(await getJSON(`https://www.simbrief.com/api/xml.fetcher.php?username=${encodeURIComponent(u)}&json=1&t=${Date.now()}`)); }
const sbMatch = (o, L) => o.orig === L.a && (o.dest === L.b || o.dest === L.divFrom);
function sbAttach(t, i, o) { const L = t.legs[i]; L.ofp = o; L.fuel = Math.max(1, o.fuel.ramp - o.fuel.land) || L.fuel; save(); render();
  toast(`SimBrief plan attached to ${L.cs}: ${o.fl ? "FL" + Math.round(o.fl / 100) + " · " : ""}${fmtN(o.fuel.burn)} kg trip fuel · ${hm(o.ete)} en route${o.alt ? " · alternate " + o.alt : ""}.`); }
async function sbImport(tid, i, quiet) { const t = byTrip(tid), L = t && t.legs[i]; if (!L) return false;
  try { const o = await sbFetch(); if (!sbMatch(o, L)) { if (!quiet) modal(`<h2>Latest SimBrief plan doesn't match</h2><p>Your latest plan is <b>${esc(o.cs)} ${esc(o.orig)} → ${esc(o.dest)}</b>, generated ${dLocal(o.gen, "Europe/London")} ${tLocal(o.gen, "Europe/London")}. This leg is <b>${esc(L.cs)} ${L.a} → ${L.b}</b>.</p><p class="why">Generate the plan for this leg in SimBrief (the SimBrief button fills it in), then import again.</p><div class="row"><span class="sp"></span><button class="ghost" data-close>OK</button><button class="gold" data-sbforce="${tid}:${i}">Attach it anyway</button></div>`); SBLAST = o; return false; }
    sbAttach(t, i, o); return true; } catch (e) { if (!quiet) toast(`SimBrief: ${e.message || "couldn't reach SimBrief"}`); return false; } }
let SBLAST = null, SBWATCH = null;
// after the SimBrief button opens a dispatch page, look for the new plan for 20 minutes and attach it when it appears
async function sbWatchTick() { const W = SBWATCH; if (!W || !sbS().user || !sbS().auto) return; if (Date.now() > W.until) { SBWATCH = null; return; } const t = byTrip(W.tid), L = t && t.legs[W.i]; if (!L || L.done) { SBWATCH = null; return; }
  try { const o = await sbFetch(); if (o.gen >= W.since - 60000 && sbMatch(o, L) && (!L.ofp || L.ofp.id !== o.id)) { sbAttach(t, W.i, o); notify("Ember Aviation · SimBrief plan attached", `${L.cs} ${L.a}–${L.b}: ${fmtN(o.fuel.burn)} kg trip fuel, ${hm(o.ete)} en route.`); SBWATCH = null; } } catch (e) {} }
setInterval(sbWatchTick, 30000);
document.addEventListener("click", e => { const b = e.target.closest("[data-sb]"); if (b && sbS().user && sbS().auto) { const [tid, i] = b.dataset.sb.split(":").map(Number); SBWATCH = {tid, i, since: Date.now(), until: Date.now() + 20 * 60000}; setTimeout(() => toast("Generate the plan in SimBrief: it will attach to this leg by itself."), 400); } }, true);
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b;
  if ((b = g("[data-sbimp]"))) { const [tid, i] = b.dataset.sbimp.split(":").map(Number); b.disabled = true; b.textContent = "Importing…"; sbImport(tid, i).finally(() => { b.disabled = false; b.textContent = "Import plan"; }); return; }
  if ((b = g("[data-sbforce]"))) { const [tid, i] = b.dataset.sbforce.split(":").map(Number), t = byTrip(tid); closeModal(); if (t && SBLAST) sbAttach(t, i, SBLAST); return; }
  if (g("[data-sbtest]")) { const u = $("sbUser"); if (u) { sbS().user = u.value.trim(); save(); } const out = $("sbTestOut"); if (out) out.textContent = "Checking SimBrief…"; sbFetch().then(o => { if (out) out.innerHTML = `Latest plan: <b>${esc(o.cs)} ${esc(o.orig)} → ${esc(o.dest)}</b> (${esc(o.type)}${o.reg ? " " + esc(o.reg) : ""}), generated ${dLocal(o.gen, "Europe/London")} ${tLocal(o.gen, "Europe/London")}.`; }).catch(er => { if (out) out.textContent = er.message || "Couldn't reach SimBrief."; }); return; } });
document.addEventListener("change", e => { if (e.target.id === "sbUser") { sbS().user = e.target.value.trim(); save(); } if (e.target.id === "sbAuto") { sbS().auto = e.target.checked; save(); } });
simCardHTML = (f => function () { const S = sbS(); return f() + `<div class="card"><h2>SimBrief</h2><p class="why">Your SimBrief username lets the app read your latest flight plan: fuel, route and times for each leg. Only the username is used, never an API key or password.</p>
  <label>SimBrief username<input id="sbUser" value="${esc(S.user)}" placeholder="e.g. jcarter" autocomplete="off" spellcheck="false"></label>
  <label style="flex-direction:row;align-items:center;gap:8px;margin-top:8px;color:var(--ink)"><input type="checkbox" id="sbAuto" style="width:auto" ${S.auto ? "checked" : ""}> After I open SimBrief from a leg, attach the new plan by itself</label>
  <div class="row" style="margin-top:10px"><button class="ghost" data-sbtest>Check my latest plan</button></div><p class="why" id="sbTestOut" style="margin:8px 0 0"></p></div>`; })(simCardHTML);
// the leg table: an Import button beside SimBrief, and the plan against what was flown
legsTable = (f => function (t, live) { let h = f.apply(this, arguments); try {
  h = h.replace(/(<button class="ghost" data-sb="(\d+):(\d+)">SimBrief<\/button>)/g, (m, all, tid, i) => `${all} <button class="ghost" data-sbimp="${tid}:${i}" title="Read your latest SimBrief plan for this leg">${t.legs[+i] && t.legs[+i].ofp ? "Re-import" : "Import plan"}</button>`);
  const rows = t.legs.map(L => { const o = L.ofp; if (!o) return ""; const fu = Math.max(0, o.fuel.ramp - o.fuel.land);
    let x = `<b>${esc(L.cs)}</b> SimBrief: ${o.fl ? `FL${Math.round(o.fl / 100)} · ` : ""}${fmtN(o.dist)} nm · ${hm(o.ete)} en route${o.block ? `, ${hm(o.block)} block` : ""} · ramp ${fmtN(o.fuel.ramp)} kg, trip ${fmtN(o.fuel.burn)} kg, landing ${fmtN(o.fuel.land)} kg${o.alt ? ` · alternate ${esc(o.alt)}` : ""}${o.tow ? ` · TOW ${fmtN(o.tow)} kg${o.mtow ? ` of ${fmtN(o.mtow)}` : ""}` : ""}${o.cs && o.cs !== L.cs ? ` · <span class="warn">filed as ${esc(o.cs)}</span>` : ""}<br><span style="font-family:ui-monospace,Consolas,monospace;font-size:11.5px">${esc(o.route.length > 220 ? o.route.slice(0, 220) + "…" : o.route)}</span>`;
    if (L.done) { const bl = L.act || 0, pb = o.block || (o.ete + 20), d = bl - pb, fuel = L.fuelUsed || 0, df = fuel && fu ? Math.round((fuel - fu) / fu * 100) : null;
      x += `<br>Flown: block ${hm(bl)} vs ${hm(pb)} planned (${d >= 0 ? "+" : "−"}${hm(Math.abs(d))})${fuel ? ` · fuel used ${fmtN(fuel)} kg vs ${fmtN(fu)} kg planned (<span class="${Math.abs(df) <= 5 ? "ok" : Math.abs(df) <= 12 ? "warn" : "bad"}">${df > 0 ? "+" : ""}${df}%</span>)` : ""}`; }
    return x; }).filter(Boolean);
  if (rows.length) h += `<div class="why" style="margin-top:8px;line-height:1.6;border-left:3px solid #E2554F;padding-left:10px">${rows.join("<br>")}</div>`; } catch (e) {} return h; })(legsTable);
// live map: the filed route instead of the great circle, with the waypoints
liveStatic = (f => function () { const r = f.apply(this, arguments); try { const ll = liveLeg(), o = ll && ll.L.ofp; if (!LM || !o || o.fixes.length < 2) return r;
  const pts = [[AP[ll.L.a].la, AP[ll.L.a].lo]].concat(o.fixes.map(x => [x[0], x[1]])).concat([[AP[o.dest] ? AP[o.dest].la : AP[ll.L.b].la, AP[o.dest] ? AP[o.dest].lo : AP[ll.L.b].lo]]);
  for (let k = 1; k < pts.length; k++) { while (pts[k][1] - pts[k - 1][1] > 180) pts[k][1] -= 360; while (pts[k][1] - pts[k - 1][1] < -180) pts[k][1] += 360; }
  LML.route.eachLayer(l => { if (l instanceof L.Polyline && !(l instanceof L.Polygon)) LML.route.removeLayer(l); });
  L.polyline(pts, {color: "#141E3C", weight: 6, opacity: .25}).addTo(LML.route); L.polyline(pts, {color: "#E2554F", weight: 2.5, opacity: .95}).bindTooltip(`SimBrief route: ${esc(o.route.slice(0, 160))}`).addTo(LML.route);
  o.fixes.forEach(x => { if (x[3] === "apt" || !x[2] || /^TOC|TOD$/.test(x[2])) return; L.circleMarker([x[0], x[1]], {radius: 2.5, color: "#E2554F", weight: 1, fillColor: "#fff", fillOpacity: 1}).bindTooltip(esc(x[2])).addTo(LML.route); });
  LML.gc = pts; } catch (e) { console.error(e); } return r; })(liveStatic);
liveUpdate = (f => function () { const r = f.apply(this, arguments); try { const ll = liveLeg(), o = ll && ll.L.ofp, box = $("lmFlight"); if (o && box) box.insertAdjacentHTML("beforeend", `<p class="why" style="margin:8px 0 0;border-left:3px solid #E2554F;padding-left:8px">SimBrief: ${o.fl ? `FL${Math.round(o.fl / 100)} · ` : ""}${hm(o.ete)} en route · landing fuel ${fmtN(o.fuel.land)} kg${XP.ok && XP.v.fuel != null && XP.phase === "air" && o.fuel.tof ? ` · now ${fmtN(XP.v.fuel)} kg` : ""}${o.alt ? ` · alternate ${esc(o.alt)}` : ""}</p>`); } catch (e) {} return r; })(liveUpdate);

// =====================================================================
// 0.15: bookings weeks ahead and a calendar; cabin upgrades; insurance and incidents; stats; weather radar on the live map
// =====================================================================
// an aircraft is busy when it's flying a trip, or a booked trip leaves within 36 hours
function busyNow(A) { if (!A) return false; const soon = Date.now() + 36 * HOUR; return ST.trips.some(t => t.ac === A.id && (t.status === "flying" || (t.status === "booked" && t.legs.some(L => !L.done && L.dep < soon)))); }
const tripSpan = t => { const L = t.legs.filter(x => !x.done); if (!L.length) return null; return [L[0].dep - HOUR, L[L.length - 1].dep + (L[L.length - 1].blk + 60) * 60000]; };

// ---------- 3. bookings weeks ahead ----------
let ADVEV = null;
destPick = (f => function (from, T, C, excl) { const e = ADVEV; if (e && !C.event) { const ok = e.apts.filter(k => k !== from && AP[k] && legOK(T, from, k)); if (ok.length) { C.event = e.id; C.eventN = e.n; C.eventM = e.m; C.purpose = e.p; return pick(ok); } } return f.apply(this, arguments); })(destPick);
function advTrip(A) { if (!A || (typeof mxDown === "function" && mxDown(A))) return null; const now = Date.now(), T = typeOf(A), mo = new Date().getMonth();
  const evs = evWindows(75).filter(e => e.s > now + 6 * DAY && e.apts.some(k => AP[k] && legOK(T, A.base, k))); let when, ev = null;
  if (evs.length && Math.random() < .5) { ev = pick(evs); when = ev.s - (2 + R(3)) * DAY; } else when = now + (7 + R(45)) * DAY;
  const keepLoc = A.loc, keepLegs = ST.set.legs; A.loc = A.base; if (!ST.set.legs) ST.set.legs = wpick([1, 2, 3], [25, 60, 15]); ADVEV = ev; let t = null;
  try { for (let i = 0; i < 6 && !t; i++) t = makeTrip(A, when); } finally { ADVEV = null; A.loc = keepLoc; ST.set.legs = keepLegs; }
  if (!t) return null; t.adv = true; t.expires = now + (18 + R(30)) * HOUR; if (ev && !t.event) { t.event = ev.n; }
  if (!t.client.req && Math.random() < .5) t.client.req = pick(["a confirmed booking: deposit paid", "the same crew as last time if possible", "flowers and a welcome card on board", "a hotel transfer at the destination"]);
  return t; }
const advIn = t => Math.max(0, Math.round((t.legs[0].dep - Date.now()) / DAY));
genOffers = (f => function (n, A) { A = A || ac(); let k = 0; try { if (A && n >= 2 && Math.random() < .25 && !(typeof mxDown === "function" && mxDown(A))) { const t = advTrip(A); if (t) { ST.offers.unshift(t); k = 1; save(); } } } catch (e) {} return k + f.call(this, Math.max(0, n - k), A); })(genOffers);
// clients also book ahead by themselves now and then
function advTick() { if (!LOADED || !ST.set.auto || !ST.fleet.length) return; if (ST.offers.filter(o => o.adv).length >= 3 || Math.random() > .12) return;
  const A = pick(ST.fleet), t = advTrip(A); if (!t) return; ST.offers.unshift(t); ST.offers = ST.offers.slice(0, 14); save();
  toast(`Advance booking request: ${t.client.name}, ${t.legs[0].a} → ${t.legs[t.legs.length - 1].b} on ${dLocal(t.legs[0].dep, tzOf(t.legs[0].a))} (${A.reg}).`); notify("Ember Aviation · advance booking", `${t.client.name}: ${t.legs[0].a} to ${t.legs[t.legs.length - 1].b} on ${dLocal(t.legs[0].dep, tzOf(t.legs[0].a))}, ${money(t.quote)}.`); if (["req", "home"].includes(PAGE) && !document.querySelector(".ov")) render(); }
setInterval(advTick, 20 * 60000); setTimeout(advTick, 60000);
// no double-booking: a trip can't overlap another booked trip on the same aircraft
accept = (f => function (id) { const o = ST.offers.find(x => x.id === id); if (o) { const s = tripSpan(o), clash = s && ST.trips.find(t => t.ac === o.ac && ["booked", "flying"].includes(t.status) && (sp => sp && sp[0] < s[1] && s[0] < sp[1])(tripSpan(t)));
  if (clash) return toast(`${o.reg} is already booked then: ${clash.ferry ? "a positioning flight" : clash.client.name} (${clash.legs.map(L => L.a).concat(clash.legs[clash.legs.length - 1].b).join("–")}, ${dLocal(clash.legs[0].dep, "Europe/London")}). Choose another aircraft or decline.`); }
  return f.apply(this, arguments); })(accept);
offerHTML = (f => function (o) { let h = f(o); try { if (o.adv) h = h.replace('<div style="margin:10px 0">', `<div class="row" style="margin-top:8px"><span class="chip navy">Advance booking · departs in ${advIn(o)} day${advIn(o) === 1 ? "" : "s"}, ${dLocal(o.legs[0].dep, tzOf(o.legs[0].a))}</span><span class="why">answer within ${Math.max(1, Math.round((o.expires - Date.now()) / HOUR))} h</span></div><div style="margin:10px 0">`); } catch (e) {} return h; })(offerHTML);
// before a booked trip, operations position the aircraft to where it starts
function posFerry(A, to, depBy, why) { const T = typeOf(A), from = A.loc || A.base; if (!AP[from] || !AP[to] || from === to) return null; let stops = legOK(T, from, to) ? [from, to] : routeVia(T, from, to); if (!stops) return null;
  const tot = stops.slice(1).reduce((a, k, i) => a + blockMin(stops[i], k, T) + 45, 0); let t = Math.max(Date.now() + HOUR, depBy - (tot + 120) * 60000); t = Math.round(t / 900000) * 900000; const legs = [];
  for (let i = 0; i < stops.length - 1; i++) { const a = stops[i], b = stops[i + 1], blk = blockMin(a, b, T); legs.push({a, b, dep: t, blk, pax: 0, pos: true, d: Math.round(nm(a, b)), fuel: Math.round(blk / 60 * T.burn * 1.08 + T.burn * .75), toReq: toReq(T, a, nm(a, b)), ldReq: ldReq(T, b), cs: nextCS(A, 1)[0]}); t += (blk + 45) * 60000; }
  const trip = {id: Date.now() + R(1e4), ac: A.id, reg: A.reg, type: T.name, client: {kind: "ferry", name: "Ember Aviation", company: null, purpose: why, pax: 0}, shape: "ferry", legs, quote: 0, made: Date.now(), status: "booked", ferry: true, posFor: true};
  ST.trips.push(trip); save(); toast(`Operations: ${A.reg} positions ${from} → ${to} for ${why}, departing ${tLocal(legs[0].dep, tzOf(from))} local ${dLocal(legs[0].dep, tzOf(from))}.`); notify("Ember Aviation · positioning flight", `${A.reg}: ${from} to ${to}, departs ${tLocal(legs[0].dep, tzOf(from))} local.`); return trip; }
function posTick() { if (!LOADED) return; const now = Date.now(); let ch = false;
  ST.fleet.forEach(A => { if (ST.trips.some(t => t.ac === A.id && (t.status === "flying" || (t.ferry && t.status === "booked")))) return; if (typeof mxDown === "function" && mxDown(A)) return;
    const nx = ST.trips.filter(t => t.ac === A.id && t.status === "booked" && !t.ferry).map(t => ({t, L: t.legs.find(x => !x.done)})).filter(x => x.L).sort((a, b) => a.L.dep - b.L.dep)[0];
    if (!nx || nx.L.dep > now + 30 * HOUR || (A.loc || A.base) === nx.L.a) return; if (posFerry(A, nx.L.a, nx.L.dep, `${nx.t.client.name}'s trip`)) ch = true; });
  if (ch && !document.querySelector(".ov")) render(); }
setInterval(posTick, 60000); setTimeout(posTick, 5000);
// calendar
let CALM = 0;
const acCol = A => { let h = 0; for (const c of A.reg) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 62% 44%)`; };
function rCal() { const now = new Date(), base = new Date(now.getFullYear(), now.getMonth() + CALM, 1), y = base.getFullYear(), m = base.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), key = d => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const ev = {}, ln = (d, h) => (ev[d] = ev[d] || []).push(h), dk = t => { const x = new Date(t); return x.getFullYear() === y && x.getMonth() === m ? x.getDate() : null; };
  ST.trips.filter(t => ["booked", "flying", "done"].includes(t.status)).forEach(t => t.legs.forEach(L => { const d = dk(L.dep); if (!d) return; const A = ST.fleet.find(a => a.id === t.ac) || {reg: t.reg}; ln(d, `<div class="cal-e ${L.done ? "dn" : ""} ${L.pos ? "ps" : ""}" style="--c:${acCol(A)}" title="${esc(`${L.cs} ${L.a}→${L.b} · ${t.reg} · ${t.ferry ? "positioning" : t.client.name} · ${tLocal(L.dep, tzOf(L.a))} local`)}"><b>${tLocal(L.dep, tzOf(L.a))}</b> ${esc(t.reg)} ${L.a}→${L.b}</div>`); }));
  ST.fleet.forEach(A => { const M = A.mx; if (M && M.down && M.down.until > Date.now()) for (let t = Math.max(M.down.from, new Date(y, m, 1).getTime()); t < M.down.until && t < new Date(y, m + 1, 1).getTime(); t += DAY) { const d = dk(t); if (d) ln(d, `<div class="cal-e mx" title="${esc(M.down.label)}">${esc(A.reg)} · ${esc(M.down.label.split(":")[0])}</div>`); } });
  const evb = {}; evWindows(120).forEach(e => { for (let t = e.s; t <= e.f; t += DAY) { const d = dk(t); if (d) (evb[d] = evb[d] || []).push(e.n); } });
  const up = ST.trips.filter(t => t.status === "booked" && t.legs.some(L => !L.done)).sort((a, b) => a.legs[0].dep - b.legs[0].dep).slice(0, 12);
  $("pane-cal").innerHTML = `<div class="card"><div class="row"><button class="ghost" data-calm="-1">‹</button><h2 style="margin:0;min-width:200px;text-align:center">${base.toLocaleDateString("en-GB", {month: "long", year: "numeric"})}</h2><button class="ghost" data-calm="1">›</button>${CALM ? `<button class="ghost" data-calm="0">Today</button>` : ""}<span class="sp"></span><span class="why">${ST.fleet.map(A => `<span style="color:${acCol(A)}">●</span> ${esc(A.reg)}`).join("  ")}</span></div>
    <div class="cal"><div class="cal-h">Mon</div><div class="cal-h">Tue</div><div class="cal-h">Wed</div><div class="cal-h">Thu</div><div class="cal-h">Fri</div><div class="cal-h">Sat</div><div class="cal-h">Sun</div>${"<div class='cal-d x'></div>".repeat(first)}${Array.from({length: days}, (_, i) => { const d = i + 1, today = !CALM && d === now.getDate(); return `<div class="cal-d ${today ? "td" : ""}"><span class="n">${d}</span>${(evb[d] || []).slice(0, 1).map(n => `<div class="cal-ev" title="${esc(evb[d].join(", "))}">${esc(n)}</div>`).join("")}${(ev[d] || []).slice(0, 4).join("")}${(ev[d] || []).length > 4 ? `<div class="why">+${ev[d].length - 4} more</div>` : ""}</div>`; }).join("")}</div></div>
    <div class="card"><h2>Coming up</h2>${up.length ? `<table><thead><tr><th>Departs</th><th>Aircraft</th><th>Route</th><th>Client</th><th class="n">Price</th></tr></thead><tbody>${up.map(t => `<tr><td>${dLocal(t.legs[0].dep, tzOf(t.legs[0].a))} ${tLocal(t.legs[0].dep, tzOf(t.legs[0].a))}<div class="why">in ${advIn(t)} day${advIn(t) === 1 ? "" : "s"}</div></td><td><span style="color:${acCol(ST.fleet.find(a => a.id === t.ac) || {reg: t.reg})}">●</span> ${esc(t.reg)}</td><td>${[t.legs[0].a, ...t.legs.map(L => L.b)].join("–")}</td><td>${t.ferry ? `<span class="why">${esc(t.client.purpose)}</span>` : esc(t.client.name)}${t.event ? ` <span class="chip gold">${esc(t.event)}</span>` : ""}</td><td class="n">${t.ferry ? "–" : money(t.quote)}</td></tr>`).join("")}</tbody></table>` : `<p class="why">Nothing booked yet.</p>`}</div>`; }

// ---------- 5. cabin upgrades ----------
// [key, name, what it does, cost as a share of the list price, days in the hangar, charter rate, passenger points, extra points on legs over 5 hours, minimum range]
const UPG = [["wifi", "Starlink high-speed Wi-Fi", "Video calls and streaming anywhere; no more Wi-Fi failures", .004, 2, .03, 2, 0, 0], ["ife", "Cabin entertainment and moving map", "Screens, streaming library and a live map; families love it", .004, 2, .01, 1, 0, 0],
  ["galley", "Full galley with oven and espresso machine", "Hot meals and proper coffee on every flight", .006, 3, .02, 2, 0, 0], ["interior", "Cabin refurbishment", "New leather, veneer and carpets: the cabin looks new", .03, 14, .06, 4, 0, 0],
  ["rest", "Crew rest area", "Rested crew on long flights", .01, 5, .02, 0, 3, 4000], ["beds", "Lie-flat seats and a private suite", "Passengers sleep properly on long flights", .02, 10, .05, 1, 5, 5500]];
const upOf = A => (A && A.up) || {};
const upRate = A => 1 + UPG.filter(u => upOf(A)[u[0]]).reduce((a, u) => a + u[5], 0);
const upCost = (A, u) => Math.round(Math.max(60000, typePrice(typeOf(A)) * u[3]) / 1000) * 1000;
makeTrip = (f => function (A) { const t = f.apply(this, arguments); try { if (t && A && A.up) { const k = upRate(A); if (k > 1) { t.quote = Math.round(t.quote * k / 50) * 50; t.upg = Math.round((k - 1) * 100); } } } catch (e) {} return t; })(makeTrip);
legScore = (f => function (t, L, x) { const r = f.apply(this, arguments); try { const A = ST.fleet.find(a => a.id === t.ac); if (!r || !A || !A.up) return r; const nm_ = {wifi: "the Starlink Wi-Fi was brilliant", ife: "the entertainment kept everyone happy", galley: "the hot food and espresso were superb", interior: "the cabin looked immaculate", rest: "the crew were fresh all the way", beds: "we all slept properly"};
  UPG.forEach(u => { if (!A.up[u[0]]) return; const p = u[6] + (L.blk >= 300 ? u[7] : 0); if (p > 0) { r.s = Math.min(100, r.s + p); if (Math.random() < .6) r.fb.push(["+", nm_[u[0]]]); } }); } catch (e) {} return r; })(legScore);
{ const w = ACX.find(a => a.k === "wifi"); if (w) { const n0 = w.need; w.need = (L, t) => n0(L, t) && !upOf(ST.fleet.find(a => a.id === t.ac)).wifi; } }
function upForm(id) { const A = ST.fleet.find(a => a.id === id); if (!A) return; const T = typeOf(A), at = A.loc || A.base;
  modal(`<h2>Cabin upgrades · ${esc(A.reg)}</h2><p class="why">${esc(T.name)} at ${esc(at)}. Upgrades raise the charter rate and passengers notice them. The work is done at a maintenance facility, so the aircraft can't fly until it's finished. Balance: <b>${money(balance())}</b>.</p>
    <div class="grid" style="gap:8px">${UPG.map(u => { const has = upOf(A)[u[0]], fits = T.range >= u[8], c = upCost(A, u); return `<div class="offer" style="margin:0;${fits ? "" : "opacity:.5"}"><div class="row"><b>${esc(u[1])}</b><span class="sp"></span>${has ? `<span class="chip ok">Fitted</span>` : fits ? `<b>${money(c)}</b>` : `<span class="why">needs a long-range jet</span>`}</div><div class="why">${esc(u[2])} · charter rate +${Math.round(u[5] * 100)}%${u[6] ? ` · passengers +${u[6]}` : ""}${u[7] ? ` (+${u[7]} more on flights over 5 hours)` : ""} · ${u[4]} day${u[4] > 1 ? "s" : ""} in the hangar</div>${has || !fits ? "" : `<div class="row" style="margin-top:6px"><span class="sp"></span><button class="gold" data-upbuy="${A.id}:${u[0]}">Fit it</button></div>`}</div>`; }).join("")}</div>
    <div class="row" style="margin-top:12px"><span class="sp"></span><button class="ghost" data-close>Close</button></div>`); }
function upBuy(id, key) { const A = ST.fleet.find(a => a.id === id), u = UPG.find(x => x[0] === key); if (!A || !u) return; const M = mxS(A), c = upCost(A, u), at = A.loc || A.base;
  if (M.down && M.down.until > Date.now()) return toast(`${A.reg} is already in the hangar.`); if (busyNow(A)) return toast(`${A.reg} has a trip in the next 36 hours. Fit it afterwards.`); if (!MRO(at)) return toast(`${at} has no maintenance facility. Ferry ${A.reg} to a bigger airport first.`);
  if (balance() < c) return toast("Not enough in the company account.");
  M.down = {kind: "up", id: key, label: `Cabin upgrade: ${u[1]}`, from: Date.now(), until: Date.now() + u[4] * DAY, cost: c}; book(-c, "upgrade", `${u[1]}, ${A.reg}`, A); closeModal(); toast(`${A.reg}: ${u[1]} being fitted, ready in ${u[4]} day${u[4] > 1 ? "s" : ""}.`); render(); }
mxTickA = (f => function (A) { const M = mxS(A), d = M.down; if (d && d.kind === "up" && d.until <= Date.now()) { A.up = A.up || {}; A.up[d.id] = true; } return f.apply(this, arguments); })(mxTickA);
LEDK.upgrade = "Cabin upgrade"; LEDK.ins = "Insurance premium"; LEDK.claim = "Insurance claim";

// ---------- 7. insurance and incidents ----------
DR.pitch = "sim/flightmodel/position/theta";
const insS = A => (A.ins = Object.assign({f: 1, free: 0, inc: []}, A.ins || {}));
const insPremium = A => ownOf(A).kind === "managed" ? 0 : Math.round(typePrice(typeOf(A)) * .0007 * insS(A).f / 10) * 10;
const insDeduct = A => Math.max(10000, Math.round(typePrice(typeOf(A)) * .0005 / 1000) * 1000);
function insIncident(A, what, sev) { const I = insS(A); I.inc.unshift({t: Date.now(), what}); I.inc = I.inc.slice(0, 30); I.f = Math.min(2.5, I.f + (sev || .1)); I.free = 0; save(); }
let XPPB = [], XPPH = null, LASTTD = null;
xpTick = (f => function () { const ph = XP.phase, r = f.apply(this, arguments); try { const v = XP.v, now = Date.now(); if (XP.phase === "air" && v.pitch != null && (v.agl == null || v.agl < 60)) { XPPB.push([now, +v.pitch]); XPPB = XPPB.filter(p => now - p[0] < 2500); }
  if (ph === "air" && XP.phase === "landed") { const mp = XPPB.length ? Math.max(...XPPB.map(p => p[1])) : null; LASTTD = {t: now, pitch: mp, leg: XP.leg ? `${XP.leg.tid}:${XP.leg.i}` : null}; XPPB = []; } } catch (e) {} return r; })(xpTick);
const tailLimit = T => /ACJ|BBJ|Lineage/.test(T.name) ? 10 : 12.5;
mxAfterLeg = (f => function (A, L) { const n0 = A ? mxS(A).aog.length : 0, r = f.apply(this, arguments); try { if (!A) return r; const M = mxS(A), T = typeOf(A);
  // a tail strike on landing (pitch beyond the type's limit, measured from X-Plane)
  if (LASTTD && LASTTD.pitch != null && Date.now() - LASTTD.t < 15 * 60000 && LASTTD.pitch > tailLimit(T)) { M.aog.push({id: Date.now() + 1, n: `Tail strike at ${L.b} (${LASTTD.pitch.toFixed(1)}° nose up): structural inspection and skin repair`, fixH: 30, mult: 6, at: L.b, t: Date.now(), claim: true}); insIncident(A, `Tail strike at ${L.b}`, .25); LASTTD = null; mxAlert(A, `Tail strike landing at ${L.b}: ${A.reg} needs a structural inspection. It's an insurance claim, so you'll only pay the excess.`); }
  M.aog.slice(n0).forEach(d => { if (/Hard-landing/.test(d.n)) { d.claim = true; insIncident(A, `Hard landing at ${L.b}`, .1); } else if (/Bird strike|windshield/i.test(d.n)) { d.claim = true; insIncident(A, `${d.n.split(":")[0]} at ${L.b}`, .03); } }); } catch (e) { console.error(e); } return r; })(mxAfterLeg);
// the insurer pays a claim's repair cost above the excess when the repair starts
mxStart = (f => function (A, what, id) { const d = (what === "aog" || what === "gt") && mxS(A).aog.find(x => x.id === id), was = mxS(A).down && mxS(A).down.until > Date.now(), r = f.apply(this, arguments);
  try { const M = mxS(A); if (d && d.claim && !was && M.down && M.down.until > Date.now()) { const pay = Math.max(0, M.down.cost - insDeduct(A)); if (pay) { book(pay, "claim", `Insurance claim: ${d.n.split(":")[0]}, ${A.reg}`, A); toast(`Insurance pays ${money(pay)} towards the repair (excess ${money(insDeduct(A))}).`); } d.claim = false; } } catch (e) {} return r; })(mxStart);
function insMonth() { const cur = monthKey(Date.now()); if (!ST.insRun) { ST.insRun = cur; save(); return; } let n = 0;
  while (ST.insRun < cur && n++ < 12) { const m = ST.insRun, nd = new Date(m + "-01T00:00:00Z"); nd.setUTCMonth(nd.getUTCMonth() + 1); const nx = nd.toISOString().slice(0, 7);
    ST.fleet.forEach(A => { const I = insS(A), p = insPremium(A); if (p) book(-p, "ins", `Insurance, ${A.reg} (${nx})`, A); if (!I.inc.some(x => monthKey(x.t) === m)) { I.free++; I.f = Math.max(.8, I.f - .01); } }); ST.insRun = nx; } save(); }
setInterval(insMonth, 60000); setTimeout(insMonth, 6000);

// ---------- 9. stats ----------
const svgW = 560, svgH = 170;
function chartLine(vals, o) { o = o || {}; if (vals.length < 2) return `<p class="why">Not enough flights yet.</p>`; const mx = o.max != null ? o.max : Math.max(...vals) * 1.1, mn = o.min != null ? o.min : 0, X = i => 30 + i * (svgW - 40) / (vals.length - 1), Y = v => svgH - 22 - (v - mn) / Math.max(1e-6, mx - mn) * (svgH - 40);
  const grid = (o.ticks || []).map(t => `<line x1="30" x2="${svgW - 10}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--line)"/><text x="26" y="${Y(t) + 4}" font-size="10" text-anchor="end" fill="var(--mute)">${t}</text>`).join("");
  return `<svg viewBox="0 0 ${svgW} ${svgH}" style="width:100%;height:auto">${grid}<polyline fill="none" stroke="${o.c || "var(--gold)"}" stroke-width="2" points="${vals.map((v, i) => `${X(i)},${Y(v)}`).join(" ")}"/>${vals.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="${o.dot ? o.dot(v) : (o.c || "var(--gold)")}"><title>${o.fmt ? o.fmt(v, i) : v}</title></circle>`).join("")}</svg>`; }
function chartBars(rows, o) { o = o || {}; if (!rows.length) return `<p class="why">Nothing yet.</p>`; const mx = Math.max(1, ...rows.map(r => Math.abs(r[1]))), bw = Math.min(70, (svgW - 40) / rows.length - 10);
  return `<svg viewBox="0 0 ${svgW} ${svgH + 16}" style="width:100%;height:auto">${rows.map((r, i) => { const x = 30 + i * (svgW - 40) / rows.length + 5, h = Math.abs(r[1]) / mx * (svgH - 40); return `<rect x="${x}" y="${svgH - 22 - h}" width="${bw}" height="${h}" rx="4" fill="${r[2] || "var(--gold)"}"><title>${esc(r[0])}: ${o.fmt ? o.fmt(r[1]) : r[1]}</title></rect><text x="${x + bw / 2}" y="${svgH - 22 - h - 4}" font-size="10" text-anchor="middle" fill="var(--ink)">${o.fmt ? o.fmt(r[1]) : r[1]}</text><text x="${x + bw / 2}" y="${svgH - 6}" font-size="10" text-anchor="middle" fill="var(--mute)">${esc(String(r[0]).slice(0, 14))}</text>`; }).join("")}</svg>`; }
function rStats() { const L = flownLegs().sort((a, b) => a.done - b.done), fp = L.filter(x => x.fpm).slice(-40), sat = L.filter(x => x.sat != null).slice(-40), lt = L.filter(x => x.late != null), ofp = L.filter(x => x.ofp && x.fuelUsed).slice(-20);
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, bk = [[0, 100, "Under 100"], [100, 180, "100–180"], [180, 300, "180–300"], [300, 450, "300–450"], [450, 600, "450–600"], [600, 1e9, "600+"]], col = v => v < 180 ? "#1E9E5A" : v < 300 ? "#2F6BEA" : v < 450 ? "#D9820B" : "#D7262E";
  const byType = {}; ST.trips.filter(t => t.status === "done" && !t.ferry).forEach(t => { const h = (t.costs && t.costs.hours) || 0; if (!h) return; const k = t.type; byType[k] = byType[k] || [0, 0]; byType[k][0] += t.profit || 0; byType[k][1] += h; });
  const months = []; for (let i = 11; i >= 0; i--) { const d = new Date(); d.setMonth(d.getMonth() - i, 1); const k = monthKey(d.getTime()); months.push([d.toLocaleDateString("en-GB", {month: "short"}), Math.round(L.filter(x => monthKey(x.done) === k).reduce((a, x) => a + (x.act || x.blk), 0) / 6) / 10]); }
  const tile = (k, v, s) => `<div class="card stat"><small>${k}</small><b>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  $("pane-stats").innerHTML = `<div class="grid g4">${tile("Average landing", fp.length ? `${Math.round(avg(fp.map(x => Math.abs(x.fpm))))} fpm` : "–", fp.length ? `best ${Math.min(...fp.map(x => Math.abs(x.fpm)))} fpm` : "")}${tile("Passenger score", sat.length ? `${Math.round(avg(sat.map(x => x.sat)))}/100` : "–", `${sat.length} legs`)}${tile("On-time departures", lt.length ? `${Math.round(lt.filter(x => x.late <= 15).length / lt.length * 100)}%` : "–", lt.length ? `average ${Math.round(avg(lt.map(x => Math.max(0, x.late))))} min late` : "flights from X-Plane")}${tile("Fuel against SimBrief", ofp.length ? `${(d => (d > 0 ? "+" : "") + d.toFixed(1))(avg(ofp.map(x => (x.fuelUsed - (x.ofp.fuel.ramp - x.ofp.fuel.land)) / Math.max(1, x.ofp.fuel.ramp - x.ofp.fuel.land) * 100)))}%` : "–", `${ofp.length} planned legs`)}</div>
    <div class="grid g2"><div class="card"><h2>Landing rate, last ${fp.length} landings</h2>${chartLine(fp.map(x => Math.abs(x.fpm)), {min: 0, max: Math.max(400, ...fp.map(x => Math.abs(x.fpm))) * 1.05, ticks: [100, 200, 300, 400], dot: col, fmt: (v, i) => `${fp[i].cs} ${fp[i].a}–${fp[i].b}: ${v} fpm`})}</div>
      <div class="card"><h2>Landings by rate</h2>${chartBars(bk.map(b => [b[2], fp.filter(x => Math.abs(x.fpm) >= b[0] && Math.abs(x.fpm) < b[1]).length, col(b[0] + 1)]))}</div>
      <div class="card"><h2>Passenger score per leg</h2>${chartLine(sat.map(x => x.sat), {min: 0, max: 100, ticks: [25, 50, 75, 100], c: "#4C8DF6", dot: v => v >= 85 ? "#1E9E5A" : v >= 65 ? "#2F6BEA" : "#D7262E", fmt: (v, i) => `${sat[i].cs} ${sat[i].a}–${sat[i].b}: ${v}/100`})}</div>
      <div class="card"><h2>Fuel used against the SimBrief plan</h2>${chartBars(ofp.map(x => { const p = x.ofp.fuel.ramp - x.ofp.fuel.land, d = Math.round((x.fuelUsed - p) / Math.max(1, p) * 100); return [x.cs, d, Math.abs(d) <= 5 ? "#1E9E5A" : Math.abs(d) <= 12 ? "#D9820B" : "#D7262E"]; }), {fmt: v => (v > 0 ? "+" : "") + v + "%"})}</div>
      <div class="card"><h2>Company profit per flying hour, by type</h2>${chartBars(Object.entries(byType).map(([k, v]) => [k.replace(/^(Dassault|Gulfstream|Bombardier|Cessna|Embraer|Pilatus|Airbus|Boeing|Beechcraft) /, ""), Math.round(v[0] / v[1]), v[0] >= 0 ? "#1E9E5A" : "#D7262E"]), {fmt: v => money(v)})}</div>
      <div class="card"><h2>Hours flown per month</h2>${chartBars(months, {fmt: v => v.toFixed(1)})}</div></div>`; }

// ---------- 11. weather radar on the live map (RainViewer) ----------
let RADAR = {on: false, layer: null, t: 0, ts: null};
async function radarLoad() { if (!LM || !RADAR.on) return; try { const j = await getJSON("https://api.rainviewer.com/public/weather-maps.json"), fr = j && j.radar && j.radar.past && j.radar.past[j.radar.past.length - 1]; if (!fr) throw 0;
    const url = `${j.host}${fr.path}/256/{z}/{x}/{y}/2/1_1.png`; if (RADAR.layer) LM.removeLayer(RADAR.layer); RADAR.layer = L.tileLayer(url, {opacity: .6, maxNativeZoom: 7, maxZoom: 18, zIndex: 300, attribution: "Radar © RainViewer"}).addTo(LM); RADAR.ts = fr.time * 1000; RADAR.t = Date.now(); radarLabel(); }
  catch (e) { RADAR.ts = null; radarLabel("Radar unavailable right now"); } }
function radarLabel(msg) { const el = $("lmRadarT"); if (el) el.textContent = msg || (RADAR.on && RADAR.ts ? `radar ${tLocal(RADAR.ts, Intl.DateTimeFormat().resolvedOptions().timeZone)}` : ""); }
setInterval(() => { if (RADAR.on && PAGE === "live" && Date.now() - RADAR.t > 10 * 60000) radarLoad(); }, 60000);
rLive = (f => function () { const r = f.apply(this, arguments); try { RADAR.on = !!(ST.set.radar); const fl = $("lmShowBk"); if (fl && !$("lmRadar")) fl.closest("label").insertAdjacentHTML("beforebegin", `<label class="lmck" title="Live rain radar from RainViewer"><input type="checkbox" id="lmRadar" ${RADAR.on ? "checked" : ""}> Weather radar <span class="why" id="lmRadarT"></span></label>`);
  if (RADAR.on && LM && (!RADAR.layer || !LM.hasLayer(RADAR.layer))) radarLoad(); radarLabel(); } catch (e) {} return r; })(rLive);
document.addEventListener("change", e => { if (e.target.id === "lmRadar") { ST.set.radar = RADAR.on = e.target.checked; save(); if (RADAR.on) radarLoad(); else { if (RADAR.layer && LM) LM.removeLayer(RADAR.layer); RADAR.layer = null; radarLabel(); } } });

// ---------- pages, icons, cards ----------
PAGES.push(["cal", "Calendar"], ["stats", "Stats"]); X06.cal = () => rCal(); X06.stats = () => rStats();
{ const m = document.querySelector("main"); ["cal", "stats"].forEach(k => { if (!$("pane-" + k)) m.insertAdjacentHTML("beforeend", `<section class="pane" id="pane-${k}"></section>`); }); }
Object.assign(HI, {cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M7.5 13.5h3v3h-3z"/>', stats: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'});
APPSH.splice(APPSH.findIndex(a => a[0] === "ev") + 1, 0, ["cal", "Calendar", "cal", "#5B7FE0", "nav"], ["stats", "Stats", "stats", "#E0A33F", "nav"]);
rMx = (f => function () { f(); try { $("pane-mx").insertAdjacentHTML("beforeend", `<div class="card"><h2>Cabin upgrades</h2><p class="why">Raise the charter rate and passenger scores. Fitted at a maintenance facility.</p><table><tbody>${ST.fleet.map(A => { const M = A.mx, wip = M && M.down && M.down.kind === "up" && M.down.until > Date.now(); return `<tr><td><b>${esc(A.reg)}</b> <span class="why">${esc(typeOf(A).name)}</span></td><td>${UPG.filter(u => upOf(A)[u[0]]).map(u => `<span class="chip ok">${esc(u[1].split(" ")[0] === "Full" ? "Galley" : u[1].split(/ (with|and|high)/)[0])}</span>`).join(" ") || `<span class="why">Standard cabin</span>`}${wip ? ` <span class="chip gold">${esc(M.down.label.replace("Cabin upgrade: ", ""))} until ${dLocal(M.down.until, "Europe/London")}</span>` : ""}</td><td class="n">${upRate(A) > 1 ? `<span class="why">rate +${Math.round((upRate(A) - 1) * 100)}%</span>` : ""}</td><td class="n"><button class="ghost" data-upform="${A.id}">Upgrades</button></td></tr>`; }).join("")}</tbody></table></div>`); } catch (e) { console.error(e); } })(rMx);
rFin = (f => function () { f(); try { const tot = ST.fleet.reduce((a, A) => a + insPremium(A), 0);
  $("pane-fin").insertAdjacentHTML("beforeend", `<div class="card"><h2>Insurance</h2><p class="why">Hull and liability cover for the aircraft you own, finance or lease (owners insure managed aircraft). Every incident-free month cuts the premium by 1%, down to 20% off; hard landings, tail strikes and bird strikes raise it. Claims pay repairs above the excess.</p>
    <table><thead><tr><th>Aircraft</th><th class="n">Premium / month</th><th class="n">Rating</th><th class="n">Incident-free months</th><th class="n">Excess</th><th>Last incidents</th></tr></thead><tbody>${ST.fleet.map(A => { const I = insS(A), p = insPremium(A); return `<tr><td><b>${esc(A.reg)}</b> <span class="why">${OWNK[ownOf(A).kind]}</span></td><td class="n">${p ? money(p) : `<span class="why">owner's</span>`}</td><td class="n ${I.f > 1.05 ? "bad" : I.f < .97 ? "ok" : ""}">${I.f > 1 ? "+" : ""}${Math.round((I.f - 1) * 100)}%</td><td class="n">${I.free}</td><td class="n">${money(insDeduct(A))}</td><td class="why">${I.inc.slice(0, 2).map(x => `${esc(x.what)} (${dLocal(x.t, "Europe/London")})`).join(" · ") || "None"}</td></tr>`; }).join("")}</tbody></table><p class="why">Total premiums: <b>${money(tot)}</b> a month.</p></div>`); } catch (e) { console.error(e); } })(rFin);
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b;
  if ((b = g("[data-calm]"))) { const v = +b.dataset.calm; CALM = v === 0 ? 0 : CALM + v; rCal(); return; }
  if ((b = g("[data-upform]"))) return upForm(+b.dataset.upform);
  if ((b = g("[data-upbuy]"))) { const [id, k] = b.dataset.upbuy.split(":"); return upBuy(+id, k); } });
document.head.insertAdjacentHTML("beforeend", `<style>
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:12px}.cal-h{font-size:11.5px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:.06em;padding:0 4px}
.cal-d{min-height:96px;border:1px solid var(--line);border-radius:12px;padding:5px;display:flex;flex-direction:column;gap:3px;overflow:hidden}.cal-d.x{border:0}.cal-d.td{box-shadow:inset 0 0 0 2px var(--gold)}.cal-d .n{font-weight:700;font-size:12px;color:var(--mute)}
.cal-e{font-size:11px;line-height:1.25;padding:2px 5px;border-radius:6px;background:color-mix(in srgb,var(--c) 16%,transparent);border-left:3px solid var(--c);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cal-e.ps{opacity:.7;font-style:italic}.cal-e.dn{opacity:.5}.cal-e.mx{--c:#7C8796}
.cal-ev{font-size:10.5px;font-weight:600;color:#7A5A1F;background:#F5ECDC;border-radius:6px;padding:1px 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
</style>`);

// =====================================================================
// 0.16: requests fit around calendar bookings; "When" picker (soon, this week, weeks ahead); recurring shuttles;
// reputation tiers and Charter Operator of the Year; rival operators; special charters; crew night stops
// =====================================================================
// ---------- requests that fit the gaps between bookings ----------
const booked = A => ST.trips.filter(t => t.ac === A.id && ["booked", "flying"].includes(t.status));
// the trip fits if it doesn't overlap another booking, and the aircraft can still reposition for the next one
function fitsCal(A, t) { const s = tripSpan(t); if (!s) return true; const T = typeOf(A), end = t.legs[t.legs.length - 1].b, start = t.legs[0].a;
  for (const o of booked(A)) { if (o === t || o.id === t.id) continue; const so = tripSpan(o); if (!so) continue; if (so[0] < s[1] && s[0] < so[1]) return false;
    const oa = o.legs.find(L => !L.done); if (!oa) continue;
    if (so[0] >= s[1]) { const need = end === oa.a ? 2 * HOUR : (legOK(T, end, oa.a) ? blockMin(end, oa.a, T) * 60000 + 3 * HOUR : nm(end, oa.a) / T.kt * HOUR * 1.4 + 6 * HOUR); if (s[1] + need > so[0]) return false; }
    if (so[1] <= s[0]) { const oe = o.legs[o.legs.length - 1].b; if (oe !== start) { const need = legOK(T, oe, start) ? blockMin(oe, start, T) * 60000 + 3 * HOUR : nm(oe, start) / T.kt * HOUR * 1.4 + 6 * HOUR; if (so[1] + need > s[0]) return false; } } }
  return true; }
// When picker: soon (the next two days), this week, or weeks ahead for the calendar
{ const sel = document.createElement("select"); sel.id = "whenSel"; sel.style.width = "auto"; sel.setAttribute("aria-label", "When the trips depart"); ($("ftSel") || $("findBtn")).after(sel); }
function whenFill() { const s = $("whenSel"); if (!s) return; const v = ST.set.when || "soon"; s.innerHTML = [["soon", "Departing soon"], ["week", "Later this week"], ["cal", "Weeks ahead (calendar)"]].map(([k, l]) => `<option value="${k}" ${k === v ? "selected" : ""}>${l}</option>`).join(""); }
document.addEventListener("change", e => { if (e.target.id === "whenSel") { ST.set.when = e.target.value; save(); } });
genOffers = (f => function (n, A) { A = A || ac(); const w = ST.set.when || "soon"; if (!A || w === "soon" || n < 2) return f.apply(this, arguments);
  if (typeof mxDown === "function" && mxDown(A)) return f.apply(this, arguments); let k = 0;
  const batch = []; for (let i = 0; i < n * 4 && k < n; i++) { const t = w === "cal" ? advTrip(A) : makeTrip(A, Date.now() + (1 + Math.random() * 5) * DAY); if (t && batch.some(o => { const a = tripSpan(o), b = tripSpan(t); return a && b && a[0] < b[1] + 6 * HOUR && b[0] < a[1] + 6 * HOUR; })) continue; if (t) { batch.push(t); if (w === "week") { t.adv = true; t.expires = Date.now() + (8 + R(16)) * HOUR; } ST.offers.unshift(t); k++; } }
  ST.offers = ST.offers.slice(0, 14); save(); if (!k) setTimeout(() => toast(`No requests fit ${A.reg}'s calendar right now. Try another time window.`), 80); return k; })(genOffers);
{ const _r = render; render = function () { _r.apply(this, arguments); try { whenFill(); } catch (e) {} }; }

// ---------- 6. reputation ----------
const TIERS = [["New operator", 0, 0, 0], ["Established operator", 55, 5, .03], ["Premium operator", 70, 15, .06], ["Elite operator", 82, 30, .1]];
function repStats() { const done = ST.trips.filter(t => t.status === "done" && !t.ferry), last = done.slice(-25), r = last.length ? last.reduce((a, t) => a + (t.rating || 4), 0) / last.length : 4, legs = flownLegs().filter(L => L.late != null), ot = legs.length ? legs.filter(L => L.late <= 15).length / legs.length : .9;
  const inc = ST.fleet.reduce((a, A) => a + ((A.ins && A.ins.inc) || []).filter(x => Date.now() - x.t < 365 * DAY).length, 0), score = Math.max(0, Math.min(100, Math.round((r - 3) / 2 * 60 + ot * 25 + 15 - inc * 6)));
  let tier = 0; TIERS.forEach((T, i) => { if (score >= T[1] && done.length >= T[2]) tier = i; }); return {score, tier, r, ot, inc, trips: done.length}; }
const tierOf = () => repStats().tier;
// lower tiers don't get government or VIP work on charter aircraft; higher tiers charge a brand premium
clientOp = (f => function (A) { let C = f.apply(this, arguments); try { if (A && (A.op || "charter") === "charter" && !FORCECLI) { const t = tierOf(); for (let i = 0; i < 6 && C && ((C.kind === "gov" && t < 3) || (C.vip && t < 2)); i++) C = f.apply(this, arguments); } } catch (e) {} return C; })(clientOp);
makeTrip = (f => function (A) { const t = f.apply(this, arguments); try { if (t && !t.ferry && (A.op || "charter") === "charter") { const p = TIERS[tierOf()][3]; if (p) { t.quote = Math.round(t.quote * (1 + p) / 50) * 50; t.brand = Math.round(p * 100); } } } catch (e) {} return t; })(makeTrip);

// ---------- 7. rival operators ----------
const RIVALS0 = [{n: "Aurelis Jets", base: "LSGG", fleet: 7, r: 4.5, ot: .93, c: "#8E6CF0"}, {n: "Corvane Executive", base: "EGLF", fleet: 11, r: 4.35, ot: .9, c: "#2BB3A3"}, {n: "Lumen Air Charter", base: "KTEB", fleet: 14, r: 4.6, ot: .95, c: "#E2554F"}];
function rivals() { const y = new Date().getFullYear(); if (!ST.rivals || ST.rivals.y !== y) { const old = ST.rivals; ST.rivals = {y, t: Date.UTC(y, 0, 1), L: RIVALS0.map(r => { const o = old && old.L.find(x => x.n === r.n); return {...r, fleet: o ? o.fleet : r.fleet, r: o ? o.r : r.r, ot: o ? o.ot : r.ot, rev: 0, trips: 0, took: 0}; })}; }
  const R_ = ST.rivals, now = Date.now(); while (now - R_.t > DAY) { R_.t += DAY; R_.L.forEach(r => { const n = Math.max(0, Math.round(r.fleet * (.45 + Math.random() * .35))); r.trips += n; r.rev += n * (14000 + Math.random() * 22000) * r.r / 4.5; r.r = Math.max(3.9, Math.min(4.9, r.r + (Math.random() - .5) * .04)); r.ot = Math.max(.8, Math.min(.98, r.ot + (Math.random() - .5) * .01)); if (Math.random() < .004) r.fleet++; }); }
  return R_.L; }
const myYear = () => { const y = new Date().getFullYear(), T = ST.trips.filter(t => t.status === "done" && !t.ferry && t.doneAt && new Date(t.doneAt).getFullYear() === y); return {rev: T.reduce((a, t) => a + (t.revenue || 0), 0), trips: T.length, r: T.length ? T.reduce((a, t) => a + (t.rating || 4), 0) / T.length : 0}; };
// rivals take requests you leave waiting
function rivalTick() { if (!LOADED) return; const now = Date.now(), L = rivals(); let ch = false;
  ST.offers.slice().forEach(o => { if (o.contract || o.shuttle || o.homeward || o.special && o.special.k === "organ") return; const age = (now - (o.made || now)) / 60000; if (age < 8) return; const p = .005 * (o.adv ? .4 : 1) * (o.event ? 1.6 : 1);
    if (Math.random() < p) { const r = wpick(L, L.map(x => x.fleet * x.r)); r.took++; ST.offers = ST.offers.filter(x => x.id !== o.id); ch = true; toast(`${r.n} took ${o.client.name}'s request (${o.legs[0].a} → ${o.legs[o.legs.length - 1].b}).`); } });
  if (ch) { save(); if (["req", "home"].includes(PAGE) && !document.querySelector(".ov")) render(); } }
setInterval(rivalTick, 60000);
// Charter Operator of the Year, judged on the new year: rating, punctuality, safety and growth
function awardCheck() { if (!LOADED) return; const y = new Date().getFullYear(); if (!ST.awardY) { ST.awardY = y; save(); return; } if (ST.awardY >= y) return; const yr = ST.awardY; ST.awardY = y;
  const done = ST.trips.filter(t => t.status === "done" && !t.ferry && t.doneAt && new Date(t.doneAt).getFullYear() === yr); if (done.length < 10) { save(); return; }
  const rs = repStats(), me = done.reduce((a, t) => a + (t.rating || 4), 0) / done.length * 18 + rs.ot * 12 - rs.inc * 3, field = (ST.rivals ? ST.rivals.L : RIVALS0).map(r => r.r * 18 + r.ot * 12 - Math.random() * 2);
  const place = 1 + field.filter(s => s > me).length; (ST.awards = ST.awards || []).push({y: yr, place}); save();
  modal(place === 1 ? `<h2>Charter Operator of the Year ${yr}</h2><p style="font-size:15px">Ember Aviation has won! The judges praised a ${(me / 18 > 5 ? 5 : done.reduce((a, t) => a + (t.rating || 4), 0) / done.length).toFixed(2)}★ average across ${done.length} trips, ${Math.round(rs.ot * 100)}% on-time departures and the safety record.</p><p class="why">The award shows on your Career page, and clients will notice: it's worth more Premium and Elite work.</p><div class="row"><span class="sp"></span><button class="gold" data-close>Wonderful</button></div>`
    : `<h2>Charter Operator of the Year ${yr}</h2><p>Ember Aviation finished <b>${["", "first", "second", "third", "fourth"][place]}</b> of four. The winner was ${esc((ST.rivals ? ST.rivals.L : RIVALS0).slice().sort((a, b) => b.r - a.r)[0].n)}.</p><p class="why">Higher ratings, punctual departures and no incidents win it next year.</p><div class="row"><span class="sp"></span><button class="gold" data-close>OK</button></div>`); }
setInterval(awardCheck, 10 * 60000); setTimeout(awardCheck, 8000);

// ---------- 8. special charters ----------
const SPEC = {organ: {label: "Urgent organ transfer", chip: "red", m: 1.8}, art: {label: "Fine art and valuables", chip: "gold", m: 1.4}, pet: {label: "Pet on board", chip: "", m: 1}, dip: {label: "Diplomatic bag", chip: "navy", m: 1.25}};
const PETS = [["a black Labrador", "Bramble"], ["a French bulldog", "Coco"], ["two Cavalier King Charles spaniels", "Biscuit and Hugo"], ["a Bengal cat", "Mischa"], ["a Golden Retriever", "Willow"], ["a Pomeranian", "Kiki"]];
const ARTS = ["an oil painting by an Impressionist master", "a 17th-century Dutch still life", "a set of antique Fabergé objects", "a private collection of watches", "a sculpture on loan to a museum", "a rare manuscript"];
function specialize(t, k) { const C = t.client, A = ST.fleet.find(a => a.id === t.ac); t.special = {k, label: SPEC[k].label}; t.quote = Math.round(t.quote * SPEC[k].m / 50) * 50; const P = C.pl || [];
  if (k === "organ") { const L = t.legs.filter(x => !x.pos); t.legs = L.slice(0, 1); const L0 = t.legs[0]; L0.dep = Date.now() + (45 + R(45)) * 60000; L0.pax = 2; C.kind = "medical"; C.name = "Ember Medical transplant team"; C.company = "Ember Medical"; C.purpose = "an urgent donor organ transfer"; C.pax = 2; C.vip = false; C.req = "the organ box stays in the cabin with the team";
    C.pl = [person({a: 38, b: 60, role: "Transplant surgeon"}), person({a: 28, b: 50, role: "Organ retrieval coordinator", note: "carries the organ box"})]; t.expires = Date.now() + 40 * 60000;
    C.brief = [["Purpose", `A donor organ for a patient waiting at ${cityOf(L0.b)}. The surgical team are ready: every minute counts.`], ["Time limit", "Wheels up within 90 minutes. A departure more than 30 minutes late puts the transplant at risk."], ["Ground transport", "Police-escorted ambulance at the steps on arrival."], ["Baggage", "One organ transport box (cabin), two bags of medical equipment."], ["Catering", "Water and sandwiches only."], ["Contact", `${pName(C.pl[1])}, ${C.pl[1].role}`]]; }
  if (k === "art") { const what = pick(ARTS), val = 4 + R(60); C.req = `${what} in a climate-controlled crate`; t.special.what = what; const add = [person({a: 35, b: 60, role: "Fine-art specialist, insurer's representative"}), person({a: 30, b: 50, role: "Security officer"}), person({a: 30, b: 50, role: "Security officer"})]; C.pl = P.slice(0, Math.max(1, P.length - 3)).concat(add); C.pax = C.pl.length; t.legs.forEach(L => { if (!L.pos) L.pax = C.pax; });
    C.brief = (C.brief || []).filter(b => !/Special request/.test(b[0])).concat([["Cargo", `${what[0].toUpperCase() + what.slice(1)} in a climate-controlled crate. Insured value £${val}m.`], ["Rules", "No unscheduled stops. The aircraft is guarded at every night stop (£800 a night). A late or rough flight worries the insurer."]]); }
  if (k === "pet") { const [what, name] = pick(PETS); t.special.what = `${what} (${name})`; t.quote += 400; C.brief = (C.brief || []).concat([["Pet", `${what[0].toUpperCase() + what.slice(1)}: ${name}, travelling in the cabin. Pet passport and health certificate checked; a water bowl and blanket on board. £400 cleaning fee included.`]]); }
  if (k === "dip") { C.brief = (C.brief || []).concat([["Diplomatic bag", "A sealed diplomatic bag travels with an accredited courier, who must stay with it at all times. Exempt from search under the Vienna Convention."]]); if (C.pl && C.pl.length) C.pl[C.pl.length - 1] = person({a: 30, b: 55, role: "Diplomatic courier"}); }
  return t; }
function specialTrip(A) { const k = wpick(["organ", "art", "pet", "dip"], [2, 2, 4, (A.op === "gov" || tierOf() >= 3) ? 2 : 0]); const keep = ST.set.legs, keepFt = ST.set.ftime; if (k === "organ") { ST.set.legs = 1; ST.set.ftime = 0; }
  let t = null; try { for (let i = 0; i < 6 && !t; i++) { const x = makeTrip(A); if (x && (k !== "organ" || (!x.legs[0].pos && x.legs[0].blk <= 200))) t = x; } } finally { ST.set.legs = keep; ST.set.ftime = keepFt; }
  if (t && k === "dip" && t.client.kind !== "gov" && t.client.op !== "gov") return specialize(t, "pet");
  return t ? specialize(t, k) : null; }
genOffers = (f => function (n, A) { A = A || ac(); let k = 0; try { if (A && n >= 2 && Math.random() < .18 && (ST.set.when || "soon") === "soon" && !(typeof mxDown === "function" && mxDown(A))) { const t = specialTrip(A); if (t && fitsCal(A, t)) { ST.offers.unshift(t); k = 1; } } } catch (e) {} return k + f.call(this, Math.max(0, n - k), A); })(genOffers);
offerHTML = (f => function (o) { let h = f(o); try { if (o.special) h = h.replace('<div style="margin:10px 0">', `<div class="row" style="margin-top:8px"><span class="chip ${SPEC[o.special.k].chip}">${esc(o.special.label)}${o.special.what ? `: ${esc(o.special.what)}` : ""}</span>${o.special.k === "organ" ? `<span class="why">wheels up within 90 minutes · answer quickly</span>` : (o.special.k === "pet" ? `<span class="why">£400 cleaning fee included</span>` : `<span class="why">+${Math.round((SPEC[o.special.k].m - 1) * 100)}% premium</span>`)}</div><div style="margin:10px 0">`);
  if (o.brand) h = h.replace('<div style="margin:10px 0">', `<div class="row" style="margin-top:6px"><span class="why">${esc(TIERS[tierOf()][0])}: +${o.brand}% on the price</span></div><div style="margin:10px 0">`); } catch (e) {} return h; })(offerHTML);
legScore = (f => function (t, L, x) { const r = f.apply(this, arguments); try { if (!r || !t.special) return r; const k = t.special.k, fpm = Math.abs(L.fpm || 0), late = x && x.off ? (x.off - L.dep) / 60000 : 0;
  if (k === "organ") { if (late > 30) { r.s -= 30; r.fb.push(["-", "the delay put the transplant at risk"]); } else { r.s += 6; r.fb.push(["+", "the organ arrived in time; the transplant went ahead"]); } }
  if (k === "art") { if (fpm > 300 || late > 30) { r.s -= 10; r.fb.push(["-", "the insurer's specialist was unhappy with the handling"]); } else { r.s += 3; r.fb.push(["+", "the crate arrived perfectly"]); } }
  if (k === "pet" && fpm > 350) { r.s -= 5; r.fb.push(["-", "the landing frightened the dog"]); }
  r.s = Math.max(0, Math.min(100, r.s)); } catch (e) {} return r; })(legScore);

// ---------- 9. crew night stops ----------
const HOTELS = {budget: ["Budget", 140, -1.5], business: ["Business", 260, .5], luxury: ["Luxury", 520, 2]};
const crewN = T => T.seats <= 8 ? 2 : T.seats <= 14 ? 3 : T.seats <= 19 ? 4 : 6;
const hotelK = () => HOTELS[ST.set.hotel] ? ST.set.hotel : "business";
estCosts = (f => function (trip) { const c = f.apply(this, arguments); try { const A = ST.fleet.find(a => a.id === trip.ac), T = typeOf(A), n = crewN(T), h = HOTELS[hotelK()], sec = trip.special && trip.special.k === "art" ? 800 : 0, crew = Math.round(c.nights * (n * (h[1] + 70) + sec)); c.total += crew - c.crew; c.crew = crew; c.crewN = n; } catch (e) {} return c; })(estCosts);
// at least 10 hours' rest between a late arrival and an early departure
makeTrip = (f => function (A) { const t = f.apply(this, arguments); try { if (!t) return t; for (let i = 1; i < t.legs.length; i++) { const P = t.legs[i - 1], L = t.legs[i], arr = P.dep + P.blk * 60000, gap = L.dep - arr; if (gap > 3 * HOUR && gap < 10 * HOUR && (hourIn(arr, P.b) >= 18 || hourIn(L.dep, L.a) < 9)) { const sh = 10 * HOUR - gap; for (let j = i; j < t.legs.length; j++) t.legs[j].dep += sh; t.rest = true; } } } catch (e) {} return t; })(makeTrip);
const morale = () => ST.crewMorale == null ? (ST.crewMorale = 75) : ST.crewMorale;
completeTrip = (f => function (tid) { const t = byTrip(tid), was = t && t.status, r = f.apply(this, arguments); try { if (t && was !== "done" && t.status === "done") { const n = estCosts(t).nights; if (n) { ST.crewMorale = Math.max(40, Math.min(100, morale() + n * HOTELS[hotelK()][2])); save(); } } } catch (e) {} return r; })(completeTrip);
legScore = (f => function (t, L, x) { const r = f.apply(this, arguments); try { if (r) { const d = Math.round((morale() - 75) / 6); if (d) { r.s = Math.max(0, Math.min(100, r.s + d)); if (Math.abs(d) >= 2) r.fb.push([d > 0 ? "+" : "-", d > 0 ? "the crew were on top form" : "the crew seemed tired and flat"]); } } } catch (e) {} return r; })(legScore);
legsTable = (f => function (t) { let h = f.apply(this, arguments); try { if (t && t.legs && !t.ferry) { const c = estCosts(t); if (c.nights) h += `<div class="why" style="margin-top:6px">Crew: ${c.crewN} · ${c.nights} night stop${c.nights > 1 ? "s" : ""} at ${HOTELS[hotelK()][0].toLowerCase()} hotels (${money(c.crew)})${t.rest ? " · schedule moved to give the crew 10 hours' rest" : ""}</div>`; } } catch (e) {} return h; })(legsTable);
simCardHTML = (f => function () { return f() + `<div class="card"><h2>Crew hotels</h2><p class="why">Where your crews stay on night stops. Better hotels cost more but keep the crew sharp, and passengers notice. Crew morale is now <b>${Math.round(morale())}</b>/100.</p>
  <label>Hotel standard<select id="sHotel">${Object.entries(HOTELS).map(([k, v]) => `<option value="${k}" ${k === hotelK() ? "selected" : ""}>${v[0]}: ${money(v[1])} a room a night</option>`).join("")}</select></label></div>`; })(simCardHTML);
document.addEventListener("change", e => { if (e.target.id === "sHotel") { ST.set.hotel = e.target.value; save(); toast(`Crews will stay at ${HOTELS[hotelK()][0].toLowerCase()} hotels.`); } });

// ---------- 4. recurring shuttles ----------
function tzOff(tz, t) { try { const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"}).formatToParts(new Date(t)).map(x => [x.type, x.value])); return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - t) / 60000; } catch (e) { return 0; } }
const localAt = (ymd, hh, mm, tz) => { const g = Date.UTC(ymd[0], ymd[1], ymd[2], hh, mm); return g - tzOff(tz, g) * 60000; };
const DAYN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function shuttleOffer(A) { if (!A) return null; const T = typeOf(A), from = A.base, cand = [...new Set([...CITY, ...CAPS, ...Object.values(DEST).flat()])].filter(k => AP[k] && k !== from && (d => d >= 150 && d <= Math.min(1100, T.range * .45))(nm(from, k)) && legOK(T, from, k) && legOK(T, k, from)); if (!cand.length) return null;
  const to = pick(cand), days = pick([[1, 5], [1, 3, 5], [2, 4], [1, 4], [1, 2, 3, 4, 5]]), weeks = pick([6, 8, 10, 12]), co = pick(CO), lead = person({a: 38, b: 64, role: pick(["Chief Executive Officer", "Managing Director", "Head of European Operations"])}), pax = Math.min(T.seats, 3 + R(5));
  const blk = blockMin(from, to, T), quote = Math.round(((2 * blk / 60) + .5) * T.rate * .92 / 50) * 50 + feeFor(to) + feeFor(from);
  const nx = new Date(); nx.setUTCDate(nx.getUTCDate() + ((8 - nx.getUTCDay()) % 7 || 7));
  return {id: Date.now() + R(1e4), ac: A.id, reg: A.reg, from, to, days, weeks, out: [7, pick([0, 15, 30])], back: [pick([17, 18, 19]), pick([0, 30])], start: [nx.getUTCFullYear(), nx.getUTCMonth(), nx.getUTCDate()], co, lead: pName(lead) + ", " + lead.role, leadP: lead, pax, quote, blk, made: Date.now(), expires: Date.now() + 2 * DAY}; }
function shuttleTrips(so) { const A = ST.fleet.find(a => a.id === so.ac), T = typeOf(A), out = []; if (!A) return out;
  for (let d = 0; d < so.weeks * 7; d++) { const dt = new Date(Date.UTC(so.start[0], so.start[1], so.start[2] + d)); if (!so.days.includes(dt.getUTCDay())) continue; const ymd = [dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()];
    const d1 = localAt(ymd, so.out[0], so.out[1], tzOf(so.from)), d2 = localAt(ymd, so.back[0], so.back[1], tzOf(so.to)), cs = nextCS(A, 2), mk = (a, b, dep, c) => ({a, b, dep, blk: so.blk, pax: so.pax, d: Math.round(nm(a, b)), fuel: Math.round(so.blk / 60 * T.burn * 1.08 + T.burn * .75), toReq: toReq(T, a, nm(a, b)), ldReq: ldReq(T, b), cs: c});
    const C = {kind: "business", op: "corporate", name: so.lead.split(",")[0], company: so.co, purpose: `the ${so.days.map(x => DAYN[x]).join("/")} shuttle to ${cityOf(so.to)}`, pax: so.pax, key: `shuttle|${so.co}`};
    const t = {id: Date.now() + R(1e6) + d, ac: A.id, reg: A.reg, type: T.name, client: C, shape: "return", legs: [mk(so.from, so.to, d1, cs[0]), mk(so.to, so.from, d2, cs[1])], quote: so.quote, made: Date.now(), status: "booked", shuttle: so.id};
    try { C.pl = manifest(t); C.pl[0] = Object.assign(so.leadP, {role: so.leadP.role}); C.brief = briefFor(t); } catch (e) {} out.push(t); }
  return out; }
function shuttleAccept(id) { const so = (ST.shOffers || []).find(x => x.id === id); if (!so) return; const A = ST.fleet.find(a => a.id === so.ac); ST.shOffers = ST.shOffers.filter(x => x.id !== id);
  const all = shuttleTrips(so), ok = all.filter(t => fitsCal(A, t)); ok.forEach(t => ST.trips.push(t)); (ST.shuttles = ST.shuttles || []).push({...so, leadP: undefined, status: "active", strikes: 0, total: ok.length, skipped: all.length - ok.length}); save();
  toast(`Shuttle signed: ${so.co}, ${so.from}–${so.to}, ${ok.length} days booked${all.length - ok.length ? ` (${all.length - ok.length} clashed with other bookings and were left out)` : ""}.`); render(); }
// three late departures and the client cancels the rest
completeTrip = (f => function (tid) { const t = byTrip(tid), was = t && t.status, r = f.apply(this, arguments); try { if (t && t.shuttle && was !== "done" && t.status === "done") { const S = (ST.shuttles || []).find(s => s.id === t.shuttle); if (S && S.status === "active") { if (t.legs.some(L => L.late > 15)) { S.strikes++; toast(`${S.co}: late shuttle departure (${S.strikes} of 3 allowed).`); }
  if (S.strikes >= 3) { S.status = "cancelled"; ST.trips.forEach(x => { if (x.shuttle === S.id && x.status === "booked") x.status = "cancelled"; }); save(); setTimeout(() => modal(`<h2>${esc(S.co)} cancelled the shuttle</h2><p>After three late departures, they've cancelled the remaining flights between ${S.from} and ${S.to}.</p><div class="row"><span class="sp"></span><button class="gold" data-close>OK</button></div>`), 300); } save(); } } } catch (e) {} return r; })(completeTrip);
function shuttleTick() { if (!LOADED || !ST.fleet.length || tierOf() < 1) return; ST.shOffers = (ST.shOffers || []).filter(o => o.expires > Date.now()); if (ST.shOffers.length >= 1 || Math.random() > .06) return;
  const A = pick(ST.fleet.filter(a => !mxDown(a) && ["charter", "corporate"].includes(a.op || "charter"))), so = A && shuttleOffer(A); if (!so) return; ST.shOffers.push(so); save(); toast(`Shuttle offer: ${so.co} wants a regular ${so.from}–${so.to} shuttle on ${A.reg}.`); notify("Ember Aviation · shuttle offer", `${so.co}: ${so.from} to ${so.to}, ${so.days.map(x => DAYN[x]).join("/")} for ${so.weeks} weeks.`); }
setInterval(shuttleTick, 30 * 60000); setTimeout(shuttleTick, 90000);
const shCard = so => `<div class="offer"><div class="row"><b>${esc(so.co)}</b><span class="chip navy">Shuttle · ${so.weeks} weeks</span><span class="sp"></span><span class="why">answer by ${dLocal(so.expires, "Europe/London")}</span></div>
  <p style="margin:6px 0"><b>${so.from} ⇄ ${so.to}</b> (${esc(cityOf(so.from))} – ${esc(cityOf(so.to))}) every <b>${so.days.map(x => DAYN[x]).join(", ")}</b> on ${esc(so.reg)}: out at ${String(so.out[0]).padStart(2, "0")}:${String(so.out[1]).padStart(2, "0")}, back at ${String(so.back[0]).padStart(2, "0")}:${String(so.back[1]).padStart(2, "0")} local, ${so.pax} passengers led by ${esc(so.lead)}. Starts ${new Date(Date.UTC(...so.start)).toLocaleDateString("en-GB", {weekday: "short", day: "numeric", month: "short", timeZone: "UTC"})}.</p>
  <p class="why" style="margin:0">${money(so.quote)} a day (${so.days.length * so.weeks} days, about ${money(so.quote * so.days.length * so.weeks)} in all). Three late departures and they cancel the rest.</p><div class="row" style="margin-top:8px"><span class="sp"></span><button class="ghost" data-shno="${so.id}">Decline</button><button class="gold" data-shyes="${so.id}">Sign the shuttle</button></div></div>`;
rReq = (f => function () { f(); try { if ((ST.shOffers || []).length) $("pane-req").insertAdjacentHTML("afterbegin", `<div class="card"><h2>Shuttle offers</h2>${ST.shOffers.map(shCard).join("")}</div>`); } catch (e) {} })(rReq);
rCli = (f => function () { f(); try { const S = ST.shuttles || []; $("pane-cli").insertAdjacentHTML("afterbegin", `<div class="card"><h2>Shuttles</h2>${(ST.shOffers || []).map(shCard).join("")}${S.length ? `<table><thead><tr><th>Client</th><th>Route</th><th>Days</th><th class="n">Flown</th><th class="n">Late</th><th>Status</th><th></th></tr></thead><tbody>${S.slice().reverse().map(s => { const tr = ST.trips.filter(t => t.shuttle === s.id), done = tr.filter(t => t.status === "done").length; return `<tr><td><b>${esc(s.co)}</b></td><td>${s.from} ⇄ ${s.to}</td><td>${s.days.map(x => DAYN[x]).join(", ")}</td><td class="n">${done} of ${s.total}</td><td class="n ${s.strikes ? "bad" : ""}">${s.strikes}/3</td><td>${s.status === "active" ? `<span class="chip ok">Active</span>` : `<span class="chip ${s.status === "cancelled" ? "red" : ""}">${s.status === "cancelled" ? "Cancelled" : "Ended"}</span>`}</td><td class="n">${s.status === "active" ? `<button class="ghost" data-shend="${s.id}">End early</button>` : ""}</td></tr>`; }).join("")}</tbody></table>` : (ST.shOffers || []).length ? "" : `<p class="why">Corporate clients offer regular shuttles once you're an Established operator (see Career).</p>`}</div>`); } catch (e) { console.error(e); } })(rCli);
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b;
  if ((b = g("[data-shyes]"))) return shuttleAccept(+b.dataset.shyes); if ((b = g("[data-shno]"))) { ST.shOffers = (ST.shOffers || []).filter(x => x.id !== +b.dataset.shno); save(); return render(); }
  if ((b = g("[data-shend]"))) { const S = (ST.shuttles || []).find(s => s.id === +b.dataset.shend); if (S && confirm(`End the ${S.co} shuttle and cancel its remaining flights?`)) { S.status = "ended"; ST.trips.forEach(x => { if (x.shuttle === S.id && x.status === "booked") x.status = "cancelled"; }); save(); render(); } } });

// ---------- reputation, league and awards on Career; tier on the home screen ----------
rCar = (f => function () { f(); try { const rs = repStats(), T = TIERS[rs.tier], nx = TIERS[rs.tier + 1], L = rivals(), me = myYear(), rows = L.map(r => ({n: r.n, c: r.c, fleet: r.fleet, r: r.r, ot: r.ot, rev: r.rev, trips: r.trips, took: r.took})).concat([{n: "Ember Aviation (you)", c: "#B08A45", fleet: ST.fleet.length, r: me.r || rs.r, ot: rs.ot, rev: me.rev, trips: me.trips, me: true}]).sort((a, b) => b.rev - a.rev);
  $("pane-car").insertAdjacentHTML("afterbegin", `<div class="grid g2"><div class="card"><h2>Reputation</h2><div class="row"><b style="font-family:Barlow;font-size:26px">${esc(T[0])}</b><span class="sp"></span><span class="chip gold">${rs.score}/100</span></div>${bar(rs.score)}
    <p class="why">From your last 25 trips (${rs.r.toFixed(2)}★), on-time departures (${Math.round(rs.ot * 100)}%) and incidents this year (${rs.inc}). ${nx ? `<b>${esc(nx[0])}</b> needs ${nx[1]}/100 and ${nx[2]} trips (you have ${rs.trips}).` : "The top tier."}</p>
    <p class="why" style="margin:0">Established: corporate shuttles, VIP clients. Premium: +6% on prices. Elite: government and royal charters, +10%.${(ST.awards || []).filter(a => a.place === 1).length ? ` · 🏆 Charter Operator of the Year ${(ST.awards || []).filter(a => a.place === 1).map(a => a.y).join(", ")}` : ""}</p></div>
    <div class="card"><h2>League table ${new Date().getFullYear()}</h2><table><thead><tr><th>#</th><th>Operator</th><th class="n">Fleet</th><th class="n">Rating</th><th class="n">On time</th><th class="n">Revenue</th></tr></thead><tbody>${rows.map((r, i) => `<tr style="${r.me ? "font-weight:700" : ""}"><td>${i + 1}</td><td><span style="color:${r.c}">●</span> ${esc(r.n)}${r.took ? `<div class="why">took ${r.took} of your requests</div>` : ""}</td><td class="n">${r.fleet}</td><td class="n">${r.r ? r.r.toFixed(2) : "–"}</td><td class="n">${Math.round(r.ot * 100)}%</td><td class="n">${money(r.rev)}</td></tr>`).join("")}</tbody></table><p class="why" style="margin:0">Rivals take requests you leave waiting. Charter Operator of the Year is judged each New Year on rating, punctuality and safety (at least 10 trips).</p></div></div>`); } catch (e) { console.error(e); } })(rCar);
rHome = (f => function () { f(); try { const s = document.querySelector("#pane-home .hhi span"); if (s) s.innerHTML += ` · ${esc(TIERS[tierOf()][0])}`; } catch (e) {} })(rHome);

// last, so the check sees the final schedule (after crew-rest changes)
makeTrip = (f => function (A) { for (let i = 0; i < 10; i++) { const t = f.apply(this, arguments); if (!t || !A || fitsCal(A, t)) return t; } return null; })(makeTrip);
// keep the top bar on one line: Settings is in the dock and the status bar
document.head.insertAdjacentHTML("beforeend", `<style>body.tab .top [data-opendrawer],body.tab .top #xpPill{display:none}body.tab .top select{font-size:13px;padding-right:28px}body.tab .top #acPick{min-width:210px}</style>`);

// =====================================================================
// 0.17: interface: home screen in two swipeable pages; request cards; a top bar that fits the page; page icons; banners
// =====================================================================
// the most-used apps on the first page
{ const first = ["req", "trips", "live", "fleet", "cal", "fin", "log", "cli", "mx", "mkt", "car", "set"], order = first.concat(APPSH.map(a => a[0]).filter(k => !first.includes(k))), byK = Object.fromEntries(APPSH.map(a => [a[0], a]));
  const re = order.map(k => byK[k]).filter(Boolean); APPSH.length = 0; re.forEach(a => APPSH.push(a)); }
const HPER = 12;
rHome = (f => function () { f(); try { const g = document.querySelector("#pane-home .hgrid"); if (!g) return; const pages = []; for (let i = 0; i < APPSH.length; i += HPER) pages.push(APPSH.slice(i, i + HPER)); const n = pages.length, p = Math.min(ST.set.hpage || 0, n - 1);
  g.outerHTML = `<div class="hpager" data-pages="${n}"><button class="hpar l" data-hpage="-1" aria-label="Previous page" ${p ? "" : "hidden"}>‹</button><div class="hpview"><div class="hptrack" style="transform:translateX(-${p * 100}%)">${pages.map(P => `<div class="hgrid">${P.map(a => gIcon(a, true)).join("")}</div>`).join("")}</div></div><button class="hpar r" data-hpage="1" aria-label="Next page" ${p < n - 1 ? "" : "hidden"}>›</button></div>
    <div class="hdots" role="tablist">${pages.map((_, i) => `<button class="${i === p ? "on" : ""}" data-hpgo="${i}" aria-label="Page ${i + 1}"></button>`).join("")}</div>`; } catch (e) { console.error(e); } })(rHome);
function hGo(p) { const v = document.querySelector(".hpager"); if (!v) return; const n = +v.dataset.pages; p = Math.max(0, Math.min(n - 1, p)); ST.set.hpage = p; save();
  v.querySelector(".hptrack").style.transform = `translateX(-${p * 100}%)`; v.querySelector(".hpar.l").hidden = !p; v.querySelector(".hpar.r").hidden = p >= n - 1; document.querySelectorAll(".hdots button").forEach((b, i) => b.classList.toggle("on", i === p)); }
document.addEventListener("click", e => { const a = e.target.closest("[data-hpage]"); if (a) { hGo((ST.set.hpage || 0) + +a.dataset.hpage); return; } const d = e.target.closest("[data-hpgo]"); if (d) hGo(+d.dataset.hpgo); });
// swipe, scroll wheel and arrow keys turn the page
{ let x0 = null, wl = 0; document.addEventListener("pointerdown", e => { if (e.target.closest(".hpview")) x0 = e.clientX; });
  document.addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) { hGo((ST.set.hpage || 0) + (dx < 0 ? 1 : -1)); e.preventDefault(); } });
  document.addEventListener("wheel", e => { if (PAGE !== "home" || !e.target.closest(".hpview") || Math.abs(e.deltaX) < Math.abs(e.deltaY) * .8 && Math.abs(e.deltaY) < 40) return; const now = Date.now(); if (now - wl < 600) return; wl = now; hGo((ST.set.hpage || 0) + ((e.deltaX || e.deltaY) > 0 ? 1 : -1)); }, {passive: true});
  document.addEventListener("keydown", e => { if (PAGE !== "home" || document.querySelector(".ov") || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || "")) return; if (e.key === "ArrowRight") hGo((ST.set.hpage || 0) + 1); if (e.key === "ArrowLeft") hGo((ST.set.hpage || 0) - 1); }); }
// request cards: the aircraft's colour, when it leaves, and the numbers that matter
offerHTML = (f => function (o) { let h = f(o); try { const A = ST.fleet.find(a => a.id === o.ac) || {reg: o.reg}, L0 = o.legs.find(L => !L.pos) || o.legs[0], c = estCosts(o), prof = o.quote - c.total;
  h = h.replace('<div class="offer">', `<div class="offer oc" style="--ac:${acCol(A)}">`);
  h = h.replace('<div style="margin:10px 0">', `<div class="ocdep"><span>Departs <b>${dLocal(L0.dep, tzOf(L0.a))} ${tLocal(L0.dep, tzOf(L0.a))}</b> local from ${esc(L0.a)}</span><span>${o.legs.filter(L => !L.pos).length} leg${o.legs.filter(L => !L.pos).length === 1 ? "" : "s"} · ${hm(c.hours * 60)} flying · ${c.nights ? `${c.nights} night${c.nights > 1 ? "s" : ""} away` : "back the same day"}</span><span class="${prof >= 0 ? "ok" : "bad"}">profit ${money(prof)}</span></div><div style="margin:10px 0">`); } catch (e) {} return h; })(offerHTML);
rReq = (f => function () { f(); try { const n = ST.offers.filter(o => ST.fleet.some(a => a.id === o.ac)).length, h = [...document.querySelectorAll("#pane-req .card h2")].find(x => x.textContent === "Charter requests"); if (h) h.innerHTML = `Charter requests <span class="chip">${n}</span>`; } catch (e) {} })(rReq);
// the request filters only where they're used; each page title gets its app's icon
{ const _r = render; render = function () { _r.apply(this, arguments); try { const onReq = PAGE === "req"; ["legSel", "ftSel", "whenSel", "findBtn"].forEach(id => { const el = $(id); if (el) el.style.display = onReq ? "" : "none"; });
  const t = $("title"), a = APPSH.find(x => x[0] === PAGE) || (PAGE === "live" ? APPSH.find(x => x[0] === "live") : null); let ic = $("titleIco"); if (!ic && t) { t.insertAdjacentHTML("beforebegin", `<span id="titleIco" class="tico"></span>`); ic = $("titleIco"); }
  if (ic) { if (a) { ic.style.setProperty("--t", a[3]); ic.innerHTML = hic(a[2], 22); ic.style.display = ""; } else ic.style.display = "none"; } } catch (e) {} }; }
document.head.insertAdjacentHTML("beforeend", `<style>
/* home pages */
.hpager{position:relative;max-width:900px;margin:0 auto}.hpview{overflow:hidden;padding:6px 0 4px;touch-action:pan-y}.hptrack{display:flex;transition:transform .45s cubic-bezier(.2,.8,.25,1)}.hptrack>.hgrid{flex:0 0 100%;max-width:none;margin:0;align-content:start}
.hpar{position:absolute;top:50%;transform:translateY(-60%);z-index:2;width:38px;height:38px;border-radius:50%;padding:0;font-size:22px;line-height:1;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(12px)}.hpar.l{left:-54px}.hpar.r{right:-54px}.hpar:hover{background:rgba(255,255,255,.26)}
@media(max-width:1100px){.hpar.l{left:-8px}.hpar.r{right:-8px}}
.hdots{display:flex;justify-content:center;gap:9px;margin:14px 0 6px}.hdots button{width:8px;height:8px;padding:0;border-radius:50%;background:rgba(255,255,255,.35);border:0}.hdots button.on{background:#fff;width:22px;border-radius:5px}
/* request cards */
#pane-req .offer.oc{background:var(--card);border:1px solid var(--line);border-left:5px solid var(--ac);border-radius:20px;padding:16px 20px;margin-bottom:14px;box-shadow:0 1px 2px rgba(20,30,60,.06),0 10px 28px rgba(20,30,60,.06)}
#pane-req .offer.oc .row:first-child b[style*="Barlow"]{font-size:26px!important}
.ocdep{display:flex;flex-wrap:wrap;gap:6px 18px;margin:10px 0 0;font-size:13px;color:var(--mute)}.ocdep b{color:var(--ink)}.ocdep .ok{color:#1E9E5A;font-weight:600}.ocdep .bad{color:var(--red);font-weight:600}
.offer table th,.offer table td{padding:6px 8px;font-size:13px}.offer table td .why{font-size:11.5px}
#pane-req .card .row>[data-find]{display:none}
main table tbody tr:hover{background:color-mix(in srgb,var(--fill) 70%,transparent)}
/* title icon */
.tico{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:12px;color:#fff;margin-right:-4px;background:radial-gradient(120% 90% at 30% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 55%),linear-gradient(155deg,var(--t),color-mix(in srgb,var(--t) 70%,#000));box-shadow:inset 0 1px 1px rgba(255,255,255,.6),0 4px 10px color-mix(in srgb,var(--t) 35%,transparent)}
/* banners instead of a toast over the content */
#toast{top:5px!important;bottom:auto!important;padding-top:8px!important;padding-bottom:8px!important;transform:translate(-50%,-14px)!important;background:linear-gradient(150deg,rgba(26,38,74,.94),rgba(14,22,46,.96))!important;backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.18);border-radius:16px!important;padding:12px 18px!important;box-shadow:0 14px 36px rgba(3,8,26,.4);font-size:14px;max-width:min(680px,86vw)!important;z-index:70!important}
#toast.on{transform:translate(-50%,0)!important}
</style>`);

// =====================================================================
// 0.18: year in review (with a picture to save and share); right-click quick actions on any aircraft;
// client gifts, loyalty and milestone perks; ramp checks by the aviation authorities
// =====================================================================
// ---------- 4. year in review ----------
function yearStats(y) { const T = ST.trips.filter(t => t.status === "done" && t.doneAt && new Date(t.doneAt).getFullYear() === y), L = flownLegs().filter(x => new Date(x.done).getFullYear() === y), P = T.filter(t => !t.ferry);
  const cnt = (a, k) => { const m = {}; a.forEach(x => { const v = k(x); if (v) m[v] = (m[v] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1])[0]; };
  const apts = new Set(L.flatMap(x => [x.a, x.b])), ctry = new Set([...apts].map(k => AP[k] && AP[k].k).filter(Boolean)), fp = L.filter(x => x.fpm), best = fp.length ? fp.reduce((a, b) => Math.abs(b.fpm) < Math.abs(a.fpm) ? b : a) : null, longest = L.length ? L.reduce((a, b) => (b.d || 0) > (a.d || 0) ? b : a) : null;
  const byCli = {}; P.forEach(t => { const k = t.client.company || t.client.name; byCli[k] = (byCli[k] || 0) + (t.revenue || 0); }); const top = Object.entries(byCli).sort((a, b) => b[1] - a[1])[0];
  const mon = {}; L.forEach(x => { const k = new Date(x.done).getMonth(); mon[k] = (mon[k] || 0) + (x.act || x.blk); }); const bm = Object.entries(mon).sort((a, b) => b[1] - a[1])[0];
  return {y, trips: P.length, legs: L.length, hours: L.reduce((a, x) => a + (x.act || x.blk), 0) / 60, nm: L.reduce((a, x) => a + (x.d || 0), 0), pax: L.reduce((a, x) => a + (x.pax || 0), 0), apts: apts.size, ctry: ctry.size, fav: cnt(L, x => x.b), best, longest, top,
    rev: P.reduce((a, t) => a + (t.revenue || 0), 0), profit: T.reduce((a, t) => a + (t.profit || 0), 0), pay: T.reduce((a, t) => a + (t.pay || 0), 0), rating: P.length ? P.reduce((a, t) => a + (t.rating || 4), 0) / P.length : 0, avgFpm: fp.length ? fp.reduce((a, x) => a + Math.abs(x.fpm), 0) / fp.length : 0,
    events: new Set(P.map(t => t.event).filter(Boolean)).size, busy: bm ? new Date(2000, +bm[0], 1).toLocaleDateString("en-GB", {month: "long"}) : "", award: (ST.awards || []).find(a => a.y === y)}; }
// the poster, drawn on a canvas so it can be saved as a picture
function yearPoster(s) { const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  const bg = g.createLinearGradient(0, 0, W * .6, H); bg.addColorStop(0, "#0A1330"); bg.addColorStop(.55, "#16285A"); bg.addColorStop(1, "#2A2540"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * .1, H * 1.05, 10, W * .1, H * 1.05, W * .9); glow.addColorStop(0, "rgba(217,182,110,.55)"); glow.addColorStop(1, "rgba(217,182,110,0)"); g.fillStyle = glow; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-20, H * .78); g.bezierCurveTo(W * .35, H * .66, W * .6, H * .58, W + 20, H * .3); g.stroke();
  const T = (t, x, y, f, col, al) => { g.font = f; g.fillStyle = col || "#fff"; g.textAlign = al || "left"; g.fillText(t, x, y); };
  T("EMBER AVIATION", 72, 110, "600 30px Barlow, Inter, sans-serif", "rgba(255,255,255,.8)"); T(`${s.y} in review`, 72, 190, "600 76px Barlow, Inter, sans-serif"); T(`${ST.pilot || "Pilot"} · ${rankOf(careerStats().hours)[0]}`, 72, 240, "400 30px Inter, sans-serif", "rgba(255,255,255,.75)");
  const tiles = [["Hours flown", s.hours.toFixed(1)], ["Trips", fmtN(s.trips)], ["Nautical miles", fmtN(Math.round(s.nm))], ["Passengers", fmtN(s.pax)], ["Airports", fmtN(s.apts)], ["Countries", fmtN(s.ctry)]];
  tiles.forEach(([k, v], i) => { const x = 72 + (i % 3) * 318, y = 300 + Math.floor(i / 3) * 190; g.fillStyle = "rgba(255,255,255,.1)"; g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x, y, 294, 166, 26); g.fill(); g.stroke(); T(v, x + 26, y + 92, "600 62px Barlow, Inter, sans-serif"); T(k.toUpperCase(), x + 26, y + 136, "600 20px Inter, sans-serif", "rgba(255,255,255,.7)"); });
  const lines = [["Best landing", s.best ? `${Math.abs(s.best.fpm)} fpm · ${s.best.cs} into ${s.best.b}` : "–"], ["Longest flight", s.longest ? `${s.longest.a} → ${s.longest.b} · ${fmtN(s.longest.d)} nm` : "–"], ["Favourite destination", s.fav ? `${s.fav[0]} · ${cityOf(s.fav[0])} (${s.fav[1]}×)` : "–"],
    ["Top client", s.top ? `${s.top[0]} · ${money(s.top[1])}` : "–"], ["Average rating", s.rating ? `${s.rating.toFixed(2)} ★` : "–"], ["Company revenue", money(s.rev)], ["Busiest month", s.busy || "–"]];
  lines.forEach(([k, v], i) => { const y = 720 + i * 72; T(k, 72, y, "500 26px Inter, sans-serif", "rgba(255,255,255,.65)"); T(v.length > 42 ? v.slice(0, 41) + "…" : v, W - 72, y, "600 30px Inter, sans-serif", "#fff", "right"); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(72, y + 22, W - 144, 1.5); });
  if (s.award && s.award.place === 1) T("🏆  Charter Operator of the Year", W / 2, 1270, "600 34px Barlow, Inter, sans-serif", "#F3DDA6", "center"); else T("embergroup · Ember Aviation", W / 2, 1270, "500 24px Inter, sans-serif", "rgba(255,255,255,.55)", "center");
  return c; }
function yearReview(y) { y = y || new Date().getFullYear(); const s = yearStats(y), cur = y === new Date().getFullYear(), c = yearPoster(s), url = c.toDataURL("image/png"); YRURL = url;
  modal(`<h2>${cur ? `${y} so far` : `${y} in review`}</h2><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start"><img src="${url}" alt="${y} in review" style="width:100%;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.25)">
    <div class="why" style="line-height:1.7"><b style="color:var(--ink)">${s.trips} trip${s.trips === 1 ? "" : "s"}, ${s.hours.toFixed(1)} hours.</b><br>${fmtN(Math.round(s.nm))} nm to ${s.apts} airports in ${s.ctry} countries with ${fmtN(s.pax)} passengers.<br>Average landing ${s.avgFpm ? Math.round(s.avgFpm) + " fpm" : "–"}; best ${s.best ? Math.abs(s.best.fpm) + " fpm" : "–"}.<br>Events flown: ${s.events}.<br>Company profit ${money(s.profit)}; your pay ${money(s.pay)}.${s.award ? `<br>Charter Operator of the Year: ${["", "winner", "second", "third", "fourth"][s.award.place]}.` : ""}</div></div>
    <div class="row" style="margin-top:12px">${[new Date().getFullYear() - 1, new Date().getFullYear()].map(x => `<button class="ghost ${x === y ? "on" : ""}" data-yr="${x}">${x}</button>`).join("")}<span class="sp"></span><button class="ghost" data-close>Close</button><button class="gold" data-yrsave="${y}">Save the picture</button></div>`); }
let YRURL = null;
async function yearSave(y) { if (!YRURL) return; const name = `Ember Aviation ${y} in review.png`, bin = Uint8Array.from(atob(YRURL.split(",")[1]), ch => ch.charCodeAt(0));
  try { if (DESK) { const p = await Neutralino.os.showSaveDialog("Save your year in review", {defaultPath: name, filters: [{name: "PNG image", extensions: ["png"]}]}); if (p) { await Neutralino.filesystem.writeBinaryFile(p, bin.buffer); toast(`Saved: ${p}`); } return; } } catch (e) {}
  const a = document.createElement("a"); a.href = YRURL; a.download = name; a.click(); }
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b; if ((b = g("[data-yr]"))) return yearReview(+b.dataset.yr); if ((b = g("[data-yrsave]"))) return yearSave(+b.dataset.yrsave); if (g("[data-yrview]")) return yearReview(); });
// in January, the year just gone opens by itself once
function yearAuto() { if (!LOADED) return; const now = new Date(), y = now.getFullYear() - 1; if (now.getMonth() !== 0 || (ST.yrShown || 0) >= y) return; if (yearStats(y).legs < 3) { ST.yrShown = y; save(); return; } if (document.querySelector(".ov")) return; ST.yrShown = y; save(); yearReview(y); }
setInterval(yearAuto, 5 * 60000); setTimeout(yearAuto, 12000);
rCar = (f => function () { f(); try { $("pane-car").insertAdjacentHTML("afterbegin", `<div class="card" style="display:flex;align-items:center;gap:14px"><div><h2 style="margin:0">Year in review</h2><p class="why" style="margin:4px 0 0">Your year in numbers, with a picture to save and share.</p></div><span class="sp"></span><button class="gold" data-yrview>${new Date().getFullYear()} so far</button></div>`); } catch (e) {} })(rCar);

// ---------- 8. quick actions: right-click any aircraft ----------
document.body.insertAdjacentHTML("beforeend", `<div id="qa" role="menu" aria-label="Aircraft actions"></div>`);
function qaOpen(A, x, y) { const m = $("qa"), M = typeof mxS === "function" ? mxS(A) : {}, k = A.loc || A.base, it = (attr, ic, t, dis) => `<button role="menuitem" ${attr} ${dis ? "disabled" : ""}>${hic(ic, 17)}<span>${t}</span></button>`;
  m.innerHTML = `<div class="qah"><b>${esc(A.reg)}</b><span>${esc(typeOf(A).name)} · at ${esc(k)} · ${acStat(A)[1]}</span></div>
    ${it(`data-qafind="${A.id}"`, "find", "Find requests")}${it(`data-qacal="${A.id}"`, "cal", "Find bookings weeks ahead")}${it(`data-ferry="${A.id}"`, "trips", "Ferry flight…")}${k !== A.base ? it(`data-home="${A.id}"`, "home", `Fly home to ${esc(A.base)}`) : ""}<hr>
    ${it(`data-qamap="${A.id}"`, "live", "Show on the live map")}${it(`data-qalog="${A.id}"`, "log", "Logbook for this aircraft")}${it(`data-qamx="${A.id}"`, "mx", `Hangar${M && (M.aog || []).length ? " · AOG" : ""}`)}${it(`data-upform="${A.id}"`, "mkt", "Cabin upgrades")}<hr>${it(`data-editac="${A.id}"`, "set", "Edit aircraft")}`;
  m.classList.add("on"); const w = m.offsetWidth, h = m.offsetHeight; m.style.left = Math.min(x, innerWidth - w - 10) + "px"; m.style.top = Math.min(y, innerHeight - h - 10) + "px"; m.querySelector("button").focus(); }
const qaClose = () => $("qa").classList.remove("on");
document.addEventListener("contextmenu", e => { const el = e.target.closest("[data-pickac],[data-sel],[data-lmac],#acPick,#pane-home .gw[data-nav=fleet],.lmac"); if (!el) return; let id = el.dataset.pickac || el.dataset.sel || el.dataset.lmac; if (!id && (el.id === "acPick" || el.matches(".gw"))) id = ac() && ac().id;
  if (!id && el.matches(".lmac")) { const t = el.textContent.trim(); const A = ST.fleet.find(a => a.reg === t); id = A && A.id; } const A = ST.fleet.find(a => a.id === +id); if (!A) return; e.preventDefault(); if (typeof acPopClose === "function") acPopClose(); qaOpen(A, e.clientX, e.clientY); });
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b; if (!g("#qa")) { qaClose(); return; } setTimeout(qaClose, 0); const id = A_ => ST.fleet.find(a => a.id === +A_);
  if ((b = g("[data-qafind]"))) { const A = id(b.dataset.qafind); ST.sel = A.id; const w = ST.set.when; ST.set.when = "soon"; save(); show("req"); const n = genOffers(3, A); ST.set.when = w; save(); render(); toast(n ? `${n} new request${n > 1 ? "s" : ""} for ${A.reg}.` : `No suitable requests for ${A.reg} right now.`); return; }
  if ((b = g("[data-qacal]"))) { const A = id(b.dataset.qacal); ST.sel = A.id; const w = ST.set.when; ST.set.when = "cal"; save(); show("req"); const n = genOffers(3, A); ST.set.when = w; save(); render(); toast(n ? `${n} advance booking request${n > 1 ? "s" : ""} for ${A.reg}.` : `Nothing fits ${A.reg}'s calendar right now.`); return; }
  if ((b = g("[data-qamap]"))) { const A = id(b.dataset.qamap); ST.sel = A.id; save(); show("live"); setTimeout(() => { const a = AP[A.loc || A.base]; if (LM && a) { LFOLLOW = false; liveBtns(); LM.setView([a.la, a.lo], 8); } }, 300); return; }
  if ((b = g("[data-qalog]"))) { LOGAC = +b.dataset.qalog; show("log"); return; }
  if ((b = g("[data-qamx]"))) { show("mx"); return; } }, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("qa").classList.contains("on")) { e.stopPropagation(); qaClose(); } }, true);
window.addEventListener("blur", qaClose); window.addEventListener("resize", qaClose);
// logbook for one aircraft
let LOGAC = null;
rLog = (f => function () { f(); try { const A = LOGAC && ST.fleet.find(a => a.id === LOGAC); if (!A) { LOGAC = null; return; } let n = 0, h = 0; document.querySelectorAll("#pane-log tbody tr").forEach(tr => { const td = tr.children[2]; const ok = td && td.textContent.trim().startsWith(A.reg); tr.style.display = ok ? "" : "none"; if (ok) { n++; const m = /(\d+):(\d+)/.exec(tr.children[4] ? tr.children[4].textContent : ""); if (m) h += +m[1] + m[2] / 60; } });
  const hd = document.querySelector("#pane-log .card .row"); if (hd) hd.insertAdjacentHTML("afterend", `<div class="row" style="margin:-4px 0 10px"><span class="chip navy">${esc(A.reg)} only · ${n} legs · ${h.toFixed(1)} h</span><button class="ghost" data-logall style="padding:4px 10px;font-size:12px">Show every aircraft</button></div>`); } catch (e) {} })(rLog);
document.addEventListener("click", e => { if (e.target.closest("[data-logall]")) { LOGAC = null; rLog(); } });
show = (f => function (p) { if (p !== "log") LOGAC = LOGAC && p === "log" ? LOGAC : (p === "log" ? LOGAC : null); return f.apply(this, arguments); })(show);
document.head.insertAdjacentHTML("beforeend", `<style>
#qa{position:fixed;z-index:80;min-width:250px;display:none;flex-direction:column;padding:6px;border-radius:16px;background:color-mix(in srgb,var(--card) 92%,transparent);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%);border:1px solid var(--line);box-shadow:0 18px 44px rgba(4,8,24,.3)}
#qa.on{display:flex}#qa .qah{padding:8px 10px 6px}#qa .qah b{font-family:Barlow;font-size:17px;display:block}#qa .qah span{font-size:12px;color:var(--mute)}
#qa button{display:flex;align-items:center;gap:10px;background:transparent;color:var(--ink);padding:8px 10px;border-radius:10px;text-align:left;font-weight:500;font-size:13.5px}#qa button:hover,#qa button:focus{background:var(--fill);outline:none}#qa button svg{color:var(--mute)}#qa hr{border:0;border-top:1px solid var(--line);margin:4px 6px}
</style>`);

// ---------- 9. client gifts, loyalty and milestone perks ----------
const GIFTS = [["hamper", "A luxury hamper", 250, .3, "A hamper of fine food and wine, with a handwritten note from the crew."], ["flowers", "Champagne and flowers", 600, .5, "Vintage champagne and a bouquet delivered to their home."], ["voucher", "10% off their next trip", 0, .8, "A voucher applied to their next request (you give up 10% of that trip's price)."], ["dinner", "Dinner at a top restaurant", 1200, 1, "A table for two at the best restaurant in their city, on Ember."]];
const loyOf = c => (c && c.loy) || 0, tierC = c => !c ? null : c.trips >= 25 ? "Platinum" : c.trips >= 10 ? "Gold" : null;
function giftForm(key) { const c = clients()[key]; if (!c) return; const wait = c.giftAt && Date.now() - c.giftAt < 30 * DAY;
  modal(`<h2>Send a gift to ${esc(c.company && c.op !== "charter" ? c.company : c.name)}</h2><p class="why">${c.trips} trips · ${cliAvg(c).toFixed(1)}★ · loyalty ${loyOf(c).toFixed(1)}/5${tierC(c) ? ` · ${tierC(c)} client` : ""}. Loyal clients come back more, offer contracts sooner, and wait for you instead of going to a rival. ${wait ? `<b>You sent a gift ${Math.round((Date.now() - c.giftAt) / DAY)} days ago; wait a month between gifts.</b>` : ""}</p>
    <div class="grid" style="gap:8px">${GIFTS.map(g => `<div class="offer" style="margin:0"><div class="row"><b>${g[1]}</b><span class="sp"></span><b>${g[2] ? money(g[2]) : "free now"}</b></div><div class="why">${g[4]} Loyalty +${g[3]}.</div><div class="row" style="margin-top:6px"><span class="sp"></span><button class="gold" data-giftgo="${esc(key)}|${g[0]}" ${wait ? "disabled" : ""}>Send it</button></div></div>`).join("")}</div>
    <div class="row" style="margin-top:12px"><span class="sp"></span><button class="ghost" data-close>Close</button></div>`); }
function giftGo(key, k) { const c = clients()[key], g = GIFTS.find(x => x[0] === k); if (!c || !g) return; if (g[2]) book(-g[2], "gift", `${g[1]} for ${c.company || c.name}`); if (k === "voucher") c.voucher = true; c.loy = Math.min(5, loyOf(c) + g[3]); c.giftAt = Date.now(); save(); closeModal(); toast(`${g[1]} sent to ${c.company || c.name}. Loyalty is now ${c.loy.toFixed(1)}/5.`); render(); }
LEDK.gift = "Client gift"; LEDK.fine = "Ramp check fine";
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b; if ((b = g("[data-gift]"))) return giftForm(b.dataset.gift); if ((b = g("[data-giftgo]"))) { const v = b.dataset.giftgo, j = v.lastIndexOf("|"); return giftGo(v.slice(0, j), v.slice(j + 1)); } });
// loyal clients come back more often and get offers sooner; Gold and Platinum clients get perks
clientOp = (f => function (A) { const C = f.apply(this, arguments); try { if (C && !FORCECLI && (A.op || "charter") === "charter") { const fans = Object.values(clients()).filter(c => c.op === "charter" && !c.lost && loyOf(c) >= 1); if (fans.length && Math.random() < Math.min(.35, fans.reduce((a, c) => a + loyOf(c), 0) * .03)) { const K = wpick(fans, fans.map(c => 1 + loyOf(c))); C.name = K.name; C.company = K.company; if (K.req) C.req = K.req; C.key = K.key; C.repeat = true; } } } catch (e) {} return C; })(clientOp);
makeTrip = (f => function (A) { const t = f.apply(this, arguments); try { const c = t && clients()[t.client.key]; if (c) { if (c.voucher) { t.voucher = true; t.quote = Math.round(t.quote * .9 / 50) * 50; } const tc = tierC(c); if (tc) t.ctier = tc; } } catch (e) {} return t; })(makeTrip);
accept = (f => function (id) { const o = ST.offers.find(x => x.id === id), n = ST.trips.length, r = f.apply(this, arguments); try { if (o && o.voucher && ST.trips.length > n) { const c = clients()[o.client.key]; if (c) { c.voucher = false; save(); } } } catch (e) {} return r; })(accept);
contractOffer = (f => function (c, t) { if (c && loyOf(c) >= 1.5 && c.trips >= 2 && cliAvg(c) >= 4) { const k = c.trips; c.trips = Math.max(c.trips, c.op === "gov" ? 2 : 3); const r = f.apply(this, arguments); c.trips = k; return r; } return f.apply(this, arguments); })(contractOffer);
legScore = (f => function (t, L, x) { const r = f.apply(this, arguments); try { if (r && t.ctier === "Platinum") { r.s = Math.min(100, r.s + 3); if (Math.random() < .4) r.fb.push(["+", "the crew knew exactly how we like things"]); } } catch (e) {} return r; })(legScore);
offerHTML = (f => function (o) { let h = f(o); try { const tags = []; if (o.ctier) tags.push(`<span class="chip gold">${o.ctier} client</span>`); if (o.voucher) tags.push(`<span class="chip ok">Loyalty voucher: 10% off</span>`); const c = clients()[o.client.key]; if (c && loyOf(c) >= 2) tags.push(`<span class="why">loyal: they'll wait for you</span>`);
  if (tags.length) h = h.replace('<div style="margin:10px 0">', `<div class="row" style="margin-top:6px">${tags.join("")}</div><div style="margin:10px 0">`); } catch (e) {} return h; })(offerHTML);
// loyal clients wait for you: rivals can't take their requests
rivalTick = (f => function () { const keep = ST.offers.filter(o => { const c = clients()[o.client.key]; return c && (loyOf(c) >= 2 || c.trips >= 10); }); keep.forEach(o => o._loyal = o.contract); keep.forEach(o => o.contract = o.contract || "loyal"); try { return f.apply(this, arguments); } finally { keep.forEach(o => { o.contract = o._loyal; delete o._loyal; }); } })(rivalTick);
// milestones: 10 and 25 trips
completeTrip = (f => function (tid) { const t = byTrip(tid), was = t && t.status, before = t && clients()[t.client.key] ? clients()[t.client.key].trips : 0, r = f.apply(this, arguments);
  try { if (t && was !== "done" && t.status === "done" && !t.ferry) { const c = clients()[t.client.key]; if (c) { c.loy = Math.max(0, Math.min(5, loyOf(c) + (t.rating >= 4.5 ? .15 : t.rating < 3.5 ? -.4 : 0))); if ([10, 25].includes(c.trips) && before < c.trips) { save(); setTimeout(() => toast(`${c.company && c.op !== "charter" ? c.company : c.name} is now a ${tierC(c)} client after ${c.trips} trips. Send them a gift from Clients.`), 900); } } save(); } } catch (e) {} return r; })(completeTrip);
rCli = (f => function () { f(); try { const rows = [...document.querySelectorAll("#pane-cli table")].find(tb => /Prefers/.test(tb.textContent)); if (!rows) return; rows.querySelector("thead tr").insertAdjacentHTML("beforeend", `<th class="n">Loyalty</th><th></th>`);
  const C = Object.values(clients()).sort((a, b) => (b.last || 0) - (a.last || 0)); rows.querySelectorAll("tbody tr").forEach((tr, i) => { const c = C[i]; if (!c) return; tr.insertAdjacentHTML("beforeend", `<td class="n">${"●".repeat(Math.round(loyOf(c)))}${"○".repeat(5 - Math.round(loyOf(c)))}${tierC(c) ? `<div><span class="chip gold">${tierC(c)}</span></div>` : ""}${c.voucher ? `<div class="why">voucher waiting</div>` : ""}</td><td class="n"><button class="ghost" data-gift="${esc(c.key)}">Gift</button></td>`); }); } catch (e) { console.error(e); } })(rCli);

// ---------- 10. ramp checks ----------
const AUTH = {"United Kingdom": "UK CAA", France: "French DGAC", Germany: "German LBA", Switzerland: "Swiss FOCA", "United States": "FAA", Canada: "Transport Canada", Italy: "Italian ENAC", Spain: "Spanish AESA", Netherlands: "Dutch ILT", Ireland: "Irish IAA", UAE: "UAE GCAA", Australia: "CASA", Austria: "Austro Control", Portugal: "Portuguese ANAC", Greece: "Greek HCAA", Norway: "Norwegian CAA", Sweden: "Swedish Transport Agency", Denmark: "Danish CAA", Belgium: "Belgian DGTA"};
const authOf = k => AUTH[(AP[k] || {}).k] || "national civil aviation authority";
function rampCheck(A, t, i) { const L = t.legs[i], at = L.b, M = mxS(A), now = Date.now(), F = [];
  const due = mxDue(A).filter(d => d.over > 0); due.forEach(d => F.push([`${d.n} overdue by ${d.cyc ? `${Math.round(d.over)} landings` : `${Math.round(d.over)} h`}`, d.hard ? 25000 : 9000, 4]));
  M.mel.filter(m => m.until < now).forEach(m => F.push([`Deferred defect past its limit: ${m.n}`, 12000, 4]));
  if (i > 0) { const P = t.legs[i - 1], gap = (L.done - (L.act || L.blk) * 60000) - P.done; if (P.done && gap > 2 * HOUR && gap < 10 * HOUR && (hourIn(P.done, P.b) >= 18 || hourIn(L.done - (L.act || L.blk) * 60000, L.a) < 9)) F.push([`Crew rest of ${(gap / HOUR).toFixed(1)} h before ${L.cs}, less than the 10 h minimum`, 15000, 5]); }
  if (Math.random() < .25) F.push([pick(["First-aid kit seal broken", "Fire extinguisher inspection tag out of date", "Passenger safety cards missing in one seat row", "Weight and balance sheet not signed", "Journey log entry incomplete"]), 1500, 1]);
  const fine = F.reduce((a, f) => a + f[1], 0), pen = F.reduce((a, f) => a + f[2], 0); (ST.ramp = ST.ramp || []).unshift({t: now, reg: A.reg, at, auth: authOf(at), F: F.map(f => [f[0], f[1]]), fine, pen}); ST.ramp = ST.ramp.slice(0, 40);
  if (fine) book(-fine, "fine", `Ramp check at ${at} (${authOf(at)}), ${A.reg}`, A); save();
  setTimeout(() => modal(`<h2>Ramp check at ${esc(at)}</h2><p>Inspectors from the <b>${esc(authOf(at))}</b> met ${esc(A.reg)} on the stand after ${esc(L.cs)}.</p>${F.length ? `<ul style="margin:8px 0 12px 18px;line-height:1.6">${F.map(f => `<li>${esc(f[0])}: <b class="bad">${money(f[1])}</b></li>`).join("")}</ul><p>Fines of <b>${money(fine)}</b> have been paid from the company account, and your reputation takes a knock. Keep checks in date and crews rested to pass next time.</p>` : `<p class="ok"><b>No findings.</b> A clean inspection: your reputation gets a small boost.</p>`}<div class="row"><span class="sp"></span><button class="gold" data-close>OK</button></div>`), 600); }
legFlown = (f => function (tid, i) { const t = byTrip(tid), was = t && t.legs[i] && t.legs[i].done, r = f.apply(this, arguments); try { const L = t && t.legs[i], A = t && ST.fleet.find(a => a.id === t.ac); if (L && L.done && !was && A && L.b !== A.base && Math.random() < .04 * (AUTH[(AP[L.b] || {}).k] ? 1.4 : 1)) rampCheck(A, t, i); } catch (e) { console.error(e); } return r; })(legFlown);
repStats = (f => function () { const r = f.apply(this, arguments); try { const R_ = (ST.ramp || []).filter(x => Date.now() - x.t < 365 * DAY), pen = R_.reduce((a, x) => a + x.pen * Math.max(0, 1 - (Date.now() - x.t) / (365 * DAY)), 0), clean = R_.filter(x => !x.F.length).length; r.ramp = {n: R_.length, pen: Math.round(pen), clean};
  r.score = Math.max(0, Math.min(100, Math.round(r.score - pen + Math.min(5, clean)))); let tier = 0; TIERS.forEach((T, i) => { if (r.score >= T[1] && r.trips >= T[2]) tier = i; }); r.tier = tier; } catch (e) {} return r; })(repStats);
rMx = (f => function () { f(); try { const R_ = ST.ramp || []; $("pane-mx").insertAdjacentHTML("beforeend", `<div class="card"><h2>Ramp checks</h2><p class="why">Aviation authorities inspect aircraft on the stand at random. Overdue checks, expired deferred defects and short crew rest are fined and hurt your reputation; a clean check helps it.</p>${R_.length ? `<table><thead><tr><th>Date</th><th>Aircraft</th><th>Where</th><th>Findings</th><th class="n">Fine</th></tr></thead><tbody>${R_.slice(0, 12).map(x => `<tr><td>${dLocal(x.t, "Europe/London")}</td><td><b>${esc(x.reg)}</b></td><td>${esc(x.at)}<div class="why">${esc(x.auth)}</div></td><td class="${x.F.length ? "" : "ok"}">${x.F.length ? esc(x.F.map(f => f[0]).join("; ")) : "No findings"}</td><td class="n ${x.fine ? "bad" : ""}">${x.fine ? money(x.fine) : "–"}</td></tr>`).join("")}</tbody></table>` : `<p class="why">No ramp checks yet.</p>`}</div>`); } catch (e) {} })(rMx);

// =====================================================================
// 0.18: Airline: fly airliners for real airlines, with their callsigns and rotations drawn from each airline's own network
// =====================================================================
// airliners: [name, ICAO, cruise kt, range nm, seats, fuel kg/h, take-off m, landing m, operating cost £/h]
const ALT = [["Airbus A220-300", "BCS3", 450, 3350, 140, 1900, 1890, 1500, 3800], ["Airbus A319", "A319", 450, 3700, 144, 2300, 1850, 1450, 4200], ["Airbus A320", "A320", 450, 3300, 180, 2500, 2100, 1500, 4500], ["Airbus A320neo", "A20N", 450, 3400, 186, 2200, 2000, 1500, 4300],
  ["Airbus A321neo", "A21N", 450, 3500, 220, 2500, 2300, 1600, 4800], ["Airbus A321XLR", "A21N", 450, 4700, 200, 2500, 2400, 1600, 4900], ["Airbus A330-300", "A333", 470, 6350, 300, 5800, 2770, 1750, 9500], ["Airbus A330-900neo", "A339", 470, 7200, 290, 5100, 2800, 1750, 9000],
  ["Airbus A350-900", "A359", 488, 8100, 325, 5800, 2600, 1800, 10500], ["Airbus A350-1000", "A35K", 488, 8700, 350, 6800, 2750, 1900, 11500], ["Airbus A380-800", "A388", 488, 8000, 500, 11000, 2900, 2000, 18000],
  ["Boeing 737-800", "B738", 450, 2900, 189, 2500, 2300, 1650, 4400], ["Boeing 737 MAX 8", "B38M", 450, 3500, 189, 2150, 2300, 1600, 4300], ["Boeing 737-900ER", "B739", 450, 3000, 180, 2600, 2500, 1700, 4600], ["Boeing 757-200", "B752", 460, 3900, 200, 3200, 2100, 1600, 5500],
  ["Boeing 767-300ER", "B763", 460, 5900, 218, 4800, 2700, 1700, 8000], ["Boeing 777-200ER", "B772", 480, 7000, 300, 6800, 3000, 1800, 11000], ["Boeing 777-300ER", "B77W", 482, 7300, 360, 7500, 3050, 1850, 12500],
  ["Boeing 787-8", "B788", 488, 7300, 240, 4800, 2600, 1650, 8500], ["Boeing 787-9", "B789", 488, 7600, 290, 5400, 2800, 1700, 9500], ["Boeing 787-10", "B78X", 488, 6300, 330, 5800, 2900, 1800, 10000],
  ["Embraer E175", "E175", 430, 2000, 76, 1600, 1650, 1300, 2800], ["Embraer E190", "E190", 440, 2400, 100, 1900, 1640, 1300, 3100], ["Embraer E190-E2", "E290", 440, 2850, 108, 1700, 1700, 1300, 3000],
  ["ATR 72-600", "AT76", 275, 830, 70, 750, 1350, 1000, 1700], ["De Havilland Dash 8-400", "DH8D", 360, 1100, 78, 1100, 1450, 1300, 2000]]
  .map(([name, icao, kt, range, seats, burn, to, ld, rate]) => ({name, icao, kt, range, seats, burn, to, ld: Math.round(ld * .6), rw: to, rate, al: true}));
ALT.forEach(t => { if (!TYPES.some(x => x.name === t.name)) TYPES.push(t); });
// routes and callsigns are in data/routes.js, built by scripts/build-routes.py
const AIRLINES = {
  BAW: {n: "British Airways", cs: "SPEEDBIRD", iata: "BA", c: "#1B3D7A", alpha: .35, prem: 1.25, types: ["Airbus A320neo", "Airbus A321neo", "Airbus A319", "Airbus A320", "Airbus A350-1000", "Boeing 777-300ER", "Boeing 787-9", "Boeing 787-10", "Airbus A380-800", "Embraer E190"]},
  EZY: {n: "easyJet", cs: "EASY", iata: "U2", c: "#FF6600", alpha: .95, p2p: true, prem: .75, types: ["Airbus A319", "Airbus A320", "Airbus A320neo", "Airbus A321neo"]},
  RYR: {n: "Ryanair", cs: "RYANAIR", iata: "FR", c: "#073590", alpha: .9, p2p: true, prem: .55, types: ["Boeing 737-800", "Boeing 737 MAX 8"]},
  DLH: {n: "Lufthansa", cs: "LUFTHANSA", iata: "LH", c: "#05164D", alpha: .3, prem: 1.2, types: ["Airbus A320neo", "Airbus A321neo", "Airbus A319", "Airbus A350-900", "Boeing 787-9", "Airbus A330-300", "Airbus A380-800", "Airbus A220-300"]},
  AFR: {n: "Air France", cs: "AIRFRANS", iata: "AF", c: "#002157", alpha: .3, prem: 1.15, types: ["Airbus A220-300", "Airbus A320", "Airbus A320neo", "Airbus A321neo", "Airbus A350-900", "Boeing 777-300ER", "Boeing 787-9"]},
  KLM: {n: "KLM", cs: "KLM", iata: "KL", c: "#00A1DE", alpha: .2, prem: 1.1, types: ["Boeing 737-800", "Embraer E190-E2", "Embraer E175", "Airbus A321neo", "Boeing 777-300ER", "Boeing 787-10", "Boeing 787-9", "Airbus A330-300"]},
  SWR: {n: "SWISS", cs: "SWISS", iata: "LX", c: "#E2001A", alpha: .2, prem: 1.25, types: ["Airbus A220-300", "Airbus A320neo", "Airbus A321neo", "Airbus A330-300", "Airbus A340-300", "Boeing 777-300ER"]},
  IBE: {n: "Iberia", cs: "IBERIA", iata: "IB", c: "#D7192D", alpha: .25, prem: 1.05, types: ["Airbus A320neo", "Airbus A321neo", "Airbus A321XLR", "Airbus A330-300", "Airbus A350-900"]},
  EIN: {n: "Aer Lingus", cs: "SHAMROCK", iata: "EI", c: "#008265", alpha: .15, prem: 1, types: ["Airbus A320", "Airbus A320neo", "Airbus A321neo", "Airbus A321XLR", "Airbus A330-300"]},
  VIR: {n: "Virgin Atlantic", cs: "VIRGIN", iata: "VS", c: "#E10A0A", alpha: .1, prem: 1.2, types: ["Airbus A350-1000", "Airbus A330-900neo", "Airbus A330-300", "Boeing 787-9"]},
  EXS: {n: "Jet2", cs: "CHANNEX", iata: "LS", c: "#D52027", alpha: .3, p2p: true, prem: .85, types: ["Boeing 737-800", "Airbus A321neo", "Boeing 757-200"]},
  WZZ: {n: "Wizz Air", cs: "WIZZ AIR", iata: "W6", c: "#C6007E", alpha: .7, p2p: true, prem: .6, types: ["Airbus A321neo", "Airbus A320"]},
  THY: {n: "Turkish Airlines", cs: "TURKISH", iata: "TK", c: "#C70A0C", alpha: .2, prem: 1, types: ["Airbus A321neo", "Boeing 737 MAX 8", "Airbus A330-300", "Airbus A350-900", "Boeing 777-300ER", "Boeing 787-9"]},
  UAE: {n: "Emirates", cs: "EMIRATES", iata: "EK", c: "#D71921", alpha: 0, prem: 1.15, types: ["Airbus A380-800", "Boeing 777-300ER", "Airbus A350-900"]},
  QTR: {n: "Qatar Airways", cs: "QATARI", iata: "QR", c: "#5C0632", alpha: 0, prem: 1.15, types: ["Boeing 777-300ER", "Airbus A350-900", "Airbus A350-1000", "Boeing 787-8", "Boeing 787-9", "Airbus A380-800", "Airbus A320", "Boeing 737 MAX 8"]},
  SIA: {n: "Singapore Airlines", cs: "SINGAPORE", iata: "SQ", c: "#F99F1C", alpha: 0, prem: 1.2, types: ["Airbus A350-900", "Boeing 787-10", "Boeing 777-300ER", "Airbus A380-800", "Boeing 737 MAX 8"]},
  CPA: {n: "Cathay Pacific", cs: "CATHAY", iata: "CX", c: "#006564", alpha: 0, prem: 1.15, types: ["Airbus A350-900", "Airbus A350-1000", "Boeing 777-300ER", "Airbus A330-300", "Airbus A321neo"]},
  QFA: {n: "Qantas", cs: "QANTAS", iata: "QF", c: "#E40000", alpha: 0, prem: 1.15, types: ["Boeing 737-800", "Airbus A330-300", "Boeing 787-9", "Airbus A380-800", "Airbus A321XLR", "Airbus A220-300"]},
  GIA: {n: "Garuda Indonesia", cs: "INDONESIA", iata: "GA", c: "#0A7A8C", alpha: 0, prem: .95, types: ["Boeing 737-800", "Boeing 737 MAX 8", "Airbus A330-300", "Airbus A330-900neo", "Boeing 777-300ER", "ATR 72-600"]},
  DAL: {n: "Delta Air Lines", cs: "DELTA", iata: "DL", c: "#C8102E", alpha: 0, prem: 1.1, types: ["Airbus A220-300", "Airbus A321neo", "Boeing 737-900ER", "Boeing 757-200", "Boeing 767-300ER", "Airbus A330-900neo", "Airbus A350-900"]},
  AAL: {n: "American Airlines", cs: "AMERICAN", iata: "AA", c: "#0078D2", alpha: 0, prem: 1.05, types: ["Airbus A321neo", "Boeing 737 MAX 8", "Boeing 737-800", "Boeing 777-300ER", "Boeing 787-9", "Boeing 787-8"]},
  UAL: {n: "United Airlines", cs: "UNITED", iata: "UA", c: "#005DAA", alpha: 0, prem: 1.05, types: ["Boeing 737 MAX 8", "Boeing 737-900ER", "Airbus A321neo", "Boeing 757-200", "Boeing 767-300ER", "Boeing 777-300ER", "Boeing 787-9", "Boeing 787-10"]},
  SWA: {n: "Southwest Airlines", cs: "SOUTHWEST", iata: "WN", c: "#304CB2", alpha: 0, p2p: true, prem: .8, types: ["Boeing 737-800", "Boeing 737 MAX 8"]},
  ACA: {n: "Air Canada", cs: "AIR CANADA", iata: "AC", c: "#F01428", alpha: 0, prem: 1.05, types: ["Airbus A220-300", "Airbus A321neo", "Boeing 737 MAX 8", "Airbus A330-300", "Boeing 777-300ER", "Boeing 787-9"]},
  ANA: {n: "All Nippon Airways", cs: "ALL NIPPON", iata: "NH", c: "#13448F", alpha: 0, prem: 1.15, types: ["Boeing 787-9", "Boeing 787-8", "Boeing 777-300ER", "Airbus A380-800", "Airbus A321neo", "Boeing 737-800"]}
};
AIRLINES.SWR.types = AIRLINES.SWR.types.filter(n => ALT.some(t => t.name === n));
const alOf = A => A && A.airline ? (AIRLINES[A.airline] || (ST.alCustom || {})[A.airline]) : null;
Object.keys(AIRLINES).forEach(k => AIRLINES[k].code = k);
const alHubs = AL => Object.keys((window.ROUTES || {})[AL.code] || {}).filter(k => AP[k]);
const alDests = (AL, hub) => Object.keys((((window.ROUTES || {})[AL.code] || {})[hub] || {d: {}}).d).filter(k => k !== hub && AP[k]);
// a real callsign for the route; the way back uses the matching one
function alCS(code, AL, a, b, seed, base) { const r = alPair(code, AL, a, b, seed, base); if (!r) return {cs: code, fn: ""}; const n = r.pair[r.out ? 0 : 1]; return {cs: r.p + n, fn: /^\d+$/.test(n) && r.p === code ? `${AL.iata} ${n}` : ""}; }
// one day's work for an airliner, from where it is, using only routes the airline really flies
function alRotation(A, dayOffset) { const AL = alOf(A), T = typeOf(A), code = A.airline, hubs = alHubs(AL), now = Date.now(); if (!AL) return null; let at = A.loc || A.base;
  const ok = (a, b) => AP[a] && AP[b] && a !== b && legOK(T, a, b), longOK = T.range > 4200, legs = [], seed = A.reg + Math.floor(now / DAY + (dayOffset || 0)); let t = null;
  const day0 = new Date(now + (dayOffset || 0) * DAY), ymd = [day0.getUTCFullYear(), day0.getUTCMonth(), day0.getUTCDate()];
  const startAt = (k, h, m) => { let x = localAt(ymd, h, m, tzOf(k)); if (x < now + 90 * 60000) x = localAt([ymd[0], ymd[1], ymd[2] + 1], h, m, tzOf(k)); return x; };
  const add = (a, b, dep) => { const blk = blockMin(a, b, T), c = alCS(code, AL, a, b, seed, A.base), pax = Math.round(T.seats * (.72 + Math.random() * .26)); legs.push({a, b, dep, blk, pax, d: Math.round(nm(a, b)), fuel: Math.round(blk / 60 * T.burn * 1.05 + T.burn * .6), toReq: toReq(T, a, nm(a, b)), ldReq: ldReq(T, b), cs: c.cs, fn: c.fn}); return dep + blk * 60000; };
  const turn = blk => (blk > 360 ? 120 : blk > 150 ? 60 : AL.p2p ? 30 + R(10) : 40 + R(20)) * 60000;
  if (!hubs.includes(at)) { const home = hubs.includes(A.base) && alDests(AL, A.base).includes(at) && ok(at, A.base) ? A.base : hubs.filter(h => alDests(AL, h).includes(at) && ok(at, h)).sort((x, y) => nm(at, x) - nm(at, y))[0];
    if (!home || !ok(at, home)) return null; t = add(at, home, startAt(at, 6 + R(10), pick([0, 15, 30, 45]))); at = home; if (nm(legs[0].a, home) > 2600) return legs; t += turn(legs[0].blk); }
  const D = alDests(AL, at).filter(k => ok(at, k) && ok(k, at)), lh = D.filter(k => nm(at, k) > 2600), sh = D.filter(k => nm(at, k) <= 2600); if (!D.length) return legs.length ? legs : null;
  if (longOK && lh.length && (!sh.length || Math.random() < .85 || T.range > 6000)) { const k = pick(lh); add(at, k, t ? t : startAt(at, pick([9, 10, 11, 13, 15, 17, 19, 20, 21, 22]), pick([0, 15, 30, 45]))); return legs; }
  let duty = 0, n = 0; const maxS = pick([2, 2, 4, 4, 4, 6]); t = t || startAt(at, 6 + R(3), pick([0, 10, 20, 30, 40, 50]));
  while (n < maxS) { const pool = sh.filter(k => !legs.some(L => L.b === k)); if (!pool.length) break; const k = pick(pool), b1 = blockMin(at, k, T), b2 = blockMin(k, at, T); if (duty + b1 + b2 + 90 > 11 * 60 && n) break;
    t = add(at, k, t); t += turn(b1); t = add(k, at, t); t += turn(b2); duty += b1 + b2 + 90; n += 2; }
  return legs.length ? legs : null; }
function alTrip(A, dayOffset) { const AL = alOf(A), legs = alRotation(A, dayOffset); if (!legs) return null; const T = typeOf(A), pax = Math.max(...legs.map(L => L.pax));
  const fare = L => (L.d > 2600 ? 150 + .07 * L.d : Math.max(75, 40 + .095 * L.d)) * (.5 + .5 * (AL.prem || 1)), rev = Math.round(legs.reduce((a, L) => a + L.pax * fare(L), 0) / 50) * 50;
  return {id: Date.now() + R(1e6), ac: A.id, reg: A.reg, type: T.name, client: {kind: "airline", name: AL.n, company: null, purpose: legs.length === 1 ? `${legs[0].cs} to ${cityOf(legs[0].b)}` : `${legs.length}-sector rotation`, pax}, shape: legs.length === 1 ? "one" : "rotation", legs, quote: rev, made: Date.now(), expires: Date.now() + 8 * HOUR, airline: A.airline}; }
// requests for an airliner are rotations from its airline's schedule
genOffers = (f => function (n, A) { A = A || ac(); if (!A || !A.airline) return f.apply(this, arguments); if (typeof mxDown === "function" && mxDown(A)) return f.apply(this, arguments); let k = 0;
  for (let i = 0; i < (n || 1) * 4 && k < (n || 1); i++) { const t = alTrip(A, k === 0 ? 0 : R(3)); if (t && fitsCal(A, t) && !ST.offers.some(o => o.ac === A.id && o.legs[0].a === t.legs[0].a && o.legs[0].b === t.legs[0].b && Math.abs(o.legs[0].dep - t.legs[0].dep) < HOUR)) { ST.offers.unshift(t); k++; } }
  ST.offers = ST.offers.slice(0, 16); save(); return k; })(genOffers);
// airline flights aren't charter clients: no reviews from a client, no contracts, nothing for rivals to take
offerHTML = (f => function (o) { let h = f(o); try { if (o.airline) { const AL = AIRLINES[o.airline] || {}; h = h.replace('<div class="offer oc"', `<div class="offer oc al"`).replace(/<span class="chip">Multi-stop<\/span>|<span class="chip">One way<\/span>|<span class="chip">undefined<\/span>/, `<span class="chip" style="background:${AL.c || "var(--navy)"};color:#fff">${esc(AL.n || o.airline)}</span>`);
  h = h.replace('<div class="ocdep">', `<div class="ocdep"><span>${o.legs.map(L => `<b>${esc(L.cs)}</b>${L.fn ? ` (${esc(L.fn)})` : ""}`).join(" · ")}</span>`); h = h.replace(/your pay about/, "load factor " + Math.round(o.legs.reduce((a, L) => a + L.pax, 0) / o.legs.length / typeOf(ST.fleet.find(a => a.id === o.ac)).seats * 100) + "% · your pay about"); } } catch (e) {} return h; })(offerHTML);
// home-base return plans, empty-leg sales and advance charter bookings don't apply to airliners
makeTrip = (f => function (A) { if (A && A.airline) return alTrip(A, 0); return f.apply(this, arguments); })(makeTrip);
shuttleOffer = (f => function (A) { if (A && A.airline) return null; return f.apply(this, arguments); })(shuttleOffer);
advTrip = (f => function (A) { if (A && A.airline) return null; return f.apply(this, arguments); })(advTrip);
homeRoll = (f => function (A) { if (A && A.airline) { A.home = null; return; } return f.apply(this, arguments); })(homeRoll);
rivalTick = (f => function () { const al = ST.offers.filter(o => o.airline); al.forEach(o => o._c = o.contract, al.forEach(x => x.contract = x.contract || "airline")); try { return f.apply(this, arguments); } finally { al.forEach(o => { o.contract = o._c; delete o._c; }); } })(rivalTick);
completeTrip = (f => function (tid) { const t = byTrip(tid); if (!t || !t.airline) return f.apply(this, arguments); const was = t.status; t.ferry = true; let r; try { r = f.apply(this, arguments); } finally { t.ferry = false; }
  if (was !== "done" && t.status === "done") { t.revenue = t.quote; t.profit = t.revenue - ((t.costs && t.costs.total) || 0); t.pay = pilotPay(t); save(); render(); const AL = AIRLINES[t.airline] || {n: t.airline}, sc = t.legs.filter(L => L.sat != null), fp = t.legs.filter(L => L.fpm);
    modal(`<h2>${esc(AL.n)}: rotation complete</h2><p>${t.legs.map(L => `<b>${esc(L.cs)}</b> ${L.a}→${L.b}`).join(" · ")}</p><div class="grid g4">${[["Passengers", fmtN(t.legs.reduce((a, L) => a + L.pax, 0))], ["Average landing", fp.length ? Math.round(fp.reduce((a, L) => a + Math.abs(L.fpm), 0) / fp.length) + " fpm" : "–"], ["Passenger score", sc.length ? Math.round(sc.reduce((a, L) => a + L.sat, 0) / sc.length) + "/100" : "–"], ["Your pay", money(t.pay)]].map(([k, v]) => `<div class="stat"><small>${k}</small><b style="font-size:20px">${v}</b></div>`).join("")}</div><p class="why">Ticket revenue ${money(t.revenue)} · operating costs ${money((t.costs && t.costs.total) || 0)} · ${t.profit >= 0 ? "profit" : "loss"} ${money(t.profit)}.</p><div class="row"><span class="sp"></span><button class="gold" data-close>Done</button></div>`); }
  return r; })(completeTrip);
// the Airline app
function alForm() { const keys = Object.keys(AIRLINES).sort((a, b) => AIRLINES[a].n.localeCompare(AIRLINES[b].n));
  modal(`<h2>Add an airliner</h2><div class="grid g2" style="gap:10px"><label>Airline<select id="alCo">${keys.map(k => `<option value="${k}">${esc(AIRLINES[k].n)} (${k} · ${esc(AIRLINES[k].cs)})</option>`).join("")}</select></label><label>Registration<input id="alReg" placeholder="e.g. G-EUYA" maxlength="10" style="text-transform:uppercase"></label>
    <label>Type<select id="alType"></select></label><label>Home hub or base<select id="alHub"></select></label></div><p class="why" id="alInfo"></p><div class="row" style="margin-top:10px"><span class="sp"></span><button class="ghost" data-close>Cancel</button><button class="gold" data-alsave>Add it</button></div>`);
  const fill = () => { const AL = AIRLINES[$("alCo").value], ty = AL.types.filter(n => ALT.some(t => t.name === n)); $("alType").innerHTML = ty.map(n => `<option>${esc(n)}</option>`).join("") + `<optgroup label="Other airliners">${ALT.filter(t => !ty.includes(t.name)).map(t => `<option>${esc(t.name)}</option>`).join("")}</optgroup>`;
    $("alHub").innerHTML = alHubs(AL).filter(k => AP[k]).map(k => `<option value="${k}">${k} · ${esc(cityOf(k))}</option>`).join(""); info(); };
  const info = () => { const AL = AIRLINES[$("alCo").value], T = ALT.find(t => t.name === $("alType").value), hub = $("alHub").value, D = alDests(AL, hub), can = T ? D.filter(k => legOK(T, hub, k)) : [];
    $("alInfo").innerHTML = `${esc(AL.n)} flies from ${hub} to ${D.length} destinations in this network; a${/^[AEIOU]/.test(T.name) ? "n" : ""} ${esc(T.name)} can reach ${can.length} of them (${fmtN(T.range)} nm, ${T.seats} seats). Callsigns like <b>${esc(alCS($("alCo").value, AL, hub, can[0] || D[0] || hub).cs)}</b> (radio: "${esc(RADIO[alCS($("alCo").value, AL, hub, can[0] || D[0]).cs.slice(0, 3)] || AL.cs)}").`; };
  $("alCo").addEventListener("change", fill); $("alType").addEventListener("change", info); $("alHub").addEventListener("change", info); fill(); }
function alSave() { const code = $("alCo").value, AL = AIRLINES[code], reg = $("alReg").value.trim().toUpperCase(), type = $("alType").value, hub = $("alHub").value;
  if (!/^[A-Z0-9-]{3,10}$/.test(reg)) return toast("Enter the registration."); if (ST.fleet.some(a => a.reg === reg)) return toast(`${reg} is already in your fleet.`);
  { const T = ALT.find(t => t.name === type); if (T && !alDests(AL, hub).some(k => legOK(T, hub, k))) return toast(`A ${type} can't fly any of ${AL.n}'s routes from ${hub}. Choose another hub or type.`); }
  const A = {id: Date.now(), reg, type, base: hub, loc: hub, company: AL.n, op: "airline", airline: code, cs: code, hours: 0, cycles: 0}; ST.fleet.push(A); ST.sel = A.id; save(); closeModal(); toast(`${reg} joins your ${AL.n} fleet at ${hub}.`); show("air"); }
let ALSEL = null, ALM = null;
function rAir() { const F = ST.fleet.filter(a => a.airline), codes = [...new Set(F.map(a => a.airline))], cur = ALSEL && codes.includes(ALSEL) ? ALSEL : codes[0]; ALSEL = cur;
  const flights = ST.trips.filter(t => t.airline && ["booked", "flying"].includes(t.status)).sort((a, b) => a.legs[0].dep - b.legs[0].dep), done = ST.trips.filter(t => t.airline && t.status === "done");
  $("pane-air").innerHTML = `<div class="card"><div class="row"><h2>Airline flying</h2><span class="sp"></span><span class="why">${F.length} airliner${F.length === 1 ? "" : "s"} · ${done.length} rotations flown</span><button class="gold" data-aladd>Add an airliner</button></div>
    <p class="why">Fly for ${Object.keys(AIRLINES).length} real airlines. Rotations use routes each airline flies now, with callsigns really used on them. Departure times are made up to suit the route. Short-haul aircraft fly out-and-back sectors from the hub or base; long-haul aircraft fly one long sector and come back on the next one.</p>
    ${F.length ? `<div class="grid g3" style="margin-top:6px">${F.map(A => { const AL = alOf(A) || {}, s = acStat(A), nx = ST.trips.filter(t => t.ac === A.id && ["booked", "flying"].includes(t.status)).map(t => t.legs.find(L => !L.done)).filter(Boolean).sort((a, b) => a.dep - b.dep)[0];
      return `<div class="ac" data-sel="${A.id}" style="border-left:5px solid ${AL.c || "var(--navy)"}"><div class="row"><b style="font-family:Barlow;font-size:19px">${esc(A.reg)}</b><span class="chip" style="background:${AL.c};color:#fff">${esc(AL.iata || "")}</span><span class="sp"></span><span class="chip" style="color:${s[0]}">● ${s[1]}</span></div><div class="why">${esc(AL.n)} · ${esc(A.type)} · hub ${esc(A.base)} · now at <b>${esc(A.loc || A.base)}</b></div>${nx ? `<div class="why" style="margin-top:4px">Next: <b>${esc(nx.cs)}</b> ${nx.a}→${nx.b} ${dLocal(nx.dep, tzOf(nx.a))} ${tLocal(nx.dep, tzOf(nx.a))}</div>` : ""}<div class="row" style="margin-top:8px"><button class="gold" data-alfind="${A.id}">Find rotations</button><button class="ghost" data-editac="${A.id}">Edit</button></div></div>`; }).join("")}</div>` : `<p>Add an airliner to start: choose the airline, registration, type and hub.</p>`}</div>
    ${flights.length ? `<div class="card"><h2>Scheduled</h2><table><thead><tr><th>Departs</th><th>Flight</th><th>Aircraft</th><th>Route</th><th class="n">Block</th><th class="n">Pax</th><th>Status</th></tr></thead><tbody>${flights.flatMap(t => t.legs.filter(L => !L.done).map(L => `<tr><td>${dLocal(L.dep, tzOf(L.a))} ${tLocal(L.dep, tzOf(L.a))}</td><td><b>${esc(L.cs)}</b><div class="why">${esc(L.fn || "")}</div></td><td>${esc(t.reg)}</td><td>${L.a} → ${L.b}<div class="why">${esc(cityOf(L.a))} – ${esc(cityOf(L.b))}</div></td><td class="n">${hm(L.blk)}</td><td class="n">${L.pax}</td><td>${t.status === "flying" ? `<span class="chip gold">In progress</span>` : `<span class="chip">Booked</span>`}</td></tr>`)).join("")}</tbody></table><p class="why">Fly them like any trip: from Trips (SimBrief, Mark flown) or with X-Plane connected.</p></div>` : ""}
    ${cur ? `<div class="card"><div class="row"><h2>Route network</h2><span class="sp"></span>${codes.map(c => `<button class="${c === cur ? "gold" : "ghost"}" data-alnet="${c}">${esc(AIRLINES[c].n)}</button>`).join("")}</div><p class="why">${esc(AIRLINES[cur].n)} (${cur} · "${esc(AIRLINES[cur].cs)}"): ${alHubs(AIRLINES[cur]).filter(k => AP[k]).length} ${AIRLINES[cur].p2p ? "bases" : "hubs"}, ${new Set(alHubs(AIRLINES[cur]).flatMap(h => alDests(AIRLINES[cur], h))).size} destinations.</p><div id="alMap" style="height:360px;border-radius:16px"></div></div>` : ""}`;
  if (cur && typeof L !== "undefined") setTimeout(() => alMapDraw(cur), 30); }
function alMapDraw(code) { const el = $("alMap"); if (!el) return; if (ALM) { try { ALM.remove(); } catch (e) {} } ALM = L.map(el, {worldCopyJump: true, zoomControl: true}).setView([40, 0], 3); const dark = document.documentElement.dataset.theme === "dark";
  L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${dark ? "Dark" : "Light"}_Gray_Base/MapServer/tile/{z}/{y}/{x}`, {maxZoom: 16, attribution: "Esri"}).addTo(ALM); const AL = AIRLINES[code], pts = [];
  alHubs(AL).filter(k => AP[k]).forEach(h => { const a = AP[h]; alDests(AL, h).forEach(k => { const b = AP[k]; L.polyline(gcPts([a.la, a.lo], [b.la, b.lo], 24), {color: AL.c, weight: 1, opacity: AL.p2p ? .18 : .35}).addTo(ALM); if (!pts.some(p => p[2] === k)) { pts.push([b.la, b.lo, k]); L.circleMarker([b.la, b.lo], {radius: 2.5, color: AL.c, weight: 1, fillColor: "#fff", fillOpacity: 1}).bindTooltip(`${k} · ${esc(cityOf(k))}`).addTo(ALM); } }); L.circleMarker([a.la, a.lo], {radius: 6, color: "#fff", weight: 2, fillColor: AL.c, fillOpacity: 1}).bindTooltip(`${h} · ${esc(cityOf(h))} (${AL.p2p ? "base" : "hub"})`).addTo(ALM); pts.push([a.la, a.lo, h]); });
  if (pts.length > 1) ALM.fitBounds(pts.map(p => [p[0], p[1]]), {padding: [20, 20], maxZoom: 6}); }
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b; if (g("[data-aladd]")) return alForm(); if (g("[data-alsave]")) return alSave(); if ((b = g("[data-alnet]"))) { ALSEL = b.dataset.alnet; return rAir(); }
  if ((b = g("[data-alfind]"))) { e.stopPropagation(); const A = ST.fleet.find(a => a.id === +b.dataset.alfind); ST.sel = A.id; const n = genOffers(3, A); show("req"); toast(n ? `${n} rotation${n > 1 ? "s" : ""} for ${A.reg} (${alOf(A).n}).` : `${alHubs(alOf(A)).includes(A.loc || A.base) || alHubs(alOf(A)).some(h => alDests(alOf(A), h).includes(A.loc)) ? `No rotation fits ${A.reg}'s calendar right now.` : `${alOf(A).n} doesn't fly from ${A.loc || A.base}. Edit ${A.reg} and choose one of its hubs.`}`); } }, true);
PAGES.push(["air", "Airline"]); X06.air = () => rAir(); { const m = document.querySelector("main"); if (!$("pane-air")) m.insertAdjacentHTML("beforeend", `<section class="pane" id="pane-air"></section>`); }
Object.assign(HI, {air: '<path d="M10.2 21 12 19.6l1.8 1.4v-1.6L12.9 18v-4.6l7.6 2.4v-1.7l-7.6-4.8V4.6a.9.9 0 0 0-1.8 0v4.7L3.5 14.1v1.7l7.6-2.4V18l-.9 1.4z"/><path d="M3 4.5h4M17 4.5h4M3 7.5h3M18 7.5h3"/>'});
APPSH.splice(4, 0, ["air", "Airline", "air", "#C8102E", "nav"]);
// the charter screens leave airliners out (they live in the Airline app)
rFleet = (f => function () { f(); try { document.querySelectorAll("#pane-fleet .ac").forEach(el => { const A = ST.fleet.find(a => a.id === +el.dataset.sel); if (A && A.airline) el.style.display = "none"; }); } catch (e) {} })(rFleet);
document.head.insertAdjacentHTML("beforeend", `<style>#pane-air .ac{border:1px solid var(--line);border-radius:16px;padding:12px 14px;cursor:pointer}#pane-air .ac:hover{box-shadow:0 6px 18px rgba(20,30,60,.08)}</style>`);

// airline costs: bulk fuel prices, passenger charges, airline catering and crew, and the aircraft's ownership and overheads
estCosts = (f => function (trip) { const c = f.apply(this, arguments); try { if (trip && trip.airline) { const A = ST.fleet.find(a => a.id === trip.ac), T = typeOf(A), pax = trip.legs.reduce((a, L) => a + (L.pax || 0), 0);
  c.fuel = Math.round(c.fuel * .65); c.fees = Math.round(trip.legs.reduce((a, L) => a + T.seats * 2 + (L.pax || 0) * 7, 0)); c.cat = Math.round(pax * 4); c.crew = Math.round(c.hours * (T.seats > 250 ? 1100 : 600)); const AL = AIRLINES[trip.airline] || {}; c.mx = Math.round(c.hours * T.rate * .5 * (AL.p2p ? .85 : 1)); c.nights = 0;
  c.total = c.fuel + c.fees + c.cat + c.crew + c.mx; } } catch (e) {} return c; })(estCosts);

// =====================================================================
// 0.19: real callsigns and routes; turnarounds; landing reports; passport; automatic backups; colour
// =====================================================================
// ---------- 1. real callsigns: data/routes.js holds each airline's current routes with the callsigns used on them ----------
const RADIO = {CFE: "FLYER", EJU: "ALPINE", EZS: "TOPSWISS", RUK: "BLUEMAX", WUK: "WIZZ GO"};
// airliners flying for a hub with its own operator (easyJet Europe, Ryanair UK, BA CityFlyer) use that operator's code
function alPair(code, AL, a, b, seed, base) { const N = (window.ROUTES || {})[code] || {}, home = b === base && N[b] && N[b].d[a] ? b : N[a] && N[a].d[b] ? a : N[b] && N[b].d[a] ? b : null; if (!home) return null; const H = N[home], all = H.d[home === a ? b : a].split(" ").map(p => p.split("/"));
  const num = all.filter(p => /^\d+$/.test(p[0]) && /^\d+$/.test(p[1])), al = all.filter(p => !num.includes(p)); let h = 5; for (const c of [a, b].sort().join("") + (seed || "")) h = (h * 31 + c.charCodeAt(0)) % 99991;
  const want = (h % 100) / 100 < (nm(a, b) > 2600 ? Math.min(.25, AL.alpha || 0) : (AL.alpha || 0)), L = al.length && (want || !num.length) ? al : num.length ? num : al; return {p: H.p, pair: L[h % L.length], out: home === a}; }

// ---------- 3. turnarounds: the work between sectors, on a clock ----------
const TASKN = {off: "Passengers off", bagsOff: "Unload bags", clean: "Cabin clean", cater: "Catering", fuel: "Refuel", bagsOn: "Load bags", board: "Boarding", close: "Doors and paperwork"};
const TAEV = [
  {k: "nopax", al: true, at: "board", q: "Two passengers haven't reached the gate and their bags are on board.", o: [["Wait for them", 8, 0, 0], ["Offload their bags", 5, 0, -1]]},
  {k: "truck", at: "fuel", q: "The fuel truck is stuck on another stand.", o: [["Wait for it", 9, 0, 0], ["Call the second supplier", 2, 450, 0]]},
  {k: "food", at: "cater", q: "The catering delivery is short.", o: [["Wait for the rest", 7, 0, 0], ["Go without it", 0, 0, -5]]},
  {k: "belt", al: true, at: "bagsOn", q: "The baggage belt loader has broken down.", o: [["Load by hand", 7, 0, 0], ["Borrow another handler's", 2, 220, 0]]},
  {k: "assist", al: true, at: "board", q: "The assistance team is late for a passenger in a wheelchair.", o: [["Wait for them", 6, 0, 0], ["Pay the airport for a priority team", 2, 150, 1]]},
  {k: "count", al: true, at: "close", q: "The load sheet and the bag count don't match.", o: [["Recount in the hold", 5, 0, 0], ["Have the dispatcher and handler both check", 3, 90, 0]]},
  {k: "traffic", ch: true, at: "board", q: "The lead passenger's car is stuck in traffic.", o: [["Hold the slot and wait", 10, 0, 1], ["Send an airside car to meet them", 4, 180, 2]]},
  {k: "wrong", ch: true, at: "cater", q: "The caterer has brought the wrong order.", o: [["Send it back", 8, 0, 0], ["Buy from the terminal", 3, 260, -1]]}];
const taVT = a => a.base + (a.out ? 0 : (Date.now() - a.t0) / 60000 * a.sp);
function taPlan(a, show) { const S = {}; Object.entries(a.T).forEach(([k, [d, dep]]) => { const s = Math.max(0, ...dep.filter(x => S[x]).map(x => S[x].e)); let e = s + d; const ev = a.ev.find(v => v.at === k); if (ev && !a.dry) { const x = TAEV.find(v => v.k === ev.k); ev.from = s + d * .4; e = ev.pick == null ? (taVT(a) >= ev.from ? (show ? Math.max(e, taVT(a) + 1) : Infinity) : e) : Math.max(e, ev.vt) + x.o[ev.pick][1]; } S[k] = {s, e, d}; }); return S; }
const taEnd = S => Math.max(...Object.values(S).map(x => x.e));
function taStart(t, i, quiet) { const L = t.legs[i], P = t.legs[i - 1], T = typeOf(ST.fleet.find(a => a.id === t.ac)); if (!L || L.done || L.ta) return; const air = !!t.airline, wide = air && T.seats > 240, lcc = air && (AIRLINES[t.airline] || {}).p2p, pp = P ? P.pax || 0 : 0, r = x => Math.max(1, Math.round(x)), D = {};
  if (pp) { D.off = [r(air ? 3 + pp / (wide ? 22 : 30) : 3), []]; D.bagsOff = [r(air ? (wide ? 15 : 5) : 3), []]; }
  D.clean = [r(air ? (wide ? 22 : lcc ? 3 : 7) : 7), ["off"]]; if (L.pax) D.cater = [r(air ? (wide ? 25 : lcc ? 4 : 9) : 9), ["off"]];
  D.fuel = [r(air ? 5 + L.fuel / (wide ? 2200 : 1100) : 5 + L.fuel / 700), air ? [] : ["off"]]; if (L.pax) { D.bagsOn = [r(air ? (wide ? 22 : 9) : 4), ["bagsOff"]]; D.board = [r(air ? 4 + L.pax / (wide ? 12 : 15) : 5), air ? ["clean", "cater"] : ["clean", "cater", "fuel"]]; }
  D.close = [air ? 3 : 2, ["board", "fuel", "bagsOn", "clean"]];
  const ev = [], pool = TAEV.filter(x => D[x.at] && (air ? !x.ch : !x.al)); if (L.pax) for (const p of [.6, .2]) if (Math.random() < p && pool.length) { const x = pool.splice(R(pool.length), 1)[0]; if (!ev.some(v => v.at === x.at)) ev.push({k: x.k, at: x.at}); }
  const a = {t0: Date.now(), base: 0, sp: +ST.set.taSp || 1, T: D, ev}; a.target = Math.ceil(taEnd(taPlan({...a, dry: true}))) + 4; L.ta = a; save(); if (!quiet) render(); toast(`Turnaround started at ${L.a}: ${a.target} minutes to push back.`); }
// ready in time, late, or away before the work was finished
function taOut(t, i) { const L = t.legs[i], a = L && L.ta; if (!a || a.out) return; const S = taPlan(a), e = taEnd(S), v = taVT(a); a.base = v; a.out = Date.now(); L.turn = {plan: a.target, act: isFinite(e) ? Math.round(e) : null, early: v < e, late: v < e ? 0 : Math.max(0, Math.round(e - a.target)), d: a.ev.reduce((s, x) => s + (x.pick == null ? 0 : TAEV.find(y => y.k === x.k).o[x.pick][3]), 0)}; save(); }
const taLive = () => ST.trips.filter(t => ["booked", "flying"].includes(t.status)).flatMap(t => t.legs.map((L, i) => ({t, i, L, a: L.ta}))).filter(x => x.a && !x.a.out && !x.L.done);
const mmss = m => { const s = Math.round(Math.abs(m) * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
let TAKEY = "", TANOTE = {};
function taDraw(force) { const live = taLive(), p = $("pane-trips"); live.forEach(x => { const S = taPlan(x.a), v = taVT(x.a), id = `${x.t.id}:${x.i}`; const q = x.a.ev.find(e => e.pick == null && v >= e.from); if (q && !TANOTE[id + q.k]) { TANOTE[id + q.k] = 1; const m = TAEV.find(y => y.k === q.k); toast(`${x.L.cs}: ${m.q}`); notify(`${x.L.cs} · turnaround at ${x.L.a}`, m.q); } if (v >= taEnd(S) && !x.a.told) { x.a.told = 1; save(); toast(`${x.L.cs} is ready to push back.`); notify(`${x.L.cs} is ready`, `Doors closed at ${x.L.a}.`); } });
  if (PAGE !== "trips" || !p) return; let box = $("taBox"); if (!live.length) { if (box) box.remove(); TAKEY = ""; return; } if (!box) { p.insertAdjacentHTML("afterbegin", `<div id="taBox"></div>`); box = $("taBox"); force = true; }
  const st = (x, S, k, v) => { const q = x.a.ev.find(e => e.at === k && e.pick == null && v >= e.from); return q ? "stop" : v >= S[k].e ? "done" : v >= S[k].s ? "go" : "wait"; };
  const info = live.map(x => { const S = taPlan(x.a, true), v = taVT(x.a); return {x, S, v, e: taEnd(taPlan(x.a)), id: `${x.t.id}:${x.i}`, s: Object.keys(S).map(k => st(x, S, k, v))}; }), key = info.map(n => n.id + n.x.a.sp + n.s.join() + (n.v > n.x.a.target)).join("|");
  if (force || key !== TAKEY) { TAKEY = key; box.innerHTML = info.map(({x, S, v, id, s, e}) => { const q = x.a.ev.find(z => z.pick == null && v >= z.from), m = q && TAEV.find(y => y.k === q.k), span = Math.max(x.a.target, ...Object.values(S).map(z => isFinite(z.e) ? z.e : z.s + z.d)) * 1.04, ready = v >= e;
    return `<div class="card tac" data-ta="${id}" data-span="${span}"><div class="row"><div><h2 style="margin:0">Turnaround at ${esc(cityOf(x.L.a))}</h2><div class="why">${esc(x.t.reg)} · next <b>${esc(x.L.cs)}</b> ${x.L.a} → ${x.L.b}</div></div><span class="sp"></span><div class="taclk ${ready ? "ok" : v > x.a.target ? "bad" : ""}"><b></b><small></small></div></div>
      ${m ? `<div class="taq"><b>${esc(m.q)}</b><div class="row">${m.o.map((o, j) => `<button class="${j ? "ghost" : "gold"}" data-tapick="${id}:${q.k}:${j}">${esc(o[0])} <small>${o[1] ? `+${o[1]} min` : "no delay"}${o[2] ? ` · ${money(o[2])}` : ""}</small></button>`).join("")}</div></div>` : ""}
      <div class="tag">${Object.keys(S).map((k, j) => `<span>${TASKN[k]}</span><div class="tar ${s[j]}" style="--s:${S[k].s / span * 100}%;--w:${((isFinite(S[k].e) ? S[k].e : S[k].s + S[k].d) - S[k].s) / span * 100}%"><i><u data-tk="${k}"></u></i></div>`).join("")}<span></span><div class="tat" style="--g:${x.a.target / span * 100}%"><em data-now></em><b>push back</b></div></div>
      <div class="row" style="margin-top:12px"><span class="why">Clock speed</span>${[1, 2, 5, 10].map(n => `<button class="${x.a.sp === n ? "gold" : "ghost"}" data-tasp="${id}:${n}">${n}×</button>`).join("")}<span class="sp"></span><button class="ghost" data-taskip="${id}">Skip</button><button class="gold" data-tapush="${id}" ${ready ? "" : "disabled"}>Push back</button></div></div>`; }).join(""); }
  info.forEach(({x, S, v, id, e}) => { const el = box.querySelector(`[data-ta="${id}"]`); if (!el) return; const sp = +el.dataset.span, left = x.a.target - v, ready = v >= e; el.querySelector(".taclk b").textContent = ready ? "Ready" : (left < 0 ? "+" : "") + mmss(left); el.querySelector(".taclk small").textContent = ready ? (e > x.a.target + .5 ? `${Math.round(e - x.a.target)} min late` : "on time") : left < 0 ? "over target" : "to push back";
    el.querySelectorAll("[data-tk]").forEach(u => { const z = S[u.dataset.tk], len = z.e - z.s; u.style.width = Math.max(0, Math.min(100, (v - z.s) / len * 100)) + "%"; }); el.querySelector("[data-now]").style.left = Math.min(100, v / sp * 100) + "%"; }); }
setInterval(() => { try { if (LOADED) taDraw(); } catch (e) { console.error(e); } }, 1000);
rTrips = (f => function () { f(); taDraw(true); })(rTrips);
legsTable = (f => function (t, live) { let h = f.apply(this, arguments); if (live) t.legs.forEach((L, i) => { if (!L.done && !L.ta) h = h.replace(`<button class="ghost" data-sb="${t.id}:${i}">`, `<button class="ghost" data-tago="${t.id}:${i}">Turnaround</button> <button class="ghost" data-sb="${t.id}:${i}">`); }); return h; })(legsTable);
document.addEventListener("click", e => { const g = s => e.target.closest(s); let b; const leg = v => { const p = v.split(":"); return {t: byTrip(+p[0]), i: +p[1], p}; };
  if ((b = g("[data-tago]"))) { const x = leg(b.dataset.tago); return taStart(x.t, x.i); }
  if ((b = g("[data-tasp]"))) { const x = leg(b.dataset.tasp), a = x.t.legs[x.i].ta; a.base = taVT(a); a.t0 = Date.now(); a.sp = ST.set.taSp = +x.p[2]; save(); return taDraw(true); }
  if ((b = g("[data-tapick]"))) { const x = leg(b.dataset.tapick), a = x.t.legs[x.i].ta, v = a.ev.find(z => z.k === x.p[2]), o = TAEV.find(z => z.k === v.k).o[+x.p[3]]; v.vt = taVT(a); v.pick = +x.p[3]; if (o[2]) x.t.acx = (x.t.acx || 0) + o[2]; save(); return taDraw(true); }
  if ((b = g("[data-tapush]"))) { const x = leg(b.dataset.tapush); taOut(x.t, x.i); const n = x.t.legs[x.i].turn; toast(n.late ? `${x.t.legs[x.i].cs} pushed back ${n.late} min late.` : `${x.t.legs[x.i].cs} pushed back on time.`); return render(); }
  if ((b = g("[data-taskip]"))) { const x = leg(b.dataset.taskip); x.t.legs[x.i].ta.out = Date.now(); save(); return render(); } });
legScore = (f => function (t, L) { const r = f.apply(this, arguments), n = L && L.turn; if (r && n) { let d = n.d || 0; if (n.early) { d -= 8; r.fb.push(["-", `we left ${L.a} before the aircraft was ready`]); } else if (n.late > 15) { d -= 7; r.fb.push(["-", `a slow turnaround at ${L.a}`]); } else if (n.late > 4) d -= 3; else { d += 2; r.fb.push(["+", "a quick, tidy turnaround"]); } r.s = Math.max(0, Math.min(100, r.s + d)); } return r; })(legScore);
legFlown = (f => function (tid, i) { const t = byTrip(tid), L = t && t.legs[i], was = L && L.done; if (L && !was && L.ta && !L.ta.out) taOut(t, i); const r = f.apply(this, arguments); try { if (L && L.done && !was && XP.ok && t.legs[i + 1] && ST.set.taAuto !== false) { taStart(t, i + 1, true); render(); } } catch (e) { console.error(e); } return r; })(legFlown);

// ---------- 7. landing reports ----------
DR.ias = "sim/flightmodel/position/indicated_airspeed"; DR.bank = "sim/flightmodel/position/phi";
let LR = null, LRTR = [];
const M_LAT = 111195;
// where on which runway: metres past the threshold, metres right (+) or left (-) of the centreline
function rwFix(k, la, lo, hdg) { let best = null; ((window.RUNWAYS || {})[k] || []).forEach(r => [[r[0], r[1], r[2], r[3], r[5], r[6]], [r[4], r[5], r[6], r[7], r[1], r[2]]].forEach(([id, a, o, dis, a2, o2]) => { const kx = M_LAT * Math.cos(a * Math.PI / 180), ex = (o2 - o) * kx, ey = (a2 - a) * M_LAT, len = Math.hypot(ex, ey); if (!len) return; const ux = ex / len, uy = ey / len, x = (lo - o) * kx, y = (la - a) * M_LAT, al = x * ux + y * uy, off = x * uy - y * ux, trk = (Math.atan2(ex, ey) * 180 / Math.PI + 360) % 360, dh = hdg == null ? 0 : ((hdg - trk + 540) % 360) - 180;
  if (Math.abs(dh) > 40 || Math.abs(off) > 120 || al < -500 || al > len + 200) return; if (!best || Math.abs(off) < Math.abs(best.off)) best = {rw: id, d: Math.round(al - dis), off: Math.round(off * 10) / 10, len: Math.round(len - dis), w: r[8], crab: Math.round(dh * 10) / 10}; })); return best; }
function lrScore(r) { const P = []; const add = (n, t) => { n = Math.round(n); if (n > 0) P.push([n, t]); };
  add(Math.min(45, Math.max(0, (r.fpm - 180) / 6)), "touchdown rate"); if (r.g) add(Math.min(20, Math.max(0, (r.g - 1.4) * 40)), "g-force"); if (r.b) add(Math.min(24, r.b * 10), r.b > 1 ? `${r.b} bounces` : "bounce"); if (r.bank != null) add(Math.min(8, Math.max(0, Math.abs(r.bank) - 3) * 2), "wings not level");
  if (r.rw) { add(Math.min(15, Math.max(0, Math.abs(r.off) - 3) * 1.5), "off the centreline"); const lim = Math.min(900, r.len / 3); if (r.d > lim) add(Math.min(20, (r.d - lim) / 25 + 3), "long landing"); if (r.d < 0) add(20, "short of the threshold"); add(Math.min(10, Math.max(0, Math.abs(r.crab) - 5) * 1.5), "crabbed touchdown"); }
  const s = Math.max(0, 100 - P.reduce((a, x) => a + x[0], 0)); return {s, P, gr: s >= 95 ? "A+" : s >= 88 ? "A" : s >= 75 ? "B" : s >= 60 ? "C" : s >= 45 ? "D" : "E"}; }
function lrSave(r) { Object.assign(r, lrScore(r)); const t = r.leg && byTrip(r.leg[0]), L = t && t.legs[r.leg[1]]; if (L && r.apt === L.b) { L.lr = {...r}; const old = ST.trips.flatMap(z => z.legs).filter(z => z.lr && z.lr.tr).sort((a, b) => b.lr.t - a.lr.t).slice(40); old.forEach(z => { delete z.lr.tr; }); } ST.lastLR = {...r}; save(); }
xpTick = (f => function () { const ph0 = XP.phase, X0 = XP.leg, v = XP.v, now = Date.now(); if (v.gnd != null && !v.gnd && v.agl != null && v.agl < 160) { const l = LRTR[LRTR.length - 1]; if (!l || now - l[0] > 200) LRTR.push([now, Math.round(v.agl * 3.28084), Math.round(v.vs || 0)]); if (LRTR.length > 400) LRTR.splice(0, 100); } else if (v.agl > 200) LRTR = [];
  const toff0 = X0 && X0.toff, r = f.apply(this, arguments); try {
    if (XP.leg && !X0) { const t = byTrip(XP.leg.tid); if (t) taOut(t, XP.leg.i); }
    if (ph0 !== "landed" && ph0 !== "air" || !XP.last) { /* not a landing */ } else if (ph0 === "air" && XP.phase === "landed") { const fx = rwFix(XP.last.apt, v.lat, v.lon, v.hdg), hop = LR && !LR.done && now - LR.t < 15000;
      if (hop) { LR.b++; if (XP.last.fpm > LR.fpm) { LR.fpm = XP.last.fpm; } else XP.last.fpm = LR.fpm; LR.g = Math.max(LR.g || 0, XP.last.g || 0) || null; if (XP.leg) { XP.leg.fpm = LR.fpm; if (LR.toff) XP.leg.toff = LR.toff; } }
      else LR = {t: now, apt: XP.last.apt, fpm: XP.last.fpm, g: XP.last.g, b: 0, gs: Math.round((v.gs || 0) * 1.943844), ias: v.ias ? Math.round(v.ias) : null, pitch: v.pitch != null ? Math.round(v.pitch * 10) / 10 : null, bank: v.bank != null ? Math.round(v.bank * 10) / 10 : null, ...(fx || {}), la: v.lat, lo: v.lon, toff: toff0, leg: XP.leg ? [XP.leg.tid, XP.leg.i] : null, cs: XP.leg && byTrip(XP.leg.tid) ? byTrip(XP.leg.tid).legs[XP.leg.i].cs : (v.tail || ""),
        tr: LRTR.filter(x => now - x[0] < 45000).filter((x, i, a) => i % Math.ceil(a.length / 70) === 0).map(x => [Math.round((x[0] - now) / 100) / 10, x[1], x[2]])}; LRTR = []; }
    if (LR && !LR.done && v.gnd && now - LR.t > 1500 && (v.gs || 0) * 1.943844 < 40) { LR.done = true; LR.roll = Math.round(Math.hypot((v.lat - LR.la) * M_LAT, (v.lon - LR.lo) * M_LAT * Math.cos(LR.la * Math.PI / 180))); lrSave(LR); toast(`Landing at ${LR.apt}${LR.rw ? ` runway ${LR.rw}` : ""}: grade ${LR.gr}, ${LR.fpm} fpm. The full report is in Landings.`); if (PAGE === "land") render(); }
  } catch (e) { console.error(e); } return r; })(xpTick);
const GRC = {"A+": "#0B8F5A", A: "#1E9E5A", B: "#2F6BEA", C: "#C27B07", D: "#D4552B", E: "#C9283A"};
const grade = g => `<span class="grd" style="--g:${GRC[g] || "#6B7390"}">${g}</span>`;
function lrForm(r) { const tr = r.tr || [], W = 560, H = 150, mx = Math.max(100, ...tr.map(x => x[1])), X = s => 40 + (s + 45) / 45 * (W - 50), Y = a => H - 22 - a / mx * (H - 36), len = r.len || 0, px = d => 20 + Math.max(0, Math.min(1, d / len)) * (W - 40);
  modal(`<div class="row"><div>${grade(r.gr)}</div><div><h2 style="margin:0">${esc(r.cs || "Landing")} at ${esc(cityOf(r.apt))} (${esc(r.apt)})</h2><div class="why">${dLocal(r.t, tzOf(r.apt))} ${tLocal(r.t, tzOf(r.apt))} local${r.rw ? ` · runway ${esc(r.rw)}` : ""} · ${r.s}/100</div></div></div>
    <div class="grid g4 lrn" style="margin:14px 0">${[["Touchdown rate", `${r.fpm} fpm`], ["G-force", r.g ? `${r.g} g` : "–"], ["Bounces", r.b], ["Ground speed", `${r.gs} kt`], ["Past the threshold", r.rw ? `${fmtN(r.d)} m` : "–"], ["Centreline", r.rw ? (Math.abs(r.off) < 1 ? "on it" : `${Math.abs(r.off).toFixed(0)} m ${r.off > 0 ? "right" : "left"}`) : "–"], ["Slowed to 40 kt in", r.roll ? `${fmtN(r.roll)} m` : "–"], ["Pitch and bank", `${r.pitch != null ? r.pitch + "°" : "–"} / ${r.bank != null ? r.bank + "°" : "–"}`]].map(([k, v]) => `<div class="stat"><small>${k}</small><b style="font-size:19px">${v}</b></div>`).join("")}</div>
    ${r.rw ? `<svg viewBox="0 0 ${W} 74" style="width:100%" role="img" aria-label="Touchdown point on the runway"><rect x="20" y="10" width="${W - 40}" height="42" rx="3" fill="#2C3346"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="26" y="${14 + i * 6}" width="16" height="3" fill="#fff" opacity=".85"/>`).join("")}<line x1="54" x2="${W - 26}" y1="31" y2="31" stroke="#fff" stroke-width="1.5" stroke-dasharray="12 9" opacity=".7"/><rect x="${px(150)}" y="10" width="${px(Math.min(900, len / 3)) - px(150)}" height="42" fill="#35C77F" opacity=".28"/><circle cx="${px(r.d)}" cy="${31 + Math.max(-1, Math.min(1, r.off / (r.w / 2))) * 19}" r="6" fill="#FF7A45" stroke="#fff" stroke-width="2"/><text x="20" y="68" font-size="11" fill="currentColor">Runway ${esc(r.rw)}</text><text x="${W - 20}" y="68" font-size="11" text-anchor="end" fill="currentColor">${fmtN(len)} m · green is the touchdown zone</text></svg>` : `<p class="why">No runway data matched this touchdown, so distance and centreline aren't scored.</p>`}
    ${tr.length > 4 ? `<h3>Last 45 seconds</h3><svg viewBox="0 0 ${W} ${H}" style="width:100%" role="img" aria-label="Height above ground before touchdown">${[0, .5, 1].map(q => `<line x1="40" x2="${W - 10}" y1="${Y(mx * q)}" y2="${Y(mx * q)}" stroke="currentColor" opacity=".14"/><text x="34" y="${Y(mx * q) + 4}" font-size="10.5" text-anchor="end" fill="currentColor">${Math.round(mx * q)}</text>`).join("")}<polygon points="${X(tr[0][0])},${Y(0)} ${tr.map(x => `${X(x[0])},${Y(x[1])}`).join(" ")} ${X(tr[tr.length - 1][0])},${Y(0)}" fill="#2F6BEA" opacity=".15"/><polyline points="${tr.map(x => `${X(x[0])},${Y(x[1])}`).join(" ")}" fill="none" stroke="#2F6BEA" stroke-width="2.5"/><text x="40" y="${H - 4}" font-size="10.5" fill="currentColor">45 s before</text><text x="${W - 10}" y="${H - 4}" font-size="10.5" text-anchor="end" fill="currentColor">touchdown · height in feet</text></svg>` : ""}
    <p>${r.P && r.P.length ? `Points lost: ${r.P.map(x => `${esc(x[1])} −${x[0]}`).join(", ")}.` : "Nothing to fault."}</p>${r.ch && r.ch.length ? `<p><b>${r.ch.map(esc).join("<br>")}</b></p>` : ""}<div class="row"><span class="sp"></span><button class="gold" data-close>Done</button></div>`); }
let LRLIST = [];
function rLand() { const L = flownLegs().filter(x => x.fpm).sort((a, b) => b.done - a.done), G = L.filter(x => x.lr), by = {}; L.forEach(x => (by[x.b] = by[x.b] || []).push(Math.abs(x.fpm))); LRLIST = L.slice(0, 60);
  const rows = Object.entries(by).map(([k, v]) => ({k, n: v.length, best: Math.min(...v), worst: Math.max(...v), avg: Math.round(v.reduce((a, b) => a + b, 0) / v.length)})).sort((a, b) => b.n - a.n || a.avg - b.avg), best = L.length ? L.reduce((a, b) => Math.abs(b.fpm) < Math.abs(a.fpm) ? b : a) : null, avg = L.length ? Math.round(L.reduce((a, x) => a + Math.abs(x.fpm), 0) / L.length) : 0, cl = G.filter(x => x.lr.rw);
  $("pane-land").innerHTML = `<div class="grid g4">${[["Landings recorded", fmtN(L.length)], ["Average touchdown", L.length ? `${avg} fpm` : "–"], ["Smoothest", best ? `${Math.abs(best.fpm)} fpm at ${best.b}` : "–"], ["Average off centreline", cl.length ? `${(cl.reduce((a, x) => a + Math.abs(x.lr.off), 0) / cl.length).toFixed(1)} m` : "–"]].map(([k, v]) => `<div class="card stat"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
    ${ST.lastLR && !ST.lastLR.leg ? `<div class="card"><div class="row">${grade(ST.lastLR.gr)}<div><b>Last landing, not on a trip</b><div class="why">${esc(ST.lastLR.apt)} · ${ST.lastLR.fpm} fpm</div></div><span class="sp"></span><button class="ghost" data-lr="last">Open report</button></div></div>` : ""}
    <div class="grid g2"><div class="card"><h2>Your landings</h2>${L.length ? `<div class="scroll"><table><thead><tr><th>Grade</th><th>Flight</th><th>Airport</th><th class="n">Rate</th><th></th></tr></thead><tbody>${LRLIST.map((x, i) => `<tr><td>${x.lr ? grade(x.lr.gr) : `<span class="why">–</span>`}</td><td><b>${esc(x.cs)}</b><div class="why">${new Date(x.done).toLocaleDateString("en-GB")} · ${esc(x.trip.reg)}</div></td><td>${x.b}<div class="why">${x.lr && x.lr.rw ? `runway ${esc(x.lr.rw)}` : esc(cityOf(x.b))}</div></td><td class="n">${Math.abs(x.fpm)} fpm</td><td class="n">${x.lr ? `<button class="ghost" data-lr="${i}">Report</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p>Land with X-Plane connected and each touchdown is graded here: rate, centreline, distance down the runway, bounces and more.</p>`}</div>
    <div class="card"><h2>By airport</h2>${rows.length ? `<div class="scroll"><table><thead><tr><th>Airport</th><th class="n">Landings</th><th class="n">Best</th><th class="n">Average</th><th class="n">Hardest</th></tr></thead><tbody>${rows.slice(0, 40).map(r => `<tr><td><b>${r.k}</b><div class="why">${esc(cityOf(r.k))}</div></td><td class="n">${r.n}</td><td class="n ok">${r.best}</td><td class="n">${r.avg}</td><td class="n ${r.worst > 400 ? "bad" : ""}">${r.worst}</td></tr>`).join("")}</tbody></table></div>` : `<p class="why">Nothing yet.</p>`}</div></div>`; }
document.addEventListener("click", e => { const b = e.target.closest("[data-lr]"); if (b) { const r = b.dataset.lr === "last" ? ST.lastLR : LRLIST[+b.dataset.lr] && LRLIST[+b.dataset.lr].lr; if (r) lrForm(r); } });

// ---------- 9. passport ----------
const SETS = [["Greek islands", "#1479C9", "LGIR LGKR LGRP LGSR LGMK LGKO LGZA LGKF LGSK LGMT LGSA LGSM LGPZ LGPA LGNX LGKP"], ["British Isles islands", "#0B8F80", "EGJJ EGJB EGNS EGPA EGPB EGPO EGPI EGPU EGHE EGJA"], ["London's airports", "#C94522", "EGLL EGKK EGSS EGGW EGLC EGMC"], ["Alpine airfields", "#5A48E0", "LOWI LOWS LFLB LSGS LSZS LSZH LSGG LFLJ LIPB LSZA"], ["Canaries and Madeira", "#C27B07", "GCLP GCTS GCXO GCRR GCFV GCLA GCHI LPMA LPPS"], ["Caribbean", "#0C9FB0", "TNCM TBPB TAPA MKJS MKJP MYNN TJSJ TLPL TGPY MWCR MDPC TNCA TNCC TFFJ MBPV TFFR"], ["Nordic capitals", "#2F6BEA", "ENGM ESSA EKCH EFHK BIRK EKVG"], ["G7 capitals", "#7443DE", "EGLL LFPG EDDB LIRF RJTT KIAD CYOW"], ["Gulf hubs", "#A8522A", "OMDB OMAA OTHH OBBI OOMS OKKK OERK OEJN"], ["Around the world", "#C93A78", "EGLL KJFK KLAX PHNL RJTT WSSS OMDB YSSY FAOR SBGR"], ["American big ten", "#C9283A", "KATL KDFW KDEN KORD KLAX KJFK KLAS KMCO KMIA KSFO"], ["High airfields", "#4B6A2F", "SLLP SEQM ZULS VNKT SPZO KASE KEGE MMMX SKBO HAAB"], ["Polar and remote", "#2C5F8A", "ENSB BIKF BGSF BGBW CYFB PAFA PANC PABR EFRO ENTC"], ["Downtown runways", "#8A3FB0", "EGLC KLGA KDCA CYTZ LIRQ RCSS SBRJ SAEZ LPPT KSAN"]].map(s => [s[0], s[1], s[2].split(" ")]);
const setApts = s => s[2].filter(k => AP[k]);
function passData() { const L = flownLegs().sort((a, b) => a.done - b.done), A = {}, C = {}; L.forEach(x => { const k = (AP[x.b] || {}).k; if (!A[x.b]) A[x.b] = {t: x.done, n: 0}; A[x.b].n++; if (k) { if (!C[k]) C[k] = {t: x.done, at: x.b, n: 0, ap: new Set()}; C[k].n++; C[k].ap.add(x.b); } }); return {A, C, L}; }
const INK = ["#1F56C8", "#0B7F72", "#C0402A", "#6A3BC8", "#B02F6A", "#8A5A06", "#2D6E2E"];
function rPass() { const {A, C, L} = passData(), all = new Set(Object.values(AP).map(a => a.k)).size, cs = Object.entries(C).sort((a, b) => b[1].t - a[1].t), sets = SETS.map(s => { const a = setApts(s); return {n: s[0], c: s[1], a, d: a.filter(k => A[k]).length}; }).sort((x, y) => y.d / y.a.length - x.d / x.a.length), done = sets.filter(s => s.d === s.a.length).length;
  const al = Object.keys(AIRLINES).map(code => { const N = (window.ROUTES || {})[code] || {}, dest = new Set(Object.keys(N).concat(Object.values(N).flatMap(h => Object.keys(h.d)))), got = new Set(L.filter(x => x.trip.airline === code && dest.has(x.b)).map(x => x.b)); return {code, AL: AIRLINES[code], n: dest.size, d: got.size}; }).filter(x => x.d).sort((a, b) => b.d / b.n - a.d / a.n);
  $("pane-pass").innerHTML = `<div class="grid g4">${[["Countries", `${cs.length} of ${all}`], ["Airports", fmtN(Object.keys(A).length)], ["Sets completed", `${done} of ${sets.length}`], ["Most visited", (Object.entries(A).sort((a, b) => b[1].n - a[1].n)[0] || ["–"])[0]]].map(([k, v]) => `<div class="card stat"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
    <div class="card"><h2>Stamps</h2>${cs.length ? `<div class="stamps">${cs.map(([k, c]) => { let h = 0; for (const x of k) h = (h * 31 + x.charCodeAt(0)) % 997; return `<div class="stamp s${h % 3}" style="--k:${INK[h % INK.length]};--r:${(h % 13) - 6}deg" title="${c.n} landing${c.n > 1 ? "s" : ""} at ${c.ap.size} airport${c.ap.size > 1 ? "s" : ""}"><small>${c.at}</small><b>${esc(k)}</b><small>${new Date(c.t).toLocaleDateString("en-GB", {day: "2-digit", month: "short", year: "numeric"})}</small></div>`; }).join("")}</div>` : `<p>Land in a country and its stamp goes here, dated from your first arrival.</p>`}</div>
    <div class="card"><h2>Sets</h2><div class="grid g3">${sets.map(s => `<div class="pset ${s.d === s.a.length ? "full" : ""}" style="--k:${s.c}"><div class="row"><b>${esc(s.n)}</b><span class="sp"></span><span>${s.d === s.a.length ? "Complete" : `${s.d} of ${s.a.length}`}</span></div><div class="bar"><i style="width:${s.d / s.a.length * 100}%"></i></div><div class="papt">${s.a.map(k => `<span class="${A[k] ? "got" : ""}" title="${esc(cityOf(k))}">${k}</span>`).join("")}</div></div>`).join("")}</div></div>
    ${al.length ? `<div class="card"><h2>Airline networks</h2>${al.map(x => `<div class="row" style="margin:8px 0"><b style="width:170px">${esc(x.AL.n)}</b><div class="bar" style="flex:1;min-width:120px"><i style="width:${Math.max(1, x.d / x.n * 100)}%;background:${x.AL.c}"></i></div><span class="why" style="width:120px;text-align:right">${x.d} of ${x.n} airports</span></div>`).join("")}</div>` : ""}`; }
function passCheck() { const {A} = passData(); ST.sets = ST.sets || {}; SETS.forEach(s => { const a = setApts(s); if (!ST.sets[s[0]] && a.length && a.every(k => A[k])) { ST.sets[s[0]] = Date.now(); toast(`Passport set complete: ${s[0]}`); notify("Passport set complete", s[0]); save(); } }); }
legFlown = (f => function (tid, i) { const t = byTrip(tid), L = t && t.legs[i], was = L && L.done, k0 = L && (AP[L.b] || {}).k, fresh1 = L && !was && k0 && !flownLegs().some(x => (AP[x.b] || {}).k === k0); const r = f.apply(this, arguments); try { if (L && L.done && !was) { if (fresh1) setTimeout(() => toast(`New passport stamp: ${k0}`), 4600); passCheck(); } } catch (e) { console.error(e); } return r; })(legFlown);

// ---------- 10. backups: one a day by itself, a look before restoring, and a safety copy first ----------
const BKRE = /^Ember Aviation (auto \d{4}-\d\d-\d\d|before restore \d{4}-\d\d-\d\d \d{6})\.json$/;
let BKD = null;
async function bkDir() { if (BKD) return BKD; const root = await Neutralino.os.getPath("documents"), sep = NL_OS === "Windows" ? "\\" : "/", d = `${root}${sep}Ember Aviation backups`; try { await Neutralino.filesystem.createDirectory(d); } catch (e) { /* already there */ } return (BKD = d + sep); }
const bkText = () => JSON.stringify({app: "EmberAviation", ver: DISPVER(), at: Date.now(), state: ST});
async function bkList() { const d = await bkDir(); return (await Neutralino.filesystem.readDirectory(d)).filter(x => x.type === "FILE" && BKRE.test(x.entry)).map(x => x.entry).sort((a, b) => b.slice(-22).localeCompare(a.slice(-22))); }
async function autoBackup() { if (!LOADED || !DESK || (!ST.fleet.length && !ST.trips.length)) return; const day = new Date().toISOString().slice(0, 10); if (ST.set.bkDay === day) return;
  try { const d = await bkDir(); await Neutralino.filesystem.writeFile(`${d}Ember Aviation auto ${day}.json`, bkText()); ST.set.bkDay = day; ST.set.bkErr = null; save(); const L = (await bkList()).filter(n => / auto /.test(n)); for (const n of L.slice(14)) await Neutralino.filesystem.remove(d + n); } catch (e) { ST.set.bkErr = (e && (e.message || e.code)) || "unknown error"; save(); } }
setTimeout(autoBackup, 20000); setInterval(autoBackup, 3600000);
let BKIN = null;
const bkSum = S => { const L = (S.trips || []).flatMap(t => (t.legs || []).filter(x => x.done)); return [S.pilot || "–", (S.trips || []).filter(t => t.status === "done").length, (L.reduce((a, x) => a + (x.act || x.blk || 0), 0) / 60).toFixed(1), (S.fleet || []).length]; };
function bkPreview(txt, name) { let j; try { j = JSON.parse(txt); if (j.app !== "EmberAviation" || !j.state || !Array.isArray(j.state.fleet) || !Array.isArray(j.state.trips)) throw 0; } catch (e) { return toast("That isn't an Ember Aviation backup."); } BKIN = j; const a = bkSum(ST), b = bkSum(j.state);
  modal(`<h2>Restore this backup?</h2><p class="why">${esc(name)}${j.at ? ` · saved ${new Date(j.at).toLocaleString("en-GB", {dateStyle: "medium", timeStyle: "short"})}` : ""}</p><table><thead><tr><th></th><th class="n">Now</th><th class="n">In the backup</th></tr></thead><tbody>${["Pilot", "Trips flown", "Hours", "Aircraft"].map((k, i) => `<tr><td>${k}</td><td class="n">${esc(a[i])}</td><td class="n"><b>${esc(b[i])}</b></td></tr>`).join("")}</tbody></table><p>This replaces everything in the app. ${DESK ? "Your current career is saved to the backups folder first." : "Save a backup of your current career first if you want to keep it."}</p><div class="row"><span class="sp"></span><button class="ghost" data-close>Cancel</button><button class="gold" data-bkgo>Restore it</button></div>`); }
async function bkGo() { if (!BKIN) return; if (DESK) { try { const n = new Date().toISOString(); await Neutralino.filesystem.writeFile(`${await bkDir()}Ember Aviation before restore ${n.slice(0, 10)} ${n.slice(11, 19).replace(/:/g, "")}.json`, bkText()); } catch (e) { return toast("Couldn't save a safety copy, so nothing was restored."); } }
  const S = BKIN.state; BKIN = null; clearTimeout(SAVET); const last = ST.lastVer; ST = Object.assign(fresh(), S); ST.set = Object.assign(fresh().set, S.set || {}); ST.lastVer = last; await saveNow(); closeModal(); closeDrawer(); show("home"); toast("Backup restored."); }
async function bkOpen() { let L = []; try { if (DESK) L = await bkList(); } catch (e) {} modal(`<h2>Restore a backup</h2>${L.length ? `<p class="why">In Documents, Ember Aviation backups:</p><div style="max-height:320px;overflow:auto">${L.map(n => `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>${esc(n.replace(/^Ember Aviation |\.json$/g, "").replace(/^auto /, "Automatic, ").replace(/^before restore (\S+) (\d\d)(\d\d)\d\d$/, "Before a restore, $1 $2:$3"))}</span><span class="sp"></span><button class="ghost" data-bkf="${esc(n)}">Look</button></div>`).join("")}</div>` : `<p>No automatic backups yet.</p>`}<div class="row" style="margin-top:14px"><span class="sp"></span><button class="ghost" data-close>Cancel</button><button class="gold" data-bkpick>Choose another file</button></div>`); }
document.addEventListener("click", async e => { const g = s => e.target.closest(s); let b; if (g("[data-restore]")) { e.stopPropagation(); return bkOpen(); } if (g("[data-bkpick]")) { const i = Object.assign(document.createElement("input"), {type: "file", accept: ".json"}); i.onchange = async () => { if (i.files[0]) bkPreview(await i.files[0].text(), i.files[0].name); }; return i.click(); }
  if (g("[data-bkgo]")) return bkGo(); if ((b = g("[data-bkf]"))) { try { bkPreview(await Neutralino.filesystem.readFile(await bkDir() + b.dataset.bkf), b.dataset.bkf); } catch (x) { toast("Couldn't read that backup."); } } }, true);
rSet = (f => function () { f(); try { const b = document.querySelector("#pane-set [data-backup]"), p = b && b.closest(".card").querySelector(".why"); if (p && DESK) p.textContent = `Your career is copied once a day to "Ember Aviation backups" in Documents, keeping the last 14. ${ST.set.bkErr ? `The last one failed: ${ST.set.bkErr}.` : ST.set.bkDay ? `Last copy: ${new Date(ST.set.bkDay).toLocaleDateString("en-GB")}.` : ""} To move to another PC, save a backup here and restore it there.`; } catch (e) {} })(rSet);

// ---------- colour: every page takes its app's colour; four skies to choose from ----------
const TINT = {home: "#E0603A", req: "#D9532B", trips: "#2F6BEA", live: "#0B8F80", fleet: "#7443DE", air: "#C9283A", cal: "#C93A78", fin: "#138A50", log: "#4F53D6", cli: "#B8358F", mx: "#A8620C", mkt: "#0C7FB8", car: "#B97408", set: "#56648A", ev: "#0C8FA8", stats: "#5A48E0", dash: "#3560C9", land: "#0A7F9C", pass: "#A23B2E", find: "#D9532B", add: "#0B8F80", xp: "#0C8FA8", sb: "#C9283A"};
const SKIES = {dusk: ["Dusk", "radial-gradient(1200px 520px at 72% 108%,rgba(255,176,92,.95),transparent 62%),radial-gradient(1100px 620px at 18% 112%,rgba(235,92,72,.85),transparent 64%),radial-gradient(900px 560px at 96% -6%,rgba(64,128,240,.6),transparent 62%),linear-gradient(172deg,#0B1B46 0%,#1D3F86 42%,#6A4A93 72%,#C75A5E 100%)", "linear-gradient(170deg,#0B1B46,#2A4C98 38%,#A05688 70%,#F09A5A)"], ocean: ["Ocean", "radial-gradient(1100px 620px at 88% -8%,rgba(72,214,232,.6),transparent 60%),radial-gradient(1000px 620px at 0% 110%,rgba(24,190,150,.6),transparent 62%),linear-gradient(165deg,#06264A 0%,#0B4C7C 48%,#0C7F8C 100%)", "linear-gradient(160deg,#06264A,#0C6C98 55%,#20B49A)"], aurora: ["Aurora", "radial-gradient(1000px 520px at 22% -6%,rgba(60,226,160,.6),transparent 62%),radial-gradient(1000px 640px at 92% 18%,rgba(148,86,240,.65),transparent 62%),radial-gradient(900px 520px at 50% 112%,rgba(30,120,210,.55),transparent 64%),linear-gradient(168deg,#0A1638 0%,#1B2560 55%,#2A1D55 100%)", "linear-gradient(150deg,#1FA878,#1B2560 45%,#8450DA)"], gold: ["Midnight gold", "radial-gradient(1100px 700px at 88% -8%,rgba(70,125,230,.55),transparent 60%),radial-gradient(900px 620px at -5% 108%,rgba(217,182,110,.5),transparent 62%),linear-gradient(162deg,#0A1330 0%,#13234E 46%,#1A2C5A 70%,#2A2540 100%)", "linear-gradient(160deg,#2F5FBE,#13234E 50%,#B0904F)"]};
const skyK = () => SKIES[ST && ST.set.sky] ? ST.set.sky : "dusk";
PAGES.push(["land", "Landings"], ["pass", "Passport"]); X06.land = () => rLand(); X06.pass = () => rPass();
["land", "pass"].forEach(k => { if (!$("pane-" + k)) document.querySelector("main").insertAdjacentHTML("beforeend", `<section class="pane" id="pane-${k}"></section>`); });
Object.assign(HI, {land: '<path d="M3 20h18"/><path d="M4 9.5 5.8 9l2 2.2 3.7 1-2.8-6.4 1.9.5 5 7.2 3.6 1c1 .3 1.6 1 1.4 1.7-.2.7-1.100.9-2.100.7L6.200 13.300z"/>', pass: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3.600"/><path d="M8.400 10h7.200M12 6.400c1.500 2 1.500 5.200 0 7.200M12 6.400c-1.500 2-1.500 5.200 0 7.200M9 17.500h6"/>'});
{ const i = APPSH.findIndex(a => a[0] === "log"); APPSH.splice(i + 1, 0, ["land", "Landings", "land", "", "nav"], ["pass", "Passport", "pass", "", "nav"]); APPSH.forEach(a => { if (TINT[a[0]]) a[3] = TINT[a[0]]; }); }
{ const _r = render; render = function () { if (LOADED) { const R_ = document.documentElement.style; R_.setProperty("--pt", TINT[PAGE] || TINT.home); R_.setProperty("--sky", SKIES[skyK()][1]); } _r.apply(this, arguments); }; }
simCardHTML = (f => function () { return `<div class="card"><h2>Colours</h2><p class="why">The sky behind the app. Each page also has its own colour.</p><div class="skies">${Object.entries(SKIES).map(([k, s]) => `<button class="sky ${k === skyK() ? "on" : ""}" data-sky="${k}" style="background:${s[2]}"><span>${s[0]}</span></button>`).join("")}</div></div>` + f() + `<div class="card"><h2>Turnarounds</h2><label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="taAuto" style="width:auto" ${ST.set.taAuto !== false ? "checked" : ""}> Start the turnaround clock when X-Plane logs a sector</label></div>`; })(simCardHTML);
document.addEventListener("click", e => { const b = e.target.closest("[data-sky]"); if (b) { ST.set.sky = b.dataset.sky; save(); render(); openDrawer(); } }); document.addEventListener("change", e => { if (e.target.id === "taAuto") { ST.set.taAuto = e.target.checked; save(); } });
document.head.insertAdjacentHTML("beforeend", `<style>
:root{--pt:#D9532B;--gold:var(--pt);--btn:color-mix(in srgb,var(--pt) 90%,#10163A)}
body.tab #wall{background:var(--sky)}
body.tab main:not(.home){background:linear-gradient(180deg,color-mix(in srgb,var(--pt) 24%,#fff) 0,color-mix(in srgb,var(--pt) 8%,#F5F7FD) 300px)}
[data-theme=dark] body.tab main:not(.home){background:linear-gradient(180deg,color-mix(in srgb,var(--pt) 38%,#0E1427) 0,color-mix(in srgb,var(--pt) 9%,#0E1427) 300px)}
#drawer{background:color-mix(in srgb,var(--pt) 9%,var(--bg))}
button.gold{background:linear-gradient(135deg,var(--btn),color-mix(in srgb,var(--pt) 70%,#3A1466));box-shadow:0 3px 10px color-mix(in srgb,var(--pt) 28%,transparent)}
button.gold:hover:not(:disabled){filter:brightness(1.08)}
.card{border:1px solid color-mix(in srgb,var(--pt) 13%,var(--line));box-shadow:0 10px 28px color-mix(in srgb,var(--pt) 9%,transparent)}
button.ghost{background:color-mix(in srgb,var(--pt) 10%,var(--fill))}button.ghost:hover{background:color-mix(in srgb,var(--pt) 18%,var(--fill))}
th{color:color-mix(in srgb,var(--pt) 58%,var(--ink));border-bottom-color:color-mix(in srgb,var(--pt) 30%,var(--line))}
.route span{color:color-mix(in srgb,var(--pt) 66%,var(--ink))}.route i,.bar i{background:var(--pt)}.bar{background:color-mix(in srgb,var(--pt) 13%,var(--fill))}
.chip.gold{background:color-mix(in srgb,var(--pt) 16%,var(--card));color:color-mix(in srgb,var(--pt) 72%,var(--ink))}.chip.navy{background:color-mix(in srgb,var(--pt) 62%,#141E3C)}
.stars{color:#D98A0B}.ac.on{border-color:var(--pt);box-shadow:0 0 0 2px color-mix(in srgb,var(--pt) 25%,transparent)}
[data-theme=dark] .chip.ok{background:#12402B;color:#7FE3AC}[data-theme=dark] .chip.red,[data-theme=dark] button.red{background:#4A1A20;color:#FFA3A8}[data-theme=dark]{--ok:#4FCB8B;--red:#FF7A80;--amber:#F0B24A}
.card.stat{color:#fff;border:0;background:linear-gradient(135deg,#2F6BEA,#5A48E0)}.card.stat small{color:rgba(255,255,255,.94)}
.grid>.card.stat:nth-child(4n+2){background:linear-gradient(135deg,#0A8072,#0C6CAE)}.grid>.card.stat:nth-child(4n+3){background:linear-gradient(135deg,#C94522,#B8316E)}.grid>.card.stat:nth-child(4n+4){background:linear-gradient(135deg,#7443DE,#A033AE)}
.gi{background:radial-gradient(120% 90% at 30% 0%,rgba(255,255,255,.42),rgba(255,255,255,0) 55%),linear-gradient(155deg,color-mix(in srgb,var(--t) 86%,#fff),color-mix(in srgb,var(--t) 92%,#1A1040))}
.gw{background:linear-gradient(150deg,rgba(16,26,66,.42),rgba(16,26,66,.24))}
.skies{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sky{height:70px;border-radius:14px;display:flex;align-items:flex-end;padding:8px 11px;color:#fff;border:2px solid transparent}.sky span{text-shadow:0 1px 4px rgba(0,0,0,.6)}.sky.on{border-color:var(--card);outline:3px solid var(--pt)}
.grid.lrn{grid-template-columns:repeat(4,1fr)}@media(max-width:560px){.grid.lrn{grid-template-columns:1fr 1fr}}
.taclk{text-align:right}.taclk b{display:block;font:700 34px/1 Barlow;font-variant-numeric:tabular-nums}.taclk small{color:var(--mute)}
.taq{margin:12px 0;padding:12px 14px;border-radius:12px;background:color-mix(in srgb,#E08A0B 17%,var(--card))}.taq b{display:block;margin-bottom:8px}.taq button small{font-weight:500;opacity:.85}
.tag{display:grid;grid-template-columns:140px 1fr;gap:7px 12px;align-items:center;margin-top:14px;font-size:13px}.tar{height:18px;border-radius:6px;background:color-mix(in srgb,var(--pt) 6%,var(--fill))}.tar i{display:block;margin-left:var(--s);width:var(--w);height:100%;border-radius:6px;background:color-mix(in srgb,var(--pt) 26%,var(--card));overflow:hidden}.tar u{display:block;height:100%;width:0;background:var(--pt)}.tar.done u{background:#1E9E5A}.tar.stop u{background:#E08A0B}
.tat{position:relative;height:18px;font-size:11.5px;color:var(--mute)}.tat b{position:absolute;left:var(--g);transform:translateX(-100%);white-space:nowrap;padding-right:5px;border-right:2px solid var(--red)}.tat em{position:absolute;top:0;width:2px;height:16px;background:var(--ink)}
.grd{display:inline-grid;place-items:center;min-width:38px;height:32px;padding:0 7px;border-radius:9px;background:var(--g);color:#fff;font:700 17px Barlow}
.stamps{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px 14px;padding:8px}.stamp{color:var(--k);border:3px double var(--k);padding:10px 8px;text-align:center;transform:rotate(var(--r));border-radius:10px;display:flex;flex-direction:column;justify-content:center;min-height:86px}.stamp b{font:700 17px/1.15 Barlow;text-transform:uppercase;overflow-wrap:anywhere}.stamp.s1{border-radius:50%;border-style:solid;border-width:2px;outline:1px solid var(--k);outline-offset:-6px;padding:16px}.stamp.s2{border-radius:3px;border-style:dashed}[data-theme=dark] .stamp{color:color-mix(in srgb,var(--k) 50%,#fff);border-color:color-mix(in srgb,var(--k) 60%,#fff)}
.pset{border-radius:14px;padding:12px 14px;background:color-mix(in srgb,var(--k) 9%,var(--card));border:1px solid color-mix(in srgb,var(--k) 25%,var(--card))}.pset .bar{margin:8px 0}.pset .bar i{background:var(--k)}.pset.full{background:linear-gradient(135deg,var(--k),color-mix(in srgb,var(--k) 70%,#20104A));color:#fff}.pset.full .bar{display:none}.papt{display:flex;flex-wrap:wrap;gap:5px}.papt span{font-size:11px;font-weight:600;padding:2px 6px;border-radius:6px;color:var(--mute);background:var(--card)}.papt .got{background:var(--k);color:#fff}.pset.full .papt{margin-top:8px}.pset.full .papt .got{background:rgba(255,255,255,.22)}
</style>`);

// =====================================================================
// 0.20: landing challenges (three a week, plus famous approaches) and a What's new tab in Settings
// =====================================================================
LEDK.prize = "Landing prize";
const MEDAL = ["Gold", "Silver", "Bronze"], MCOL = ["#B8860B", "#6F7C8F", "#A5612A"], PRIZE = [3000, 1500, 750];
const mchip = i => i == null || i < 0 ? "" : `<span class="medal" style="--m:${MCOL[i]}">${MEDAL[i]}</span>`;
const FAMOUS = {EGLC: "Steep approach over the city to a short runway", LPMA: "Gusty crosswinds and a turn onto final", LOWI: "Down an Alpine valley", LFLB: "Over the lake with mountains on both sides", LSZS: "High in the Alps, where the air is thin", LSGS: "Steep valley approach", TNCM: "Low over Maho Beach", VQPR: "By eye through the Himalayan valleys", KASE: "High, sloping and boxed in by mountains", KTEX: "On a mesa at 9,000 ft", NZQN: "Between the peaks beside the lake", LXGB: "Short, with the sea at both ends", EKVG: "Windy islands and a short runway", SBRJ: "Tight and short beside Sugarloaf", KDCA: "Following the river", KLGA: "Short runways over the water", LGSK: "Low over the harbour road", MHTG: "A tight turn between the hills", LFKC: "Under the mountains of Corsica", LIRQ: "A short runway below the hills"};
// what each challenge measures: value from a landing report, and how to say the target
const CHM = {
  fpm: {v: r => r.b ? null : r.fpm, say: x => `Touch down at ${x} fpm or less, without a bounce`, u: v => `${v} fpm`},
  off: {v: r => r.rw ? Math.abs(r.off) : null, say: x => `Land within ${x} m of the centreline`, u: v => `${v.toFixed(1)} m`},
  spot: {v: r => r.rw ? Math.abs(r.d - 400) : null, say: x => `Touch down within ${x} m of the 400 m point`, u: v => `${Math.round(v)} m away`},
  score: {v: r => r.s, up: true, say: x => `Score ${x} or more on the landing report`, u: v => `${v}/100`},
  apts: {n: r => r.fpm <= 200 && !r.b ? r.apt : null, up: true, say: x => `Land at ${x} different airports at 200 fpm or less`, u: v => `${v} airport${v === 1 ? "" : "s"}`},
  clean: {n: r => r.b ? null : String(r.t), up: true, say: x => `Make ${x} landings without a bounce`, u: v => `${v} landing${v === 1 ? "" : "s"}`},
  tops: {n: r => r.s >= 88 ? String(r.t) : null, up: true, say: x => `Make ${x} landing${x === 1 ? "" : "s"} graded A or better`, u: v => `${v} landing${v === 1 ? "" : "s"}`}};
const chWeek = t => { const d = new Date(t || Date.now()); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const chMedal = c => { const m = CHM[c.m], v = m.n ? (c.got || []).length : c.best; if (v == null) return -1; return c.th.findIndex(x => m.up ? v >= x : v <= x); };
// this week's three: fixed once made, so they don't change if the fleet does
function chalNow() { const wk = chWeek(); if (ST.chal && ST.chal.wk === wk) return ST.chal; if (!LOADED) return {wk, items: []};
  if (ST.chal) { ST.chHist = (ST.chHist || []).concat({wk: ST.chal.wk, m: ST.chal.items.map(chMedal)}).slice(-104); }
  let h = 17; for (const c of wk) h = (h * 131 + c.charCodeAt(0)) % 1000003; const rnd = n => { h = (h * 48271 + 11) % 2147483647; return h % n; }, last = ST.chal && (ST.chal.items.find(c => c.apt) || {}).apt;
  const can = k => { const len = Math.max(0, ...((window.RUNWAYS || {})[k] || []).map(r => Math.hypot(r[5] - r[1], (r[6] - r[2]) * Math.cos(r[1] * Math.PI / 180)) * 111195)); return !ST.fleet.length || ST.fleet.some(A => { const T = typeOf(A); return lcyOK(T, k) && ldReq(T, k) <= len; }); };
  let F = Object.keys(FAMOUS).filter(k => AP[k] && k !== last && can(k)); if (!F.length) F = Object.keys(FAMOUS).filter(k => AP[k]);
  const any = [["fpm", [120, 180, 240]], ["off", [4, 7, 10]], ["spot", [75, 150, 250]], ["score", [95, 88, 78]]], at = [["fpm", [150, 210, 280]], ["spot", [100, 175, 275]], ["score", [92, 84, 74]]], many = [["apts", [5, 3, 2]], ["clean", [8, 5, 3]], ["tops", [5, 3, 1]]];
  const a = any[rnd(any.length)], bs = at.filter(x => x[0] !== a[0]), b = bs[rnd(bs.length)], c = many[rnd(many.length)];
  ST.chal = {wk, items: [{m: a[0], th: a[1]}, {m: b[0], th: b[1], apt: F[rnd(F.length)]}, {m: c[0], th: c[1], got: []}]}; save(); return ST.chal; }
// personal bests by airport, started from the landing reports already in the logbook
function pbs() { if (!ST.pb) { ST.pb = {}; ST.trips.forEach(t => t.legs.forEach(L => { if (L.lr && L.lr.s != null) pbAdd(L.lr, t.reg); })); save(); } return ST.pb; }
function pbAdd(r, reg) { const p = ST.pb[r.apt] || (ST.pb[r.apt] = {n: 0}), first = !p.n, up = []; p.n++; if (p.s == null || r.s > p.s) { p.s = r.s; p.gr = r.gr; p.t = r.t; p.reg = reg || ""; up.push(`${r.s}/100`); } if (!r.b && (p.fpm == null || r.fpm < p.fpm)) { p.fpm = r.fpm; up.push(`${r.fpm} fpm`); } return first ? [] : up; }
const famMedal = p => !p || p.s == null ? -1 : p.s >= 90 ? 0 : p.s >= 78 ? 1 : p.s >= 60 ? 2 : -1;
function chalLand(r) { const notes = [], C = chalNow(), t = r.leg && byTrip(r.leg[0]); pbs(); const f0 = famMedal(ST.pb[r.apt]), up = pbAdd(r, t ? t.reg : r.cs); if (up.length) notes.push(`Personal best at ${r.apt}: ${up.join(", ")}`);
  const f1 = famMedal(ST.pb[r.apt]); if (FAMOUS[r.apt] && f1 >= 0 && (f0 < 0 || f1 < f0)) notes.push(`${MEDAL[f1]} for ${cityOf(r.apt)}`);
  C.items.forEach(c => { if (c.apt && c.apt !== r.apt) return; const m = CHM[c.m], was = chMedal(c); if (m.n) { const k = m.n(r); if (k && !c.got.includes(k)) c.got.push(k); } else { const v = m.v(r); if (v != null && (c.best == null || (m.up ? v > c.best : v < c.best))) c.best = v; }
    const now = chMedal(c); if (now >= 0 && (was < 0 || now < was)) { const pay = PRIZE[now] - (was < 0 ? 0 : PRIZE[was]); book(pay, "prize", `${MEDAL[now]}: weekly landing challenge`); notes.push(`${MEDAL[now]} in a weekly challenge, ${money(pay)} prize`); } });
  r.ch = notes; if (notes.length) setTimeout(() => { toast(notes.join(" · ")); notify("Landing challenges", notes.join("\n")); }, 4600); }
lrSave = (f => function (r) { try { Object.assign(r, lrScore(r)); chalLand(r); } catch (e) { console.error(e); } const x = f.apply(this, arguments); if (PAGE === "chal") render(); return x; })(lrSave);
function chCard(c) { const m = CHM[c.m], v = m.n ? c.got.length : c.best, md = chMedal(c), next = md < 0 ? 2 : md - 1, any = m.n ? v > 0 : v != null, pct = !any ? 0 : m.up ? v / c.th[0] * 100 : Math.min(100, c.th[0] / Math.max(v, .1) * 100);
  return `<div class="card chc"><div class="row"><small>${c.apt ? "One airport" : m.n ? "All week" : "Any airport"}</small><span class="sp"></span>${mchip(md)}</div><h2>${c.apt ? `${esc(cityOf(c.apt))} <span class="why">${c.apt}</span>` : ""}${c.apt ? "<br>" : ""}${esc(m.say(c.th[Math.max(0, next)]))}</h2>${c.apt ? `<p class="why">${esc(FAMOUS[c.apt])}</p>` : ""}
    <div class="bar"><i style="width:${Math.min(100, pct)}%"></i></div><p class="why">${any ? `Your best this week: <b>${m.u(v)}</b>. ` : "Not tried yet. "}${md === 0 ? "You have the gold." : `Next: ${MEDAL[next].toLowerCase()}.`}</p><div class="chth">${c.th.map((x, i) => `<span class="${md >= 0 && i >= md ? "got" : ""}" style="--m:${MCOL[i]}">${MEDAL[i]} <b>${m.up ? x : "≤ " + x}${c.m === "fpm" ? " fpm" : c.m === "off" || c.m === "spot" ? " m" : ""}</b></span>`).join("")}</div>${c.apt ? `<div class="row" style="margin-top:12px"><button class="gold" data-chgo="${c.apt}">Fly there</button></div>` : ""}</div>`; }
function rChal() { const C = chalNow(), P = pbs(), H = ST.chHist || [], end = new Date(C.wk + "T12:00:00"); end.setDate(end.getDate() + 7); const days = Math.max(1, Math.ceil((end.setHours(0, 0, 0, 0) - Date.now()) / DAY)), wins = [...H.flatMap(x => x.m), ...C.items.map(chMedal)], cnt = i => wins.filter(x => x === i).length;
  let streak = C.items.some(c => chMedal(c) >= 0) ? 1 : 0; for (let i = H.length - 1, d = new Date(C.wk + "T12:00:00"); i >= 0; i--) { d.setDate(d.getDate() - 7); if (H[i].wk !== chWeek(d.getTime()) || !H[i].m.some(x => x >= 0)) break; streak++; }
  const F = Object.keys(FAMOUS).filter(k => AP[k]), done = F.filter(k => famMedal(P[k]) >= 0).length, rows = Object.entries(P).filter(([, p]) => p.s != null).sort((a, b) => b[1].s - a[1].s);
  $("pane-chal").innerHTML = `<div class="grid g4">${[["Weekly golds", cnt(0)], ["All weekly medals", cnt(0) + cnt(1) + cnt(2)], ["Weeks in a row", streak], ["Famous approaches", `${done} of ${F.length}`]].map(([k, v]) => `<div class="card stat"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
    <div class="row chh"><h2>This week</h2><span class="why">${days} day${days === 1 ? "" : "s"} left · prizes ${PRIZE.map(p => money(p)).join(", ")}</span></div><div class="grid g3">${C.items.map(chCard).join("")}</div>
    <div class="card"><h2>Famous approaches</h2><p class="why">Your best landing score at each one earns the medal: gold at 90, silver at 78, bronze at 60. These never expire.</p><div class="fams">${F.map(k => { const p = P[k], i = famMedal(p); return `<button class="fam" data-chgo="${k}" title="Fly there"><span class="row"><b>${esc(cityOf(k))}</b><span class="why">${k}</span><span class="sp"></span>${mchip(i)}</span><span class="why">${esc(FAMOUS[k])}</span><span class="fams2">${p && p.s != null ? `Best ${p.s}/100${p.fpm != null ? `, ${p.fpm} fpm` : ""}` : "Not flown yet"}</span></button>`; }).join("")}</div></div>
    <div class="card"><h2>Personal bests</h2>${rows.length ? `<div class="scroll"><table><thead><tr><th>Airport</th><th>Grade</th><th class="n">Best score</th><th class="n">Smoothest</th><th class="n">Landings</th><th>Set by</th></tr></thead><tbody>${rows.slice(0, 60).map(([k, p]) => `<tr><td><b>${k}</b><div class="why">${esc(cityOf(k))}</div></td><td>${grade(p.gr)}</td><td class="n">${p.s}</td><td class="n">${p.fpm != null ? p.fpm + " fpm" : "–"}</td><td class="n">${p.n}</td><td>${esc(p.reg || "–")}<div class="why">${new Date(p.t).toLocaleDateString("en-GB")}</div></td></tr>`).join("")}</tbody></table></div>` : `<p>Land with X-Plane connected and your best at each airport is kept here. Landings that aren't on a trip count too.</p>`}</div>`; }
document.addEventListener("click", e => { const b = e.target.closest("[data-chgo]"); if (!b) return; const A = ac(), k = b.dataset.chgo; if (!A) return toast("Add an aircraft first."); if ((A.loc || A.base) === k) return toast(`${A.reg} is already at ${k}.`); const T = typeOf(A); if (!legOK(T, A.loc || A.base, k)) return toast(`${A.reg} can't get from ${A.loc || A.base} to ${k} in one leg, or its runway is too short. Choose another aircraft, or fly there without a trip: the landing still counts.`); ferryForm(A); const i = $("ferTo"); if (i) i.value = k; });
rLand = (f => function () { f(); try { const C = chalNow(), n = C.items.filter(c => chMedal(c) >= 0).length; $("pane-land").insertAdjacentHTML("afterbegin", `<div class="card"><div class="row"><div><b>This week's landing challenges</b><div class="why">${n} of ${C.items.length} with a medal</div></div><span class="sp"></span><button class="gold" data-nav="chal">Open challenges</button></div></div>`); } catch (e) { console.error(e); } })(rLand);
X06.land = () => rLand(); PAGES.push(["chal", "Challenges"]); X06.chal = () => rChal(); if (!$("pane-chal")) document.querySelector("main").insertAdjacentHTML("beforeend", `<section class="pane" id="pane-chal"></section>`);
TINT.chal = "#B05A0A"; HI.chal = '<path d="M7.5 4h9v5.500a4.500 4.500 0 0 1-9 0z"/><path d="M7.500 5.500H4.500c0 3 1 4.700 3.300 5.200M16.500 5.500h3c0 3-1 4.700-3.300 5.200M12 14v3.500M8.500 20.500h7M10 17.500h4v3h-4z"/>'; APPSH.splice(12, 0, ["chal", "Challenges", "chal", TINT.chal, "nav"]);

// ---------- What's new: every update, in Settings ----------
let DTAB = "set";
const mdIn = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
function mdList(txt) { let h = "", d = 0; txt.split("\n").forEach(l => { const m = l.match(/^(\s*)- (.*)$/); if (m) { const n = m[1].length >= 2 ? 2 : 1; while (d < n) { h += "<ul>"; d++; } while (d > n) { h += "</ul>"; d--; } h += `<li>${mdIn(m[2])}</li>`; } else if (l.trim()) { while (d) { h += "</ul>"; d--; } h += `<p>${mdIn(l.trim())}</p>`; } }); while (d) { h += "</ul>"; d--; } return h; }
async function newsTab() { const b = $("drawerBody"); let secs = []; try { secs = ("\n" + await (await fetch("changelog.md", {cache: "no-store"})).text()).split(/\n## /).slice(1); } catch (e) {} if (DTAB !== "news") return; const v = DISPVER();
  b.innerHTML = tabsHTML() + (secs.length ? `<div class="news">${secs.map(s => { const i = s.indexOf("\n"), k = (i < 0 ? s : s.slice(0, i)).trim(); return `<section class="card"><h2>${esc(k)}${k === v ? ` <span class="chip gold">You have this</span>` : ""}</h2>${mdList(i < 0 ? "" : s.slice(i + 1))}</section>`; }).join("")}</div>` : `<p>The update list couldn't be read.</p>`); }
const tabsHTML = () => `<div class="dtabs" role="tablist"><button role="tab" aria-selected="${DTAB === "set"}" class="${DTAB === "set" ? "on" : ""}" data-dtab="set">Settings</button><button role="tab" aria-selected="${DTAB === "news"}" class="${DTAB === "news" ? "on" : ""}" data-dtab="news">What's new</button></div>`;
openDrawer = (f => function () { DTAB = "set"; f.apply(this, arguments); $("drawerBody").insertAdjacentHTML("afterbegin", tabsHTML()); })(openDrawer);
document.addEventListener("click", e => { const b = e.target.closest("[data-dtab]"), v = e.target.closest(".sbv"); if (b) { const y = $("drawer"); if (b.dataset.dtab === "news") { DTAB = "news"; newsTab(); } else openDrawer(); y.scrollTop = 0; } else if (v) { openDrawer(); DTAB = "news"; newsTab(); $("drawer").scrollTop = 0; } });
document.head.insertAdjacentHTML("beforeend", `<style>
.medal{display:inline-block;background:var(--m);color:#fff;font:700 12.5px Barlow;padding:3px 10px;border-radius:99px}
.chh{margin:4px 4px 10px}.chh h2{font-size:19px}.chc{display:flex;flex-direction:column}.chc small{color:var(--mute);font-weight:600}.chc h2{margin:8px 0;line-height:1.3}.chc p{margin:6px 0}.chc .bar{margin-top:auto}
.chth{display:flex;flex-wrap:wrap;gap:6px}.chth span{font-size:12px;padding:3px 9px;border-radius:8px;border:1px solid var(--line)}.chth .got{background:var(--m);border-color:var(--m);color:#fff}
.fams{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}.fam{display:flex;flex-direction:column;gap:4px;text-align:left;background:color-mix(in srgb,var(--pt) 6%,var(--card));color:var(--ink);border:1px solid color-mix(in srgb,var(--pt) 18%,var(--line));border-radius:14px;padding:11px 13px;font-weight:400}.fam:hover{border-color:var(--pt)}.fam .row{gap:7px}.fams2{font-size:12.5px;font-weight:600}
.dtabs{position:sticky;top:-22px;z-index:2;display:flex;gap:6px;padding:10px 0;margin-bottom:8px;background:color-mix(in srgb,var(--pt) 9%,var(--bg))}.dtabs button{flex:1;background:color-mix(in srgb,var(--pt) 10%,var(--fill));color:var(--ink)}.dtabs button.on{background:var(--btn);color:#fff}
.news ul{margin:6px 0;padding-left:18px}.news li{margin:6px 0;line-height:1.5}.news p{line-height:1.5}.sbv{cursor:pointer}
</style>`);

// =====================================================================
// 0.21: a leg or a trip is only ever counted once, and totals already counted twice are put right from the logbook
// =====================================================================
legFlown = (f => function (tid, i) { const t = byTrip(tid), L = t && t.legs[i]; if (!L) return; if (L.done) { toast(`${L.cs} is already in the logbook, so it wasn't logged again.`); return; } return f.apply(this, arguments); })(legFlown);
completeTrip = (f => function (tid) { const t = byTrip(tid); if (t && ["done", "cancelled"].includes(t.status)) return; return f.apply(this, arguments); })(completeTrip);
saveAc = (f => function () { const n = ST.fleet.length, r = f.apply(this, arguments); if (ST.fleet.length > n) { const A = ST.fleet[ST.fleet.length - 1]; A.h0 = A.hours || 0; A.c0 = A.cycles || 0; save(); } return r; })(saveAc);
function fixDoubles() { if (!LOADED) return []; const out = [];
  ST.fleet.forEach(A => { const since = A.own && A.h0 == null ? A.own.since || 0 : 0, L = ST.trips.filter(t => t.ac === A.id).flatMap(t => t.legs).filter(x => x.done && x.done >= since), act = L.reduce((s, x) => s + (x.act || x.blk || 0), 0) / 60;
    const h0 = A.h0 != null ? A.h0 : A.own ? A.own.h0 || 0 : 0, over = (A.hours || 0) - h0 - act; if (over < .02 && !(A.c0 != null || !A.own)) return;
    const c0 = A.c0 != null ? A.c0 : A.own ? null : 0, h = A.hours || 0, c = A.cycles || 0; let c1 = c; if (c0 != null) c1 = Math.min(c, c0 + L.length); else if (over >= .02 && L.length) c1 = c - Math.max(1, Math.min(L.length, Math.round(over / (act / L.length))));
    const h1 = over >= .02 ? h0 + act : h; if (h1 < h - .01 || c1 < c) { A.hours = h1; A.cycles = c1; out.push(`${A.reg}: ${h.toFixed(1)} h and ${c} landings corrected to ${h1.toFixed(1)} h and ${c1}`); } if (c0 == null) { A.h0 = h0; A.c0 = c1 - L.length; } });
  const D = ST.trips.filter(t => t.status === "done" && !t.ferry), C = clients(); Object.keys(C).forEach(k => { const c = C[k], n = D.filter(t => (t.client.key || cliKey(t.client)) === k).length; if (n && c.trips > n) { const q = n / c.trips; c.rSum *= q; c.spend = Math.round(c.spend * q); c.trips = n; out.push(`${c.company || c.name}: ${n} trip${n === 1 ? "" : "s"}`); } });
  (ST.contracts || []).forEach(K => Object.keys(K.hrs || {}).forEach(mk => { const s = D.filter(t => t.client.key === K.key && monthKey(t.doneAt) === mk).reduce((a, t) => a + tripHrs(t), 0); if (s && K.hrs[mk] > s + .02) { K.hrs[mk] = s; out.push("contract hours"); } }));
  if (out.length) { save(); render(); toast(`Double-counted flights put right. ${out.slice(0, 2).join(" · ")}`); } return out; }
setTimeout(fixDoubles, 6000); setInterval(fixDoubles, 300000);
