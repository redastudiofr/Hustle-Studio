import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router';
import {ProductItem} from '~/components/reda/ProductItem';
import {RailArrows} from '~/components/RailArrows';
import {useHorizontalRail} from '~/lib/useHorizontalRail';
import {useT} from '~/lib/i18n';
import {LEGAL} from '~/config/legal';
import {MatchVideo} from '~/components/sets/MatchYourPerson';
import {type WatchLine} from '~/lib/watchLines';

/*
 * The watch shop's homepage sections (V2). Every name, photo, price and count
 * comes from Shopify; the only words written here are the shop's own
 * headings (dictionary `watch.*`). No ratings, stock levels or customer
 * counts that Shopify does not hold. Styles: app/styles/watch.css (.wx-).
 */

/** Adds `is-in` once the element scrolls into view (for CSS entrances). */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      {threshold: 0.15},
    );
    observer.observe(node);
    const timer = window.setTimeout(() => setInView(true), 6000);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);
  return {ref, inView};
}

/* ── Manifesto: four lines on black, written for Hustle ── */
export function Manifesto() {
  const t = useT();
  const {ref, inView} = useInView<HTMLElement>();
  return (
    <section
      ref={ref}
      className={`wx-manifesto${inView ? ' is-in' : ''}`}
      aria-label={t('watch.manifestoLabel')}
    >
      <p className="wx-manifesto__lines">
        <span className="wx-manifesto__strong">{t('watch.manifesto1')}</span>
        <span className="wx-manifesto__soft">{t('watch.manifesto2')}</span>
        <span className="wx-manifesto__soft">{t('watch.manifesto3')}</span>
        <span className="wx-manifesto__strong">{t('watch.manifesto4')}</span>
      </p>
      <Link to="/collections/all" prefetch="intent" className="wx-btn wx-btn--line">
        {t('watch.manifestoCta')}
      </Link>
    </section>
  );
}

/* ── From the cart to the wrist: the three things the shop really does ── */
const STEP_ICONS = {
  lock: (
    <path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" />
  ),
  box: (
    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zm0 0v18M4 7.5l8 4.5 8-4.5" />
  ),
  swap: <path d="M7 7h12l-3-3M17 17H5l3 3" />,
};

