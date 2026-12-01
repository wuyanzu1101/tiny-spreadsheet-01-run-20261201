import f from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const VE='#VALUE!',DE='#DIV/0!',RE='#REF!',NE='#NAME?',AE='#N/A',UE='#NUM!',CE='#CIRC!',isE=v=>isS(v)&&v[0]==='#';
const isN=v=>typeof v=='number',isB=v=>typeof v=='boolean',isS=v=>typeof v=='string';
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
src=src.replaceAll('$','');
const TOK=/\s*(?:(\d+\.?\d*)|("[^"]*")|([A-Z]\d+(?::[A-Z]\d+)?)|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const ts=[];let m,i=0;
for(;m=TOK.exec(src);)ts.push(m);
const op=v=>ts[i]?.[5]===v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1)];
if(t[3]){const s=t[3].split(':'),p=at(s[0]),q=at(s[1]||s[0]);return['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],!s[1]]}
if(t[4]){const w=t[4].toUpperCase(),a=[];
if(!op('('))return['l',({'TRUE':true,'FALSE':false}[w]??NE)];
for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
const e=cmp();i++;return e};
const un=()=>op('-')?(i++,['b','*',un(),['l',-1]]):op('+')?(i++,un()):prim();
const pct=()=>{let a=un();for(;op('%');i++)a=['b','/',a,['l',100]];return a};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<><=>=');
return cmp()}
function wb(text){
const cells=[];
for(const line of text.trim().split('\n')){
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={c,r,f:ref};
if(s[0]==='=')x.a=parse(s.slice(1));
else x.v=s[0]==="'"?s.slice(1):({'TRUE':true,'FALSE':false}[s]??(isNaN(+s)||s===''?s:+s));
cells[r<<5|c]=x}
const fs=cells.filter(x=>x.a);
const names=(n,q)=>{const k=n[0];if(k==='g')q.push(n[1]);else(k==='b'?[n[2],n[3]]:k==='f'?n[2]:[]).forEach(a=>names(a,q))};
for(const f of fs){
const q=[];names(f.a,q);f.d=[];
for(const r of q)for(const g of fs)if(g.c>=r[0]&&g.c<=r[2]&&g.r>=r[1]&&g.r<=r[3])f.d.push(g)}
let ep=0;
for(const f of fs){
const st=[...f.d];ep++;
while(st.length){const w=st.pop();if(w===f){f.v=CE;break}if(w.e===ep)continue;w.e=ep;st.push(...w.d)}}
const fin=x=>Number.isFinite(x)?x:UE;
const get=(c,r)=>{
const x=cells[r<<5|c];
if(!x||!x.a)return x?.v??null;
return x.v??(x.v=ev(x.a)??0);};
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>isN(v)?v:v==null?0:isE(v)?v:isB(v)?+v:(m=>m?+m[1]/(m[2]?100:1):VE)(v.match(NT));
const S=v=>isS(v)?v:v==null?'':isB(v)?(v?'TRUE':'FALSE'):String(+v.toPrecision(15)||0);
const B=v=>isB(v)?v:isE(v)?v:v==null?false:isN(v)?v!==0:({'TRUE':true,'FALSE':false}[v.toUpperCase()]??VE);
const rk=v=>isN(v)?0:isS(v)?1:2;
const z=v=>isN(v)?0:isS(v)?'':false;
const ord=(a,b)=>{
a===null&&(a=z(b));b===null&&(b=z(a));
const d=rk(a)-rk(b);
if(d)return d<0?-1:1;
if(rk(a)===1){a=a.toLowerCase();b=b.toLowerCase()}
return a<b?-1:a>b?1:0};
const rc=n=>n[0]==='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const n of a){const q=rc(n);for(const v of q?all(q):[N(ev(n))]){if(isE(v))return v;if(isN(v))o.push(v)}}return o};
const look=(v,l,t)=>{let f=-1;const R=rk(v);for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==R)continue;const o=ord(x,v);if(t===0&&o===0)return k;if(t){if(t===1?o<=0:o>=0)f=k;else break}}return f};
const WN=x=>(v=>isE(v)?v:Math.trunc(v))(N(ev(x)));
const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
const side=(a,l)=>{if(!cnt(a,1,2))return VE;const t=S(ev(a[0]));if(isE(t))return t;const n=a[1]?WN(a[1]):1;if(isE(n))return n;if(n<0)return VE;return l?t.slice(0,n):n===0?'':t.slice(-n)};
const part=(a,k)=>{if(!cnt(a,1,1))return VE;let n=N(ev(a[0]));if(isE(n))return n;if((n=Math.floor(n))<61||n>2958465)return UE;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
const ag=(a,g)=>{const x=nums(a);return isE(x)?x:g(x)};
const F={
SUM:a=>ag(a,x=>fin(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>ag(a,x=>x.length?fin(x.reduce((s,y)=>s+y,0)/x.length):DE),
MIN:a=>ag(a,x=>x.length?Math.min(...x):0),
MAX:a=>ag(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of all(q))if(isN(v))n++}else{const v=ev(x);n+=isN(v)||isB(v)||isS(v)&&!isE(N(v))?1:0}}return n},
IF:a=>{if(!cnt(a,2,3))return VE;const c=B(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>{if(!cnt(a,3,4))return VE;let v=ev(a[0]);if(v===null)v=AE;if(isE(v))return v;const q=rc(a[1]);if(!q)return VE;const c=WN(a[2]);if(isE(c))return c;const p=a[3]?B(ev(a[3])):true;if(isE(p))return p;const k=c<1?-2:c>q[2]-q[0]+1?-3:look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?[AE,VE,RE][-k-1]:get(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(!cnt(a,2,3))return VE;const q=rc(a[0]);if(!q)return VE;let r=WN(a[1]);if(isE(r))return r;let c=1;if(a[2]){c=WN(a[2]);if(isE(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}return r<1||c<1?VE:r>q[3]-q[1]+1||c>q[2]-q[0]+1?RE:get(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!cnt(a,2,3))return VE;let v=ev(a[0]);if(v===null)v=AE;if(isE(v))return v;const q=rc(a[1]);if(!q)return VE;let t=a[2]?WN(a[2]):1;if(isE(t))return t;t=Math.sign(t);const k=q[1]!==q[3]&&q[0]!==q[2]?-1:look(v,all(q),t);return k<0?AE:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?all(q):[ev(x)]){const t=S(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))return VE;const t=S(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(!cnt(a,3,3))return VE;const p=a.map(WN);if(p.some(isE))return p.find(isE);const[y,m,d]=p;if(y<1900||y>9999)return UE;return(s=>s<61||s>2958465?UE:s)(Date.UTC(y,m-1,d)/864e5+25569)},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function bin(op,a,b){
if(op==='&'){const s=S(a),t=S(b);return isE(s)?s:isE(t)?t:s+t}
if('=<>'.includes(op[0])){if(isE(a)||isE(b))return isE(a)?a:b;const o=ord(a,b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
const x=N(a);if(isE(x))return x;
const y=N(b);if(isE(y))return y;
const R={'+':fin(x+y),'-':fin(x-y),'*':fin(x*y),'/':y===0?DE:fin(x/y)}[op];
if(R!==undefined)return R;
return x===0&&y===0?UE:x===0&&y<0?DE:(p=>p!==p?UE:fin(p))(Math.pow(x,y))}
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1][0],n[1][1]):VE;
if(k==='f')return(F[n[1]]||(()=>NE))(n[2]);
return bin(n[1],ev(n[2]),ev(n[3]))}
const fmt=v=>isE(v)?v:isS(v)?JSON.stringify(v):isB(v)?(v?'TRUE':'FALSE'):String(v||0);
return fs.map(x=>x.f+'\t'+fmt(get(x.c,x.r))+'\n').join('')}
for(const id of f.readdirSync(I)){const o=O+'/'+id,p=I+'/'+id;f.mkdirSync(o,{recursive:true});f.writeFileSync(o+'/values.txt',wb(f.readFileSync(p+'/workbook.txt')+''))}
