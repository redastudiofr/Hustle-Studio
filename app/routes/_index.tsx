import {Await, Link, useLoaderData} from 'react-router';
import {Suspense, useState} from 'react';
import type {Route} from './+types/_index';
import type {CollectionItemFragment} from 'storefrontapi.generated';
import {AnimatedHero} from '~/components/reda/AnimatedHero';
import type {Review} from '~/data/reviews';
import {HelpFaq} from '~/components/HelpFaq';
import {ProductItem} from '~/components/ProductItem';
import {CollectionShell} from '~/components/shop/CollectionShell';
import {Craft, Manifesto, Pillars, ShopByCollection, Steps, TagUs} from '~/components/watch/WatchSections';
import {loadCatalog} from '~/lib/catalogQuery';
import {loadWatchCatalog} from '~/lib/watchLines';
import {Newsletter} from '~/components/Newsletter';
import {Reveal} from '~/components/Reveal';
import {loadReviews} from '~/lib/reviews';
import {ReviewCarousel} from '~/components/reviews/ReviewCarousel';
import {TrustBanner} from '~/components/reviews/TrustBanner';
import {seoMeta, originFromMatches} from '~/lib/seo';
import {BRAND} from '~/config/brand';
import {useT} from '~/lib/i18n';

const HOME_GRID_LIMIT = 30;
const HERO_IMAGE_MOBILE = {src: '/brand/hero-mobile-watch.webp', alt: 'Sitting in the back of a car in the rain, a silver watch on the wrist'};
const HERO_IMAGE_DESKTOP = {src: '/brand/hero-desktop-watch.webp', alt: 'A silver watch on the wrist in front of a white sports car in a garage'};

export const meta: Route.MetaFunction = ({matches}) => seoMeta({path: '/', origin: originFromMatches(matches)});

export function links() {
  return [
    {rel: 'preload', as: 'image', href: HERO_IMAGE_MOBILE.src, media: '(max-width: 47.99em)'},
    {rel: 'preload', as: 'image', href: HERO_IMAGE_DESKTOP.src, media: '(min-width: 48em)'},
  ];
}

export async function loader({context, request}: Route.LoaderArgs) {
  const {storefront} = context;
  const [catalog, {lines, handles}] = await Promise.all([loadCatalog(request, storefront), loadWatchCatalog(storefront)]);
  const reviews = loadReviews(storefront)
    .then((all) => all.filter((review) => review.watch || (review.productHandle && handles.has(review.productHandle))))
    .catch(() => []);
  return {...catalog, lines, reviews};
}

export default function Homepage() {
  const {products, sort, filters, lines, reviews} = useLoaderData<typeof loader>();
  const t = useT();
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? products.nodes : products.nodes.slice(0, HOME_GRID_LIMIT);
  const total = products.nodes.length;
  const moreClass = ['home-shop__more home-shop__more--toggle', total > 10 && 'home-shop__more--phone', total > 15 && 'home-shop__more--tablet', total > HOME_GRID_LIMIT && 'home-shop__more--desktop'].filter(Boolean).join(' ');

  return (
    <div className="home">
      <div className="rhome">
        <AnimatedHero
          layout="top"
          imageMobile={HERO_IMAGE_MOBILE}
          imageDesktop={HERO_IMAGE_DESKTOP}
          badge={{
            mobile: '/brand/reviews/Bannière noire Trustpilot de Hustle Studio-Photoroom.png',
            desktop: '/brand/reviews/Bannière noire Trustpilot de Hustle Studio-Photoroom.png',
            alt: 'Trustpilot — Hustle Studio, marque streetwear',
          }}
          eyebrow={t('watch.craftEyebrow')}
          title={BRAND.name}
          hideTitle
          ctaButton={{text: t('watch.shopAll'), href: '#shop'}}
          secondaryCta={{text: t('home.ourStory'), href: '/about'}}
        />
      </div>
      <div className="wx"><ShopByCollection lines={lines} /></div>
      <section id="shop" className="home-shop">
        <CollectionShell title={t('shop.all')} activeHandle={null} count={products.nodes.length} more={products.pageInfo.hasNextPage} sort={sort} sortExclude={['featured']} filters={filters} breadcrumbs={false} toolbar={false}>
          {!products.nodes.length && <p className="sx-empty">{t('collection.empty')}</p>}
          <div className={showAll ? 'sx-grid' : 'sx-grid sx-grid--limited'}>
            {visible.map((product: CollectionItemFragment, index) => <ProductItem key={product.id} product={product} loading={index < 8 ? 'eager' : undefined} />)}
          </div>
          {!showAll && total > 10 ? (
            <div className={moreClass}><button type="button" className="home-shop__more-btn" onClick={() => setShowAll(true)}>{t('home.showAll')}</button></div>
          ) : (
            products.pageInfo.hasNextPage && <div className="home-shop__more"><Link to="/collections/all" className="home-shop__more-btn">{t('home.showAll')}</Link></div>
          )}
        </CollectionShell>
      </section>
      <div className="rhome wx">
        <Manifesto />
        <Craft />
        <Pillars />
        <Suspense fallback={null}>
          <Await resolve={reviews}>
            {(items: Review[]) => <ReviewCarousel heading={t('reviews.carouselTitle')} subheading={t('reviews.carouselSubtitle')} reviews={items} summarySlot={<TrustBanner reviews={items} />} />}
          </Await>
        </Suspense>
        <Steps />
        <TagUs />
        <HelpFaq />
        <Reveal as="section"><Newsletter /></Reveal>
      </div>
    </div>
  );
}
