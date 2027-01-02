// Run with node tests/careerdesk.cjs. The real Career modules run with simulated desktop and X-Plane inputs.
const fs = require("node:fs");
const path = require("node:path");
const modules=["career","careerui","career2","career3","careerdesk"].map(n=>fs.readFileSync(path.join(__dirname,"../app/resources",n+".js"),"utf8"));
const setup="const document={head:{insertAdjacentHTML(){}},addEventListener(){}}, $=()=>null;\nconst setInterval=()=>{},setTimeout=()=>{},clearTimeout=()=>{},toast=()=>{},closeModal=()=>{};\nconst XP={ok:true},ST={pilot:\"Test\"},AP={EGLF:{k:\"United Kingdom\"}},DAY=86400000,HOUR=3600000;\nconst R=n=>0,pick=a=>a[0],clampN=(v,a,b)=>Math.min(b,Math.max(a,v)),esc=String,money=n=>\"£\"+n;\nconst TYPES=[{name:\"Cessna Citation Mustang\",icao:\"C510\",rate:1500,seats:5}];\nconst tsKg=()=>1000,regKey=s=>String(s).replace(/-/g,\"\"),fuelPrice=()=>1,feeFor=()=>10;\nlet xpTick=()=>{},LR=null;\nconst check=(ok,name)=>{if(!ok)throw Error(name)};\nlet xpPick=()=>{};\nconst gLow2=String;\nconst cityOf=String,hm=String,plur=(n,s)=>n+\" \"+s,fmtN=String,EVENTS=[];\n";
const checks=`
cxStart({name:"Test",start:"low",home:"EGLF"});
check(CX.cash===90000,"owner capital");
const d=CareerDesk, p=CX.me.record;
check(d.grade(99.9)===0 && d.grade(100)===1 && d.grade(5000)===7,"grades");
check(d.payroll()===3208,"owner wage");
CX.t=Date.UTC(new Date(CX.t).getUTCFullYear()+1,0,1);
d.tick(()=>.5); d.tick(()=>.5);
check(p.wallet===6708 && p.ledger.length===1,"monthly pay once");
CXA.desk("invest");
check(p.wallet===5708 && p.fund===1000 && CX.cash===90000,"separate accounts");
check(CXP.pilot().includes("First Officer"),"pilot profile");
check(CXP.intel().includes("Simulated")||CXP.intel().includes("SIMULATED"),"market screen");
check(CXP.engineering()&&CXP.awards()&&CXP.debrief(),"empty screens");
const a={id:9,type:TYPES[0].name,reg:"G-TEST",svc:100,cond:98,age:2,loc:"EGLF"};
CX.fleet=[a];CX.act=1;
const l={a:"EGLF",b:"EGGW",blk:50},j={id:1,i:0,ac:9,L:[l]};
CX.jobs=[j];CX.trk={off:1};
const v={lat:51,lon:0,gs:5,fuel:2500,tail:"GTEST",ias:130,vs:-700,bank:10,agl:150,g:1,alt:200};
d.sample(v,"taxi",2);d.sample(v,"air",10002);
LR={rw:"20",d:321,off:2,t:22000}; XP.last={t:22000,g:1.12};
d.sample({...v,fuel:1500,lat:51.3},"landed",22000);
d.record(j,a,l,130,true);
check(p.reports[0].score===100 && p.reports[0].fuel===1000 && p.reports[0].runway.d===321,"touchdown");
check(CXP.debrief().includes("edReplay"),"track replay");
CX.trk.record.tail="OTHER";d.record(j,a,l,120,true);
check(p.reports[0].score===null,"tail mismatch");
CX.trk=null;d.record(j,a,l,650,false);
check(a.inspect && !p.reports[0].score,"manual inspection");
CXA.desk("inspect","9"); check(!a.inspect,"clearance");
check(d.evaluate({speed:3,maxBank:45,taxi:35,unstable:4},650,1000,true).score===29,"deductions");
const before=JSON.stringify(CX);d.init();check(before===JSON.stringify(CX),"idempotent migration");
delete CX.me.record; delete CX.market2; CX.me.hrs=255;CX.log=[{ty:"Legacy",me:1}];d.init();
check(CX.me.record.grade===2 && CX.me.record.ratings[0]==="Legacy","legacy hours");
cxOffers=()=>{};
cxStart({name:"Test",start:"employee",home:"EGLF"});
check(d.sponsored() && d.payroll()===0 && CX.fleet.length===1,"employment");
CX.me.hrs=10;CXA.desk("graduate");check(!d.sponsored()&&CX.cash===90000&&!CX.fleet.length,"independence");

const opening=CX.cash;
CX.t=Date.UTC(2032,0,31,9); CX.me.record.lastPay=cxMk(CX.t);
const wallet=CX.me.record.wallet;
cxTo(Date.UTC(2032,1,1,8));
check(CX.me.record.wallet-wallet===3208 && CX.mon["2032-02"].pay===-3208,"payroll reconciliation");
check(CX.cash===opening-3208-CXB[0][2],"owner expense");
CX.fleet=[{...a,cyc:0,hrs:0,own:"own"}];CX.act=1;
CX.jobs=[{...j,by:CX.t+DAY,pay:6500,L:[{...l},{a:l.b,b:l.a,blk:40}]}];
CX.me.hrs=99.5;CX.me.record.medical=CX.me.record.check=CX.t+DAY;
cxFlown(125);
check(CX.me.record.grade===1 && CX.me.record.reports.length===1 && CX.jobs[0].i===1,"leg progression");
check(CXP.home().includes("DAILY BRIEFING"),"briefing");
check(CXP.group().includes("Special missions") && CXP.cli().includes("Commercial desk"),"dispatch summary");
for (let day=0;day<400;day++){CX.t+=DAY;CX.market2.tender=CX.t+DAY;d.tick(()=>.7);}
check(CX.market2.history.length===90 && CX.fuel<=1.5 && CX.market2.index<=1.25,"bounded simulation");
`;
new Function([setup,...modules,checks].join("\n"))();
const migration="const DESK=true;\nlet saved, previous;\nconst Neutralino={storage:{getData:async()=>saved,setData:async (key,value)=>{check(key===CXKEY+\"BeforeCareerDesk\",\"backup key\");previous=value;}}};\ncxStart({home:\"EGLF\",start:\"mid\",name:\"Existing operator\"});\ndelete CX.me.record; delete CX.market2; CX.me.hrs=651;CX.me.n=98;CX.cash=250333;\nCX.fleet.push({type:TYPES[0].name,id:991,reg:\"G-TEST\",own:\"own\",loc:\"EGLF\",cond:88,svc:101,age:4});\nsaved=JSON.stringify(CX);\nCX=null;CXLOADED=false;\ncheck(await cxLoad() && previous===saved && CX.me.record.grade===3 && CX.fleet[0].reg===\"G-TEST\" && CX.cash===250333,\"migration\");\nCXLOADED=false;CX=null;previous=null;\nNeutralino.storage.setData=async()=>{throw Error(\"No storage space\")};\ncheck(!(await cxLoad())&&!CXLOADED&&!CX,\"backup failure protects prior save\");\nsaved=\"{\";\ncheck(!(await cxLoad())&&!CXLOADED&&!CX,\"invalid input guard\");";
new Function("console", "return (async()=>{"+[setup,...modules,migration].join("\n")+"})()")({error:()=>{}})
  .then(()=>console.log("Career integration and migration checks passed."))
  .catch(e=>{console.error(e);process.exitCode=1});
