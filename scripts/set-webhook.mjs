/**
 * Telegram botni Vercel'dagi /api/bot ga ulaydi (Python bot ishlamay turganda).
 *
 *   node scripts/set-webhook.mjs https://musa-buxoro.vercel.app   — ulash
 *   node scripts/set-webhook.mjs --status                          — holatini ko'rish
 *   node scripts/set-webhook.mjs --delete                          — uzish (Python botga qaytish)
 *
 * Token bot/.env → BOT_TOKEN dan o'qiladi (u Vercel'dagi BOT_TOKEN bilan bir xil
 * bo'lishi shart — imzo siri shundan hosil qilinadi: api/bot.ts → webhookSecret).
 *
 * Ulashda yana: pastdagi menyu tugmasi («🥟 Katalog») mini appni ochadigan qilinadi.
 * Webhook turgan paytda Python bot (polling) ishlamaydi — avval --delete qiling.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const env = Object.fromEntries(
  readFileSync(resolve('bot/.env'), 'utf8').split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l.trim()))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^['"]|['"]$/g, '')]),
)
const token = env.BOT_TOKEN
if (!token) throw new Error('bot/.env da BOT_TOKEN yo‘q')

const call = async (method, body = {}) => {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json()
  if (!json.ok) throw new Error(`${method}: ${json.description}`)
  return json.result
}

const arg = process.argv[2]
const me = await call('getMe')
console.log(`Bot: @${me.username}`)

if (arg === '--delete') {
  await call('deleteWebhook', { drop_pending_updates: false })
  console.log('Webhook uzildi — endi Python botni (bot/bot.py) ishga tushirsa bo‘ladi.')
} else if (arg && /^https:\/\//.test(arg)) {
  const site = arg.replace(/\/+$/, '')
  const secret = createHash('sha256').update(`musa-webhook:${token}`).digest('hex').slice(0, 48)
  await call('setWebhook', {
    url: `${site}/api/bot`,
    secret_token: secret,
    allowed_updates: ['message', 'callback_query'],
    drop_pending_updates: false,
  })
  await call('setChatMenuButton', { menu_button: { type: 'web_app', text: '🥟 Katalog', web_app: { url: site } } })
  console.log(`Webhook: ${site}/api/bot`)
  console.log(`Menyu tugmasi: «🥟 Katalog» → ${site}`)
} else if (arg !== '--status') {
  console.error('Ishlatish: node scripts/set-webhook.mjs https://<domen> | --status | --delete')
  process.exit(1)
}

const info = await call('getWebhookInfo')
console.log(`Holat: ${info.url || 'webhook yo‘q (polling)'}`
  + (info.pending_update_count ? ` · navbatda ${info.pending_update_count} ta xabar` : '')
  + (info.last_error_message ? ` · oxirgi xato: ${info.last_error_message}` : ''))
