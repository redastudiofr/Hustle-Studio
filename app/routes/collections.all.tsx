import type {Route} from './+types/collections.all';
import {useLoaderData} from 'react-router';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {ProductItem} from '~/components/ProductItem';
import {CollectionShell} from '~/components/shop/CollectionShell';
import {seoMeta, originFromMatches} from '~/lib/seo';
import {useT} from '~/lib/i18n';
import {loadCatalog} from '~/lib/catalogQuery';
import type {CollectionItemFragment} from 'storefrontapi.generated';

export const meta: Route.MetaFunction = ({matches}) =>
  seoMeta({
    title: 'shop',
    path: '/collections/all',
    origin: originFromMatches(matches),
  });

export async function loader({context, request}: Route.LoaderArgs) {
  return loadCatalog(request, context.storefront);
}

export default function Catalog() {
  const t = useT();
  const {products, sort, filters} = useLoaderData<typeof loader>();

  return (
    <CollectionShell
      title={t('shop.all')}
      activeHandle={null}
      count={products.nodes.length}
      more={products.pageInfo.hasNextPage}
      sort={sort}
      sortExclude={['featured']}
      filters={filters}
    >
      {!products.nodes.length && (
        <p className="sx-empty">{t('collection.empty')}</p>
      )}
      <PaginatedResourceSection<CollectionItemFragment>
        connection={products}
        resourcesClassName="sx-grid"
      >
        {({node: product, index}) => (
          <ProductItem
            key={product.id}
            product={product}
            loading={index < 8 ? 'eager' : undefined}
          />
        )}
      </PaginatedResourceSection>
    </CollectionShell>
  );
}
