# MUSA Buxoro — Telegram Mini App

MUSA (muzlatilgan mahsulotlar — yarim tayyor, muzqaymoq, sirok) do'konining
**Buxoro filiali** uchun Telegram mini app:
React + TypeScript + Tailwind CSS frontend, Vercel serverless API (yoki
Railway uchun Node server) va aiogram asosidagi Telegram bot.

> Bu loyiha Toshkent loyihasidan (`ecommercyfor-musa`) nusxalangan: funksiyalar
> bir xil, dizayn to'liq yangi («Buxoro ko'ki»), bot va Firebase esa alohida.
> Yangi qiymatlar qayerga yozilishi — [`DEPLOY.md`](./DEPLOY.md) ning 0-bo'limida.

## Dizayn — «Buxoro ko'ki»

| Element | Qiymat |
| --- | --- |
| Asosiy rang — lojuvard | `#1D3FAE` (logodagi ko'k yozuv, gumbaz ko'ki) |
| Aksent — za'faron | `#F6C544` (logodagi sariq plita) / matn uchun `#946400` |
| Uchinchi rang — firuza | `#0B7C80` (koshin firuzasi; yetkazish mavzusi) |
| Chegirma — sopol | `#D4512A` (terrakota) |
| Fon — ganch | `#F7F1E6` (iliq, qog'ozdek); kartalar oq |
| Sarlavha shrifti | Playfair Display (600–900) |
| Matn shrifti | Onest (400–800) — lotin va kirill, oʻ gʻ to'g'ri chiqadi |
| Naqsh | girih (sakkiz qirrali yulduz to'ri) — tepa band, hero, savat |
| Shakllar | toq (uchi o'tkir arka) — yo'nalishlar va bo'sh holatlar; sakkiz qirrali yulduz — chegirma nishoni |
| Logotip | `src/images/musa-mark.webp` (belgi), `public/favicon-*.png` |

Ranglar, shriftlar, radius, soya va naqshlar bitta faylda:
[`src/styles/tokens.css`](src/styles/tokens.css). Komponentlarda hex
yozilmaydi — faqat `var(--brand)` kabi tokenlar, shu tufayli qorong'i rejim
bitta blokda hal bo'ladi va palitrani almashtirish bitta faylni o'zgartirish.

Uslublar tuzilishi (`src/styles.css` — ro'yxat, tartib muhim):

| Fayl | Nima |
| --- | --- |
| `styles/tokens.css` | ranglar, shriftlar, radius, soya, naqsh (yagona manba) |
| `styles/legacy.css` | qayta chizilmagan bo'limlar (kuryer sahifasi, xarita, konkurs…) — tokenlar orqali yangi palitrada |
| `styles/shell.css` | fon, tepa band, tugmalar, pastki menyu, toast |
| `styles/home.css` | hero, «uch toq» yo'nalishlar, setlar banneri |
| `styles/product.css` | mahsulot kartochkasi va mahsulot sahifasi |
| `styles/catalog.css` | kategoriya chiplari, bo'lim sarlavhalari |
| `styles/cart.css` | savat, bepul yetkazish chizig'i |
| `styles/checkout.css` | rasmiylashtirish maydonlari |
| `styles/account.css` | buyurtmalar va profil |

Yo'nalish rasmlari (`src/images/line-*.webp`) — **foni olib tashlangan**
mahsulotlar: rang toqning o'zidan keladi (`src/config/categories.ts` → `tone`).

## Sozlamalar qayerda

| Nima | Fayl |
| --- | --- |
| Bot username, kanal/guruh, aloqa, shahar, xarita markazi | [`src/config/brand.ts`](src/config/brand.ts) |
| Firebase web config | [`src/config/firebase.ts`](src/config/firebase.ts) |
| Server: domen, bot, kanal/guruh (env yoki standart) | [`api/_lib/site.ts`](api/_lib/site.ts) |
| Bot: token, username, adminlar, domen, guruh | `bot/.env` (namuna: [`bot/.env.example`](bot/.env.example)) |

Maxfiy qiymatlar (bot tokeni, service account JSON) git'ga tushmaydi.

## Tuzilma

- `src/pages` — ekranlar: bosh sahifa, katalog, profil, buyurtmalar, mahsulot detali.
- `src/components` — qayta ishlatiluvchi layout, UI, mahsulot va buyurtma komponentlari.
- `src/config/categories.ts` — uchta asosiy yo'nalish (bosh sahifadagi toqlar va katalog menyusi).
- `src/hooks` — ilovaning UI holati va biznes harakatlari.
- `src/i18n` — o'zbekcha (asosiy) va ruscha lug'atlar.
- `src/admin/` — veb admin panel (alohida sahifa: `admin.html`, manzil `/admin`).
- `src/courier/` — kuryer sahifasi (mini app ichida, kuryerlarga).
- `api/` — serverless funksiyalar (auth, orders, reviews, promo, payment, admin).
- `server/` — Vercel o'rniga oddiy Node server (Railway uchun): `npm start`.
- `bot/` — aiogram bot.
- `scripts/` — admin hisobini yaratish, katalogni ko'chirish, tekshiruvlar.

## Lokal ishga tushirish

```bash
npm install
npm run dev
```

Firebase hali ulanmagan bo'lsa (`src/config/firebase.ts` da to'ldirgich
turgan bo'lsa), `npm run dev` katalogni **lokal namunadan**
(`src/dev/catalog-fixture.json`) ko'rsatadi — dizaynni bazasiz ko'rish
mumkin. Haqiqiy config qo'yilgach ham `?catalogDemo` bilan namunaga
qaytish mumkin. Production build'ga namuna kirmaydi.

Boshqa dev namunalari (faqat `npm run dev`): `?bannerDemo`, `?setDemo`,
`?deliveryDemo`, `?walletDemo`, `?payDemo`, `?addrDemo`, `?gwDemo`,
`?timerDemo`, `?courierDemo`.

```bash
npm run build
npm run lint
```

## Admin panel

Manzil: `/admin` (lokal ishlab chiqishda `http://localhost:5173/admin.html`).

Kirish email va parol bilan — Firebase Authentication. Rollar:

| Rol | Nima qila oladi |
| --- | --- |
| `owner` | Hammasi, shu jumladan xodimlarni boshqarish va sozlamalar |
| `admin` | Buyurtma, mahsulot, mijoz, ommaviy xabar |
| `courier` | Faqat o'ziga biriktirilgan buyurtmalar va ularning holati |

Birinchi hisobni skript yaratadi (rolni custom claim va `staff/{uid}`
hujjatiga ham yozadi):

```bash
node scripts/create-staff.mjs sizning@email.com "Kuchli-Parol-123" owner "Ismingiz"
```

Kira olmasangiz — sababini shu topadi (hech narsani o'zgartirmaydi):

```bash
node scripts/check-admin.mjs sizning@email.com
```

> ⚠️ Skriptlar loyiha ildizidagi `*firebase-adminsdk*.json` ichidan
> `src/config/firebase.ts` dagi `projectId` ga mos keladiganini tanlaydi.
> Ildizda faqat **Buxoro** loyihasining kaliti tursin.

## Katalogni ko'chirish

Mahsulotlar bazadan (Firestore) keladi. Toshkent katalogini Buxoro
bazasiga bir marta ko'chirish:

```bash
node scripts/copy-catalog.mjs export <toshkent-kalit.json>
node scripts/copy-catalog.mjs import <buxoro-kalit.json>
```

Keyin narx va qoldiq Linko'dan yangilanadi (admin panel → «Linko integratsiya»).
