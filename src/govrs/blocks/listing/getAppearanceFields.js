export const getAppearanceFields = (variation, data = {}, grid = {}) => {
  const perRow = grid.maxPerRow === 1 ? [] : ['perRow'];
  switch (variation) {
    case 'link':
      return ['mediaPreset', 'numbered', 'invert'];
    case 'card':
      return ['cardVariant', 'cardSize', ...perRow, 'cardImageLayout'];
    case 'default':
      return [
        'horizontal',
        ...(data.horizontal ? perRow : []),
        'mediaPreset',
        ...(!data.horizontal &&
        !grid.forceMediaAbove &&
        data.mediaPreset !== 'none'
          ? ['mediaPosition']
          : []),
      ];
    default:
      return [];
  }
};

export const getItemFields = (variation, data = {}) => {
  const tags = ['showTags', ...(data.showTags ? ['tagsLimit'] : [])];
  if (variation === 'default') {
    return [
      'labeled',
      ...(data.labeled ? ['groupBy', 'collapsible'] : []),
      ...tags,
    ];
  }
  if (variation !== 'card' || data.cardVariant === 'icon') return [];

  // Only post and list cards render the optional action in the design system.
  return [
    ...tags,
    ...(['post', 'list'].includes(data.cardVariant) ? ['showCardAction'] : []),
  ];
};
