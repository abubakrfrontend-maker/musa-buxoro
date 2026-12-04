import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createHash } from 'node:crypto'
import { escapeHtml, telegramCall } from './telegram.js'
import { DEFAULT_SITE_URL } from './site.js'

/**
 * POST /api/bot — Telegram webhook (vercel.json: /api/bot → /api/ping?bot=1;
 * Vercel Hobby rejasida 12 tadan ortiq funksiya bo'lmaydi, shuning uchun alohida
 * fayl emas, ping funksiyasi orqali chaqiriladi): Python bot (bot/bot.py) ishlamayotganda
 * ham /start bosilsa salomlashish va «Katalogni ochish» inline tugmasi chiqadi.
 *
 * Ulash (bir marta): node scripts/set-webhook.mjs https://<domen>
 * O'chirish (Python botga qaytish): node scripts/set-webhook.mjs --delete
 * Webhook turgan paytda Python bot (polling) ishlamaydi — ikkalasidan biri.
 *
 * Bu yerda faqat eng zarur narsa: /start (va har qanday matn) → katalog tugmasi,
 * trafik manbasi (start_events), tugma bosilganda «kutish»ni yopish. Konkurs,
 * to'lov cheki, admin tugmalari kabi qolgan funksiyalar Python botda.
 *
 * Telegram so'rovini haqiqiyligini `X-Telegram-Bot-Api-Secret-Token`
 * sarlavhasi bilan tekshiramiz — u BOT_TOKEN dan hosil qilinadi
 * (scripts/set-webhook.mjs ham xuddi shunday hisoblaydi), qo'shimcha env kerak emas.
 */

type TgUser = { id: number; first_name?: string; username?: string; language_code?: string }
type Update = {
  message?: { chat: { id: number; type: string }; from?: TgUser; text?: string }
  callback_query?: { id: string }
}

export function webhookSecret(botToken: string): string {
  return createHash('sha256').update(`musa-webhook:${botToken}`).digest('hex').slice(0, 48)
}

const siteUrl = () => String(process.env.MINI_APP_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')

const TEXT = {
  uz: {
    welcome: (name: string) =>
      `Assalomu alaykum, <b>${name}</b>! 👋\n\n`
      + '🥟 <b>MUSA Buxoro do‘koniga xush kelibsiz!</b>\n'
      + '<i>Muzlatilgan mahsulotlar — yangi xomashyo, shok muzlatish.</i>\n\n'
      + '🍽 Yarim tayyor mahsulotlar, muzqaymoq va siroklar.\n'
      + '🚚 Buxoro shahri bo‘ylab yetkazib beramiz.\n\n'
      + '👇 <i>Buyurtma berish uchun katalogni oching:</i>',
    again: '🥟 Buyurtma berish uchun katalogni oching 👇',
    button: '🥟 Katalogni ochish',
  },
  ru: {
    welcome: (name: string) =>
      `Здравствуйте, <b>${name}</b>! 👋\n\n`
      + '🥟 <b>Добро пожаловать в MUSA Бухара!</b>\n'
      + '<i>Замороженные продукты — свежее сырьё, шоковая заморозка.</i>\n\n'
      + '🍽 Полуфабрикаты, мороженое и сырки.\n'
      + '🚚 Доставляем по городу Бухара.\n\n'
      + '👇 <i>Чтобы сделать заказ, откройте каталог:</i>',
    again: '🥟 Чтобы сделать заказ, откройте каталог 👇',
    button: '🥟 Открыть каталог',
  },
} as const

/** «/start meta_ig» → «meta_ig»; «/start» → «organic»; chek havolasi va noto'g'ri qiymat → null. */
function startSource(text: string): string | null {
  const [, payload = ''] = text.trim().split(/\s+/, 2)
  if (!payload) return 'organic'
  if (payload.startsWith('receipt_')) return null
  return /^[A-Za-z0-9_-]{1,64}$/.test(payload) ? payload : null
}

/** Trafik manbasi — admin panel → «Manbalar». Xato bo'lsa ham javob baribir ketadi. */
async function recordStart(user: TgUser, source: string) {
  const { adminDb } = await import('./firebase-admin.js')
  const db = await adminDb()
  const now = new Date().toISOString()
  const ref = db.collection('users').doc(String(user.id))
  const isNew = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    const fresh = !snap.exists || !snap.data()?.firstSource
    tx.set(ref, {
      lastSource: source,
      lastSourceAt: now,
      ...(fresh ? { firstSource: source, firstSourceAt: now, firstSeenAt: now } : {}),
      ...(!snap.exists ? { id: user.id, username: user.username ?? null, first_name: user.first_name ?? null } : {}),
    }, { merge: true })
    return !snap.exists
  })
  await db.collection('start_events').add({ telegramUserId: user.id, source, isNewUser: isNew, createdAt: now })
}

export async function botWebhook(req: VercelRequest, res: VercelResponse) {
  // Telegram har doim POST qiladi; brauzerdan ochilsa — oddiy holat sahifasi
  if (req.method !== 'POST') return res.status(200).json({ ok: true, bot: 'webhook' })

  const token = process.env.BOT_TOKEN || ''
  if (!token || req.headers['x-telegram-bot-api-secret-token'] !== webhookSecret(token)) {
    return res.status(401).json({ ok: false })
  }

  const update = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as Update
  try {
    if (update.callback_query) {
      // Eski xabarlardagi tugmalar — «yuklanmoqda» belgisi osilib qolmasin
      await telegramCall('answerCallbackQuery', { callback_query_id: update.callback_query.id })
    }

    const message = update.message
    if (message?.chat.type === 'private' && message.from) {
      const user = message.from
      const lang = user.language_code?.startsWith('ru') ? 'ru' : 'uz'
      const text = message.text?.trim() ?? ''
      const isStart = text.startsWith('/start')

      if (isStart) {
        const source = startSource(text)
        if (source) await recordStart(user, source).catch((error) => console.error('[bot] start yozilmadi:', error))
      }

      const t = TEXT[lang]
      await telegramCall('sendMessage', {
        chat_id: message.chat.id,
        text: isStart ? t.welcome(escapeHtml(user.first_name || '')) : t.again,
        parse_mode: 'HTML',
        reply_markup: { inline_keyboard: [[{ text: t.button, web_app: { url: siteUrl() } }]] },
      })
    }
  } catch (error) {
    // 200 qaytaramiz: aks holda Telegram shu xabarni qayta-qayta yuboradi
    console.error('[bot]', error)
  }
  return res.status(200).json({ ok: true })
}
