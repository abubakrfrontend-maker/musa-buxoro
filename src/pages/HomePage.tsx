import { PromoBanner } from '../components/promo/PromoBanner'
import type { Promotion } from '../utils/promotions'
import { ArrowRight, Bell, ChevronRight, CookingPot, Heart, Search } from 'lucide-react'
import heroProducts from '../images/hero-products.webp'
import { BRAND } from '../config/brand'
import { BrandLogo } from '../components/brand/BrandLogo'
import { ProductCard } from '../components/product/ProductCard'
import { ProductRowSkeleton } from '../components/ui/ProductCardSkeleton'
import { IconButton } from '../components/ui/IconButton'
import { categoryIcon } from '../utils/category-icons'
import { MAIN_LINES, categoryLabel, isMainLine } from '../config/categories'
import { useMemo, useRef } from 'react'
import { useAutoScroll } from '../hooks/use-auto-scroll'
import { useReveal } from '../hooks/use-reveal'
import { useI18n, useT } from '../i18n'
import { HeroCarousel } from '../components/home/HeroCarousel'
import { HeroSlide } from '../components/home/HeroSlide'
import type { HomeBanner } from '../config/banners'
import { openExternalLink } from '../utils/telegram'
import type { AppPage, Category, Product, ProductActions } from '../types/domain'
import { PromoBadge } from '../components/home/PromoBadge'
import { FreeDeliveryBanner } from '../components/promo/FreeDeliveryTimer'
import { GiveawayCard } from '../components/promo/GiveawayCard'

/** «Aksiyadagi set mahsulotlar» yorlig'i shu yo'nalish kartasida («Setlar» yozuvi o'rniga). */
const PROMO_LINE = 'Setlar'

type Props = ProductActions & {
  products: Product[]
  categories: Category[]
  loading: boolean
  onSearch: () => void
  onNavigate: (page: AppPage) => void
  /** Hozir ishlayotgan vaqtli aksiyalar (katta chegirmasi birinchi). */
  promotions: Promotion[]
  onOpenCategory: (category: string) => void
  unreadNotificationsCount: number
  /** Admin qo'shgan bannerlar — asosiy bannerdan keyin karuselda. */
  banners: HomeBanner[]
  onOpenSection: (id: string) => void
  onOpenProduct: (id: string) => void
  /** «Yetkazib berish bepul» bannerini bosganda (savat yoki katalog). */
  onTimerShop: () => void
  /** Konkurs kartasi — taklif havolasi uchun (Telegram ID). */
  userId: number | null
}

