'use strict';
const app = document.getElementById('app'), NS = 'http://www.w3.org/2000/svg';
function h(tag, attrs, ...kids) { return fill(document.createElement(tag), attrs, kids); }
function s(tag, attrs, ...kids) { return fill(document.createElementNS(NS, tag), attrs, kids); }
function fill(e, attrs, kids) {
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(k => k != null && k !== false)); return e;
}
const put = (e, ...kids) => { e.replaceChildren(...kids.flat(9).filter(k => k != null && k !== false)); return e; };
const text = (e, t) => { if (e.textContent !== t) e.textContent = t; };

// ---- Arabic
const AR = {
  'My VPN': 'My VPN', 'Devices': 'الأجهزة', 'Blocking': 'الحظر', 'Server': 'الخادم', 'Pages': 'الصفحات', 'Log out': 'تسجيل الخروج', 'Log in': 'تسجيل الدخول', 'Username': 'اسم المستخدم', 'Password': 'كلمة المرور',
  'just now': 'الآن', '{x} ago': 'منذ {x}', '{a} to {b}': 'من {a} إلى {b}', '{d}, {a} to {b}': '{d}، من {a} إلى {b}',
  'Cancel': 'إلغاء', 'Done': 'تم', 'Close': 'إغلاق', 'Name': 'الاسم', 'Rename': 'إعادة تسمية', 'Pause': 'إيقاف مؤقت', 'Resume': 'استئناف', 'Delete': 'حذف', 'Restart': 'إعادة تشغيل', 'Allow': 'السماح', 'Block': 'حظر', 'Remove': 'إزالة', 'Show as a table': 'عرض كجدول',
  // connect a device
  'Connect {x}': 'توصيل {x}', 'Install the WireGuard app on {x}.': 'ثبّت تطبيق WireGuard على {x}.', 'Tap +, then "Create from QR code".': 'اضغط على +، ثم اختر "Create from QR code".', 'Scan this code and turn the VPN on.': 'امسح هذا الرمز ثم شغّل الـ VPN.', 'QR code for {x}': 'رمز QR الخاص بـ {x}',
  'Anyone with this code can use your VPN. On a computer, download the file and import it into WireGuard.': 'أي شخص لديه هذا الرمز يمكنه استخدام الـ VPN الخاص بك. على الكمبيوتر، نزّل الملف ثم استورده في WireGuard.', 'Download file': 'تنزيل الملف',
  'Add a device': 'إضافة جهاز', 'Add device': 'إضافة جهاز', 'iPad': 'iPad', 'Everything through the VPN': 'كل شيء عبر الـ VPN', 'All traffic leaves from {c}, with ads blocked.': 'يخرج كل الاتصال من {c} مع حظر الإعلانات.', 'Ad blocking only': 'حظر الإعلانات فقط', 'Traffic goes out normally. Only ads and dangerous sites are stopped.': 'يخرج الاتصال كالمعتاد، وتُحظر الإعلانات والمواقع الخطرة فقط.',
  '{x} added': 'تمت إضافة {x}', 'Rename {x}': 'إعادة تسمية {x}', 'Renamed': 'تم تغيير الاسم',
  'Make a new QR code for {x}?': 'إنشاء رمز QR جديد لـ {x}؟', 'The code it uses now stops working straight away. You will need to scan the new one on {x} to connect again.': 'سيتوقف الرمز الحالي عن العمل فورًا. ستحتاج إلى مسح الرمز الجديد على {x} ليتصل من جديد.', 'Make new code': 'إنشاء رمز جديد',
  // devices page
  'Checking your devices': 'جارٍ فحص أجهزتك', 'your server': 'خادمك', 'Your server': 'خادمك', 'Ad blocking is on': 'حظر الإعلانات يعمل', 'Ad blocking is off for 10 minutes': 'توقّف حظر الإعلانات لمدة 10 دقائق', 'Device': 'الجهاز', 'All devices': 'كل الأجهزة', 'Period': 'الفترة', '24 hours': '24 ساعة', '7 days': '7 أيام', '30 days': '30 يومًا', 'Data used': 'البيانات المستخدمة', 'This month’s allowance': 'حصة هذا الشهر',
  ' down': ' تنزيل', ' up': ' رفع', 'Today': 'اليوم', 'This month': 'هذا الشهر', 'VPN address': 'عنوان VPN', 'Connected from': 'متصل من', 'Protects': 'نوع الحماية', 'New QR code': 'رمز QR جديد', 'Show QR code': 'عرض رمز QR', 'Set up QR code': 'إعداد رمز QR', 'All traffic': 'كل الاتصال', 'off': 'متوقف', 'passing through now': 'تمر الآن', 'Resets in {x}': 'يتجدّد خلال {x}', 'Not connected': 'غير متصل',
  'Pause {x}?': 'إيقاف {x} مؤقتًا؟', 'It cannot use the VPN until you resume it. Its QR code keeps working afterwards.': 'لن يستطيع استخدام الـ VPN حتى تستأنفه. سيبقى رمز QR الخاص به صالحًا بعد ذلك.', '{x} paused': 'تم إيقاف {x} مؤقتًا', '{x} resumed': 'تم استئناف {x}', 'Delete {x}?': 'حذف {x}؟', 'It loses access to the VPN straight away. To use it again you would add it as a new device.': 'سيفقد الوصول إلى الـ VPN فورًا. لاستخدامه مجددًا عليك إضافته كجهاز جديد.', 'Delete device': 'حذف الجهاز', '{x} deleted': 'تم حذف {x}',
  'The VPN is stopped': 'الـ VPN متوقف', 'No device can connect. Start it again on the Server page.': 'لا يمكن لأي جهاز الاتصال. شغّله من جديد من صفحة الخادم.', 'Add your first device': 'أضف جهازك الأول', '{x} is connected': 'متصل الآن: {x}', '{x} are connected': 'متصل الآن: {x}', 'Nothing is connected right now': 'لا يوجد جهاز متصل الآن', 'Turn the VPN on in WireGuard on one of your devices and it shows up here.': 'شغّل الـ VPN من تطبيق WireGuard على أحد أجهزتك وسيظهر هنا.', 'The Telegram proxy is stopped. Restart it on the Server page.': 'بروكسي تيليجرام متوقف. أعد تشغيله من صفحة الخادم.',
  'Paused': 'متوقف مؤقتًا', 'Connected, this device': 'متصل، هذا الجهاز', 'Connected': 'متصل', 'Last connected {x}': 'آخر اتصال {x}', 'Not connected yet': 'لم يتصل بعد', '{x} passing through': '{x} تمر الآن', 'Stopped': 'متوقف', 'ads and trackers stopped in 24 hours': 'إعلان ومتتبّع حُظرت خلال 24 ساعة', 'stopped in 24 hours. Blocking resumes in {x}.': 'حُظرت خلال 24 ساعة. يعود الحظر خلال {x}.', 'stopped in 24 hours. Blocking is off.': 'حُظرت خلال 24 ساعة. الحظر متوقف.', 'Pause blocking 10 min': 'إيقاف الحظر 10 دقائق', 'Turn blocking on': 'تشغيل الحظر', 'Ad blocking is not answering.': 'حظر الإعلانات لا يستجيب.', '{a} of {b}': '{a} من {b}',
  'Data used: {a} received and {b} sent': 'البيانات المستخدمة: {a} مستلمة و{b} مرسلة', 'received': 'مستلمة', 'sent': 'مرسلة', ' received': ' مستلمة', ' sent': ' مرسلة', 'Time': 'الوقت', 'Received': 'مستلمة', 'Sent': 'مرسلة',
  // telegram people
  'Telegram proxy': 'بروكسي تيليجرام', 'Nobody connected right now': 'لا أحد متصل الآن', '{x} connected': 'متصل الآن: {x}', 'through the VPN': 'عبر الـ VPN', 'on the same internet as {x}': 'على نفس شبكة الإنترنت مع {x}', '{x} today': '{x} اليوم', 'in 30 days': 'خلال 30 يومًا', 'A deleted device': 'جهاز محذوف', 'Nobody has used the proxy yet. Copy its link from the Server page and open it in Telegram.': 'لم يستخدم أحد البروكسي بعد. انسخ رابطه من صفحة الخادم وافتحه في تيليجرام.', 'People on the same internet connection share one address, so they show up as one. Addresses stay on your server for 30 days.': 'من يستخدمون نفس شبكة الإنترنت يشتركون في عنوان واحد، فيظهرون كشخص واحد. تُحفظ العناوين على خادمك لمدة 30 يومًا.',
  // blocking page
  'Checking ad blocking': 'جارٍ فحص حظر الإعلانات', 'Site': 'الموقع', 'Show': 'عرض', 'Everything': 'الكل', 'Blocked': 'محظور', 'Search sites': 'ابحث عن موقع', 'Stopped each hour': 'المحظور كل ساعة', 'Blocked most': 'الأكثر حظرًا', 'Your own rules': 'قواعدك الخاصة', 'Recent lookups': 'آخر الطلبات', 'Ad blocking is not answering': 'حظر الإعلانات لا يستجيب', '{x} stopped': 'حُظر {x}', 'Ad blocking is off': 'حظر الإعلانات متوقف', 'In the last 24 hours, {p} of {n} from your devices were blocked.': 'خلال آخر 24 ساعة، حُظر {p} من {n} من أجهزتك.', 'It turns itself back on in {x}.': 'سيعود للعمل تلقائيًا خلال {x}.', 'It stays off until you turn it on.': 'سيبقى متوقفًا حتى تشغّله.',
  'Pause 10 minutes': 'إيقاف 10 دقائق', 'Pause an hour': 'إيقاف ساعة', 'Ad blocking is off for an hour': 'توقّف حظر الإعلانات لمدة ساعة', '{x} is allowed': 'تم السماح بـ {x}', '{x} is blocked': 'تم حظر {x}', 'Rule for {x} removed': 'أُزيلت قاعدة {x}', 'Ads and trackers stopped each hour': 'الإعلانات والمتتبّعات المحظورة كل ساعة', 'stopped': 'محظورة', 'lookups': 'طلبات', 'Hour': 'الساعة', 'Lookups': 'الطلبات', 'Nothing blocked in the last 24 hours.': 'لم يُحظر شيء خلال آخر 24 ساعة.', 'Always allowed': 'مسموح دائمًا', 'Always blocked': 'محظور دائمًا', 'If a site breaks, allow it here. You can also block any site you like.': 'إذا تعطّل موقع، اسمح به هنا. يمكنك أيضًا حظر أي موقع تريده.', '{x} ({n} entries)': '{x} ({n} عنوان)', 'Block lists in use: {x}. Lookups are kept on your server for 7 days.': 'قوائم الحظر المستخدمة: {x}. تُحفظ الطلبات على خادمك لمدة 7 أيام.', '{x} at {t}': '{x} في {t}', 'Dangerous site': 'موقع خطر', 'Allow {x}': 'السماح بـ {x}', 'Block {x}': 'حظر {x}', 'No lookups match that search.': 'لا توجد نتائج لهذا البحث.', 'No lookups yet.': 'لا توجد طلبات بعد.',
  // server page
  'Checking your server': 'جارٍ فحص خادمك', 'Restart the whole server?': 'إعادة تشغيل الخادم بالكامل؟', 'The VPN and the Telegram proxy drop for about a minute, then come back by themselves.': 'سينقطع الـ VPN وبروكسي تيليجرام لنحو دقيقة، ثم يعودان تلقائيًا.', 'Restart server': 'إعادة تشغيل الخادم', 'Restarting. Back in about a minute.': 'جارٍ إعادة التشغيل. سيعود خلال دقيقة تقريبًا.', 'Scan this with a phone, or open the link on the device where you use Telegram.': 'امسح الرمز بالهاتف، أو افتح الرابط على الجهاز الذي تستخدم عليه تيليجرام.', 'QR code for the Telegram proxy': 'رمز QR لبروكسي تيليجرام', 'Anyone with this link can use your proxy, so share it only with people you trust.': 'أي شخص لديه هذا الرابط يمكنه استخدام البروكسي، فلا تشاركه إلا مع من تثق بهم.', 'Link copied': 'تم نسخ الرابط', 'Copy link': 'نسخ الرابط', 'Open in Telegram': 'فتح في تيليجرام', 'Show link': 'عرض الرابط', 'Copying is blocked in this browser. Select the text and copy it.': 'النسخ محظور في هذا المتصفح. حدّد النص وانسخه.',
  'Resources': 'الموارد', 'Upkeep': 'الصيانة', 'Change password': 'تغيير كلمة المرور', 'This logs you out on every device. It does not change the AdGuard password.': 'سيُسجَّل خروجك من كل الأجهزة. لن تتغير كلمة مرور AdGuard.', 'Password changed. Log in again.': 'تم تغيير كلمة المرور. سجّل الدخول من جديد.', 'Current password': 'كلمة المرور الحالية', 'New password, 12 characters or more': 'كلمة المرور الجديدة، 12 حرفًا أو أكثر', 'More ad blocking settings': 'إعدادات إضافية لحظر الإعلانات', 'Block lists, per-device rules and safe search are in AdGuard, with its own password.': 'قوائم الحظر وقواعد كل جهاز والبحث الآمن موجودة في AdGuard، وله كلمة مرور خاصة به.', 'Open AdGuard': 'فتح AdGuard',
  'VPN': 'VPN', 'WireGuard, for all your devices': 'WireGuard لكل أجهزتك', 'Ad blocking': 'حظر الإعلانات', 'Works without the VPN': 'يعمل بدون الـ VPN', 'Your server is not answering': 'خادمك لا يستجيب', '{x} is stopped': 'متوقف: {x}', '{x} are stopped': 'متوقف: {x}', 'Everything is running': 'كل شيء يعمل', 'Your server in {c} has been up for {x}.': 'خادمك في {c} يعمل منذ {x}.', 'Your server has been up for {x}.': 'خادمك يعمل منذ {x}.', 'Restart {x}': 'إعادة تشغيل {x}', 'Restart {x}?': 'إعادة تشغيل {x}؟', 'Every device drops for up to half a minute, then reconnects by itself.': 'ستنقطع كل الأجهزة لنصف دقيقة على الأكثر، ثم تعود للاتصال تلقائيًا.', 'Sites stop loading on your devices for a few seconds.': 'ستتوقف المواقع عن التحميل على أجهزتك لثوانٍ قليلة.', 'Telegram drops for a few seconds.': 'سينقطع تيليجرام لثوانٍ قليلة.', '{x} restarted': 'أُعيد تشغيل {x}',
  'Processor': 'المعالج', 'Memory': 'الذاكرة', 'Storage': 'التخزين', 'Only outgoing data counts': 'تُحتسب البيانات الصادرة فقط', 'Data this month': 'بيانات هذا الشهر', 'System updates checked': 'آخر فحص لتحديثات النظام', 'Not yet': 'ليس بعد', 'Restart needed': 'يحتاج إعادة تشغيل', 'Tonight at 4:00': 'الليلة الساعة 4:00', 'No': 'لا', 'Not found': 'غير موجودة', 'Server address': 'عنوان الخادم', 'Data counted since': 'بداية احتساب البيانات',
  'Use dark mode': 'الوضع الداكن', 'Use light mode': 'الوضع الفاتح',
  // messages from the server
  'Cannot reach your server. Check that the VPN is on.': 'تعذّر الوصول إلى خادمك. تأكد من تشغيل الـ VPN.', 'The server could not do that. Try again.': 'لم يتمكن الخادم من تنفيذ ذلك. حاول من جديد.', 'The server could not do that. Check the Server page, then try again.': 'لم يتمكن الخادم من تنفيذ ذلك. راجع صفحة الخادم ثم حاول من جديد.', 'Ad blocking is not answering. Restart it on the Server page.': 'حظر الإعلانات لا يستجيب. أعد تشغيله من صفحة الخادم.', 'This device was set up before this dashboard, so its key is not stored here. Make a new QR code to replace it.': 'أُعدّ هذا الجهاز قبل لوحة التحكم هذه، فمفتاحه غير محفوظ هنا. أنشئ رمز QR جديدًا بدلًا منه.', 'Use a name between 1 and 32 characters.': 'استخدم اسمًا من 1 إلى 32 حرفًا.', 'You already have a device called {x}. Pick another name.': 'لديك جهاز باسم {x} بالفعل. اختر اسمًا آخر.', 'That device no longer exists.': 'هذا الجهاز لم يعد موجودًا.', 'There is no room for another device. Delete one first.': 'لا يوجد مكان لجهاز آخر. احذف جهازًا أولًا.', 'You are using {x} right now, so this would cut you off. Open the dashboard on another device to do it.': 'أنت تستخدم {x} الآن، وهذا سيقطع اتصالك. افتح لوحة التحكم من جهاز آخر للقيام بذلك.', 'Enter a site like example.com.': 'أدخل موقعًا مثل example.com.', 'Too many wrong passwords. Wait five minutes, then try again.': 'محاولات خاطئة كثيرة. انتظر خمس دقائق ثم حاول من جديد.', 'That username or password is not right.': 'اسم المستخدم أو كلمة المرور غير صحيحة.', 'Your current password is not right.': 'كلمة المرور الحالية غير صحيحة.', 'Use at least 12 characters for the new password.': 'استخدم 12 حرفًا على الأقل لكلمة المرور الجديدة.', 'Log in to continue.': 'سجّل الدخول للمتابعة.', 'Open the dashboard at its own address.': 'افتح لوحة التحكم من عنوانها الأصلي.',
};
// counted words: one, two, 3 to 10, 11 to 99, hundreds
const AR_COUNT = { ad: ['إعلانًا واحدًا', 'إعلانين', 'إعلانات', 'إعلانًا', 'إعلان'], minute: ['دقيقة واحدة', 'دقيقتين', 'دقائق', 'دقيقة', 'دقيقة'], hour: ['ساعة واحدة', 'ساعتين', 'ساعات', 'ساعة', 'ساعة'], day: ['يوم واحد', 'يومين', 'أيام', 'يومًا', 'يوم'], device: ['جهاز واحد', 'جهازان', 'أجهزة', 'جهازًا', 'جهاز'], lookup: ['طلب واحد', 'طلبين', 'طلبات', 'طلبًا', 'طلب'], person: ['شخص واحد', 'شخصان', 'أشخاص', 'شخصًا', 'شخص'], 'other person': ['شخص آخر', 'شخصان آخران', 'أشخاص آخرين', 'شخصًا آخر', 'شخص آخر'], 'ad or tracker': ['إعلان واحد', 'إعلانان', 'إعلانات ومتتبّعات', 'إعلانًا ومتتبّعًا', 'إعلان ومتتبّع'] };
// always starts in English; Arabic only after someone picks it here
let lang = (() => { try { return localStorage.getItem('language') === 'ar' ? 'ar' : 'en'; } catch (e) { return 'en'; } })();
const rtl = () => lang === 'ar', ltr = t => rtl() ? '\u2066' + t + '\u2069' : t;
function T(k, v) { let t = rtl() && AR[k] || k; if (v) t = t.replace(/\{(\w)\}/g, (m, n) => n in v ? (rtl() ? '\u2068' + v[n] + '\u2069' : v[n]) : m); return t; }
const PATTERNS = Object.keys(AR).filter(k => /^You .*\{x\}/.test(k)).map(k => [k, new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace('{x}', '(.+)') + '$')]);
function fromServer(m) { for (const [k, re] of PATTERNS) { const f = re.exec(m); if (f) return T(k, { x: f[1] }); } return T(m); }
function setLang(l) { lang = l; document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; document.title = T('My VPN'); }
function themeButton() {
  const root = document.documentElement, dark = () => root.dataset.theme === 'dark';
  const icon = () => dark() ? s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('circle', { cx: 12, cy: 12, r: 4.5 }), s('path', { d: 'M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5' })) : s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: 'M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2Z' }));
  const label = () => T(dark() ? 'Use light mode' : 'Use dark mode');
  const b = h('button', { class: 'btn plain icon', 'aria-label': label(), title: label(), onclick: () => { root.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { } b.setAttribute('aria-label', label()); b.title = label(); put(b, icon()); } }, icon()); return b;
}
function langButton() { const to = rtl() ? 'en' : 'ar'; return h('button', { class: 'btn plain', lang: to, dir: to === 'ar' ? 'rtl' : 'ltr', onclick: () => { try { localStorage.setItem('language', to); } catch (e) { } setLang(to); if (document.querySelector('.login')) { put(app); showLogin(); } else route(); } }, to === 'ar' ? 'العربية' : 'English'); }

