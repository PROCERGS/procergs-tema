import cloneDeep from 'lodash/cloneDeep';
import { getListingVariation } from '../../../../govrs/blocks/listing/getListingVariation';
import { getGridListingMaxPerRow } from '../../../../govrs/blocks/listing/gridRules';

// Resolved by Volto's customization webpack alias.
/* eslint-disable import/no-unresolved */
import {
  blockHasValue,
  deleteBlock as originalDeleteBlock,
  findContainer,
  getBlocksFieldname,
  getBlocksHierarchy as originalGetBlocksHierarchy,
  getBlocksLayoutFieldname,
} from '@plone/volto-original/helpers/Blocks/Blocks';

export * from '@plone/volto-original/helpers/Blocks/Blocks';
/* eslint-enable import/no-unresolved */

const restoreLegacyCardRows = (container, previousMax, nextMax) => {
  let blocks = container.blocks;
  for (const id of container.blocks_layout?.items || []) {
    const block = blocks?.[id];
    let updated = block;
    if (block?.['@type'] === 'procergsSection') {
      updated = restoreLegacyCardRows(block, previousMax, nextMax);
    } else if (
      block?.['@type'] === 'listing' &&
      getListingVariation(block) === 'card' &&
      [1, previousMax].includes(Number(block.perRow)) &&
      block.cardSize !== 'large' &&
      !block.cardPerRowExplicit
    ) {
      updated = { ...block, perRow: nextMax };
    }
    if (updated !== block) {
      if (blocks === container.blocks) blocks = { ...blocks };
      blocks[id] = updated;
    }
  }
  return blocks === container.blocks ? container : { ...container, blocks };
};

export function deleteBlock(formData, blockId, intl) {
  const result = originalDeleteBlock(formData, blockId, intl);
  // Volto returns addBlock's [id, formData] tuple when deleting the last block.
  const updated = Array.isArray(result) ? result[1] : result;
  if (formData['@type'] !== 'gridBlock') return updated;

  const previousColumns = formData.blocks_layout?.items?.length;
  const nextColumns = updated.blocks_layout?.items?.length;
  if (previousColumns !== nextColumns + 1 || ![1, 2].includes(nextColumns)) {
    return updated;
  }

  const previousMax = getGridListingMaxPerRow({
    variation: 'card',
    gridColumns: previousColumns,
  });
  const nextMax = getGridListingMaxPerRow({
    variation: 'card',
    gridColumns: nextColumns,
  });
  return restoreLegacyCardRows(updated, previousMax, nextMax);
}

export function getBlocksHierarchy(formData, blocksConfig) {
  const items = originalGetBlocksHierarchy(formData);
  return blocksConfig
    ? items?.filter(
        ({ data }) =>
          !blocksConfig[data?.['@type']]?.isPlaceholder || blockHasValue(data),
      )
    : items;
}

const moveInArray = (items, from, to) => {
  const result = [...items];
  const [item] = result.splice(from, 1);
  result.splice(to, 0, item);
  return result;
};

const insertInArray = (items, item, position) => {
  const result = [...items];
  result.splice(position, 0, item);
  return result;
};

const removeFromArray = (items, position) => [
  ...items.slice(0, position),
  ...items.slice(position + 1),
];

const resolveContainer = (formData, parentId) =>
  parentId ? findContainer(formData, { containerId: parentId }) : formData;

/**
 * Move a block between arbitrary levels of nested Group/Grid containers.
 *
 * Volto's implementation resolves destination containers recursively, but
 * reads source containers directly from the page's top-level `blocks`. That
 * fails as soon as the source parent is itself nested.
 */
export function moveBlockEnhanced(formData, { source, destination }) {
  const clonedFormData = cloneDeep(formData);
  const sourceContainer = resolveContainer(clonedFormData, source.parent);
  const destinationContainer = resolveContainer(
    clonedFormData,
    destination.parent,
  );

  if (!sourceContainer || !destinationContainer) return clonedFormData;

  const sourceBlocksFieldname = getBlocksFieldname(sourceContainer);
  const sourceLayoutFieldname = getBlocksLayoutFieldname(sourceContainer);
  const destinationBlocksFieldname = getBlocksFieldname(destinationContainer);
  const destinationLayoutFieldname =
    getBlocksLayoutFieldname(destinationContainer);

  if (
    !sourceBlocksFieldname ||
    !sourceLayoutFieldname ||
    !destinationBlocksFieldname ||
    !destinationLayoutFieldname
  ) {
    return clonedFormData;
  }

  if (sourceContainer === destinationContainer) {
    sourceContainer[sourceLayoutFieldname].items = moveInArray(
      sourceContainer[sourceLayoutFieldname].items,
      source.position,
      destination.position,
    );
    return clonedFormData;
  }

  const block = sourceContainer[sourceBlocksFieldname][source.id];
  if (!block) return clonedFormData;

  destinationContainer[destinationBlocksFieldname][source.id] = block;
  destinationContainer[destinationLayoutFieldname].items = insertInArray(
    destinationContainer[destinationLayoutFieldname].items,
    source.id,
    destination.position,
  );

  delete sourceContainer[sourceBlocksFieldname][source.id];
  sourceContainer[sourceLayoutFieldname].items = removeFromArray(
    sourceContainer[sourceLayoutFieldname].items,
    source.position,
  );

  return clonedFormData;
}
