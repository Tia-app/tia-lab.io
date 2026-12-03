(function(g){
const P=[];{const s=new Uint8Array(31700);for(let i=2;i<31700;i++)if(!s[i]){P.push(i);for(let j=i*i;j<31700;j+=i)s[j]=1}}
const isP=n=>{if(n<2)return false;for(const p of P){if(p*p>n)return true;if(n%p===0)return n===p}return true};
const mp=(b,e,m)=>{let r=1n;b%=m;while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n}return r};
const BS=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n];
const bp=n=>{if(n<2n)return false;for(const p of BS){if(n===p)return true;if(n%p===0n)return false}let d=n-1n,s=0;while(!(d&1n)){d>>=1n;s++}
for(const a of BS){let x=mp(a,d,n);if(x===1n||x===n-1n)continue;let ok=false;for(let i=1;i<s;i++){x=x*x%n;if(x===n-1n){ok=true;break}}if(!ok)return false}return true};
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b]}return a};
let it=0;
const rho=n=>{if(n%2n===0n)return 2n;for(let c=1n;;c++){let x=2n,y=2n,d=1n;const f=v=>(v*v+c)%n;while(d===1n){if(++it>3e6)throw Error("HARD");x=f(x);y=f(f(y));d=gcd(x>y?x-y:y-x,n)}if(d!==n)return d}};
const fr=(n,o)=>{if(n<2n)return;for(const p of [2n,3n,5n,7n,11n,13n,17n,19n,23n]){while(n%p===0n){o.push(p);n/=p}}if(n===1n)return;if(n<1000000n*1000000n&&n<(1n<<52n)){let m=Number(n);for(let p=29;p*p<=m;p+=2)while(m%p===0){o.push(BigInt(p));m/=p}if(m>1)o.push(BigInt(m));return}
if(bp(n)){o.push(n);return}const d=rho(n);fr(d,o);fr(n/d,o)};
const fac=n=>{it=0;const o=[];fr(n,o);return o.sort((a,b)=>a<b?-1:a>b?1:0)};
async function cnt(N,prog,stop){const r=Math.floor(Math.sqrt(N)),sp=[];{const s=new Uint8Array(r+2);for(let i=2;i<=r;i++)if(!s[i]){sp.push(i);for(let j=i*i;j<=r;j+=i)s[j]=1}}
let c=N>=2?1:0;const SZ=1<<20;for(let lo=3;lo<=N;lo+=2*SZ){const hi=Math.min(N,lo+2*SZ-2),m=((hi-lo)>>1)+1,b=new Uint8Array(m);
for(const p of sp){if(p===2)continue;if(p*p>hi)break;let s=Math.max(p*p,Math.ceil(lo/p)*p);if(s%2===0)s+=p;for(let j=(s-lo)>>1;j<m;j+=p)b[j]=1}
for(let i=0;i<m;i++)if(!b[i])c++;if(stop&&stop.v)return null;prog&&prog(Math.min(1,lo/N));await new Promise(r=>setTimeout(r))}return c}
const nOf=(x,y)=>{const k=Math.max(Math.abs(x),Math.abs(y));if(!k)return 1;const m=(2*k+1)**2;if(x===k&&y>-k)return m-8*k+(y+k);if(y===k)return m-6*k+(k-x);if(x===-k)return m-4*k+(k-y);return m-2*k+(x+k)};
const inv=n=>{if(n<2)return[0,0];const k=Math.ceil((Math.sqrt(n)-1)/2),t=(2*k+1)**2-n;if(t<=2*k)return[k-t,-k];if(t<=4*k)return[-k,t-3*k];if(t<=6*k)return[t-5*k,k];return[k,7*k-t]};
/* ---- مفسر عبارت‌های ریاضی (بدون eval): تقدم درست -x^2 = -(x^2)، ضرب ضمنی (2x, 3(x+1), 2sin(x))، توان راست‌شرکت‌پذیر ---- */
const FN={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,exp:Math.exp,ln:Math.log,log:Math.log10,log10:Math.log10,log2:Math.log2,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,floor:Math.floor,ceil:Math.ceil,round:Math.round,sign:Math.sign,sec:u=>1/Math.cos(u),csc:u=>1/Math.sin(u),cot:u=>1/Math.tan(u)};
const FN2={min:Math.min,max:Math.max,pow:Math.pow,atan2:Math.atan2,mod:(a,b)=>((a%b)+b)%b};
const CONST={pi:Math.PI,e:Math.E,tau:2*Math.PI,phi:(1+Math.sqrt(5))/2};
const compile=src=>{
let s=String(src).replace(/[۰-۹]/g,d=>d.charCodeAt(0)-1776).replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[٫،]/g,".").replace(/π/g,"pi").replace(/√/g,"sqrt").replace(/[×·]/g,"*").replace(/÷/g,"/").replace(/[−–—]/g,"-").replace(/\*\*/g,"^").toLowerCase();
const tk=[];let i=0;const bad=()=>{throw Error("عبارت نامعتبر است")};
while(i<s.length){const c=s[i];if(/\s/.test(c)){i++;continue}
if(/[0-9.]/.test(c)){const m=/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+(?![a-z]))?/.exec(s.slice(i));if(!m)bad();tk.push({t:"n",v:parseFloat(m[0])});i+=m[0].length;continue}
if(/[a-z]/.test(c)){const m=/^[a-z][a-z0-9]*/.exec(s.slice(i))[0];tk.push({t:"i",v:m});i+=m.length;continue}
if("+-*/^(),%".includes(c)){tk.push({t:c});i++;continue}
if(c==="|"){tk.push({t:"|"});i++;continue}bad()}
let p=0;const pk=()=>tk[p],nx=()=>tk[p++],isT=x=>pk()&&pk().t===x;
const startsFactor=()=>{const k=pk();return k&&(k.t==="n"||k.t==="i"||k.t==="(")};
/* حروف چسبیده مثل "xsin(x)" یا "2xy" به شناسه‌های شناخته‌شده شکسته می‌شوند */
const split=name=>{if(name==="x"||CONST[name]!==undefined||FN[name]||FN2[name])return[name];const o=[];let r=name;while(r){let h=null;for(const k of [...Object.keys(FN),...Object.keys(FN2),...Object.keys(CONST),"x"].sort((a,b)=>b.length-a.length)){if(r.startsWith(k)){h=k;break}}if(!h)bad();o.push(h);r=r.slice(h.length)}return o};
const ex=[];tk.forEach(k=>{if(k.t==="i"){split(k.v).forEach(v=>ex.push({t:"i",v}))}else ex.push(k)});tk.length=0;tk.push(...ex);
const expr=()=>{let l=term();while(isT("+")||isT("-")){const o=nx().t,r=term(),a=l;l=o==="+"?(x=>a(x)+r(x)):(x=>a(x)-r(x))}return l};
const term=()=>{let l=unary();for(;;){if(isT("*")||isT("/")||isT("%")){const o=nx().t,r=unary(),a=l;l=o==="*"?(x=>a(x)*r(x)):o==="/"?(x=>a(x)/r(x)):(x=>a(x)%r(x))}else if(startsFactor()){const r=unary(),a=l;l=x=>a(x)*r(x)}else return l}};
const unary=()=>{if(isT("-")){nx();const a=unary();return x=>-a(x)}if(isT("+")){nx();return unary()}return power()};
const power=()=>{const b=postfix();if(isT("^")){nx();const e=unary(),a=b;return x=>Math.pow(a(x),e(x))}return b};
const postfix=()=>{let a=atom();while(isT("(")&&a.callable===undefined&&false){}return a};
const atom=()=>{const k=nx();if(!k)bad();
if(k.t==="n"){const v=k.v;return()=>v}
if(k.t==="("){const e=expr();if(!isT(")"))bad();nx();return e}
if(k.t==="|"){const e=expr();if(!isT("|"))bad();nx();return x=>Math.abs(e(x))}
if(k.t==="i"){const n=k.v;
if(n==="x")return x=>x;
if(CONST[n]!==undefined){const v=CONST[n];return()=>v}
if(FN[n]){const f=FN[n];let a;if(isT("(")){nx();a=expr();if(!isT(")"))bad();nx()}else{a=power()}/* sin x^2 → sin(x^2) */return x=>f(a(x))}
if(FN2[n]){const f=FN2[n];if(!isT("("))bad();nx();const a=expr();if(!isT(","))bad();nx();const b=expr();if(!isT(")"))bad();nx();return x=>f(a(x),b(x))}
bad()}
bad()};
if(!tk.length)bad();const f=expr();if(p<tk.length)bad();return x=>{const v=f(x);return v};
};
/* غربال ساده تا n (n ≤ حدود ۲۰ میلیون): ۱ = اول */
const flags=n=>{const s=new Uint8Array(n+1);s.fill(1);s[0]=0;if(n>=1)s[1]=0;for(let i=2;i*i<=n;i++)if(s[i])for(let j=i*i;j<=n;j+=i)s[j]=0;return s};
const T={P,isP,bp,fac,cnt,nOf,inv,compile,flags};
if(typeof module!=="undefined")module.exports=T;else g.TM=T})(this);
