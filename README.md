# Employee ID Card System — ប្រព័ន្ធរចនា និងបង្កើតកាតបុគ្គលិក

Web App សម្រាប់គ្រប់គ្រងបុគ្គលិក រចនាកាតសម្គាល់ខ្លួន (Drag & Drop) ឬប្រើរូបគំរូកាតដែលមានស្រាប់ ហើយបង្កើតកាតដោយស្វ័យប្រវត្តិពីទិន្នន័យបុគ្គលិក ជាមួយ QR Code ផ្ទៀងផ្ទាត់។

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Prisma 7 + Neon Postgres · React Konva · QRCode · jsPDF · JSZip · ExcelJS · Vercel Blob

---

## មុខងារ

| Module | មុខងារ |
|---|---|
| **ភាសា / Language** | ប្ដូរ ខ្មែរ ⇄ English បានគ្រប់ទំព័រ (Sidebar, Login, Settings) — រក្សាទុកក្នុង cookie |
| **ម៉ូតកាតស្រាប់ ១០** | ម៉ូត 01–10 មានទាំងផ្តេក/បញ្ឈរ មុខ/ក្រោយ (៤០ ផ្ទាំង) · ម៉ូតសេស = ខ្មែរ, ម៉ូតគូ = អង់គ្លេស · ទំព័រ **គំរូកាត → ម៉ូតស្រាប់ ១០** ឬ “បន្ថែមទាំង ២០” |
| **Login & គណនី** | Login ដោយ **អ៊ីមែល + ពាក្យសម្ងាត់** · ប្ដូរពាក្យសម្ងាត់ · បន្ថែម/ដកអ្នកគ្រប់គ្រង · ចាក់សោ ១៥ នាទី ក្រោយវាយខុស ៥ ដង · ចាកចេញពីឧបករណ៍ផ្សេង |
| **រូបរាងវេបសាយ** | ផ្ទៃ ភ្លឺ/ងងឹត/តាមឧបករណ៍ · ពណ៌ចម្បង · ម៉ូតប៊ូតុង (មូល/ជ្រុង/មូលពេញ) · Favicon · Logo · ឈ្មោះវេបសាយ |
| **របៀបដាក់ទិន្នន័យ ៣** | ម៉ូតស្រាប់ → ជ្រើស **ធម្មតា** / **ពីរភាសា លម្អិត** (ស្លាក ខ្មែរ English · ៧ ចំណុច · QR មុខកាត · កន្លែង/ថ្ងៃចេញកាត · ហត្ថលេខា + ត្រា) / **សង្ខេប** (QR ធំ) — ១០ ម៉ូត × ២ ទិស × ៣ របៀប = ៦០ ជម្រើស |
| **ផ្ទៃក្រោយកាត ២០** | Designer → (ចុចកន្លែងទទេ) → “ម៉ូតផ្ទៃក្រោយកាត” — អនុវត្តលើមុខ/ក្រោយ មិនប៉ះពាល់អក្សរ |
| **Dashboard** | ចំនួនបុគ្គលិក / សកម្ម / គំរូកាត / កាតបានបង្កើត, កាតជិតផុតកំណត់, បុគ្គលិកតាមផ្នែក |
| **Employee Management** | បន្ថែម កែ លុប ស្វែងរក តម្រងតាមផ្នែក/ស្ថានភាព, រូបថត, Import ពី Excel (.xlsx) ជាមួយឯកសារគំរូ |
| **Card Designer** | Drag & Drop អក្សរ Field រូបថត Logo រូបភាព QR រាង បន្ទាត់ Icon · ប្ដូរទំហំ/បង្វិល · ពុម្ពអក្សរខ្មែរ · មុខ/ក្រោយកាត · Layers (លាក់/ចាក់សោ/តម្រៀប) · Undo/Redo · Snap · មើលជាមុនជាមួយទិន្នន័យបុគ្គលិកពិត |
| **Card Templates** | គំរូស្រាប់ (ផ្តេក/បញ្ឈរ), Upload រូបគំរូកាតជាផ្ទៃខាងក្រោយ (ឬជារូបយោងមិនបោះពុម្ព), ចម្លង, កំណត់លំនាំដើម |
| **QR Verification** | QR ប្រើ Token សម្ងាត់ 24 តួ (មិនមែនអត្តលេខ) · ទំព័រ `/v/<token>` បង្ហាញ ត្រឹមត្រូវ/ផុតកំណត់/មិនសកម្ម · កំណត់ Field ដែលសាធារណជនឃើញ (ប្រាក់ខែ និងព័ត៌មានឯកជនលាក់ជាលំនាំដើម) · Admin ឃើញទាំងអស់ · ដកហូត QR ចាស់ពេលបាត់កាត |
| **Export & Print** | PNG មួយៗ · ZIP · PDF (១ កាត/ទំព័រ) · PDF សន្លឹក A4 មាន crop marks (ក្រោយកាតត្រឡប់សម្រាប់ duplex) · បោះពុម្ពភ្លាម · 150/300/600 DPI |
| **Settings** | ឈ្មោះ ពាក្យស្លោក អាសយដ្ឋាន (ខ្មែរ/EN) ទូរស័ព្ទ អ៊ីមែល Logo ហត្ថលេខា, ពណ៌, URL សម្រាប់ QR, បុព្វបទអត្តលេខ, សុពលភាពកាត, ផ្នែកការងារ |

