<div class="sp-kicker">شبیه‌ساز سنگین / فیزیک کوانتومی</div>
<h1>معادلهٔ شرودینگر دوبعدی: تونل‌زنی و تداخل ذره</h1>
<p class="sp-lead">یک ذرهٔ کوانتومی با یک بستهٔ موج نمایش داده می‌شود. روشنایی هر نقطه چگالی احتمال پیدا شدن ذره آنجاست و رنگ آن فاز موج. بسته را به یک سد بفرست و ببین بخشی از آن «از دیوار می‌گذرد»، یا از دو شکاف عبور بده و الگوی تداخل را روی پرده بسازد.</p>

<div class="sp-grid">
 <div>
  <div class="sp-stage" id="stage">
   <div class="sp-tools"><button type="button" class="sp-btn" id="fs">تمام‌صفحه</button><button type="button" class="sp-btn" id="png">ذخیره تصویر</button></div>
   <canvas id="cv" width="384" height="384" tabindex="0" role="img" aria-label="چگالی احتمال بستهٔ موج کوانتومی؛ روشنایی چگالی و رنگ فاز است. با ماوس می‌توانی دیوار پتانسیل بکشی."></canvas>
  </div>
  <div class="sp-panel" style="margin-top:12px"><h2 style="margin-bottom:4px" id="profT">آشکارساز روی پرده</h2>
   <canvas id="prof" width="900" height="140" style="width:100%;height:auto;display:block" role="img" aria-label="نمودار تعداد رسیدن ذره‌ها روی پرده"></canvas>
   <p class="sp-hint" id="profInfo"></p></div>
  <div class="sp-stats" aria-live="off">
   <div class="sp-stat"><small>زمان (واحد مدل)</small><b id="stT">0</b></div>
   <div class="sp-stat"><small>احتمال کل</small><b id="stP">-</b></div>
   <div class="sp-stat"><small>⟨x⟩ (خانه)</small><b id="stX">-</b></div>
   <div class="sp-stat"><small>پهنای σx</small><b id="stSx">-</b></div>
   <div class="sp-stat"><small>انرژی میانگین ⟨E⟩</small><b id="stE">-</b></div>
   <div class="sp-stat" id="trBox"><small>احتمال عبور (اندازه‌گیری)</small><b id="stTr">-</b></div>
   <div class="sp-stat" id="trTh"><small>احتمال عبور (نظری)</small><b id="stTh">-</b></div>
  </div>
 </div>

 <aside class="sp-panel" aria-label="کنترل‌ها">
  <h2>آزمایش</h2>
  <div class="sp-ctl"><label for="scene">صحنه</label>
   <select id="scene">
    <option value="barrier" selected>تونل‌زنی از یک سد</option>
    <option value="double">دو شکاف (یانگ)</option>
    <option value="single">یک شکاف</option>
    <option value="free">ذرهٔ آزاد (پهن‌شدن بسته)</option>
    <option value="harmonic">چاه هماهنگ (نوسانگر)</option>
    <option value="draw">پتانسیل دلخواه (دیوار بکش)</option>
   </select></div>
  <div class="sp-ctl"><label for="res">دقت شبکه</label><select id="res"><option value="256">۲۵۶ × ۲۵۶</option><option value="384" selected>۳۸۴ × ۳۸۴</option><option value="512">۵۱۲ × ۵۱۲ (سنگین)</option></select></div>
  <div class="sp-ctl" data-for="barrier double single draw"><label for="k0"><span>تکانهٔ بسته k₀</span><output id="k0O"></output></label><input type="range" id="k0" min="0.1" max="0.6" step="0.01" value="0.3"></div>
  <div class="sp-ctl" data-for="barrier"><label for="v0"><span>ارتفاع سد V₀</span><output id="v0O"></output></label><input type="range" id="v0" min="0.01" max="0.4" step="0.01" value="0.08"></div>
  <div class="sp-ctl" data-for="barrier"><label for="bw"><span>ضخامت سد (خانه)</span><output id="bwO"></output></label><input type="range" id="bw" min="2" max="30" step="1" value="10"></div>
  <div class="sp-ctl" data-for="barrier free harmonic"><label for="sg"><span>پهنای بسته σ</span><output id="sgO"></output></label><input type="range" id="sg" min="8" max="30" step="1" value="20"></div>
  <div class="sp-ctl" data-for="double single"><label for="sa"><span>پهنای شکاف a</span><output id="saO"></output></label><input type="range" id="sa" min="4" max="40" step="1" value="10"></div>
  <div class="sp-ctl" data-for="double"><label for="sd"><span>فاصلهٔ شکاف‌ها d</span><output id="sdO"></output></label><input type="range" id="sd" min="20" max="100" step="2" value="56"></div>
  <div class="sp-ctl" data-for="harmonic"><label for="om"><span>بسامد چاه ω</span><output id="omO"></output></label><input type="range" id="om" min="0.006" max="0.02" step="0.001" value="0.012"></div>
  <div class="sp-row"><button type="button" class="sp-btn main" id="run">ایست</button><button type="button" class="sp-btn" id="reset">از نو</button></div>

  <h2 style="margin-top:18px">نمایش</h2>
  <div class="sp-ctl"><label for="spd"><span>گام در هر فریم</span><output id="spdO"></output></label><input type="range" id="spd" min="1" max="40" step="1" value="16"></div>
  <div class="sp-ctl"><label for="mode">رنگ</label><select id="mode"><option value="phase" selected>چگالی و فاز</option><option value="dens">فقط چگالی</option></select></div>
  <div class="sp-ctl"><label><input type="checkbox" id="abs"> لبه‌های جاذب</label></div>
  <div class="sp-ctl" data-for="draw"><label for="brush"><span>اندازهٔ قلم</span><output id="brO"></output></label><input type="range" id="brush" min="1" max="12" step="1" value="3"></div>
  <p class="sp-hint" data-for="draw">با کشیدن روی بوم دیوار (پتانسیل بلند) می‌سازی؛ با راست‌کلیک یا کلید Shift پاک می‌شود. بسته را با «از نو» دوباره می‌فرستی.</p>
 </aside>