// ---- where the server is: the city from the installer, or simply "your server"
let place = {};
const city = () => (rtl() ? place.city_ar || place.city : place.city) || null;

// ---- line icons
const ICONS = { devices: 'M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19ZM9.5 20.5V14h5v6.5', blocking: 'M12 3.5 5 6v5.6c0 4.2 2.8 7.4 7 8.9 4.2-1.5 7-4.7 7-8.9V6ZM9 12l2.2 2.2L15.2 10', server: 'M5.5 4.5h13A1.5 1.5 0 0 1 20 6v3.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 9.5V6a1.5 1.5 0 0 1 1.5-1.5ZM5.5 13h13a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18v-3.5A1.5 1.5 0 0 1 5.5 13ZM7.5 7.8h.01M7.5 16.3h.01M11 7.8h5.5M11 16.3h5.5',
  phone: 'M8.5 3h7A1.5 1.5 0 0 1 17 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19.5v-15A1.5 1.5 0 0 1 8.5 3ZM11 18h2', laptop: 'M6.5 5h11A1.5 1.5 0 0 1 19 6.5V15H5V6.5A1.5 1.5 0 0 1 6.5 5ZM2.5 18.5h19', tablet: 'M6.5 3h11A1.5 1.5 0 0 1 19 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3ZM11 18h2', tv: 'M4.5 5h15A1.5 1.5 0 0 1 21 6.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5ZM8.5 20.5h7', other: 'M4.5 5h9A1.5 1.5 0 0 1 15 6.5V8M9 16H4.5A1.5 1.5 0 0 1 3 14.5v-8A1.5 1.5 0 0 1 4.5 5M6 19.5h4M14 11h5a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 19 20h-5a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 14 11Z',
  telegram: 'M20.5 4 3.5 10.7l5.2 2.100L18 6.5l-7 7.8v5.2l2.9-3.2 3.8 2.7Z', down: 'M12 4v10M8 10.5l4 4 4-4M4.5 15.5V18A1.5 1.5 0 0 0 6 19.5h12a1.5 1.5 0 0 0 1.5-1.5v-2.5', up: 'M12 14.5v-10M8 8l4-4 4 4M4.5 15.5V18A1.5 1.5 0 0 0 6 19.5h12a1.5 1.5 0 0 0 1.5-1.5v-2.5', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4.3l2.8 1.7', out: 'M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14M10.5 12H20M16.5 8.5 20 12l-3.5 3.5', check: 'M7.5 12.3l3 3 6-6.3', plus: 'M12 5v14M5 12h14' };
const ic = (n, c) => s('svg', { class: 'ic' + (c ? ' ' + c : ''), viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: ICONS[n] }));
const kind = n => /ipad|tablet|تابلت|آيباد/i.test(n) ? 'tablet' : /phone|mobile|pixel|galaxy|هاتف|جوال|موبايل/i.test(n) ? 'phone' : /mac|laptop|book|pc|computer|حاسوب|لابتوب/i.test(n) ? 'laptop' : /\btv\b|تلفاز|تلفزيون/i.test(n) ? 'tv' : 'other';

