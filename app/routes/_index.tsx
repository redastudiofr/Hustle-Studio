import {Await, Link, useLoaderData} from 'react-router';
import {Suspense, useState} from 'react';
import type {Route} from './+types/_index';
import type {CollectionItemFragment} from 'storefrontapi.generated';
import {AnimatedHero} from '~/components/reda/AnimatedHero';
import {CollectionsSlider} from '~/components/reda/CollectionsSlider';
import {ReviewCarousel} from '~/components/reviews/ReviewCarousel';
import type {Review} from '~/data/reviews';
import {HelpFaq} from '~/components/HelpFaq';
import {ProductItem} from '~/components/ProductItem';
import {CollectionShell} from '~/components/shop/CollectionShell';
import {
  Craft,
  Manifesto,
  Pillars,
  Steps,
} from '~/components/watch/WatchSections';
import {loadCatalog} from '~/lib/catalogQuery';
import {loadWatchCatalog} from '~/lib/watchLines';
import {Newsletter} from '~/components/Newsletter';
import {Reveal} from '~/components/Reveal';
import {loadReviews} from '~/lib/reviews';
import {seoMeta, originFromMatches} from '~/lib/seo';
import {BRAND} from '~/config/brand';
import {useT} from '~/lib/i18n';

/**
 * Homepage (the watch shop): the banner (a portrait photo on phones, a
 * landscape one on computers, served as supplied), the collections slider,
 * the watches as the same grid as /collections/all (collection tabs, count,
 * filter & sort; four a row on computers, five rows then "view all"), a
 * manifesto on black, made by hand in France (video), three pillars on
 * black, the three steps, real reviews of the watches, help, newsletter.
 * Components: components/watch/WatchSections.tsx; styles: watch.css (.wx).
 */

/** Five rows of four on computers before the "view all" button. */
const HOME_GRID_LIMIT = 20;

const HERO_IMAGE_MOBILE = {
  src: '/brand/hero-mobile-watch.webp',
  alt: 'Sitting in the back of a car in the rain, a silver watch on the wrist',
};

const HERO_IMAGE_DESKTOP = {
  src: '/brand/hero-desktop-watch.webp',
  alt: 'A silver watch on the wrist in front of a white sports car in a garage',
};

export const meta: Route.MetaFunction = ({matches}) =>
  seoMeta({path: '/', origin: originFromMatches(matches)});

export function links() {
  return [
    {
      rel: 'preload',
      as: 'image',
      href: HERO_IMAGE_MOBILE.src,
      media: '(max-width: 47.99em)',
    },
    {
      rel: 'preload',
      as: 'image',
      href: HERO_IMAGE_DESKTOP.src,
      media: '(min-width: 48em)',
    },
  ];
}

export async function loader({context, request}: Route.LoaderArgs) {
  const {storefront} = context;
  const [catalog, {lines, handles}] = await Promise.all([
    loadCatalog(request, storefront),
    loadWatchCatalog(storefront),
  ]);
  // The collections slider: the shop's Shopify collections that hold watches.
  const collections = lines.map((line) => ({
    id: line.slug,
    handle: line.slug,
    title: line.name,
    image: line.image,
  }));
  // Only reviews tied to one of these watches: the shop's older reviews are
  // about clothes it no longer sells here.
  const reviews = loadReviews(storefront)
    .then((all) =>
      all.filter(
        (review) => review.productHandle && handles.has(review.productHandle),
      ),
    )
    .catch(() => []);

  return {...catalog, collections, reviews};
}

export default function Homepage() {
  const {products, sort, filters, collections, reviews} =
    useLoaderData<typeof loader>();
  const t = useT();
  // Five rows of four on computers, then a button shows the rest.
  const [showAll, setShowAll] = useState(false);
  const visible = showAll
    ? products.nodes
    : products.nodes.slice(0, HOME_GRID_LIMIT);
  const hidden = products.nodes.length - visible.length;

  return (
    <div className="home">
      <div className="rhome">
        <AnimatedHero
          layout="top"
          imageMobile={HERO_IMAGE_MOBILE}
          imageDesktop={HERO_IMAGE_DESKTOP}
          eyebrow={t('watch.craftEyebrow')}
          title={BRAND.name}
          hideTitle
          ctaButton={{text: t('watch.shopAll'), href: '#shop'}}
          secondaryCta={{text: t('home.ourStory'), href: '/about'}}
        />

        <CollectionsSlider collections={collections} />
      </div>

      <section id="shop" className="home-shop">
        <CollectionShell
          title={t('shop.all')}
          activeHandle={null}
          count={products.nodes.length}
          more={products.pageInfo.hasNextPage}
          sort={sort}
          sortExclude={['featured']}
          filters={filters}
          breadcrumbs={false}
        >
          {!products.nodes.length && (
            <p className="sx-empty">{t('collection.empty')}</p>
          )}
          <div className="sx-grid">
            {visible.map((product: CollectionItemFragment, index) => (
              <ProductItem
                key={product.id}
                product={product}
                loading={index < 8 ? 'eager' : undefined}
              />
            ))}
          </div>
          {hidden > 0 ? (
            <div className="home-shop__more">
              <button
                type="button"
                className="home-shop__more-btn"
                onClick={() => setShowAll(true)}
              >
                {t('home.showAll')}
              </button>
            </div>
          ) : (
            products.pageInfo.hasNextPage && (
              <div className="home-shop__more">
                <Link to="/collections/all" className="home-shop__more-btn">
                  {t('home.showAll')}
                </Link>
              </div>
            )
          )}
        </CollectionShell>
      </section>

      <div className="rhome wx">
        <Manifesto />

        <Craft />

        <Pillars />

        <Steps />

        <Suspense fallback={null}>
          <Await resolve={reviews}>
            {(items: Review[]) =>
              items.length ? (
                <div id="reviews">
                  <ReviewCarousel
                    heading={t('reviews.carouselTitle')}
                    subheading={t('reviews.carouselSubtitle')}
                    reviews={items}
                  />
                </div>
              ) : null
            }
          </Await>
        </Suspense>

        <HelpFaq />

        <Reveal as="section">
          <Newsletter />
        </Reveal>
      </div>
    </div>
  );
}
