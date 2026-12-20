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
const KEY = "emberAviation.v1";
let ST = null, LOADED = false, SAVET = null;
const fresh = () => ({v: 1, pilot: "", fleet: [], sel: null, offers: [], trips: [], set: {cur: "GBP", cs: "reg", prefix: "EMA", auto: true, freq: "normal", capital: 0, theme: "light"}, seq: 100, nextOffer: 0, lastVer: null, made: Date.now()});
async function load() {
  let raw = null; try { if (DESK) raw = await Neutralino.storage.getData(KEY); } catch (e) {}
  if (!raw) { try { raw = localStorage.getItem(KEY); } catch (e) {} }
  try { ST = Object.assign(fresh(), raw ? JSON.parse(raw) : {}); ST.set = Object.assign(fresh().set, ST.set || {}); } catch (e) { ST = fresh(); }
  LOADED = true;
}
function save() { if (!LOADED) return; clearTimeout(SAVET); SAVET = setTimeout(saveNow, 300); }
async function saveNow() { if (!LOADED) return; const raw = JSON.stringify(ST); try { localStorage.setItem(KEY, raw); } catch (e) {} if (DESK) { try { await Neutralino.storage.setData(KEY, raw); } catch (e) {} } }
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
  const bars = last.length ? `<svg viewBox="0 0 ${last.length * 90} 170" style="width:100%;max-width:${last.length * 120}px;height:190px">${last.map((m, i) => { const h1 = m.rev / mx * 130, h2 = (m.cost + m.pay) / mx * 130; return `<rect x="${i * 90 + 14}" y="${140 - h1}" width="26" height="${h1}" rx="4" fill="#B08A45"></rect><rect x="${i * 90 + 44}" y="${140 - h2}" width="26" height="${h2}" rx="4" fill="#141E3C"></rect><text x="${i * 90 + 42}" y="160" font-size="11" text-anchor="middle" fill="currentColor">${new Date(m.k + "-01").toLocaleDateString("en-GB", {month: "short", year: "2-digit"})}</text>`; }).join("")}</svg><p class="why"><span style="color:#B08A45">■</span> revenue <span style="color:#141E3C">■</span> costs and pilot pay</p>` : "";
  const byAc = ST.fleet.map(A => { const T = ST.trips.filter(t => t.ac === A.id && t.doneAt); return {A, rev: T.reduce((a, t) => a + (t.revenue || 0), 0), prof: T.reduce((a, t) => a + (t.profit || 0), 0), n: T.length}; });
  $("pane-fin").innerHTML = `<div class="grid g4">${[["Company balance", money(bal)], ["Revenue (all time)", money(all.rev)], ["Company profit (all time)", money(all.rev - all.cost)], ["Your earnings (all time)", money(all.pay)]].map(([k, v]) => `<div class="card stat"><small>${k}</small><b>${v}</b></div>`).join("")}</div>
    <div class="card"><h2>Last six months</h2>${bars || `<p class="why">Complete a trip to see the money.</p>`}</div>
    <div class="card"><h2>By month</h2><div class="scroll"><table><thead><tr><th>Month</th><th class="n">Trips</th><th class="n">Hours</th><th class="n">Revenue</th><th class="n">Fuel</th><th class="n">Fees</th><th class="n">Crew nights</th><th class="n">Catering, maintenance, lease and insurance</th><th class="n">Profit</th><th class="n">Your pay</th></tr></thead><tbody>${rows.map(m => `<tr><td>${new Date(m.k + "-01").toLocaleDateString("en-GB", {month: "long", year: "numeric"})}</td><td class="n">${m.trips}</td><td class="n">${m.hrs.toFixed(1)}</td><td class="n">${money(m.rev)}</td><td class="n">${money(m.fuel)}</td><td class="n">${money(m.fees)}</td><td class="n">${money(m.crew)}</td><td class="n">${money(m.other)}</td><td class="n ${m.rev - m.cost < 0 ? "bad" : ""}">${money(m.rev - m.cost)}</td><td class="n">${money(m.pay)}</td></tr>`).join("") || `<tr><td colspan="10" class="why">Nothing yet.</td></tr>`}</tbody></table></div></div>
    <div class="card"><h2>By aircraft</h2><table><thead><tr><th>Aircraft</th><th class="n">Trips</th><th class="n">Revenue</th><th class="n">Profit</th></tr></thead><tbody>${byAc.map(x => `<tr><td><b>${esc(x.A.reg)}</b> <span class="why">${esc(typeOf(x.A).name)}</span></td><td class="n">${x.n}</td><td class="n">${money(x.rev)}</td><td class="n">${money(x.prof)}</td></tr>`).join("")}</tbody></table>
    <p class="why">Revenue is the charter price. Costs are fuel (by region), landing and handling fees, crew hotels for nights away, catering, and maintenance, lease and insurance (about half the hourly charter rate). Your pay is per block hour by rank, plus £85 a night away and a £250 bonus for a 4.6-star trip or better.</p></div>`; }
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
    else if (now >= ST.nextOffer) { ST.nextOffer = 0; const busy = ST.trips.some(t => t.ac === ac().id && ["booked", "flying"].includes(t.status)); if (!busy && ST.offers.length < 8 && genOffers(1)) { const o = ST.offers[0]; toast(`New request: ${o.client.name}, ${o.legs.map(L => L.a).concat(o.legs[o.legs.length - 1].b).join(" – ")}, ${money(o.quote)}.`); notify("Ember Aviation · new charter request", `${o.client.name}: ${o.legs[0].a} to ${o.legs[o.legs.length - 1].b} for ${o.reg}, ${money(o.quote)}.`); } ch = true; } }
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
const legOK = (T, a, b) => { const d = nm(a, b); return AP[a] && AP[b] && d >= 40 && d <= T.range * .92 && rwOf(a) >= toReq(T, a, d) && rwOf(b) >= ldReq(T, b); };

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
  while (stops.length - 1 < N) { const cur = stops[stops.length - 1], last = stops.length === N;
    if (last && N >= 2 && Math.random() < .55 && legOK(T, cur, stops[pos ? 1 : 0]) && stops[pos ? 1 : 0] !== cur) { stops.push(stops[pos ? 1 : 0]); break; }   // the last leg takes them home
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
