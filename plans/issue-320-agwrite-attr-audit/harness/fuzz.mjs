// SPDX-License-Identifier: EPL-2.0
// Issue #320: generated graphs (nested blocks, defaults, ports, keys, empty values)
// in dot, xdot and json, native vs two port bundles (absolute paths). Prints the
// counts and the sources that differ from native on the head, at most 30; REG marks
// one that equalled native on the base. A json row that differs on both bundles is
// counted but not listed. `<fmt> err` counts the same for stderr.
// Exits 1 when there is a REG row, 2 when the oracle or an argument is missing or
// native rendered nothing.
// All renders share one process, unlike compare.mjs: state a render leaves behind
// could hide or cause a difference, so confirm a listed source with compare.mjs.
//   node fuzz.mjs <base.mjs> <head.mjs> <count> <seed>
import fs from 'node:fs';import {spawnSync} from 'node:child_process';
import os from 'node:os';import path from 'node:path';
import { ORACLE_DOT_BIN, defaultGvbindir } from '../../../test/corpus/oracle-paths.mjs';

const T=fs.mkdtempSync(path.join(os.tmpdir(),'fuzz320-')); process.on('exit',()=>fs.rmSync(T,{recursive:true,force:true}));
const [baseMjs,headMjs]=process.argv.slice(2); const N=+process.argv[4], seed0=+process.argv[5]||1;
if(!(Number.isInteger(N)&&N>0)){console.error('usage: node fuzz.mjs <base.mjs> <head.mjs> <count> <seed>');process.exit(2)}
for(const f of [ORACLE_DOT_BIN,`${defaultGvbindir('dot')}/config8`])if(!fs.existsSync(f)){console.error(`missing: ${f}`);process.exit(2)}
const base=await import(baseMjs), head=await import(headMjs);
let s; const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}; const pick=a=>a[Math.floor(rnd()*a.length)];
const gk=['foo','bar','label','bb','rank','_draw_','lp'], gv={foo:['""','a','<a>','b'],bar:['""','x'],label:['""','q'],bb:['""'],rank:['same','""'],_draw_:['""'],lp:['""']};
const nk={color:['""','red'],foo:['""','a','<a>'],width:['0.75','1'],label:['""','q'],xlp:['""','"1,1"'],pos:['""']};
const ek={color:['""','red'],foo:['""','a'],headport:['""','n','"n:"'],tailport:['s','""'],lp:['""','"1,1"'],label:['""','q'],pos:['""']};
const at=t=>{const ks=Object.keys(t);const n=1+Math.floor(rnd()*2);const o=[];for(let i=0;i<n;i++){const k=pick(ks);o.push(k+'='+pick(t[k]))}return '['+o.join(', ')+']'};
const node=()=>pick(['a','b','c','d','e']);
let sid=0;
const body=(d)=>{const n=1+Math.floor(rnd()*4);let o='';for(let i=0;i<n;i++){const r=rnd();
 if(r<.2)o+=`graph ${at(gv)}; `;else if(r<.32)o+=`node ${at(nk)}; `;else if(r<.42)o+=`edge ${at(ek)}; `;
 else if(r<.55)o+=`${node()} ${rnd()<.5?at(nk):''}; `;else if(r<.72){o+=`${node()} -> ${node()} ${rnd()<.4?at({...ek,key:['k','""','"%x"','<h>']}):''}; `}
 else if(d<3){const k=rnd();o+=(k<.55?'':k<.8?'subgraph s'+pick([1,2,3])+' ':'subgraph cluster'+pick([1,2])+' ')+`{ ${body(d+1)}} `}
 else o+=node()+'; '}return o};
const st={};const bad=[];
const so=(v)=>Array.isArray(v)?v.map(so):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,so(v[k])])):v;
const nj=t=>{try{return JSON.stringify(so(JSON.parse(t)))}catch{return t}};
const ce=console.error;
for(let i=0;i<N;i++){s=seed0*100003+i*7919;const src=`digraph { ${body(0)}}`;const f=`${T}/fz.gv`;fs.writeFileSync(f,src);
 for(const fmt of ['dot','xdot','json']){const n=spawnSync(ORACLE_DOT_BIN,['-T'+fmt,f],{env:{...process.env,GVBINDIR:defaultGvbindir('dot')},encoding:'utf8',timeout:20000});
  if(n.status!==0){st[fmt+' native-fail']=(st[fmt+' native-fail']||0)+1;continue}
  const errs=['',''];
  const r=[base,head].map((m,j)=>{m.agseterrf(t=>{errs[j]+=t});console.error=()=>{};try{return m.render(m.parse(src),fmt,{engine:'dot'})}catch(e){return 'T '+e.message}finally{console.error=ce}});
  const eq=r.map(x=>fmt==='json'?nj(x)===nj(n.stdout):x===n.stdout);const k=`${fmt} base ${eq[0]?'=':'x'} head ${eq[1]?'=':'x'}`;st[k]=(st[k]||0)+1;
  const ee=errs.map(t=>t===n.stderr?'=':'x');const ke=`${fmt} err base ${ee[0]} head ${ee[1]}`;st[ke]=(st[ke]||0)+1;
  if(!eq[1])bad.push({fmt,i,src,reg:eq[0]});}}
console.log(st);bad.sort((a,b)=>b.reg-a.reg||a.src.length-b.src.length);for(const b of bad.filter(b=>b.reg||b.fmt!=='json').slice(0,30))console.log(b.reg?'REG':'---',b.fmt,b.i,b.src);
if(bad.some(b=>b.reg))process.exitCode=1;else if(!Object.keys(st).some(k=>/ head /.test(k))){console.error('native rendered nothing');process.exitCode=2}
