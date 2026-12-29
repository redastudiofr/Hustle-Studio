import type {Storefront} from '@shopify/hydrogen';
import {getPaginationVariables} from '@shopify/hydrogen';
import {watchesConnection} from '~/lib/catalog';
import {loadWatchHandles} from '~/lib/watchLines';
import {catalogQuery, filtersFromRequest} from '~/lib/shopFilters';
import {catalogSortKey, sortFromRequest} from '~/lib/sort';

/**
 * Every watch, as a grid with sort and filters read from the URL: the
 * /collections/all page and the homepage show the same thing. Only the
 * watches that sit in one of the shop's collections (app/lib/watchLines.ts).
 */
export async function loadCatalog(request: Request, storefront: Storefront) {
  const paginationVariables = getPaginationVariables(request, {pageBy: 48});
  const sort = sortFromRequest(request);
  const filters = filtersFromRequest(request);
  const [{products}, handles] = await Promise.all([
    storefront.query(CATALOG_QUERY, {
      variables: {
        ...paginationVariables,
        ...catalogSortKey(sort),
        query: catalogQuery(filters),
      },
    }),
    loadWatchHandles(storefront),
  ]);
  const watches = watchesConnection(products);
  return {
    products: {
      ...watches,
      nodes: watches.nodes.filter((product) => handles.has(product.handle)),
    },
    sort,
    filters,
  };
}

const COLLECTION_ITEM_FRAGMENT = `#graphql
  fragment MoneyCollectionItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment CollectionItem on Product {
    id
    handle
    title
    availableForSale
    rating: metafield(namespace: "reviews", key: "rating") {
      value
    }
    ratingCount: metafield(namespace: "reviews", key: "rating_count") {
      value
    }
    featuredImage {
      id
      altText
      url
      width
      height
    }
    images(first: 2) {
      nodes {
        id
        altText
        url
        width
        height
      }
    }
    priceRange {
      minVariantPrice {
        ...MoneyCollectionItem
      }
      maxVariantPrice {
        ...MoneyCollectionItem
      }
    }
    compareAtPriceRange {
      minVariantPrice {
        ...MoneyCollectionItem
      }
    }
    options {
      name
      optionValues {
        name
      }
    }
    variants(first: 20) {
      nodes {
        id
        availableForSale
        selectedOptions {
          name
          value
        }
        price {
          ...MoneyCollectionItem
        }
        compareAtPrice {
          ...MoneyCollectionItem
        }
      }
    }
  }
` as const;

const CATALOG_QUERY = `#graphql
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
    $sortKey: ProductSortKeys
    $reverse: Boolean
    $query: String
  ) @inContext(country: $country, language: $language) {
    products(
      first: $first
      last: $last
      before: $startCursor
      after: $endCursor
      sortKey: $sortKey
      reverse: $reverse
      query: $query
    ) {
      nodes {
        ...CollectionItem
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
  ${COLLECTION_ITEM_FRAGMENT}
` as const;
