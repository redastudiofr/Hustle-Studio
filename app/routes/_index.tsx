import {Await, Link, useLoaderData} from 'react-router';
import {Suspense} from 'react';
import type {Route} from './+types/_index';
import {ReviewCarousel} from '~/components/reviews/ReviewCarousel';
import type {Review} from '~/data/reviews';
import {HelpFaq} from '~/components/HelpFaq';
import {
  LinesShowcase,
  Manifesto,
  ProductRail,
  ShopByLine,
  Steps,
  WatchHero,
} from '~/components/watch/WatchSections';
import {groupByLine, loadWatches, type WatchProduct} from '~/lib/watchLines';
import {Newsletter} from '~/components/Newsletter';
import {Reveal} from '~/components/Reveal';
import {loadReviews} from '~/lib/reviews';
import {seoMeta, originFromMatches} from '~/lib/seo';
import {useT} from '~/lib/i18n';

/**
 * Homepage (V2, the watch shop): hero, shop by collection, bestsellers, a
 * manifesto on black, the three steps, the lines numbered on black, real
 * reviews of the watches, the rest of the watches, help, newsletter.
 * Components: components/watch/WatchSections.tsx; styles: watch.css (.wx).
 */

export const meta: Route.MetaFunction = ({matches}) =>
  seoMeta({path: '/', origin: originFromMatches(matches)});

export async function loader({context}: Route.LoaderArgs) {
  const {storefront} = context;
  // V2: a watch shop. Every watch in Shopify, best sellers first, grouped
  // into lines by title (app/lib/watchLines.ts); the clothes stay out.
  const watches = await loadWatches(storefront).catch((error: Error) => {
    console.error(error);
    return [] as WatchProduct[];
  });
  const handles = new Set(watches.map((watch) => watch.handle));
  // Only reviews tied to one of these watches: the shop's older reviews are
  // about clothes it no longer sells here.
  const reviews = loadReviews(storefront)
    .then((all) =>
      all.filter(
        (review) => review.productHandle && handles.has(review.productHandle),
      ),
    )
    .catch(() => []);

  return {watches, lines: groupByLine(watches), reviews};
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

      <Steps />

      <LinesShowcase lines={data.lines} />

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