// ---- words and numbers
function size(b) { const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0; while (b >= 1000 && i < 4) { b /= 1024; i++; } return ltr((i && b < 10 ? b.toFixed(1) : Math.round(b)) + ' ' + u[i]); }
function speed(b) { const m = b * 8; return ltr(m < 1000 ? '0 Kbps' : m < 1e6 ? Math.round(m / 1e3) + ' Kbps' : (m / 1e6).toFixed(m < 1e7 ? 1 : 0) + ' Mbps'); }
function many(n, one, more) { if (!rtl()) return manyEn(n, one, more); const f = AR_COUNT[one], m = n % 100; return n === 1 ? f[0] : n === 2 ? f[1] : n.toLocaleString('en') + ' ' + (m >= 3 && m <= 10 ? f[2] : m >= 11 ? f[3] : f[4]); }
const manyEn = (n, one, more) => n.toLocaleString('en') + ' ' + (n === 1 ? one : more || one + 's');
function ago(t, now) { const d = Math.max(0, now - t); return d < 90 ? T('just now') : T('{x} ago', { x: d < 5400 ? many(Math.round(d / 60), 'minute') : d < 129600 ? many(Math.round(d / 3600), 'hour') : many(Math.round(d / 86400), 'day') }); }
function span(d) { return d < 5400 ? many(Math.max(1, Math.round(d / 60)), 'minute') : d < 172800 ? many(Math.round(d / 3600), 'hour') : many(Math.round(d / 86400), 'day'); }
const iso = t => '\u2068' + t + '\u2069';
const list = a => a.length < 2 ? a[0] || '' : rtl() ? a.slice(0, -1).map(iso).join('، ') + ' و' + iso(a[a.length - 1]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const day = (t, o) => new Date(t).toLocaleDateString(rtl() ? 'ar-IQ-u-nu-latn-ca-gregory' : 'en-GB', o || { day: 'numeric', month: 'short' });
const clock = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

// ---- server
class Refused extends Error { constructor(m, c) { super(m); this.code = c; } }
async function call(path, body) {
  let r;
  try { r = await fetch('/api/' + path, body === undefined ? { cache: 'no-store' } : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch (e) { reach(false); throw new Refused(T('Cannot reach your server. Check that the VPN is on.'), 0); }
  reach(true);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 401 && path !== 'login') showLogin(); throw new Refused(fromServer(d.error || T('The server could not do that. Try again.')), r.status); }
  return d;
}
let toastTimer;
function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3500); }
async function act(btn, fn) { if (btn) btn.disabled = true; try { return await fn(); } catch (e) { toast(e.message); } finally { if (btn) btn.disabled = false; } }

