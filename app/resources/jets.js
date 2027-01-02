// ==================== 0.59: client charters, the livery hangar and aircraft swaps ====================
// ---------- who each livery belongs to ----------
// company | industry | home airport | registrations. Kinds: c company, o charter operator, g state, m air force, h ambulance, p private
const JCO = `
c|Nike|retail|KPDX|N1KE N3546 N6453
c|Visa|finance|KSFO|N708V
c|Google|tech|KSJC|N232G
c|Adobe|tech|KSJC|N82123
c|ExxonMobil|energy|KHOU|N100A N200A N100AY
c|Hyundai|auto|RKSS|HL8550
c|SK Telecom|tech|RKSS|HL8372
c|LG Electronics|tech|RKSS|HL8299
c|Korean Air|aero|RKSS|HL8068
c|Toyota|auto|KDAL|N805TM N811TM
c|21st Century Fox|media|KTEB|N898NC N900NC N988NC
c|Grupo Mexico|mining|MMTO|XA-OLE
c|King Power|retail|VTBD|HS-KVS
c|AerCap|aero|EIDW|EI-AER
c|Under Armour|retail|KBWI|N96UA
c|Hendrick Motorsports|motor|KJQF|N1RH
c|Sanofi|health|LFPB|F-HSAS
c|Würth-Gruppe|auto|EDDS|D-ASSY
c|Frasers Group|retail|EGNX|G-MATO
c|MSC Group|shipping|LSGG|HB-JLA HB-JLD
c|Tayberry Asset Management|finance|KTEB|N104MT
c|Southern Glazer's|food|KMIA|N1933G
c|Advent International|finance|KBED|N307LC
c|Diamond Pet Foods|food|KSTL|N317SK N318SK
c|Air Products|energy|KABE|N343AP
c|43 North Partners|finance|KBUF|N4320C
c|Sloan Valve|property|KPWK|N510AN
c|Zillow|property|KBFI|N626Z
c|Waste Management|waste|KHOU|N673WM N674WM
c|Quantum Capital|finance|KHOU|N703MD N777XV
c|Stephens|finance|KLIT|N71FJ
c|Liberty Media|motor|KAPA|N780LM
c|Emerson Electric|power|KSTL|N8000E N8200E
c|Post Holdings|food|KSTL|N805PH
c|Estée Lauder|fashion|KTEB|N8889
c|KSL Capital Partners|hotels|KAPA|N898ES
c|White Lodging|hotels|KGYY|N900DW
c|AT&T|tech|KDAL|N906SB
c|Volvo|auto|ESGG|OY-RAB OY-RAD
c|Wabit Global|other|VHHH|VP-CPM
c|JRK Property Holdings|property|KVNY|N317LL
c|Grupo Santo Domingo|food|SKBO|VP-BAC 8P-ASD 8P-BSD
o|Global Jet Luxembourg||ELLX|LX-ICE
o|Nomad Aviation||LSZH|HB-JLO
o|Luminair||EDDF|D-ALIN D-ARIE D-ASIM
o|Tyrolean Jet Services Malta||LMML|9H-XONE
o|Vinair||LPPT|CS-TLY
o|Triair||EGLF|G-SRDG
o|Cat Aviation||LSZH|HB-JOB HB-JSS HB-JST
o|Saudia Private Aviation||OEJN|HZ-SPAG HZ-SPAH HZ-SPAI HZ-SPAJ
o|Jet Concierge Club||EGLF|M-LJCR
o|Airfix Aviation||EFHK|OH-FFD OH-FFF OH-GPE
o|Abelag Aviation||EBBR|OO-AIE
o|Exxaero||EHEH|PH-AJX PH-GWS PH-IWS
o|Svenskt Industriflyg||ESSB|SE-DJK SE-DJL
h|Saudi Medevac||OERK|HZ-MS5A HZ-MS5B
h|Ember Medical||EGLF|G-EMRX
g|Government of Azerbaijan||UBBB|4K-AI88 4K-ASG
g|State of Kuwait||OKKK|9K-GGA 9K-GGB 9K-GGC 9K-GGD
g|Kingdom of Bahrain||OBBI|A9C-BAH
g|Royal Court of Johor||WMKJ|9M-ZZZ
g|Saudi Ministry of Finance||OERK|HZ-HM65 HZ-HM66 HZ-HM67
g|Saudi Government||OERK|HZ-MD6 HZ-MD62
g|US Department of Homeland Security||KDCA|N472US
g|Government of Egypt||HECA|SU-BTT SU-BTU SU-BTV SU-BTW
g|Republic of Serbia||LYBE|YU-RSB
m|Zambia Air Force||FLKK|AF001
m|Royal Netherlands Air Force||EHEH|V-117
m|Algerian Air Force||DAAG|7T-VPG
m|Hungarian Air Force||LHKE|606 607
m|Royal Air Force||EGVN|G-ZABH G-ZAHS
p|||MMTO|XA-OVR
p|||LSZH|HB-JAA HB-JAB HB-JFQ HB-JFR HB-JFS
p|||LIML|I-AFIT
p|||EGLF|G-SVNX M-BHOY M-DUBS M-FALZ M-LJGI M-REEE VP-BVY VP-BZE
p|||KTEB|N4144 N424JG N70FL N999BE`;
const J550 = ["HZ-MS5A", "HZ-MS5B", "7T-VPG", "N96UA"], J650 = "VP-CPM LX-ICE N317LL VP-BAC 8P-ASD 8P-BSD N1KE N3546 N6453 N708V N232G N82123 N100A N200A N100AY HL8550 HL8372 HL8299 HL8068 N805TM N811TM N898NC N900NC N988NC XA-OLE HS-KVS EI-AER N1RH HB-JLO 4K-AI88 4K-ASG 9K-GGA 9K-GGB 9K-GGC 9K-GGD A9C-BAH 9M-ZZZ HZ-HM65 HZ-HM66 HZ-HM67 HZ-MD6 HZ-MD62 N472US AF001 V-117 XA-OVR".split(" ");
const JTY = {G650: "Gulfstream G650ER", G550: "Gulfstream G550", F8X: "Dassault Falcon 8X"}, JNOPIC = ["N96UA", "VPBZE"], JET = {};
JCO.trim().split("\n").forEach(l => { const [k, co, ind, base, R_] = l.split("|"); R_.split(" ").forEach(reg => { const id = regKey(reg); JET[id] = {id, reg, k, co, ind, base, ty: J550.includes(reg) ? "G550" : J650.includes(reg) ? "G650" : "F8X", pic: JNOPIC.includes(id) ? null : `data/jets/${id}.webp`}; }); });
// ---------- what each company would send you to do ----------
// who travels | purpose | what's planned | airports it suits
const JTR = {
"Nike": `The basketball team's designers|a basketball final|Courtside seats, and a prototype pair in a locked case.|KLAX KMIA KBOS KORD KDAL KDEN
The sports marketing team|a football cup final|Two of the eleven wear the new boots. They want to be there if one scores.|EGLF LFPB LEMD EDDM LIRF LPPT LTFM
The running team|a marathon weekend|Forty thousand runners and a very early alarm.|KBOS KTEB KORD EDDB EGLF RJTT
The footwear designers|a factory visit|The new sole has to be right before they make two million of them.|VVTS VTBD ZGGG RCTP WIII LIPE
The athlete relations team|an athlete signing|She's nineteen and very fast. Three other brands have called this week.|HKJK HAAB GMMN KMIA EIDW LFPB
The store team|a flagship store opening|The queue started last night and somebody has brought a tent.|LFPB RJTT ZSPD KTEB EGLF LIML KLAX
The European office|a European sales meeting|Next summer's whole range, under sheets until Thursday.|EHAM EDDB LEBL LFPB
The track and field team|a world athletics championship|Spikes, spare spikes and a stopwatch each.|RJTT LHBP KEUG EGLF LFPB OTHH`,
"Visa": `The board|a board meeting|Papers are printed and on every seat.|KTEB EGLF KIAD KSFO
The payments team|a central bank meeting|The governor has one hour and a long list of questions.|VIDP SBBR EDDF KIAD WSSS EGLC
The sponsorship team|a winter sports championship|The payment tills have to work at minus fifteen.|LIPB LOWI LFLB ENGM RKTU KASE
The security team|a cyber security summit|Nobody is allowed to say what they talked about on the way home.|EGLF LLBG WSSS EETN KIAD
The partnerships team|a bank partnership signing|Fourteen million new cards, and two pens in case one doesn't work.|OMDB SBGR MMTO EPWA VABB
The product team|a technology conference|They're on stage at ten, and the demonstration worked this morning.|LEBL KLAS EDDB WSSS EHAM
The football sponsorship team|an international football final|Guests from nine countries, all needing the same four seats.|KMIA OTHH LFPB EGLF SBGL`,
"Google": `The cloud team|a data centre opening|Ribbon first, then ear plugs.|EIDW EFHK EHAM EBCI KCLT KDLS SCEL
The artificial intelligence team|a research lab visit|They'll be writing on the cabin windows if you let them. Please don't.|EGLC LSZH LFPB CYUL KTEB
The maps team|a mapping expedition|The camera rucksacks go in the cabin. They cost more than the seats.|BIKF SEQM FAUP NZQN ENAT
The policy team|a competition hearing|Lawyers on board, and six boxes of papers.|EBBR KIAD EGLC EDDF
The phone team|a product launch|Demonstration phones are on board. They don't exist until Tuesday.|KTEB EGLF RJTT VIDP
The engineering managers|an engineering office visit|A town hall meeting, then lunch in a canteen with its own map.|LSZH EPWA VOBL KSEA KTEB WSSS
The energy team|a wind farm signing|The servers run on it from January.|EKEB EHGG ENBR EFOU KAMA`,
"Adobe": `The design team|a creative conference|Ten thousand designers, and nobody can agree on the font on the signs.|KLAS KLAX EGLC EDDB
The film tools team|a film festival|Three of the films were cut with their software. They'd like to shake hands.|LFMN KSLC CYYZ EDDB LIPZ
The sales team|an agency pitch|Two hundred licences if it goes well.|KTEB KORD EGLF LFPB
The research team|a university visit|The students have built something they'd like to buy.|KBED EDDM VIDP EGSC
The leadership team|the annual sales kick-off|A band, a big screen and some very long slides.|KLAS KPHX KMIA
The font team|a lettering exhibition|One letter g has its own room.|LSZH LFSB EHAM EDDP
The European team|a customer summit|They're showing the new version, which was finished on Sunday.|EGLC LFPB EHAM EIDW`,
"ExxonMobil": `The offshore team|an offshore platform visit|Helicopter from the airport. Survival suits are in the hold.|SYCJ FNLU EGPD ENZV SBGL
The refinery managers|a refinery inspection|Flame-proof overalls for everyone, including the accountant.|EBAW EHRD WSSS KBTR CYEG
The gas team|a gas plant start-up|They press the button at noon, if the pressure holds.|OTHH AYPY FQPB KBPT
The board|a shareholders' meeting|The questions are expected to be lively.|KDAL KTEB
The geologists|an exploration survey|Rock samples on the way home. They're heavier than they look.|SYCJ FYWH LCLK SAEZ BIKF
The negotiators|talks with the energy ministry|Price first, photographs after.|OMAA UBBB UAAA OERK FNLU
The research engineers|a carbon storage site visit|They'll explain it all with a sandwich and a jug of water.|KLCH YPPH EHRD ENBR`,
"Hyundai": `The design team|a motor show|The car travelled by ship under a cover. Nobody's seen it yet.|LSGG EDDM KLAX ZSPD RJTT
The rally team|a rally weekend|Helmets in the cabin, spare gearbox in the hold.|LFMN EFJY ESNU EPKT LPPR HKJK
The plant managers|a factory visit|They want to watch the night shift change over.|KSAV LKMT LTBU VOMM
The battery engineers|a battery plant signing|Without cells the line stops in March.|KSAV WIII LHBP ZSPD
The test drivers|winter testing|The road is a frozen lake. Warm coats on board.|ESNX ESPA NZQN EFRO
The hydrogen team|a hydrogen truck launch|The only thing out of the exhaust is water. They'll drink it for the cameras.|LSZH KOAK EDDM OERK
The dealers' council|a dealer conference|Four hundred dealers and one microphone.|WSSS YSSY KLAS LEMD`,
"SK Telecom": `The network team|a mobile technology congress|They've brought a robot. It has its own seat.|LEBL KLAS ZSPD
The chip partners|a chip supplier meeting|Capacity for next year is running out.|RCTP KSJC KPHX EHEH
The esports team|an esports final|Five players, one coach and eleven keyboards.|LFPB EGLC ZSPD KLAX EDDB
The satellite team|a satellite launch|It goes up at dawn if the wind drops.|KMLB SOCA RKPC KVBG
The artificial intelligence team|an investment signing|The founders are twenty-four and asked if there'd be snacks.|KSJC KBED WSSS EGLC
The roaming team|a roaming agreement meeting|Thirty operators around one very long table.|VTBD WSSS OMDB EDDF`,
"LG Electronics": `The television team|a consumer electronics show|The screen rolls up. The marketing director is trying to unroll it now.|KLAS EDDB
The kitchen team|a design week|Fridges, mostly. Very beautiful fridges.|LIML EKCH KTEB
The plant managers|a washing machine factory visit|They'll run one with a brick in it, to prove a point.|KCKV EPWR VVNB VIDP
The motorsport partners|a race weekend|Paddock passes are at the handling desk.|RKSS WSSS RJGG OBBI KAUS LIML
The car parts team|a supplier meeting with a car maker|They want the screen two centimetres wider by Friday.|KDTW EDDM EDDS
The sales team|a retailers' conference|Orders for a whole Christmas are settled in two days.|KDAL EGLF SBGR OMDB`,
"Korean Air": `The fleet planning team|an aircraft order signing|Models of the aircraft are in the hold for the photographs.|LFBO KBFI KCHS
The cabin designers|a seat supplier visit|They'll sit in forty seats and remember none of them.|EGAC LFPB KINT EDDH
The engineering team|an engine shop visit|One of their engines is in about four thousand pieces.|EGNX KCVG KBDL EDDH
The alliance team|an airline alliance meeting|Nineteen airlines trying to agree on a lounge.|EHAM LFPB KATL
The cargo team|a cargo hub opening|The first pallet is flowers.|KANC ENGM EBLG KORD
The training captains|a simulator visit|They flew the same engine failure eleven times.|KMIA EGLF WSSS
The uniform designers|a uniform fitting|A hundred scarves in the cabin. Nothing may be folded.|LIML LFPB`,
"Toyota": `The racing team|a stock car race|Pit passes, ear defenders and a cool box.|KCLT KDAB KTLA KLAS KPHX KBNA
The engineers|an endurance race|Twenty-four hours, no sleep and a lot of coffee.|LFRM KDAB RJGG OBBI
The plant managers|a factory anniversary|The ten millionth car comes off the line at two.|KLEX KSAT KHSV KTUP
The battery team|a battery factory opening|It's the size of a hundred and twenty football pitches. They've asked for a buggy.|KGSO RJGG KLEX
The truck designers|a clay model review|It's full size and nobody may lean on it.|KARB KSNA RJGG
The board|a headquarters visit|Gifts are wrapped and on the front seat.|RJGG RJTT
The movement team|a games committee meeting|They're lending two thousand vehicles and would like them back.|LSGG KLAX LIML`,
"21st Century Fox": `The studio heads|a film premiere|Red carpet at seven. The car can't be late.|EGLF KVNY LFPB RJTT
The sports producers|a championship game|Forty cameras, one director and no second takes.|KMSY KPHX KMIA KLAS KATL KMSP
The film team|a film set visit|Shooting starts at dawn and phones stay in the car.|LHBP LKPR NZWN BIKF CYVR
The casting team|a casting meeting|The lead has one free afternoon.|EGLF KVNY EIDW
The festival team|a film festival|Six films in three days, and one good dinner.|LFMN LIPZ KSLC CYYZ
The rights team|television rights negotiations|Two other broadcasters are in the same hotel.|LSGG EGLF EDDM KTEB`,
"Grupo Mexico": `The mine managers|a copper mine visit|Helmets and boots are in the hold. The trucks are as tall as a house.|MMHO KTUS SPQU SPJC
The railway team|a railway opening|The first train leaves at nine with a brass band on it.|MMMY MMVR MMMD MMGL
The metals traders|a metals trading week|Prices moved four percent overnight.|EGLF KTEB LSGG
The geologists|an exploration visit|Three days in the hills. They've packed hammers.|SCEL SPJC SEQM LEZL
The port team|a port terminal signing|Thirty years of ships and one long lunch.|MMVR MMZH KHOU LEVC
The engineers|a smelter inspection|It's hot. They've packed light.|MMHO KTUS SPJC
The board|a shareholders' meeting|Copper's up, so everybody should be cheerful.|MMMX KTEB`,
"King Power": `The buyers|a duty-free trade fair|Perfume, whisky and a stand shaped like a temple.|LFMN WSSS KMCO ZJHK
The football office|a league match|They brought scarves for the crew.|EGNX EGBB EBBR
The polo team|a polo tournament|Saddles in the hold. The ponies went ahead by themselves.|EGLF SAEZ VTBU LEZL
The shop designers|an airport shop opening|The ribbon is silk and so is the carpet.|VTSP VTCC VTSM VTBS
The fragrance buyers|a perfume house visit|They'll smell it for a week afterwards, and so will the cabin.|LFMN LFPB LIML
The watch buyers|a watch fair|One of the cases is handcuffed to somebody.|LSGG LSZH VHHH
The tower team|a hotel and tower visit|They want to compare the view with their own.|OMDB WSSS VHHH WMKK`,
"AerCap": `The leasing team|a leasing contract signing|Ten aircraft and one disagreement about engines.|OMDB WSSS ZSPD VHHH LTFM
The technical team|an aircraft handover|They check every seat belt. There are a hundred and eighty-nine.|LFBO KBFI EDHI KPAE
The fleet buyers|an aircraft order|The price is good until the end of the week.|LFBO KBFI SBSJ
The recovery team|a repossession|The airline stopped paying in June. Somebody has to ask for the keys.|VIDP LTFM WIII SBGR
The engine team|an engine shop visit|They're looking at one blade with a torch.|EGNX EDDH KCVG KMIA
The bankers|an investor roadshow|Six meetings in a day, then dinner.|KTEB KBOS EGLC EDDF
The storage team|a desert storage visit|Forty aircraft asleep in the sand. They need to wake two.|KTUS LETL YBAS KVCV`,
"Under Armour": `The design team|a fabric mill visit|It keeps you dry, and they'll spill something on you to prove it.|RCTP LIPE VVTS LPPR
The athlete team|a boxing night|The gloves are theirs and so is the nerves.|KLAS OERK EGLF KTEB
The golf team|a golf championship|Clubs in the hold, practice balls everywhere.|KAGS EGPH KMRY KPBI EIDW
The basketball team|a signature shoe launch|He signed the first pair. Then he kept them.|KOAK KSFO KDAL ZGGG
The swimming team|a swimming championship|Goggles, caps and a lot of towels.|KIND RJTT LHBP YBBN
The college team|a university kit unveiling|The marching band knows before the players do.|KSBN KAUS KMSN KATL`,
"Hendrick Motorsports": `The pit crew|a race weekend|The target is under nine seconds. Yesterday it was nine point two.|KDAB KTLA KPHX KLAS KTRI KBNA KFTW KAVP
The engineers|a wind tunnel day|The new spoiler gets its first run tonight.|KIND KCAE EGBB
The engine builders|an engine test|Nine hundred horsepower in a shed.|KDTW KCLT
The drivers|a sponsor day|Two laps for each guest. Light lunch advised.|KDSM KLAS KMIA KPHX
The Le Mans project|an endurance race|A stock car on a French racetrack, and the crowd loved it last time.|LFRM LFPB
The team owners' group|a championship banquet|Everyone who won something, and everyone who nearly did.|KBNA KLAS KCLT`,
"Saudi Medevac": `A medical team|a patient transfer|Stretcher fitted, two nurses and a doctor on board.|OEJN OEDF OEMA EDDM EGLF LSGG
A transplant team|an organ transfer|The box is on the doctor's lap and the clock is running.|OEJN OEDF OKKK OMAA
A neonatal team|an incubator transfer|The passenger weighs nine hundred grams.|OEMA OEAB OEGN HECA OJAI
A burns team|a specialist hospital transfer|The ward is ready and the ambulance will be at the steps.|EDDM LFPB EGLF LSZH
A relief team|a relief flight|Medicine out, patients home.|HSSS OYAA HTDA VGHS OPKC LTAC
A family|a flight home after treatment|Six weeks in hospital. They want to be home for dinner.|EDDM EGLF KBOS LSGG`,
"Ember Medical": `A medical team|a patient transfer|Stretcher fitted, a nurse and a doctor on board.|LEMG LGAV LPFR EDDM LFPB ENGM
A transplant team|an organ transfer|The box is on the surgeon's knees and the clock is running.|EGPH EIDW LFPB EGAC EGCC
The pharmaceuticals team|a temperature-controlled delivery|It stays between two and eight degrees all the way.|LFSB EKCH EBBR EIDW LSZH
A repatriation team|a flight home after an accident|A skiing holiday that ended on day one.|LOWI LFLB LSGS LSGG LOWS
A relief team|a relief flight|Medicine out, patients home.|LTAC OJAI HKJK GMMN`};
const jcTrips = co => jcTrips[co] || (jcTrips[co] = JTR[co] ? JTR[co].split("\n").map(l => { const [w, p, n, a] = l.split("|"); return {w, p, n, at: a.split(" ").filter(k => AP[k])}; }) : (() => { const J = Object.values(JET).find(j => j.co === co), G = J && IND[J.ind]; return G ? G.t.map(([p, n, at], i) => ({w: `The ${gLow2(G.team[i % G.team.length])}`, p, n, at: (at || G.at || []).filter(k => AP[k])})) : []; })());
const gLow2 = s => /^[A-Z]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
// which livery an aircraft in the fleet wears, and who it flies for
const jetOf = A => A ? JET[regKey(A.reg)] || null : null;
const jcCo = A => { const J = jetOf(A); if (!J) return null; if (J.k !== "c" && J.k !== "h") return null; return J.co; };
// the livery loaded in X-Plane, whether or not it's in the fleet
function jetLoaded() { if (!XP.ok) return null; const f = regKey(String(XP.v.liv || "").split(/[\\/]/).filter(Boolean).pop()), L = Object.values(JET).filter(j => j.id.length > 3).sort((a, b) => b.id.length - a.id.length); return (f && L.find(j => f.startsWith(j.id) || f.includes(j.id))) || JET[regKey(XP.v.tail)] || null; }

