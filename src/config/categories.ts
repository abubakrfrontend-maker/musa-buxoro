import yarimTayyor from '../images/line-yarim-tayyor.webp'
import muzqaymoq from '../images/line-muzqaymoq.webp'
import sirok from '../images/line-sirok.webp'
import setlar from '../images/cat-setlar.webp'
import type { Category } from '../types/domain'

/**
 * MUSA ning uchta asosiy yo'nalishi.
 *
 * Bular Firestore'dan emas, shu yerdan keladi — bozorga chiqish
 * yo'nalishlari kamdan-kam o'zgaradi va katalog bo'sh bo'lganda ham
 * ko'rinib turishi kerak. Bot admin paneli orqali qo'shiladigan mayda
 * kategoriyalar (Chuchvara, Manti, Plombir...) esa bazadan keladi va
 * shularning yoniga qo'shiladi.
 *
 * ⚠️ `name` — mahsulotning Firestore'dagi `category` maydoni bilan
 * AYNAN mos bo'lishi shart. Bot admin panelida mahsulot qo'shganda
 * kategoriya nomi shu ro'yxatdan yozilsa, filtr ishlaydi. Nomni
 * o'zgartirsangiz, bazadagi mahsulotlarnikini ham o'zgartiring.
 */
export type MainLine = {
  name: string
  /** Ruscha nomi va chip uchun qisqa ruscha nomi. */
  nameRu?: string
  shortRu?: string
  /** category-icons.ts dagi kalit. */
  icon: string
  /**
   * Toq (arka) rangi — koshin ranglaridan biri. Ranglarning o'zi
   * styles/home.css da: `.arch-card--teal | --gold | --blue | --clay`.
   */
  tone: 'teal' | 'gold' | 'blue' | 'clay'
  /**
   * Foto. Toq uchun — FONI OLIB TASHLANGAN (shaffof) mahsulotlar rasmi,
   * ~640px, WebP: rang toqning o'zidan keladi, rasm esa ichiga sig'diriladi
   * (qirqilmaydi). Keng banner (`wide`) uchun — foni bilan, 2.2:1 (1320x600).
   * Rasm bo'lmasa toq ichida kategoriya ikonkasi ko'rinadi.
   */
  image?: string
  /**
   * Katalogdagi chip uchun qisqa nom. `name` filtr kaliti bo'lgani uchun
   * o'zgarmaydi — bu faqat ko'rinish: uzun nom chipni cho'zib yuborardi.
   */
  short?: string
  /** Toq emas, butun qatorni egallaydigan keng banner (2.3:1). */
  wide?: boolean
}

export const MAIN_LINES: MainLine[] = [
  {
    name: 'Yarim tayyor mahsulotlar',
    short: 'Yarim tayyorlar',
    nameRu: 'Полуфабрикаты',
    shortRu: 'Полуфабрикаты',
    icon: 'chuchvara',
    tone: 'teal',
    image: yarimTayyor,
  },
  {
    name: 'Muzqaymoqlar',
    nameRu: 'Мороженое',
    icon: 'muzqaymoq',
    tone: 'gold',
    image: muzqaymoq,
  },
  {
    name: 'Siroklar',
    nameRu: 'Сырки',
    icon: 'sirok',
    tone: 'blue',
    image: sirok,
  },
  {
    // Admin «Set qo'shish» shu kategoriyaga qo'yadi (ProductsPage → SET_CATEGORY)
    name: 'Setlar',
    nameRu: 'Наборы',
    icon: 'set',
    tone: 'clay',
    // 1320x600 (2.2:1), foni #fdbc2f — styles/home.css `.set-banner` bilan bir xil
    image: setlar,
    wide: true,
  },
]

const MAIN_NAMES = new Set(MAIN_LINES.map((line) => line.name.toLowerCase()))

/** Chipda ko'rsatiladigan nom — yo'nalishning qisqa nomi bo'lsa o'sha. */
export function shortCategoryName(name: string): string {
  const line = MAIN_LINES.find((l) => l.name.toLowerCase() === name.trim().toLowerCase())
  return line?.short ?? name
}

/**
 * Ekranda ko'rinadigan kategoriya nomi.
 *
 * `name` — filtr kaliti (mahsulotdagi `category` bilan bir xil), shuning
 * uchun u hech qachon tarjima qilinmaydi. Bu funksiya faqat KO'RINISHNI
 * beradi: ruscha tilda tarjima bo'lsa o'sha, bo'lmasa o'zbekchasi.
 */
export function categoryLabel(
  category: { name: string; nameRu?: string },
  lang: string,
): string {
  const line = MAIN_LINES.find(
    (l) => l.name.toLowerCase() === category.name.trim().toLowerCase(),
  )
  if (lang === 'ru') {
    return category.nameRu || line?.shortRu || line?.nameRu || line?.short || category.name
  }
  return line?.short ?? category.name
}

/** Bo'lim sarlavhasi — kategoriyadagi kabi. */
export function sectionLabel(section: { name: string; nameRu?: string }, lang: string): string {
  return lang === 'ru' ? section.nameRu || section.name : section.name
}

/** Yo'nalish nomimi? Bosh sahifadagi lentada takrorlanmasligi uchun. */
export function isMainLine(name: string): boolean {
  return MAIN_NAMES.has(name.trim().toLowerCase())
}

/**
 * Yo'nalishlarni bazadagi kategoriyalar bilan birlashtiradi.
 *
 * Yo'nalishlar oldinda turadi; bazada shu nomli kategoriya bo'lsa
 * ikki marta chiqmaydi. Identifikatorlar manfiy — bazadagi musbat
 * id'lar bilan to'qnashmaydi.
 */
export function withMainLines(dbCategories: Category[]): Category[] {
  const byName = new Map(dbCategories.map((c) => [c.name.trim().toLowerCase(), c]))
  const lines: Category[] = MAIN_LINES.map((line, index) => ({
    id: -100 - index,
    name: line.name,
    // Bazadagi nusxada tarjima bo'lsa o'sha, bo'lmasa shu yerdagisi
    nameRu: byName.get(line.name.toLowerCase())?.nameRu || line.nameRu,
    icon: line.icon,
    // Bazadagi nusxaning tartibi — admin panelda belgilangani
    order: byName.get(line.name.toLowerCase())?.order,
  }))
  const all = [...lines, ...dbCategories.filter((c) => !isMainLine(c.name))]

  /*
   * Admin tartibi bo'yicha. Tartib belgilanmaganlar joyida qoladi:
   * yo'nalishlar oldinda, qolganlari keyin (stable sort).
   */
  return all
    .map((category, index) => ({ category, index }))
    .sort(
      (a, b) =>
        (a.category.order ?? 1e9 + a.index) - (b.category.order ?? 1e9 + b.index),
    )
    .map(({ category }) => category)
}