---

## Deploy លើ Vercel + Neon (ណែនាំ)

1. **Push ទៅ GitHub**
   ```bash
   git init && git add . && git commit -m "Employee ID Card System"
   git remote add origin https://github.com/<you>/idcard-app.git
   git push -u origin main
   ```
2. **Vercel → Add New Project →** ជ្រើស repo នេះ (Framework: Next.js)។
3. **Storage → Neon** (Connect Database)។ Vercel នឹងបង្កើត `DATABASE_URL` និង `DATABASE_URL_UNPOOLED` ដោយស្វ័យប្រវត្តិ។
   *(ឬបើមាន Neon project រួចហើយ ដាក់ `DATABASE_URL` = pooled URL, `DIRECT_URL` = direct URL ដោយដៃ)*
4. **Storage → Blob → Create** ដើម្បីទទួលបាន `BLOB_READ_WRITE_TOKEN` (សម្រាប់រក្សាទុករូបថត/Logo/គំរូកាត)។
5. **Settings → Environment Variables** បន្ថែម៖
   - `ADMIN_PASSWORD` — ពាក្យសម្ងាត់សម្រាប់ Login **លើកដំបូង** (វាយអ៊ីមែលពិតរបស់អ្នក + ពាក្យសម្ងាត់នេះ → បង្កើតគណនី Owner)។ ក្រោយមកប្ដូរពាក្យសម្ងាត់ក្នុង ការកំណត់
   - `AUTH_SECRET` — string វែងចៃដន្យ (`openssl rand -base64 32`)
6. **Deploy** — script `vercel-build` នឹងរត់ `prisma migrate deploy` បង្កើតតារាងទាំងអស់ដោយស្វ័យប្រវត្តិ។
7. ចូលប្រព័ន្ធ → **ការកំណត់** → ដាក់ឈ្មោះក្រុមហ៊ុន Logo និង **URL សម្រាប់ QR** (domain ពិតប្រាកដ) មុនពេលបោះពុម្ពកាត។

ទិន្នន័យសាកល្បង (ជាជម្រើស)៖ `npm run db:seed` (បង្កើតផ្នែក បុគ្គលិក ៤ នាក់ និងគំរូកាត ២)។

---

## Run នៅលើម៉ាស៊ីន (Local)

```bash
npm install
cp .env.example .env        # ដាក់ Neon URLs ឬ Postgres local
npx prisma migrate deploy   # បង្កើតតារាង
npm run db:seed             # (ជាជម្រើស) ទិន្នន័យសាកល្បង
npm run dev                 # http://localhost:3000
```

នៅ Local បើគ្មាន `BLOB_READ_WRITE_TOKEN` រូបភាពនឹងរក្សាទុកក្នុង `public/uploads/`។ បើគ្មាន `ADMIN_PASSWORD` ពាក្យសម្ងាត់ dev គឺ `admin`។

---

## របៀបប្រើ

1. **ការកំណត់** → ព័ត៌មានក្រុមហ៊ុន, ផ្នែកការងារ។
2. **បុគ្គលិក** → បន្ថែមម្នាក់ៗ ឬ **Import Excel** (ទាញយកឯកសារគំរូពីប្រអប់ Import)។
3. **គំរូកាត** → *គំរូថ្មី*៖
   - *គំរូស្រាប់* — កែពណ៌/ទីតាំងបានភ្លាម
   - *Upload រូបគំរូកាត* — រូបកាតរបស់អ្នកក្លាយជាផ្ទៃខាងក្រោយ បន្ទាប់មកដាក់ **Field** (ឈ្មោះ, អត្តលេខ…), **រូបថត** និង **QR** ពីលើតាមទីតាំង
   - *កាតទទេ* — រចនាពីសូន្យ
