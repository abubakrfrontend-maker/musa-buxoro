/**
 * MUSA BUXORO — server tomondagi sayt va Telegram ma'lumotlari, bitta manba.
 *
 * Har bir qiymat avval env'dan olinadi (Vercel/Railway → Environment
 * Variables), bo'lmasa shu yerdagi standart ishlatiladi. Standartlar hozir
 * TO'LDIRGICH — yangi bot va domen kelgach `TODO(BUXORO)` joylarini
 * to'ldiring yoki env o'zgaruvchilarini qo'ying (ikkalasidan biri yetarli).
 *
 * Xuddi shu qiymatlarning boshqa ikki nusxasi:
 *   src/config/brand.ts — mini app va admin panel (brauzer)
 *   bot/config.py       — Telegram bot
 */

const handle = (value: string | undefined, fallback: string) =>
  String(value || fallback).trim().replace(/^@/, '')

/**
 * Saytning asosiy manzili — env (MINI_APP_URL / ADMIN_PANEL_URL) bo'lmasa
 * shu ishlatiladi. TODO(BUXORO): yangi domen (oxirida `/` siz).
 */
export const DEFAULT_SITE_URL = 'https://YANGI-DOMEN.example'

/** Botning username'i (`@` siz). Env: BOT_USERNAME. */
export const BOT_USERNAME = handle(process.env.BOT_USERNAME, 'musabuxoro_bot')
export const BOT_URL = `https://t.me/${BOT_USERNAME}`

/**
 * TODO(BUXORO): «Tasdiqlab olish» bonusi uchun obuna tekshiriladigan kanal
 * va guruh (`@` siz). Bot ikkalasida ham admin bo'lishi kerak, aks holda
 * obunani tekshira olmaydi. Mijoz fikrlari (rasm + otziv) ham shu guruhga
 * joylanadi. Env: CHANNEL_USERNAME, GROUP_USERNAME.
 */
export const CHANNEL_USERNAME = handle(process.env.CHANNEL_USERNAME, 'YANGI_KANAL')
export const GROUP_USERNAME = handle(process.env.GROUP_USERNAME, 'YANGI_GURUH')
export const CHANNEL_URL = `https://t.me/${CHANNEL_USERNAME}`
export const GROUP_URL = `https://t.me/${GROUP_USERNAME}`
