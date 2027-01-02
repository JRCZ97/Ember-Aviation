// Career extension. Only career saves get these fields. All dates use the simulation clock.
const CareerDesk = (() => {
  const grades = [
    [0,"Junior First Officer",38500],[100,"First Officer",52000],
    [250,"Senior First Officer",68000],[500,"Captain",95000],
    [1000,"Senior Captain",135000],[1500,"Training Captain",165000],
    [2500,"Chief Pilot",210000],[5000,"Director of Flight Operations",285000]
  ];
  const grade = hours => grades.filter(g => hours + 1e-7 >= g[0]).length - 1;
  const pilot = () => CX.me.record;
  const market = () => CX.market2;
  const rivals = ["Meridian Executive","Northgate Jets","Skylark Charter","Aster Air"];
  const due = p => Math.min(p.medical,p.check);
  const current = p => due(p)>CX.t && !p.review;
  const salary = () => Math.round(grades[pilot().grade][2]*pilot().factor/12);
  const payroll = () => pilot().employer ? 0 : salary();
  const round = n => Math.round(n*1000)/1000;
  function init() {
    const me = CX.me;
    if (!me.record) {
      me.record = {grade:grade(me.hrs),id:"EA-"+String(CX.t0||CX.t).slice(0,9),
        wallet:3500,ledger:[],factor:1,employer:"",ratings:[...new Set(CX.log.filter(l=>l.me && l.ty).map(l=>l.ty))],
        medical:CX.t+365*DAY,check:CX.t+365*DAY,review:false,poor:0,
        assets:[],fund:0,reports:[],lastPay:cxMk(CX.t),offer:null};
    }
    if (!CX.market2) CX.market2={day:cxDay0(CX.t),cycle:1,fx:1,index:1,spread:0,
      demand:1,parts:0,history:[],companies:rivals.map((name,i)=>({name,health:45+i*12})),
      tender:CX.t+7*DAY};
  }
  function personal(value,reason) {
    const p=pilot();
    p.wallet+=value;
    p.ledger.unshift({value,reason,t:CX.t});
    p.ledger.length=Math.min(40,p.ledger.length);
  }
  function startEmployee() {
    const p=pilot();
    p.employer=rivals[0];
    CX.cash=250000;
    const m=cxListing("Cessna Citation Mustang",2);
    const a=cxAdd(m,m.reg,"lease",{lease:{dep:0,rent:0,term:1200,paid:0,cred:0,opt:m.price}});
    a.sponsored=true;
    p.ratings.push(a.type);
    cxMsg("First posting", "Your employer supplies a Mustang. Fly 10 hours and finish your assignments to start your own company from My Career.");
  }
  function graduate() {
    const p=pilot(), a=CX.fleet.find(a=>a.sponsored);
    if (!p.employer || CX.me.hrs<10 || CX.jobs.length || CX.trk || CX.fleet.length!==1 || !a || cxTied(a))
      return toast("Finish assignments and return to a single company aircraft first.");
    cxGone(a);
    p.employer=""; p.factor=1; p.offer=null; CX.am={}; CX.cm={};
    CX.cash=90000; CX.led=[]; CX.mon={}; CX.rpt=[]; CX.con=[]; CX.conO=[]; CX.off=[];
    CX.start="low"; CX.strike=0;
    cxMsg("Independent operator","Your employer kept its aircraft and operating account. Your new company starts with "+money(90000)+".");
    CXTAB="buy";
  }
  // Bounded daily shocks plus a seasonal passenger demand curve. Outstanding loans and offers keep their terms.
  function tick(random=Math.random) {
    const m=market(), p=pilot(), day=cxDay0(CX.t);
    if (day<=m.day) return;
    m.day=day;
    const noise=()=>random()*2-1;
    const date=new Date(day), month=date.getUTCMonth();
    m.cycle=round(clampN(m.cycle+(1-m.cycle)*.035+noise()*.043,.68,1.32));
    m.demand=round(m.cycle*[.82,.91,1,1.02,1.08,1.16,1.22,1.1,1.04,1,.93,1.14][month]);
    m.fx=round(clampN(m.fx+(1-m.fx)*.04+noise()*.018,.78,1.25));
    m.index=round(clampN(m.index+(m.cycle-m.index)*.08+noise()*.008,.75,1.25));
    m.spread=round(clampN((m.cycle-1)*.055+noise()*.003,-.014,.023));
    CX.fuel=round(clampN(CX.fuel+(1-CX.fuel)*.04+noise()*.036,.72,1.5));
    if (m.parts<=day && random()<.023) {
      m.parts=day+7*DAY;
      cxMsg("Parts shortage","New services take two extra days this week.",{go:"engineering"});
    }
    m.history.push([day,CX.fuel,m.demand,m.index,m.fx]);
    if (m.history.length>90) m.history.shift();
    p.fund=Math.round(p.fund*(1+(m.cycle-1)*.012+noise()*.014));
    for (const r of m.companies) {
      if (r.owned || r.failed || r.name===p.employer) continue;
      r.health=clampN(r.health+noise()*5+(m.cycle-1)*6-.22,0,100);
      if (!r.health) {
        r.failed=true; r.aircraft=cxListing("Cessna Citation Mustang",10);
        r.price=Math.round(r.aircraft.price*.82);
        cxMsg(r.name+" in administration","A fleet and staff acquisition is available in Intelligence.",{go:"intel"});
      }
    }
    if (day>=m.tender && CX.fleet.length && !p.employer) {
      const size=CX.conO.length;
      cxContract();
      if (CX.conO.length>size) {
        const c=CX.conO[size]; c.co="Government air service "+c.id;
        c.pay=cxR5(c.pay*1.18); c.till=day+7*DAY;
        m.tender=day+35*DAY;
      }
    }
    if (day>=cxDay0(due(p))-14*DAY && p.reminded!==due(p)) {
      p.reminded=due(p); cxMsg("Pilot currency","Review your check and medical dates in My Career. Expiry pauses promotion.",{go:"pilot"});
    }
    if (p.lastPay!==cxMk(day)) {
      p.lastPay=cxMk(day);
      personal(salary(),"Salary · "+(p.employer||CX.name));
      if (p.assets.includes(0)) personal(650,"Flat rental income");
      if (p.assets.includes(1)) personal(-175,"Car running costs");
      const r=m.companies.find(r=>!r.owned&&!r.failed&&r.name!==p.employer);
      p.offer=r && current(p) && CX.fleet.some(a=>a.sponsored) ? {name:r.name,factor:round(1.05+random()*.24),until:day+14*DAY}:null;
      if (p.offer) cxMsg("Employment offer",r.name+" has offered you a flying post.",{go:"pilot"});
    }
  }
  function acquire(i) {
    const r=market().companies[i];
    if (!r?.failed || r.owned || !cxRoom() || CX.staff.length>=CXB[CX.base_][4] || pilot().employer || CX.cash<r.price || !cxRegOK(r.aircraft.reg))
      return toast("Check cash, hangar space and aircraft registration.");
    const a=cxAdd(r.aircraft,r.aircraft.reg,"own",{});
    cxBook(-r.price,"buy","Acquired "+r.name,a);
    const s=cxPerson("cap"); s.ac=a.id; s.rt=[cxTy(a.type).icao]; CX.staff.push(s);
    r.owned=true; cxMsg("Acquisition complete",r.name+" joined with "+a.reg+" and a captain.",{go:"fleet"});
  }

  // Sample the existing X-Plane feed. Never award a simulator score for a manual entry.
  function sample(v,phase,now) {
    const k=CX?.trk, c=k && cxLive();
    if (!c || XP.leg || !XP.ok || !Number.isFinite(v.lat) || !Number.isFinite(v.lon)) return;
    const a=cxAc(c.j.ac);
    if (!a) return;
    const f=k.record ||= {track:[],maxBank:null,peak:null,taxi:null,approach:0,unstable:0,
      speed:0,fuel0:v.fuel,tail:"",interval:10000};
    if (v.tail) f.tail=v.tail;
    if (Number.isFinite(v.fuel)) {
      if (f.fuel0==null) f.fuel0=v.fuel;
      f.fuel=v.fuel;
    }
    const kt=v.gs*1.943844;
    if (phase==="air") {
      f.phase=v.agl<300 && v.vs<0?"Approach":v.vs>400?"Climb":v.vs< -400?"Descent":"Cruise";
      f.air=true;
      if (Number.isFinite(v.bank)) f.maxBank=Math.max(f.maxBank||0,Math.abs(v.bank));
      if (Number.isFinite(v.g)) f.peak=Math.max(f.peak||0,Math.abs(v.g-1));
      if (v.agl>15 && v.agl<305 && v.vs<0 && Number.isFinite(v.bank)) {
        f.approach++;
        if (v.vs< -1100 || Math.abs(v.bank)>25) f.unstable++;
      }
      if (v.agl>450 && v.vs>500) f.approach=f.unstable=0;
      if (Number.isFinite(v.ias)) {
        f.ias=true;
        if ((v.alt<3048 && v.ias>250) || v.ias>350) f.speed++;
      }
    } else {
      f.phase=f.air?"Rollout":"Taxi out";
      if (kt<30) f.slow=true;
      if (kt>45) f.slow=false;
      if (f.slow && kt<40) {
        f.taxi=Math.max(f.taxi||0,kt);
        if (f.air) f.phase="Taxi in";
      }
      if (f.air && XP.last?.t>k.off && XP.last.t!==f.land) {
        f.land=XP.last.t;
        f.g=XP.last.g;
        f.runway=LR && Math.abs(LR.t-f.land)<3000 && LR.rw ? {rw:LR.rw,d:LR.d,off:LR.off}:null;
      }
    }
    if (!f.track.length || now-f.last>=f.interval || (f.land && !f.end)) {
      f.track.push([round(v.lat),round(v.lon),Math.round((now-k.off)/1000)]);
      f.last=now;
      if (f.land) f.end=true;
      if (f.track.length>=360) { f.track=f.track.filter((_,i)=>!(i%2)); f.interval*=2; }
    }
  }
  function evaluate(f,fpm,planned,late) {
    const fuel=f.fuel0!=null && f.fuel!=null && f.fuel0>=f.fuel ? Math.round(f.fuel0-f.fuel):null;
    const issues=[];
    function hit(points,reason) { if(points>0) issues.push([points,reason]); }
    if (fpm) hit(fpm>600?35:fpm>400?18:fpm>250?6:0,"Landing rate");
    if (f.g>1.65) hit(8,"Touchdown load");
    if (f.maxBank>35) hit(8,"Bank above 35°");
    if (f.speed) hit(8,"IAS above 250 kt below 10,000 ft or 350 kt overall");
    if (f.taxi>30) hit(5,"Taxi above 30 kt");
    if (f.unstable) hit(10,"Final descent above 1,100 fpm or bank above 25°");
    if (Math.abs(f.runway?.off)>10) hit(6,"Centreline deviation above 10 m");
    if (late) hit(5,"Late departure");
    if (fuel && planned && fuel>planned*1.15) hit(5,"Fuel above 115% of plan");
    return {fuel,issues,score:Math.max(0,100-issues.reduce((s,i)=>s+i[0],0))};
  }
  function record(j,a,l,fpm,automatic) {
    const p=pilot(), f=automatic && CX.trk?.record;
    const report={a:l.a,b:l.b,t:CX.t,reg:a.reg,type:a.type,fpm:fpm||null,
      late:!l.pos && !!j.late,planned:Math.round(tsKg(cxTy(a.type),l.blk)),source:automatic?"X-Plane":"Manual"};
    if (f?.air && f.land && f.track.length>=2) {
      const mismatch=!!regKey(f.tail) && regKey(f.tail)!==regKey(a.reg);
      Object.assign(report,f,evaluate(f,fpm,report.planned,report.late),{mismatch});
      if (mismatch || !fpm) report.score=null;
      if (report.score!=null) {
        p.poor=report.score<65?p.poor+1:0;
        if (p.poor>=2 && !p.review) {
          p.review=true;
          cxMsg("Performance hearing","Two consecutive scores below 65. Review the flights and complete a remedial check.",{go:"pilot",hot:1});
        }
        if (report.score>=80 && !p.ratings.includes(a.type)) p.ratings.push(a.type);
      }
    }
    if (fpm>600) {
      a.inspect=true;
      cxMsg("Inspection required",a.reg+" needs engineering clearance. The inspection cost was charged on landing.",{go:"engineering"});
    }
    p.reports.unshift(report);
    if (p.reports.length>30) p.reports.pop();
    const rank=grade(CX.me.hrs);
    if (rank>p.grade && current(p)) {
      p.grade=rank;
      cxMsg("Promotion · "+grades[rank][1],"New base salary "+money(grades[rank][2])+" per year.",{go:"pilot"});
    }
    if (CXON) CXTAB="debrief"; else cxMsg("Flight report ready",a.reg+" · "+l.a+" to "+l.b,{go:"debrief"});
    selected=0; cursor=null;
  }
  let selected=0, cursor=null;
  const assets=[["Rental flat",75000],["Company car",18500]];
  function action(key,id) {
    const p=pilot(), i=Number(id);
    const charge=(v,label)=>{if(p.wallet<v) {toast("Insufficient personal funds.");return false;} personal(-v,label);return true;};
    switch(key) {
      case "reset": CXA.reset(); return;
      case "graduate": graduate(); break;
      case "acquire": acquire(i); break;
      case "inspect": {
        const a=cxAc(i);
        if (!a?.inspect || CX.trk) return;
        a.inspect=false; cxMsg("Inspection passed",a.reg+" is cleared for service.");
        break;
      }
      case "offer":
        if (!p.offer || p.offer.until<=CX.t || !current(p) || market().companies.find(r=>r.name===p.offer.name)?.failed) return toast("This offer is no longer available.");
        p.employer=p.offer.name; p.factor=p.offer.factor; p.offer=null;
        break;
      case "leave":
        if (CX.fleet.some(a=>a.sponsored)) return;
        p.employer=""; p.factor=1; break;
      case "medical": case "check":
        if (p[key]>CX.t+30*DAY && !(key==="check" && p.review)) return;
        if (!charge(key==="medical"?350:900,key==="medical"?"Medical renewal":"Simulator check")) return;
        p[key]=CX.t+365*DAY;
        if (key==="check") {p.review=false;p.poor=0;}
        break;
      case "asset":
        if (!assets[i] || p.assets.includes(i) || !charge(assets[i][1],assets[i][0])) return;
        p.assets.push(i); break;
      case "invest": if (charge(1000,"Fund purchase")) p.fund+=1000; break;
      case "sell": if (p.fund) personal(p.fund,"Fund redemption"); p.fund=0; break;
      case "report": selected=i; cursor=null; CXTAB="debrief"; break;
      default: return;
    }
    cxSave(); cxDraw();
  }

  const pct=n=>Math.round(100*n)+"%";
  const btn=(label,key,disabled=false)=>'<button class="cx-b" data-x="'+key+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
  const go=(title,key)=>btn(title,"tab:"+key);
  const act=(title,key,off)=>btn(title,"desk:"+key,off);
  const box=(name,body)=>'<section class="cx-s ed"><h2>'+name+'</h2>'+body+'</section>';
  const row=(name,value)=>'<div class="ed-row"><span>'+name+'</span><strong>'+value+'</strong></div>';
  const grid=(...items)=>'<div class="ed-grid">'+items.join("")+'</div>';
  const strip=(...items)=>'<div class="ed-strip">'+items.map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join("")+'</div>';
  const title=(line,head,subtitle,body="")=>'<section class="ed-title"><small>'+line+'</small><h2>'+head+'</h2><p>'+subtitle+'</p>'+body+'</section>';
  const careerName=()=>esc(ST.pilot||"Pilot");
  const sponsored=()=>CX.fleet.some(a=>a.sponsored);
  function home() {
    const p=pilot(), m=market(), r=p.reports[0], next=grades[p.grade+1];
    const alerts=CX.fleet.filter(a=>cxDown(a)||a.svc<10);
    return title("DAILY BRIEFING &nbsp; / &nbsp; "+esc(CX.home)+" · "+cxDL(CX.t),
      grades[p.grade][1]+" &nbsp;·&nbsp; "+careerName(),
      (current(p)?"Current":"Check required")+" &nbsp; / &nbsp; "+(next?Math.max(0,next[0]-CX.me.hrs).toFixed(1)+" h to "+next[1]:"Highest grade reached"),
      go("My Career","pilot")+go("Open dispatch","jobs")+(r?go("Flight reports","debrief"):""))+
      strip(["Personal balance",money(p.wallet)],["Aircraft needing attention",alerts.length],
        ["Charter demand",pct(m.demand)],["Fuel index",pct(CX.fuel)],["Last flight",r?esc(r.a)+" → "+esc(r.b):"No flights"])+
      (alerts.length?box("Maintenance due",alerts.map(a=>row(esc(a.reg),esc(cxDown(a)||a.svc.toFixed(1)+" h remaining"))).join("")+go("Engineering","engineering")):"");
  }
  function profile() {
    const p=pilot(), g=grades[p.grade], next=grades[p.grade+1];
    const progress=next?clampN((CX.me.hrs-g[0])/(next[0]-g[0]),0,1):1;
    const renewal=(key,name,cost)=>row(name+" · "+cxDL(p[key]),act("Renew · "+money(cost),key,p[key]>CX.t+30*DAY&&!(key==="check"&&p.review)));
    return title("EMBER AVIATION &nbsp; / &nbsp; SIMULATED PILOT LICENCE &nbsp; "+p.id,careerName(),
      g[1]+" · "+esc(p.employer||CX.name)+" · "+esc(CX.home),
      '<progress max="1" value="'+progress+'"></progress><p>'+CX.me.hrs.toFixed(1)+' hours · '+(next?next[0]+" h for "+next[1]:"Top grade")+'</p>')+
      strip(["Annual pay",money(Math.round(g[2]*p.factor))],["Monthly payroll",money(salary())],["Personal account",money(p.wallet)],["Sectors",CX.me.n])+
      grid(box("Pilot currency",(p.review?'<p class="cx-w">Hearing open. Review your last two reports and complete a remedial simulator check.</p>'+go("Review reports","debrief"):"")+
        renewal("medical","Medical",350)+renewal("check","Simulator check",900)+
        "<p>Renew within 30 days. Expiry or a hearing pauses promotion until the next eligible flight.</p>"+
        row("Type endorsements",p.ratings.map(esc).join(", ")||"None yet")+
        "<p>Existing logged types carry over. Earn a new endorsement with an X-Plane score of 80 or higher.</p>"),
      box("Employment",row("Employer",esc(p.employer||CX.name))+
        (sponsored()?"<p>Fly 10 hours, finish open jobs and return the supplied Mustang. Keep your personal account and start with "+money(90000)+" of business capital.</p>"+act("Start my company","graduate",CX.me.hrs<10||!!CX.jobs.length)+act("Reset career","reset"):"<p>Owner pilot. Your salary is included in company wages.</p>")+
        (p.offer&&p.offer.until>CX.t?row(esc(p.offer.name)+" · "+money(Math.round(p.offer.factor*g[2]))+" / yr",act("Accept by "+cxD(p.offer.until),"offer")):"")+
        grades.map(([h,name,v],i)=>row((i===p.grade?"● ":"")+name,h+" h · "+money(v))).join("")),
      box("Personal assets",assets.map(([name,v],i)=>row(name,p.assets.includes(i)?"Owned":act("Buy · "+money(v),"asset:"+i))).join("")+
        "<p>Monthly rental income "+money(650)+". Car upkeep "+money(175)+" per month.</p>"+
        row("Aviation fund",money(p.fund))+act("Invest "+money(1000),"invest")+act("Sell units","sell",!p.fund)+"<p>Value moves daily with the simulated market.</p>"),
      box("Account activity",p.ledger.map(l=>row(cxD(l.t)+" · "+esc(l.reason),cxSign_(l.value))).join("")||"Salary arrives on the first of each month."));
  }
  function chart(values) {
    if (values.length<2) return "<p>Advance the calendar to build a trend.</p>";
    const points=values.map((v,i)=>[300*i/(values.length-1),90-clampN((v-.5)*70,0,88)].join(",")).join(" ");
    return '<svg viewBox="0 0 300 94" width="100%" role="img" aria-label="Index trend, dotted line at 100 percent"><path d="M0 55H300" stroke="currentColor" opacity=".45" stroke-dasharray="3 3"/><polyline fill="none" stroke="var(--cc)" stroke-width="2.5" points="'+points+'"/></svg>';
  }
  function intelligence() {
    const m=market();
    return title("MARKET INTELLIGENCE &nbsp; / &nbsp; SIMULATED","Economic outlook",
      (m.cycle<.91?"Contraction":m.cycle>1.09?"Expansion":"Steady demand")+" · "+(CX.t<m.parts?"Parts shortage until "+cxD(m.parts):"Normal parts supply"))+
      strip(["Fuel",pct(CX.fuel)],["Seasonal demand",pct(m.demand)],["Used aircraft",pct(m.index)],["Import cost / FX",pct(m.fx)],["New bank loans",(100*cxRate("bank")).toFixed(2)+"%"])+
      grid(...["Fuel","Demand","Used aircraft","Import cost"].map((label,i)=>box(label+" · "+m.history.length+" days",chart(m.history.map(h=>h[i+1])))))+
      box("Operators",m.companies.map((r,i)=>row(esc(r.name),r.owned?"Acquired":r.failed?act("Buy · "+money(r.price),"acquire:"+i,sponsored()):Math.round(r.health)+" / 100")).join("")+
        "<p>Insolvent operators include a used Mustang and one captain. Allow space for both before purchasing.</p>")+
      box("Public tenders",CX.conO.filter(c=>c.co?.startsWith("Government air")).map(c=>row(c.a+" → "+c.b+" · "+money(c.pay),go("Review in dispatch","jobs"))).join("")||"Next review "+cxD(Math.max(CX.t,m.tender))+". A suitable aircraft is required.");
  }

  function replay(r) {
    if (!r.track?.length) return "";
    const t=r.track, i=cursor==null?t.length-1:Math.min(cursor,t.length-1);
    const x=[],y=[];
    t.forEach(([lat,lon],j)=>{
      const prev=j?t[j-1][1]:lon;
      x.push((x[j-1]||0)+((lon-prev+540)%360-180)*Math.cos(lat*Math.PI/180));
      y.push(-lat);
    });
    const minX=Math.min(...x),minY=Math.min(...y),w=Math.max(...x)-minX,h=Math.max(...y)-minY;
    const scale=Math.min(540/(w||.001),176/(h||.001));
    const pts=t.map((_,j)=>[300+scale*(x[j]-minX-w/2),108+scale*(y[j]-minY-h/2)]);
    return box("Recorded ground track",
      '<svg width="100%" viewBox="0 0 600 216" style="background:#102339;border-radius:10px" role="img" aria-label="Track replay, north up"><text x="16" y="23" fill="#fff">N ↑</text>'+
      '<polyline fill="none" stroke="#51748b" stroke-width="3" points="'+pts.join(" ")+'"/>'+
      '<polyline fill="none" stroke="#62e3cd" stroke-width="3" points="'+pts.slice(0,i+1).join(" ")+'"/>'+
      '<circle cx="'+pts[i][0]+'" cy="'+pts[i][1]+'" r="6" fill="#ffb75d"/></svg>'+
      '<input type="range" id="edReplay" aria-label="Flight position" style="width:100%" min="0" max="'+(t.length-1)+'" value="'+i+'">'+
      '<p id="edPos">'+position(t[i])+'</p>');
  }
  function position(pt) {return Math.floor(pt[2]/60)+" min · "+pt[0]+"°, "+pt[1]+"°";}
  function debrief() {
    const list=pilot().reports;
    if (!list.length) return box("Flight reports","Complete a Career leg to see its debrief. "+go("Dispatch","jobs"));
    if (!list[selected]) selected=0;
    const r=list[selected], rw=r.runway;
    const number=(v,unit)=>v==null?"Unavailable":round(v)+unit;
    return title(r.source+" &nbsp; / &nbsp; "+cxDL(r.t)+" · "+esc(r.reg),esc(r.a)+" → "+esc(r.b),
      r.mismatch?"Registration mismatch · "+esc(r.tail)+" · unscored":r.score==null?"Unscored · manual or incomplete telemetry":r.score+" / 100 · based on available samples",
      go("Next leg","fly")+go("My Career","pilot"))+
      grid(box("Arrival",row("Descent at touchdown",number(r.fpm," fpm"))+row("Touchdown load",number(r.g," g"))+
        row("Runway",esc(rw?.rw||"Unavailable"))+row("From threshold",number(rw?.d," m"))+
        row("Centreline offset",number(rw?.off," m"))+row("Final approach",r.approach?r.unstable?"Outside limits":"Stable":"Unavailable")+
        row("Registration",r.tail?esc(r.tail)+(r.mismatch?" · mismatch":" · match"):"Unavailable")),
      box("Flight quality",row("Departure",r.late?"Late":"On time")+row("Fuel used / estimate",number(r.fuel," kg")+" / "+r.planned+" kg")+
        row("Comfort · peak load deviation",number(r.peak," g"))+row("Maximum bank",number(r.maxBank,"°"))+
        row("Fuel vs plan",r.fuel!=null && r.planned?pct(r.fuel/r.planned):"Unavailable")+row("Peak sampled taxi speed",number(r.taxi," kt"))+row("IAS alert",r.ias?r.speed?"Yes":"None":"Unavailable")+
        (r.score!=null?r.issues.map(([v,s])=>row(s,"−"+v)).join("")||"<p>No deductions.</p>":"")))+
      replay(r)+box("Recent sectors · last 30",list.map((x,i)=>row(cxD(x.t)+" · "+esc(x.a)+" → "+esc(x.b)+" · "+esc(x.reg),act(x.score==null?x.source:x.score+" / 100","report:"+i))).join(""));
  }
  function engineering() {
    return box("Engineering control",CX.fleet.map(a=>row(esc(a.reg)+" · "+Math.round(a.cond)+"% · "+a.svc.toFixed(1)+" h to service",
      a.inspect?act("Clear paid inspection","inspect:"+a.id,!!CX.trk):esc(cxDown(a)||"Available")+" "+(a.flt?.length?btn("Repair · "+money(cxSum(a.flt,f=>f.c)),"mend:"+a.id):btn("Service","svc:"+a.id,a.shop>CX.t)))).join("")||"No aircraft yet.")+
      box("Safety log",CX.slog.map(x=>row(cxD(x.t)+" · "+esc(x.why),round(x.v))).join("")||"No recent events.");
  }
  function tabs(old) {
    const names={home:"Command Centre",jobs:"Dispatch",fly:"Live Operations",staff:"Personnel",bank:"Finance",co:"Properties & company",fleet:"Fleet",cli:"Commercial"};
    const all=old.map(([k,n,b])=>[k,names[k]||n,b]);
    all.splice(1,0,["pilot","My Career"]);
    all.splice(4,0,["debrief","Flight reports"]);
    if (!CX.reg.length) all.push(["cli","Commercial"]);
    all.push(["group","Ember Group"],["engineering","Engineering",CX.fleet.filter(a=>a.inspect).length],["intel","Intelligence"],["awards","Achievements"]);
    return sponsored()?all.filter(([k])=>!["buy","up","staff","bank","co","fleet"].includes(k)):all;
  }
  function mount() {
    const clients=CXP.cli;
    CXP.cli=()=>box("Commercial desk",row("Active contracts",CX.con.length)+row("Offers",CX.conO.length)+go("Review contracts","jobs"))+clients();
    CXP.group=()=>title("EMBER GROUP / CAREER ONLY","Special missions","Local dispatch activity · no external accounts linked")+
      grid(...[["Medical",["org","med"]],["Cargo",["cargo"]],["Charter",[undefined,null,""]]].map(([name,types])=>{
        const match=o=>types.includes(o.k);
        const offers=CX.off.filter(match);
        return box(name,row("Open requests",offers.length)+row("In progress",CX.jobs.filter(match).length)+
          offers.slice(0,5).map(o=>row(esc(o.who),money(o.pay))).join("")+go("Open dispatch","jobs"));
      }));
    const original=CXP.home;
    CXP.home=()=>home()+original();
    Object.assign(CXP,{pilot:profile,intel:intelligence,debrief,engineering,
      awards:()=>box("Milestones",CXG.map(([key,name,v])=>row(esc(name),CX.goal[key]?"✓ Earned":money(v))).join(""))});
    CXA.desk=action;
    const oldTab=CXA.tab;
    CXA.tab=k=>{
      if (sponsored() && ["buy","up","staff","bank","fleet","report","co"].includes(k)) return toast("Available after starting your own company.");
      if (k==="debrief") {selected=0; cursor=null;}
      oldTab(k);
    };
    const live=cxLiveH;
    cxLiveH=function() {
      const f=CX?.trk?.record;
      return live()+(f?'<p class="cx-n">'+esc(f.phase||"Connected")+" · "+esc(f.tail||"No registration")+" · "+f.track.length+" track points</p>":"");
    };
    const tickXP=xpTick;
    xpTick=function() {
      const result=tickXP.apply(this,arguments);
      if (CX?.trk) try { sample(XP.v,XP.phase,Date.now()); } catch(e) {console.error(e);}
      return result;
    };
    document.addEventListener("input",e=>{
      if (e.target.id!=="edReplay") return;
      cursor=+e.target.value;
      const r=pilot().reports[selected], svg=e.target.previousElementSibling;
      const [line,done]=svg.querySelectorAll("polyline"), dot=svg.querySelector("circle");
      const points=line.getAttribute("points").split(" "), [x,y]=points[cursor].split(",");
      done.setAttribute("points",points.slice(0,cursor+1).join(" "));
      dot.setAttribute("cx",x); dot.setAttribute("cy",y);
      $("edPos").textContent=position(r.track[cursor]);
    });
  }
  return {mount,init,tick,startEmployee,tabs,payroll,market,record,evaluate,grade,sample,sponsored};
})();
CareerDesk.mount();