export function Steps() {
  const t = useT();
  const {ref, inView} = useInView<HTMLElement>();
  const steps = [
    {icon: STEP_ICONS.lock, title: t('product.trust.payment'), text: t('watch.stepPayment')},
    {
      icon: STEP_ICONS.box,
      title: t('product.trust.delivery'),
      text: t('watch.stepDelivery', {time: LEGAL.shipping.preparation.en}),
    },
    {icon: STEP_ICONS.swap, title: t('product.trust.exchange'), text: t('watch.stepExchange')},
  ];
  return (
    <section
      ref={ref}
      className={`wx-steps${inView ? ' is-in' : ''}`}
      aria-labelledby="wx-steps-title"
    >
      <p className="wx-eyebrow">{t('watch.stepsEyebrow')}</p>
      <h2 className="wx-title wx-title--big" id="wx-steps-title">
        {t('watch.stepsTitle')}
      </h2>
      <ol className="wx-steps__list">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="wx-step"
            style={{'--i': index} as React.CSSProperties}
          >
            <span className="wx-step__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                {step.icon}
              </svg>
            </span>
            <div>
              <h3 className="wx-step__title">{step.title}</h3>
              <p className="wx-step__text">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ── Made by hand in France: the build video + three steps ── */
const CRAFT_ICONS = {
  open: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />,
  dial: (
    <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-14v5l3 2" />
  ),
  hand: (
    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" />
  ),
};

export function Craft() {
  const t = useT();
  const {ref, inView} = useInView<HTMLElement>();
  const steps = [
    {icon: CRAFT_ICONS.open, title: t('watch.craftStep1'), text: t('watch.craftStep1Text')},
    {icon: CRAFT_ICONS.dial, title: t('watch.craftStep2'), text: t('watch.craftStep2Text')},
    {icon: CRAFT_ICONS.hand, title: t('watch.craftStep3'), text: t('watch.craftStep3Text')},
  ];
  return (
    <section
      ref={ref}
      className={`wx-craft${inView ? ' is-in' : ''}`}
      aria-labelledby="wx-craft-title"
    >
      <div className="wx-craft__media">
        <MatchVideo
          src="/brand/craft-build-video.mp4"
          poster="/brand/craft-build-poster.webp"
          label={t('watch.craftVideo')}
          width={720}
          height={1280}
        />
      </div>
      <div className="wx-craft__text">
        <p className="wx-eyebrow">{t('watch.craftEyebrow')}</p>
        <h2 className="wx-title wx-title--big" id="wx-craft-title">
          {t('watch.craftTitle1')}
          <br />
          {t('watch.craftTitle2')}
        </h2>
        <p className="wx-craft__lead">{t('watch.craftLead')}</p>
        <ol className="wx-steps__list wx-steps__list--stack">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="wx-step"
              style={{'--i': index} as React.CSSProperties}
            >
              <span className="wx-step__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22">
                  {step.icon}
                </svg>
              </span>
              <div>
                <h3 className="wx-step__title">{step.title}</h3>
                <p className="wx-step__text">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── Three pillars on black, the shop's own photos ── */
const PILLARS = [
  {key: '1', image: '/brand/craft-workbench.webp', width: 800, height: 1066},
  {key: '2', image: '/brand/craft-steel-macro.webp', width: 1000, height: 666},
  {key: '3', image: '/brand/craft-wrist-lume.webp', width: 800, height: 1422},
] as const;

export function Pillars() {
  const t = useT();
  const {ref, scrollByCard, atStart, atEnd} =
    useHorizontalRail<HTMLDivElement>();
  return (
    <section className="wx-dark" aria-labelledby="wx-dark-title">
      <h2 className="wx-title wx-title--big" id="wx-dark-title">
        {t('watch.pillarsTitle')}
      </h2>
      <p className="wx-dark__lead">{t('watch.pillarsLead')}</p>
      <div className="rail-wrap wx-rail-wrap">
        <div className="wx-rail wx-rail--dark" ref={ref}>
          {PILLARS.map((pillar, index) => (
            <article key={pillar.key} className="wx-pillar">
              <div className="wx-pillar__media">
                <img
                  src={pillar.image}
                  alt=""
                  width={pillar.width}
                  height={pillar.height}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className="wx-pillar__num">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="wx-pillar__name">
                {t(`watch.pillar${pillar.key}` as 'watch.pillar1')}
              </h3>
              <p className="wx-pillar__meta">
                {t(`watch.pillar${pillar.key}Text` as 'watch.pillar1Text')}
              </p>
            </article>
          ))}
        </div>
        <RailArrows
          onPrev={() => scrollByCard(-1)}
          onNext={() => scrollByCard(1)}
          disablePrev={atStart}
          disableNext={atEnd}
          prevLabel={t('rail.prevProduct')}
          nextLabel={t('rail.nextProduct')}
        />
      </div>
    </section>
  );
}

/* ── Explore other collections: tabs, one product rail per line ── */
export function ExploreLines({
  lines,
  excludeHandle,
}: {
  lines: WatchLine[];
  excludeHandle?: string;
}) {
  const t = useT();
  const tabs = [
    {slug: 'bestsellers', name: t('watch.bestsellers'), products: lines.flatMap((l) => l.products)},
    ...lines.map((line) => ({slug: line.slug, name: line.name, products: line.products})),
  ].map((tab) => ({
    ...tab,
    products: tab.products.filter((p) => p.handle !== excludeHandle),
  }))
    .filter((tab) => tab.products.length > 0);
  const [active, setActive] = useState(tabs[0]?.slug);
  const {ref, scrollByCard, atStart, atEnd} =
    useHorizontalRail<HTMLDivElement>();
  if (!tabs.length) return null;
  const current = tabs.find((tab) => tab.slug === active) ?? tabs[0];
  const products =
    current.slug === 'bestsellers'
      ? [...current.products].slice(0, 12)
      : current.products;
  return (
    <section className="wx-section wx-explore" aria-labelledby="wx-explore-title">
      <h2 className="wx-title wx-title--center" id="wx-explore-title">
        {t('watch.explore')}
      </h2>
      <div className="wx-tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.slug}
            type="button"
            role="tab"
            aria-selected={tab.slug === current.slug}
            className="wx-tab"
            onClick={() => {
              setActive(tab.slug);
              ref.current?.scrollTo({left: 0, behavior: 'smooth'});
            }}
          >
            {tab.name}
          </button>
        ))}
      </div>
      <div className="rail-wrap wx-rail-wrap">
        <div className="wx-rail wx-rail--products wx-rail--fade" ref={ref} key={current.slug}>
          {products.map((product) => (
            <div className="wx-card" key={product.id}>
              <ProductItem product={product} loading="lazy" />
            </div>
          ))}
        </div>
        <RailArrows
          onPrev={() => scrollByCard(-1)}
          onNext={() => scrollByCard(1)}
          disablePrev={atStart}
          disableNext={atEnd}
          prevLabel={t('rail.prevProduct')}
          nextLabel={t('rail.nextProduct')}
        />
      </div>
    </section>
  );
}