// ---------- 1. client charters ----------
// ST.cch[company] = {o: open trips, n: flown, t: next new ones, bad: late or hard ones}
const jcS = () => (ST.cch = ST.cch || {}), jcR = co => (jcS()[co] = jcS()[co] || {o: [], n: 0, t: 0}), jcF = co => ST.fleet.filter(a => !a.trial && !a.airline && jcCo(a) === co), JCL = [[0, "New to you"], [3, "Knows your name"], [8, "Regular pilot"], [15, "First choice"], [30, "One of the team"]];
const jcLv = n => JCL.filter(x => n >= x[0]).length - 1, jcPay = co => 1.1 + jcLv(jcR(co).n) * .04;
function jcMake(co, n) { const R1 = jcR(co), T = jcTrips(co), F = jcF(co), now = Date.now(); if (!T.length || !F.length) return; R1.o = []; const B = T.map((t, i) => ({t, i})).sort(() => Math.random() - .5); for (const {t, i} of B) { if (R1.o.length >= (n || 3)) break; const ok = t.at.filter(k => F.some(a => k !== ivStart(a) && legOK(typeOf(a), ivStart(a), k))); if (!ok.length) continue; R1.o.push({id: now + R(1e6), i, to: pick(ok), d: [0, 1, 1, 2, 2, 3, 4][R(7)], x: 2 + R(7), h: 2 + R(6), nt: R(3)}); } R1.t = now + 12 * HOUR; }
// one open trip, worked out for one aircraft: out from where it stands, then back to the company's home airport
function jcBuild(co, q, A) { const t = jcTrips(co)[q.i], J = jetOf(A); if (!t) return {no: "no longer needed"}; const T = typeOf(A), at = ivStart(A), home = AP[A.base] ? A.base : J.base, pax = Math.max(1, Math.min(T.seats, q.x)), med = J.k === "h", now = Date.now(), d0 = Math.ceil((now + q.d * DAY + q.h * HOUR) / 9e5) * 9e5;
  if (at === q.to) return {no: "already there"}; const Q = [{b: q.to, pax, dep: d0, any: med}]; if (home !== q.to && legOK(T, q.to, home)) Q.push({b: home, pax: med ? Math.min(pax, 3) : pax, gap: (med ? 2 : q.nt ? q.nt * 24 : 6) * 60, any: med});
  return wdBuild(A, Q, {kind: "business", op: "corporate", name: t.w, company: co, purpose: t.p, pax, vip: false, biz: {i: J.ind && IND[J.ind] ? J.ind : "other", note: t.n, at: null, ti: "Owner"}}, {x: jcPay(co)}); }