</div>

<section class="sp-sec">
 <h2>معادله و روش</h2>
 <div class="sp-eq">i ∂ψ/∂t = −½ ( ∂²ψ/∂x² + ∂²ψ/∂y² ) + V(x,y) ψ &nbsp;&nbsp;&nbsp; (ħ = m = ۱)</div>
 <div class="sp-eq">|ψ(x,y)|² Δx Δy = احتمال پیدا کردن ذره در آن خانه، &nbsp; Σ |ψ|² = ۱</div>
 <p>معادله با روش ویشر حل می‌شود: ψ = R + iI و R و I به‌نوبت نیم‌گام جابه‌جا حرکت می‌کنند (جهشی). این روش احتمال کل را در حد گرد‌کردن اعداد ثابت نگه می‌دارد؛ عدد «احتمال کل» باید ۱ بماند، مگر لبه‌های جاذب روشن باشند. واحدها بی‌بعدند: هر خانه ۱ واحد طول است و بستهٔ موج با تکانهٔ k با سرعت گروه <span dir="ltr">sin k</span> خانه بر واحد زمان می‌رود (روی شبکه‌ای که نیمه‌گسسته است، نه <span dir="ltr">k</span>).</p>
 <div class="sp-eq">T = [ 1 + V₀² sinh²(κw) / (4E(V₀ − E)) ]<sup>−1</sup>,  &nbsp; κ = √(2(V₀ − E))</div>
 <p>این احتمال عبور از سد مستطیلی در حالت تکانهٔ دقیق است. در صفحه، عدد «نظری» با ماتریس انتقال روی همین شبکهٔ گسسته و میانگین‌گیری روی تکانه‌های بسته حساب شده و با فرمول بالا نزدیک است.</p>
</section>

<section class="sp-sec">
 <h2>چه چیزهایی را ببین</h2>
 <ul>
  <li>در «تونل‌زنی»، انرژی بسته کمتر از ارتفاع سد است و در فیزیک کلاسیک ذره هرگز رد نمی‌شود. ولی بخشی از بسته از سد می‌گذرد. ضخامت سد را دو برابر کن و ببین احتمال عبور چقدر (به‌صورت نمایی) کم می‌شود.</li>
  <li>«احتمال عبور (اندازه‌گیری)» وقتی بسته کاملاً از سد گذشت به عدد «نظری» می‌رسد.</li>
  <li>در «دو شکاف» ذره‌ها یکی‌یکی نیستند، ولی چگالی احتمال روی پرده همان فریزهای یانگ را می‌سازد. فاصلهٔ فریزها تقریباً <span dir="ltr">Δy ≈ λL/d</span> است که λ = ۲π/k است (طول موج دوبروی).</li>
  <li>در «ذرهٔ آزاد»، پهنای بسته طبق <span dir="ltr">σ(t) = σ₀ √(1 + (t / 2σ₀²)²)</span> زیاد می‌شود؛ هرچه بسته باریک‌تر باشد، سریع‌تر پهن می‌شود (اصل عدم قطعیت).</li>
  <li>در «چاه هماهنگ» میانگین مکان ذره مثل یک نوسانگر کلاسیکی نوسان می‌کند (قضیهٔ اهرنفست) در حالی که بسته شکلش را نگه می‌دارد.</li>
 </ul>
 <div class="sp-warn" id="noWorker" hidden>مرورگرت از Worker پشتیبانی نمی‌کند؛ این شبیه‌ساز بدون آن اجرا نمی‌شود.</div>
</section>
