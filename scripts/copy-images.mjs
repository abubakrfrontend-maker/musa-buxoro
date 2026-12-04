/**
 * Mahsulot rasmlarini BOSHQA Firebase loyihasining Storage'idan (masalan
 * Toshkent — musa-onlineshop) shu loyihaning Storage'iga ko'chiradi va
 * mahsulotlardagi havolalarni yangisiga almashtiradi.
 *
 *   node scripts/copy-images.mjs          — faqat sanaydi (hech narsa o'zgarmaydi)
 *   node scripts/copy-images.mjs --yes    — ko'chiradi va havolalarni yangilaydi
 *
 * Rasm o'sha yo'l bilan saqlanadi (products/…), yangi yuklab olish tokeni
 * bilan. Allaqachon ko'chirilgan fayl qayta yuklanmaydi — skriptni qayta
 * ishga tushirish xavfsiz (to'xtab qolsa, qolganidan davom etadi).
 *
 * Faqat `products` dagi images / thumbs / optimized / variantSources
 * maydonlari o'zgaradi; boshqa maydonlarga tegilmaydi.
 */
import { randomUUID } from 'node:crypto'
import { getStorage } from 'firebase-admin/storage'
import { connect } from './_firebase.mjs'

const write = process.argv.includes('--yes')
const FIELDS = ['images', 'thumbs', 'optimized', 'variantSources']
const CONCURRENCY = 4

const { projectId, db } = connect()
const bucketName = `${projectId}.firebasestorage.app`
const bucket = getStorage().bucket(bucketName)

/** Boshqa loyiha Storage havolasi → { bucket, path } (shu loyihaniki bo'lsa — null). */
function parse(url) {
  const m = typeof url === 'string' && url.match(/^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/([^/]+)\/o\/([^?]+)/)
  if (!m || m[1] === bucketName) return null
  return { bucket: m[1], path: decodeURIComponent(m[2]) }
}
const publicUrl = (path, token) =>
  `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(path)}?alt=media&token=${token}`

const snap = await db.collection('products').get()
const urls = new Set()
for (const doc of snap.docs) {
  const data = doc.data()
  for (const f of FIELDS) for (const u of Array.isArray(data[f]) ? data[f] : []) if (parse(u)) urls.add(u)
}
const sources = [...new Set([...urls].map((u) => parse(u).bucket))]
console.log(`Loyiha: ${projectId} · mahsulotlar: ${snap.size} · ko'chiriladigan rasm: ${urls.size}${sources.length ? ' · manba: ' + sources.join(', ') : ''}`)
if (!write) {
  console.log("Hech narsa o'zgarmadi. Ko'chirish uchun: --yes")
  process.exit(0)
}

/** Eski havola → yangi havola. */
const mapping = new Map()
let copied = 0, reused = 0, bytes = 0
const failed = []

async function copyOne(url) {
  const { path } = parse(url)
  const file = bucket.file(path)
  const [exists] = await file.exists()
  if (exists) {
    const [meta] = await file.getMetadata()
    let token = meta.metadata?.firebaseStorageDownloadTokens?.split(',')[0]
    if (!token) {
      token = randomUUID()
      await file.setMetadata({ metadata: { firebaseStorageDownloadTokens: token } })
    }
    mapping.set(url, publicUrl(path, token))
    reused++
    return
  }
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const buffer = Buffer.from(await res.arrayBuffer())
  const token = randomUUID()
  await file.save(buffer, {
    resumable: false,
    metadata: {
      contentType: res.headers.get('content-type') || 'application/octet-stream',
      cacheControl: 'public, max-age=31536000',
      metadata: { firebaseStorageDownloadTokens: token },
    },
  })
  mapping.set(url, publicUrl(path, token))
  copied++
  bytes += buffer.length
}

const queue = [...urls]
let done = 0
async function worker() {
  while (queue.length) {
    const url = queue.shift()
    try {
      await copyOne(url)
    } catch (error) {
      failed.push({ url, error: String(error?.message || error) })
    }
    if (++done % 25 === 0 || done === urls.size) console.log(`  ${done}/${urls.size}`)
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker))
console.log(`Storage: ${copied} ta yuklandi (${(bytes / 1024 / 1024).toFixed(1)} MB), ${reused} ta avval bor edi, ${failed.length} ta xato`)
for (const f of failed.slice(0, 10)) console.log(`  XATO ${f.error}  ${f.url.slice(0, 120)}`)

// Havolalarni almashtirish — faqat hammasi ko'chgan mahsulotlarda
let updated = 0, skipped = 0
let batch = db.batch(), pending = 0
for (const doc of snap.docs) {
  const data = doc.data()
  const patch = {}
  let complete = true
  for (const f of FIELDS) {
    if (!Array.isArray(data[f])) continue
    const next = data[f].map((u) => (parse(u) ? mapping.get(u) ?? null : u))
    if (next.some((u) => u === null)) { complete = false; break }
    if (next.some((u, i) => u !== data[f][i])) patch[f] = next
  }
  if (!complete) { skipped++; continue }
  if (!Object.keys(patch).length) continue
  batch.update(doc.ref, patch)
  updated++
  if (++pending >= 400) { await batch.commit(); batch = db.batch(); pending = 0 }
}
if (pending) await batch.commit()
console.log(`Firestore: ${updated} ta mahsulot havolasi yangilandi${skipped ? `, ${skipped} tasi xato sabab qoldirildi (qayta ishga tushiring)` : ''}`)
process.exit(failed.length ? 1 : 0)
