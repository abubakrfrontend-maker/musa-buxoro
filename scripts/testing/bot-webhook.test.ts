/**
 * Vercel'dagi bot webhook (api/_lib/bot-webhook.ts, /api/bot → /api/ping?bot=1): /start → salomlashish + «Katalogni ochish» web_app tugmasi.
 *   node --experimental-strip-types --no-warnings --import ./scripts/testing/register.mjs ./scripts/testing/bot-webhook.test.ts
 */
export {}
const g = globalThis as any
process.env.BOT_TOKEN = '123:TEST'
process.env.MINI_APP_URL = 'https://musa-buxoro.vercel.app'
const { default: ping } = await import('../../api/ping.ts')
const { webhookSecret } = await import('../../api/_lib/bot-webhook.ts')
// Vercel'dagidek: /api/bot → /api/ping?bot=1 (vercel.json)
const handler = (req: any, res: any) => ping({ ...req, query: { bot: '1' } }, res)

const failures: string[] = []
function check(name: string, cond: boolean, extra: unknown = '') {
  console.log((cond ? 'OK   ' : 'XATO ') + name + (cond ? '' : '  -> ' + JSON.stringify(extra).slice(0, 400)))
  if (!cond) failures.push(name)
}

async function call(body: unknown, secret = webhookSecret('123:TEST')) {
  g.__sent = []
  let status = 0
  const res: any = { status: (c: number) => { status = c; return res }, json: () => res }
  await handler({ method: 'POST', headers: { 'x-telegram-bot-api-secret-token': secret }, body } as any, res)
  return { status, sent: g.__sent as any[] }
}
const msg = (text: string, lang = 'uz') => ({ message: { chat: { id: 77, type: 'private' }, from: { id: 77, first_name: 'Aziz<b>', language_code: lang }, text } })

let r = await call(msg('/start'))
const m = r.sent.find((s) => s.method === 'sendMessage')?.body
check('/start — 200', r.status === 200, r)
check('salomlashish ismi bilan (HTML xavfsiz)', m?.text.includes('Aziz&lt;b&gt;') && m?.text.includes('Buxoro'), m)
check('inline web_app tugmasi mini appga', m?.reply_markup?.inline_keyboard?.[0]?.[0]?.web_app?.url === 'https://musa-buxoro.vercel.app', m)
check('o‘zbekcha tugma matni', m?.reply_markup?.inline_keyboard?.[0]?.[0]?.text === '🥟 Katalogni ochish', m)

r = await call(msg('/start meta_ig', 'ru'))
const ru = r.sent.find((s) => s.method === 'sendMessage')?.body
check('ruscha foydalanuvchiga ruscha', ru?.reply_markup?.inline_keyboard?.[0]?.[0]?.text === '🥟 Открыть каталог', ru)
check('manba yozildi (start_events)', Object.keys(g.__data).some((k) => k.startsWith('start_events/')), Object.keys(g.__data))

r = await call(msg('salom'))
check('oddiy matnga ham katalog tugmasi', r.sent.some((s) => s.method === 'sendMessage' && s.body.reply_markup), r.sent)

r = await call(msg('/start'), 'notogri')
check('noto‘g‘ri sir — 401, hech narsa yuborilmaydi', r.status === 401 && r.sent.length === 0, r)

r = await call({ callback_query: { id: 'cb1' } })
check('tugma bosilsa — answerCallbackQuery', r.sent.some((s) => s.method === 'answerCallbackQuery'), r.sent)

console.log(failures.length ? `\nNATIJA: ${failures.length} ta xato` : '\nNATIJA: hammasi joyida')
process.exit(failures.length ? 1 : 0)