const JCP = {}; function jcPick(co, q) { const F = jcF(co), cur = ac(), L = F.map(A => ({A, t: jcBuild(co, q, A)})), c = L.find(x => x.A.id === JCP[q.id]); return {L, s: c || L.find(x => x.A === cur && !x.t.no) || L.find(x => !x.t.no) || L[0]}; }
function jcTake(co, id) { const R1 = jcR(co), q = R1.o.find(x => x.id === id); if (!q) return; const {s} = jcPick(co, q); if (!s || s.t.no) return toast(s ? `${s.A.reg}: ${s.t.no}.` : "None of your aircraft fly for them."); const t = s.t; R1.o = R1.o.filter(x => x !== q); ST.sel = s.A.id; if (jetOf(s.A).k === "h") { delete t.client.biz; t.client.kind = "business"; } wdBook(t, {cch: {co, i: q.i}}, jetOf(s.A).k === "h" ? `${capF(t.client.purpose)} in ${cityOf(q.to)}. ${jcTrips(co)[q.i].n}` : ""); }
tripHook = (f => function (t) { const r = f.apply(this, arguments); try { if (t.cch && !t.cchX) { t.cchX = 1; const R1 = jcR(t.cch.co), a = jcLv(R1.n); R1.n++; R1.last = t.doneAt || Date.now(); const b = jcLv(R1.n); if (b > a) svResult(t, `${t.cch.co}: ${JCL[b][1].toLowerCase()}`, `They've flown with you ${plur(R1.n, "time")} and now pay ${Math.round((jcPay(t.cch.co) - 1) * 100)}% above the usual price.`, true); } } catch (e) { console.error(e); } return r; })(tripHook);
function jcCard(co, q) { const {L, s} = jcPick(co, q), T = jcTrips(co)[q.i]; if (!T || !s) return ""; const t = s.t, no = t.no, d = no ? null : t.legs[0].dep, k = no ? ivStart(s.A) : t.legs[0].a;
  return `<div class="jcq"><div class="jcd">${d ? `<b>${new Intl.DateTimeFormat("en-GB", {day: "numeric", timeZone: tzOf(k)}).format(d)}</b><small>${new Intl.DateTimeFormat("en-GB", {month: "short", timeZone: tzOf(k)}).format(d)}</small>` : "<b>–</b>"}</div><div class="jcm"><h3>${esc(capF(T.p))} in ${esc(cityOf(q.to))}</h3><p>${esc(T.w)}${q.x > 1 ? `, ${Math.min(q.x, typeOf(s.A).seats)} on board` : ""}. ${esc(T.n)}</p><p class="why">${no ? `<span class="bad">${esc(s.A.reg)}: ${esc(no)}</span>` : `${esc(wdRt(t))}. Leaves at ${tLocal(d, tzOf(k))} local.`}</p></div><div class="jca">${no ? "" : `<b>${money(t.quote)}</b>`}${L.length > 1 ? `<select data-jcac="${q.id}" aria-label="Aircraft">${L.map(x => `<option value="${x.A.id}" ${x === s ? "selected" : ""}>${esc(x.A.reg)}${x.t.no ? ` (${esc(x.t.no)})` : ""}</option>`).join("")}</select>` : `<span class="why">${esc(s.A.reg)}</span>`}<button class="gold" data-jcgo="${esc(co)}|${q.id}" ${no ? "disabled" : ""}>Take this trip</button></div></div>`; }
