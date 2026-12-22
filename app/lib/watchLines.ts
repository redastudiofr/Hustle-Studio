import type {Storefront} from '@shopify/hydrogen';
import type {HomeProductFragment} from 'storefrontapi.generated';
import {HOME_PRODUCT_FRAGMENT} from '~/lib/homeSections';
import {onlyWatches} from '~/lib/catalog';

/**
 * The watch lines, read from the product titles in Shopify ("Apex Edition —
 * Ice Blue" belongs to Apex Edition). The first line whose pattern matches a
 * title takes the product; a watch no line matches goes to "more pieces".
 * A line that is also a real Shopify collection links to it.
 */
export const WATCH_LINES: {
  slug: string;
  name: string;
  match: RegExp;
  collection?: string;
}[] = [
  {slug: 'one-of-one', name: 'One of One', match: /^1 of 1/i, collection: 'one-of-one'},
  {slug: 'late-edition', name: 'Late Edition', match: /^late edition/i},
  {slug: 'apex-edition', name: 'Apex Edition', match: /apex/i},
  {slug: 'who-cares', name: 'Who Cares', match: /^who cares/i},
  {slug: 'automatic', name: 'Automatic', match: /^automatic/i},
  {slug: 'too-late', name: 'Too Late', match: /^(royal already late|too late)/i},
  {slug: 'f-9-5', name: 'F*** 9-5', match: /9-5/},
];

const OTHER = {slug: 'more', name: 'More pieces'};

export type WatchProduct = HomeProductFragment & {createdAt?: string};

export type WatchLine = {
  slug: string;
  name: string;
  href: string;
  products: WatchProduct[];
};

/** Every watch in Shopify, best sellers first (cached briefly). */
export async function loadWatches(
  storefront: Storefront,
): Promise<WatchProduct[]> {
  const {products} = await storefront.query(WATCHES_QUERY, {
    variables: {first: 250},
    cache: storefront.CacheShort(),
  });
  return onlyWatches(products.nodes as WatchProduct[]);
}

/** The watches grouped by line, in WATCH_LINES order; empty lines left out. */
export function groupByLine(watches: WatchProduct[]): WatchLine[] {
  const lines = new Map<string, WatchLine>();
  const all = [...WATCH_LINES, OTHER];
  for (const line of all) {
    const collection = 'collection' in line ? line.collection : undefined;
    lines.set(line.slug, {
      slug: line.slug,
      name: line.name,
      href: collection ? `/collections/${collection}` : `/watches/${line.slug}`,
      products: [],
    });
  }
  for (const watch of watches) {
    const line = WATCH_LINES.find((entry) => entry.match.test(watch.title));
    lines.get(line?.slug ?? OTHER.slug)!.products.push(watch);
  }
  return [...lines.values()].filter((line) => line.products.length > 0);
}

/** The lowest price of a line, for "from €…". */
export function lineFromPrice(line: WatchLine) {
  let lowest = line.products[0]?.priceRange.minVariantPrice;
  for (const product of line.products) {
    const price = product.priceRange.minVariantPrice;
    if (lowest && Number(price.amount) < Number(lowest.amount)) lowest = price;
  }
  return lowest;
}

/** A product counts as "new in" for 30 days after Shopify created it. */
export function isNewIn(createdAt?: string | null): boolean {
  if (!createdAt) return false;
  return Date.now() - new Date(createdAt).getTime() < 30 * 24 * 3600 * 1000;
}

const WATCHES_QUERY = `#graphql
  query Watches($country: CountryCode, $language: LanguageCode, $first: Int)
  @inContext(country: $country, language: $language) {
    products(first: $first, sortKey: BEST_SELLING) {
      nodes {
        ...HomeProduct
        createdAt
      }
    }
  }
  ${HOME_PRODUCT_FRAGMENT}
` as const;
