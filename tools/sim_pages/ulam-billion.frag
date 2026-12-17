<div class="sp-kicker">شبیه‌ساز سنگین / ریاضیات</div>
<h1>مارپیچ اولام تا یک میلیارد و بیشتر</h1>
<p class="sp-lead">عددهای طبیعی را روی یک مارپیچ چهارگوش بنویس و فقط اول‌ها را رنگ کن. هر خانه همین لحظه آزمون اول بودن می‌شود، نه از جدول آماده. بوم را بکش، با چرخ ماوس بزرگ‌نمایی کن یا به هر عدد دلخواه بپر.</p>

<div class="sp-grid">
 <div>
  <div class="sp-stage" id="stage">
   <div class="sp-tools"><button type="button" class="sp-btn" id="fs">تمام‌صفحه</button><button type="button" class="sp-btn" id="png">ذخیره تصویر</button></div>
   <canvas id="cv" width="960" height="640" tabindex="0" role="img" aria-label="مارپیچ اولام؛ خانه‌های اول رنگی‌اند. با کلیدهای جهت‌دار جابه‌جا و با به‌اضافه و منها بزرگ‌نمایی کن."></canvas>
   <div class="sp-tip" id="tip"></div>
  </div>
  <div class="sp-stats" aria-live="polite">
   <div class="sp-stat"><small>عدد در مرکز قاب</small><b id="stCenter">1</b></div>
   <div class="sp-stat"><small>زمان رسم</small><b id="stTime">-</b></div>
   <div class="sp-stat"><small>اول در قاب</small><b id="stPrimes">-</b></div>
   <div class="sp-stat"><small>چگالی اول‌ها در قاب</small><b id="stDens">-</b></div>
   <div class="sp-stat"><small>پیش‌بینی (۱ تقسیم بر لگاریتم طبیعی n)</small><b id="stPred">-</b></div>
  </div>
  <p class="sp-hint" id="zoomHint"></p>
 </div>

 <aside class="sp-panel" aria-label="کنترل‌ها">
  <h2>نمایش</h2>
  <div class="sp-ctl"><label for="jump">رفتن به عدد</label>
   <div class="sp-row"><input type="text" id="jump" inputmode="numeric" dir="ltr" placeholder="مثلا 123456789" style="flex:1;min-width:0"><button type="button" class="sp-btn main" id="jumpGo">برو</button></div></div>
  <div class="sp-ctl"><label for="limit">حد بالای مارپیچ</label>
   <select id="limit">
    <option value="1000000000" selected>یک میلیارد (۱۰ به توان ۹)</option>
    <option value="100000000000">صد میلیارد</option>
    <option value="1000000000000000">یک کوادریلیون (۱۰ به توان ۱۵)</option>
    <option value="9007199254740991">بیشینهٔ دقیق (2 به توان 53 منهای 1)</option>
   </select></div>
  <div class="sp-ctl"><label for="zoom"><span>بزرگ‌نمایی</span><output id="zoomOut"></output></label>
   <input type="range" id="zoom" min="-5" max="9" step="1" value="2"></div>
  <div class="sp-ctl"><label for="mode">رنگ اول‌ها</label>
   <select id="mode"><option value="res" selected>بر اساس باقی‌ماندهٔ تقسیم بر ۶</option><option value="plain">یک رنگ</option></select></div>
  <div class="sp-row"><button type="button" class="sp-btn" id="home">برگشت به مرکز</button></div>

  <h2 style="margin-top:18px">عدد انتخاب‌شده</h2>
  <p class="sp-hint" id="selInfo">روی یک خانه کلیک کن.</p>

  <h2 style="margin-top:18px">شمارش اول‌ها (غربال قطعه‌ای)</h2>
  <div class="sp-ctl"><label for="cntN">تا عدد</label>
   <select id="cntN">
    <option value="1000000">۱ میلیون</option><option value="10000000">۱۰ میلیون</option><option value="100000000">۱۰۰ میلیون</option>
    <option value="1000000000" selected>۱ میلیارد</option><option value="4000000000">۴ میلیارد</option><option value="10000000000">۱۰ میلیارد (چند دقیقه روی گوشی)</option>
   </select></div>
  <div class="sp-row"><button type="button" class="sp-btn main" id="cntGo">شروع شمارش</button><button type="button" class="sp-btn" id="cntStop" disabled>لغو</button></div>
  <div class="sp-bar" aria-hidden="true"><i id="cntBar"></i></div>
  <p class="sp-hint" id="cntOut" aria-live="polite"></p>
 </aside>
