/* آزمایشگاه تیا: کمک‌کنندهٔ مشترک Worker برای محاسبه‌های سنگین.
   TIA.worker(source)            یک Worker از متن کد یا تابع می‌سازد
   TIA.pool(source, size)        مجموعه‌ای از Workerها با صف کار
   pool.run(data, {transfer, onProgress}) -> {promise, cancel}
   کد Worker پیام را با self.onmessage می‌گیرد و پاسخ را با
   postMessage({id, type:"progress"|"done"|"error", ...}) می‌فرستد؛ ساده‌ترین راه استفاده از
   TIA.task(function(data, ctx){ ctx.progress(0.5); return result; }) داخل خود Worker است.
   اگر Worker پشتیبانی نشود، pool.supported برابر false است و صفحه باید پیام جایگزین نشان دهد. */
(function (root) {
  "use strict";
  var TIA = root.TIA = root.TIA || {};
  var supported = typeof Worker !== "undefined" && typeof Blob !== "undefined" && !!(root.URL && URL.createObjectURL);

  /* پیش‌درآمد داخل Worker: تابع task که id را برمی‌گرداند و پیشرفت را گزارش می‌دهد */
  var PRELUDE =
    "var __h=null;" +
    "function task(fn){__h=fn}" +
    "self.onmessage=function(e){var m=e.data,id=m.id;" +
    "if(m.type==='cancel'){self.__cancel=(self.__cancel||{});self.__cancel[id]=1;return}" +
    "var ctx={id:id,cancelled:function(){return !!(self.__cancel&&self.__cancel[id])}," +
    "progress:function(p,extra){self.postMessage({id:id,type:'progress',p:p,extra:extra})}};" +
    "try{Promise.resolve(__h(m.data,ctx)).then(function(r){" +
    "var t=[];if(r&&r.__transfer){t=r.__transfer;r=r.value}" +
    "self.postMessage({id:id,type:'done',value:r},t)}," +
    "function(err){self.postMessage({id:id,type:'error',message:String(err&&err.message||err)})})}" +
    "catch(err){self.postMessage({id:id,type:'error',message:String(err&&err.message||err)})}};";

  function toSource(src) {
    if (typeof src === "function") return "(" + src.toString() + ")();";
    return String(src);
  }

  function makeWorker(src) {
    if (!supported) throw new Error("no-worker");
    var blob = new Blob([PRELUDE + "\n" + toSource(src)], { type: "text/javascript" });
    var url = URL.createObjectURL(blob);
    var w = new Worker(url);
    w.__url = url;
    return w;
  }

  function pool(src, size) {
    var n = Math.max(1, Math.min(size || (navigator.hardwareConcurrency || 2) - 1 || 1, 8));
    var workers = [], busy = [], queue = [], jobs = {}, nextId = 1, dead = false;
    if (!supported) {
      return { supported: false, size: 0, run: function () { return { promise: Promise.reject(new Error("no-worker")), cancel: function () {} }; }, terminate: function () {} };
    }
    function spawn(i) {
      var w = makeWorker(src);
      w.onmessage = function (e) {
        var m = e.data, j = jobs[m.id];
        if (!j) return;
        if (m.type === "progress") { if (j.onProgress) j.onProgress(m.p, m.extra); return; }
        delete jobs[m.id]; busy[i] = false;
        if (m.type === "done") j.resolve(m.value); else j.reject(new Error(m.message));
        pump();
      };
      w.onerror = function (e) {
        var id = busy[i];
        if (typeof id === "number" && jobs[id]) { var j = jobs[id]; delete jobs[id]; j.reject(new Error(e.message || "worker-error")); }
        busy[i] = false; pump();
      };
      workers[i] = w; busy[i] = false;
    }
    for (var i = 0; i < n; i++) spawn(i);
    function pump() {
      if (dead) return;
      for (var i = 0; i < workers.length && queue.length; i++) {
        if (busy[i] === false) {
          var j = queue.shift();
          if (j.cancelled) { j.reject(new Error("cancelled")); i--; continue; }
          busy[i] = j.id; j.worker = i; jobs[j.id] = j;
          workers[i].postMessage({ id: j.id, data: j.data }, j.transfer || []);
        }
      }
    }
    function run(data, opt) {
      opt = opt || {};
      var job = { id: nextId++, data: data, transfer: opt.transfer, onProgress: opt.onProgress, cancelled: false };
      job.promise = new Promise(function (res, rej) { job.resolve = res; job.reject = rej; });
      queue.push(job); pump();
      return {
        promise: job.promise,
        cancel: function () {
          job.cancelled = true;
          if (typeof job.worker === "number" && jobs[job.id]) {
            /* لغو نرم: Worker هر چند وقت یک‌بار ctx.cancelled() را می‌پرسد؛ برای اطمینان Worker را دوباره می‌سازیم */
            var i = job.worker; workers[i].postMessage({ id: job.id, type: "cancel" });
            var w = workers[i]; w.terminate(); URL.revokeObjectURL(w.__url);
            delete jobs[job.id]; spawn(i); job.reject(new Error("cancelled")); pump();
          }
        }
      };
    }
    function terminate() {
      dead = true;
      workers.forEach(function (w) { w.terminate(); URL.revokeObjectURL(w.__url); });
      Object.keys(jobs).forEach(function (k) { jobs[k].reject(new Error("terminated")); });
      jobs = {}; queue = [];
    }
    return { supported: true, size: n, run: run, terminate: terminate };
  }

  /* یک کار یک‌باره روی یک Worker تازه */
  function once(src, data, opt) {
    var p = pool(src, 1), r = p.run(data, opt);
    r.promise.then(function () { p.terminate(); }, function () { p.terminate(); });
    var c = r.cancel; r.cancel = function () { c(); p.terminate(); };
    return r;
  }

  TIA.workersSupported = supported;
  TIA.worker = makeWorker;
  TIA.pool = pool;
  TIA.once = once;
})(typeof window !== "undefined" ? window : self);
