/* بارگیری three.js: اول نسخهٔ محلی (assets/vendor/three.min.js)، اگر نبود از CDN.
   باید همزمان (بدون async/defer) و قبل از scene3d3.js بارگیری شود. */
(function(){
  var local=new URL("assets/vendor/three.min.js",document.baseURI).href;
  document.write('<script src="'+local+'"><\/script>');
  document.write('<script>window.THREE||document.write(\'<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js" crossorigin="anonymous"><\\/script>\')<\/script>');
})();
