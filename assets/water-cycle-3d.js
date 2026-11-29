(function(){
"use strict";
const NASA_TEXTURE="https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/january/world.200401.3x5400x2700.jpg";
const NASA_PAGE="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/";
let active=null;
const phases={
 all:{title:"چرخه کامل آب",text:"آب از سطح دریاها تبخیر می‌شود، در جو سرد می‌شود، به شکل ابر درمی‌آید و دوباره به زمین بازمی‌گردد."},
 evap:{title:"تبخیر",text:"انرژی خورشید آب سطح اقیانوس‌ها و خشکی‌های مرطوب را به بخار تبدیل می‌کند. بخار آب بالا می‌رود."},
 cond:{title:"تراکم و تشکیل ابر",text:"با بالا رفتن هوا، دما کاهش می‌یابد. بخار آب روی ذرات ریز هوا متراکم می‌شود و قطرات کوچک ابر را می‌سازد."},
 rain:{title:"بارش",text:"قطرات ابر با برخورد و به‌هم‌پیوستن بزرگ‌تر می‌شوند و سرانجام به شکل باران یا برف فرود می‌آیند."},
 flow:{title:"رواناب و نفوذ",text:"بخشی از آب روی زمین به جویبار و رودخانه می‌پیوندد؛ بخشی دیگر در خاک نفوذ می‌کند و به آب زیرزمینی می‌رسد."}
};
function addStyle(){
 if(document.getElementById("wc-style"))return;
 const s=document.createElement("style");s.id="wc-style";
 s.textContent=[
 "#water-cycle-app{color:#eaf2ff;font-family:inherit}",
 ".wc-shell{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:14px}",
 ".wc-stage{position:relative;min-height:440px;border:1px solid #263c5b;border-radius:16px;overflow:hidden;background:radial-gradient(ellipse at 50% 48%,#102e4b 0,#071321 65%,#040914 100%)}",
 ".wc-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}",
 ".wc-hud{position:absolute;top:13px;right:14px;left:14px;display:flex;justify-content:space-between;gap:10px;pointer-events:none}",
 ".wc-pill{padding:7px 10px;border:1px solid #ffffff20;border-radius:30px;background:#071321b8;color:#d6e8ff;font-size:10px;backdrop-filter:blur(8px)}",
 ".wc-hint{position:absolute;bottom:12px;left:14px;color:#b6cbe2;background:#071321a8;padding:6px 9px;border-radius:8px;font-size:9px;pointer-events:none}",
 ".wc-panel{border:1px solid #263c5b;border-radius:16px;background:linear-gradient(155deg,#13243a,#0b1524);padding:15px;display:flex;flex-direction:column;gap:12px}",
 ".wc-panel h3{font-size:16px;margin:0;color:#f2f7ff}.wc-panel p{font-size:11px;line-height:2;color:#afc2dc;margin:0}",
 ".wc-kicker{font-size:9px;color:#73d7e8;letter-spacing:.4px}.wc-phase-list{display:grid;grid-template-columns:1fr 1fr;gap:7px}",
 ".wc-phase{border:1px solid #2b405e;background:#101d30;color:#b9cce4;border-radius:9px;padding:9px 7px;font:inherit;font-size:10px;cursor:pointer}",
 ".wc-phase[aria-pressed=true]{border-color:#54cde1;background:#123447;color:#eaffff;box-shadow:inset 0 0 0 1px #54cde155}",
 ".wc-controls{display:flex;gap:7px;flex-wrap:wrap}.wc-btn{border:1px solid #344c6d;border-radius:9px;background:#172a42;color:#e6f2ff;padding:9px 12px;font:inherit;font-size:10px;cursor:pointer}",
 ".wc-btn.primary{background:linear-gradient(110deg,#167d9b,#2865a5);border-color:#3a9fbb}.wc-speed{display:flex;flex-direction:column;gap:6px;font-size:10px;color:#b6cbe2}",
 ".wc-speed input{width:100%;accent-color:#54cde1}.wc-stats{display:grid;grid-template-columns:1fr 1fr;gap:7px}",
 ".wc-stat{border:1px solid #263c5b;border-radius:9px;padding:9px;background:#0b1828}.wc-stat b{display:block;color:#8ee3ee;font-size:14px}.wc-stat span{font-size:9px;color:#8fa8c4}",
 ".wc-credit{font-size:8px;color:#7890ac;line-height:1.8}.wc-credit a{color:#8ed8e8;text-decoration:none}",
 ".wc-note{border-right:2px solid #55cde0;padding:7px 9px;background:#0c2634;color:#9ed9e8;font-size:9px;line-height:1.9;border-radius:5px}",
 "@media(max-width:850px){.wc-shell{grid-template-columns:1fr}.wc-stage{min-height:390px}.wc-panel{display:grid;grid-template-columns:1fr 1fr}.wc-description,.wc-credit,.wc-note{grid-column:1/-1}}",
 "@media(max-width:520px){.wc-stage{min-height:330px}.wc-panel{display:flex}.wc-hud{top:9px;right:9px;left:9px}.wc-pill{font-size:8px;padding:6px 8px}}"
 ].join("");
 document.head.appendChild(s);
}
function fallbackTexture(THREE){
 const c=document.createElement("canvas");c.width=1024;c.height=512;const x=c.getContext("2d");
 const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,"#173d58");g.addColorStop(.5,"#176b8a");g.addColorStop(1,"#14364c");x.fillStyle=g;x.fillRect(0,0,1024,512);
 x.fillStyle="#63845d";
 const shapes=[[[120,90],[190,65],[245,105],[230,160],[185,185],[150,145]],[[260,205],[300,235],[285,330],[245,390],[220,315]],[[450,100],[540,75],[600,120],[575,175],[520,190],[480,150]],[[500,210],[570,225],[590,320],[545,410],[500,330]],[[600,130],[720,100],[820,150],[850,210],[770,250],[700,205]],[[820,280],[900,290],[930,350],[880,385],[835,350]]];
 shapes.forEach(p=>{x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.closePath();x.fill()});
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
function cloudTexture(THREE){
 const c=document.createElement("canvas");c.width=1024;c.height=512;const x=c.getContext("2d");
 for(let i=0;i<650;i++){const px=Math.random()*1024,py=Math.random()*512,rx=8+Math.random()*32,ry=4+Math.random()*15;x.fillStyle="rgba(238,247,255,"+(0.025+Math.random()*.07)+")";x.beginPath();x.ellipse(px,py,rx,ry,Math.random()*.5,0,Math.PI*2);x.fill()}
 return new THREE.CanvasTexture(c);
}
function makeScene(root){
 const THREE=window.THREE;if(!THREE){root.innerHTML='<div class="wc-note">کتابخانه سه‌بعدی بارگذاری نشد. اتصال اینترنت را بررسی و صفحه را تازه‌سازی کن.</div>';return null}
 const stage=root.querySelector("#wc-stage"),scene=new THREE.Scene();scene.background=new THREE.Color(0x050c18);
 const camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(0,.15,8.6);
 let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"})}catch(e){stage.innerHTML='<div class="wc-note">مرورگر یا دستگاه امکان اجرای گرافیک سه‌بعدی را فراهم نکرد. با مرورگر دیگری امتحان کن.</div>';return null}
 renderer.setPixelRatio(Math.min(1.7,window.devicePixelRatio||1));renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.94;stage.appendChild(renderer.domElement);
 scene.add(new THREE.AmbientLight(0x8da9c8,.62));
 const sun=new THREE.DirectionalLight(0xffedce,1.65);sun.position.set(-5,3,6);scene.add(sun);
 const fill=new THREE.DirectionalLight(0x397ba9,.42);fill.position.set(4,-2,-4);scene.add(fill);
 const starsGeo=new THREE.BufferGeometry(),starPos=[];
 for(let i=0;i<850;i++){const v=new THREE.Vector3((Math.random()-.5)*35,(Math.random()-.5)*20,(Math.random()-.5)*24-5);starPos.push(v.x,v.y,v.z)}
 starsGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
 const stars=new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0xb9d7f4,size:.018,transparent:true,opacity:.7}));scene.add(stars);
 const globe=new THREE.Group();scene.add(globe);
 const earthMat=new THREE.MeshStandardMaterial({map:fallbackTexture(THREE),roughness:.92,metalness:0});
 const earth=new THREE.Mesh(new THREE.SphereGeometry(2.28,112,80),earthMat);globe.add(earth);
 const loader=new THREE.TextureLoader();loader.setCrossOrigin("anonymous");
 loader.load(NASA_TEXTURE,function(t){t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());earthMat.map=t;earthMat.needsUpdate=true;root.querySelector("#wc-source-state").textContent="تصویر ماهواره‌ای NASA بارگذاری شد"},undefined,function(){root.querySelector("#wc-source-state").textContent="تصویر جایگزین فعال است؛ دریافت تصویر NASA ممکن نشد"});
 const cloudMat=new THREE.MeshStandardMaterial({map:cloudTexture(THREE),transparent:true,opacity:.42,depthWrite:false,roughness:1});
 const clouds=new THREE.Mesh(new THREE.SphereGeometry(2.325,96,64),cloudMat);globe.add(clouds);
 const atmo=new THREE.Mesh(new THREE.SphereGeometry(2.42,80,56),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,depthWrite:false,vertexShader:"varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",fragmentShader:"varying vec3 vN;void main(){float f=pow(1.0-max(0.0,dot(normalize(vN),vec3(0.0,0.0,1.0))),2.6);gl_FragColor=vec4(0.22,0.58,0.88,1.0)*f*0.48;}"}));globe.add(atmo);
 const rainCount=520,rainPositions=new Float32Array(rainCount*6),rainVelocity=[];
 for(let i=0;i<rainCount;i++){const x=(Math.random()-.5)*1.45,z=.6+(Math.random()-.5)*.9,y=2.45+Math.random()*1.25;rainPositions.set([x,y,z,x-.018,y-.12,z],i*6);rainVelocity.push(.7+Math.random()*.9)}
 const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute("position",new THREE.BufferAttribute(rainPositions,3));
 const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0x9cecff,transparent:true,opacity:.85}));globe.add(rain);
 const vaporCount=230,vaporPositions=new Float32Array(vaporCount*3),vaporVelocity=[];
 for(let i=0;i<vaporCount;i++){vaporPositions[i*3]=-1.15+(Math.random()-.5)*.9;vaporPositions[i*3+1]=-1.55+Math.random()*.8;vaporPositions[i*3+2]=1.05+(Math.random()-.5)*.5;vaporVelocity.push(.18+Math.random()*.34)}
 const vaporGeo=new THREE.BufferGeometry();vaporGeo.setAttribute("position",new THREE.BufferAttribute(vaporPositions,3));
 const vapor=new THREE.Points(vaporGeo,new THREE.PointsMaterial({color:0x8be9ff,size:.045,transparent:true,opacity:.9,depthWrite:false}));globe.add(vapor);
 const riverPts=[new THREE.Vector3(.65,-1.5,1.55),new THREE.Vector3(.48,-1.25,1.82),new THREE.Vector3(.2,-1.05,2.0),new THREE.Vector3(-.05,-.82,2.12),new THREE.Vector3(-.32,-.58,2.15)];
 const river=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(riverPts),48,.018,7,false),new THREE.MeshBasicMaterial({color:0x45c9f0,transparent:true,opacity:.95}));globe.add(river);
 const cloudPatch=new THREE.Group();globe.add(cloudPatch);
 for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.22+Math.random()*.16,16,12),new THREE.MeshStandardMaterial({color:0xbac9d7,transparent:true,opacity:.78,roughness:1}));m.position.set(.35+(Math.random()-.5)*.8,2.62+Math.random()*.16,.72+(Math.random()-.5)*.35);m.scale.y=.55;cloudPatch.add(m)}
 const state={phase:"all",playing:true,speed:1,zoom:false,drag:false,lastX:0,lastY:0,elapsed:0,phaseTime:0,disposed:false};
 function resize(){const w=Math.max(320,stage.clientWidth),h=Math.max(300,stage.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();
 function setPhase(p){state.phase=p;state.phaseTime=0;if(p==="all")autoPhase="evap";else autoPhase=p;root.querySelectorAll("[data-wc-phase]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.wcPhase===p)));root.querySelector("#wc-title").textContent=phases[p].title;root.querySelector("#wc-description").textContent=phases[p].text}
 let autoPhase="evap";const clock=new THREE.Clock();
 function animate(){
  if(state.disposed)return;state.raf=requestAnimationFrame(animate);const dt=Math.min(.04,clock.getDelta())*state.speed;
  if(state.playing){state.elapsed+=dt;state.phaseTime+=dt;if(state.phase==="all"&&state.phaseTime>6){state.phaseTime=0;const seq=["evap","cond","rain","flow"];autoPhase=seq[(seq.indexOf(autoPhase)+1)%seq.length];root.querySelector("#wc-title").textContent=phases[autoPhase].title;root.querySelector("#wc-description").textContent=phases[autoPhase].text}}
  globe.rotation.y+=dt*.035;clouds.rotation.y+=dt*.052;clouds.rotation.x=Math.sin(state.elapsed*.12)*.018;stars.rotation.y+=dt*.002;
  const phase=state.phase==="all"?autoPhase:state.phase,rainOn=phase==="rain",vaporOn=phase==="evap",cloudOn=phase==="cond",flowOn=phase==="flow";
  rain.visible=rainOn;cloudPatch.visible=rainOn||cloudOn;vapor.visible=vaporOn;river.visible=flowOn;cloudMat.opacity=cloudOn ? .68 : rainOn ? .62 : .34;
  const rp=rainGeo.attributes.position.array;
  for(let i=0;i<rainCount;i++){const k=i*6;rp[k+1]-=rainVelocity[i]*dt;rp[k+4]-=rainVelocity[i]*dt;if(rp[k+1]<2.08){const x=(Math.random()-.5)*1.45,z=.6+(Math.random()-.5)*.9,y=2.9+Math.random()*.8;rp[k]=x;rp[k+1]=y;rp[k+2]=z;rp[k+3]=x-.018;rp[k+4]=y-.12;rp[k+5]=z}}
  rainGeo.attributes.position.needsUpdate=true;
  const vp=vaporGeo.attributes.position.array;
  for(let i=0;i<vaporCount;i++){const k=i*3;vp[k+1]+=vaporVelocity[i]*dt;if(vp[k+1]>2.5){vp[k+1]=-1.6;vp[k]=-1.15+(Math.random()-.5)*.9;vp[k+2]=1.05+(Math.random()-.5)*.5}}
  vaporGeo.attributes.position.needsUpdate=true;camera.position.z+=((state.zoom?6.3:8.6)-camera.position.z)*.035;renderer.render(scene,camera);
 }
 animate();const el=renderer.domElement;
 el.addEventListener("pointerdown",e=>{state.drag=true;state.lastX=e.clientX;state.lastY=e.clientY;el.setPointerCapture(e.pointerId)});
 el.addEventListener("pointermove",e=>{if(!state.drag)return;globe.rotation.y+=(e.clientX-state.lastX)*.005;globe.rotation.x+=(e.clientY-state.lastY)*.005;state.lastX=e.clientX;state.lastY=e.clientY});
 el.addEventListener("pointerup",()=>state.drag=false);el.addEventListener("pointercancel",()=>state.drag=false);
 el.addEventListener("wheel",e=>{e.preventDefault();state.zoom=e.deltaY<0},{passive:false});
 return {state,setPhase,reset(){state.zoom=false;globe.rotation.set(0,0,0);},dispose(){state.disposed=true;cancelAnimationFrame(state.raf);ro.disconnect();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});renderer.dispose();renderer.domElement.remove();}};
}
function mount(host){
 if(!host||host.dataset.wcMounted==="1")return;if(active){active.dispose();active=null}host.dataset.wcMounted="1";addStyle();
 host.innerHTML=[
 '<div class="wc-shell"><div class="wc-stage" id="wc-stage">',
 '<div class="wc-hud"><span class="wc-pill">مدل سه‌بعدی چرخه آب</span><span class="wc-pill" id="wc-source-state">در حال دریافت تصویر ماهواره‌ای…</span></div>',
 '<div class="wc-hint">برای چرخاندن زمین، بکش؛ برای بزرگ‌نمایی، از چرخ ماوس استفاده کن</div></div>',
 '<aside class="wc-panel"><div><div class="wc-kicker">WATER CYCLE SIMULATOR</div><h3 id="wc-title">چرخه کامل آب</h3></div>',
 '<p class="wc-description" id="wc-description">'+phases.all.text+'</p>',
 '<div class="wc-phase-list"><button type="button" class="wc-phase" data-wc-phase="all" aria-pressed="true">چرخه کامل</button><button type="button" class="wc-phase" data-wc-phase="evap" aria-pressed="false">تبخیر</button><button type="button" class="wc-phase" data-wc-phase="cond" aria-pressed="false">تراکم ابر</button><button type="button" class="wc-phase" data-wc-phase="rain" aria-pressed="false">بارش</button><button type="button" class="wc-phase" data-wc-phase="flow" aria-pressed="false">رواناب</button></div>',
 '<div class="wc-controls"><button type="button" class="wc-btn primary" id="wc-play">توقف شبیه‌سازی</button><button type="button" class="wc-btn" id="wc-zoom">نمای نزدیک</button><button type="button" class="wc-btn" id="wc-reset">بازنشانی نما</button></div>',
 '<label class="wc-speed">سرعت چرخه <span id="wc-speed-label">۱×</span><input id="wc-speed" type="range" min=".5" max="2.5" step=".5" value="1"></label>',
 '<div class="wc-stats"><div class="wc-stat"><b>۷۱٪</b><span>پوشیده از آب</span></div><div class="wc-stat"><b>۲٫۵٪</b><span>آب شیرین زمین</span></div></div>',
 '<div class="wc-note">این مدل برای آموزش فرایندهاست؛ محل و شدت بارش، پیش‌بینی واقعی آب‌وهوا نیست.</div>',
 '<div class="wc-credit">تصویر پایهٔ سطح زمین: NASA Blue Marble: Next Generation، ترکیب ماهواره‌ای ژانویه ۲۰۰۴. <a href="'+NASA_PAGE+'" target="_blank" rel="noopener">مشاهده منبع و توضیحات NASA</a></div></aside></div>'
 ].join("");
 const scene=makeScene(host);if(!scene)return;active=scene;
 host.querySelectorAll("[data-wc-phase]").forEach(b=>b.addEventListener("click",()=>scene.setPhase(b.dataset.wcPhase)));
 host.querySelector("#wc-play").addEventListener("click",e=>{scene.state.playing=!scene.state.playing;e.currentTarget.textContent=scene.state.playing?"توقف شبیه‌سازی":"ادامه شبیه‌سازی"});
 host.querySelector("#wc-zoom").addEventListener("click",e=>{scene.state.zoom=!scene.state.zoom;e.currentTarget.textContent=scene.state.zoom?"بازگشت به نمای دور":"نمای نزدیک"});
 host.querySelector("#wc-reset").addEventListener("click",()=>{scene.reset();host.querySelector("#wc-zoom").textContent="نمای نزدیک";});
 host.querySelector("#wc-speed").addEventListener("input",e=>{scene.state.speed=Number(e.target.value);host.querySelector("#wc-speed-label").textContent=scene.state.speed.toLocaleString("fa-IR")+"×"});
}
function destroy(){if(active){active.dispose();active=null}}
window.TIA_WATER_CYCLE={mount:mount,destroy:destroy};
})();
