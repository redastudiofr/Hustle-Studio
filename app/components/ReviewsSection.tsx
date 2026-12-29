import {useState} from 'react';
import {Link} from 'react-router';
import type {Review} from '~/data/reviews';
import {StarRating} from '~/components/StarRating';
import {RailArrows} from '~/components/RailArrows';
import {Reveal} from '~/components/Reveal';
import {useHorizontalRail} from '~/lib/useHorizontalRail';
import {useAutoScroll} from '~/lib/useAutoScroll';
import {useCenterFocus} from '~/lib/useCenterFocus';
import {useI18n, useT} from '~/lib/i18n';

/**
 * How a review card is laid out:
 * - 'card' (homepage): stars and name on one line, the review, then where
 *   and when;
 * - 'line' (product pages): ★★★★★, then "Name — City, Country — Date" in
 *   bold, then « the review ».
 */
export type ReviewFormat = 'card' | 'line';

/**
 * One review: the stars and the customer's name on the same line, then the
 * review in the words it was written in, then where and when it was left.
 * No avatar, no badge — what the customer said, and nothing invented around
 * it.
 */
function ReviewCard({
  review,
  format = 'card',
}: {
  review: Review;
  format?: ReviewFormat;
}) {
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  // Long reviews are clamped so every card keeps the same height; the full
  // text is one tap away.
  const long = review.text.length > 220;
  const meta = [review.location, review.date].filter(Boolean).join(' · ');

  const moreButton = long && (
    <button
      type="button"
      className="review-card__more"
      aria-expanded={expanded}
      onClick={() => setExpanded((value) => !value)}
    >
      {expanded ? t('reviews.readLess') : t('reviews.readMore')}
    </button>
  );

  if (format === 'line') {
    // ★★★★★ / Name — City, Country — Date (bold) / « Review ». Only the
    // details the review actually has are joined; nothing is filled in.
    const identity = [review.name, review.location, review.date]
      .filter(Boolean)
      .join(' — ');
    return (
      <article className="review-card review-card--line">
        <StarRating rating={review.rating} className="review-card__stars" />
        <p className="review-card__identity">{identity}</p>
        <p
          className={`review-card__text ${long && !expanded ? 'review-card__text--clamped' : ''}`}
        >
          « {review.text} »
        </p>
        {moreButton}
      </article>
    );
  }

  return (
    <article className="review-card">
      <header className="review-card__head">
        <StarRating rating={review.rating} className="review-card__stars" />
        {review.name ? (
          <span className="review-card__name">{review.name}</span>
        ) : null}
      </header>

      <p
        className={`review-card__text ${long && !expanded ? 'review-card__text--clamped' : ''}`}
      >
        “{review.text}”
      </p>
      {moreButton}

      {meta && <p className="review-card__meta">{meta}</p>}
    </article>
  );
}

/**
 * One row of reviews: drifting on its own, and scrollable by hand at the same
 * time.
 *
 * Both are the same mechanism — the row is a plain scroll container, and the
 * drift only nudges its scroll position (see useAutoScroll). So a finger, a
 * trackpad or the arrows take over instantly, the drift pauses while they do,
 * and it resumes from wherever the visitor stopped. `loop` renders the row
 * three times over so the travel never reaches an end; the two extra copies
 * are hidden from screen readers, which would otherwise read every review
 * three times.
 *
 * Two things blur the cards, and they are not the same thing. Reveal blurs
 * the row on arrival and clears it — and can never leave it blurred, since it
 * shows its content with no transition at all when its observer never
 * reports. useCenterFocus then keeps whatever is passing the middle sharp and
 * lets the rest soften, for as long as the row travels.
 */
function ReviewRow({
  reviews,
  direction,
  format,
}: {
  reviews: Review[];
  direction: 'left' | 'right';
  format?: ReviewFormat;
}) {
  const t = useT();
  const {ref, scrollByCard} = useHorizontalRail<HTMLDivElement>({loop: true});
  useAutoScroll(ref, {direction});
  useCenterFocus(ref);

  if (!reviews.length) return null;

  const copies = [0, 1, 2];

  return (
    <Reveal as="div" className="rail-wrap">
      <div className="reviews-row" ref={ref}>
        {copies.map((copy) =>
          reviews.map((review) => (
            <div
              className="reviews-row__item"
              key={`${copy}-${review.id}`}
              aria-hidden={copy === 0 ? undefined : true}
            >
              <ReviewCard review={review} format={format} />
            </div>
          )),
        )}
      </div>
      <RailArrows
        onPrev={() => scrollByCard(-1)}
        onNext={() => scrollByCard(1)}
        prevLabel={t('reviews.prev')}
        nextLabel={t('reviews.next')}
      />
    </Reveal>
  );
}

