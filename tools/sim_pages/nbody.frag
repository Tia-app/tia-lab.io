<div class="sp-kicker">شبیه‌ساز سنگین / فیزیک و فضا</div>
<h1>گرانش چندجسمی با الگوریتم بارنز–هات</h1>
<p class="sp-lead">هر ستاره بر همهٔ ستاره‌های دیگر نیرو وارد می‌کند. برای هزاران جرم، محاسبهٔ مستقیم همهٔ جفت‌ها کند است؛ بارنز–هات گروه‌های دور را یک جرم نقطه‌ای حساب می‌کند و کار را چند ده برابر سریع‌تر می‌کند. بکش تا بچرخد، با چرخ ماوس نزدیک و دور کن.</p>

<div class="sp-grid">
 <div>
  <div class="sp-stage" id="stage">
   <div class="sp-tools"><button type="button" class="sp-btn" id="fs">تمام‌صفحه</button><button type="button" class="sp-btn" id="png">ذخیره تصویر</button></div>
   <canvas id="cv" width="960" height="640" tabindex="0" role="img" aria-label="نمای سه‌بعدی ذره‌های گرانشی. برای چرخاندن بکش و برای نزدیک‌کردن چرخ ماوس را بچرخان."></canvas>
  </div>
  <div class="sp-stats" aria-live="off">
   <div class="sp-stat"><small>تعداد جرم‌ها</small><b id="stN">-</b></div>
   <div class="sp-stat"><small id="stTLab">زمان</small><b id="stT">0</b></div>
   <div class="sp-stat"><small>هر گام (میلی‌ثانیه)</small><b id="stMs">-</b></div>
   <div class="sp-stat"><small>برهم‌کنش به ازای هر جرم</small><b id="stInt">-</b></div>
   <div class="sp-stat"><small>انحراف انرژی کل</small><b id="stE">-</b></div>
   <div class="sp-stat"><small>تکانهٔ کل</small><b id="stP">-</b></div>
  </div>
  <p class="sp-hint" id="info"></p>
 </div>

 <aside class="sp-panel" aria-label="کنترل‌ها">
  <h2>صحنه</h2>
  <div class="sp-ctl"><label for="preset">پیش‌تنظیم</label>
   <select id="preset">
    <option value="galaxies" selected>برخورد دو کهکشان</option>
    <option value="plummer">خوشهٔ کروی (مدل پلامر)</option>
    <option value="solar">منظومهٔ شمسی و کمربند سیارک‌ها</option>
    <option value="kepler">مدار کپلر دو جسمی (راستی‌آزمایی)</option>
   </select></div>
  <div class="sp-ctl"><label for="nBod"><span>تعداد جرم‌ها</span><output id="nOut"></output></label><input type="range" id="nBod" min="500" max="6000" step="100" value="3200"></div>
  <div class="sp-row"><button type="button" class="sp-btn main" id="run">ایست</button><button type="button" class="sp-btn" id="reset">از نو</button></div>

  <h2 style="margin-top:18px">دقت و سرعت</h2>
  <div class="sp-ctl"><label for="theta"><span>معیار باز کردن گره θ</span><output id="thOut"></output></label><input type="range" id="theta" min="0" max="1.2" step="0.05" value="0.7"></div>
  <div class="sp-ctl"><label for="dtm"><span>گام زمانی (ضریب)</span><output id="dtOut"></output></label><input type="range" id="dtm" min="0.25" max="4" step="0.25" value="1"></div>
  <div class="sp-ctl"><label for="spd"><span>گام در هر فریم</span><output id="spOut"></output></label><input type="range" id="spd" min="1" max="20" step="1" value="2"></div>
  <div class="sp-ctl"><label for="epsm"><span>نرم‌کنندهٔ ε (ضریب)</span><output id="epOut"></output></label><input type="range" id="epsm" min="0.2" max="3" step="0.1" value="1"></div>
  <div class="sp-row"><button type="button" class="sp-btn" id="acc">سنجش دقت درخت</button></div>
  <p class="sp-hint" id="accOut" aria-live="polite"></p>

  <h2 style="margin-top:18px">نما</h2>
  <div class="sp-ctl"><label><input type="checkbox" id="trails"> ردّ حرکت</label></div>
  <div class="sp-row"><button type="button" class="sp-btn" id="vTop">از بالا</button><button type="button" class="sp-btn" id="vSide">از کنار</button><button type="button" class="sp-btn" id="vReset">نمای اولیه</button></div>
 </aside>
