/**
 * Bazani TOZALASH — loyiha boshqa do'kondan qolgan ma'lumotlar bilan
 * kelganda (masalan avval restoran uchun ishlatilgan Firebase loyihasi).
 *
 *   node scripts/wipe-db.mjs                 — faqat ko'rsatadi (hech narsa o'chmaydi)
 *   node scripts/wipe-db.mjs --backup <papka> — hammasini papkaga zaxiralaydi (o'chmaydi)
 *   node scripts/wipe-db.mjs --yes [--keep-uid <id>,…]
 *                                            — O'CHIRADI: barcha Firestore kolleksiyalari,
 *                                              Storage fayllari va Authentication hisoblari
 *                                              (--keep-uid dagilardan tashqari)
 *
 * O'chirish QAYTARILMAYDI. Avval --backup bilan zaxira oling.
 * Loyiha `src/config/firebase.ts` dagi projectId bo'yicha tanlanadi.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { getStorage } from 'firebase-admin/storage'
import { GeoPoint, Timestamp } from 'firebase-admin/firestore'
import { connect } from './_firebase.mjs'

const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const value = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined }
const keepUids = new Set(String(value('--keep-uid') || '').split(',').map((s) => s.trim()).filter(Boolean))

const { projectId, auth, db } = connect()
const bucket = getStorage().bucket(`${projectId}.firebasestorage.app`)

const encode = (v) => {
  if (v instanceof Timestamp) return { __ts: v.toMillis() }
  if (v instanceof GeoPoint) return { __geo: [v.latitude, v.longitude] }
  if (Array.isArray(v)) return v.map(encode)
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)]))
  return v
}

/** Kolleksiya va uning ichki kolleksiyalari — rekursiv. */
async function dumpCollection(col) {
  const docs = []
  for (const ref of await col.listDocuments()) {
    const snap = await ref.get()
    const sub = {}
    for (const c of await ref.listCollections()) sub[c.id] = await dumpCollection(c)
    docs.push({ id: ref.id, data: snap.exists ? encode(snap.data()) : null, ...(Object.keys(sub).length ? { sub } : {}) })
  }
  return docs
}
const countDocs = (docs) => docs.reduce((n, d) => n + 1 + Object.values(d.sub || {}).reduce((m, s) => m + countDocs(s), 0), 0)

const collections = await db.listCollections()
const dump = {}
for (const col of collections) dump[col.id] = await dumpCollection(col)
const [files] = await bucket.getFiles()
const { users } = await auth.listUsers(1000)

console.log(`\nLoyiha: ${projectId}\n`)
console.log('── Firestore (ichki kolleksiyalar bilan) ──')
for (const [name, docs] of Object.entries(dump)) console.log(`  ${name.padEnd(24)} ${String(countDocs(docs)).padStart(5)} ta hujjat`)
console.log(`\n── Storage ── ${files.length} ta fayl`)
for (const f of files) console.log(`  ${f.name}  (${Math.round(Number(f.metadata.size || 0) / 1024)} KB)`)
console.log(`\n── Authentication ── ${users.length} ta hisob`)
for (const u of users) console.log(`  ${(u.email || u.uid).padEnd(28)} ${keepUids.has(u.uid) ? 'QOLADI' : "o'chadi"}${u.customClaims?.role ? '  rol: ' + u.customClaims.role : ''}`)

const backupDir = value('--backup')
if (backupDir) {
  const dir = resolve(backupDir)
  mkdirSync(join(dir, 'storage'), { recursive: true })
  writeFileSync(join(dir, 'firestore.json'), JSON.stringify({ project: projectId, at: new Date().toISOString(), collections: dump }, null, 2))
  writeFileSync(join(dir, 'auth-users.json'), JSON.stringify(users.map((u) => u.toJSON()), null, 2))
  for (const f of files) {
    const target = join(dir, 'storage', ...f.name.split('/'))
    mkdirSync(join(target, '..'), { recursive: true })
    await f.download({ destination: target })
  }
  console.log(`\nZaxira saqlandi: ${dir}`)
}

if (!flag('--yes')) {
  console.log('\nHech narsa o\'chirilmadi. O\'chirish uchun: --yes')
  process.exit(0)
}

console.log('\nO\'chirilmoqda…')
for (const col of collections) {
  await db.recursiveDelete(col)
  console.log(`  firestore/${col.id} — o'chdi`)
}
for (const f of files) await f.delete()
console.log(`  storage — ${files.length} ta fayl o'chdi`)
const toDelete = users.filter((u) => !keepUids.has(u.uid)).map((u) => u.uid)
if (toDelete.length) {
  const res = await auth.deleteUsers(toDelete)
  console.log(`  auth — ${res.successCount} ta hisob o'chdi${res.failureCount ? `, ${res.failureCount} ta xato` : ''}`)
}
console.log('Tayyor.')
process.exit(0)