/**
 * One row, travelling right.
 *
 * It was two, in opposite directions. One row shows fewer reviews at a time
 * and reads as a single thing going somewhere, rather than as a wall of text
 * sliding both ways at once — and it leaves the cards the room to be bigger.
 */
const ROW_DIRECTION = 'right' as const;

/**
 * Customer reviews, shared by the homepage and every product page.
 *
 * One row, holding every review in the order they were left, travelling on
 * its own and scrollable by hand. The same cards are shown at every screen
 * width; only how many fit changes.
 */
// Trustpilot banner: rating and review count maintained in the component.
function TrustBanner() {
  const tiles = [0, 1, 2, 3, 4];

  return (
    <div className="tp-banner" aria-label="Trustpilot customer rating and store services">
      <div className="tp-banner__rating">
        <span className="tp-banner__stars" aria-hidden="true">
          {tiles.map((tile) => (
            <svg className="tp-banner__tile" key={tile} viewBox="0 0 32 32">
              <rect width="32" height="32" className="tp-banner__fill" />
              <path d="m16 5 3.2 6.8 7.5 1.1-5.4 5.2 1.3 7.4-6.6-3.5-6.6 3.5 1.3-7.4-5.4-5.2 7.5-1.1z" fill="#fff" />
            </svg>
          ))}
        </span>
        <span className="tp-banner__score">
          <strong>4.8/5</strong> <span>from 254 reviews</span>
        </span>
      </div>
      <span className="tp-banner__sep" aria-hidden="true" />
      <span className="tp-banner__trustpilot">
        <span aria-hidden="true">★</span> Trustpilot
      </span>
      <ul className="tp-banner__perks">
        <li>
          <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z" /><circle cx="7.5" cy="18" r="1.8" /><circle cx="18" cy="18" r="1.8" />
          </svg>
          <span className="tp-banner__perk-text"><span>Fast delivery</span><span>(2–5 days)</span></span>
        </li>
        <li>
          <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 11a8.5 8.5 0 0 1 14.7-5.8L21 8" /><path d="M21 3v5h-5M21 13a8.5 8.5 0 0 1-14.7 5.8L3 16" /><path d="M3 21v-5h5" />
          </svg>
          <span className="tp-banner__perk-text"><span>Returns within</span><span>30 days</span></span>
        </li>
        <li>
          <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="10" width="16" height="11" rx="1.5" /><path d="M7 10V7a5 5 0 0 1 10 0v3" />
          </svg>
          <span className="tp-banner__perk-text"><span>Secure</span><span>payment</span></span>
        </li>
      </ul>
    </div>
  );
}

export function ReviewsSection({
  heading,
  subheading,
  reviews,
  // Threaded through from the product page so the "write a review" link can
  // arrive with the product already filled in — see ProductReviews.tsx. Left
  // unset on the homepage, where there's no single product to attach it to.
  productTitle,
  format,
}: {
  heading: string;
  subheading?: string;
  /** Real reviews only; an empty list shows the "be the first" invitation. */
  reviews: Review[];
  productTitle?: string;
  /** Card layout — see ReviewFormat. */
  format?: ReviewFormat;
}) {
  const t = useT();

  const writeReviewHref = productTitle
    ? `/reviews?product=${encodeURIComponent(productTitle)}`
    : '/reviews';

  return (
    <section className="reviews">
      <div className="reviews__head">
        <h2 className="reviews__title">{heading}</h2>
        {subheading ? <p className="reviews__subtitle">{subheading}</p> : null}
      </div>

      <TrustBanner />

      {reviews.length ? (
        <>
          <div className="reviews__rows">
            <ReviewRow
              reviews={reviews}
              direction={ROW_DIRECTION}
              format={format}
            />
          </div>

          <div className="reviews__cta">
            <p>{t('reviews.ctaText')}</p>
            <Link to={writeReviewHref} className="btn btn--outline">
              {t('reviews.ctaButton')}
            </Link>
          </div>
        </>
      ) : (
        // No real review yet: an invitation, never placeholder cards.
        <div className="reviews__empty">
          <StarRating rating={0} className="review-card__stars" size={18} />
          <p className="reviews__empty-title">{t('reviews.empty')}</p>
          <p className="reviews__empty-text">{t('reviews.emptyText')}</p>
          <Link to={writeReviewHref} className="btn btn--outline">
            {t('reviews.ctaButton')}
          </Link>
        </div>
      )}
    </section>
  );
}
