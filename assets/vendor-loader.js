/* بارگیری تنبل three.js: صفحه را متوقف نمی‌کند.
   - فقط پس از تعامل کاربر (یا بیکاری طولانی روی اینترنت خوب) گرفته می‌شود تا پهنای باند تلفن هدر نرود.
   - اگر سه‌بعدی زودتر لازم شد (window.TIA_need3d)، همان لحظه از نسخهٔ محلی خواسته می‌شود.
   - اگر نسخهٔ محلی نبود، از CDN. */
(function(){
  var local=new URL("assets/vendor/three.min.js",document.baseURI).href,cdn="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js",busy=false;
  function run(t){if(!window.THREE)(0,eval)(t)}
  window.TIA_need3d=function(){
    if(window.THREE)return true;
    try{var x=new XMLHttpRequest();x.open("GET",local,false);x.send();if(x.status===200||x.status===0&&x.responseText)run(x.responseText)}catch(e){}
    return !!window.THREE;
  };
  function prefetch(){
    if(window.THREE||busy)return;busy=true;
    fetch(local).then(function(r){if(!r.ok)throw 0;return r.text()}).then(run).catch(function(){
      var s=document.createElement("script");s.src=cdn;s.crossOrigin="anonymous";document.head.appendChild(s)});
  }
  var c=navigator.connection||{},slow=c.saveData===true||/(^|-)2g$/.test(c.effectiveType||"");
  function idle(){if(slow)return;(window.requestIdleCallback||function(f){setTimeout(f,1500)})(prefetch,{timeout:8000})}
  if(document.readyState==="complete")setTimeout(idle,4000);else addEventListener("load",function(){setTimeout(idle,4000)},{once:true});
  ["pointerdown","keydown","wheel","touchstart"].forEach(function(e){addEventListener(e,prefetch,{once:true,passive:true})});
})();
