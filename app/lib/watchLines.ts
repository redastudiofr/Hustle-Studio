import type {Storefront} from '@shopify/hydrogen';
import type {HomeProductFragment} from 'storefrontapi.generated';
import {HOME_PRODUCT_FRAGMENT} from '~/lib/homeSections';
import {onlyWatches} from '~/lib/catalog';
import {withoutAutoCollections} from '~/lib/collections';

/**
 * The watch shop (V2) is built from the shop's own Shopify collections:
 * every collection that holds at least one watch is a "line", in the order
 * Shopify lists them (NAVIGATION.firstCollections first). A watch that sits
 * in none of them is not shown anywhere on the site — putting it in a
 * collection in Shopify brings it back.
 */
export type WatchProduct = HomeProductFragment & {createdAt?: string};

export type WatchLine = {
  slug: string;
  name: string;
  href: string;
  image?: {
    url: string;
    altText?: string | null;
    width?: number | null;
    height?: number | null;
  } | null;
  products: WatchProduct[];
};

export type WatchCatalog = {
  /** The watches shown on the site, best sellers first. */
  watches: WatchProduct[];
  lines: WatchLine[];
  /** Handles of the watches shown, for filtering other product lists. */
  handles: Set<string>;
};

export async function loadWatchCatalog(
  storefront: Storefront,
): Promise<WatchCatalog> {
  const [{collections}, {products}] = await Promise.all([
    storefront.query(WATCH_COLLECTIONS_QUERY, {cache: storefront.CacheShort()}),
    storefront.query(WATCHES_QUERY, {
      variables: {first: 250},
      cache: storefront.CacheShort(),
    }),
  ]);

  const lines: WatchLine[] = withoutAutoCollections(collections.nodes)
    .map((collection) => ({
      slug: collection.handle,
      name: collection.title,
      href: `/collections/${collection.handle}`,
      image: collection.image,
      products: onlyWatches(collection.products.nodes as WatchProduct[]),
    }))
    .filter((line) => line.products.length > 0);

  const handles = new Set(
    lines.flatMap((line) => line.products.map((product) => product.handle)),
  );
  const watches = onlyWatches(products.nodes as WatchProduct[]).filter(
    (product) => handles.has(product.handle),
  );
  return {watches, lines, handles};
}

/** Only the handles, for routes that just need to filter or redirect. */
export async function loadWatchHandles(storefront: Storefront) {
  const {collections} = await storefront.query(WATCH_HANDLES_QUERY, {
    cache: storefront.CacheShort(),
  });
  const handles = new Set<string>();
  for (const collection of withoutAutoCollections(collections.nodes)) {
    for (const product of onlyWatches(collection.products.nodes)) {
      handles.add(product.handle);
    }
  }
  return handles;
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

const WATCH_COLLECTIONS_QUERY = `#graphql
  query WatchCollections($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    collections(first: 50) {
      nodes {
        handle
        title
        image {
          url
          altText
          width
          height
        }
        products(first: 100, sortKey: BEST_SELLING) {
          nodes {
            ...HomeProduct
            createdAt
          }
        }
      }
    }
  }
  ${HOME_PRODUCT_FRAGMENT}
` as const;

const WATCH_HANDLES_QUERY = `#graphql
  query WatchHandles($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    collections(first: 50) {
      nodes {
        handle
        title
        products(first: 100) {
          nodes {
            handle
            options(first: 3) {
              name
            }
          }
        }
      }
    }
  }
` as const;