export function HomePage({
  products, categories, loading, promotions, onSearch, onNavigate,
  onOpenCategory, unreadNotificationsCount, banners, onOpenSection, onOpenProduct, onTimerShop, userId, ...productActions
}: Props) {
  const t = useT()
  const { lang } = useI18n()

  // Ikkala lenta ham sekin o'ziga surilib turadi (karusel)
  const stripRef = useRef<HTMLDivElement>(null)
  const popularRef = useRef<HTMLDivElement>(null)
  useAutoScroll(stripRef, { speed: 16, enabled: categories.length > 3 })
  /*
   * Faqat admin «Mashhur» deb belgilaganlar, admin tartibida.
   * Hech biri belgilanmagan bo'lsa bo'lim ko'rsatilmaydi — tasodifiy
   * mahsulotlarni «mashhur» deb ko'rsatish mijozni chalg'itadi.
   */
  const popular = useMemo(
    () => products
      .filter((p) => p.popular)
      .sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER)),
    [products],
  )
  useAutoScroll(popularRef, { speed: 11, enabled: popular.length > 2 })
  // Bo'limlar scroll qilinganda suzib chiqadi — mahsulotlar kelgach yangilari ham
  useReveal([loading, popular.length, categories.length])

  /** Banner bosilganda — admin tanlagan joy ochiladi. */
  const openBanner = (b: HomeBanner) => {
    if (b.target === 'catalog') onNavigate('catalog')
    else if (b.target === 'category') onOpenCategory(b.value)
    else if (b.target === 'section') onOpenSection(b.value)
    else if (b.target === 'product') onOpenProduct(b.value)
    else if (b.target === 'url' && /^https?:\/\//i.test(b.url)) openExternalLink(b.url)
  }

  // Yo'nalishdagi mahsulotlar soni — toq ostida («44 ta mahsulot»)
  const lineCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of products) counts.set(p.category, (counts.get(p.category) ?? 0) + 1)
    return counts
  }, [products])

  // Asosiy banner — lojuvard sahna: chapda matn, o'ngda za'faron toq
  // va undan chiqib turgan mahsulotlar (styles/home.css → .hero-banner)
  const defaultHero = (
    <div className="hero-banner">
      <div className="hero-banner__copy">
        <span className="hero-banner__badge">{t('home.heroBadge')}</span>
        <h2 className="hero-banner__title">{t('home.heroTitle')}</h2>
        <p className="hero-banner__sub">{t('home.heroSubtitle')}</p>
        <button onClick={() => onNavigate('catalog')} className="hero-banner__cta">
          {t('home.heroCta')}
          <span className="hero-banner__cta-arrow"><ArrowRight size={17} strokeWidth={2.6} /></span>
        </button>
      </div>

      <div className="hero-banner__art" aria-hidden="true">
        <span className="hero-banner__arch" />
        <img
          className="hero-banner__img"
          src={heroProducts}
          alt=""
          decoding="async"
          fetchPriority="high"
        />
      </div>
    </div>
  )

  return (
    <>
      {/* Header */}
      {/* To'liq ekranda brend tepa panelga chiqadi, qidiruv esa shu qatorga
          ko'tariladi — bosh sahifada bitta qator tejaladi */}
      <header className="page-head home-head flex items-center justify-between gap-2 px-5 pt-7 sm:px-10">
        <BrandLogo size={44} className="home-head__brand" />
        <button onClick={onSearch} className="search-trigger page-head__search" style={{ color: 'var(--faint)' }}>
          <Search className="shrink-0" size={19} />
          <span className="truncate text-sm">{t('home.searchPlaceholder')}</span>
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <IconButton label={t('notifications.title')} onClick={() => onNavigate('notifications')}>
            <span className="relative">
              <Bell />
              {unreadNotificationsCount > 0 && (
                <span
                  className="absolute right-0 top-0 size-2.5 rounded-full border-2"
                  style={{ background: 'var(--danger)', borderColor: 'var(--surface)' }}
                />
              )}
            </span>
          </IconButton>
          {/* Savat pastdagi menyuga ko'chdi — tepada yurak qoldi.
              Ilgari savat faqat shu kichik ikonka edi va foydalanuvchilar
              uni topolmasdi. */}
          <IconButton label={t('favorites.title')} onClick={() => onNavigate('favorites')}>
            <Heart />
          </IconButton>
        </div>
      </header>

      {/* Search */}
      <section className="home-search px-5 pt-6 sm:px-10">
        <button
          onClick={onSearch}
          className="search-trigger"
          style={{ color: 'var(--faint)' }}
        >
          <Search className="shrink-0" size={20} />
          <span className="truncate text-sm">{t('home.searchPlaceholder')}</span>
        </button>
      </section>

      {/* «Yetkazib berish bepul» — sanoq tugaguncha */}
      <FreeDeliveryBanner onShop={onTimerShop} />

      {/* Konkurs — admin → «Konkurs» */}
      <GiveawayCard userId={userId} products={products} />

      {/* Ishlayotgan aksiya — eng katta chegirmasi bilan */}
      {promotions[0] && (
        <section className="px-5 pt-4 sm:px-10" style={{ animation: 'fadeInUp 0.4s ease' }}>
          <PromoBanner
            promotion={promotions[0]}
            onOpen={() =>
              promotions[0].target === 'category' && promotions[0].targetIds[0]
                ? onOpenCategory(promotions[0].targetIds[0])
                : onNavigate('catalog')
            }
          />
        </section>
      )}

      {/* Hero: asosiy banner doim birinchi; admin qo'shgan bannerlar bo'lsa —
          karusel, har 5 soniyada o'ngga suriladi */}
      <section className="mx-5 mt-6 sm:mx-10">
        {banners.length > 0
          ? (
            <HeroCarousel
              slides={[
                defaultHero,
                ...banners.map((b) => <HeroSlide key={b.id} banner={b} lang={lang} onOpen={() => openBanner(b)} />),
              ]}
            />
          )
          : defaultHero}
      </section>

      {/* Asosiy yo'nalishlar — «uch toq»: har yo'nalish o'z arkasida, ostida
          setlar banneri. Rasm va rang: MAIN_LINES dagi `image` va `tone`
          (src/config/categories.ts); rasm bo'lmasa toq ichida ikonka. */}
      <section className="px-5 pt-9 sm:px-10">
        <h2 className="section-title mb-4" data-reveal>{t('home.lines')}</h2>
        <div className="arcade">
          {MAIN_LINES.map((line, index) => {
            const Icon = categoryIcon(line.icon, line.name)
            const delay = { ['--d' as string]: `${index * 90}ms` }

            // Keng banner (Setlar): rasm o'ngda, chapda tebranib turadigan yorliq
            if (line.wide) {
              return (
                <button
                  key={line.name}
                  onClick={() => onOpenCategory(line.name)}
                  className="set-banner"
                  data-reveal
                  style={{ ...(line.image ? { backgroundImage: `url(${line.image})` } : {}), ...delay }}
                >
                  {line.name === PROMO_LINE ? (
                    <>
                      {/* «Setlar» yozuvi o'rniga — o'quvchi dasturlar uchun nomi qoladi */}
                      <span className="sr-only">{categoryLabel(line, lang)}</span>
                      <PromoBadge
                        top={lang === 'ru' ? 'Наборы' : 'Aksiyadagi set'}
                        bottom={lang === 'ru' ? 'по акции' : 'mahsulotlar'}
                      />
                    </>
                  ) : (
                    <PromoBadge top={BRAND.name} bottom={categoryLabel(line, lang)} />
                  )}
                </button>
              )
            }

            const count = lineCounts.get(line.name) ?? 0
            return (
              <button
                key={line.name}
                onClick={() => onOpenCategory(line.name)}
                className={`arch-card arch-card--${line.tone}`}
                data-reveal
                style={delay}
              >
                <span className="arch-card__niche" aria-hidden="true">
                  {line.image
                    ? <img className="arch-card__img" src={line.image} alt="" decoding="async" />
                    : <Icon className="arch-card__icon" size={54} />}
                </span>
                <span className="arch-card__title">
                  {categoryLabel(line, lang)}
                  {count > 0 && <span className="arch-card__count">{t('home.lineCount', { n: count })}</span>}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Kategoriyalar — bazadan, bosilganda katalog filtrlanadi.
          Yo'nalishlar yuqorida kartada turibdi, bu yerda takrorlanmaydi. */}
      {categories.some((c) => !isMainLine(c.name)) && (
        <section className="mt-5" data-reveal>
          <div ref={stripRef} className="category-strip category-strip--compact scrollbar-none">
            {categories.filter((c) => !isMainLine(c.name)).map((category) => {
              const Icon = categoryIcon(category.icon, category.name)
              return (
                <button
                  onClick={() => onOpenCategory(category.name)}
                  key={category.id}
                  className="category-card"
                >
                  <span className="category-icon-wrap">
                    <Icon size={22} />
                  </span>
                  <span className="category-label">{categoryLabel(category, lang)}</span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Mashhur mahsulotlar — faqat admin belgilaganlar */}
      {(loading || popular.length > 0 || products.length === 0) && (
      <section className="px-5 pb-32 pt-8 sm:px-10">
        <div className="flex items-center justify-between gap-3" data-reveal>
          <h2 className="section-title">{t('home.popular')}</h2>
          <button onClick={() => onNavigate('catalog')} className="section-link">
            {t('home.seeAll')} <ChevronRight size={15} strokeWidth={2.6} />
          </button>
        </div>

        {loading ? (
          <ProductRowSkeleton />
        ) : popular.length > 0 ? (
          <div ref={popularRef} className="-mx-5 mt-5 flex gap-3 overflow-x-auto px-5 pb-4 scrollbar-none sm:-mx-10 sm:px-10">
            {popular.map((product, index) => (
              <div key={product.id} className="shrink-0" data-reveal style={{ ['--d' as string]: `${Math.min(index, 5) * 70}ms` }}>
                <ProductCard product={product} compact {...productActions} />
              </div>
            ))}
          </div>
        ) : (
          <div className="home-empty">
            <span className="empty-arch"><CookingPot size={34} /></span>
            <p className="wordmark mt-5 text-lg" style={{ color: 'var(--ink)' }}>{t('home.emptyTitle')}</p>
            <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>{t('home.emptyText')}</p>
          </div>
        )}
      </section>
      )}
    </>
  )
}