function jetAddForm(id) { const J = JET[id] || (HGS.L[id] || null); if (!J) return; acForm({reg: J.reg, type: JTY[J.ty] || "", base: J.base || "", company: J.co || "", op: {c: "corporate", h: "corporate", g: "gov", m: "gov", p: "private"}[J.k] || "charter"}); const i = $("fInd"); if (i && IND[J.ind]) i.value = J.ind; const o = $("fOp"); if (o) o.dispatchEvent(new Event("change")); }
const jcSim = () => { const J = jetLoaded(); if (!J || ST.fleet.some(a => regKey(a.reg) === J.id)) return ""; return `<div class="card jcs">${J.pic ? `<img src="${J.pic}" alt="">` : ""}<div><h2>You're sitting in ${esc(J.reg)}</h2><p>${J.co ? `It flies for ${esc(J.co)}. ` : ""}Add it to your fleet and ${J.k === "c" || J.k === "h" ? `${esc(J.co)} will start offering you trips` : "you can take trips with it"}.</p></div><span class="sp"></span><button class="gold" data-jetadd="${J.id}">Add ${esc(J.reg)}</button></div>`; };
function rCch() { const p = $("pane-cch"), C = [...new Set(ST.fleet.map(jcCo).filter(Boolean))], cur = jcCo(ac()), now = Date.now(); C.sort((a, b) => (b === cur) - (a === cur) || a.localeCompare(b)); C.forEach(co => { const R1 = jcR(co); if (now > R1.t || (!R1.o.length && !R1.took)) jcMake(co); });
  const oth = [...new Set(Object.values(JET).filter(j => (j.k === "c" || j.k === "h") && !C.includes(j.co)).map(j => j.co))];
  p.innerHTML = jcSim() + (C.length ? C.map(co => { const R1 = jcR(co), lv = jcLv(R1.n), nx = JCL[lv + 1]; return `<div class="card"><div class="row"><h2>${esc(co)}</h2><span class="chip">${JCL[lv][1]}</span><span class="sp"></span><button class="ghost" data-jcnew="${esc(co)}">Other trips</button></div><p class="why" style="margin:2px 0 4px">${jcF(co).map(a => esc(a.reg)).join(", ")}. ${plur(R1.n, "trip")} flown, paying ${Math.round((jcPay(co) - 1) * 100)}% above the usual price.${nx ? ` ${plur(nx[0] - R1.n, "more trip")} to the next step.` : ""}</p>${R1.o.map(q => jcCard(co, q)).join("") || `<p>Nothing they need is within reach from where the aircraft is now. Ferry it home, or ask again.</p>`}</div>`; }).join("") : `<div class="card"><h2>No company aircraft yet</h2><p style="max-width:70ch">Add a jet that wears a company's paint, such as N1KE or N708V. The company then offers you trips that suit it, and pays a little more each time it gets to know you better.</p><button class="gold" data-nav="hgr">Open the livery hangar</button></div>`)
    + (oth.length ? `<div class="card"><h2>More companies</h2><p class="why">These have a jet in your livery hangar. Add one to the fleet to fly for them.</p><div class="jcx">${oth.map(co => { const j = Object.values(JET).find(x => x.co === co); return `<button class="ghost" data-jetadd="${j.id}">${esc(co)} <small>${esc(j.reg)}</small></button>`; }).join("")}</div></div>` : ""); }
