import { MapPin } from 'lucide-react'
import mark from '../../images/musa-mark.webp'
import { BRAND } from '../../config/brand'

type Props = {
  /** Belgi o'lchami (px). Yozuv shunga nisbatan masshtablanadi. */
  size?: number
  /** Yozuvsiz — faqat belgi (kichik joylar uchun). */
  markOnly?: boolean
  className?: string
}

/**
 * MUSA logotipi.
 *
 * Belgi — logotipning o'zi: yashil fon ustidagi sariq plita. Rasm allaqachon
 * yashil bo'lgani uchun ostiga qo'shimcha fon qo'yilmaydi, faqat burchaklari
 * yumaloqlanadi — shu tariqa yorug' va qorong'i temada bir xil ko'rinadi va
 * favicon bilan aynan mos tushadi.
 *
 * Yozuv yonida filial shahri («Buxoro») — lojuvard nishonda.
 */
export function BrandLogo({ size = 44, markOnly = false, className = '' }: Props) {
  return (
    <span className={'flex items-center gap-2.5 ' + className}>
      <img
        src={mark}
        alt={BRAND.name}
        width={size}
        height={size}
        className="shrink-0 object-cover"
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.3,
          boxShadow: '0 6px 16px rgb(22 32 74 / 0.18)',
        }}
        decoding="async"
      />

      {!markOnly && (
        <span className="min-w-0 leading-none">
          <span className="flex items-center gap-1.5">
            <b className="wordmark block" style={{ fontSize: size * 0.62, color: 'var(--ink)' }}>
              {BRAND.name}
            </b>
            <span className="brand-city">
              <MapPin size={10} strokeWidth={2.8} aria-hidden="true" />
              {BRAND.cityShort}
            </span>
          </span>
          <small className="brand-tagline" style={{ fontSize: Math.max(7, size * 0.17) }}>
            {BRAND.tagline}
          </small>
        </span>
      )}
    </span>
  )
}
