import messages from './messages';
import { getAppearanceFields, getItemFields } from './getAppearanceFields';
import { getListingVariation } from './getListingVariation';
import { getGridColumnCount, getGridListingMaxPerRow } from './gridRules';

const DEFAULT_HEADLINE_LEVELS = [
  ['h2', 'h2'],
  ['h3', 'h3'],
];

export const ListingBlockSchema = ({
  data = {},
  intl,
  gridColumns: gridColumnsProp,
}) => {
  const variation = getListingVariation(data);
  const gridColumns = getGridColumnCount(gridColumnsProp);
  const isInGrid = Boolean(gridColumns);
  const maxPerRow = getGridListingMaxPerRow({
    variation,
    cardSize: data.cardSize,
    gridColumns,
  });
  const isCard = variation === 'card';
  const forceMediaAbove = variation === 'default' && gridColumns > 2;
  const appearanceFields = getAppearanceFields(variation, data, {
    maxPerRow,
    forceMediaAbove,
  });
  const itemFields = getItemFields(variation, data);

  return {
    title: intl.formatMessage(messages.listing),
    fieldsets: [
      {
        id: 'default',
        title: intl.formatMessage(messages.content),
        fields: ['headline', ...(data.headline?.trim() ? ['headlineTag'] : [])],
      },
      {
        id: 'content',
        title: intl.formatMessage(messages.resultsSettings),
        fields: ['querystring'],
      },
      {
        id: 'appearance',
        title: intl.formatMessage(messages.appearance),
        fields: appearanceFields,
      },
      {
        id: 'details',
        title: intl.formatMessage(messages.itemDetails),
        fields: itemFields,
      },
    ].filter(({ fields }) => fields.length > 0),
    properties: {
      headline: {
        title: intl.formatMessage(messages.headline),
      },
      headlineTag: {
        title: intl.formatMessage(messages.headlineTag),
        choices: DEFAULT_HEADLINE_LEVELS,
        default: 'h2',
        noValueOption: false,
      },
      querystring: {
        title: intl.formatMessage(messages.query),
        widget: 'listing_querystring',
        isFileListing: variation === 'file',
      },
      horizontal: {
        title: intl.formatMessage(messages.horizontal),
        type: 'boolean',
        default: false,
      },
      labeled: {
        title: intl.formatMessage(messages.labeled),
        type: 'boolean',
        default: false,
      },
      collapsible: {
        title: intl.formatMessage(messages.collapsible),
        type: 'boolean',
        default: true,
      },
      mediaPreset: {
        title: intl.formatMessage(messages.mediaPreset),
        choices:
          variation === 'link'
            ? [
                ['icons', intl.formatMessage(messages.mediaPresetIcons)],
                ['none', intl.formatMessage(messages.mediaPresetNone)],
              ]
            : [
                ['mixed', intl.formatMessage(messages.mediaPresetMixed)],
                ['images', intl.formatMessage(messages.mediaPresetImages)],
                ['icons', intl.formatMessage(messages.mediaPresetIcons)],
                ['none', intl.formatMessage(messages.mediaPresetNone)],
              ],
        default: variation === 'link' ? 'none' : 'mixed',
      },
      mediaPosition: {
        title: intl.formatMessage(messages.mediaPosition),
        description: intl.formatMessage(
          forceMediaAbove
            ? messages.mediaPositionGridDescription
            : messages.mediaPositionDescription,
        ),
        choices: forceMediaAbove
          ? [['above', intl.formatMessage(messages.mediaPositionAbove)]]
          : [
              ['left', intl.formatMessage(messages.mediaPositionLeft)],
              ['above', intl.formatMessage(messages.mediaPositionAbove)],
            ],
        default: forceMediaAbove ? 'above' : 'left',
        noValueOption: false,
      },
      groupBy: {
        title: intl.formatMessage(messages.groupBy),
        choices: [
          ['subject', intl.formatMessage(messages.groupBySubject)],
          ['portal_type', intl.formatMessage(messages.groupByPortalType)],
        ],
        default: 'subject',
        noValueOption: false,
      },
      numbered: {
        title: intl.formatMessage(messages.numbered),
        type: 'boolean',
        default: false,
      },
      invert: {
        title: intl.formatMessage(messages.invert),
        type: 'boolean',
        default: false,
      },
      perRow: {
        title: intl.formatMessage(
          isCard ? messages.perRow : messages.itemsPerRow,
        ),
        type: 'number',
        default: isCard ? 3 : maxPerRow ?? 3,
        minimum: 1,
        ...(!isCard && maxPerRow ? { maximum: maxPerRow } : {}),
        description: isInGrid
          ? isCard
            ? intl.formatMessage(messages.cardPerRowGridDescription, {
                maximum: maxPerRow,
              })
            : intl.formatMessage(messages.perRowGridDescription)
          : undefined,
      },
      cardImageLayout: {
        title: intl.formatMessage(messages.cardImageLayout),
        description: intl.formatMessage(messages.cardImageLayoutHint),
        choices: [
          ['contained', intl.formatMessage(messages.imageContained)],
          ['justified', intl.formatMessage(messages.imageJustified)],
        ],
        default: 'contained',
        noValueOption: false,
      },
      cardVariant: {
        title: intl.formatMessage(messages.cardVariant),
        choices: [
          ['news', intl.formatMessage(messages.news)],
          ['post', intl.formatMessage(messages.post)],
          ['list', intl.formatMessage(messages.list)],
          ['icon', intl.formatMessage(messages.icon)],
        ],
        default: 'news',
        noValueOption: false,
      },
      cardSize: {
        title: intl.formatMessage(messages.cardSize),
        choices: [
          ['small', intl.formatMessage(messages.small)],
          ['large', intl.formatMessage(messages.large)],
        ],
        default: 'small',
        noValueOption: false,
      },
      showCardAction: {
        title: intl.formatMessage(messages.showCardAction),
        type: 'boolean',
        default: true,
      },
      showTags: {
        title: intl.formatMessage(messages.showTags),
        type: 'boolean',
        default: false,
      },
      tagsLimit: {
        title: intl.formatMessage(messages.tagsLimit),
        choices: [
          ['1', '1'],
          ['2', '2'],
          ['3', '3'],
        ],
        default: '3',
        noValueOption: false,
      },
    },
    required: [],
  };
};

export default ListingBlockSchema;