4. ក្នុង Designer អក្សរអាចមាន Placeholder ដូចជា `{{nameKh}}`, `{{nameEn}}`, `{{employeeCode}}`, `{{position}}`, `{{departmentKh}}`, `{{expiryDate}}`… (ប៊ូតុង **Field** ឬ dropdown “បញ្ចូល Field”)។ ចុច **Fields** នៅលើ ដើម្បីមើលឈ្មោះ Field ជំនួសទិន្នន័យ។
5. **ទាញយក & បោះពុម្ព** → ជ្រើសគំរូ + បុគ្គលិក → PNG/ZIP/PDF/A4។

**Shortcut ក្នុង Designer:** Delete លុប · Ctrl+D ចម្លង · Ctrl+C/V · Ctrl+Z/Y · ព្រួញ (Shift=10px) · Ctrl+S រក្សាទុក · Esc ដកការជ្រើស

### ពុម្ពអក្សរខ្មែរ
Kantumruy Pro, Battambang, Moul, Koulen, Noto Sans Khmer, Hanuman, Siemreap, Poppins, Great Vibes… (self-hosted តាម @fontsource — មិនពឹងលើ Google Fonts)។ “Khmer OS Siemreap / Muol Light / Battambang” ប្រើបានលុះត្រាតែបានដំឡើងលើកុំព្យូទ័រដែលរចនា/Export។

---

## រចនាសម្ព័ន្ធ Code

```
prisma/                 schema, migrations, seed
src/proxy.ts            ការពារគ្រប់ទំព័រ (លើកលែង /login និង /v/*)
src/app/(admin)/        Dashboard, employees, templates, export, settings
src/app/designer/[id]   Card Designer (full screen)
src/app/v/[token]       ទំព័រផ្ទៀងផ្ទាត់ QR (សាធារណៈ)
src/app/api/            upload, image proxy, Excel import/sample, auth
src/app/actions/        Server Actions (CRUD)
src/components/designer Konva canvas, properties panel, undo/redo
src/lib/card/           design model, renderer, export (PNG/PDF/ZIP), fonts
src/lib/card/kit.ts     toolkit (រលក, badge, info rows, terms, signature)
src/lib/card/presets.ts ម៉ូតស្រាប់ ១០
src/lib/i18n/           ខ្មែរ / English messages
```

**Design model:** កាតរក្សាទុកជា JSON (`CardTemplate.design`) មាន `front`/`back` → `background` + `elements[]`។ កូអរដោនេគិតជា px នៅ 300 DPI (CR80 = 1011×638px) ដូច្នេះ Export 300 DPI គឺ 1:1។

## សុវត្ថិភាព
- គណនីអ្នកគ្រប់គ្រងក្នុង Database · ពាក្យសម្ងាត់ hash ដោយ scrypt · Session cookie HMAC-signed, httpOnly, ដកហូតបានពេលប្ដូរពាក្យសម្ងាត់
- ចាក់សោគណនី ១៥ នាទី ក្រោយវាយខុស ៥ ដង · Server Actions និង API ទាំងអស់ពិនិត្យសិទ្ធិជាមួយ Database
- Security headers (HSTS, X-Frame-Options, nosniff, CSP frame-ancestors, Referrer-Policy) · Upload ពិនិត្យ file signature ពិតៗ
- QR token ចៃដន្យ ~143 bits មិនទាក់ទងអត្តលេខ · ទំព័រ `/v/` មាន `noindex`
- Upload: PNG/JPG/WEBP/GIF ≤ 4MB (មិនទទួល SVG)
- Image proxy អនុញ្ញាតតែ Vercel Blob / Cloudinary (បន្ថែមបានតាម `IMAGE_PROXY_HOSTS`)

## Update ពីកំណែមុន
មាន migration ថ្មី (`positionKh`)។ Vercel រត់ `prisma migrate deploy` ដោយស្វ័យប្រវត្តិពេល Deploy។ នៅ Local៖ `npx prisma migrate deploy`។

## គំនិតបន្ថែមពេលក្រោយ
អ្នកប្រើច្រើននាក់ និងតួនាទី (Admin/HR/Viewer) · Crop រូបថតក្នុងកម្មវិធី · Barcode · ប្រវត្តិកាតបាត់/ចេញថ្មី · ពហុក្រុមហ៊ុន
