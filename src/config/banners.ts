/**
 * Bosh sahifa bannerlari (admin panel → «Bosh sahifa bannerlari»).
 *
 * `settings/home.banners` da saqlanadi. Ilovadagi asosiy banner
 * («Uydagidek ta'm — bir necha daqiqada») doim birinchi turadi; admin
 * qo'shgan faol bannerlar undan keyin karuselda almashadi.
 * Server: api/_lib/actions/home.ts.
 */

export type BannerLayout = 'side' | 'full'
export type BannerTheme = 'green' | 'yellow' | 'red' | 'blue' | 'dark' | 'cream'
export type BannerTarget = 'none' | 'catalog' | 'category' | 'section' | 'product' | 'url'

export type HomeBanner = {
  id: string
  active: boolean
  /** side — matn chapda, rasm o'ngda (asosiy banner kabi); full — rasm butun bannerda. */
  layout: BannerLayout
  theme: BannerTheme
  image: string
  badge: string
  badgeRu: string
  title: string
  titleRu: string
  subtitle: string
  subtitleRu: string
  cta: string
  ctaRu: string
  target: BannerTarget
  /** Kategoriya nomi, bo'lim id'si yoki mahsulot id'si — `target` ga qarab. */
  value: string
  url: string
}

/*
 * Mavzular — «Buxoro ko'ki» palitrasi: lojuvard, za'faron, sopol, firuza,
 * tun, ganch.
 *
 * KALITLAR (blue, yellow…) bazada saqlanadi (settings/home) — ularni
 * o'zgartirmang, faqat rang va nomini. Tartib — admin paneldagi tanlov
 * tartibi: birinchisi asosiy bannerning o'zi kabi ko'rinadi.
 */
export const BANNER_THEMES: Record<BannerTheme, { label: string; bg: string; ink: string; ctaBg: string; ctaInk: string; badgeBg: string; badgeInk: string }> = {
  blue: {
    label: 'Lojuvard',
    bg: 'radial-gradient(85% 110% at 100% 100%, rgb(26 176 172 / 0.42) 0%, transparent 58%), linear-gradient(140deg, #2b50d2 0%, #1d3fae 44%, #10266c 100%)',
    ink: '#ffffff', ctaBg: '#f6c544', ctaInk: '#16204a', badgeBg: 'rgb(255 255 255 / 0.16)', badgeInk: '#ffffff',
  },
  yellow: {
    label: 'Za‘faron',
    bg: 'radial-gradient(120% 90% at 78% 45%, rgb(255 255 255 / 0.38) 0%, transparent 60%), linear-gradient(135deg, #ffdc6b 0%, #efac1c 100%)',
    ink: '#16204a', ctaBg: '#1d3fae', ctaInk: '#ffffff', badgeBg: '#16204a', badgeInk: '#ffdc6b',
  },
  red: {
    label: 'Sopol',
    bg: 'radial-gradient(120% 90% at 78% 45%, rgb(255 205 150 / 0.34) 0%, transparent 60%), linear-gradient(135deg, #f08a5d 0%, #b23f1d 100%)',
    ink: '#ffffff', ctaBg: '#f6c544', ctaInk: '#16204a', badgeBg: '#ffffff', badgeInk: '#b23f1d',
  },
  green: {
    label: 'Firuza',
    bg: 'radial-gradient(120% 90% at 78% 45%, rgb(255 255 255 / 0.28) 0%, transparent 60%), linear-gradient(135deg, #2cc4bf 0%, #086367 100%)',
    ink: '#ffffff', ctaBg: '#ffffff', ctaInk: '#086367', badgeBg: '#f6c544', badgeInk: '#16204a',
  },
  dark: {
    label: 'Tun',
    bg: 'radial-gradient(120% 90% at 78% 45%, rgb(246 197 68 / 0.2) 0%, transparent 60%), linear-gradient(135deg, #1a2658 0%, #0a1030 100%)',
    ink: '#ffffff', ctaBg: '#f6c544', ctaInk: '#16204a', badgeBg: '#f6c544', badgeInk: '#16204a',
  },
  cream: {
    label: 'Ganch',
    bg: 'radial-gradient(120% 90% at 78% 45%, rgb(255 255 255 / 0.7) 0%, transparent 60%), linear-gradient(135deg, #fcf8f0 0%, #f0e2c2 100%)',
    ink: '#16204a', ctaBg: '#1d3fae', ctaInk: '#ffffff', badgeBg: '#1d3fae', badgeInk: '#ffffff',
  },
}

const LAYOUTS: BannerLayout[] = ['side', 'full']
const TARGETS: BannerTarget[] = ['none', 'catalog', 'category', 'section', 'product', 'url']
const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '')

/** Bazadagi xom ro'yxat → toza bannerlar (noma'lum qiymatlar standartga tushadi). */
export function readBanners(value: unknown): HomeBanner[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((b): b is Record<string, unknown> => Boolean(b) && typeof b === 'object')
    .map((b, i) => ({
      id: str(b.id, 40) || `b${i}`,
      active: b.active !== false,
      layout: LAYOUTS.includes(b.layout as BannerLayout) ? (b.layout as BannerLayout) : 'side',
      theme: (b.theme as BannerTheme) in BANNER_THEMES ? (b.theme as BannerTheme) : 'blue',
      image: str(b.image, 1000),
      badge: str(b.badge, 40),
      badgeRu: str(b.badgeRu, 40),
      title: str(b.title, 90),
      titleRu: str(b.titleRu, 90),
      subtitle: str(b.subtitle, 140),
      subtitleRu: str(b.subtitleRu, 140),
      cta: str(b.cta, 30),
      ctaRu: str(b.ctaRu, 30),
      target: TARGETS.includes(b.target as BannerTarget) ? (b.target as BannerTarget) : 'catalog',
      value: str(b.value, 200),
      url: str(b.url, 500),
    }))
}

/** Tilga qarab matn: ruscha bo'lmasa o'zbekchasi. */
export const pickLang = (uz: string, ru: string, lang: string) => (lang === 'ru' && ru.trim() ? ru : uz)
