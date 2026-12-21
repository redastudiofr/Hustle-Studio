import {NAVIGATION} from '~/config/navigation';

/** "T-Shirts" / "t-shirts" / "tshirts" → "tshirts". */
export function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

/** A brand collection (handle "marque-…"), as opposed to a category. */
export function isBrandCollection(collection: {handle: string}): boolean {
  return collection.handle
    .toLowerCase()
    .startsWith(NAVIGATION.brandHandlePrefix);
}

const HIDDEN = new Set(NAVIGATION.hiddenCollections.map(normalizeName));
const FIRST = NAVIGATION.firstCollections.map(normalizeName);

/** Position in NAVIGATION.firstCollections, or Infinity when not listed. */
function firstRank(collection: {handle: string; title: string}): number {
  const handle = FIRST.indexOf(normalizeName(collection.handle));
  if (handle !== -1) return handle;
  const title = FIRST.indexOf(normalizeName(collection.title));
  return title === -1 ? Infinity : title;
}

/**
 * Drops the collections that are not real categories: the "Home page"
 * collection Shopify creates on every store (handle `frontpage`), plus
 * anything listed in NAVIGATION.hiddenCollections, and puts
 * NAVIGATION.firstCollections first. The header, the homepage
 * and /collections all filter through here, so the rule lives once.
 */
export function withoutAutoCollections<
  T extends {handle: string; title: string},
>(collections: T[]): T[] {
  const visible = collections.filter(
    (collection) =>
      !HIDDEN.has(normalizeName(collection.handle)) &&
      !HIDDEN.has(normalizeName(collection.title)),
  );
  // The collections listed in NAVIGATION.firstCollections come first; the
  // rest keep Shopify's order (sort is stable).
  return visible
    .map((collection, index) => ({collection, index}))
    .sort(
      (a, b) =>
        firstRank(a.collection) - firstRank(b.collection) || a.index - b.index,
    )
    .map(({collection}) => collection);
}