// the company's trips are mentioned on the Requests page too, for the aircraft you've chosen
rReq = (f => function () { f.apply(this, arguments); try { const co = jcCo(ac()); let h = jcSim(); if (co) { const R1 = jcR(co); if (Date.now() > R1.t) jcMake(co); if (R1.o.length) h += `<div class="card jcs"><div><h2>${esc(co)} needs ${esc(ac().reg)}</h2><p>${R1.o.slice(0, 3).map(q => `${esc(capF(jcTrips(co)[q.i].p))} in ${esc(cityOf(q.to))}`).join(" · ")}</p></div><span class="sp"></span><button class="gold" data-nav="cch">See their trips</button></div>`; } if (h) $("pane-req").insertAdjacentHTML("afterbegin", h); } catch (e) { console.error(e); } })(rReq);

// ---------- 2. the livery hangar ----------
// hours and last airport come from your trips, plus flights in X-Plane that weren't part of a trip. ST.hgr[id] = {m: minutes, n: flights, at, t}
const HGKEY = "emberAviationHangar", HGS = {L: {}, busy: false, at: 0, f: "all", s: "seen", q: ""}, hgR = () => (ST.hgr = ST.hgr || {});
function hgStat() { const o = {}, g = k => o[k] = o[k] || {m: 0, n: 0, at: null, t: 0}; ST.trips.forEach(t => { if (!t.reg) return; const k = regKey(t.reg); t.legs.forEach(L => { if (!L.done) return; const x = g(k); x.m += L.act || L.blk || 0; x.n++; if (L.done > x.t) { x.t = L.done; x.at = L.b; } }); }); Object.entries(hgR()).forEach(([k, v]) => { const x = g(k); x.m += v.m || 0; x.n += v.n || 0; if (v.at && v.t > x.t) { x.t = v.t; x.at = v.at; } }); ST.fleet.forEach(A => { if (!A.loc) return; const x = g(regKey(A.reg)); if (!x.at || x.at !== A.loc) x.at = x.n ? A.loc : x.at; }); return o; }
// a flight in any of your liveries that isn't a booked leg
{ let c = null, last = 0; setInterval(() => { if (!LOADED || SIM || !XP.ok || XP.v.lat == null) { last = 0; return; } const now = Date.now(), J = jetLoaded() || hgLoaded(); if (!J) { c = null; last = 0; return; } if (!c || c.id !== J.id) c = {id: J.id, m: 0, leg: null}; if (XP.leg) c.leg = {tid: XP.leg.tid, i: XP.leg.i}; if (XP.phase === "air") { c.m += last ? Math.min(60000, now - last) : 0; c.up = 1; } last = now;
    if (c.up && XP.phase !== "air" && XP.last) { const t = c.leg && byTrip(c.leg.tid), L = t && t.legs[c.leg.i], dest = L && nmTo(L.b, XP.v.lat, XP.v.lon) < 5; if (!dest && c.m > 120000) { const x = hgR()[J.id] = hgR()[J.id] || {m: 0, n: 0}; x.m += Math.round(c.m / 60000); x.n++; x.at = XP.last.apt; x.t = now; svDraw("hgr"); } c = null; } }, 5000); }
const hgLoaded = () => { const f = regKey(String(XP.v.liv || "").split(/[\\/]/).filter(Boolean).pop()); return f ? Object.values(HGS.L).find(j => j.id.length > 3 && f.includes(j.id)) || null : null; };
// looks through X-Plane for the same three aircraft, so new repaints turn up by themselves with their own thumbnail
const HGT = s => /139|helic/i.test(s) ? null : /650|GLF6/i.test(s) ? "G650" : /550|GLF5/i.test(s) ? "G550" : /8X/i.test(s) && /falcon|fa8x|dassault|8x/i.test(s) ? "F8X" : null;
async function hgThumb(path) { const sep = NL_OS === "Windows" ? "\\" : "/", F = (await picDir(path)).filter(q => q.type === "FILE" && /icon11.*\.(png|jpe?g)$/i.test(q.entry)).map(q => q.entry).sort((a, b) => (/thumb/i.test(b) ? 1 : 0) - (/thumb/i.test(a) ? 1 : 0)); for (const n of F) { try { const b = await createImageBitmap(new Blob([await Neutralino.filesystem.readBinaryFile(path + sep + n)])), c = Object.assign(document.createElement("canvas"), {width: 400, height: 225}), x = c.getContext("2d"), k = Math.max(400 / b.width, 225 / b.height); x.imageSmoothingQuality = "high"; x.drawImage(b, (400 - b.width * k) / 2, (225 - b.height * k) / 2, b.width * k, b.height * k); return c.toDataURL("image/jpeg", .82); } catch (e) { /* try the next one */ } } return null; }
async function hgScan() { if (!DESK || !LOADED || HGS.busy) return; HGS.busy = true; if (PAGE === "hgr" && svLive()) render(); try { const S = []; for (const r of await xpRoots()) S.push(...await livFind(r)); const N = {}; for (const x of S) { const ty = HGT(x.of); if (!ty) continue; const m = /(\S+) - (.+)$/.exec(x.name); if (!m || !/\d|-/.test(m[1])) continue; const id = regKey(m[1]), nm_ = m[2].trim(); if (id.length < 3 || N[id]) continue; const own = JET[id], sig = x.path, old = HGS.L[id]; const st = await ljStat(x.path), pic = old && old.sig === sig + st && old.pic ? old.pic : await hgThumb(x.path); N[id] = {id, reg: own ? own.reg : m[1].toUpperCase(), k: own ? own.k : "p", co: own ? own.co : /^private/i.test(nm_) ? "" : nm_, ind: own ? own.ind : "", base: own ? own.base : "", ty, pic, sig: sig + st, here: 1}; }
    HGS.L = N; HGS.n = S.length; const s = JSON.stringify(N); try { await Neutralino.storage.setData(HGKEY, s); } catch (e) { console.error(e); } } catch (e) { console.error(e); } finally { HGS.busy = false; HGS.at = Date.now(); if (PAGE === "hgr" && svLive()) render(); } }
