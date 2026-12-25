/* رلهٔ ایمیل رایگان با Google Apps Script (اختیاری).
   script.google.com → New project → این کد را بگذار → Project Settings → Script properties: SECRET = یک رشتهٔ تصادفی
   → Deploy → New deployment → Web app → Execute as: Me ، Who has access: Anyone → نشانی /exec را بردار. */
function doPost(e) {
  var reply = function (ok) {
    return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
  };
  try {
    var data = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!secret || data.secret !== secret) return reply(false);
    MailApp.sendEmail(String(data.to), String(data.subject), String(data.text), { name: "آزمایشگاه تیا" });
    return reply(true);
  } catch (err) {
    return reply(false);
  }
}
