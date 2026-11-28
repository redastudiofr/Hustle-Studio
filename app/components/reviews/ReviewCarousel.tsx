import {useEffect, useRef, useState} from 'react';
import {StarRating} from '~/components/StarRating';
import {RailArrows} from '~/components/RailArrows';
import {useT} from '~/lib/i18n';
import type {Review} from '~/data/reviews';

/**
 * The shop's reviews as a carousel: the card in the middle stands out, the
 * others fade back on either side. A swipe, a drag or the arrows move it.
 * Every card shows only what the review really has: the stars, the words,
 * the name, the place and the date — nothing is added.
 */
export function ReviewCarousel({
  reviews,
  heading,
  subheading,
}: {
  reviews: Review[];
  heading: string;
  subheading?: string;
}) {
  const t = useT();
  const track = useRef<HTMLUListElement | null>(null);
  const [active, setActive] = useState(0);

  const slides = () =>
    Array.from(
      track.current?.querySelectorAll<HTMLElement>('.review-carousel__slide') ??
        [],
    );

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const middle = node.scrollLeft + node.clientWidth / 2;
      let best = 0;
      let bestDistance = Infinity;
      slides().forEach((slide, index) => {
        const centre = slide.offsetLeft + slide.offsetWidth / 2;
        const distance = Math.abs(centre - middle);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    node.addEventListener('scroll', onScroll, {passive: true});
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener('scroll', onScroll);
    };
  }, [reviews.length]);

  const go = (index: number) => {
    const node = track.current;
    const slide = slides()[index];
    if (!node || !slide) return;
    node.scrollTo({
      left: slide.offsetLeft - (node.clientWidth - slide.offsetWidth) / 2,
      behavior: 'smooth',
    });
  };

  const step = (delta: number) => {
    const count = reviews.length;
    go((active + delta + count) % count);
  };

  if (!reviews.length) return null;

  return (
    <section
      className="review-carousel"
      aria-labelledby="review-carousel-title"
    >
      <header className="review-carousel__head">
        <h2 id="review-carousel-title" className="review-carousel__title">
          {heading}
        </h2>
        {subheading && (
          <p className="review-carousel__subtitle">{subheading}</p>
        )}
      </header>

      <div className="review-carousel__viewport">
        <ul className="review-carousel__track" ref={track} aria-label={heading}>
          {reviews.map((review, index) => {
            const name = review.name ?? t('reviews.anonymous');
            const meta = [review.location, review.date]
              .filter(Boolean)
              .join(' · ');
            return (
              <li
                key={review.id}
                className="review-carousel__slide"
                data-active={index === active ? 'true' : undefined}
              >
                <article className="review-carousel__card">
                  <div className="review-carousel__who">
                    <span
                      className="review-carousel__avatar"
                      aria-hidden="true"
                    >
                      {name.trim().charAt(0).toUpperCase()}
                    </span>
                    <span className="review-carousel__name">{name}</span>
                  </div>
                  <div className="review-carousel__rating">
                    <StarRating
                      rating={review.rating}
                      className="review-carousel__stars"
                    />
                    <span className="review-carousel__score">
                      {review.rating}/5
                    </span>
                  </div>
                  {review.title && (
                    <h3 className="review-carousel__headline">
                      {review.title}
                    </h3>
                  )}
                  <p className="review-carousel__text">{review.text}</p>
                  {meta && <p className="review-carousel__meta">{meta}</p>}
                </article>
              </li>
            );
          })}
        </ul>
        {reviews.length > 1 && (
          <RailArrows
            onPrev={() => step(-1)}
            onNext={() => step(1)}
            prevLabel={t('rail.prevProduct')}
            nextLabel={t('rail.nextProduct')}
          />
        )}
      </div>
    </section>
  );
}
