import React, { createRef } from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';
import { FormattedMessage } from 'react-intl';
import { useHistory } from 'react-router-dom';
import { Dimmer, Loader } from 'semantic-ui-react';
import Slugger from 'github-slugger';
import { List } from '@procergs/react-govrs-ds';
import withQuerystringResults from '@plone/volto/components/manage/Blocks/Listing/withQuerystringResults';
import { normalizeString } from '@plone/volto/helpers/Utils/Utils';
import config from '@plone/volto/registry';
import Pagination from '../../components/Pagination/Pagination';
import {
  getListingVariation,
  isDsListingVariation,
  resolveListingVariationConfig,
} from './getListingVariation';
import { getListVariantProps } from './getListVariantProps';
import { getGridColumnCount } from './gridRules';
import { normalizeListItems } from './normalizeListItems';
import { buildFileListingQuery } from './fileCriteria';
import FileListingEdit from './FileListingEdit';
import {
  getListingItemHrefFromEvent,
  isClickableDefaultListing,
  shouldHandleListingNavigation,
} from './listingItemNavigation';

const Headline = ({ headlineTag = 'h2', id, data, listingItems }) => {
  const Tag = headlineTag;
  const slug = Slugger.slug(normalizeString(data.headline));
  const headlineId = slug || id;

  return (
    <Tag
      id={headlineId}
      className={cx('govrs-listing-block__headline', 'headline', {
        emptyListing: !(listingItems?.length > 0),
      })}
    >
      {data.headline}
    </Tag>
  );
};

Headline.propTypes = {
  headlineTag: PropTypes.string,
  id: PropTypes.string,
  data: PropTypes.object,
  listingItems: PropTypes.array,
};

const ListingBlockBody = withQuerystringResults((props) => {
  const {
    data: queryData = {},
    displayData,
    id,
    isEditMode,
    onFileTitleChange,
    onFileTitleFocus,
    listingItems,
    totalPages,
    onPaginationChange,
    currentPage,
    total,
    batch_size,
    isFolderContentsListing,
    hasLoaded,
    variation: variationProp,
    gridColumns,
  } = props;

  const data = displayData || queryData;
  const listingRef = createRef();
  const variationId = getListingVariation(data);
  const useDsList = isDsListingVariation(variationId);
  const variationConfig = resolveListingVariationConfig(
    data,
    variationProp,
    config.blocks?.blocksConfig?.listing?.variations,
  );
  const gridColumnCount = getGridColumnCount(gridColumns);
  const listProps = getListVariantProps(data, gridColumnCount);
  const itemsPerRow =
    variationId === 'card' ||
    (variationId === 'default' && listProps.horizontal)
      ? Number(listProps.perRow) || 3
      : null;
  const ListingBodyTemplate = variationConfig?.template;
  const NoResults =
    variationConfig?.noResultsComponent ||
    config.blocks?.blocksConfig?.listing?.noResultsComponent;
  const history = useHistory();
  const items = normalizeListItems(listingItems, data, {
    isEditMode,
  });
  const HeadlineTag = data.headlineTag || 'h2';
  const hasItems = items.length > 0;
  const isClickableDefault = isClickableDefaultListing(data, items, isEditMode);
  const defaultListingStyle =
    variationId === 'default' && listProps.horizontal
      ? { '--govrs-list-default-cols': listProps.perRow }
      : undefined;

  const handleListClick = (event) => {
    if (!isClickableDefault || !shouldHandleListingNavigation(event)) {
      return;
    }

    const href = getListingItemHrefFromEvent(
      event,
      items,
      Boolean(data.labeled),
    );
    if (!href) {
      return;
    }

    event.preventDefault();
    history.push(href);
  };

  let listContent = null;
  if (hasItems) {
    if (variationId === 'file' && isEditMode) {
      listContent = (
        <FileListingEdit
          items={items}
          onTitleChange={onFileTitleChange}
          onTitleFocus={onFileTitleFocus}
        />
      );
    } else if (useDsList) {
      listContent = (
        <List
          {...listProps}
          items={items}
          className={cx('govrs-listing-block__list', {
            'govrs-listing-block__list--media-left':
              listProps.mediaPosition === 'left',
            'govrs-listing-block__list--show-tags':
              variationId === 'default' && Boolean(data.showTags),
            'govrs-listing-block__list--clickable': isClickableDefault,
          })}
        />
      );
    } else if (ListingBodyTemplate) {
      listContent = (
        <ListingBodyTemplate
          items={listingItems}
          isEditMode={isEditMode}
          {...data}
          {...variationConfig}
        />
      );
    }
  }

  const emptyMessage =
    hasLoaded &&
    (NoResults ? (
      <NoResults isEditMode={isEditMode} {...data} />
    ) : (
      <FormattedMessage
        id="No results found."
        defaultMessage="No results found."
      />
    ));

  return (
    <div
      className={cx(
        'govrs-listing-block',
        `govrs-listing-block--${variationId}`,
        gridColumnCount && 'govrs-listing-block--in-grid',
        gridColumnCount &&
          `govrs-listing-block--grid-columns-${gridColumnCount}`,
        itemsPerRow && `govrs-listing-block--items-per-row-${itemsPerRow}`,
      )}
      style={defaultListingStyle}
    >
      {data.headline && (
        <Headline
          headlineTag={HeadlineTag}
          id={id}
          listingItems={listingItems}
          data={data}
        />
      )}
      {listContent ? (
        <div ref={listingRef} onClick={handleListClick} role="presentation">
          {listContent}
          <Pagination
            page={currentPage}
            pageSize={batch_size}
            totalItems={
              total || (totalPages > 0 ? totalPages * (batch_size || 1) : 0)
            }
            onPageChange={(page) => {
              if (!isEditMode) {
                listingRef.current?.scrollIntoView({ behavior: 'smooth' });
              }
              onPaginationChange(null, { activePage: page });
            }}
            className="govrs-listing-block__pagination"
          />
        </div>
      ) : isEditMode ? (
        <div
          className="govrs-listing-block__empty listing message"
          ref={listingRef}
        >
          {isFolderContentsListing && (
            <FormattedMessage
              id="No items found in this container."
              defaultMessage="No items found in this container."
            />
          )}
          {emptyMessage}
          <Dimmer active={!hasLoaded} inverted>
            <Loader indeterminate size="small">
              <FormattedMessage id="loading" defaultMessage="Loading" />
            </Loader>
          </Dimmer>
        </div>
      ) : (
        <div
          className="govrs-listing-block__empty emptyListing"
          ref={listingRef}
        >
          {emptyMessage}
          <Dimmer active={!hasLoaded} inverted>
            <Loader indeterminate size="small">
              <FormattedMessage id="loading" defaultMessage="Loading" />
            </Loader>
          </Dimmer>
        </div>
      )}
    </div>
  );
});

const ListingBlockBodyWithQuery = (props) => (
  <ListingBlockBody
    {...props}
    data={buildFileListingQuery(props.data)}
    displayData={props.data}
  />
);

export default ListingBlockBodyWithQuery;
