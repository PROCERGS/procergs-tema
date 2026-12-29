import React from 'react';
import PropTypes from 'prop-types';
import { useHistory } from 'react-router-dom';
import { List } from '@procergs/react-govrs-ds';
import { getListingVariation } from './getListingVariation';
import { getListClassName, getListVariantProps } from './getListVariantProps';
import { normalizeListItems } from './normalizeListItems';
import {
  getListingItemHrefFromEvent,
  isClickableDefaultListing,
  shouldHandleListingNavigation,
} from './listingItemNavigation';

const ListingVariationTemplate = ({ id, items, isEditMode, ...data }) => {
  const history = useHistory();
  const listingData = { ...data, variation: id };
  const listProps = getListVariantProps(listingData);
  const variation = getListingVariation(listingData);
  const listItems = normalizeListItems(items, listingData, {
    isEditMode,
  });
  const isClickableDefault = isClickableDefaultListing(
    listingData,
    listItems,
    isEditMode,
  );
  const defaultListingStyle =
    variation === 'default' && listProps.horizontal
      ? { '--govrs-list-default-cols': listProps.perRow }
      : undefined;

  const handleListClick = (event) => {
    if (!isClickableDefault || !shouldHandleListingNavigation(event)) {
      return;
    }

    const href = getListingItemHrefFromEvent(
      event,
      listItems,
      Boolean(listingData.labeled),
    );
    if (!href) {
      return;
    }

    event.preventDefault();
    history.push(href);
  };

  return (
    <div
      onClick={handleListClick}
      style={defaultListingStyle}
      role="presentation"
    >
      <List
        {...listProps}
        items={listItems}
        className={getListClassName(listingData, listProps, isClickableDefault)}
      />
    </div>
  );
};

ListingVariationTemplate.propTypes = {
  id: PropTypes.string.isRequired,
  items: PropTypes.array,
  isEditMode: PropTypes.bool,
};

ListingVariationTemplate.defaultProps = {
  items: [],
  isEditMode: false,
};

export default ListingVariationTemplate;
