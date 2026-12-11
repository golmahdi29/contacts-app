# دفترچه مخاطبین (Contacts App)

[English](README.md)

سامانه مدیریت مخاطبین فارسی و راست‌به‌چپ با **Next.js App Router**، **TypeScript**، **Tailwind CSS**، **Route Handlers** و **Microsoft SQL Server** (با درایور `node-mssql`).

---

## ویژگی‌ها

- ثبت، مشاهده، ویرایش، حذف و جست‌وجوی مخاطبین (CRUD کامل)
- رابط کاربری فارسی، RTL و واکنش‌گرا با فونت **وزیرمتن**
- اعتبارسنجی سمت سرور و سمت کلاینت (نام، تلفن، ایمیل، طول فیلدها)
- جلوگیری از ثبت شماره تلفن تکراری در سطح سرویس و پایگاه داده (UNIQUE)
- جست‌وجو در نام، نام خانوادگی، شماره‌ها، ایمیل، نشانی و توضیحات
- معماری لایه‌ای (N-Layer) با تزریق وابستگی سبک
- مدیریت اتصال و خطاهای پایگاه داده بدون افشای اطلاعات حساس
- تست واحد سرویس با Vitest و مخزن شبیه‌سازی‌شده

## معماری

```
src/
├─ app/                        # Presentation (Next.js App Router)
│  ├─ api/                     # API Layer (Route Handlers)
│  ├─ contacts/                # صفحات فهرست، افزودن، ویرایش، حذف
│  └─ search/                  # صفحه جست‌وجو
├─ application/                # Business Layer (ContactService)
├─ domain/                     # Domain (مدل‌ها، خطاها، اعتبارسنجی، اینترفیس‌ها)
├─ infrastructure/             # Data Layer (SQL Server، Repository)
├─ components/                 # کامپوننت‌های قابل استفاده مجدد
└─ lib/                        # ابزارها، کلاینت HTTP، Composition Root
```

**جریان وابستگی:** Presentation → API → `IContactService` → Business → `IContactRepository` → Data Layer (SQL Server).

- `IContactRepository` و `IContactService` قراردادها را تعریف می‌کنند و لایه‌های بالا به پیاده‌سازی مشخص وابسته نیستند (DIP).
- `src/lib/container.ts` تنها نقطه‌ای است که پیاده‌سازی `SqlContactRepository` به `ContactService` سیم‌کشی می‌شود.

## پیش‌نیازها

- Node.js 22 یا 24
- Microsoft SQL Server (نسخه 2016 به بالا)
- دسترسی به SQL Server با یکی از دو روش:
  - **Windows Authentication** (پیش‌فرض) — نیازمند درایور ODBC مانند `SQL Server Native Client 11.0` یا `ODBC Driver 17/18 for SQL Server`
  - **SQL Server Authentication** — نام کاربری و رمز عبور

## راه‌اندازی

۱. نصب وابستگی‌ها:

```bash
npm install
```

۲. ساخت فایل محیطی:

```bash
copy .env.example .env.local   # Windows
```

۳. مقداردهی پایگاه داده و ساخت جدول:

```bash
npm run db:init
```

۴. (اختیاری) درج داده‌های نمونه فارسی:

```bash
npm run db:seed
```

۵. اجرای برنامه:

```bash
npm run dev
```

سپس آدرس <http://localhost:3000> را باز کنید.

## متغیرهای محیطی

