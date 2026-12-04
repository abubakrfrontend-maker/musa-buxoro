/**
 * MUSA BUXORO — brend va kompaniya ma'lumotlari, bitta manba.
 *
 * Bot username, kanal/guruh va aloqa raqamlari shu yerda turadi;
 * ilovaning qolgan qismi (mini app va admin panel) faqat shu
 * konstantalarga murojaat qiladi. Yangi bot yoki raqam kelganda
 * o'zgartiriladigan fayl shu.
 *
 * Xuddi shu qiymatlarning boshqa ikki nusxasi:
 *   api/_lib/site.ts   — server (Vercel/Railway funksiyalari)
 *   bot/config.py      — Telegram bot
 * Uchala faylda ham `TODO(BUXORO)` bilan belgilangan joylar bir xil
 * qiymat bilan to'ldiriladi.
 */
export const BRAND = {
  name: 'MUSA',
  legalName: 'MUSA',
  tagline: 'Muzlatilgan mahsulotlar',
  taglineRu: 'Замороженные продукты',

  /** Filial shahri — logotip yonidagi nishon. */
  cityShort: 'Buxoro',
  cityShortRu: 'Бухара',

  /** Botning username'i (`@` siz). Mini app shu bot ichida ochiladi. */
  botUsername: 'musabuxoro_bot',

  /**
   * TODO(BUXORO): «Tasdiqlab olish» bonusi uchun obuna bo'linadigan kanal
   * va guruh (`@` siz); guruhga mijoz fikrlari ham joylanadi.
   * Server nusxasi: api/_lib/site.ts.
   */
  channel: 'YANGI_KANAL',
  group: 'YANGI_GURUH',

  /**
   * Mijozlar xizmati — standart; amaldagisi admin panelda (src/config/contact.ts).
   * TODO(BUXORO): Buxoro filialining raqami, emaili va Telegram'i.
   */
  phone: '+998 97 400 98 77',
  phoneHref: 'tel:+998974009877',
  email: 'abubakrfrontend@gmail.com',
  telegram: '@for_name',
  telegramHref: 'https://t.me/for_name',

  /** Ish vaqti va manzil — bot javoblarida ham ishlatiladi. */
  city: "Buxoro, O'zbekiston",
  workHours: '09:00 — 20:00',

  /** Xarita ochilganda ko'rinadigan nuqta — Buxoro markazi (Labi Hovuz atrofi). */
  mapCenter: { lat: 39.7747, lng: 64.4286 },
} as const

/**
 * Dasturchi — «Yordam va qo'llab-quvvatlash» sahifasi oxiridagi
 * «Dasturchi haqida» kartasi (src/pages/SupportPage.tsx).
 *
 * Bu do'konning mijozlar xizmati EMAS: buyurtma bo'yicha savollar
 * yuqoridagi aloqa ma'lumotlariga (admin panel → «Biz bilan aloqa»)
 * boradi. Shuning uchun alohida turadi va admin paneldan o'zgarmaydi.
 */
export const DEVELOPER = {
  /** Kartaning tepasidagi ism. */
  name: 'Abubakr.A',
  /** Telegram username, `@` siz — «Telegramda yozish» tugmasi shunga olib boradi. */
  telegram: 'for_name',
  phone: '+998 97 400 98 77',
  about: 'Ilova, veb-sayt, Telegram bot va boshqa IT xizmatlarini qilib beramiz.',
  aboutRu: 'Разрабатываем приложения, сайты, Telegram-ботов и оказываем другие IT-услуги.',
  /** Xizmatlar — kartadagi chiplar. `icon` — SupportPage dagi kalit. */
  services: [
    { icon: 'app', label: 'Ilova', labelRu: 'Приложения' },
    { icon: 'web', label: 'Veb-sayt', labelRu: 'Сайты' },
    { icon: 'bot', label: 'Telegram bot', labelRu: 'Telegram-боты' },
    { icon: 'it', label: 'IT xizmatlar', labelRu: 'IT-услуги' },
  ],
} as const

export const BOT_URL = `https://t.me/${BRAND.botUsername}`
export const CHANNEL_URL = `https://t.me/${BRAND.channel}`
export const GROUP_URL = `https://t.me/${BRAND.group}`
