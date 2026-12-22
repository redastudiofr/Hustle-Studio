/**
 * V2 sells watches only. The Shopify store still holds clothes (the live
 * site sells them), so every product list here leaves them out. A clothing
 * item is told apart by its size option ("size" / "taille"): no watch has
 * one. The same rule runs on product lists, search, the cart suggestions
 * and product pages, so it lives once here.
 */
const SIZE_OPTION = /^(size|taille|sizes|tailles)$/i;

type WithOptions = {
  options?: ReadonlyArray<{name: string}> | null;
  selectedOrFirstAvailableVariant?: unknown;
};

export function isClothing(product: WithOptions): boolean {
  const names = [
    ...(product.options ?? []).map((option) => option.name),
    ...(
      (
        product.selectedOrFirstAvailableVariant as {
          selectedOptions?: ReadonlyArray<{name: string}> | null;
        } | null
      )?.selectedOptions ?? []
    ).map((option) => option.name),
  ];
  return names.some((name) => SIZE_OPTION.test(name.trim()));
}

export function onlyWatches<T extends WithOptions>(products: T[]): T[] {
  return products.filter((product) => !isClothing(product));
}

/** The same filter on a Shopify connection ({nodes, pageInfo}). */
export function watchesConnection<C extends {nodes: WithOptions[]}>(
  connection: C,
): C {
  return {...connection, nodes: onlyWatches(connection.nodes)};
}
