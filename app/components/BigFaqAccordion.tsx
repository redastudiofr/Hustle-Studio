import {useId, useState} from 'react';
import type {FaqItem} from '~/data/faq';

function FaqRow({
  item,
  index,
  open,
  onToggle,
}: {
  item: FaqItem;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const id = useId();

  return (
    <div
      className={`fq-row${open ? ' fq-row--open' : ''}`}
      style={{'--i': index} as React.CSSProperties}
    >
      <h3 className="fq-row__heading">
        <button
          type="button"
          className="fq-row__trigger"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
        >
          <span className="fq-row__num" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="fq-row__question">{item.question}</span>
          <span className="fq-row__icon" aria-hidden="true" />
        </button>
      </h3>
      <div id={id} className="fq-row__panel" role="region">
        <div className="fq-row__clip">
          <div className="fq-row__answer">{item.answer}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * The FAQ page's accordion: white, thin lines, one answer open at a time.
 * The panel opens on grid-template-rows (no height measuring), the answer
 * fades and rises in, the "+" turns into a "−".
 */
export function BigFaqAccordion({
  items,
  defaultOpen = -1,
}: {
  items: FaqItem[];
  defaultOpen?: number;
}) {
  const [openIndex, setOpenIndex] = useState(defaultOpen);

  return (
    <div className="fq-list">
      {items.map((item, index) => (
        <FaqRow
          key={item.question}
          item={item}
          index={index}
          open={openIndex === index}
          onToggle={() =>
            setOpenIndex((current) => (current === index ? -1 : index))
          }
        />
      ))}
    </div>
  );
}
