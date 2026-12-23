// Optional local checks. Run node Verify.cjs with Node 18+.
// Parses the ladder CSV for GX Works3. No PLC or network access.
const fs=require('fs'),assert=require('node:assert/strict'),full=true
const lines=[]
const rows=fs.readFileSync(__dirname+'/ProgPou.csv','utf16le').trim().split(/\r?\n/).slice(3)
for(const row of rows){
  const [step,statement,op,arg]=row.split('\t').map(x=>x.slice(1,-1))
  if(statement)lines.push(statement)
  else if(op)lines.push(op+(arg?' '+arg:''))
  else if(arg)lines[lines.length-1]+=' '+arg
}
assert.equal(lines.join('\n'),fs.readFileSync(__dirname+'/Ladder.txt','utf8').trimEnd().replaceAll('\r',''))
console.log('PASS  R00 import matches Ladder.txt')
const log=[],check=s=>{log.push('PASS  '+s);console.log(log.at(-1))}
function model(){
const d={D100:0,SM400:1,SM402:1},t={},prev={}
const val=x=>x.startsWith('K')?+x.slice(1):x.startsWith('H')?parseInt(x.slice(1),16):d[x]||0
function scan(ms=1,keys=''){
for(let i=1;i<4;i++)d['X'+i]=+keys.includes(String(i))
let acc=false
for(let l of lines){
if(l.startsWith('*'))continue
let [o,a,b,c]=l.split(' '),v=val(a||''),w=val(b||''),m=(o==='ANI'?'ANDI':o).match(/^(LD|AND|OR)(.*)$/)
if(m){let z={'':!!v,I:!v,P:v&&!prev[a],'=':v===w,'>':v>w,'<':v<w,'>=':v>=w,'<=':v<=w}[m[2]]
assert.notEqual(z,undefined,l);acc=m[1]==='LD'?z:m[1]==='AND'?acc&&z:acc||z;continue}
if(o==='OUT')d[a]=+acc
else if(o==='OUTH'){t[a]=acc?(t[a]===undefined?0:Math.min(w,t[a]+ms)):undefined;d[a]=+(t[a]===w)}
else if(acc)switch(o){
case 'MOV':d[b]=a.startsWith('T')?t[a]:v;break
case 'FMOV':for(let j=0;j<val(c);j++)d['D'+(+b.slice(1)+j)]=v;break
case 'RST':d[a]=0;break
case 'INC':d[a]=v+1;break
case '+':case 'D+':d[c]=v+w;break
case '-':d[c]=v-w;break
case 'D/':d[c]=Math.floor(v/w);d['D'+(+c.slice(1)+2)]=v%w;break
case 'END':break
default:throw Error(l)
}
}
Object.assign(prev,d);d.SM402=0;return d.D0}
scan();return {scan,d}}
function smoke(){
const {scan:s,d}=model()
assert.equal(s(1,'2'),2);assert.ok(d.D102>=2000&&d.D102<=6000);assert.equal(s(d.D102-1),2);assert.equal(s(),3);assert.equal(d.M10,1);assert.equal(s(237,'1'),4);s();assert.equal(d.D104,237);assert.equal(d.M10,0);check('Home > Wait > GO > Result, captured 237 ms survives timer reset')
assert.equal(s(1,'12'),5);assert.equal(s(100,'12'),5);s();s(1,'2');assert.equal(s(d.D102,'1'),5);assert.equal(d.D107,2);assert.equal(d.D110,full?1:0);check('Held X1, held X2 and false start at wait expiry')
s();s(1,'2');s(d.D102);assert.equal(s(5000,'1'),6);assert.equal(s(1,'3'),1);assert.equal(d.D107,0);check('Timeout priority at 5000 ms and X3 reset')
}
const ratings=['LIGHTNING','ELITE','EXCELLENT','NORMAL','NEEDS PRACTICE','SLOW RESPONSE'],slogans=['Faster than thought.','Precision meets instinct.','Speed is your advantage.','Find your next gear.','Train your instincts.','Every attempt makes you better.']
;smoke()
let {scan:s,d}=model(),delays=[]
function play(n){
s();assert.equal(s(1,'2'),2);delays.push(d.D102);assert.equal(s(d.D102),3);assert.equal(s(n,'1'),4);assert.equal(d.D104,n)}
for(let n of [245,211,264,231,234])play(n)
assert.deepEqual([d.D130,d.D131,d.D132,d.D133,d.D134],[245,211,264,231,234])
assert.deepEqual([d.D120,d.D124,d.D112,d.D113,d.D105,d.D116],[1185,237,211,264,211,0]);assert.equal(s(1,'2'),7)
check('All seven screen IDs, five stored scores, total 1185, mean 237, best 211, worst 264')
assert.equal(new Set(delays).size,5);check('Five distinct delays within 2 to 6 s in test run')
play(400);assert.deepEqual([d.D110,d.D105,d.D116,d.D114],[1,211,0,6]);play(399);assert.deepEqual([d.D114,d.D116],[5,1]);check('Restart preserves PB, comparison uses prior valid score')
for(let [i,arr] of [[0,149],[150,199],[200,249],[250,299],[300,399],[400,4999]].entries()){
for(let n of arr){s();s(1,'3');play(n);assert.equal(d.D114,i+1);assert.equal(d.D105,n);let out='';for(let k=200;k<208;k++){let a=d['D'+k];out+=String.fromCharCode(a&255,a>>8)}assert.equal(out.trim(),ratings[i])}}
check('Six rating boundaries, zero result, 4999 ms and ASCII rating')
s();s(1,'3');for(let n of [4999,4999,4999,4998,4998])play(n);assert.equal(d.D124,4999);assert.equal(d.D120,24993)
s();s(1,'123');assert.deepEqual([d.D0,d.D110,d.D105,d.D106,d.D120,d.D134],[1,0,0,0,0,0]);check('High total, rounding and simultaneous X3 priority')

{
const {scan:s,d}=model()
function touch(i,ms=1){d["M10"+i]=1;const state=s(ms);assert.equal(d["M10"+i],0);return state}
assert.equal(touch(2),2);assert.equal(touch(1),5);assert.equal(d.D110,0)
assert.equal(touch(2),2);s(d.D102);assert.equal(s(5000),6)
for (let time of [270,199,440,321,220]){
 assert.equal(touch(2),2);assert.equal(s(d.D102),3);assert.equal(touch(1,time),4);assert.equal(d.D104,time)
}
assert.equal(touch(2),7);assert.equal(d.D124,290);assert.equal(d.D105,199);assert.equal(touch(2),2);assert.equal(touch(3),1);assert.equal(d.D106,0)
check('GOT request bits M101/M102/M103, clear after use, false start, timeout, five scores, report, restart, reset')
}