</div>

<section class="sp-sec">
 <h2>این چه می‌گوید؟</h2>
 <p>استانیسلاو اولام، ریاضی‌دان لهستانی-آمریکایی، سال ۱۹۶۳ هنگام یک سخنرانی خسته‌کننده عددها را روی کاغذ در مارپیچ نوشت و دید اول‌ها روی خط‌های مورب جمع شده‌اند. دلیلش این است که هر مورب با یک چندجمله‌ای درجه دوم مثل <span dir="ltr">4n² + bn + c</span> ساخته می‌شود، و بعضی از این چندجمله‌ای‌ها، مثل <span dir="ltr">n² + n + 41</span> اولر که برای n از ۰ تا ۳۹ فقط اول می‌دهد، اول‌های بیشتری از معمول تولید می‌کنند.</p>
 <div class="sp-eq">π(x) ≈ x / ln x &nbsp;&nbsp;&nbsp; چگالی اول‌ها نزدیک n ≈ 1 / ln n</div>
 <p>قضیهٔ عددهای اول می‌گوید هرچه بالاتر برویم اول‌ها کمیاب‌تر می‌شوند. پس هر چه از مرکز دورتر شوی خانه‌های رنگی کم‌تر می‌شوند، ولی خط‌های مورب می‌مانند.</p>
</section>

<section class="sp-sec">
 <h2>چه چیزهایی را ببین</h2>
 <ul>
  <li>در بزرگ‌نمایی ۱ (هر خانه یک پیکسل) مورب‌ها را ببین. در حالت رنگ بر اساس باقی‌ماندهٔ ۶، هر اول بزرگ‌تر از ۳ یا باقی‌ماندهٔ ۱ دارد (آبی) یا ۵ (کهربایی)، و رنگ دیگری دیده نمی‌شود (فقط ۲ و ۳ سفیدند).</li>
  <li>چگالی اندازه‌گیری‌شده در قاب را با 1/ln n مقایسه کن؛ هرچه قاب بزرگ‌تر باشد به هم نزدیک‌ترند.</li>
  <li>به عدد ۱٬۰۰۰٬۰۰۰٬۰۰۰ برو و کنارش را ببین. در حد بیشینه می‌توانی تا ۹ کوادریلیون بروی، جایی که فقط آزمون میلر–رابین کار می‌کند.</li>
  <li>در شمارش، رقم نهایی را با مقدار شناخته‌شدهٔ π(x) مقایسه کن: π(۱۰⁹) برابر ۵۰٬۸۴۷٬۵۳۴ است.</li>
 </ul>
</section>

<section class="sp-sec">
 <h2>روش محاسبه</h2>
 <ul>
  <li><b>آزمون اول بودن:</b> تقسیم بر ۲۵ اول کوچک و سپس آزمون میلر–رابین قطعی. برای n کمتر از ۳٬۲۱۵٬۰۳۱٬۷۵۱ چهار پایهٔ ۲، ۳، ۵، ۷ کافی‌اند، و بالاتر از آن ۱۲ پایهٔ نخست (تا حدود ۳٫۳ در ۱۰ به توان ۲۴ قطعی) با BigInt.</li>
  <li><b>رسم:</b> قاب به نوارهای افقی تقسیم می‌شود و هر نوار روی یک Worker جدا حساب می‌شود، پس صفحه قفل نمی‌کند.</li>
  <li><b>شمارش:</b> غربال اراتستن قطعه‌ای فقط روی عددهای فرد؛ بازهٔ ۱ تا N بین Workerها تقسیم می‌شود و می‌شود لغوش کرد.</li>
  <li>در بزرگ‌نمایی منفی از هر بلوک فقط چهار خانه نمونه‌گیری می‌شود؛ پس روشنایی هر پیکسل برآورد چگالی اول‌هاست، نه رنگ دقیق خانه‌ها.</li>
 </ul>
 <div class="sp-warn" id="noWorker" hidden>مرورگرت از Worker پشتیبانی نمی‌کند؛ این صفحه بدون آن اجرا نمی‌شود. مرورگر تازه‌تری را امتحان کن.</div>
</section>
