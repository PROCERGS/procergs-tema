export const HEADER_BLOCK_TYPE = 'procergsGlobalHeader';
export const STATE_BAR_BLOCK_TYPE = 'procergsGlobalStateBar';
export const ACCESSIBILITY_BAR_BLOCK_TYPE = 'procergsGlobalAccessibilityBar';
export const FOOTER_BLOCK_TYPE = 'procergsGlobalFooter';
export const TERMS_OF_USE_BLOCK_TYPE = 'procergsGlobalTermsOfUse';
export const BREADCRUMBS_BLOCK_TYPE = 'procergsGlobalBreadcrumbs';

export const createDefaultHeaderRegion = () => ({
  blocks: {
    'procergs-global-state-bar': {
      '@type': STATE_BAR_BLOCK_TYPE,
      allowOverlay: true,
    },
    'procergs-global-accessibility-bar': {
      '@type': ACCESSIBILITY_BAR_BLOCK_TYPE,
      allowOverlay: true,
    },
    'procergs-global-header': {
      '@type': HEADER_BLOCK_TYPE,
      variation: 'default',
      allowOverlay: true,
      showLogo: true,
      showTitle: true,
    },
    'procergs-global-breadcrumbs': {
      '@type': BREADCRUMBS_BLOCK_TYPE,
      showHome: true,
      homeLabel: 'Página inicial',
      ariaLabel: 'Migalhas de pão',
      allowOverlay: true,
    },
  },
  blocks_layout: {
    items: [
      'procergs-global-state-bar',
      'procergs-global-accessibility-bar',
      'procergs-global-header',
      'procergs-global-breadcrumbs',
    ],
  },
});

export const normalizeFooterRegion = (region) => {
  if (!region) return region;

  const { blocks, blocks_layout: layout } = region;
  const footerId = layout.items.find(
    (id) => blocks[id]?.['@type'] === FOOTER_BLOCK_TYPE,
  );
  let termsId = layout.items.find(
    (id) => blocks[id]?.['@type'] === TERMS_OF_USE_BLOCK_TYPE,
  );

  if (footerId && !termsId && !region.termsOfUseSeparated) {
    termsId = 'procergs-global-terms-of-use';
    if (termsId === footerId) termsId += '-block';
    return {
      ...region,
      termsOfUseSeparated: true,
      blocks: {
        [footerId]: blocks[footerId],
        [termsId]: { '@type': TERMS_OF_USE_BLOCK_TYPE },
      },
      blocks_layout: { ...layout, items: [footerId, termsId] },
    };
  }

  const items = [footerId, termsId].filter(Boolean);
  if (
    items.length === layout.items.length &&
    items.every((id, index) => id === layout.items[index])
  ) {
    return region;
  }
  return {
    ...region,
    blocks: Object.fromEntries(items.map((id) => [id, blocks[id]])),
    blocks_layout: { ...layout, items },
  };
};

export const createDefaultFooterRegion = () =>
  normalizeFooterRegion({
    blocks: {
      'procergs-global-footer': {
        '@type': FOOTER_BLOCK_TYPE,
        allowOverlay: true,
      },
    },
    blocks_layout: { items: ['procergs-global-footer'] },
  });
