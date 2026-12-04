import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { formatPrice } from '../../data'
import { productThumb } from '../../utils/product-image'
import { useT } from '../../i18n'
import { FreeDeliveryChip } from '../promo/FreeDeliveryTimer'
import { useFreeDelivery } from '../../hooks/use-free-delivery'
import { FreeDeliveryBar } from './FreeDeliveryBar'
import type { Product } from '../../types/domain'

type Props = {
  /** Yopilish animatsiyasi o'ynayapti — usePresence beradi. */
  leaving?: boolean
  cartProducts: { product: Product; quantity: number; size?: string; color?: string; cartKey: string }[]
  cartTotal: number
  onClose: () => void
  onUpdateQuantity: (cartKey: string, quantity: number) => void
  onCheckout: () => void
  onGoToCatalog: () => void
}

/**
 * Savat — pastdan chiqadigan oyna (desktopda o'ngdan).
 * Ko'rinishi: styles/cart.css.
 */
export function CartDrawer({
  leaving = false,
  cartProducts,
  cartTotal,
  onClose,
  onUpdateQuantity,
  onCheckout,
  onGoToCatalog,
}: Props) {
  const t = useT()
  const delivery = useFreeDelivery()

  return (
    <div
      className={'cart-overlay ' + (leaving ? 'leaving' : '')}
      role="dialog"
      aria-modal="true"
      aria-label={t('cart.title')}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <aside className="cart-drawer">
        {/* Mobil uchun sudrash tutqichi */}
        <div className="cart-handle" />

        <header className="cart-head">
          <div>
            <h2 className="cart-head__title">{t('cart.title')}</h2>
            <p className="cart-head__sub">{t('cart.kinds', { count: cartProducts.length })}</p>
          </div>
          <button onClick={onClose} className="icon-button" aria-label={t('common.close')}>
            <X />
          </button>
        </header>

        {cartProducts.length ? (
          <>
            <div className="cart-list">
              {cartProducts.map(({ product, quantity, size, color, cartKey }, i) => (
                <article
                  key={cartKey}
                  className="cart-item"
                  style={{ animation: `fadeInUp 0.32s ease ${i * 0.05}s both` }}
                >
                  <span className="cart-item__img">
                    {productThumb(product)
                      ? <img src={productThumb(product)} alt={product.name} loading="lazy" />
                      : <ShoppingBag size={24} />}
                  </span>

                  <div className="cart-item__body">
                    <div className="cart-item__top">
                      <h3 className="cart-item__name">{product.name}</h3>
                      <button
                        onClick={() => onUpdateQuantity(cartKey, 0)}
                        className="cart-item__remove"
                        aria-label={t('common.cancel')}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {(size || color) && (
                      <p className="cart-item__meta">
                        {size && `${t('cart.size')}: ${size}`}
                        {size && color && ' · '}
                        {color && `${t('cart.color')}: ${color}`}
                      </p>
                    )}

                    <div className="cart-item__bottom">
                      <p className="cart-item__price">
                        {formatPrice(product.price)}
                        {product.pack ? <span>{t('product.pack', { count: product.pack })}</span> : null}
                      </p>

                      <div className="cart-qty">
                        <button onClick={() => onUpdateQuantity(cartKey, quantity - 1)} aria-label="-">
                          <Minus size={15} strokeWidth={2.4} />
                        </button>
                        <b>{quantity}</b>
                        <button onClick={() => onUpdateQuantity(cartKey, quantity + 1)} aria-label="+">
                          <Plus size={15} strokeWidth={2.4} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <footer className="cart-foot">
              <FreeDeliveryChip line />
              {delivery.settings && (
                <FreeDeliveryBar
                  subtotal={cartTotal}
                  fee={delivery.settings.fee}
                  freeFrom={delivery.settings.freeFrom}
                  text={delivery.text}
                />
              )}
              <div className="cart-total">
                <span>{t('cart.total')}</span>
                <b>{formatPrice(cartTotal)}</b>
              </div>
              <button onClick={onCheckout} className="btn-primary cart-foot__cta w-full">
                <ShoppingBag size={20} /> {t('cart.checkout')}
              </button>
            </footer>
          </>
        ) : (
          <div className="cart-empty">
            <div style={{ animation: 'fadeInUp 0.4s ease' }}>
              <span className="empty-arch"><ShoppingBag size={36} /></span>
              <h3 className="empty-state__title">{t('cart.empty')}</h3>
              <p className="empty-state__text">{t('cart.emptyText')}</p>
              <button onClick={onGoToCatalog} className="btn-primary mt-6 h-12 w-full">
                {t('cart.goToCatalog')}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
