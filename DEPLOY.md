# MUSA Buxoro — ishga tushirish qo'llanmasi

Loyiha uch qismdan iborat:

| Qism | Qayerda ishlaydi | Vazifasi |
|---|---|---|
| Mini app + admin panel | Vercel (statik) yoki Railway (`npm start`) | Katalog, savat, buyurtma formasi, `/admin` |
| `/api/*` | Vercel (serverless) yoki o'sha Node server | Telegram imzosini tekshirish, buyurtma, promokod, to'lov |
| Bot | Kompyuter yoki Railway (`bot/`) | Mijozlarga xizmat, guruhdagi assistent, sinxron |

---

## 0. Buxoroga o'tish — to'ldiriladigan qiymatlar

Kod Toshkent loyihasidan nusxalangan va hamma «Toshkent» qiymatlari
olib tashlangan. Quyidagilar **yangi** qiymat bilan to'ldiriladi — kodda
ular `TODO(BUXORO)` bilan belgilangan.

### Telegram

| Nima | Qayerga yoziladi |
|---|---|
| **Bot tokeni** (@BotFather) | `bot/.env` → `BOT_TOKEN` **va** server env `BOT_TOKEN` (ikkalasi bir xil!) |
| **Bot username** | `src/config/brand.ts` → `botUsername`; `bot/.env` → `BOT_USERNAME`; server env `BOT_USERNAME` (yoki `api/_lib/site.ts`) |
| **Egalar Telegram ID'si** | `bot/.env` → `ADMIN_IDS` (vergul bilan) |
| **Kanal** (bonus uchun obuna) | `src/config/brand.ts` → `channel`; server env `CHANNEL_USERNAME` |
| **Guruh** (obuna + mijoz fikrlari) | `src/config/brand.ts` → `group`; server env `GROUP_USERNAME`; `bot/.env` → `REVIEW_GROUP` |
| BotFather `/setdomain` → yangi domen | Telegram (domen chiqqach) |

> Bot kanal va guruhda **admin** bo'lishi kerak — aks holda obunani
> tekshira olmaydi va fikrlarni guruhga joylay olmaydi.

### Firebase (yangi loyiha)

| Nima | Qayerga yoziladi |
|---|---|
| **Web config** (apiKey, projectId… — 7 qiymat) | `src/config/firebase.ts` |
| **Service account JSON** | fayl sifatida loyiha ildiziga (bot va skriptlar uchun) **va** server env `FIREBASE_SERVICE_ACCOUNT` (butun JSON, bir qatorda) |
| Authentication → Email/Password | Firebase Console (admin panelga kirish uchun) |
| Firestore Rules | [`firestore.rules`](./firestore.rules) → Console → Firestore → Rules |
| Storage Rules | [`storage.rules`](./storage.rules) → Console → Storage → Rules |

> ⚠️ `src/config/firebase.ts` dagi `projectId` service account bilan **bir xil
> loyihaga** tegishli bo'lishi shart. Aks holda bot bir bazaga yozadi, ilova
> boshqasidan o'qiydi — katalog bo'sh ko'rinadi.

> ⚠️ Ildizga faqat **Buxoro** kalitini qo'ying. Bir nechta kalit bo'lsa bot
> ataylab to'xtaydi (`bot/config.py`) — boshqa shahar bazasiga tasodifan
> yozib qo'ymaslik uchun.

### Domen va aloqa

| Nima | Qayerga yoziladi |
|---|---|
| **Mini app domeni** | `bot/.env` → `MINI_APP_URL`; server env `MINI_APP_URL` va `ADMIN_PANEL_URL` (yoki `api/_lib/site.ts` → `DEFAULT_SITE_URL`); GitHub → Variables → `SITE_URL` |
| Telefon, Telegram, email, ish vaqti | `src/config/brand.ts`; `bot/.env` (`SUPPORT_PHONE`…). Keyin admin panel → Sozlamalar → «Biz bilan aloqa» dan ham o'zgaradi |
| To'lov kartasi (o'tkazma uchun) | admin panel → Sozlamalar → To'lov (yoki `bot/.env` → `CARD_NUMBER`, `CARD_OWNER` — faqat birinchi ishga tushishda) |

### Linko (agar Buxoro ham Linko bilan ishlasa)

