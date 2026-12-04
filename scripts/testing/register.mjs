// Server testlari yuklovchisi — scripts/testing/fake-modules.mjs
import { register } from 'node:module'

// Testlar haqiqiy bot/kanal nomiga bog'lanmaydi: api/_lib/site.ts shu
// env qiymatlarini oladi, testlar esa aynan shularni kutadi.
process.env.BOT_USERNAME = 'test_bot'
process.env.CHANNEL_USERNAME = 'test_kanal'
process.env.GROUP_USERNAME = 'test_guruh'

register('./fake-modules.mjs', import.meta.url)
