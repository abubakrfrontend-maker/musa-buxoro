/**
 * Firebase mijoz (web) konfiguratsiyasi — MUSA BUXORO.
 *
 * Bu qiymatlar MAXFIY EMAS — Firebase ularni brauzerga ataylab ochiq
 * beradi, himoya Firestore Rules va App Check tomonida. Shuning uchun
 * env o'zgaruvchi emas, oddiy konstanta: Vercel'da 7 ta o'zgaruvchini
 * to'ldirish o'rniga shu faylni almashtirish kifoya.
 *
 * Firebase Console → ⚙️ Project Settings → General → "Your apps" →
 * Web app → SDK setup and configuration → Config.
 *
 * Buxoro loyihasi: `ecommercy-restoran`. ID Firebase'da o'zgarmaydi —
 * loyiha avval restoran uchun ishlatilgan, 2026-12 da MUSA Buxoroga
 * o'tkazildi. Ko'rinadigan nomini Console → Project settings → «Project
 * name» da «MUSA Buxoro» qilish mumkin; bu ID'ga ta'sir qilmaydi.
 *
 * DIQQAT: bu yerdagi projectId bot ishlatadigan service account
 * (bot/config.py → FIREBASE_KEY_FILE) bilan BIR XIL loyihaga tegishli
 * bo'lishi shart. Aks holda bot bir bazaga yozadi, ilova boshqasidan
 * o'qiydi va katalog bo'sh ko'rinadi.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyCzvCSShxNSDPTGhSctnOuwtqpbOlOs3OQ',
  authDomain: 'ecommercy-restoran.firebaseapp.com',
  projectId: 'ecommercy-restoran',
  storageBucket: 'ecommercy-restoran.firebasestorage.app',
  messagingSenderId: '346006739182',
  appId: '1:346006739182:web:d1cd0b98f9d024519e7bff',
  measurementId: 'G-RJ6Q8MCELF',
}

/**
 * Haqiqiy konfiguratsiya qo'yilganmi. Firebase web kalitlari doim
 * «AIza» bilan boshlanadi — to'ldirgich esa yo'q.
 *
 * `false` bo'lsa: lokal ishlab chiqishda (`npm run dev`) katalog
 * namunaviy fayldan o'qiladi (src/dev/catalog-fixture.json), production
 * build'da esa konsolga aniq ogohlantirish chiqadi.
 */
export const isFirebaseConfigured = firebaseConfig.apiKey.startsWith('AIza')
