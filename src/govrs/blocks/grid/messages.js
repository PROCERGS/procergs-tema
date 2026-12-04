import { defineMessages } from 'react-intl';

const messages = defineMessages({
  addBlock: {
    id: 'procergs.grid.addBlock',
    defaultMessage: 'Adicionar um bloco',
  },
  removeColumn: {
    id: 'Remove element {index}',
    defaultMessage: 'Remover elemento {index}',
  },
  grid: { id: 'Grid', defaultMessage: 'Grid' },
  content: { id: 'Content', defaultMessage: 'Content' },
  dividers: { id: 'procergs.grid.dividers', defaultMessage: 'Dividers' },
  title: { id: 'Title', defaultMessage: 'Title' },
  verticalDividers: {
    id: 'procergs.grid.verticalDividers',
    defaultMessage: 'Separate blocks with a vertical divider',
  },
  dividerVariant: {
    id: 'procergs.grid.dividerVariant',
    defaultMessage: 'Divider style',
  },
  dividerThickness: {
    id: 'procergs.grid.dividerThickness',
    defaultMessage: 'Divider thickness',
  },
  defaultVariant: { id: 'Default', defaultMessage: 'Default' },
  dashedVariant: { id: 'Dashed', defaultMessage: 'Dashed' },
});

export default messages;