// ---- dialogs
function dialog(title, ...kids) {
  const d = h('dialog', { 'aria-label': title }, h('h2', null, title), ...kids);
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal(); return d;
}
function confirmBox(title, body, yes, fn, risk) {
  const err = h('p', { class: 'err', role: 'alert', hidden: true });
  const go = h('button', { class: 'btn main' + (risk ? ' risk' : ''), onclick: async () => { go.disabled = true; try { await fn(); d.close(); } catch (e) { err.hidden = false; err.textContent = e.message; go.disabled = false; } } }, yes);
  const d = dialog(title, h('div', { class: 'stack' }, h('p', null, body), err, h('div', { class: 'btns' }, go, h('button', { class: 'btn', onclick: () => d.close() }, T('Cancel')))));
}
const svgUrl = x => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x);
async function copy(t, said) { try { if (navigator.clipboard) await navigator.clipboard.writeText(t); else { const a = h('textarea', { readonly: true, class: 'offscreen' }); a.value = t; (document.querySelector('dialog[open]') || document.body).append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) throw 0; } toast(said); } catch (e) { toast(T('Copying is blocked in this browser. Select the text and copy it.')); } }
function showConfig(p) {
  const file = p.name.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 15) || 'vpn';
  const save = () => { const a = h('a', { href: URL.createObjectURL(new Blob([p.conf], { type: 'application/octet-stream' })), download: file + '.conf' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const d = dialog(T('Connect {x}', { x: p.name }), h('div', { class: 'stack' },
    h('ol', { class: 'steps' }, h('li', null, T('Install the WireGuard app on {x}.', { x: p.name })), h('li', null, T('Tap +, then "Create from QR code".')), h('li', null, T('Scan this code and turn the VPN on.'))),
    h('div', { class: 'qr' }, h('img', { src: svgUrl(p.qr), alt: T('QR code for {x}', { x: p.name }) })),
    h('p', { class: 'quiet small' }, T('Anyone with this code can use your VPN. On a computer, download the file and import it into WireGuard.')),
    h('div', { class: 'btns' }, h('button', { class: 'btn main', onclick: () => d.close() }, T('Done')), h('button', { class: 'btn', onclick: save }, T('Download file')))));
}
function addDevice() {
  const err = h('p', { class: 'err', role: 'alert', hidden: true }), name = h('input', { type: 'text', name: 'name', maxlength: 32, required: true, autocomplete: 'off', placeholder: 'iPad' }), go = h('button', { class: 'btn main' }, T('Add device'));
  const option = (v, t, b, on) => h('label', { class: 'choice' }, h('input', { type: 'radio', name: 'mode', value: v, checked: on }), h('b', null, t), h('span', { class: 'quiet small' }, b));
  const d = dialog(T('Add a device'), h('form', { onsubmit: async e => {
    e.preventDefault(); go.disabled = true; err.hidden = true;
    try { const p = await call('devices', { name: name.value, mode: new FormData(e.target).get('mode') }); d.close(); toast(T('{x} added', { x: p.name })); showConfig(p); poll(); }
    catch (x) { err.textContent = x.message; err.hidden = false; go.disabled = false; }
  } }, h('label', { class: 'field' }, T('Name'), name),
    h('fieldset', null, option('all', T('Everything through the VPN'), T('All traffic leaves from {c}, with ads blocked.', { c: city() || T('your server') }), true), option('dns', T('Ad blocking only'), T('Traffic goes out normally. Only ads and dangerous sites are stopped.'))),
    err, h('div', { class: 'btns' }, go, h('button', { class: 'btn', type: 'button', onclick: () => d.close() }, T('Cancel')))));
}
function rename(dev) {
  const err = h('p', { class: 'err', role: 'alert', hidden: true }), name = h('input', { type: 'text', maxlength: 32, required: true, value: dev.name });
  const d = dialog(T('Rename {x}', { x: dev.name }), h('form', { onsubmit: async e => { e.preventDefault(); try { await call(`devices/${dev.id}/rename`, { name: name.value }); d.close(); toast(T('Renamed')); poll(); } catch (x) { err.textContent = x.message; err.hidden = false; } } },
    h('label', { class: 'field' }, T('Name'), name), err, h('div', { class: 'btns' }, h('button', { class: 'btn main' }, T('Rename')), h('button', { class: 'btn', type: 'button', onclick: () => d.close() }, T('Cancel')))));
  name.select();
}
function newCode(dev) {
  confirmBox(T('Make a new QR code for {x}?', { x: dev.name }), T('The code it uses now stops working straight away. You will need to scan the new one on {x} to connect again.', { x: dev.name }), T('Make new code'),
    async () => { const p = await call(`devices/${dev.id}/newkey`, {}); setTimeout(() => showConfig(p)); poll(); }, true);
}

// ---- chart: received and sent, stacked on one scale
function niceTop(v) { if (v <= 0) return 1024 * 1024; const p = 1024 ** Math.floor(Math.log(v) / Math.log(1024)), n = v / p; for (const k of [1, 2, 4, 5, 10, 20, 40, 50, 100, 200, 400, 500, 1000, 1024]) if (n <= k) return k * p; return v; }
function bars(host, pts, o) {
  const draw = () => {
    const W = host.clientWidth; if (!W) return;
    const H = o.height || 230, L = o.left || 58, B = 26, T = 8, iw = W - L, ih = H - B - T, top = o.top(Math.max(...pts.map(p => p.d + (p.u || 0)), 0)), bw = Math.min(44, iw / pts.length), gap = bw > 9 ? Math.min(6, bw * .3) : 2;
    const y = v => T + ih - v / top * ih, svg = s('svg', { role: 'img', 'aria-label': o.label, viewBox: `0 0 ${W} ${H}` });
    for (const f of [0, .5, 1]) svg.append(s('line', { class: 'grid', x1: L, x2: W, y1: y(top * f), y2: y(top * f) }), s('text', { x: L - 8, y: y(top * f) + 4, 'text-anchor': 'end' }, f ? o.value(top * f) : '0'));
    const cap = (x, yy, w, hh, c) => { const r = Math.min(4, w / 2, hh); return s('path', { class: c, d: `M${x},${yy + hh}V${yy + r}Q${x},${yy} ${x + r},${yy}H${x + w - r}Q${x + w},${yy} ${x + w},${yy + r}V${yy + hh}Z` }); };
    const every = Math.max(1, Math.ceil(74 / bw));
    pts.forEach((p, i) => {
      const x = L + i * bw, w = Math.max(1.5, bw - gap), bx = x + (bw - w) / 2, dh = p.d / top * ih, uh = (p.u || 0) / top * ih, g = s('g', { class: 'bar', tabindex: pts.length > 31 ? null : 0 }, s('rect', { class: 'hit', x, y: T, width: bw, height: ih }));
      if (dh > .4) g.append(uh > 3 ? s('rect', { class: 'd', x: bx, y: T + ih - dh, width: w, height: dh }) : cap(bx, T + ih - dh, w, dh, 'd'));
      if (uh > .4) { const lift = dh > 3 && uh > 3 ? 2 : 0; g.append(cap(bx, T + ih - dh - uh, w, Math.max(.5, uh - lift), 'u')); }
      const show = () => { put(tip, h('div', null, p.t), o.rows(p).map(r => h('div', null, h('b', null, r[1]), ' ' + r[0]))); tip.hidden = false; const half = tip.offsetWidth / 2; tip.style.left = Math.min(Math.max(x + bw / 2 + 18, half + 4), host.offsetWidth - half) + 'px'; tip.style.top = Math.max(y(p.d + (p.u || 0)) + (o.pad || 40), tip.offsetHeight + 2) + 'px'; };
      g.addEventListener('pointerenter', show); g.addEventListener('pointerdown', show); g.addEventListener('focus', show); g.addEventListener('pointerleave', () => tip.hidden = true); g.addEventListener('blur', () => tip.hidden = true);
      svg.append(g); if (i % every === 0) svg.append(s('text', { x: Math.min(x + bw / 2, W - 18), y: H - 6, 'text-anchor': 'middle' }, p.axis));
    });
    put(plot, svg);
  };
  const plot = h('div'), tip = h('div', { class: 'tip num', hidden: true });
  put(host, o.key, plot, tip); draw(); let last = host.clientWidth;
  if (host.ro) host.ro.disconnect(); host.ro = new ResizeObserver(() => { if (host.clientWidth !== last) { last = host.clientWidth; draw(); } }); host.ro.observe(host);
}
const table = (heads, rows) => h('details', { class: 'tbl' }, h('summary', null, T('Show as a table')), h('div', { class: 'scroll', tabindex: 0 }, h('table', { class: 'num' }, h('thead', null, h('tr', null, heads.map(x => h('th', null, x)))), h('tbody', null, rows.map(r => h('tr', null, r.map(c => h('td', null, c))))))));

// ---- frame
const pill = h('span', { class: 'pill', role: 'status' });
function reach(ok) { pill.classList.toggle('on', ok); text(pill, T(ok ? 'Connected' : 'Not connected')); }
let timer, tick = null, view = null, state = null, lost = false;
function shell(name) {
  const tab = (id, t) => h('a', { href: '#' + id, 'aria-current': id === name ? 'page' : null }, ic(id), t);
  const main = h('main'); if (pill.textContent) reach(pill.classList.contains('on'));
  put(app, h('div', { class: 'wrap' }, h('header', { class: 'top' }, h('span', { class: 'brand', dir: 'ltr' }, h('img', { src: '/icon.svg', alt: 'My VPN' })),
    h('nav', { class: 'tabs', 'aria-label': T('Pages') }, tab('devices', T('Devices')), tab('blocking', T('Blocking')), tab('server', T('Server'))),
    h('div', { class: 'ends' }, themeButton(), langButton(), h('button', { class: 'btn plain icon', 'aria-label': T('Log out'), title: T('Log out'), onclick: async () => { await act(null, () => call('logout', {})); showLogin(); } }, ic('out', 'turn')))), main, h('footer', { class: 'foot' }, pill)));
  return main;
}
function loop(fn, ms) { clearTimeout(timer); const me = tick = fn; const go = async () => { if (tick !== me) return; if (!document.hidden) { try { await fn(); } catch (e) { } } if (tick === me) timer = setTimeout(go, ms); }; return go(); }
const poll = () => tick && tick().catch(() => { });
document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
function route() { document.querySelectorAll('dialog').forEach(d => d.close()); view = location.hash.slice(1) || 'devices'; ({ blocking: blockingPage, server: serverPage }[view] || devicesPage)(); scrollTo(0, 0); }
addEventListener('hashchange', route);

function showLogin() {
  tick = null; clearTimeout(timer); if (document.querySelector('.login')) return;
  const err = h('p', { class: 'err', role: 'alert', hidden: true }), go = h('button', { class: 'btn main' }, T('Log in'));
  const user = h('input', { type: 'text', name: 'username', autocomplete: 'username', autocapitalize: 'none', value: 'admin', required: true }), pw = h('input', { type: 'password', name: 'password', autocomplete: 'current-password', required: true });
  put(app, h('div', { class: 'login' }, h('form', { onsubmit: async e => { e.preventDefault(); go.disabled = true; err.hidden = true; try { await call('login', { user: user.value, password: pw.value }); route(); } catch (x) { err.textContent = x.message; err.hidden = false; go.disabled = false; pw.select(); } } },
    h('img', { src: '/icon.svg', alt: '' }), h('h2', null, T('Log in')), h('label', { class: 'field' }, T('Username'), user), h('label', { class: 'field' }, T('Password'), pw), err, go, h('div', { class: 'center' }, langButton()))));
  pw.focus();
}

// ---- a skyline, modelled on Frankfurt seen from the river: windows light up with the traffic passing through
function skyline() {
  const svg = s('svg', { class: 'sky', viewBox: '0 0 270 104', 'aria-hidden': 'true' }), win = [];
  const block = (x, w, top, cols, o = {}) => { svg.append(s('path', { class: o.back ? 'back' : 'front', d: `M${x},104V${top}${o.roof || `H${x + w}`}V104Z` })); if (!cols) return; const gx = w / (cols + .6), y0 = top + (o.skip || 7); for (let y = y0; y < 97; y += 7) for (let c = 0; c < cols; c++) win.push([x + gx * (c + .55), y, gx * .5]); };
  const mast = (x, y1, y2, w) => svg.append(s('path', { class: 'mast', d: `M${x},${y1}V${y2}`, 'stroke-width': w || 1.4 }));
  block(0, 20, 78, 0, { back: true }); block(236, 34, 74, 0, { back: true }); block(120, 18, 60, 0, { back: true }); block(176, 16, 66, 0, { back: true });
  // old town hall gables, then the cathedral
  svg.append(s('path', { class: 'front', d: 'M4,104V86h3v-4h3v-4h3v-4h4v4h3v4h3v4h2v-7h3v-4h3v-5h4v5h3v4h3v7h2v-4h3v-4h3v-4h4v4h3v4h3v4h3V104Z' })); for (const [x, y] of [[14, 84], [14, 92], [34, 82], [34, 91], [54, 84], [54, 92], [24, 93], [44, 93]]) win.push([x - 1.4, y, 2.8]);
  svg.append(s('path', { class: 'front', d: 'M72,104V70l2-3 6-16 6 16 2 3V104Z' })); mast(80, 52, 42, 1.2); win.push([78.6, 75, 2.8], [78.6, 84, 2.8]);
  block(96, 20, 36, 3); mast(106, 36, 12);                                              // Main Tower
  svg.append(s('path', { class: 'front', d: 'M136,104V34h7V24h16V30h6V104Z' })); mast(148, 24, 4); for (let y = 38; y < 97; y += 7) for (const x of [139.5, 146, 152.5, 159]) win.push([x, y, 3]);   // Commerzbank
  block(192, 22, 40, 3, { roof: 'l11,-19l11,19', skip: 8 });                            // Messeturm
  mast(228, 104, 30, 3.4); svg.append(s('path', { class: 'front', d: 'M221,48h14l-2.5,8h-9Z' })); mast(228, 34, 14, 1.2);        // Europaturm
  block(243, 11, 62, 1); block(256, 11, 54, 1);                                          // European Central Bank
  const lamps = win.map(([x, y, w]) => s('rect', { class: 'lamp', x: x.toFixed(1), y, width: w.toFixed(1), height: 3.4, rx: .6 })); svg.append(...lamps);
  const order = lamps.map((l, i) => [Math.sin(i * 12.9898) * 43758.5453 % 1, l]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  svg.light = part => { const n = Math.round(order.length * part); order.forEach((l, i) => l.classList.toggle('lit', i < n)); }; return svg;
}

// ---- the headline: a sentence whose words are controls, each underlined by its live traffic
function sentence(host) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'); let words = new Map(), key = '', running = false;
  const wave = (w, t) => {
    let d = ''; const a = w.amp += (w.goal - w.amp) * .07, W = w.el.offsetWidth || 100, n = Math.max(12, Math.round(W / 4));
    for (let i = 0; i <= n; i++) { const x = i / n * W; d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + (6 + Math.sin(Math.PI * i / n) * a * (Math.sin(x * .13 - t * .004) * .65 + Math.sin(x * .31 - t * .007) * .35)).toFixed(2); }
    w.path.setAttribute('d', d);
  };
  const frame = t => { if (!host.isConnected) { running = false; return; } for (const w of words.values()) if (w.goal || w.amp > .02) wave(w, t); if (calm.matches) running = false; else requestAnimationFrame(frame); };
  // parts: plain text, or { id, text, traffic, go }
  return parts => {
    const k = JSON.stringify(parts.map(p => typeof p === 'string' ? p : p.id));
    if (k !== key) {
      key = k; words = new Map(); put(host, parts.map(p => {
        if (typeof p === 'string') return p;
        const path = s('path', { d: 'M0,6H100' }), label = h('bdi'), el = h('button', { class: 'w', onclick: () => words.get(p.id).go() }, label, s('svg', { 'aria-hidden': 'true' }, path));
        words.set(p.id, { el, label, path, amp: 0, goal: 0 }); return el;
      }));
    }
    for (const p of parts) if (typeof p !== 'string') { const w = words.get(p.id); text(w.label, p.text); w.go = p.go; w.goal = p.traffic ? Math.min(4.5, .9 + Math.max(0, Math.log10(p.traffic * 8 / 1e4)) * 1.05) : 0; if (!w.goal && w.amp < .02) wave(w, 0); }
    if (!running) { running = true; requestAnimationFrame(frame); }
  };
}
const pieces = (k, v) => T(k).split(/\{(\w+)\}/).flatMap((t, i) => i % 2 ? v[t] : t || []);
const joined = a => a.flatMap((x, i) => i ? [i < a.length - 1 ? (rtl() ? '، ' : ', ') : rtl() ? ' و' : ' and ', x] : [x]);

// ---- devices
function devicesPage() {
  const main = shell('devices'), title = h('h1', { class: 'say' }, T('Checking your devices')), say = sentence(title), sub = h('p'), stops = h('div', { class: 'stops' }), svg = s('svg', { 'aria-hidden': 'true' }), note = h('p', { class: 'note', role: 'alert', hidden: true });
  const where = h('h2', null, city() || T('Your server')), through = h('p', { class: 'state2' }), big = h('p', { class: 'big num' }), bigsub = h('p', { class: 'sub' }), label = h('span'), pause = h('button', { class: 'slide', onclick: () => act(pause, async () => { const on = !state.blocking.on; await call('protection', on ? { on } : { on, minutes: 10 }); toast(on ? T('Ad blocking is on') : T('Ad blocking is off for 10 minutes')); await refresh(); }) });
  put(pause, h('span', { class: 'rail', 'aria-hidden': 'true' }, h('span', { class: 'knob' }, ic('blocking'))), label); const sky = skyline(), tick2 = h('span', { class: 'tick' }, ic('check')), plate = h('div', { class: 'plate' }, h('div', { class: 'at' }, where, tick2), big, bigsub, through, pause, sky), road = h('div', { class: 'route' }, svg, stops, plate), cards = new Map(); let open = null, proxy = null;
  const chart = h('div', { class: 'chart' }), tbl = h('div'), usage = h('p', { class: 'usage num' }), resets = h('span'), meter = h('span'), bar = h('div', { class: 'meter' }, meter), quotaTitle = h('h2', null, T('Data this month')), counts = h('p', { class: 'sub' }); let range = 'day', dev = '';
  const pick = h('select', { 'aria-label': T('Device'), onchange: () => { dev = pick.value; hist(); } }, h('option', { value: '' }, T('All devices')));
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': T('Period') }, [['day', T('24 hours')], ['week', T('7 days')], ['month', T('30 days')]].map(([v, t]) => h('button', { 'aria-pressed': String(v === range), onclick: e => { range = v; for (const b of seg.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); hist(); } }, t)));
  put(main, h('div', { class: 'lead' }, h('div', null, title, sub), h('div', null, h('button', { class: 'btn main', onclick: addDevice }, ic('plus'), T('Add device')))), note, road,
    h('section', { class: 'block' }, h('div', { class: 'head' }, h('h2', null, T('Data used')), h('div', { class: 'pick' }, seg, pick)), chart, tbl),
    h('section', { class: 'block box' }, h('div', { class: 'head' }, quotaTitle, h('span', { class: 'chip' }, ic('clock'), resets)), usage, bar, counts));

  function card(d) {
    const dot = h('span', { class: 'dot' }), ico = h('span', { class: 'ico' }, h('span'), dot), name = h('span', { class: 'name' }), st = h('span', { class: 'state' }), down = h('span'), up = h('span');
    const rate = h('span', { class: 'rate num' }, h('div', null, ic('down'), down, h('span', { class: 'quiet' }, T(' down'))), h('div', null, ic('up'), up, h('span', { class: 'quiet' }, T(' up')))), more = h('div', { class: 'more', hidden: true });
    const btn = h('button', { 'aria-expanded': 'false', onclick: () => { open = open === d.id ? null : d.id; paint(); } }, ico, name, st, rate);
    const facts = {}, f = (k, t) => h('div', null, h('dt', null, t), facts[k] = h('dd', { class: 'num' }));
    const c = { el: h('div', { class: 'stop' }, btn, more), ico, dot, name, st, down, up, rate, btn, more, facts, line: s('path', { class: 'track' }), flow: s('path', { class: 'flow' }), d };
    const cfg = h('button', { class: 'btn', onclick: () => c.d.has_key ? act(cfg, async () => showConfig(await call(`devices/${c.d.id}/config`, {}))) : newCode(c.d) });
    const hold = h('button', { class: 'btn', onclick: () => c.d.enabled ? confirmBox(T('Pause {x}?', { x: c.d.name }), T('It cannot use the VPN until you resume it. Its QR code keeps working afterwards.'), T('Pause'), async () => { await call(`devices/${c.d.id}/pause`, {}); toast(T('{x} paused', { x: c.d.name })); poll(); }) : act(hold, async () => { await call(`devices/${c.d.id}/resume`, {}); toast(T('{x} resumed', { x: c.d.name })); await refresh(); }) });
    const fresh = h('button', { class: 'btn', onclick: () => newCode(c.d) }, T('New QR code'));
    const del = h('button', { class: 'btn risk', onclick: () => confirmBox(T('Delete {x}?', { x: c.d.name }), T('It loses access to the VPN straight away. To use it again you would add it as a new device.'), T('Delete device'), async () => { await call(`devices/${c.d.id}/delete`, {}); toast(T('{x} deleted', { x: c.d.name })); open = null; poll(); }, true) }, T('Delete'));
    more.append(h('dl', { class: 'facts' }, f('today', T('Today')), f('month', T('This month')), f('ip', T('VPN address')), f('from', T('Connected from')), f('mode', T('Protects'))), h('div', { class: 'btns' }, cfg, h('button', { class: 'btn', onclick: () => rename(c.d) }, T('Rename')), hold, fresh, del));
    Object.assign(c, { cfg, hold, fresh, del }); return c;
  }
  function proxyCard() {
    const dot = h('span', { class: 'dot' }), st = h('span', { class: 'state' }), down = h('span'), up = h('span'), who = h('ul', { class: 'rows' });
    const rate = h('span', { class: 'rate num' }, h('div', null, ic('down'), down, h('span', { class: 'quiet' }, T(' down'))), h('div', null, ic('up'), up, h('span', { class: 'quiet' }, T(' up'))));
    const more = h('div', { class: 'more', hidden: true }, who, h('p', { class: 'quiet small' }, T('People on the same internet connection share one address, so they show up as one. Addresses stay on your server for 30 days.')));
    const btn = h('button', { 'aria-expanded': 'false', onclick: () => { open = open === 'telegram' ? null : 'telegram'; paint(); } }, h('span', { class: 'ico' }, ic('telegram'), dot), h('span', { class: 'name' }, T('Telegram proxy')), st, rate);
    return { el: h('div', { class: 'stop' }, btn, more), btn, more, dot, st, down, up, rate, who, line: s('path', { class: 'track' }), flow: s('path', { class: 'flow' }) };
  }
  const personName = p => p.name === T('A deleted device') ? T('A deleted device') : p.name || p.ip;
  function paintProxy(L) {
    if (!proxy) { proxy = proxyCard(); svg.append(proxy.line, proxy.flow); }
    if (stops.lastChild !== proxy.el) stops.append(proxy.el);
    const on = L.people.filter(p => p.online), d = on.reduce((a, p) => a + p.down, 0), u = on.reduce((a, p) => a + p.up, 0), c = proxy, named = on.filter(p => p.name).map(p => p.name), others = on.length - named.length;
    c.dot.className = 'dot' + (!L.telegram ? ' bad' : on.length ? ' on' : '');
    text(c.st, !L.telegram ? T('Stopped') : !on.length ? T('Nobody connected right now') : T('{x} connected', { x: list([...named, ...(others ? [named.length ? many(others, 'other person', 'other people') : many(others, 'person', 'people')] : [])]) }));
    c.rate.hidden = !on.length; text(c.down, speed(d)); text(c.up, speed(u)); c.btn.setAttribute('aria-expanded', String(open === 'telegram')); c.more.hidden = open !== 'telegram'; strand(c, on.length > 0, d + u);
    const row = p => h('li', null, h('span', { class: 'dot' + (p.online ? ' on' : '') }), h('span', { class: 'grow' }, h('div', { class: 'cut num' }, h('b', null, personName(p))), h('div', { class: 'quiet small' }, [p.online ? T('Connected') : T('Last connected {x}', { x: ago(p.seen, L.now) }), p.name ? T('through the VPN') : p.near.length ? T('on the same internet as {x}', { x: list(p.near) }) : ''].filter(Boolean).join(' '))),
      h('span', { class: 'right small num' }, h('div', null, p.online ? speed(p.down + p.up) : size(p.total)), h('div', { class: 'quiet' }, p.online ? T('{x} today', { x: size(p.today) }) : T('in 30 days'))));
    if (!c.more.hidden) put(c.who, L.people.length ? L.people.map(row) : h('li', { class: 'empty' }, T('Nobody has used the proxy yet. Copy its link from the Server page and open it in Telegram.')));
  }
  function strand(c, on, total) {
    c.w = on ? Math.min(11, 3 + Math.max(0, Math.log10(Math.max(1, total * 8 / 1e4))) * 2.1) : 3; c.line.setAttribute('class', 'track' + (on ? ' on' : ' off')); c.line.style.strokeWidth = c.w;
    c.flow.setAttribute('class', 'flow' + (on && total > 1500 ? ' on' : '')); c.flow.style.animationDuration = Math.max(.35, 1.6 - Math.log10(1 + total / 1500) * .35).toFixed(2) + 's';
  }
  function paint() {
    if (!state) return; place = state; text(where, city() || T('Your server')); const L = state, via = city() || T('your server'), on = L.devices.filter(d => d.online), names = on.map(d => d.name);
    if (!L.vpn) { say([T('The VPN is stopped')]); text(sub, T('No device can connect. Start it again on the Server page.')); }
    else if (!L.devices.length) { say([T('Add your first device')]); text(sub, ''); }
    else {
      const jump = id => () => { open = id; paint(); (id === 'telegram' ? proxy : cards.get(id)).el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, B = L.blocking, who = L.people.filter(p => p.online), sum = a => a.reduce((n, d) => n + d.up + d.down, 0), blocking = () => { location.hash = 'blocking'; };
      const word = d => ({ id: d.id, text: d.name, traffic: d.up + d.down, go: jump(d.id) }), shown = on.length > 4 ? [{ id: 'all', text: many(on.length, 'device'), traffic: sum(on), go: () => stops.scrollIntoView({ block: 'center' }) }] : on.map(word);
      const ads = B && B.on ? { id: 'ads', text: many(B.blocked, 'ad'), go: blocking } : null, off = B && !B.on ? { id: 'off', text: T('off'), go: blocking } : null;
      const people = who.length ? { id: 'people', text: many(who.length, 'person', 'people'), traffic: sum(who), go: jump('telegram') } : null;
      if (rtl()) {   // Arabic is one flowing sentence of its own, with the verb and noun agreeing with one, two or more devices
        const n = on.length, names = shown.flatMap((x, i) => i ? [' و', x] : [x]);
        say([...(!n ? ['لا يوجد جهاز متصل الآن'] : n > 4 ? ['لديك ', ...names, ' على اتصال عبر ' + via] : [n === 1 ? 'جهازك ' : n === 2 ? 'جهازاك ' : 'أجهزتك ', ...names, n === 1 ? ' متصل عبر ' + via : n === 2 ? ' متصلان عبر ' + via : ' متصلة عبر ' + via]),
          ...(ads && B.blocked ? ['، وقد حجبنا عنك ', ads, ' خلال 24 ساعة'] : off ? ['، وحظر الإعلانات ', off] : []),
          ...(people ? ['، ويستخدم تيليجرام الآن ', people] : []), '.']);
      } else say([...(on.length ? pieces(on.length > 1 ? '{names} are connected through {via}.' : '{names} is connected through {via}.', { names: joined(shown), via }) : [T('Nothing is connected right now') + '.']), ' ',
        ...(!B ? [] : B.on ? pieces('In 24 hours, {ads} never reached you.', { ads: { id: 'ads', text: many(B.blocked, 'ad'), go: blocking } }) : pieces('Ad blocking is {off}.', { off: { id: 'off', text: T('off'), go: blocking } })), ' ',
        ...(who.length ? pieces(who.length > 1 ? '{people} are on Telegram.' : '{people} is on Telegram.', { people: { id: 'people', text: many(who.length, 'person', 'people'), traffic: sum(who), go: jump('telegram') } }) : [])]);
      text(sub, on.length ? '' : T('Turn the VPN on in WireGuard on one of your devices and it shows up here.'));
    }
    sub.hidden = !sub.textContent; note.hidden = L.telegram; text(note, T('The Telegram proxy is stopped. Restart it on the Server page.'));
    for (const [id, c] of cards) if (!L.devices.some(d => d.id === id)) { c.el.remove(); c.line.remove(); c.flow.remove(); cards.delete(id); }
    for (const d of L.devices) {
      let c = cards.get(d.id); if (!c) { c = card(d); cards.set(d.id, c); stops.append(c.el); svg.append(c.line, c.flow); }
      c.d = d; const total = d.up + d.down, me = d.ip === L.me; c.dot.className = 'dot' + (d.online ? ' on' : ''); text(c.name, d.name); if (c.ico.dataset.k !== kind(d.name)) { c.ico.dataset.k = kind(d.name); put(c.ico.firstChild, ic(c.ico.dataset.k)); }
      text(c.st, !d.enabled ? T('Paused') : d.online ? me ? T('Connected, this device') : T('Connected') : d.seen ? T('Last connected {x}', { x: ago(d.seen, L.now) }) : T('Not connected yet'));
      c.rate.hidden = !d.online; text(c.down, speed(d.down)); text(c.up, speed(d.up)); c.btn.setAttribute('aria-expanded', String(open === d.id)); c.more.hidden = open !== d.id;
      text(c.facts.today, size(d.today[0] + d.today[1])); text(c.facts.month, size(d.month[0] + d.month[1])); text(c.facts.ip, d.ip); text(c.facts.from, d.source || T('Not connected')); text(c.facts.mode, d.mode === 'dns' ? T('Ad blocking only') : T('All traffic'));
      text(c.cfg, d.has_key ? T('Show QR code') : T('Set up QR code')); c.fresh.hidden = !d.has_key; text(c.hold, d.enabled ? T('Pause') : T('Resume')); c.hold.hidden = c.del.hidden = me; if (me) { c.fresh.hidden = true; c.cfg.hidden = !d.has_key; } else c.cfg.hidden = false;
      strand(c, d.online, total);
    }
    paintProxy(L);
    const b = L.blocking; plate.classList.toggle('down', !L.vpn); tick2.hidden = !L.vpn; const flow = [...L.devices, ...L.people].reduce((a, d) => a + d.up + d.down, 0); sky.light(L.vpn ? Math.min(1, .14 + Math.max(0, Math.log10(Math.max(1, flow * 8 / 2e4))) * .25) : 0); text(big, L.vpn ? speed(flow) : T('Stopped')); text(bigsub, L.vpn ? T('passing through now') : '');
    text(through, !b ? T('Ad blocking is not answering.') : b.on ? T('Ad blocking is on') : T('Ad blocking is off') + (b.resume ? '. ' + T('It turns itself back on in {x}.', { x: span(b.resume) }) : '')); if (b) { pause.classList.toggle('on', b.on); text(label, b.on ? T('Pause 10 minutes') : T('Turn blocking on')); } pause.hidden = !b;
    const opts = L.devices.map(d => d.id + d.name).join(); if (pick.dataset.k !== opts) { pick.dataset.k = opts; put(pick, h('option', { value: '' }, T('All devices')), L.devices.map(d => h('option', { value: d.id }, d.name)), h('option', { value: 'telegram' }, T('Telegram proxy'))); if (dev !== 'telegram' && !L.devices.some(d => d.id === dev)) dev = ''; pick.value = dev; }
    const part = L.quota ? L.month_used / L.quota : 0; bar.hidden = !L.quota; text(quotaTitle, T(L.quota ? 'This month’s allowance' : 'Data this month')); put(usage, h('b', null, size(L.month_used)), L.quota ? ' / ' + size(L.quota) : null); counts.hidden = !L.quota || L.counts !== 'out'; text(counts, T('Only outgoing data counts')); const N = new Date(L.now * 1000); text(resets, T('Resets in {x}', { x: many(Math.max(1, Math.ceil((Date.UTC(N.getUTCFullYear(), N.getUTCMonth() + 1, 1) - N) / 864e5)), 'day') })); meter.style.width = Math.min(100, part * 100) + '%'; bar.classList.toggle('warn', part > .8); lines();
  }
  function lines() {
    const R = road.getBoundingClientRect(), P = plate.getBoundingClientRect(), tall = P.bottom <= stops.getBoundingClientRect().top + 1; if (!R.width) return;
    const order = [...cards.values(), ...(proxy ? [proxy] : [])], n = order.length, flip = rtl(), X = v => (flip ? R.width - v : v).toFixed(1);
    const start = e => flip ? R.right - e.right : e.left - R.left, end = e => flip ? R.right - e.left : e.right - R.left;   // measured from the reading side
    order.forEach((c, i) => {
      const B = c.btn.getBoundingClientRect(), y = B.top + B.height / 2 - R.top; let p;
      if (tall) p = `M${X(start(B))},${y}H${X(26)}Q${X(14)},${y} ${X(14)},${y - 12}V${P.bottom - R.top}`;
      else { const x1 = end(B), x2 = start(P), y2 = P.top - R.top + P.height / 2 + (i - (n - 1) / 2) * Math.min(16, P.height / (n + 1)), m = (x1 + x2) / 2; p = `M${X(x1)},${y}C${X(m)},${y} ${X(m)},${y2} ${X(x2)},${y2}`; }
      c.line.setAttribute('d', p); c.flow.setAttribute('d', p);
    });
  }
  const ro = new ResizeObserver(lines); ro.observe(road); ro.observe(stops);
  async function refresh() {
    try { state = await call('live'); lost = false; } catch (e) { if (e.code !== 401) { lost = true; note.hidden = false; text(note, e.message); } return; }
    paint();
  }
  async function hist() {
    const ask = range + dev; chart.style.opacity = chart.childNodes.length ? .55 : 1; let r; try { r = await call(`history?range=${range}&device=${encodeURIComponent(dev)}`); } catch (e) { return; } finally { chart.style.opacity = 1; } if (ask !== range + dev) return;
    const pts = r.points.map(p => { const t = range === 'month' ? new Date(p.t + 'T12:00:00') : new Date(p.t * 1000); return { d: p.down, u: p.up, axis: range === 'day' ? clock(t) : range === 'week' ? day(t, { weekday: 'short' }) : day(t), t: range === 'day' ? T('{a} to {b}', { a: clock(t), b: clock(+t + 18e5) }) : range === 'week' ? T('{d}, {a} to {b}', { d: day(t, { weekday: 'long' }), a: clock(t), b: clock(+t + 216e5) }) : day(t, { weekday: 'long', day: 'numeric', month: 'short' }) }; });
    const D = pts.reduce((a, p) => a + p.d, 0), U = pts.reduce((a, p) => a + p.u, 0);
    bars(chart, pts, { label: T('Data used: {a} received and {b} sent', { a: size(D), b: size(U) }), top: niceTop, value: size, rows: p => [[T('received'), size(p.d)], [T('sent'), size(p.u)]], key: h('div', { class: 'key num' }, h('span', null, h('i', { class: 'down' }), h('b', null, size(D)), T(' received')), h('span', null, h('i', { class: 'up' }), h('b', null, size(U)), T(' sent'))) });
    const was = tbl.querySelector('details')?.open, t = table([T('Time'), T('Received'), T('Sent')], pts.filter(p => p.d + p.u).reverse().map(p => [p.t, size(p.d), size(p.u)])); if (was) t.open = true; put(tbl, t);
  }
  svg.classList.add('draw'); setTimeout(() => svg.classList.remove('draw'), 1600); if (state) paint(); let n = 0; hist(); loop(async () => { await refresh(); if (++n % 60 === 0) hist(); }, 2000);
}

// ---- blocking
function blockingPage() {
  const main = shell('blocking'), title = h('h1', null, T('Checking ad blocking')), sub = h('p'), ctl = h('div', { class: 'btns' }), chart = h('div', { class: 'chart short' }), tbl = h('div'), top = h('ul', { class: 'rows' }), rules = h('ul', { class: 'rows' }), log = h('ul', { class: 'rows' }), lists = h('p', { class: 'quiet small' }); let only = false, term = '', wait, seq = 0;
  const set = (body, said) => e => act(e.currentTarget, async () => { await call('protection', body); toast(said); await refresh(); });
  const site = (domain, rule, said) => e => act(e.currentTarget, async () => { const r = await call('site', { domain, rule }); toast(T(said, { x: r.domain })); await Promise.all([refresh(), logs()]); });
  const add = rule => { const v = input.value.trim(); if (!v) return input.focus(); act(null, async () => { const r = await call('site', { domain: v, rule }); toast(T(rule === 'allow' ? '{x} is allowed' : '{x} is blocked', { x: r.domain })); input.value = ''; await Promise.all([refresh(), logs()]); }); };
  const input = h('input', { type: 'text', 'aria-label': T('Site'), placeholder: 'example.com', autocapitalize: 'none', spellcheck: 'false' });
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': T('Show') }, [[false, T('Everything')], [true, T('Blocked')]].map(([v, t]) => h('button', { 'aria-pressed': String(v === only), onclick: e => { only = v; for (const b of seg.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); logs(); } }, t)));
  const find = h('input', { type: 'search', 'aria-label': T('Search sites'), placeholder: T('Search sites'), oninput: () => { clearTimeout(wait); wait = setTimeout(() => { term = find.value.trim(); logs(); }, 350); } });
  put(main, h('div', { class: 'lead' }, h('div', null, title, sub), ctl), h('section', null, h('div', { class: 'head' }, h('h2', null, T('Stopped each hour'))), chart, tbl),
    h('section', { class: 'block two' }, h('div', null, h('div', { class: 'head' }, h('h2', null, T('Blocked most'))), top), h('div', null, h('div', { class: 'head' }, h('h2', null, T('Your own rules'))), h('form', { class: 'inline', onsubmit: e => { e.preventDefault(); add('allow'); } }, input, h('button', { class: 'btn' }, T('Allow')), h('button', { class: 'btn', type: 'button', onclick: () => add('block') }, T('Block'))), rules)),
    h('section', { class: 'block' }, h('div', { class: 'head' }, h('h2', null, T('Recent lookups')), h('div', { class: 'pick' }, seg, h('div', null, find))), log), h('section', { class: 'block' }, lists));
  async function refresh() {
    let r; try { r = await call('blocking'); } catch (e) { if (e.code !== 401) { text(title, T('Ad blocking is not answering')); text(sub, e.message); } return; }
    const b = r.summary || { on: false, blocked: 0, lookups: 0 }, pc = b.lookups ? Math.round(b.blocked / b.lookups * 100) : 0;
    text(title, b.on ? T('{x} stopped', { x: many(b.blocked, 'ad or tracker', 'ads and trackers') }) : T('Ad blocking is off')); text(sub, b.on ? T('In the last 24 hours, {p} of {n} from your devices were blocked.', { p: ltr(pc + '%'), n: many(b.lookups, 'lookup') }) : b.resume ? T('It turns itself back on in {x}.', { x: span(b.resume) }) : T('It stays off until you turn it on.'));
    const mode = b.on ? 'on' : 'off'; if (ctl.dataset.m !== mode) { ctl.dataset.m = mode; put(ctl, b.on ? [h('button', { class: 'btn', onclick: set({ on: false, minutes: 10 }, T('Ad blocking is off for 10 minutes')) }, T('Pause 10 minutes')), h('button', { class: 'btn', onclick: set({ on: false, minutes: 60 }, T('Ad blocking is off for an hour')) }, T('Pause an hour'))] : h('button', { class: 'btn main', onclick: set({ on: true }, T('Ad blocking is on')) }, T('Turn blocking on'))); }
    const n = r.hours.length, now = Date.now(), pts = r.hours.map((v, i) => { const t = new Date(now - (n - 1 - i) * 36e5); t.setMinutes(0, 0, 0); return { d: v, all: r.hours_all[i] || 0, axis: clock(t), t: clock(t) }; }), k = r.hours.join();
    if (r.units === 'hours' && chart.dataset.k !== k) { chart.dataset.k = k; bars(chart, pts, { height: 150, left: 40, pad: 14, label: T('Ads and trackers stopped each hour'), top: v => v <= 4 ? 4 : v <= 10 ? 10 : Math.ceil(v / 20) * 20, value: v => String(Math.round(v)), rows: p => [[T('stopped'), String(p.d)], [T('lookups'), String(p.all)]] }); const was = tbl.querySelector('details')?.open, t = table([T('Hour'), T('Stopped'), T('Lookups')], pts.filter(p => p.all).reverse().map(p => [p.t, String(p.d), String(p.all)])); if (was) t.open = true; put(tbl, t); }
    put(top, r.top.length ? r.top.map(x => h('li', null, h('span', { class: 'grow cut dom', title: x.name }, x.name), h('span', { class: 'quiet num' }, x.count.toLocaleString('en')))) : h('li', { class: 'empty' }, T('Nothing blocked in the last 24 hours.')));
    const own = [...r.allowed.map(d => [d, T('Always allowed')]), ...r.blocked.map(d => [d, T('Always blocked')])];
    put(rules, own.length ? own.map(([d, t]) => h('li', null, h('span', { class: 'grow' }, h('div', { class: 'cut dom' }, d), h('div', { class: 'quiet small' }, t)), h('button', { class: 'btn', onclick: site(d, 'none', 'Rule for {x} removed') }, T('Remove')))) : h('li', { class: 'empty' }, T('If a site breaks, allow it here. You can also block any site you like.')));
    text(lists, T('Block lists in use: {x}. Lookups are kept on your server for 7 days.', { x: list(r.lists.map(l => T('{x} ({n} entries)', { x: l.name, n: l.rules.toLocaleString('en') }))) }));
  }
  async function logs() {
    const me = ++seq; let r; try { r = await call('lookups?' + new URLSearchParams({ blocked: only ? '1' : '', search: term })); } catch (e) { return; } if (me !== seq) return;
    const seen = [], items = []; for (const x of r.items) { const k = x.name + x.device + x.blocked; if (seen.includes(k)) continue; seen.push(k); items.push(x); if (items.length === 25) break; }
    put(log, items.length ? items.map(x => h('li', null, h('span', { class: 'grow' }, h('div', { class: 'cut dom', title: x.name }, x.name), h('div', { class: 'quiet small num' }, T('{x} at {t}', { x: x.device, t: clock(x.time) }))), x.blocked && h('span', { class: 'tag' }, T(x.why || T('Blocked'))), x.blocked ? h('button', { class: 'btn', 'aria-label': T('Allow {x}', { x: x.name }), onclick: site(x.name, 'allow', '{x} is allowed') }, T('Allow')) : h('button', { class: 'btn', 'aria-label': T('Block {x}', { x: x.name }), onclick: site(x.name, 'block', '{x} is blocked') }, T('Block')))) : h('li', { class: 'empty' }, term ? T('No lookups match that search.') : T('No lookups yet.')));
  }
  logs(); let n = 0; loop(async () => { await refresh(); if (++n % 2 === 0 && !log.contains(document.activeElement)) await logs(); }, 10000);
}

// ---- server
function serverPage() {
  const main = shell('server'), title = h('h1', null, T('Checking your server')), sub = h('p'), svc = h('ul', { class: 'rows panel' }), gauges = h('ul', { class: 'rows' }), care = h('ul', { class: 'rows' });
  const reboot = h('button', { class: 'btn', onclick: () => confirmBox(T('Restart the whole server?'), T('The VPN and the Telegram proxy drop for about a minute, then come back by themselves.'), T('Restart server'), async () => { await call('reboot', {}); toast(T('Restarting. Back in about a minute.')); }, true) }, T('Restart server'));
  const tg = h('button', { class: 'btn', onclick: () => act(tg, async () => { const t = await call('telegram'), d = dialog(T('Telegram proxy'), h('div', { class: 'stack' }, h('p', null, T('Scan this with a phone, or open the link on the device where you use Telegram.')), h('div', { class: 'qr' }, h('img', { src: svgUrl(t.qr), alt: T('QR code for the Telegram proxy') })), h('p', { class: 'quiet small' }, T('Anyone with this link can use your proxy, so share it only with people you trust.')), h('div', { class: 'btns' }, h('button', { class: 'btn main', onclick: () => copy(t.link, T('Link copied')) }, T('Copy link')), h('button', { class: 'btn', onclick: () => location.assign(t.link) }, T('Open in Telegram')), h('button', { class: 'btn', onclick: () => d.close() }, T('Close'))))); }) }, T('Show link'));
  const err = h('p', { class: 'err', role: 'alert', hidden: true }), cur = h('input', { type: 'password', autocomplete: 'current-password', required: true }), nw = h('input', { type: 'password', autocomplete: 'new-password', minlength: 12, required: true });
  put(main, h('div', { class: 'lead' }, h('div', null, title, sub), reboot), svc, h('section', { class: 'block two' }, h('div', null, h('div', { class: 'head' }, h('h2', null, T('Resources'))), gauges), h('div', null, h('div', { class: 'head' }, h('h2', null, T('Upkeep'))), care)),
    h('section', { class: 'block two' }, h('div', null, h('h2', null, T('Change password')), h('p', { class: 'quiet' }, T('This logs you out on every device. It does not change the AdGuard password.')), h('form', { class: 'stack', onsubmit: async e => { e.preventDefault(); err.hidden = true; try { await call('password', { current: cur.value, new: nw.value }); toast(T('Password changed. Log in again.')); showLogin(); } catch (x) { err.textContent = x.message; err.hidden = false; } } }, h('input', { type: 'text', autocomplete: 'username', value: 'admin', hidden: true }), h('label', { class: 'field' }, T('Current password'), cur), h('label', { class: 'field' }, T('New password, 12 characters or more'), nw), err, h('div', null, h('button', { class: 'btn main' }, T('Change password'))))),
      h('div', null, h('h2', null, T('More ad blocking settings')), h('p', { class: 'quiet' }, T('Block lists, per-device rules and safe search are in AdGuard, with its own password.')), h('div', { class: 'stack' }, h('div', null, h('button', { class: 'btn', onclick: () => open('http://' + location.hostname + ':3000', '_blank', 'noopener') }, T('Open AdGuard')))))));
  const names = { vpn: [T('VPN'), T('WireGuard, for all your devices')], blocking: [T('Ad blocking'), 'AdGuard Home'], telegram: [T('Telegram proxy'), T('Works without the VPN')] };
  function gauge(t, v, part) { const m = h('span'); if (part === null) return h('li', null, h('span', { class: 'grow' }, t), h('span', { class: 'quiet num' }, v)); m.style.width = Math.min(100, part * 100) + '%'; return h('li', null, h('span', { class: 'grow' }, h('div', { class: 'head', style: null }, h('span', null, t), h('span', { class: 'quiet num' }, v)), h('div', { class: 'meter' + (part > .85 ? ' warn' : '') }, m))); }
  async function refresh() {
    let r; try { r = await call('server'); } catch (e) { if (e.code !== 401) { text(title, T('Your server is not answering')); text(sub, e.message); } return; }
    const bad = Object.keys(names).filter(k => !r.services[k]); text(title, bad.length ? T(bad.length > 1 ? '{x} are stopped' : '{x} is stopped', { x: list(bad.map(k => names[k][0])) }) : T('Everything is running')); place = r; text(sub, city() ? T('Your server in {c} has been up for {x}.', { c: city(), x: span(r.uptime) }) : T('Your server has been up for {x}.', { x: span(r.uptime) }));
    const k = JSON.stringify(r.services); if (svc.dataset.k !== k) { svc.dataset.k = k; put(svc, Object.entries(names).map(([id, [t, b]]) => h('li', null, h('span', { class: 'dot ' + (r.services[id] ? 'on' : 'bad') }), h('span', { class: 'grow' }, h('div', { class: 'cut' }, h('b', null, t)), h('div', { class: 'quiet small' }, r.services[id] ? b : T('Stopped'))), id === 'telegram' && tg, h('button', { class: 'btn', 'aria-label': T('Restart {x}', { x: t }), onclick: () => confirmBox(T('Restart {x}?', { x: t }), id === 'vpn' ? T('Every device drops for up to half a minute, then reconnects by itself.') : id === 'blocking' ? T('Sites stop loading on your devices for a few seconds.') : T('Telegram drops for a few seconds.'), T('Restart'), async () => { await call('restart', { service: id }); toast(T('{x} restarted', { x: t })); setTimeout(poll, 2500); }) }, T('Restart'))))); }
    put(gauges, gauge(T('Processor'), ltr(Math.round(r.cpu * 100) + '%'), r.cpu), gauge(T('Memory'), T('{a} of {b}', { a: size(r.mem_used), b: size(r.mem_total) }), r.mem_used / r.mem_total), gauge(T('Storage'), T('{a} of {b}', { a: size(r.disk_used), b: size(r.disk_total) }), r.disk_used / r.disk_total), gauge(T('Data this month'), r.quota ? T('{a} of {b}', { a: size(r.month_used), b: size(r.quota) }) : size(r.month_used), r.quota ? r.month_used / r.quota : null));
    const now = Date.now() / 1000, row = (t, v) => h('li', null, h('span', { class: 'grow' }, t), h('span', { class: 'quiet num' }, v));
    put(care, row(T('System updates checked'), r.updates_checked ? ago(r.updates_checked, now) : T('Not yet')), row(T('Restart needed'), r.reboot_needed ? T('Tonight at 4:00') : T('No')), row(T('Server address'), r.endpoint.split(':')[0]), row(T('Data counted since'), r.counting_since ? day(r.counting_since + 'T12:00:00', { day: 'numeric', month: 'short', year: 'numeric' }) : T('Today')));
  }
  loop(refresh, 5000);
}
setLang(lang); route();