| Nima | Qayerga yoziladi |
|---|---|
| `LINKO_TOKEN` | server env |
| `LINKO_BASE_URL` | server env yoki admin panel → «Linko integratsiya» |
| `CRON_SECRET` (o'zingiz yaratasiz) | server env; `bot/.env`; GitHub → Secrets |

### Tekshirish

Hammasi to'ldirilgach kodda to'ldirgich qolmasligi kerak:

```bash
grep -rn "YANGI[_-]" src api bot --include=*.ts --include=*.tsx --include=*.py
```

---

## 1. Tartib

```
1. Firebase'da yangi loyiha → web config va service account
2. src/config/firebase.ts va src/config/brand.ts ni to'ldiring
3. Katalogni ko'chiring (3-bo'lim)
4. Vercel/Railway'ga deploy qiling (env o'zgaruvchilar bilan, 2-bo'lim)
5. BotFather → /setdomain → yangi domen
6. Firestore va Storage Rules'ni e'lon qiling
7. Birinchi admin hisobini yarating (4-bo'lim)
8. bot/.env ni to'ldirib botni ishga tushiring
9. Mini appni ochib, sinov buyurtmasi bering
```

> ⚠️ Rules'ni yangilashdan **oldin** kodni deploy qiling.

---

## 2. Server env o'zgaruvchilari

Vercel → Settings → Environment Variables (Production, Preview, Development)
yoki Railway → Variables. Namuna: [`.env.example`](./.env.example).

| O'zgaruvchi | Izoh |
|---|---|
| `BOT_TOKEN` | @BotFather tokeni. `initData` imzosi shu bilan tekshiriladi — `bot/.env` dagi bilan bir xil bo'lmasa mini app «Tizimga kirilmagan» xatosini beradi |
| `FIREBASE_SERVICE_ACCOUNT` | service account JSON'ning butun matni (`{` dan `}` gacha) |
| `BOT_USERNAME`, `CHANNEL_USERNAME`, `GROUP_USERNAME` | `@` siz. Qo'yilmasa `api/_lib/site.ts` dagi standart ishlatiladi |
| `MINI_APP_URL`, `ADMIN_PANEL_URL` | sayt manzili va `…/admin` |
| `LINKO_TOKEN`, `LINKO_BASE_URL`, `CRON_SECRET` | Linko sinxroni (5-bo'lim) |

`CRON_SECRET` yaratish:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Env o'zgaruvchilarni qo'shgandan keyin **qaytadan deploy qiling**.

---

## 3. Katalogni ko'chirish

Buxoro bazasi bo'sh boshlanadi. Toshkent katalogini (mahsulotlar,
kategoriyalar, bo'limlar, Linko bog'lamalari) bir marta ko'chirish:

```bash
# Toshkent kaliti bilan — faqat o'qiydi, hech narsani o'zgartirmaydi
node scripts/copy-catalog.mjs export <toshkent-kalit.json>

# Buxoro kaliti bilan — yangi bazaga yozadi
node scripts/copy-catalog.mjs import <buxoro-kalit.json>
```

Buyurtma, mijoz va xodimlar ko'chirilmaydi. Mahsulot rasmlari Toshkent
Storage'ida qoladi — havolalar ishlayveradi. `catalog-export.json` git'ga
tushmaydi (`.gitignore`).

---

## 4. Birinchi admin

Firebase Console → **Authentication** → **Get started** → Email/Password
ni yoqing, so'ng:

```bash
node scripts/create-staff.mjs sizning@email.com "Kuchli-Parol-123" owner "Ismingiz" <telegram-id>
```

Admin panel: `https://<domen>/admin`.

---

## 5. Linko (SFA) integratsiyasi

Katalog, narx va ombor qoldig'i Linko'dan tortiladi.

1. Server env: `LINKO_TOKEN`, `CRON_SECRET`; `bot/.env` ga o'sha `CRON_SECRET`.
2. Deploy qiling va botni qayta ishga tushiring.
3. Admin panel → **Linko integratsiya**: server manzili → **Ulanishni
   tekshirish** → **Buxoro** narxlar ro'yxati va sklad(lar)ini tanlang →
   **Saqlash** → **Sinxronlash**.
4. Pozitsiyalarni mahsulotlarga bog'lang (katalog ko'chirilgan bo'lsa
   bog'lamalar ham ko'chgan — tekshirib chiqing).

Keyin sinxron o'zi ishlaydi: server cron kuniga bir marta, bot har
30 daqiqada, GitHub Actions har 10 daqiqada
([`.github/workflows/linko-sync.yml`](.github/workflows/linko-sync.yml) —
`CRON_SECRET` secret va `SITE_URL` variable kerak).

> Bog'langan mahsulotning narxini admin paneldan o'zgartirmang — keyingi
> sinxronda Linko narxi ustidan yozadi.

Tekshirish:

```bash
curl -s -H "x-cron-secret: <CRON_SECRET>" https://<domen>/api/linko-cron
```

---

## 6. Bot

```bash
cp bot/.env.example bot/.env      # qiymatlarni to'ldiring
pip install -r bot/requirements.txt
python bot/bot.py
```

Token bo'lmasa yoki Firebase kaliti topilmasa bot tushunarli xabar bilan
to'xtaydi. Railway'da: `bot/railway.json`, kalit o'rniga
`FIREBASE_SERVICE_ACCOUNT` env.

Guruhdagi assistent (Gemini) javoblaridagi yetkazish shartlari
(`bot/ai_assistant.py` → `FAQ`) Buxoro uchun tekshirilsin: yetkazish vaqti,
hudud, to'lov.

---

## 7. Tekshirish ro'yxati

- [ ] Mini app Telegram'da ochiladi, katalog ko'rinadi
- [ ] Brauzerda ochilsa «Telegram'da ochish» ekrani chiqadi
- [ ] Buyurtma berilganda adminga xabar keladi
- [ ] «Buyurtmalarim» bo'limida buyurtma ko'rinadi
- [ ] Promokod qo'llanganda chegirma to'g'ri hisoblanadi
- [ ] Karta bilan to'lovda chek yuborish oqimi ishlaydi
- [ ] Manzil xaritasi Buxoroda ochiladi
- [ ] Bonus karta: kanal va guruhga obuna tekshiriladi

### Xatolarni qayerdan ko'rish

- **Mini app:** Telegram Desktop → mini app ustida o'ng tugma → Inspect
- **API:** Vercel → loyiha → **Logs** (`[auth]`, `[orders]`, `[promo]` teglari)
- **Bot:** terminal oynasidagi log
