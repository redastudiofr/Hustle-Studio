/**
 * The link to Shopify's checkout for a cart. Shopify's own checkoutUrl first
 * bounces through shop.app (Shop Pay) and back, which some customers see as
 * a brief "page not found" before the real checkout. skip_shop_pay=true goes
 * straight to the checkout; Shop Pay stays offered there as a payment button.
 */
export function checkoutHref(checkoutUrl: string): string {
  try {
    const url = new URL(checkoutUrl);
    url.searchParams.set('skip_shop_pay', 'true');
    return url.toString();
  } catch {
    return checkoutUrl;
  }
}