async function hgLoad() { try { const o = JSON.parse(await Neutralino.storage.getData(HGKEY)); Object.entries(o || {}).forEach(([k, v]) => { if (/^[A-Z0-9]+$/.test(k) && v && v.reg && JTY[v.ty] && (!v.pic || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v.pic))) HGS.L[k] = v; }); } catch (e) { /* none yet */ } }
setTimeout(async function go() { if (!LOADED) return setTimeout(go, 1500); if (DESK) { await hgLoad(); setTimeout(hgScan, 9000); } }, 2500);
function hgAll() { const o = {}; Object.values(JET).forEach(j => { o[j.id] = {...j}; }); Object.values(HGS.L).forEach(j => { o[j.id] = o[j.id] ? {...o[j.id], pic: j.pic || o[j.id].pic, here: 1} : {...j}; }); return Object.values(o); }
const HGSORT = {seen: ["Last flown", (a, b) => b.s.t - a.s.t || b.s.m - a.s.m], hrs: ["Most hours", (a, b) => b.s.m - a.s.m], reg: ["Registration", () => 0], co: ["Company", (a, b) => (a.co || "zz").localeCompare(b.co || "zz")]};
function hgGrid() { const S = hgStat(), F = new Map(ST.fleet.map(a => [regKey(a.reg), a])), q = HGS.q.trim().toLowerCase(), L = hgAll().map(j => ({...j, A: F.get(j.id), s: S[j.id] || {m: 0, n: 0, at: null, t: 0}})).filter(j => (HGS.f === "all" || (HGS.f === "fleet" ? j.A : HGS.f === "flown" ? j.s.n : j.ty === HGS.f)) && (!q || [j.reg, j.id, j.co, JTY[j.ty]].some(v => v && v.toLowerCase().includes(q)))).sort((a, b) => a.reg.localeCompare(b.reg)).sort(HGSORT[HGS.s][1]);
  return L.length ? L.map(j => `<article class="hgc${j.A ? " in" : ""}"><div class="hgp">${j.pic ? `<img src="${j.pic}" alt="" loading="lazy">` : `<b>${esc(j.reg)}</b>`}</div><div class="hgb"><div class="row"><h3>${esc(j.reg)}</h3><span class="sp"></span><span class="why">${{G650: "G650", G550: "G550", F8X: "Falcon 8X"}[j.ty]}</span></div><p class="why">${esc(j.co || "Private owner")}</p><dl><div><dt>Hours flown</dt><dd>${j.s.m ? (j.s.m / 60).toFixed(1) : "None yet"}</dd></div><div><dt>Last airport</dt><dd>${j.s.at ? `<span title="${esc(where(j.s.at))}">${esc(cityOf(j.s.at))}</span>` : "–"}</dd></div></dl>${j.A ? `<button class="ghost" data-hgsel="${j.A.id}">${ST.sel === j.A.id ? "Your aircraft now" : "Use this aircraft"}</button>` : `<button class="ghost" data-jetadd="${j.id}">Add to fleet</button>`}</div></article>`).join("") : `<p>No livery matches that.</p>`; }
function rHgr() { const all = hgAll(), S = hgStat(), ids = new Set(all.map(j => j.id)), fl = Object.entries(S).filter(([k, v]) => ids.has(k) && v.n), F = new Set(ST.fleet.map(a => regKey(a.reg))), b = (k, n) => `<button class="ghost${HGS.f === k ? " on" : ""}" data-hgf="${k}" aria-pressed="${HGS.f === k}">${n}</button>`;
  $("pane-hgr").innerHTML = wdStat([[all.length, "liveries"], [all.filter(j => F.has(j.id)).length, "in your fleet"], [fl.length, "flown"], [(fl.reduce((a, [, v]) => a + v.m, 0) / 60).toFixed(0), "hours flown"]]) + `<div class="card"><div class="row hgt">${b("all", "All")}${b("fleet", "In your fleet")}${b("flown", "Flown")}${b("G650", "G650")}${b("G550", "G550")}${b("F8X", "Falcon 8X")}<span class="sp"></span><input id="hgQ" type="search" placeholder="Registration or company" aria-label="Find a livery" value="${esc(HGS.q)}"><select id="hgS" aria-label="Sort by">${Object.entries(HGSORT).map(([k, v]) => `<option value="${k}" ${HGS.s === k ? "selected" : ""}>${v[0]}</option>`).join("")}</select></div><div class="hgg" id="hgG">${hgGrid()}</div><div class="row" style="margin-top:14px"><span class="why">${HGS.busy ? "Looking through your X-Plane liveries…" : DESK && HGS.at ? `${plur(Object.keys(HGS.L).length, "of them is", "of them are")} installed in X-Plane. New repaints named "Registration - Company" turn up by themselves.` : "Hours count your booked trips, and any other flight made while the app is connected to X-Plane."}</span><span class="sp"></span>${DESK ? `<button class="ghost" data-hgscan ${HGS.busy ? "disabled" : ""}>Look again</button>` : ""}</div></div>`; }

// ---------- 3. aircraft swaps ----------
// now and then a jet is called into the workshop while it has a trip coming up, and another one has to cover it. ST.swp = {next, off, H: history}
const SWK = [["Landing gear sensor replacement", 1.4], ["Cabin pressure valve replacement", 1.8], ["Engine oil chip detector inspection", 1.2], ["Windshield heater replacement", 2], ["Flap actuator inspection", 1.6], ["Urgent check ordered by the manufacturer", .8], ["Avionics unit replacement", 2.4], ["Fuel quantity probe replacement", 1.3]];
const swS = () => (ST.swp = ST.swp || {next: Date.now() + 2 * DAY, H: []}), swOK = t => t && liveT(t) && svPlain(t) && !t.crew && !t.smt && !t.dz && !t.au && !t.awd && !t.deal && !t.dlv && !t.contract && !t.owner && !t.ipo && !t.prop && !t.inv && !t.pet && !t.cg && !t.legs.some(L => L.done || L.off) && !(XP.leg && XP.leg.tid === t.id), swFleet = A => ST.fleet.filter(b => b !== A && !b.airline && !b.trial && !(b.op === "gov"));
// would this aircraft do? Gives the new legs, when it can be there and what it costs, or why not
function swFit(t, B) { const T = typeOf(B), now = Date.now(), L0 = t.legs.filter((L, i) => !(i === 0 && L.pos)), P = Math.max(0, ...L0.map(L => L.pax || 0)); if (mxDown(B)) return {no: "grounded"}; if (crewOn(B) && crewTrip(crewOf(B))) return {no: "out with its crew"}; if (T.seats < P) return {no: `only ${plur(T.seats, "seat")}`}; if (!L0.every(L => legOK(T, L.a, L.b))) return {no: "can't fly the route"}; const at = ivStart(B), a = L0[0].a; let pos = null, rdy = now + 45 * 6e4;
  if (at !== a) { if (!legOK(T, at, a)) return {no: `can't reach ${cityOf(a)} from ${cityOf(at)}`}; pos = tsLeg(T, {a: at, b: a, dep: 0, blk: 0, pax: 0, pos: true, elOff: true}); rdy = now + (30 + pos.blk + 60) * 6e4; }
  const legs = L0.map(L => { const n = {...L}; ["ofp", "ta", "cs", "sat", "fb"].forEach(k => delete n[k]); return tsLeg(T, n); }), dep = legs[0].dep; legs[0].dep = Math.max(dep, Math.ceil(rdy / 3e5) * 3e5); for (let j = 1; j < legs.length; j++) { const V = {legs}; tsShift(V, j); } const late = Math.round((legs[0].dep - dep) / 6e4); if (pos) { pos.dep = Math.floor((legs[0].dep - (pos.blk + 60) * 6e4) / 3e5) * 3e5; legs.unshift(pos); }
  if (!fitsCal(B, {id: t.id, legs, ac: B.id})) return {no: "has another trip then"}; const A = acById(t.ac), less = A && T.rate < typeOf(A).rate * .8, m = (late > 60 ? .95 : 1.05) * (less ? .92 : 1); return {B, legs, pos, late, less, q: Math.round(t.quote * m / 50) * 50, same: !!(A && jcCo(A) && jcCo(A) === jcCo(B))}; }
