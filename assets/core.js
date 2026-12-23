/* بررسی و به‌روزرسانی Service Worker در همهٔ صفحه‌ها، حتی آزمایشگاه‌های تودرتو. */
(()=>{
 if(!("serviceWorker" in navigator))return;
 const core=Array.from(document.scripts).find(s=>/\/assets\/core\.js(?:\?|$)/.test(s.src));
 if(!core)return;
 const base=new URL("../",core.src).href;
 const update=async()=>{
  try{
   const registration=await navigator.serviceWorker.register(base+"sw.js",{
    scope:base,
    updateViaCache:"none"
   });
   await registration.update();
  }catch(_){}
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",update,{once:true});
 else update();
})();

/* هستهٔ مشترک همهٔ صفحه‌ها: فهرست آزمایشگاه‌ها و بخش‌ها، ناوبری، ثبت سابقه و ابزار پایه.
   این فایل تنها منبع است؛ در صفحه‌ها تکرار نمی‌شود. بخش‌های تازه را tools/register_content.py به آن اضافه می‌کند. */
const labs=[
{name:"ریاضیات",en:"Mathematics",icon:"<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><path d='M18 5H6l7 7-7 7h12'/></svg>",tone:"#a58cff",desc:"اعداد، الگوها، توابع و ساختارهای ریاضی",mods:["غربال اراتستن","مارپیچ اعداد اول","تحلیل اعداد اول","اعداد اول دوقلو","فاصله اعداد اول","تجزیه به عوامل اول","محاسبات اعداد بزرگ","دنباله‌های عددی","رسم تابع","هندسه و مساحت"]},
{name:"هوش مصنوعی",en:"Computing Models",icon:"<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><rect x='6' y='6' width='12' height='12' rx='2'/><rect x='9.5' y='9.5' width='5' height='5'/><path d='M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3'/></svg>",tone:"#58d5e8",desc:"الگوریتم‌ها و مدل‌های محاسباتی قابل آزمایش",mods:["پرسپترون ساده","یادگیری یک تابع","الگوریتم ژنتیک","عامل مسیر‌یاب","نمایش Q-Learning","جست‌وجوی مسیر","آماده‌سازی داده","درخت تصمیم ساده","خوشه‌بندی نقاط","ارزیابی دسته‌بندی"]},
{name:"فیزیک",en:"Physics",icon:"ϟ",tone:"#f0bb72",desc:"مدل‌های پایه برای بررسی پدیده‌های فیزیکی",mods:["پرتابه","گرانش دو جرم","آینه‌ها و بازتاب نور","ساخت مدار الکتریکی","مدار RC و RL گذرا","موج سینوسی","مغناطیس و آهنربای الکتریکی","الکتریسیته ساکن و میدان الکتریکی","مغناطیس و نیروی لورنتس","شکست نور و عدسی‌ها","بار الکتریکی و ساختار اتم","روش‌های باردار کردن اجسام","الکتروسکوپ","قانون کولن","قانون اهم و مقاومت","مدار متوالی و موازی","توان و انرژی الکتریکی","تخته فیزیک","بانک سؤال الکتریسیته","میدان الکتریکی"]},
{name:"فناوری",en:"Technology",icon:"<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><rect x='6' y='6' width='12' height='12' rx='2'/><rect x='9.5' y='9.5' width='5' height='5'/><path d='M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3'/></svg>",tone:"#5bd5a3",desc:"ابزارهای برنامه‌نویسی، تبدیل و پردازش متن",mods:["ویرایشگر متن کد","مرتب‌سازی الگوریتمی","مبدل مبناهای عددی","خوانش و قالب‌بندی JSON","رمزگذاری آموزشی سزار","محاسبه‌گر مهندسی","آزمایشگر عبارت منظم","ابزار شمارش متن","آزمایشگاه JavaScript","ساختار صفحه وب"]},
{name:"فضا",en:"Space",icon:"<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><path d='M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z'/></svg>",tone:"#69b8ff",desc:"سیارات، مدارها و مقیاس‌های کیهانی",mods:["مدل منظومه شمسی","مدار بیضوی آموزشی","مقایسه سیارات","وزن در سیارات","مقیاس فاصله فضایی","محاسبه زمان نور","سیاه‌چاله؛ مفهوم و شعاع","مقایسه قمرها","مأموریت فضایی؛ محاسبه زمان","مبدل واحدهای نجومی"]},
{name:"علم داده",en:"Data Science",icon:"<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><path d='M5 20V10M12 20V4M19 20v-8'/></svg>",tone:"#f28fae",desc:"آمار توصیفی، تحلیل داده و نمودار",mods:["تحلیلگر داده","آمار توصیفی","نمودار میله‌ای","همبستگی پیرسون","توزیع فراوانی","رگرسیون خطی","تولید داده آزمایشی","نمودار پراکندگی","مقایسه دو مجموعه","میانگین متحرک"]},
{name:"زمین",en:"Earth Science",icon:"<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><circle cx='12' cy='12' r='9'/><path d='M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18'/></svg>",tone:"#62c99e",desc:"ویژگی‌های زمین، محیط و محاسبات جغرافیایی",mods:["کره زمین؛ داده‌های پایه","فاصله دو نقطه روی زمین","مختصات جغرافیایی","مقیاس نقشه","محاسبه بزرگی زلزله","چرخه آب؛ مدل ساده","شاخص دمایی","عمق و فشار آب","تبدیل ارتفاع و واحد","اطلس مفاهیم زمین","تشکیل کانی‌ها","شناسایی کانی‌ها","کانی‌های سیلیکات","چرخهٔ سنگ","کانی‌های ایرانی و زیان‌آور","آزمونک سنگ و کانی"]},
{name:"دانشنامه",en:"Encyclopedia",icon:"<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><path d='M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11'/></svg>",tone:"#c49aff",desc:"یادداشت‌های کوتاه و مرجع‌های علمی",mods:["دانشمندان و دستاوردها","گاه‌شمار علم","فرمول‌های ریاضی","مفاهیم ریاضی","مفاهیم فیزیک","مبانی هوش مصنوعی","واژه‌های اخترشناسی","فناوری‌های نو","کشفیات مهم","واژه‌نامه علمی"]},
{name:"زیست‌شناسی",en:"Biology",icon:"<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><path d='M9 4h6v5h5v6h-5v5H9v-5H4V9h5z'/></svg>",tone:"#8be26e",desc:"دستگاه عصبی، حس و حرکت؛ مدل‌های سه‌بعدی و شبیه‌ساز",mods:["دستگاه عصبی؛ نقشهٔ تعاملی","مغز سه‌بعدی","بازتاب و نخاع","نورون سه‌بعدی","پتانسیل عمل","سیناپس و ناقل‌های عصبی","حافظه و تغییرپذیری مغز","بیماری‌ها، اعتیاد و محافظت","گیرنده‌ها و اندام‌های حسی","چشم و دیدن","گوش، بویایی و چشایی","اسکلت و استخوان","مفصل و ماهیچه","خلاصه و آزمون","دستگاه هورمونی و غدد","تنظیم قند خون","تنظیم کلسیم و بازخورد منفی","تنظیم عصبی و هورمونی","خلاصه و آزمون هورمون"]},
{name:"شیمی",en:"Chemistry",icon:"<svg class='ic' viewBox='0 0 24 24' width='1em' height='1em' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true' style='vertical-align:-.15em'><path d='M9 3h6M10 3v6l-5.2 9a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9V3'/><path d='M7.5 15h9'/></svg>",tone:"#5fd6b0",desc:"مخلوط‌ها، تغییرهای شیمیایی و ساختار اتم؛ آزمایش‌های تعاملی پایه هشتم",mods:["طبقه‌بندی مواد و مخلوط‌ها","انحلال‌پذیری و نمودار حلالیت","اسید، باز و pH","روش‌های جداسازی مخلوط","تغییر فیزیکی یا شیمیایی؟","سوختن و مثلث آتش","سرعت واکنش","موازنهٔ معادلهٔ واکنش","مدل‌های اتمی","ساخت اتم و ایزوتوپ‌ها","پرتوزایی و نیمه‌عمر","یون‌ها و ترکیب‌های یونی","خلاصه و آزمون شیمی","جدول تناوبی و روندهای تناوبی","محاسبهٔ مول و جرم مولی","پیوند کووالانسی و شکل مولکول","غلظت محلول (مولار)","تبدیل مول، جرم و ذره","چگالی جرم و حجم","غلظت درصدی جرمی","رقیق‌کردن محلول","مول گاز و حجم آن","درصد جرمی عنصر در ترکیب","محاسبهٔ pH از غلظت H⁺","تبدیل دما °C و K","حجم گاز و فشار (ایزوترم)","بازده درصدی واکنش","واکنش‌دهندهٔ محدودکننده","شناساگرها در خانه","فلز، نافلز یا شبه‌فلز؟","آرایش الکترونی ساده","قطبی و ناقطبی","انواع واکنش شیمیایی","اسید قوی و ضعیف","نام‌گذاری نمک‌ها","سختی آب","هوای پاک از چه ساخته شده؟","معادلهٔ فتوسنتز","زنگ‌زدن آهن","آلیاژها","شیشه و پلاستیک","صابون و شوینده","گرمای لازم برای گرم‌شدن","سرعت تبخیر و خنک‌کنندگی","pH محلول رقیق؟","آب تبلور در نمک‌ها","برقکافت آب (نسبت گازها)","تیترکردن اسید و باز (مول)","کاتالیزورها","گرماده و گرماگیر","محلول بافر (تثبیت‌کنندهٔ pH)","الکترون‌های والانس و جدول","گازهای نجیب","هالوژن‌ها","فلزهای قلیایی","فلزهای واسطه (گذرا)","اکسیدها","هیدروکربن‌ها (آغاز)","گروه‌های عاملی (آغاز)","نانومواد (آغاز)","شیمی محیط‌زیست","تصفیهٔ آب","شیمی غذا","کاربردهای پرتوزایی","ایمنی آزمایشگاه (پیشرفته)","اندازه‌گیری در آزمایشگاه","ارقام معنادار","عنصرهای ضروری بدن","ترکیب‌های خانگی آشنا","ظروف آزمایشگاهی","رنگ شناساگرها پیشرفته","خواص گازهای مهم","مقیاس الکترونگاتیوی","پیوند هیدروژنی","پیوند فلزی","ساختار بلورها","تغییر حالت‌ها","کاربردهای اسمز","الکتروشیمی (آغاز)","اکسایش و کاهش (ردوکس)","تعادل شیمیایی (آغاز)","اسیدها در طبیعت و بدن","بازها در زندگی","نمک‌ها در زندگی","خواص ویژهٔ آب","چرخهٔ کربن","چرخهٔ نیتروژن","سنگ معدن و استخراج فلز","انرژی غذاها (کیلوکالری)"]}
];
const $=s=>document.querySelector(s), qAll=s=>[...document.querySelectorAll(s)];
function readStoredArray(key){try{const value=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value:[]}catch(_){return []}}
function readStoredValue(key,fallback=null){try{const value=localStorage.getItem(key);return value===null?fallback:value}catch(_){return fallback}}
function writeStoredValue(key,value){try{localStorage.setItem(key,value);return true}catch(_){return false}}
const state={view:"home",lab:null,back:"home",history:readStoredArray("tia_hist"),favs:readStoredArray("tia_favs")};
const digits=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[+d]);
function save(){writeStoredValue("tia_hist",JSON.stringify(state.history));writeStoredValue("tia_favs",JSON.stringify(state.favs));}
function toast(s){let t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function log(s){state.history.unshift({s,t:new Date().toLocaleString("fa-IR")});state.history=state.history.slice(0,80);save();stats();recent()}
const labCountText=(n,m)=>digits(n)+" آزمایشگاه · "+digits(m)+" بخش";
function stats(){const nm=labs.reduce((a,l)=>a+l.mods.length,0);if($("#labCount"))$("#labCount").textContent=labCountText(labs.length,nm);if($("#labN"))$("#labN").textContent=digits(labs.length);if($("#modN"))$("#modN").textContent=digits(nm);if($("#labFilter"))$("#labFilter").placeholder="جست\u200cوجو میان آزمایشگاه\u200cها و "+digits(nm)+" بخش...";$("#activityN").textContent=digits(state.history.length);$("#favN").textContent=digits(state.favs.length)}
function card(l,i){return `<article class="lab" style="--tone:${l.tone}" data-lab="${i}"><div class="labtop"><span class="labicon">${l.icon}</span><span class="labnum">LAB / ${String(i+1).padStart(2,"0")}</span></div><h3>${l.name}</h3><p>${l.desc}</p><div class="labfoot"><span>${digits(l.mods.length)} بخش</span><b>←</b></div></article>`}
function drawCards(){let c=labs.map(card).join("");$("#homeCards").innerHTML=c;$("#allCards").innerHTML=c;bindCards()}
function bindCards(){qAll("[data-lab]").forEach(e=>e.onclick=()=>openLab(+e.dataset.lab))}
function show(v,title){const target=$("#view-"+v);if(!target)return;qAll(".view").forEach(x=>x.classList.remove("active"));target.classList.add("active");state.view=v;$("#crumb").textContent=title||({home:"نمای کلی",labs:"آزمایشگاه‌ها",favorites:"نشان‌شده‌ها",history:"سابقه فعالیت",dashboard:"داشبورد علمی"}[v]||"ابزار");qAll(".nav[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===v));$("#side").classList.remove("open");scrollTo({top:0,behavior:"smooth"})}
function openLab(i){state.lab=i;let l=labs[i];$("#detail").innerHTML=`<div class="detailhead" style="border-color:${l.tone}55"><div class="kicker">${l.en.toUpperCase()} / LAB ${String(i+1).padStart(2,"0")}</div><h1>${l.icon} ${l.name}</h1><p>${l.desc}</p></div><div class="modules">${l.mods.map((m,j)=>`<button class="module" data-module="${j}"><span class="num">${digits(j+1)}</span><span><b>${m}</b><small>ابزار و محاسبه تعاملی</small></span><em>←</em></button>`).join("")}</div>`;qAll("[data-module]").forEach(b=>b.onclick=()=>openModule(i,+b.dataset.module));show("detail",l.name)}
function field(label,id,value,type="text",placeholder=""){return `<div class="field"><label>${label}</label><input id="${id}" type="${type}" value="${value}" placeholder="${placeholder}"></div>`}
function result(id="result",txt="نتیجه در این قسمت نمایش داده می‌شود."){return `<div class="result" id="${id}">${txt}</div>`}
function btn(id,label="محاسبه"){return `<div class="toolbuttons"><button class="btn primary" id="${id}">${label}</button></div>`}
function canvas(id="plot",h=300){return `<div class="canvaswrap"><canvas id="${id}" width="900" height="${h}"></canvas></div>`}
function toolShell(l,i,body){return `<div class="tool"><div class="kicker">${l.en.toUpperCase()} / MODULE ${String(i+1).padStart(2,"0")}</div><h1>${l.mods[i]}</h1><p>${toolDescription(l,i)}</p>${body}</div>`}
function toolDescription(l,i){return ["پارامترها را تغییر بده و نتیجه را بررسی کن. محاسبات در مرورگر انجام می‌شود.","مقادیر ورودی را وارد کن؛ نتیجه بر اساس همان داده‌ها نمایش داده می‌شود."][i%2]}
function openModule(li,mi){state.back="detail";$("#toolBack").onclick=()=>show("detail",labs[li].name);let body=moduleBody(li,mi);$("#toolContent").innerHTML=toolShell(labs[li],mi,body);show("tool",labs[li].mods[mi]);wireModule(li,mi);try{const details=(document.querySelector("#toolContent .tool")?.innerText||"").replace(/\\s+/g," ").trim().slice(0,600);localStorage.setItem("tia_ai_context",JSON.stringify({lab:labs[li].name,module:labs[li].mods[mi],description:details||toolDescription(labs[li],mi),path:location.pathname,updatedAt:Date.now()}))}catch(_){}log(labs[li].name+" / "+labs[li].mods[mi])}
function openQuick(id){const returnView=state.view;const map={calculator:[3,5],prime:[0,2],converter:[3,2],graph:[0,8]};const target=map[id];if(!target)return;openModule(target[0],target[1]);state.back=returnView;$("#toolBack").onclick=()=>show(returnView)}
function moduleBody(li,mi){
 let body="";
 if(li===0){
  if(mi===0)body=field("حد بالای غربال","n",200,"number")+btn("run","اجرای غربال")+result()+canvas();
  if(mi===1)body=field("تعداد نقاط مارپیچ","n",400,"number")+btn("run","رسم مارپیچ")+canvas();
  if(mi===2)body=field("عدد مورد بررسی","n",997,"number")+btn("run","بررسی عدد")+result();
  if(mi===3)body=field("حد بالای جست‌وجو","n",1000,"number")+btn("run","یافتن جفت‌ها")+result();
  if(mi===4)body=field("حد بالای بررسی","n",1000,"number")+btn("run","تحلیل فاصله‌ها")+result()+canvas();
  if(mi===5)body=field("عدد صحیح","n",360,"number")+btn("run","تجزیه عدد")+result();
  if(mi===6)body=field("عدد اول","a","12345678901234567890")+field("عملیات","op","جمع")+field("عدد دوم","b","98765432109876543210")+btn("run","محاسبه")+result();
  if(mi===7)body=field("نوع دنباله","kind","فیبوناچی")+field("تعداد جمله‌ها","n",20,"number")+btn("run","تولید دنباله")+result();
  if(mi===8)body=field("تابع برحسب x","fn","x*x-4*x+3")+btn("run","رسم نمودار")+canvas();
  if(mi===9)body=field("طول","a",12,"number")+field("عرض","b",8,"number")+field("شکل","shape","مستطیل")+btn("run","محاسبه مساحت")+result();
 }else if(li===1){
  if(mi===0)body=field("وزن ورودی اول","w",0.7,"number")+field("وزن ورودی دوم","v",0.4,"number")+field("آستانه","t",0.5,"number")+field("ورودی اول","x",1,"number")+field("ورودی دوم","y",0,"number")+btn("run","اجرای پرسپترون")+result();
  if(mi===1)body=field("ضریب تابع","a",3,"number")+field("تعداد گام‌ها","n",8,"number")+btn("run","آموزش نمونه")+result();
  if(mi===2)body=field("رشته هدف","target","آزمایشگاه تیا")+field("اندازه جمعیت","pop",40,"number")+btn("run","اجرای الگوریتم ژنتیک")+result();
  if(mi===3)body=field("طول مسیر شبکه","n",8,"number")+btn("run","پیدا کردن مسیر")+result()+canvas();
  if(mi===4)body=field("پاداش حرکت درست","r",10,"number")+field("ضریب یادگیری","alpha",0.2,"number")+field("تعداد تکرار","n",20,"number")+btn("run","نمایش به‌روزرسانی Q")+result();
  if(mi===5)body=field("نقطه شروع","a",0,"number")+field("نقطه مقصد","b",17,"number")+btn("run","جست‌وجوی مسیر")+result();
  if(mi===6)body=field("داده‌ها با کاما","data","12,15,18,20,22,25")+btn("run","پاک‌سازی و خلاصه")+result();
  if(mi===7)body=field("آستانه ویژگی","t",5,"number")+field("مقادیر نمونه","data","2,3,7,8,4,9,1")+btn("run","ساخت درخت یک‌مرحله‌ای")+result();
  if(mi===8)body=field("نقاط x با کاما","xs","1,2,3,8,9,10")+field("نقاط y با کاما","ys","2,3,2,9,8,10")+field("تعداد خوشه","k",2,"number")+btn("run","خوشه‌بندی ساده")+result()+canvas();
  if(mi===9)body=field("واقعی‌ها","actual","1,1,0,0,1,0")+field("پیش‌بینی‌ها","pred","1,0,0,0,1,1")+btn("run","ارزیابی مدل")+result();
 }else if(li===2){
  if(mi===0)body=field("سرعت اولیه (m/s)","v",20,"number")+field("زاویه (درجه)","angle",45,"number")+field("ارتفاع اولیه (m)","h",0,"number")+btn("run","محاسبه پرتابه")+result()+canvas();
  if(mi===1)body=field("جرم اول (kg)","m1",5,"number")+field("جرم دوم (kg)","m2",10,"number")+field("فاصله (m)","r",2,"number")+btn("run","محاسبه نیروی گرانش")+result();
  if(mi===2)body=field("شعاع مدار (m)","r",7000000,"number")+btn("run","محاسبه مدار")+result();
  if(mi===3)body=field("ولتاژ (V)","v",12,"number")+field("مقاومت (Ω)","r",4,"number")+btn("run","محاسبه جریان")+result();
  if(mi===4)body=field("ولتاژ (V)","v",12,"number")+field("مقاومت‌ها با کاما (Ω)","rs","2,4,6")+btn("run","تحلیل مدار")+result();
  if(mi===5)body=field("دامنه","a",2,"number")+field("فرکانس (Hz)","f",1,"number")+field("زمان (s)","t",0,"number")+btn("run","نمایش موج")+result()+canvas();
  if(mi===6)body=field("طول آونگ (m)","l",1,"number")+btn("run","محاسبه دوره تناوب")+result();
  if(mi===7)body=field("طول اولیه (m)","l",2,"number")+field("ضریب انبساط (1/°C)","alpha",0.000012,"number")+field("تغییر دما (°C)","dt",50,"number")+btn("run","محاسبه انبساط")+result();
  if(mi===8)body=field("جرم (kg)","m",1000,"number")+field("حجم (m³)","v",2,"number")+field("عمق (m)","h",5,"number")+btn("run","محاسبه چگالی و فشار")+result();
  if(mi===9)body=field("جرم (kg)","m",2,"number")+field("سرعت (m/s)","v",10,"number")+btn("run","محاسبه انرژی")+result();
 }else if(li===3){
  if(mi===0)body=`<div class="field"><label>متن کد</label><textarea id="txt" rows="8" dir="ltr">const greeting = "Hello آزمایشگاه تیا";\nconsole.log(greeting);</textarea></div>`+btn("run","شمارش و بررسی")+result();
  if(mi===1)body=field("اعداد با کاما","data","9,3,7,1,8,2,5")+field("روش","method","صعودی")+btn("run","مرتب‌سازی")+result();
  if(mi===2)body=field("عدد ورودی","value","101101")+field("مبنای ورودی (۲ تا ۳۶)","from",2,"number")+field("مبنای خروجی (۲ تا ۳۶)","to",10,"number")+btn("run","تبدیل")+result();
  if(mi===3)body=`<div class="field"><label>متن JSON</label><textarea id="txt" rows="7" dir="ltr">{"name":"آزمایشگاه تیا","modules":80}</textarea></div>`+btn("run","بررسی و مرتب‌سازی")+result();
  if(mi===4)body=field("متن","value","آزمایشگاه تیا")+field("جابجایی حروف","shift",3,"number")+btn("run","رمزگذاری / رمزگشایی")+result();
  if(mi===5)body=field("عدد اول","a",25,"number")+field("عملیات","op","×")+field("عدد دوم","b",4,"number")+btn("run","محاسبه")+result();
  if(mi===6)body=field("متن آزمایشی","value","سلام دنیا 123")+field("الگوی Regex","pattern","\\d+")+btn("run","جست‌وجو")+result();
  if(mi===7)body=`<div class="field"><label>متن</label><textarea id="txt" rows="7">آزمایشگاه تیا یک مجموعه ابزار علمی است.</textarea></div>`+btn("run","تحلیل متن")+result();
  if(mi===8)body=`<div class="field"><label>کد JavaScript</label><textarea id="txt" rows="7" dir="ltr">[1,2,3].map(x => x * 2)</textarea></div>`+btn("run","اجرای محدود")+result()+`<div class="subtle">کد در محیط محدود اجرا می‌شود؛ از اجرای کد ناشناس خودداری کن.</div>`;
  if(mi===9)body=field("عنوان صفحه","title","صفحه آزمایشی")+field("متن اصلی","body","به آزمایشگاه تیا خوش آمدید")+btn("run","ساخت نمونه HTML")+result();
 }else if(li===4){
  if(mi===0)body=field("سیاره","planet","زمین")+btn("run","نمایش اطلاعات")+result()+canvas();
  if(mi===1)body=field("نیم‌محور بزرگ (km)","a",150000000,"number")+field("نیم‌محور کوچک (km)","b",149000000,"number")+btn("run","نمایش ویژگی مدار")+result()+canvas();
  if(mi===2)body=field("قطر زمین (km)","earth",12742,"number")+field("قطر سیاره (km)","other",6779,"number")+btn("run","مقایسه اندازه")+result();
  if(mi===3)body=field("جرم جسم (kg)","m",70,"number")+field("جرم سیاره","planet","مریخ")+btn("run","محاسبه وزن")+result();
  if(mi===4)body=field("فاصله واقعی (km)","d",384400,"number")+field("مقیاس (km در هر cm)","scale",10000,"number")+btn("run","تبدیل مقیاس")+result();
  if(mi===5)body=field("فاصله (km)","d",384400,"number")+btn("run","محاسبه زمان نور")+result();
  if(mi===6)body=field("جرم (kg)","m",5.972e24,"number")+btn("run","محاسبه شعاع شوارتزشیلد")+result();
  if(mi===7)body=field("جرم زمین (kg)","m1",5.972e24,"number")+field("جرم قمر (kg)","m2",7.35e22,"number")+btn("run","نسبت جرم")+result();
  if(mi===8)body=field("مسافت (km)","d",225000000,"number")+field("سرعت متوسط (km/h)","v",40000,"number")+btn("run","زمان سفر تقریبی")+result();
  if(mi===9)body=field("مقدار","v",1,"number")+field("واحد","unit","AU")+btn("run","تبدیل واحد نجومی")+result();
 }else if(li===5){
  if(mi===0)body=`<div class="field"><label>اعداد با کاما</label><textarea id="txt" rows="4">12,15,18,20,22,25,27</textarea></div>`+btn("run","تحلیل داده")+result();
  if(mi===1)body=field("داده‌ها","data","4,8,6,5,3,9,10")+btn("run","محاسبه آمار")+result();
  if(mi===2)body=field("داده‌ها","data","4,8,6,5,3,9,10")+btn("run","رسم نمودار")+canvas();
  if(mi===3)body=field("مجموعه X","x","1,2,3,4,5")+field("مجموعه Y","y","2,4,5,4,6")+btn("run","محاسبه همبستگی")+result();
  if(mi===4)body=field("داده‌ها","data","1,2,2,3,3,3,4,5,5")+btn("run","جدول فراوانی")+result();
  if(mi===5)body=field("X","x","1,2,3,4,5")+field("Y","y","2,4,5,4,6")+btn("run","برازش خطی")+result()+canvas();
  if(mi===6)body=field("تعداد نمونه","n",30,"number")+field("کمینه","min",0,"number")+field("بیشینه","max",100,"number")+btn("run","تولید داده")+result();
  if(mi===7)body=field("X","x","1,2,3,4,5")+field("Y","y","2,4,5,4,6")+btn("run","رسم پراکندگی")+canvas();
  if(mi===8)body=field("مجموعه اول","a","2,4,6,8")+field("مجموعه دوم","b","3,4,7,8")+btn("run","مقایسه مجموعه‌ها")+result();
  if(mi===9)body=field("داده‌ها","data","10,12,14,16,18,20")+field("طول پنجره","k",3,"number")+btn("run","محاسبه میانگین متحرک")+result();
 }else if(li===6){
  if(mi===0)body=field("جرم زمین (kg)","m",5.972e24,"number")+field("شعاع زمین (km)","r",6371,"number")+btn("run","محاسبه داده‌های پایه")+result();
  if(mi===1)body=field("عرض جغرافیایی اول","lat1",35.7,"number")+field("طول جغرافیایی اول","lon1",51.4,"number")+field("عرض جغرافیایی دوم","lat2",36.3,"number")+field("طول جغرافیایی دوم","lon2",59.6,"number")+btn("run","محاسبه فاصله")+result();
  if(mi===2)body=field("عرض جغرافیایی","lat",35.7,"number")+field("طول جغرافیایی","lon",51.4,"number")+btn("run","بررسی مختصات")+result();
  if(mi===3)body=field("فاصله روی نقشه (cm)","d",5,"number")+field("مقیاس (مثلاً ۱:۱۰۰۰۰)","scale",10000,"number")+btn("run","محاسبه فاصله واقعی")+result();
  if(mi===4)body=field("دامنه موج ثبت‌شده","a",5,"number")+btn("run","نمایش رابطه بزرگی")+result();
  if(mi===5)body=field("حجم تبخیر (km³)","v",100,"number")+field("زمان (روز)","t",30,"number")+btn("run","میانگین چرخه")+result();
  if(mi===6)body=field("دمای هوا (°C)","t",30,"number")+field("رطوبت نسبی (%)","rh",60,"number")+btn("run","برآورد شاخص گرما")+result();
  if(mi===7)body=field("عمق (m)","h",10,"number")+btn("run","محاسبه فشار آب")+result();
  if(mi===8)body=field("مقدار","v",100,"number")+field("واحد","unit","km")+btn("run","تبدیل واحد")+result();
  if(mi===9)body=`<div class="field"><label>موضوع اطلس</label><select id="topic"><option>چرخه سنگ</option><option>لایه‌های جو</option><option>چرخه آب</option><option>صفحات زمین‌ساختی</option><option>اقلیم</option></select></div>`+btn("run","نمایش یادداشت")+result();
 }else if(li===7){
  const entries=[
   ["ماری کوری","پژوهش‌های پیشگامانه در پرتوزایی؛ دریافت دو جایزه نوبل در دو رشته علمی."],
   ["گاه‌شمار علم","از هندسه باستان تا مکانیک کلاسیک، الکترومغناطیس، نسبیت و عصر رایانش."],
   ["فرمول‌های ریاضی","فیثاغورس: a²+b²=c² · اتحاد مربع: (a+b)²=a²+2ab+b² · دنباله حسابی: aₙ=a₁+(n−1)d"],
   ["مفاهیم ریاضی","عدد اول فقط دو مقسوم‌علیه مثبت دارد. تابع، هر ورودی مجاز را به یک خروجی مشخص نسبت می‌دهد."],
   ["مفاهیم فیزیک","نیرو باعث تغییر حرکت می‌شود. انرژی کمیتی پایسته است و می‌تواند از شکلی به شکل دیگر تبدیل شود."],
   ["مبانی هوش مصنوعی","یادگیری ماشین روشی برای استخراج الگو از داده است؛ کیفیت داده و ارزیابی درست اهمیت اساسی دارند."],
   ["واژه‌های اخترشناسی","واحد نجومی میانگین فاصله زمین تا خورشید است؛ سال نوری واحد فاصله است، نه زمان."],
   ["فناوری‌های نو","رایانش کوانتومی، مواد پیشرفته، رباتیک و زیست‌فناوری حوزه‌هایی فعال در پژوهش امروزند."],
   ["کشفیات مهم","قانون گرانش عمومی، نظریه میکروب‌ها، ساختار DNA و کشف امواج گرانشی از نقاط عطف علم‌اند."],
   ["واژه‌نامه علمی","شتاب: آهنگ تغییر سرعت · چگالی: جرم بر حجم · بسامد: تعداد چرخه در واحد زمان."]
  ];
  body=`<div class="result" style="min-height:130px"><b>${entries[mi][0]}</b><br>${entries[mi][1]}</div><div class="subtle">این مدخل برای آشنایی اولیه نوشته شده است. برای استفاده پژوهشی، منبع تخصصی و به‌روز را نیز بررسی کن.</div>`;
 }else body="";
 body+=`<div class="toolbuttons"><button class="btn ghost" id="favBtn">${state.favs.includes(li+"-"+mi)?"حذف نشان":"نشان‌کردن این بخش"}</button></div>`;
 return body;
}
function vals(ids){return Object.fromEntries(ids.map(id=>[id,document.getElementById(id)?.value]))}
function num(id){return Number($("#"+id)?.value)}
function arr(id){return ($("#"+id).value||"").split(/[,\s]+/).map(Number).filter(Number.isFinite)}
function out(s){$("#result").innerHTML=s}
function drawLine(canvasId,fn,xmin=-10,xmax=10,ymin=-10,ymax=10){let c=$("#"+canvasId);if(!c)return;let ctx=c.getContext("2d"),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.strokeStyle="#273650";ctx.lineWidth=1;for(let i=0;i<=10;i++){let x=i*w/10,y=i*h/10;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}ctx.strokeStyle="#7184a4";ctx.beginPath();let zy=h-(0-ymin)/(ymax-ymin)*h,zx=(0-xmin)/(xmax-xmin)*w;ctx.moveTo(0,zy);ctx.lineTo(w,zy);ctx.moveTo(zx,0);ctx.lineTo(zx,h);ctx.stroke();ctx.strokeStyle="#a99aff";ctx.lineWidth=2.5;ctx.beginPath();let started=false;for(let px=0;px<w;px++){let x=xmin+px/w*(xmax-xmin),y;try{y=fn(x)}catch{started=false;continue}let py=h-(y-ymin)/(ymax-ymin)*h;if(!Number.isFinite(py)||py< -h||py>2*h){started=false;continue}if(!started){ctx.moveTo(px,py);started=true}else ctx.lineTo(px,py)}ctx.stroke()}
function wireModule(li,mi){
 const run=$("#run");if(run)run.onclick=()=>{
  try{
   if(li===0){
    if(mi===0){let n=Math.max(2,Math.min(200000,num("n")||2)),a=new Uint8Array(n+1).fill(1);a[0]=a[1]=0;for(let p=2;p*p<=n;p++)if(a[p])for(let k=p*p;k<=n;k+=p)a[k]=0;let primes=[];for(let i=2;i<=n;i++)if(a[i])primes.push(i);out(`تعداد اعداد اول تا ${n.toLocaleString("en-US")}: <b>${primes.length.toLocaleString("en-US")}</b><br>نمونه: ${primes.slice(0,30).join("، ")}`);let c=$("#plot"),ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);let cols=50,cell= Math.max(3,Math.floor(c.width/cols));for(let i=0;i<Math.min(n,cols*Math.floor(c.height/cell));i++){ctx.fillStyle=a[i]?"#a99aff":"#273650";ctx.fillRect((i%cols)*cell,Math.floor(i/cols)*cell,cell-1,cell-1)}}
    if(mi===1){let n=Math.max(10,Math.min(3000,num("n")||400)),c=$("#plot"),ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);let cx=c.width/2,cy=c.height/2,scale=Math.min(c.width,c.height)/Math.sqrt(n)*.48;for(let v=1;v<=n;v++){let k=v-1,r=Math.sqrt(k),theta=k*2.399963;let x=cx+Math.cos(theta)*r*scale,y=cy+Math.sin(theta)*r*scale;if(isPrime(v)){ctx.fillStyle="#a99aff";ctx.fillRect(x,y,2.8,2.8)}}out(`مارپیچ اولام برای ${n.toLocaleString("en-US")} عدد رسم شد. نقاط روشن، اعداد اول‌اند.`)}
    if(mi===2){let n=Math.floor(num("n"));out(!Number.isSafeInteger(n)||n<0?"عدد صحیح نامعتبر است.":n<2?`${n} عدد اول نیست.`:isPrime(n)?`${n} عدد اول است.`:`${n} عدد مرکب است.<br>تجزیه: ${factor(n).join(" × ")}`)}
    if(mi===3){let n=Math.min(100000,Math.max(5,num("n"))),p=[];for(let i=2;i<=n;i++)if(isPrime(i))p.push(i);let pairs=[];for(let i=1;i<p.length;i++)if(p[i]-p[i-1]===2)pairs.push(`${p[i-1]} و ${p[i]}`);out(`تا ${n}: <b>${pairs.length}</b> جفت اول دوقلو پیدا شد.<br>${pairs.slice(0,40).join("، ")}`)}
    if(mi===4){let n=Math.min(100000,Math.max(10,num("n"))),p=[];for(let i=2;i<=n;i++)if(isPrime(i))p.push(i);let gaps=p.slice(1).map((x,i)=>x-p[i]),max=Math.max(...gaps),counts={};gaps.forEach(g=>counts[g]=(counts[g]||0)+1);out(`تعداد اول‌ها: ${p.length}<br>بزرگ‌ترین فاصله: ${max}<br>فاصله‌های پرتکرار: ${Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,7).map(x=>x[0]+": "+x[1]).join(" · ")}`);drawLine("plot",x=>gaps[Math.max(0,Math.min(gaps.length-1,Math.floor((x+10)/20*gaps.length)))]||0,-10,10,0,max+3)}
    if(mi===5){let n=Math.floor(num("n"));out(n<2||!Number.isSafeInteger(n)?"عدد باید صحیح و بزرگ‌تر از ۱ باشد.":`${n} = ${factor(n).join(" × ")}`)}
    if(mi===6){let a=BigInt($("#a").value),b=BigInt($("#b").value),op=$("#op").value,v=op==="جمع"?a+b:op==="تفریق"?a-b:op==="ضرب"?a*b: b===0n?"تقسیم بر صفر تعریف نشده است.":a/b;out("نتیجه: <b>"+v.toString()+"</b>")}
    if(mi===7){let n=Math.min(100,Math.max(1,num("n")||1)),a=0,b=1,s=[];for(let i=0;i<n;i++){s.push(a);[a,b]=[b,a+b]}out(s.join("، "))}
    if(mi===8){let fn=$("#fn").value;if(!/^[0-9xX+\-*/().\s*^]+$/.test(fn))throw Error("تابع فقط می‌تواند شامل x و عملگرهای ریاضی باشد.");drawLine("plot",x=>Function("x",`return (${fn.replace(/\^/g,"**")})`)(x));out("نمودار تابع در بازه ۱۰- تا ۱۰ رسم شد.")}
    if(mi===9){let a=num("a"),b=num("b"),shape=$("#shape").value;out(`مساحت ${shape}: <b>${(a*b).toLocaleString("en-US")}</b> واحد مربع`)}
   }
   if(li===1){
    if(mi===0){let s=num("w")*num("x")+num("v")*num("y"),o=s>=num("t")?1:0;out(`مجموع وزن‌دار: ${s.toFixed(4)}<br>خروجی پرسپترون: <b>${o}</b>`)}
    if(mi===1){let a=num("a"),w=0,rate=.15,rows=[];for(let i=0;i<Math.min(50,num("n"));i++){let x=i+1,y=a*x,error=y-w*x;w+=rate*error/(x*x||1);rows.push(w.toFixed(4))}out("وزن پس از هر گام:<br>"+rows.join(" ← "))}
    if(mi===2){let target=$("#target").value,pop=Math.min(100,Math.max(10,num("pop"))),alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz 0123456789",generation=0,best="";while(generation<400){let candidates=Array.from({length:pop},()=>Array.from({length:target.length},()=>alphabet[Math.floor(Math.random()*alphabet.length)]).join(""));candidates.sort((a,b)=>score(b,target)-score(a,target));best=candidates[0];if(best===target)break;generation++;}out(`بهترین رشته در ${generation} نسل: <b>${best}</b><br>امتیاز تطبیق: ${score(best,target)} از ${target.length}<br><small>این نمونه آموزشی تصادفی است و تضمین رسیدن به جواب در تعداد نسل محدود ندارد.</small>`)}
    if(mi===3||mi===5){let n=Math.max(3,Math.min(20,num("n")||8)),start=mi===5?num("a"):0,end=mi===5?num("b"):n*n-1,cols=Math.ceil(Math.sqrt(n*n));let path=bfs(start,end,cols,n*n);out(path?`مسیر پیدا شد؛ تعداد گام‌ها: ${path.length-1}<br>${path.join(" ← ")}`:"مسیر پیدا نشد.");drawGridPath("plot",n,path)}
    if(mi===4){let q=0,alpha=num("alpha"),r=num("r"),rows=[];for(let i=0;i<Math.min(100,num("n"));i++){q=q+alpha*(r-q);rows.push(q.toFixed(3))}out("مقادیر Q در تکرارها:<br>"+rows.join("، "))}
    if(mi===6){let a=arr("data"),b=a.filter(Number.isFinite);out(`ورودی: ${a.length} مقدار<br>مقادیر معتبر: ${b.length}<br>مرتب‌شده: ${b.sort((x,y)=>x-y).join("، ")}`)}
    if(mi===7){let t=num("t"),a=arr("data"),left=a.filter(x=>x<t),right=a.filter(x=>x>=t);out(`ویژگی کمتر از ${t}: [${left}]<br>ویژگی بزرگ‌تر یا مساوی ${t}: [${right}]`)}
    if(mi===8){let xs=arr("xs"),ys=arr("ys"),k=Math.max(1,Math.min(5,num("k")));if(xs.length!==ys.length||!xs.length)throw Error("تعداد مختصات X و Y باید برابر باشد.");let pts=xs.map((x,i)=>[x,ys[i]]),centers=pts.slice(0,k).map(p=>p.slice());for(let z=0;z<12;z++){let groups=centers.map(()=>[]);pts.forEach(p=>{let ix=centers.map(c=>Math.hypot(c[0]-p[0],c[1]-p[1])).indexOf(Math.min(...centers.map(c=>Math.hypot(c[0]-p[0],c[1]-p[1]))));groups[ix].push(p)});centers=groups.map((g,i)=>g.length?[g.reduce((s,p)=>s+p[0],0)/g.length,g.reduce((s,p)=>s+p[1],0)/g.length]:centers[i])}out("مرکزهای خوشه:<br>"+centers.map(c=>`(${c[0].toFixed(2)}, ${c[1].toFixed(2)})`).join(" · "));drawScatter("plot",pts)}
    if(mi===9){let a=arr("actual"),p=arr("pred");if(a.length!==p.length||!a.length)throw Error("طول دو فهرست باید برابر باشد.");let tp=0,tn=0,fp=0,fn=0;a.forEach((v,i)=>{if(v===1&&p[i]===1)tp++;else if(v===0&&p[i]===0)tn++;else if(v===0&&p[i]===1)fp++;else fn++});out(`درست مثبت: ${tp} · درست منفی: ${tn}<br>خطای مثبت: ${fp} · خطای منفی: ${fn}<br>دقت: ${((tp+tn)/a.length*100).toFixed(1)}٪`)}
   }
   if(li===2){
    if(mi===0){let v=num("v"),ang=num("angle")*Math.PI/180,h=num("h"),g=9.81,t=(v*Math.sin(ang)+Math.sqrt((v*Math.sin(ang))**2+2*g*h))/g,range=v*Math.cos(ang)*t,maxh=h+(v*Math.sin(ang))**2/(2*g);out(`زمان پرواز: ${t.toFixed(2)} s<br>برد افقی: ${range.toFixed(2)} m<br>بیشینه ارتفاع: ${maxh.toFixed(2)} m`);drawLine("plot",x=>h+Math.tan(ang)*x-g*x*x/(2*v*v*Math.cos(ang)**2),0,Math.max(1,range),0,maxh*1.2)}
    if(mi===1){let G=6.6743e-11,F=G*num("m1")*num("m2")/num("r")**2;out(`نیروی گرانش: <b>${F.toExponential(5)} نیوتن</b>`)}
    if(mi===2){let r=num("r"),mu=3.986004418e14,t=2*Math.PI*Math.sqrt(r**3/mu),v=Math.sqrt(mu/r);out(`سرعت مداری: ${(v/1000).toFixed(3)} km/s<br>دوره گردش: ${(t/60).toFixed(2)} دقیقه`)}
    if(mi===3){out(`جریان: <b>${(num("v")/num("r")).toFixed(4)} آمپر</b><br>توان: ${(num("v")**2/num("r")).toFixed(4)} وات`)}
    if(mi===4){let rs=arr("rs"),ser=rs.reduce((a,b)=>a+b,0),par=1/rs.reduce((a,b)=>a+1/b,0);out(`مقاومت معادل سری: ${ser} Ω<br>مقاومت معادل موازی: ${par.toFixed(4)} Ω`)}
    if(mi===5){let a=num("a"),f=num("f"),t=num("t");drawLine("plot",x=>a*Math.sin(2*Math.PI*f*x+t),-2,2,-a*1.3,a*1.3);out(`موج سینوسی با دامنه ${a} و فرکانس ${f} هرتز رسم شد.`)}
    if(mi===6){let T=2*Math.PI*Math.sqrt(num("l")/9.81);out(`دوره تناوب آونگ ساده: <b>${T.toFixed(4)} ثانیه</b><br>این رابطه برای زاویه‌های کوچک تقریب مناسبی است.`)}
    if(mi===7){let d=num("alpha")*num("l")*num("dt");out(`افزایش طول: ${d.toFixed(6)} متر<br>طول نهایی: ${(num("l")+d).toFixed(6)} متر`)}
    if(mi===8){let rho=num("m")/num("v"),p=1000*9.81*num("h");out(`چگالی: ${rho.toFixed(2)} kg/m³<br>فشار هیدروستاتیک آب: ${p.toFixed(2)} Pa`)}
    if(mi===9){out(`انرژی جنبشی: <b>${(.5*num("m")*num("v")**2).toFixed(3)} ژول</b>`)}
   }
   if(li===3){
    if(mi===0){let t=$("#txt").value;out(`تعداد نویسه: ${t.length}<br>تعداد واژه: ${t.trim()?t.trim().split(/\s+/).length:0}<br>تعداد خط: ${t.split("\n").length}`)}
    if(mi===1){let a=arr("data").sort((x,y)=>x-y);out(a.join("، "))}
    if(mi===2){let v=$("#value").value,a=num("from"),b=num("to");if(a<2||a>36||b<2||b>36)throw Error("مبنا باید بین ۲ تا ۳۶ باشد.");let n=parseInt(v,a);if(!Number.isFinite(n))throw Error("عدد ورودی با مبنای انتخاب‌شده سازگار نیست.");out(n.toString(b).toUpperCase())}
    if(mi===3){let o=JSON.parse($("#txt").value);out(`<pre dir="ltr" style="white-space:pre-wrap">${escapeHtml(JSON.stringify(o,null,2))}</pre>`)}
    if(mi===4){let t=$("#value").value,s=num("shift"),encode=t=>t.replace(/[a-z]/gi,c=>String.fromCharCode((c.charCodeAt(0)-(c<="Z"?65:97)+s+26)%26+(c<="Z"?65:97)));out(encode(t))}
    if(mi===5){let a=num("a"),b=num("b"),op=$("#op").value;out("نتیجه: "+(op==="+"?a+b:op==="−"?a-b:op==="÷"?a/b:a*b))}
    if(mi===6){let re=new RegExp($("#pattern").value,"g"),t=$("#value").value,m=[...t.matchAll(re)];out(`تعداد تطبیق: ${m.length}<br>${m.map(x=>escapeHtml(x[0])).join("، ")||"موردی پیدا نشد."}`)}
    if(mi===7){let t=$("#txt").value;out(`نویسه: ${t.length}<br>واژه: ${t.trim()?t.trim().split(/\s+/).length:0}<br>حروف بدون فاصله: ${t.replace(/\s/g,"").length}<br>خطوط: ${t.split("\n").length}`)}
    if(mi===8){let code=$("#txt").value;let worker=new Worker(URL.createObjectURL(new Blob([`onmessage=()=>{try{let r=(new Function('"use strict";return ('+${JSON.stringify(code)}+'))')();postMessage({ok:true,value:String(r)})}catch(e){postMessage({ok:false,value:e.message})}}`],{type:"text/javascript"})));worker.onmessage=e=>{out(e.data.ok?escapeHtml(e.data.value):"خطا: "+escapeHtml(e.data.value));worker.terminate()};worker.postMessage(1);setTimeout(()=>worker.terminate(),700)}
    if(mi===9){let t=$("#title").value,b=$("#body").value;out(`<pre dir="ltr" style="white-space:pre-wrap">${escapeHtml(`<h1>${t}</h1>\n<p>${b}</p>`)}</pre>`)}
   }
   if(li===4){
    if(mi===0){let names={زمین:["۱۲٬۷۴۲","۵٬۹۷۲×۱۰²⁴","۱"],مریخ:["۶٬۷۷۹","۶٫۴۲×۱۰²³","۰٫۳۸"],مشتری:["۱۳۹٬۸۲۰","۱٫۹×۱۰²⁷","۲٫۵۳"],زهره:["۱۲٬۱۰۴","۴٫۸۷×۱۰²⁴","۰٫۹۰"],زحل:["۱۱۶٬۴۶۰","۵٫۶۸×۱۰²⁶","۱٫۰۷"]};let a=names[$("#planet").value]||names["زمین"];out(`قطر تقریبی: ${a[0]} کیلومتر<br>جرم: ${a[1]} کیلوگرم<br>گرانش سطحی نسبت به زمین: ${a[2]}`);drawPlanet("plot")}
    if(mi===1){let a=num("a"),b=num("b"),e=Math.sqrt(1-b*b/(a*a));out(`خروج از مرکز: ${e.toFixed(6)}<br>نسبت b/a: ${(b/a).toFixed(6)}`);drawLine("plot",x=>b*Math.sqrt(Math.max(0,1-x*x/(a*a))),-a,a,-b*1.2,b*1.2)}
    if(mi===2){let ratio=num("other")/num("earth");out(`نسبت قطر: ${ratio.toFixed(4)} برابر زمین<br>نسبت حجم تقریبی: ${(ratio**3).toFixed(4)} برابر` )}
    if(mi===3){let g={زمین:9.81,مریخ:3.71,مشتری:24.79,زهره:8.87,ماه:1.62,زحل:10.44};out(`وزن روی ${$("#planet").value}: <b>${(num("m")*(g[$("#planet").value]||9.81)).toFixed(2)} نیوتن</b>`)}
    if(mi===4){out(`فاصله در مدل: <b>${(num("d")/num("scale")).toFixed(3)} سانتی‌متر</b>`)}
    if(mi===5){out(`زمان رسیدن نور: <b>${(num("d")/299792.458).toFixed(3)} ثانیه</b>`)}
    if(mi===6){let rs=2*6.6743e-11*num("m")/(299792458**2);out(`شعاع شوارتزشیلد: <b>${rs.toExponential(5)} متر</b><br>این مقدار یک نتیجه نظری از نسبیت عام برای جرم کروی است.`)}
    if(mi===7){out(`نسبت جرم دوم به اول: ${(num("m2")/num("m1")).toExponential(4)}`)}
    if(mi===8){let t=num("d")/num("v");out(`زمان سفر با سرعت ثابت: <b>${(t/24).toFixed(2)} روز</b><br>زمان برآوردی است و شتاب‌گیری، مسیر و پنجره پرتاب را در نظر نمی‌گیرد.`)}
    if(mi===9){let u=$("#unit").value,v=num("v"),f={AU:149597870.7,"سال نوری":9.4607e12,"پارْسِک":3.0857e13,km:1};out(`${(v*(f[u]||1)).toLocaleString("en-US")} کیلومتر`)}
   }
   if(li===5){
    if(mi===0||mi===1){let a=mi===0?$("#txt").value.split(/[,\s]+/).map(Number).filter(Number.isFinite):arr("data");out(statsText(a))}
    if(mi===2||mi===7){let x=mi===2?arr("data"):arr("x"),y=mi===7?arr("y"):x;drawBars("plot",x);out(`تعداد داده‌ها: ${x.length}`)}
    if(mi===3){let x=arr("x"),y=arr("y");out("ضریب همبستگی پیرسون: <b>"+corr(x,y).toFixed(5)+"</b>")}
    if(mi===4){let a=arr("data"),m={};a.forEach(x=>m[x]=(m[x]||0)+1);out(Object.entries(m).sort((a,b)=>+a[0]-b[0]).map(([k,v])=>`${k}: ${v} بار`).join("<br>"))}
    if(mi===5){let x=arr("x"),y=arr("y"),fit=regression(x,y);out(`شیب: ${fit.m.toFixed(4)}<br>عرض از مبدأ: ${fit.b.toFixed(4)}<br>معادله: y = ${fit.m.toFixed(3)}x + ${fit.b.toFixed(3)}`);drawLine("plot",z=>fit.m*z+fit.b,-10,10,-10,10)}
    if(mi===6){let n=Math.min(500,Math.max(1,num("n"))),a=Array.from({length:n},()=>num("min")+Math.random()*(num("max")-num("min")));out(a.map(x=>x.toFixed(2)).join("، "))}
    if(mi===8){let a=arr("a"),b=arr("b"),inter=a.filter(x=>b.includes(x)),union=[...new Set([...a,...b])];out(`اشتراک: ${inter.join("، ")}<br>اجتماع: ${union.join("، ")}`)}
    if(mi===9){let a=arr("data"),k=Math.max(1,Math.floor(num("k"))),m=a.map((_,i)=>i+k<=a.length?a.slice(i,i+k).reduce((s,x)=>s+x,0)/k:null).filter(x=>x!==null);out("میانگین‌های متحرک: "+m.map(x=>x.toFixed(2)).join("، "))}
   }
   if(li===6){
    if(mi===0){out(`جرم: ${num("m").toExponential(4)} kg<br>شعاع: ${num("r").toLocaleString("en-US")} km<br>چگالی متوسط: ${(num("m")/(4/3*Math.PI*(num("r")*1000)**3)).toFixed(0)} kg/m³`)}
    if(mi===1){let rad=x=>x*Math.PI/180,lat1=rad(num("lat1")),lat2=rad(num("lat2")),dl=rad(num("lat2")-num("lat1")),dn=rad(num("lon2")-num("lon1")),h=Math.sin(dl/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dn/2)**2,d=2*6371*Math.asin(Math.sqrt(h));out(`فاصله قوسی تقریبی: <b>${d.toFixed(2)} کیلومتر</b>`)}
    if(mi===2){let a=num("lat"),b=num("lon");out(Math.abs(a)<=90&&Math.abs(b)<=180?`مختصات از نظر بازه معتبر است.<br>عرض: ${a}° · طول: ${b}°`:"مختصات خارج از بازه مجاز است.")}
    if(mi===3){out(`فاصله واقعی: <b>${(num("d")*num("scale")/100000).toFixed(3)} کیلومتر</b>`)}
    if(mi===4){out(`این ورودی به‌تنهایی برای تعیین بزرگی زلزله کافی نیست. در مقیاس محلی، بزرگی با لگاریتم دامنه موج و تصحیح فاصله محاسبه می‌شود. دامنه واردشده: ${num("a")}`)}
    if(mi===5){out(`میانگین حجم در روز: ${(num("v")/num("t")).toFixed(3)} کیلومتر مکعب در روز`)}
    if(mi===6){let t=num("t"),rh=num("rh"),hi=-8.784695+1.61139411*t+2.338549*rh-0.14611605*t*rh-0.012308094*t*t-0.016424828*rh*rh+0.002211732*t*t*rh+0.00072546*t*rh*rh-0.000003582*t*t*rh*rh;out(`شاخص گرمای تقریبی: <b>${hi.toFixed(1)} °C</b><br>این برآورد برای شرایط گرم و رطوبت مشخص است و جایگزین هشدار رسمی هواشناسی نیست.`)}
    if(mi===7){out(`فشار آب در عمق ${num("h")} متر: <b>${(1000*9.81*num("h")).toFixed(0)} پاسکال</b> (فشار گیج)`)}
    if(mi===8){let u=$("#unit").value,v=num("v"),f={km:1000,m:1,cm:.01,mm:.001,ft:.3048};out(`${(v*(f[u]||1)).toLocaleString("en-US")} متر`)}
    if(mi===9){let t=$("#topic").value,txt={"چرخه سنگ":"سنگ‌ها در چرخه‌ای طولانی میان حالت آذرین، رسوبی و دگرگونی تغییر می‌کنند.","لایه‌های جو":"تروپوسفر، استراتوسفر، مزوسفر، ترموسفر و اگزوسفر لایه‌های اصلی جو هستند.","چرخه آب":"تبخیر، تراکم، بارش، نفوذ و رواناب بخش‌هایی از چرخه پیوسته آب‌اند.","صفحات زمین‌ساختی":"سنگ‌کره زمین به صفحه‌هایی تقسیم شده که حرکت آن‌ها در مرزها زلزله، آتشفشان و کوه‌زایی ایجاد می‌کند.","اقلیم":"اقلیم الگوی بلندمدت دما، بارش، باد و دیگر شرایط جوی یک منطقه است."};out(txt[t])}
   }
   if(li===7){out("برای این مدخل، یادداشت مرجع در صفحه نمایش داده می‌شود. برای مطالعه دقیق‌تر می‌توانی عنوان را در منابع علمی معتبر جست‌وجو کنی.")}
  }catch(e){out("خطا: "+escapeHtml(e.message||"ورودی‌ها را بررسی کن."))}
 };
 $("#favBtn").onclick=()=>toggleFav(li+"-"+mi);
}
function isPrime(n){if(n<2)return false;if(n%2===0)return n===2;for(let i=3;i*i<=n;i+=2)if(n%i===0)return false;return true}
function factor(n){let a=[];for(let p=2;p*p<=n;p++)while(n%p===0){a.push(p);n/=p}if(n>1)a.push(n);return a}
function score(a,b){let s=0;for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]===b[i])s++;return s}
function bfs(start,end,cols,total){let q=[[start]],seen=new Set([start]);while(q.length){let p=q.shift(),v=p.at(-1);if(v===end)return p;let ns=[v-1,v+1,v-cols,v+cols].filter(x=>x>=0&&x<total&&Math.abs(Math.floor(x/cols)-Math.floor(v/cols))+Math.abs(x%cols-v%cols)===1);for(let x of ns)if(!seen.has(x)){seen.add(x);q.push([...p,x])}}return null}
function drawGridPath(id,n,path){let c=$("#"+id);if(!c)return;let ctx=c.getContext("2d"),w=c.width,h=c.height,cols=Math.ceil(Math.sqrt(n*n)),cell=Math.min(w/cols,h/cols);ctx.clearRect(0,0,w,h);for(let i=0;i<n*n;i++){ctx.fillStyle=path?.includes(i)?"#8e80ff":"#233149";ctx.fillRect(i%cols*cell+2,Math.floor(i/cols)*cell+2,cell-4,cell-4)}}
function drawScatter(id,pts){let c=$("#"+id);if(!c)return;let ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);pts.forEach(p=>{ctx.fillStyle="#9e8aff";ctx.beginPath();ctx.arc(30+p[0]*25,c.height-30-p[1]*25,5,0,Math.PI*2);ctx.fill()})}
function drawBars(id,a){let c=$("#"+id);if(!c)return;let ctx=c.getContext("2d"),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);let max=Math.max(1,...a);a.forEach((v,i)=>{let bw=w/Math.max(1,a.length)-4;ctx.fillStyle="#9b8cff";ctx.fillRect(i*(bw+4),h-v/max*(h-25),bw,v/max*(h-25))})}
function drawPlanet(id){let c=$("#"+id);if(!c)return;let x=c.getContext("2d"),w=c.width,h=c.height;x.clearRect(0,0,w,h);let g=x.createRadialGradient(w*.43,h*.4,5,w*.5,h*.5,150);g.addColorStop(0,"#a5a5ff");g.addColorStop(.5,"#5269a9");g.addColorStop(1,"#10182c");x.fillStyle=g;x.beginPath();x.arc(w/2,h/2,110,0,7);x.fill();x.strokeStyle="#b6a8ff88";x.lineWidth=3;x.beginPath();x.ellipse(w/2,h/2,170,40,-.35,0,7);x.stroke()}
function statsText(a){if(!a.length)return"داده معتبری وارد نشده است.";let s=[...a].sort((x,y)=>x-y),mean=a.reduce((x,y)=>x+y,0)/a.length,med=s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2,variance=a.reduce((x,y)=>x+(y-mean)**2,0)/a.length;return `تعداد: ${a.length}<br>کمینه: ${s[0]} · بیشینه: ${s.at(-1)}<br>میانگین: ${mean.toFixed(3)} · میانه: ${med}<br>انحراف معیار جامعه: ${Math.sqrt(variance).toFixed(3)}`}
function corr(a,b){if(a.length!==b.length||!a.length)throw Error("دو مجموعه باید هم‌اندازه باشند.");let ma=a.reduce((s,x)=>s+x,0)/a.length,mb=b.reduce((s,x)=>s+x,0)/b.length,num=0,da=0,db=0;for(let i=0;i<a.length;i++){num+=(a[i]-ma)*(b[i]-mb);da+=(a[i]-ma)**2;db+=(b[i]-mb)**2}return num/Math.sqrt(da*db)}
function regression(x,y){if(x.length!==y.length||x.length<2)throw Error("حداقل دو جفت داده لازم است.");let mx=x.reduce((a,b)=>a+b,0)/x.length,my=y.reduce((a,b)=>a+b,0)/y.length,m=x.reduce((s,v,i)=>s+(v-mx)*(y[i]-my),0)/x.reduce((s,v)=>s+(v-mx)**2,0);return {m,b:my-m*mx}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toggleFav(key){if(state.favs.includes(key))state.favs=state.favs.filter(x=>x!==key);else state.favs.push(key);save();stats();renderFavs();toast("فهرست نشان‌شده‌ها به‌روز شد.")}
function renderFavs(){let el=$("#favorites");el.innerHTML=state.favs.map(k=>{let [l,m]=k.split("-").map(Number);return `<button class="module" data-fav="${k}"><span class="num">${labs[l].icon}</span><span><b>${labs[l].mods[m]}</b><small>${labs[l].name}</small></span><em>←</em></button>`}).join("")||'<div class="empty">هنوز بخشی نشان نشده است.</div>';qAll("[data-fav]").forEach(b=>b.onclick=()=>{let [l,m]=b.dataset.fav.split("-").map(Number);openModule(l,m)})}
function recent(){$("#recent").innerHTML=state.history.slice(0,4).map(x=>`<div>${escapeHtml(x.s)} <small style="color:#71809a"> · ${x.t}</small></div>`).join("")||"هنوز فعالیتی ثبت نشده است."}

function dashboardModuleFromEntry(entry){
 for(let li=0;li<labs.length;li++){
  for(let mi=0;mi<labs[li].mods.length;mi++){
   if(entry===labs[li].name+" / "+labs[li].mods[mi])return [li,mi];
  }
 }
 return null;
}
function renderDashboard(){
 const history=Array.isArray(state.history)?state.history:[];
 const favorites=Array.isArray(state.favs)?state.favs:[];
 $("#dashLabCount").textContent=digits(labs.length);
 $("#dashModuleCount").textContent=digits(labs.reduce((total,lab)=>total+lab.mods.length,0));
 $("#dashActivityCount").textContent=digits(history.length);
 $("#dashFavoriteCount").textContent=digits(favorites.length);

 const counts=labs.map((lab,index)=>({index,name:lab.name,count:history.reduce((total,item)=>total+(item&&dashboardModuleFromEntry(item.s)?.[0]===index?1:0),0)})).filter(item=>item.count>0).sort((a,b)=>b.count-a.count);
 const max=counts.length?counts[0].count:0;
 $("#dashPopular").innerHTML=counts.length?counts.slice(0,6).map(item=>'<button type="button" class="dash-popular-row" data-dash-lab="'+item.index+'"><span class="dash-popular-name">'+escapeHtml(item.name)+'</span><span class="dash-bar"><i style="width:'+(item.count/max*100)+'%"></i></span><b>'+digits(item.count)+'</b></button>').join(""):'<div class="dash-empty">هنوز فعالیتی ثبت نشده است. پس از بازکردن ابزارها، آزمایشگاه‌های استفاده‌شده اینجا نمایش داده می‌شوند.</div>';

 $("#dashRecent").innerHTML=history.length?history.slice(0,6).map(item=>{
  const target=item&&dashboardModuleFromEntry(item.s);
  const title=escapeHtml(item&&item.s||"فعالیت ثبت‌شده");
  const date=escapeHtml(item&&item.t||"");
  return '<button type="button" class="dash-recent-row" '+(target?'data-dash-open="'+target.join("-")+'"':'disabled')+'><span class="dash-recent-dot"></span><span class="dash-recent-copy"><b>'+title+'</b><small>'+date+'</small></span><em>←</em></button>';
 }).join(""):'<div class="dash-empty">هنوز فعالیتی ثبت نشده است.</div>';

 const validFavorites=favorites.map(key=>{
  const pair=String(key).split("-").map(Number);
  const lab=labs[pair[0]],module=lab&&lab.mods[pair[1]];
  return lab&&module?{key,lab,module,pair}:null;
 }).filter(Boolean).slice(0,8);
 $("#dashFavorites").innerHTML=validFavorites.length?validFavorites.map(item=>'<button type="button" class="dash-favorite" data-dash-open="'+item.pair.join("-")+'"><span>'+escapeHtml(item.lab.icon)+'</span><b>'+escapeHtml(item.module)+'</b><small>'+escapeHtml(item.lab.name)+'</small></button>').join(""):'<div class="dash-empty">هنوز بخشی نشان نشده است. می‌توانی از داخل هر ابزار، بخش دلخواهت را نشان‌دار کنی.</div>';

 qAll("[data-dash-lab]").forEach(button=>button.onclick=()=>openLab(Number(button.dataset.dashLab)));
 qAll("[data-dash-open]").forEach(button=>button.onclick=()=>{
  const pair=button.dataset.dashOpen.split("-").map(Number);
  if(labs[pair[0]]&&labs[pair[0]].mods[pair[1]])openModule(pair[0],pair[1]);
 });
 qAll("[data-dash-view]").forEach(button=>button.onclick=()=>{
  const view=button.dataset.dashView;
  show(view);
  if(view==="history")renderHistory();
  if(view==="favorites")renderFavs();
 });
}

function renderHistory(){$("#history").innerHTML=state.history.map(x=>`<div class="historyrow"><span>${escapeHtml(x.s)}</span><small>${x.t}</small></div>`).join("")||'<div class="empty">هنوز فعالیتی ثبت نشده است.</div>'}
function filterLabs(q){let term=q.toLowerCase(),ids=[];labs.forEach((l,i)=>{if((l.name+l.en+l.desc+l.mods.join("")).toLowerCase().includes(term))ids.push(i)});$("#allCards").innerHTML=ids.map(i=>card(labs[i],i)).join("")||'<div class="empty">موردی پیدا نشد.</div>';bindCards();$("#labCount").textContent=labCountText(ids.length,ids.reduce((a,i)=>a+labs[i].mods.length,0))}
drawCards();stats();recent();renderFavs();renderDashboard();
qAll("[data-view]").forEach(b=>b.onclick=()=>{let v=b.dataset.view;show(v);if(v==="history")renderHistory();if(v==="favorites")renderFavs();if(v==="dashboard")renderDashboard()});
qAll("[data-quick]").forEach(b=>b.onclick=()=>openQuick(b.dataset.quick));
const palb=$("#palb");if(palb)palb.onclick=()=>{const g=$("#globalSearch");if(g){g.focus();g.select()}};
$("#labFilter").oninput=e=>filterLabs(e.target.value);
$("#globalSearch").onkeydown=e=>{if(e.key==="Enter"){let q=e.target.value.trim().toLowerCase();if(!q)return;let found=[];labs.forEach((l,i)=>l.mods.forEach((m,j)=>{if(m.toLowerCase().includes(q)||l.name.toLowerCase().includes(q))found.push([i,j])}));if(found.length===1)openModule(...found[0]);else{show("labs","نتایج جست‌وجو");$("#labFilter").value=e.target.value;filterLabs(e.target.value)}}};
$("#theme").onclick=()=>{document.body.classList.toggle("light");writeStoredValue("tia_theme",document.body.classList.contains("light")?"light":"dark")};
if(readStoredValue("tia_theme")==="light")document.body.classList.add("light");
$("#hamb").onclick=()=>{const open=$("#side").classList.toggle("open");$("#hamb").setAttribute("aria-expanded",String(open))};
$("#full").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
document.addEventListener("keydown",e=>{if(e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();$("#globalSearch").focus()}if(e.key==="Escape"){$("#side").classList.remove("open");$("#hamb").setAttribute("aria-expanded","false")}});

/* صفحه‌های مستقل آزمایش‌ها: بازگشت از هر بخش به صفحهٔ اصلی سایت */
(()=>{
 const base=document.querySelector("base");
 const home=document.querySelector('#side [data-view="home"]');
 if(!base||!home)return;
 // On the SPA root, let the normal view handler run. Redirect only from a standalone lab page.
 const homePath=new URL(base.href,location.href).pathname;
 if(location.pathname===homePath)return;
 home.addEventListener("click",event=>{
  event.preventDefault();
  event.stopImmediatePropagation();
  location.assign(base.href);
 },true);
})();
