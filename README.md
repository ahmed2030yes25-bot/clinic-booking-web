# Clinic Booking / صفحة حجز عيادة، React + TypeScript

نسخة عرض (demo) من صفحة حجز مواعيد للمرضى، مبنية كتطبيق React + TypeScript أحادي الصفحة.
بتحاكي نفس الفلو الحقيقي: المريض يختار الخدمة واليوم والساعة، يكتب بياناته، يوافق على حفظ
البيانات، ويرسل طلب حجز بيفضل «قيد التأكيد» لحد ما الاستقبال يأكده على واتساب.

A patient-facing clinic booking page rebuilt as a modern single-page app: real form
validation, generated availability, no double-booking, a confirmation state with a booking
reference, and a "my bookings" view. Runs entirely in the browser with a typed mock API over
`localStorage`, so there is no backend, no keys and no setup beyond `npm install`.

> **نسخة عرض / Demo.** مفيش إرسال حقيقي ولا رسائل واتساب، والبيانات بتتحفظ على جهازك فقط.
> No real submissions and no WhatsApp messages; everything stays in your browser.

---

## التشغيل / Run

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # type-check + production build into dist/
npm run preview  # serve the built dist/ locally
npm run typecheck
```

المشروع اتجرب على Node 22 وVite 7. أي إصدار Node 20+ بيفي بالغرض.

## النشر / Deploy

**Cloudflare Pages**

1. اربط الريبو على GitHub (أو ارفع مجلد `dist` يدوياً).
2. الإعدادات:
   - Framework preset: `Vite`
   - Build command: `npm run build`
   - Build output directory: `dist`

**Vercel**

1. استورد الريبو، وVercel بيكتشف Vite لوحده.
2. لو حبيت تضبطها يدوياً: Build command `npm run build`، Output directory `dist`.

المشروع بيستخدم `base: './'` في `vite.config.ts`، فمجلد `dist` بيشتغل من أي استضافة
ستاتيك (GitHub Pages، Netlify، S3) من غير تعديل.

## المميزات / Features

- **فورم بتحقق حقيقي:** الاسم (حروف فقط، 3 أحرف على الأقل)، رقم موبايل مصري
  (010 / 011 / 012 / 015 + 8 أرقام، ويقبل صيغة `+20`)، الخدمة، اليوم والساعة، والموافقة
  على حفظ البيانات. السن والملاحظات اختياريين مع تحقق من المدى.
- **مواعيد متاحة مولّدة:** أسبوعين قدام، من 10 ص لـ 5 م، الجمعة إجازة، الساعات اللي فاتت
  أو القريبة أوي مش معروضة، والمواعيد المحجوزة بتظهر «محجوز» ومش بتتقبل.
- **منع الحجز المزدوج:** الفورم بيتحقق من الساعة قبل الإرسال، والـ API بيرفض تاني لو
  الساعة اتحجزت في نفس اللحظة، والموعد المحجوز بيتقفل بعد إعادة تحميل الصفحة.
- **تأكيد الحجز:** شاشة نجاح فيها رقم حجز قصير (مثال `MC-7KQ4P2`) وملخص الطلب وحالته.
- **حجوزاتي:** قراءة الحجوزات من التخزين مع حالة كل حجز وإمكانية إلغائه (وبيتحرر الموعد).
- **عربي RTL وmobile-first وaccessible:** `label` مترابط بكل حقل، `aria-invalid` و
  `aria-describedby`، رسائل خطأ بـ `role="alert"`، الفوكس بيتنقل لأول حقل فيه مشكلة،
  skip link، واحترام `prefers-reduced-motion`.
- **حالات تحميل وخطأ حقيقية:** skeleton للمواعيد، سبينر على زر الإرسال، وأزرار «إعادة المحاولة».

## هيكل المشروع / Project structure

```
src/
  main.tsx                 نقطة الدخول
  App.tsx                  الشل: التابات، الفيو، وربط الـ hooks
  types.ts                 الـ types المشتركة
  config/clinic.ts         بيانات العيادة والخدمات والأسعار (ثابتة في العرض)
  lib/
    api.ts                 طبقة API وهمية: تأخير صناعي + تحقق + تخزين
    availability.ts        توليد المواعيد المتاحة ومنع التكرار
    validation.ts          قواعد التحقق وتطبيع رقم الموبايل
    storage.ts             غلاف آمن ومُtypّى على localStorage
    format.ts              تنسيق التاريخ والوقت (12 ساعة) والسعر بالعربي
    a11y.ts                نقل الفوكس لأول حقل فيه خطأ
  hooks/
    useBookings.ts         قراءة الحجوزات + مزامنة بين التابات
    useAvailability.ts     تحميل المواعيد + إعادة المحاولة
    useBookingForm.ts      حالة الفورم والتحقق والإرسال
  components/              AppHeader, BookingForm, ServicePicker, SlotPicker,
                           ConfirmationCard, MyBookings, TextField, TextArea, ...
  styles/global.css        التوكنز (كحلي + ذهبي) وكل الستايل
```

## قرارات تصميمية / Design notes

- **`lib/api.ts` هو الحد الوحيد** اللي بيتغير لو رجع باك اند حقيقي: كل الدوال async وبترمي
  أخطاء (`BookingError` بكود زي `slot-taken`)، والـ UI بيتعامل معاها كـ loading/error من الأول.
- **مفيش `any`** ومفيش مكتبات زيادة: React + Vite بس.
- **التحقق في مكان واحد** (`validateDraft`)، والرسائل معرّفة مرة واحدة.
- **المواعيد المحجوزة مسبقاً** مش مخزنة: بتتولد من التاريخ بـ hash ثابت، فبتبان زي عيادة
  شغالة من غير داتا وهمية مكتوبة في التخزين.
- **بيانات الطلب بتتطبع** قبل الإرسال (ملخص الطلب) عشان المريض يشوف اختياره.

## حدود النسخة / Limitations

- مفيش باك اند ولا قاعدة بيانات: البيانات في `localStorage` على نفس المتصفح، مش مشتركة
  بين الأجهزة، وممكن تتمسح لو المستخدم مسح بيانات المتصفح.
- مفيش مصادقة ولا أدوار (استقبال/طبيب)، ومفيش إرسال واتساب ولا إشعارات ولا دفع.
- المواعيد بتتولّد من إعدادات ثابتة في `config/clinic.ts`، مش من إعدادات عيادة حقيقية.
- الخط (Tajawal) بيتحمّل من Google Fonts؛ من غير إنترنت بيرجع لخط النظام.
- الخدمات والأسعار وأرقام التواصل بيانات عرض، واسم العيادة افتراضي.
