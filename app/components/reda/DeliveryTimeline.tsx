import {useEffect, useState} from 'react';
import {useT} from '~/lib/i18n';

/**
 * Order today → shipped the next day → delivered the day after: three dates
 * counted from the visitor's own today, on the owner's request (it matches
 * the "48h delivery in France" line above). Dates are worked out in the
 * browser once it has loaded, so the server's clock or time zone never shows
 * a wrong day and the first render matches the server's.
 */
const STEPS = [
  {key: 'ordered', offset: 0},
  {key: 'shipped', offset: 1},
  {key: 'delivered', offset: 2},
] as const;

function formatDay(base: Date, offset: number) {
  const day = new Date(base);
  day.setDate(base.getDate() + offset);
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(day);
}

export function DeliveryTimeline() {
  const t = useT();
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
  }, []);

  return (
    <ol className="delivery-steps" aria-label={t('product.delivery.label')}>
      {STEPS.map((step) => (
        <li key={step.key} className="delivery-steps__item">
          <span className="delivery-steps__dot" aria-hidden="true" />
          <span className="delivery-steps__name">
            {t(`product.delivery.${step.key}`)}
          </span>
          <span className="delivery-steps__date">
            {today ? formatDay(today, step.offset) : '\u00a0'}
          </span>
        </li>
      ))}
    </ol>
  );
}
