(()=>{
"use strict";
let active=null;
const stages=[
 {name:"تبخیر",desc:"انرژی خورشید آب سطح اقیانوس را به بخار تبدیل می‌کند.",color:0x55c9ff},
 {name:"میعان",desc:"بخار آب بالا می‌رود، سرد می‌شود و قطره‌های ریز ابر را می‌سازد.",color:0xc9dcff},
 {name:"بارش",desc:"وقتی قطره‌ها بزرگ و سنگین شوند، آب به شکل باران به زمین برمی‌گردد.",color:0x62baff},
 {name:"رواناب و بازگشت",desc:"آب روی سطح زمین جاری می‌شود و دوباره به رودخانه‌ها و دریا می‌رسد.",color:0x4da9e8}
];
function mount(host){
 if(!host)return;
 destroy();
 if(!window.THREE){host.innerHTML='<div class="result">کتابخانهٔ سه‌بعدی بارگذاری نشده است. صفحه را تازه‌سازی کن.</div>';return}
 const THREE=window.THREE;
 host.innerHTML=`<section class="wc3d">
 <div class="wcbar"><div class="wcstatus"><i></i> شبیه‌ساز تعاملی چرخه آب</div><div class="wcactions"><button type="button" data-act="auto">چرخش خودکار: روشن</button><button type="button" data-act="reset">بازنشانی نما</button><button type="button" data-act="save">ذخیره تصویر</button></div></div>
 <div class="wccanvas" aria-label="مدل سه‌بعدی تعاملی چرخه آب"></div>
 <div class="wcinfo"><strong class="wctitle">تبخیر</strong><p class="wcdesc"></p><div class="wcsteps">${stages.map((s,i)=>`<button type="button" data-stage="${i}" class="${i===0?"active":""}">${["۱","۲","۳","۴"][i]} · ${s.name}</button>`).join("")}</div><label class="wcspeed">سرعت شبیه‌سازی <input type="range" min=".3" max="2.5" step=".1" value="1"><span>۱٫۰×</span></label></div>
 <div class="wcfoot">برای چرخاندن، روی صحنه بکش؛ با چرخ ماوس بزرگ‌نمایی کن.</div></section>`;
 const style=document.createElement("style");style.textContent=`
 .wc3d{background:#080e20;border:1px solid #29395b;border-radius:16px;padding:12px;color:#dce7ff;direction:rtl}
 .wcbar,.wcactions,.wcsteps,.wcspeed{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
 .wcbar{justify-content:space-between;margin:0 0 10px}.wcstatus{font-size:12px;color:#b9c9e8}.wcstatus i{display:inline-block;width:8px;height:8px;background:#4bd5a0;border-radius:50%;margin-left:7px}
 .wc3d button{border:1px solid #35476d;background:#111d36;color:#dce7ff;border-radius:9px;padding:7px 10px;font:inherit;font-size:11px;cursor:pointer}
 .wc3d button:hover,.wc3d button.active{border-color:#8e83ff;background:#242448}
 .wccanvas{height:470px;min-height:300px;position:relative;overflow:hidden;border-radius:12px;background:radial-gradient(ellipse at 50% 42%,#182b51 0,#091329 58%,#050a16 100%);touch-action:none}
 .wccanvas canvas{display:block;width:100%;height:100%}.wcinfo{padding:12px 4px 2px}.wctitle{color:#b7a7ff;font-size:14px}.wcdesc{font-size:12px;line-height:2;color:#bdcbe2;margin:4px 0 10px}.wcsteps{margin-bottom:12px}.wcspeed{font-size:11px;color:#aabbd8}.wcspeed input{width:min(220px,45%)}.wcfoot{font-size:10px;color:#8c9dbb;padding:8px 3px 0}
 @media(max-width:600px){.wccanvas{height:340px}.wcbar{align-items:flex-start;flex-direction:column}}
 `;host.appendChild(style);
 const canvasHost=host.querySelector(".wccanvas"),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.1,100);
 camera.position.set(0,2.5,10.8);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;canvasHost.appendChild(renderer.domElement);
 scene.add(new THREE.AmbientLight(0x9eb8e8,.72));
 const sun=new THREE.DirectionalLight(0xffe0a8,1.15);sun.position.set(-5,7,6);scene.add(sun);
 const group=new THREE.Group();scene.add(group);
 let earthTex;
 try{const c=window.TIA&&window.TIA.earthCanvas?window.TIA.earthCanvas(2048,1024,null,{labels:false}):null;if(c){earthTex=new THREE.CanvasTexture(c);earthTex.encoding=THREE.sRGBEncoding}}catch(e){}
 if(!earthTex){
  const c=document.createElement("canvas");c.width=1024;c.height=512;const x=c.getContext("2d");x.fillStyle="#14618a";x.fillRect(0,0,1024,512);x.fillStyle="#4c985b";
  [[150,180,95,50],[300,240,75,100],[510,170,120,65],[720,220,120,80],[870,140,75,55]].forEach(([a,b,w,h])=>{x.beginPath();x.ellipse(a,b,w,h,-.3,0,Math.PI*2);x.fill()});earthTex=new THREE.CanvasTexture(c);earthTex.encoding=THREE.sRGBEncoding;
 }
 const globe=new THREE.Mesh(new THREE.SphereGeometry(2.45,72,48),new THREE.MeshStandardMaterial({map:earthTex,roughness:.92,metalness:0,emissive:0x07101d,emissiveIntensity:.12}));group.add(globe);
 const cloudCanvas=document.createElement("canvas");cloudCanvas.width=512;cloudCanvas.height=256;const cx=cloudCanvas.getContext("2d");
 for(let i=0;i<160;i++){let x=Math.random()*512,y=Math.random()*256,r=8+Math.random()*24,g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba(255,255,255,.22)");g.addColorStop(1,"rgba(255,255,255,0)");cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,Math.PI*2);cx.fill()}
 const cloudTex=new THREE.CanvasTexture(cloudCanvas);
 const clouds=new THREE.Mesh(new THREE.SphereGeometry(2.49,64,40),new THREE.MeshStandardMaterial({map:cloudTex,transparent:true,opacity:.24,depthWrite:false,roughness:1}));group.add(clouds);
 const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(2.58,48,32),new THREE.MeshBasicMaterial({color:0x4b9bd8,transparent:true,opacity:.055,side:THREE.BackSide,depthWrite:false}));group.add(atmosphere);
 const sunBall=new THREE.Mesh(new THREE.SphereGeometry(.34,24,16),new THREE.MeshBasicMaterial({color:0xffe4a4}));sunBall.position.set(-4.1,3.6,-1.5);scene.add(sunBall);
 const sunGlow=new THREE.PointLight(0xffd88a,.7,12);sunGlow.position.copy(sunBall.position);scene.add(sunGlow);
 const cloudGroup=new THREE.Group();scene.add(cloudGroup);
 const cloudMat=new THREE.MeshStandardMaterial({color:0xdceaff,transparent:true,opacity:.78,roughness:1});
 for(let i=0;i<8;i++){const cg=new THREE.Group();for(let j=0;j<5;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.25+Math.random()*.17,16,12),cloudMat);puff.position.set((j-2)*.23,(Math.random()-.5)*.16,0);puff.scale.set(1.2,.72,1);cg.add(puff)}cg.position.set(-1.5+i*.43,3.1+(i%3)*.16,-.6);cloudGroup.add(cg)}
 const rainGroup=new THREE.Group();scene.add(rainGroup);const rainMat=new THREE.MeshBasicMaterial({color:0x69c7ff});
 const drops=[];for(let i=0;i<110;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),rainMat);rainGroup.add(d);drops.push(d)}
 const vaporGroup=new THREE.Group();scene.add(vaporGroup);const vapors=[];const vaporMat=new THREE.MeshBasicMaterial({color:0x8fe6ff});
 for(let i=0;i<65;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.025,8,6),vaporMat);vaporGroup.add(d);vapors.push(d)}
 const riverMat=new THREE.MeshBasicMaterial({color:0x4abaff,transparent:true,opacity:.8});
 const river=new THREE.Mesh(new THREE.TorusGeometry(2.47,.025,6,100,.95),riverMat);river.rotation.set(1.12,.1,.2);group.add(river);
 const orbit=new THREE.GridHelper(12,24,0x2d4778,0x18294a);orbit.position.y=-3.1;scene.add(orbit);
 let yaw=.28,pitch=.12,zoom=1,drag=null,auto=true,stage=0,speed=1,frame=0,raf=0,dead=false;
 const resize=()=>{const w=Math.max(1,canvasHost.clientWidth),h=Math.max(1,canvasHost.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};resize();
 const ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(resize):null;if(ro)ro.observe(canvasHost);
 const title=host.querySelector(".wctitle"),desc=host.querySelector(".wcdesc"),stageBtns=[...host.querySelectorAll("[data-stage]")],speedInput=host.querySelector('input[type="range"]'),speedLabel=host.querySelector(".wcspeed span");
 function setStage(n){stage=(n+4)%4;title.textContent=stages[stage].name;desc.textContent=stages[stage].desc;stageBtns.forEach((b,i)=>b.classList.toggle("active",i===stage));}
 stageBtns.forEach(b=>b.addEventListener("click",()=>setStage(+b.dataset.stage)));
 speedInput.addEventListener("input",()=>{speed=+speedInput.value;speedLabel.textContent=speed.toFixed(1).replace(".", "٫")+"×"});
 host.querySelector('[data-act="auto"]').onclick=e=>{auto=!auto;e.currentTarget.textContent="چرخش خودکار: "+(auto?"روشن":"خاموش")};
 host.querySelector('[data-act="reset"]').onclick=()=>{yaw=.28;pitch=.12;zoom=1;camera.position.set(0,2.5,10.8)};
 host.querySelector('[data-act="save"]').onclick=()=>{try{const a=document.createElement("a");a.download="tia-water-cycle.png";a.href=renderer.domElement.toDataURL("image/png");a.click()}catch(e){desc.textContent="ذخیره تصویر در این مرورگر ممکن نشد."}};
 const el=renderer.domElement;
 const down=e=>{drag=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)};
 const move=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.008;pitch=Math.max(-.8,Math.min(.8,pitch+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY]};
 const up=()=>drag=null;el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
 const wheel=e=>{e.preventDefault();zoom=Math.max(.72,Math.min(1.55,zoom*(e.deltaY<0?1.07:.93)));camera.position.z=10.8/zoom;};el.addEventListener("wheel",wheel,{passive:false});
 const animate=()=>{if(dead)return;raf=requestAnimationFrame(animate);frame+=.012*speed;if(auto)yaw+=.0018*speed;group.rotation.set(pitch,yaw,0);clouds.rotation.y=group.rotation.y+frame*.035;cloudGroup.position.x=Math.sin(frame*.4)*.16;
  const mode=stage;
  vapors.forEach((d,i)=>{const a=i*2.399+frame*.35,up=(frame*.32+i*.071)%1;d.position.set(Math.cos(a)*(.55+up*.35)-.1,-2.1+up*3.4,Math.sin(a)*(.55+up*.35)+.25);d.visible=mode===0||mode===1});
  drops.forEach((d,i)=>{const x=(i%11-5)*.18+Math.sin(i*2.1)*.08,y=2.7-((frame*.8+i*.113)%3.6),z=-.1+(i%7-3)*.16;d.position.set(x,y,z);d.visible=mode===2});
  cloudGroup.children.forEach((c,i)=>{c.visible=mode===1||mode===2;c.position.x=-1.5+i*.43+Math.sin(frame*.22+i)*.13});
  river.visible=mode===3;renderer.render(scene,camera)};
 setStage(0);animate();
 active={host,renderer,scene,ro,raf,get raf(){return raf},cleanup(){dead=true;cancelAnimationFrame(raf);if(ro)ro.disconnect();el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("wheel",wheel);renderer.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()}});host.innerHTML=""}};
}
function destroy(){if(active){active.cleanup();active=null}}
window.TIA_WATER_CYCLE={mount,destroy};
})();