const swList = t => { const A = acById(t.ac); return swFleet(A).map(B => ({B, f: swFit(t, B)})).sort((x, y) => !!x.f.no - !!y.f.no || (y.f.same ? 1 : 0) - (x.f.same ? 1 : 0) || (x.f.late || 0) - (y.f.late || 0) || (y.f.q || 0) - (x.f.q || 0)); };
const swTo = t => { const P = t.legs.filter(L => !L.pos), F = P[0] || t.legs[0], z = (P[P.length - 1] || F).b; return z === F.a ? F.b : z; };   // where the trip is really going, not the way home
const swClash = t => { const A = acById(t.ac), d = A && mxS(A).down; return !!(A && mxDown(A) && (!d || d.until > t.legs[0].dep || mxS(A).aog.length)); };
function swForm(id, fresh_) { const t = byTrip(+id); if (!swOK(t)) return toast("That trip can't change aircraft now."); const A = acById(t.ac), L = swList(t), ok = L.filter(x => !x.f.no), F = t.legs.find(x => !x.pos) || t.legs[0], d = A && mxS(A).down, dn = A && mxDown(A), who = t.client && (t.client.company || t.client.name);
  modal(`<h2>${dn ? `${esc(t.reg)} is in the workshop` : `Change the aircraft for this trip`}</h2><p>${dn ? `${esc(mxWhy(A))}. ` : ""}${esc(who || "The client")} ${dn ? "still needs to get" : "flies"} from ${esc(cityOf(F.a))} to ${esc(cityOf(swTo(t)))} on ${dLocal(F.dep, tzOf(F.a))} at ${tLocal(F.dep, tzOf(F.a))}. ${ok.length ? "Which aircraft covers it?" : "None of your other aircraft can cover it."}</p>
    <div class="swl">${L.slice(0, 8).map(({B, f}) => `<div class="swr${f.no ? " no" : ""}">${jetPic(B)}<div><b>${esc(B.reg)}</b><small>${esc(typeOf(B).name)}, in ${esc(cityOf(ivStart(B)))}</small><small>${f.no ? esc(capF(f.no)) : `${f.pos ? `You fly it to ${esc(cityOf(f.pos.b))} first, ${hm(f.pos.blk)}. ` : ""}${f.late > 5 ? `Leaves ${f.late > 90 ? hm(f.late) + " hours" : plur(f.late, "minute")} late.` : "Leaves on time."}${f.less ? " A step down in size." : ""}${f.same ? " Same company's paint." : ""}`}</small></div><span class="sp"></span>${f.no ? "" : `<div class="swq"><b>${money(f.q)}</b><small>${f.q >= t.quote ? "+" : "−"}${money(Math.abs(f.q - t.quote))}</small></div><button class="gold" data-swgo="${t.id}:${B.id}">Send it</button>`}</div>`).join("") || `<p class="why">There are no other aircraft in your fleet.</p>`}</div>
    <div class="row" style="margin-top:14px"><span class="why">${dn && d && d.until ? `${esc(t.reg)} is ready again on ${dLocal(d.until, tzOf(ivStart(A)))}.` : ""}</span><span class="sp"></span>${dn && d && d.until > Date.now() && d.until - F.dep < 4 * DAY ? `<button class="ghost" data-swwait="${t.id}">Ask them to wait</button>` : ""}<button class="ghost" data-close>Decide later</button></div>`); }
const jetPic = A => { const u = picURL(A.id), j = jetOf(A), h = HGS.L[regKey(A.reg)], s = u || (h && h.pic) || (j && j.pic); return s ? `<img src="${s}" alt="">` : `<i>${hic("fleet", 26)}</i>`; };
function swGo(id, bid) { const t = byTrip(id), B = acById(bid); closeModal(); if (!swOK(t) || !B) return toast("That trip can't change aircraft now."); const f = swFit(t, B); if (f.no) return toast(`${B.reg}: ${f.no}.`); const old = t.reg, A = acById(t.ac), fix = A && mxDown(A), q0 = t.quote; Object.assign(t, {ac: B.id, reg: B.reg, type: typeOf(B).name, legs: f.legs, quote: f.q}); delete t.ready; if (fix) t.swp = {from: old, t: Date.now()}; const cs = nextCS(B, t.legs.length); t.legs.forEach((L, i) => L.cs = cs[i]); ST.sel = B.id; ST.offers = ST.offers.filter(o => { const a = acById(o.ac); return !a || a.id !== B.id || fitsCal(a, o); }); const S = swS(); S.H.unshift({t: Date.now(), from: old, to: B.reg, a: t.legs.find(L => !L.pos).a, b: swTo(t), d: f.q - q0, late: f.late}); S.H = S.H.slice(0, 20); save(); show("trips"); toast(`${B.reg} covers for ${old}. ${f.pos ? `First fly it to ${cityOf(f.pos.b)}, off at ${tLocal(f.pos.dep, tzOf(f.pos.a))} local.` : f.late > 5 ? "They've been told it leaves a little later." : "The client has been told."}`); }
// the client waits until the aircraft is ready, for a smaller bill
function swWait(id) { const t = byTrip(id); closeModal(); if (!swOK(t)) return; const A = acById(t.ac), d = A && mxS(A).down; if (!d) return; const to = dayTime(Math.ceil((d.until + 2 * HOUR) / 9e5) * 9e5, t.legs[0].a), mv = to - t.legs[0].dep; if (mv <= 0) return toast("It'll be ready in time."); const V = {...t, legs: t.legs.map(L => ({...L, dep: L.dep + mv}))}; if (!fitsCal(A, V)) return toast(`${A.reg} has another trip then. Send a different aircraft.`); t.legs = V.legs; t.legs.forEach(L => { delete L.ofp; }); t.quote = Math.round(t.quote * .88 / 50) * 50; save(); show("trips"); toast(`They'll wait. ${A.reg} now leaves on ${dLocal(to, tzOf(t.legs[0].a))} at ${tLocal(to, tzOf(t.legs[0].a))}, for 12% less.`); }
function swTick(force) { if (!LOADED || SIM || (!force && document.body.classList.contains("cxon"))) return false; const S = swS(), now = Date.now(); if (!force && (S.off || now < S.next || document.querySelector(".ov") || typing() || XP.phase === "air")) return false;
  const C = ST.trips.filter(t => { if (!swOK(t) || t.status !== "booked") return false; const A = acById(t.ac), d = t.legs[0].dep - now; if (!A || mxDown(A) || mxS(A).down || crewOn(A) || d < 6 * HOUR || d > 6 * DAY) return false; return !ST.trips.some(u => u !== t && u.ac === A.id && liveT(u) && u.legs[0].dep < t.legs[0].dep) && swFleet(A).some(B => { const f = swFit(t, B); return !f.no && f.late < 180; }); });
  if (!C.length) { if (!force) S.next = now + 30 * 6e4; return false; } const t = pick(C), A = acById(t.ac), k = pick(SWK), T = typeOf(A); mxS(A).down = {kind: "sw", label: k[0], from: now, until: t.legs[0].dep + (6 + R(30)) * HOUR, cost: Math.round(T.rate * k[1])}; book(-Math.round(T.rate * k[1]), "defect", `${k[0]}, ${A.reg}`, A); S.next = now + (5 + R(6)) * DAY; save(); render(); notify("Ember Aviation · aircraft change", `${A.reg} has to go into the workshop: ${k[0].toLowerCase()}. Choose another aircraft for its next trip.`); swForm(t.id); return true; }
