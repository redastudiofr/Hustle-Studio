import {Link} from 'react-router';
import type {Route} from './+types/faq';
import {Reveal} from '~/components/Reveal';
import {BigFaqAccordion} from '~/components/BigFaqAccordion';
import {getGeneralFaq, getProductFaq} from '~/data/faq';
import {useT} from '~/lib/i18n';
import {seoMeta, originFromMatches} from '~/lib/seo';

export const meta: Route.MetaFunction = ({matches}) =>
  seoMeta({title: 'faq', path: '/faq', origin: originFromMatches(matches)});

/**
 * The FAQ, all in white: a title, links to the two groups, each group with
 * its title on the left (sticky on computers) and its questions on the
 * right, then a way to write to us.
 */
export default function Faq() {
  const t = useT();
  const groups = [
    {id: 'orders', title: t('faqPage.groupOrders'), items: getGeneralFaq(t)},
    {id: 'pieces', title: t('faqPage.groupPieces'), items: getProductFaq(t)},
  ];

  return (
    <div className="fq-page">
      <header className="fq-hero">
        <p className="fq-hero__eyebrow">{t('faqPage.eyebrow')}</p>
        <h1 className="fq-hero__title">{t('faqPage.title')}</h1>
        <p className="fq-hero__intro">{t('faqPage.intro')}</p>
        <nav className="fq-hero__chips" aria-label={t('faqPage.title')}>
          {groups.map((group) => (
            <a key={group.id} href={`#${group.id}`} className="fq-chip">
              {group.title}
              <span className="fq-chip__count">{group.items.length}</span>
            </a>
          ))}
        </nav>
      </header>

      {groups.map((group, groupIndex) => (
        <Reveal as="section" className="fq-group" key={group.id} id={group.id}>
          <div className="fq-group__side">
            <span className="fq-group__index">0{groupIndex + 1}</span>
            <h2 className="fq-group__title">{group.title}</h2>
          </div>
          <BigFaqAccordion
            items={group.items}
            defaultOpen={groupIndex === 0 ? 0 : -1}
          />
        </Reveal>
      ))}

      <Reveal as="section" className="fq-more">
        <h2 className="fq-more__title">{t('faqPage.moreTitle')}</h2>
        <p className="fq-more__text">{t('faqPage.moreBody')}</p>
        <Link to="/contact" prefetch="intent" className="fq-more__btn">
          {t('faqPage.moreCta')}
          <span aria-hidden="true">→</span>
        </Link>
      </Reveal>
    </div>
  );
}
