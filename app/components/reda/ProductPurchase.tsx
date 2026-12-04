import {useState} from 'react';
import type {MappedProductOptions} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {ProductPrice} from '~/components/reda/ProductPrice';
import {ProductForm} from '~/components/ProductForm';
import {AddToCartButton} from '~/components/reda/AddToCartButton';
import {BuyNowButton} from '~/components/reda/BuyNowButton';
import {QuantitySelector} from '~/components/QuantitySelector';
import {
  ProductSizeGuide,
  type SizeEntry,
} from '~/components/reda/ProductSizeGuide';
import {PreorderForm} from '~/components/reda/PreorderForm';
import {useAside} from '~/components/Aside';
import type {ProductRating} from '~/lib/reda/rating';
import {useT} from '~/lib/i18n';
import {stockState} from '~/lib/reda/stock';
import {TierNote} from '~/components/reda/TierNote';
import {LEGAL} from '~/config/legal';

/**
 * The buy box: everything the customer needs to pick a variant and add it to
 * the cart, in the order the brief specifies — title, price, short blurb,
 * variants, size guide, quantity, add to cart, then delivery/returns.
 *
 * Long-form content (full description, characteristics, FAQ) deliberately
 * lives in full-width sections below the gallery instead of in here: keeping
 * this panel shorter than the viewport is what lets it be sticky on desktop
 * without trapping its own lower half off-screen.
 */
export function ProductPurchase({
  title,
  price,
  compareAtPrice,
  productOptions,
  sizes,
  available,
  quantityAvailable,
  productId,
  shortDescription,
  variantId,
  rating,
  fit,
  preorder = false,
}: {
  title: string;
  price?: MoneyV2;
  compareAtPrice?: MoneyV2 | null;
  productOptions: MappedProductOptions[];
  sizes: SizeEntry[];
  available: boolean;
  quantityAvailable: number | null;
  /** Stable seed for the availability line — see app/lib/stock.ts. */
  productId: string;
  shortDescription: string;
  variantId?: string;
  rating?: ProductRating | null;
  /** The product's own cut, as written in its data ("relaxed fit"…). */
  fit?: string | null;
  // Scoped to exactly one product (app/lib/preorder.ts) — every other
  // product renders exactly as before, this prop simply defaults to false.
  preorder?: boolean;
}) {
  const {open: openAside} = useAside();
  const [quantity, setQuantity] = useState(1);
  const t = useT();

  const priceAmount = Number(price?.amount ?? 0);
  const compareAmount = Number(compareAtPrice?.amount ?? 0);
  const discountPct =
    compareAmount > priceAmount && compareAmount > 0
      ? Math.round((1 - priceAmount / compareAmount) * 100)
      : 0;

  const state = stockState({available, quantityAvailable, seed: productId});
  const stock =
    state.kind === 'out'
      ? {className: 'buybox__stock--out', label: t('product.soldOut')}
      : state.kind === 'low'
        ? {
            className: 'buybox__stock--low',
            label: t('product.lowStock', {count: state.count}),
          }
        : {className: 'buybox__stock--in', label: t('product.inStock')};

  const lines = variantId ? [{merchandiseId: variantId, quantity}] : [];

  return (
    <div className="buybox">
      <div className="buybox__head">
        <h1 className="buybox__title">{title}</h1>
        <div className="buybox__head-price">
          <div className="buybox__price">
            <ProductPrice price={price} compareAtPrice={compareAtPrice} />
            {discountPct > 0 && (
              <span className="buybox__discount">−{discountPct}%</span>
            )}
          </div>
          <p className="buybox__vat">{t('product.inclVat')}</p>
        </div>
      </div>

      {/* L'offre par paliers, dite une fois sous le prix — voir TierNote. */}
      <TierNote />

      {shortDescription && <p className="buybox__blurb">{shortDescription}</p>}

      {preorder ? (
        // No stock badge, size picker or quantity selector — there is
        // nothing to pick yet, only interest to register. See
        // app/components/PreorderForm.tsx and app/lib/preorder.ts.
        <div className="buybox__actions">
          <PreorderForm productTitle={title} />
        </div>
      ) : (
        <>
          <div className="buybox__sizes">
            <ProductForm productOptions={productOptions} />
            <ProductSizeGuide sizes={sizes} />
          </div>

          <FitScale fit={fit} />

          <ul className="buybox__signals">
            <li className={`buybox__stock ${stock.className}`}>
              <span className="buybox__stock-dot" />
              {stock.label}
            </li>
            {available && (
              <li className="buybox__ship">
                <span className="buybox__stock-dot" />
                {t('product.shipsWithin', {
                  time: LEGAL.shipping.preparation.en,
                })}
              </li>
            )}
          </ul>

          <QuantitySelector
            value={quantity}
            onChange={setQuantity}
            max={quantityAvailable}
            disabled={!available}
          />

          <div className="buybox__actions">
            <AddToCartButton
              className="btn btn--full btn--outline"
              disabled={!available}
              onClick={() => openAside('cart')}
              lines={lines}
            >
              {available ? t('product.addToCart') : t('product.soldOut')}
            </AddToCartButton>
            <BuyNowButton disabled={!available} lines={lines}>
              {t('product.buyNow')}
            </BuyNowButton>
          </div>
        </>
      )}

      <ul className="buybox__perks">
        <li>{t('product.perk.delivery')}</li>
        <li>{t('product.perk.returns')}</li>
        <li>{t('product.perk.payment')}</li>
      </ul>
    </div>
  );
}

/**
 * "How it fits": a small / regular / oversized scale, placed from the cut the
 * product states about itself. Nothing is shown when its data says nothing
 * about the cut.
 */
function FitScale({fit}: {fit?: string | null}) {
  const t = useT();
  if (!fit) return null;
  const text = fit.toLowerCase();
  const position = /oversiz|extra-wide|baggy/.test(text)
    ? 0.88
    : /relaxed|loose|roomy|wide|ample/.test(text)
      ? 0.7
      : /regular|straight|classic/.test(text)
        ? 0.5
        : /slim|fitted|skinny|tight/.test(text)
          ? 0.15
          : null;
  if (position === null) return null;
  return (
    <div className="fit-scale">
      <p className="fit-scale__title">{t('fit.title')}</p>
      <div className="fit-scale__labels">
        <span>{t('fit.small')}</span>
        <span>{t('fit.regular')}</span>
        <span>{t('fit.oversized')}</span>
      </div>
      <div className="fit-scale__track" aria-label={fit}>
        <span className="fit-scale__dot" style={{left: `${position * 100}%`}} />
      </div>
    </div>
  );
}