setInterval(() => { try { swTick(); } catch (e) { console.error(e); } }, 60000);
const swS1 = () => ST.trips.filter(t => swOK(t) && swClash(t));
rTrips = (f => function () { f.apply(this, arguments); try { document.querySelectorAll("#pane-trips [data-complete]").forEach(b => { const t = byTrip(+b.dataset.complete); if (!swOK(t) || b.parentElement.querySelector("[data-swform]")) return; if (swFleet(acById(t.ac)).length) b.insertAdjacentHTML("beforebegin", `<button class="${swClash(t) ? "gold" : "ghost"} fnb" data-swform="${t.id}">Change aircraft</button>`); }); const W = swS1(); if (W.length) $("pane-trips").insertAdjacentHTML("afterbegin", W.map(t => `<div class="gvb" style="margin:0 0 14px"><b>${esc(t.reg)} won't be ready for its trip to ${esc(cityOf(swTo(t)))}</b><span>${esc(mxWhy(acById(t.ac)))}</span><span class="sp"></span><button class="gold" data-swform="${t.id}">Choose another aircraft</button></div>`).join("")); } catch (e) { console.error(e); } })(rTrips);
rMx = (f => function () { f.apply(this, arguments); try { const S = swS(); $("pane-mx").insertAdjacentHTML("beforeend", `<div class="card"><div class="row"><h2>Aircraft swaps</h2><span class="sp"></span><label class="gvk"><input type="checkbox" data-swoff ${S.off ? "" : "checked"}> Surprise workshop visits</label></div><p class="why">About once a week, a jet with a trip coming up is called in for a repair and you choose another one to cover. You can also change the aircraft yourself from the Trips page.</p>${S.H.length ? `<table><tbody>${S.H.slice(0, 8).map(h => `<tr><td>${dLocal(h.t, "Europe/London")}</td><td><b>${esc(h.to)}</b> for ${esc(h.from)}</td><td>${esc(cityOf(h.a))} to ${esc(cityOf(h.b))}</td><td class="n">${h.d >= 0 ? "+" : "−"}${money(Math.abs(h.d))}</td></tr>`).join("")}</tbody></table>` : ""}</div>`); } catch (e) { console.error(e); } })(rMx);

// ---------- pages, badges and clicks ----------
svPage("cch", "Client charters", '<path d="M3.500 8.500h17v11h-17z"/><path d="M9 8.500V5.500h6v3M3.500 13h17M12 12v2.500"/>', "#A65A1E", () => rCch(), 0, 2);
svPage("hgr", "Livery hangar", '<path d="M3 20.500V10.500L12 4.500l9 6v10"/><path d="M6.500 20.500v-7h11v7"/><path d="M12 15.500l4 2.500H8z"/>', "#3D5A80", () => rHgr(), 1, 1);
hBadge = (f => function (k) { if (k === "trips") { const n = swS1().length; if (n) return `<b class="gbad">${n}</b>`; } return f.apply(this, arguments); })(hBadge);
document.addEventListener("click", e => { if (!LOADED) return; const g = s => e.target.closest(s); let b; if ((b = g("[data-jcgo]"))) { const [co, id] = b.dataset.jcgo.split("|"); return jcTake(co, +id); } if ((b = g("[data-jcnew]"))) { jcMake(b.dataset.jcnew); save(); return render(); } if ((b = g("[data-jetadd]"))) return jetAddForm(b.dataset.jetadd); if ((b = g("[data-hgf]"))) { HGS.f = b.dataset.hgf; return render(); } if (g("[data-hgscan]")) return hgScan(); if ((b = g("[data-hgsel]"))) { ST.sel = +b.dataset.hgsel; save(); return show("fleet"); } if ((b = g("[data-swform]"))) return swForm(b.dataset.swform); if ((b = g("[data-swgo]"))) { const [t, a] = b.dataset.swgo.split(":").map(Number); return swGo(t, a); } if ((b = g("[data-swwait]"))) return swWait(+b.dataset.swwait); });
document.addEventListener("change", e => { const t = e.target, d = t.dataset || {}; if (d.jcac) { JCP[+d.jcac] = +t.value; return render(); } if (t.id === "hgS") { HGS.s = t.value; $("hgG").innerHTML = hgGrid(); } if (d.swoff != null) { swS().off = !t.checked; save(); } });
document.addEventListener("input", e => { if (e.target.id === "hgQ") { HGS.q = e.target.value; $("hgG").innerHTML = hgGrid(); } });
document.head.insertAdjacentHTML("beforeend", `<style>
.jcq{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:16px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}.jcd{text-align:center}.jcd b{display:block;font:700 30px/1 Barlow,sans-serif}.jcd small{color:var(--mute);font-size:13px}.jcm h3{margin:0;font:600 18px/1.25 Barlow,sans-serif}.jcm p{margin:4px 0 0;max-width:70ch}.jca{display:flex;align-items:center;gap:12px}.jca b{font:700 21px Barlow,sans-serif;white-space:nowrap}.jca select{width:auto;max-width:190px}
.jcs{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.jcs>div{flex:1 1 300px;min-width:0}.jcs img{width:150px;border-radius:10px;display:block}.jcs h2{margin:0}.jcs p{margin:4px 0 0}.jcs .sp{display:none}.jcx{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.jcx small{color:var(--mute);margin-left:4px;font-weight:500}
.hgt{gap:8px}.hgt input{width:210px}.hgt select{width:auto}.hgg{display:grid;grid-template-columns:repeat(auto-fill,minmax(225px,1fr));gap:14px;margin-top:16px}.hgc{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--solid)}.hgc.in{border-color:var(--pt)}.hgp{aspect-ratio:16/9;background:var(--fill);display:grid;place-items:center}.hgp img{width:100%;height:100%;object-fit:cover;display:block}.hgp b{font:700 28px Barlow,sans-serif;color:var(--mute)}
.hgb{padding:10px 13px 13px;display:flex;flex-direction:column;flex:1}.hgb h3{margin:0;font:700 19px Barlow,sans-serif}.hgb p{margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hgb dl{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 12px}.hgb dt{font-size:12px;color:var(--mute)}.hgb dd{margin:1px 0 0;font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hgb button{margin-top:auto}
.swl{display:grid;gap:8px;margin-top:12px}.swr{display:flex;align-items:center;gap:12px;padding:9px 11px;border:1px solid var(--line);border-radius:12px}.swr.no{opacity:.62}.swr img,.swr>i{width:84px;height:47px;border-radius:7px;object-fit:cover;flex:none;display:grid;place-items:center;background:var(--fill)}.swr>div{min-width:0}.swr small{display:block;color:var(--mute);font-size:12.5px;line-height:1.4}.swq{text-align:right;flex:none}.swr button{flex:none}
@media(max-width:900px){.jcq{grid-template-columns:44px minmax(0,1fr)}.jca{grid-column:2;flex-wrap:wrap}}@media(max-width:560px){.swr{flex-wrap:wrap}}</style>`);