| متغیر | پیش‌فرض | توضیح |
| --- | --- | --- |
| `DB_AUTH_MODE` | `windows` | `windows` یا `sql` |
| `DB_SERVER` | `.` | نام یا نشانی سرور |
| `DB_NAME` | `ContactsDb` | نام پایگاه داده |
| `DB_DRIVER` | `SQL Server Native Client 11.0` | درایور ODBC در حالت Windows |
| `DB_USER` / `DB_PASSWORD` | — | فقط در حالت `sql` |
| `DB_PORT` | — | پورت سفارشی (حالت `sql`) |
| `DB_ENCRYPT` | `false` | رمزنگاری اتصال |
| `DB_TRUST_SERVER_CERTIFICATE` | `true` | اعتماد به گواهی سرور |
| `DB_CONNECTION_TIMEOUT_MS` | `15000` | مهلت برقراری اتصال |
| `DB_REQUEST_TIMEOUT_MS` | `15000` | مهلت اجرای پرس‌وجو |
| `DB_POOL_MAX` / `DB_POOL_MIN` | `10` / `0` | اندازه استخر اتصال |

> این متغیرها فقط در سمت سرور خوانده می‌شوند و هرگز به مرورگر ارسال نمی‌شوند. فایل `.env.local` در `.gitignore` قرار دارد.

نمونه تنظیمات SQL Server Authentication:

```env
DB_AUTH_MODE=sql
DB_SERVER=localhost
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=YourStrongPassword!
DB_ENCRYPT=true
```

## API

| متد | مسیر | توضیح |
| --- | --- | --- |
| `GET` | `/api/contacts` | فهرست همه مخاطبین |
| `POST` | `/api/contacts` | ایجاد مخاطب |
| `GET` | `/api/contacts/[id]` | دریافت یک مخاطب |
| `PUT` | `/api/contacts/[id]` | به‌روزرسانی مخاطب |
| `DELETE` | `/api/contacts/[id]` | حذف مخاطب |
| `GET` | `/api/contacts/search?q=...` | جست‌وجو |

پاسخ موفق:

```json
{ "data": { "contactId": 1, "firstName": "علی", "...": "..." } }
```

پاسخ خطا:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "اطلاعات وارد شده معتبر نیست.",
    "fieldErrors": { "phoneNumber": "شماره تلفن معتبر نیست." }
  }
}
```

کدهای خطا: `VALIDATION_ERROR` (400)، `DUPLICATE_PHONE` (409)، `NOT_FOUND` (404)، `DATABASE_UNAVAILABLE` (503)، `DATABASE_ERROR` (500).

## مدل داده

جدول `dbo.Contacts`:

| ستون | نوع | توضیح |
| --- | --- | --- |
| `ContactId` | `INT IDENTITY` | کلید اصلی |
| `FirstName` | `NVARCHAR(100)` | الزامی |
| `LastName` | `NVARCHAR(100)` | اختیاری |
| `PhoneNumber` | `NVARCHAR(20)` | الزامی و یکتا |
| `AlternativePhone` | `NVARCHAR(20)` | اختیاری |
| `Email` | `NVARCHAR(200)` | اختیاری |
| `Address` | `NVARCHAR(500)` | اختیاری |
| `Description` | `NVARCHAR(1000)` | اختیاری |

همه پرس‌وجوها پارامتری هستند و از `NVARCHAR` برای پشتیبانی کامل از فارسی استفاده می‌شود.

## اسکریپت‌ها

```bash
npm run dev        # اجرای محیط توسعه
npm run build      # ساخت نسخه تولید
npm start          # اجرای نسخه تولید
npm run lint       # بررسی ESLint
npm test           # اجرای تست‌ها
npm run test:watch # اجرای تست‌ها در حالت watch
npm run db:init    # ساخت پایگاه داده و جدول
npm run db:seed    # درج داده نمونه (فقط اگر جدول خالی باشد)
```

## تست

تست‌های واحد `ContactService` با مخزن شبیه‌سازی‌شده موارد زیر را پوشش می‌دهند:

- افزودن معتبر و نرمال‌سازی داده‌ها
- فیلدهای الزامی، تلفن و ایمیل نامعتبر
- تلفن جایگزین تکراری/یکسان
- شماره تلفن تکراری
- به‌روزرسانی، حذف و مخاطب ناموجود
- جست‌وجو با عبارت خالی و معتبر

```bash
npm test
```
