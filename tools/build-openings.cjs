const fs=require('fs');global.window=global;require('../dist/cards-data.js');
require('os').setPriority(0,10);
const cards=CARD_DATA.cards, props=['b','a','r','n','atk','def'];
function poolId(cards){
 let h=2166136261;
 for(const c of cards)for(const x of [c.b,c.a,c.r,c.n,c.nm,c.atk,c.def,c.wm])h=Math.imul(h^(x|0),16777619);
 return h>>>0;
}
const app=fs.readFileSync(__dirname+'/../dist/app.js','utf8');
const {matchMask,compareFeedback}=Function(app.slice(app.indexOf('  function matchMask('),app.indexOf('  function strictMatchMask('))+app.slice(app.indexOf('  function compareFeedback('),app.indexOf('  function feedbackPick('))+'return {matchMask,compareFeedback}')();
const rows={},pool=cards.flatMap((c,i)=>c.wm?[i]:[]),bins=new Float64Array(1<<19),keys=[];
function score(ids,g,f){
 if(!g){const m=new Map();for(const i of ids){const t=cards[i];m.set(t[f],(m.get(t[f])||0)+t.wm)}return [0,[...m.values()].reduce((s,n)=>s+n*Math.sqrt(n),0)]}
 for(const i of ids){
  const t=cards[i],m=g?matchMask(t,g):0,k=m|((m&1?t.b:0)<<6)|((m&8?t.n:0)<<14);
  if(!bins[k])keys.push(k);
  bins[k]+=t.wm;
 }
 let a=0,b=0,c=0;
 for(const k of keys){const n=bins[k];a+=n*Math.log2(n);b+=n*Math.sqrt(n);c+=n*n;bins[k]=0}
 keys.length=0;return [a,b,c];
}
for(const [j,f] of props.entries()){
 for(const value of new Set(pool.map(i=>cards[i][f]))){
  const ids=pool.filter(i=>cards[i][f]===value),total=ids.reduce((s,i)=>s+cards[i].wm,0);
  if(ids.length<2){rows[(1<<j)+":"+value]={direct:ids[0]};continue;}
  const list=pool.map(index=>({index,s:score(ids,cards[index]),solve:cards[index][f]===value?cards[index].wm:0}));
  const h=(props.filter(x=>x!==f).reduce((s,x)=>s+score(ids,null,x)[1]/total,0)/5)**2;
  const row=rows[(1<<j)+':'+value]={h};
  for(const [k,alpha] of [1,1.5,2].entries()){
   for(const item of list)item.cost=item.s[k];
   const top=list.slice().sort(compareFeedback).slice(0,6);
   row[alpha]=[top.map(x=>x.index),(top[0].s[1]/total)**2];
  }
 }
}
console.log(poolId(cards),Object.keys(rows).length,rows['1:2']);
fs.writeFileSync(__dirname+'/../dist/openings.js','window.DECODER_OPENINGS='+JSON.stringify({id:poolId(cards),rows})+';\n');

