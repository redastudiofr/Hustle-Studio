import {Await, Link, useLoaderData} from 'react-router';
import {Suspense} from 'react';
import type {Route} from './+types/_index';
import {ReviewCarousel} from '~/components/reviews/ReviewCarousel';
import type {Review} from '~/data/reviews';
import {HelpFaq} from '~/components/HelpFaq';
import {
  Craft,
  Manifesto,
  Pillars,
  ProductRail,
  ShopByLine,
  Steps,
  WatchHero,
} from '~/components/watch/WatchSections';
import {
  loadWatchCatalog,
  type WatchLine,
  type WatchProduct,
} from '~/lib/watchLines';
import {Newsletter} from '~/components/Newsletter';
import {Reveal} from '~/components/Reveal';
import {loadReviews} from '~/lib/reviews';
import {seoMeta, originFromMatches} from '~/lib/seo';
import {useT} from '~/lib/i18n';

/**
 * Homepage (V2, the watch shop): hero, shop by collection, bestsellers, a
 * manifesto on black, made by hand in France (video), three pillars on
 * black, the three steps, real
 * reviews of the watches, the rest of the watches, help, newsletter.
 * Components: components/watch/WatchSections.tsx; styles: watch.css (.wx).
 */

export const meta: Route.MetaFunction = ({matches}) =>
  seoMeta({path: '/', origin: originFromMatches(matches)});

export async function loader({context}: Route.LoaderArgs) {
  const {storefront} = context;
  // V2: a watch shop. Every watch in Shopify, best sellers first, grouped
  // by the shop's own Shopify collections (app/lib/watchLines.ts).
  const {watches, lines, handles} = await loadWatchCatalog(storefront).catch(
    (error: Error) => {
      console.error(error);
      return {
        watches: [] as WatchProduct[],
        lines: [] as WatchLine[],
        handles: new Set<string>(),
      };
    },
  );
  // Only reviews tied to one of these watches: the shop's older reviews are
  // about clothes it no longer sells here.
  const reviews = loadReviews(storefront)
    .then((all) =>
      all.filter(
        (review) => review.productHandle && handles.has(review.productHandle),
      ),
    )
    .catch(() => []);

  return {watches, lines, reviews};
}

export default function Homepage() {
  const data = useLoaderData<typeof loader>();
  const t = useT();

  return (
    <div className="home rhome wx">
      <WatchHero product={data.watches[0]} />

      <ShopByLine lines={data.lines} />

      <ProductRail
        id="bestsellers"
        title={t('watch.bestsellers')}
        products={data.watches.slice(0, 12)}
      />

      <Manifesto />

      <Craft />

      <Pillars />

      <Steps />

      <Suspense fallback={null}>
        <Await resolve={data.reviews}>
          {(reviews: Review[]) =>
            reviews.length ? (
              <div id="reviews">
                <ReviewCarousel
                  heading={t('reviews.carouselTitle')}
                  subheading={t('reviews.carouselSubtitle')}
                  reviews={reviews}
                />
              </div>
            ) : null
          }
        </Await>
      </Suspense>

      <ProductRail
        title={t('home.allProducts')}
        products={data.watches.slice(12)}
      />
      <div className="view-all">
        <Link to="/collections/all">{t('home.viewAll')}</Link>
      </div>

      <HelpFaq />

      <Reveal as="section">
        <Newsletter />
      </Reveal>
    </div>
  );
}
