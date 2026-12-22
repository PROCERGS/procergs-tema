import cx from 'classnames';
import { getListingVariation } from './getListingVariation';
import { getGridListingMaxPerRow } from './gridRules';

export const getListVariantProps = (data = {}, gridColumns) => {
  const variation = getListingVariation(data);

  switch (variation) {
    case 'file':
      return { variant: 'file' };
    case 'link':
      return {
        variant: 'link',
        mediaPreset: data.mediaPreset || 'none',
        numbered: Boolean(data.numbered),
        invert: Boolean(data.invert),
      };
    case 'card': {
      const maxPerRow = getGridListingMaxPerRow({
        variation,
        cardSize: data.cardSize,
        gridColumns,
      });
      const perRow = data.perRow ?? 3;
      return {
        variant: 'card',
        perRow: maxPerRow
          ? Math.min(Math.max(1, Math.floor(Number(perRow) || 3)), maxPerRow)
          : perRow,
        overflow: data.cardOverflow === 'scroll' ? 'scroll' : 'wrap',
      };
    }
    case 'default':
    default: {
      const horizontal = Boolean(data.horizontal);

      return {
        variant: 'default',
        horizontal,
        ...(horizontal ? { perRow: data.perRow ?? 3 } : {}),
        labeled: Boolean(data.labeled),
        collapsible: Boolean(data.labeled) && data.collapsible !== false,
        mediaPreset: data.mediaPreset || 'mixed',
        showTags: Boolean(data.showTags),
        mediaPosition: horizontal
          ? 'above'
          : data.mediaPosition === 'above'
            ? 'above'
            : 'left',
      };
    }
  }
};

export const getListClassName = (data, listProps, clickable) =>
  cx('govrs-listing-block__list', {
    'govrs-listing-block__list--justified':
      listProps.variant === 'card' && data.cardImageLayout === 'justified',
    'govrs-listing-block__list--media-left': listProps.mediaPosition === 'left',
    'govrs-listing-block__list--show-tags':
      listProps.variant === 'default' && Boolean(data.showTags),
    'govrs-listing-block__list--clickable': clickable,
  });
