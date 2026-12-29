import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import type {OptimisticCartLineInput} from '@shopify/hydrogen';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {AddToCartButton} from '~/components/reda/AddToCartButton';
import {ProductPrice} from '~/components/reda/ProductPrice';
import {useT} from '~/lib/i18n';

/**
 * A small bar fixed to the bottom of the product page, always on screen: the
 * product's photo, name, selected size and price, and "add to cart". It adds
 * exactly what the buy box would (same variant, same quantity). The page
 * gets a class while it is mounted so the footer is not hidden behind it.
 * Rendered into <body> (a portal): an ancestor with a transform would turn
 * position: fixed into "fixed to that ancestor" and scroll the bar away.
 */
export function StickyAddToCart({
  title,
  variantLabel,
  image,
  price,
  compareAtPrice,
  available,
  lines,
  onAdded,
}: {
  title: string;
  variantLabel: string;
  image: {url: string; altText?: string | null} | null;
  price?: MoneyV2;
  compareAtPrice?: MoneyV2 | null;
  available: boolean;
  lines: OptimisticCartLineInput[];
  onAdded: () => void;
}) {
  const t = useT();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    document.documentElement.classList.add('has-sticky-atc');
    return () => document.documentElement.classList.remove('has-sticky-atc');
  }, []);

  if (!mounted) return null;

  const thumb = image
    ? `${image.url}${image.url.includes('?') ? '&' : '?'}width=120`
    : null;

  return createPortal(
    <div className="sticky-atc" role="region" aria-label={t('product.addToCart')}>
      <div className="sticky-atc__inner">
        {thumb && (
          <img
            className="sticky-atc__thumb"
            src={thumb}
            alt={image?.altText || title}
            width={48}
            height={60}
            loading="lazy"
            decoding="async"
          />
        )}
        <div className="sticky-atc__info">
          <p className="sticky-atc__title">{title}</p>
          <div className="sticky-atc__meta">
            {variantLabel && variantLabel !== 'Default Title' && (
              <span className="sticky-atc__variant">{variantLabel}</span>
            )}
            <span className="sticky-atc__price">
              <ProductPrice price={price} compareAtPrice={compareAtPrice} />
            </span>
          </div>
        </div>
        <AddToCartButton
          className="btn sticky-atc__btn"
          disabled={!available}
          onClick={onAdded}
          lines={lines}
          shiny={false}
        >
          {available ? t('product.addToCart') : t('product.soldOut')}
        </AddToCartButton>
      </div>
    </div>,
    document.body,
  );
}
