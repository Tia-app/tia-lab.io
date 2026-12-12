/* بارگیری تنبل three.js: صفحه را متوقف نمی‌کند.
   - پس از بالا آمدن صفحه، در زمان بیکاری از نسخهٔ محلی (assets/vendor/three.min.js) گرفته می‌شود.
   - اگر سه‌بعدی زودتر لازم شد (window.TIA_need3d)، همان لحظه و همزمان گرفته می‌شود.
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
  function later(){(window.requestIdleCallback||function(f){setTimeout(f,1200)})(prefetch,{timeout:4000})}
  if(document.readyState==="complete")later();else addEventListener("load",later);
})();
