/**
 * Bazada nima borligini ko'rsatadi — FAQAT O'QIYDI, hech narsani o'zgartirmaydi.
 *
 *   node scripts/inspect-db.mjs
 *
 * Firestore kolleksiyalari (hujjatlar soni va birinchi hujjat maydonlari),
 * Storage'dagi papkalar va Authentication foydalanuvchilari soni.
 * Loyiha `src/config/firebase.ts` dagi projectId bo'yicha tanlanadi.
 */
import { getStorage } from 'firebase-admin/storage'
import { connect } from './_firebase.mjs'

const { projectId, auth, db } = connect()

console.log('── Firestore ──')
const collections = await db.listCollections()
if (!collections.length) console.log('  (bo\'sh)')
for (const col of collections) {
  const count = (await col.count().get()).data().count
  const first = await col.limit(1).get()
  const fields = first.empty ? [] : Object.keys(first.docs[0].data()).slice(0, 12)
  console.log(`  ${col.id.padEnd(24)} ${String(count).padStart(6)} ta  ${fields.length ? '· ' + fields.join(', ') : ''}`)
}

console.log('\n── Storage ──')
try {
  const bucket = getStorage().bucket(`${projectId}.firebasestorage.app`)
  const [files] = await bucket.getFiles({ maxResults: 1000 })
  const byFolder = {}
  for (const f of files) {
    const folder = f.name.includes('/') ? f.name.split('/')[0] : '(ildiz)'
    byFolder[folder] = (byFolder[folder] || 0) + 1
  }
  const rows = Object.entries(byFolder)
  if (!rows.length) console.log('  (bo\'sh)')
  for (const [folder, n] of rows) console.log(`  ${folder.padEnd(24)} ${String(n).padStart(6)} ta fayl`)
  if (files.length === 1000) console.log('  … 1000 tadan ko\'p')
} catch (error) {
  console.log('  o\'qib bo\'lmadi:', error.message)
}

console.log('\n── Authentication ──')
try {
  const { users } = await auth.listUsers(1000)
  console.log(`  ${users.length} ta foydalanuvchi`)
  for (const u of users.slice(0, 10)) console.log(`   · ${u.email || u.uid}${u.customClaims?.role ? ' (' + u.customClaims.role + ')' : ''}`)
} catch (error) {
  console.log('  o\'qib bo\'lmadi:', error.message)
}
process.exit(0)