</div>

<section class="sp-sec">
 <h2>معادله‌ها</h2>
 <div class="sp-eq">a<sub>i</sub> = G · Σ<sub>j≠i</sub> m<sub>j</sub> (r<sub>j</sub> − r<sub>i</sub>) / ( |r<sub>j</sub> − r<sub>i</sub>|² + ε² )<sup>3/2</sup></div>
 <p>این همان قانون گرانش نیوتن است. ε نرم‌کننده است تا وقتی دو ستاره بسیار نزدیک می‌شوند، شتاب بی‌نهایت نشود.</p>
 <div class="sp-eq">باز کردن گره: &nbsp; s / d &lt; θ &nbsp;⇒&nbsp; کل گره را یک جرم نقطه‌ای در مرکز جرمش بگیر</div>
 <p>s اندازهٔ ضلع مکعب گره و d فاصلهٔ جرم تا مرکز جرم گره است. θ = ۰ یعنی هیچ گره‌ای تجمیع نمی‌شود و جواب دقیقاً همان جمع مستقیم است. هرچه θ بزرگ‌تر شود سریع‌تر ولی کم‌دقت‌تر می‌شود.</p>
 <div class="sp-eq">v ← v + a·Δt/2 ; &nbsp; x ← x + v·Δt ; &nbsp; a ← a(x) ; &nbsp; v ← v + a·Δt/2</div>
 <p>این انتگرال‌گیر «جهشی» (leapfrog) است. برخلاف روش اویلر، انرژی کل را در بازهٔ طولانی تقریباً ثابت نگه می‌دارد، و برای مدار کپلر دورهٔ تحلیلی <span dir="ltr">T = 2π √(a³ / GM)</span> را بازتولید می‌کند.</p>
</section>

<section class="sp-sec">
 <h2>چه چیزهایی را ببین</h2>
 <ul>
  <li>در برخورد کهکشان‌ها، پس از نخستین نزدیکی «دم‌های کشندی» از ستاره‌ها کشیده می‌شوند. دو رنگ نشان می‌دهد ستاره‌ها از کدام کهکشان‌اند.</li>
  <li>θ را از ۰٫۳ تا ۱٫۲ ببر و «برهم‌کنش به ازای هر جرم» و «انحراف انرژی» را کنار هم ببین: سرعت را با دقت معاوضه می‌کنی.</li>
  <li>در «مدار کپلر» دو جسم، فاصلهٔ کمینه و بیشینه همان a(1−e) و a(1+e) می‌ماند و انرژی تقریباً تغییر نمی‌کند.</li>
  <li>در منظومهٔ شمسی، زمین بعد از ۱ سال (واحد زمان این صحنه) به نقطهٔ آغاز برمی‌گردد. مدارها دایره‌ای و هم‌صفحه گرفته شده‌اند و مقیاس اندازهٔ سیاره‌ها در نقاشی واقعی نیست.</li>
  <li>«سنجش دقت درخت» چند صد جرم را هم با درخت و هم با جمع مستقیم حساب می‌کند و خطای نسبی واقعی را گزارش می‌دهد.</li>
 </ul>
 <div class="sp-warn" id="noWorker" hidden>مرورگرت از Worker پشتیبانی نمی‌کند؛ این شبیه‌ساز بدون آن اجرا نمی‌شود.</div>
</section>
