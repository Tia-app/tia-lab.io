<div class="sp-kicker">شبیه‌ساز سنگین / فیزیک</div>
<h1>معادلهٔ موج دوبعدی: پراش، تداخل و شکست</h1>
<p class="sp-lead">یک شبکهٔ بیش از ربع میلیون خانه‌ای، هر گام زمان معادلهٔ موج را حل می‌کند. شکاف تک و دوگانه، دو چشمه، مرز دو محیط با ضریب شکست متفاوت و جعبهٔ بسته را امتحان کن، یا با ماوس دیوار بکش و ببین موج چه می‌کند.</p>

<div class="sp-grid">
 <div>
  <div class="sp-stage" id="stage">
   <div class="sp-tools"><button type="button" class="sp-btn" id="fs">تمام‌صفحه</button><button type="button" class="sp-btn" id="png">ذخیره تصویر</button></div>
   <canvas id="cv" width="512" height="512" tabindex="0" role="img" aria-label="میدان موج دوبعدی؛ قرمز و آبی دامنهٔ مثبت و منفی‌اند. با ماوس می‌توانی دیوار بکشی یا چشمه بگذاری."></canvas>
  </div>
  <div class="sp-panel" style="margin-top:12px"><h2 style="margin-bottom:4px">شدت روی پرده</h2>
   <canvas id="prof" width="900" height="150" style="width:100%;height:auto;display:block" role="img" aria-label="نمودار میانگین زمانی شدت موج روی پردهٔ سمت راست"></canvas>
   <p class="sp-hint" id="profInfo"></p></div>
  <div class="sp-stats" aria-live="off">
   <div class="sp-stat"><small>شبکه</small><b id="stGrid">-</b></div>
   <div class="sp-stat"><small>گام زمانی</small><b id="stT">0</b></div>
   <div class="sp-stat"><small>گام در ثانیه</small><b id="stSps">-</b></div>
   <div class="sp-stat"><small>بیشینهٔ دامنه</small><b id="stMax">-</b></div>
   <div class="sp-stat"><small>انرژی (واحد دلخواه)</small><b id="stE">-</b></div>
   <div class="sp-stat"><small>انحراف انرژی</small><b id="stDE">-</b></div>
  </div>
 </div>

 <aside class="sp-panel" aria-label="کنترل‌ها">
  <h2>آزمایش</h2>
  <div class="sp-ctl"><label for="scene">صحنه</label>
   <select id="scene">
    <option value="double" selected>شکاف دوگانه (یانگ)</option>
    <option value="single">شکاف تک</option>
    <option value="two">دو چشمهٔ نقطه‌ای</option>
    <option value="refraction">شکست در مرز دو محیط</option>
    <option value="point">یک چشمهٔ نقطه‌ای و دیوار کشیدنی</option>
    <option value="box">جعبهٔ بستهٔ بازتابنده (پایستگی انرژی)</option>
   </select></div>
  <div class="sp-ctl"><label for="res">دقت شبکه</label><select id="res"><option value="512" selected>۵۱۲ × ۵۱۲</option><option value="1024">۱۰۲۴ × ۱۰۲۴ (سنگین)</option></select></div>
  <div class="sp-ctl" data-for="double single two refraction point"><label for="lam"><span>طول موج λ (خانه)</span><output id="lamO"></output></label><input type="range" id="lam" min="8" max="40" step="1" value="16"></div>
  <div class="sp-ctl" data-for="double single"><label for="sa"><span>پهنای شکاف a</span><output id="saO"></output></label><input type="range" id="sa" min="4" max="60" step="1" value="14"></div>
  <div class="sp-ctl" data-for="double"><label for="sd"><span>فاصلهٔ شکاف‌ها d</span><output id="sdO"></output></label><input type="range" id="sd" min="20" max="140" step="2" value="64"></div>
  <div class="sp-ctl" data-for="two"><label for="td"><span>فاصلهٔ دو چشمه</span><output id="tdO"></output></label><input type="range" id="td" min="16" max="140" step="2" value="48"></div>
  <div class="sp-ctl" data-for="refraction"><label for="rn"><span>ضریب شکست محیط راست</span><output id="rnO"></output></label><input type="range" id="rn" min="1" max="2.5" step="0.1" value="1.5"></div>
  <div class="sp-ctl" data-for="refraction"><label for="ra"><span>زاویهٔ تابش (درجه)</span><output id="raO"></output></label><input type="range" id="ra" min="0" max="60" step="1" value="30"></div>
  <div class="sp-ctl" data-for="double single two refraction point"><label for="amp"><span>دامنهٔ چشمه</span><output id="ampO"></output></label><input type="range" id="amp" min="0.02" max="0.3" step="0.01" value="0.1"></div>
  <div class="sp-row"><button type="button" class="sp-btn main" id="run">ایست</button><button type="button" class="sp-btn" id="clear">پاک کردن موج</button><button type="button" class="sp-btn" id="reset">از نو</button></div>

  <h2 style="margin-top:18px">نمایش</h2>
  <div class="sp-ctl"><label for="spd"><span>گام در هر فریم</span><output id="spdO"></output></label><input type="range" id="spd" min="1" max="12" step="1" value="4"></div>
  <div class="sp-ctl"><label for="view">نمایش میدان</label><select id="view"><option value="u" selected>دامنهٔ لحظه‌ای (قرمز/آبی)</option><option value="avg">میانگین شدت (تداخل)</option></select></div>

  <h2 style="margin-top:18px">ابزار ماوس</h2>
  <div class="sp-ctl"><label for="tool">با کشیدن روی بوم</label><select id="tool"><option value="draw">کشیدن دیوار</option><option value="erase">پاک کردن دیوار</option><option value="src">گذاشتن چشمهٔ نقطه‌ای</option></select></div>
  <div class="sp-ctl"><label for="brush"><span>اندازهٔ قلم</span><output id="brO"></output></label><input type="range" id="brush" min="1" max="14" step="1" value="4"></div>
  <div class="sp-row"><button type="button" class="sp-btn" id="clrSrc">حذف چشمه‌های گذاشته‌شده</button></div>
 </aside>
