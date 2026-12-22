import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/watches.$line';
import {ProductItem} from '~/components/reda/ProductItem';
import {ExploreLines} from '~/components/watch/WatchSections';
import {groupByLine, loadWatches} from '~/lib/watchLines';
import {seoMeta, originFromMatches} from '~/lib/seo';
import {useT} from '~/lib/i18n';

export const meta: Route.MetaFunction = ({data, matches}) =>
  seoMeta({
    title: data?.line.name ?? 'watches',
    path: `/watches/${data?.line.slug ?? ''}`,
    origin: originFromMatches(matches),
  });

/**
 * One watch line (V2): the watches whose Shopify title belongs to it
 * (app/lib/watchLines.ts), then the other lines in tabs.
 */
export async function loader({context, params}: Route.LoaderArgs) {
  const lines = groupByLine(await loadWatches(context.storefront));
  const line = lines.find((entry) => entry.slug === params.line);
  if (!line) throw new Response(null, {status: 404});
  return {line, lines};
}

export default function WatchLinePage() {
  const {line, lines} = useLoaderData<typeof loader>();
  const t = useT();
  return (
    <div className="wx wx-linepage">
      <header className="wx-linepage__head">
        <Link to="/collections/all" className="wx-eyebrow">
          {t('watch.heroEyebrow')}
        </Link>
        <h1 className="wx-title wx-title--big">{line.name}</h1>
        <p className="wx-line__meta">
          {line.products.length === 1
            ? t('watch.onePiece')
            : t('watch.pieces', {count: String(line.products.length)})}
        </p>
      </header>
      <div className="product-grid">
        {line.products.map((product, index) => (
          <ProductItem
            key={product.id}
            product={product}
            loading={index < 4 ? 'eager' : undefined}
          />
        ))}
      </div>
      <ExploreLines lines={lines.filter((entry) => entry.slug !== line.slug)} />
    </div>
  );
}
