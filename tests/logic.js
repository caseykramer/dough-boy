const fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const logic=html.split('/*LOGIC-START*/')[1].split('/*LOGIC-END*/')[0];
// syntax check of whole script
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
const ctx={};vm.createContext(ctx);
vm.runInContext(logic+';this.api={analyze,setFromPct,refOptions,baseTotal,seed,sanitize,fracFlour,fmtG,fmtP,contains,get recipes(){return recipes},set recipes(v){recipes=v}}',ctx);
const A=ctx.api;let ok=true;
const t=(n,c)=>{if(!c){ok=false;console.log('FAIL',n)}else console.log('ok  ',n)};
A.recipes=A.seed();const [biga,pizza]=A.recipes;
const a=A.analyze(pizza,1);
t('total 1476',Math.abs(a.total-1476)<1e-9);
t('flour 875.48',Math.abs(a.flour-875.4821)<0.01);
t('hydration 63.3',Math.abs(a.hydration-63.28)<0.05);
// scale to 1200 g
const k=1200/a.total,b=A.analyze(pizza,k);
t('scaled total 1200',Math.abs(b.total-1200)<1e-9);
t('hydration invariant',Math.abs(b.hydration-a.hydration)<1e-9);
// biga child scale: parent biga grams*k
const g=400*k,kc=g/A.baseTotal(biga),c=A.analyze(biga,kc);
t('child total equals row grams',Math.abs(c.total-g)<1e-9);
// pct round trip: salt 25 g -> pct -> grams
const pct=25/a.flour*100;pizza.ingredients[3].grams=0;
t('setFromPct salt',A.setFromPct(pizza,3,pct)&&Math.abs(pizza.ingredients[3].grams-25)<1e-9);
// pct on flour
const before=pizza.ingredients[1].grams;const p=before/A.analyze(pizza,1).flour*100;
t('setFromPct flour',A.setFromPct(pizza,1,p)&&Math.abs(pizza.ingredients[1].grams-before)<1e-9);
// pct on ref row
const rb=400;const pr=rb/A.analyze(pizza,1).flour*100;
t('setFromPct ref',A.setFromPct(pizza,0,pr)&&Math.abs(pizza.ingredients[0].grams-400)<1e-6);
// sole flour edit refused
t('sole flour refused',A.setFromPct(biga,0,50)===false);
// cycles
t('pizza can use biga',A.refOptions(pizza).some(r=>r.id==='ex-biga'));
t('biga cannot use pizza',!A.refOptions(biga).some(r=>r.id==='ex-pizza'));
// sanitize
const s=A.sanitize({name:'x',servings:-2,ingredients:[{type:'bad',grams:'a'},{type:'ref',ref:'ex-biga',grams:5}]});
t('sanitize',s.servings===1&&s.ingredients[0].type==='other'&&s.ingredients[0].grams===0&&s.ingredients[1].ref==='ex-biga');
t('fmt',A.fmtG(1476)==='1,476'&&A.fmtG(0.55)==='0.55'&&A.fmtP(63.28)==='63.3');
process.exit(ok?0:1);