</div>

<section class="sp-sec">
 <h2>معادله و روش</h2>
 <div class="sp-eq">∂²u/∂t² = c² ( ∂²u/∂x² + ∂²u/∂y² ) − γ ∂u/∂t</div>
 <div class="sp-eq">u<sup>n+1</sup> = [ 2u<sup>n</sup> − (1−γ) u<sup>n−1</sup> + C² (u<sub>E</sub> + u<sub>W</sub> + u<sub>N</sub> + u<sub>S</sub> − 4u) ] / (1+γ),  &nbsp; C = cΔt/Δx ≤ 1/√2</div>
 <p>این شکل جهشی (leapfrog) از دقت مرتبهٔ دوم است. در اینجا Δx = Δt = ۱ و c = ۰٫۵ خانه در هر گام است. ضریب شکست n سرعت را به c/n تبدیل می‌کند. دیوارها u = ۰ دارند و موج را بازمی‌تابانند، و لایهٔ اسفنجی کنار لبه‌ها γ را به‌تدریج زیاد می‌کند تا موج بازنگردد.</p>
</section>

<section class="sp-sec">
 <h2>چه چیزهایی را ببین</h2>
 <ul>
  <li>در شکاف دوگانه، فاصلهٔ فریزها روی پرده تقریباً <span dir="ltr">Δy ≈ λL / d</span> است. نشانگرهای خط‌چین مکان نظری بیشینه‌ها و عدد زیر نمودار فاصلهٔ اندازه‌گیری‌شده است.</li>
  <li>پهنای شکاف را کم کن: پراش بیشتر می‌شود و موج بیشتر باز می‌شود. در شکاف تک، اولین کمینه در <span dir="ltr">sin θ = λ / a</span> است.</li>
  <li>در «شکست»، دو مقدار را بسنج: طول موج در محیط راست n برابر کوتاه می‌شود و زاویه طبق قانون اسنل <span dir="ltr">sin θ₁ = n sin θ₂</span> تغییر می‌کند.</li>
  <li>در «جعبهٔ بسته» موج هرگز انرژی از دست نمی‌دهد و عدد «انحراف انرژی» نزدیک صفر می‌ماند؛ این نشانهٔ درستی روش عددی است.</li>
  <li>با ابزار دیوار، یک شکاف یا منشور دلخواه بساز. نمای «میانگین شدت» الگوی تداخل را پایدار می‌کند.</li>
 </ul>
 <div class="sp-warn" id="noWorker" hidden>مرورگرت از Worker پشتیبانی نمی‌کند؛ این شبیه‌ساز بدون آن اجرا نمی‌شود.</div>
</section>
