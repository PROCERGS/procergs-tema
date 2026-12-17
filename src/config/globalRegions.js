import layoutSVG from '@plone/volto/icons/grid-block.svg';
import stateBarSVG from '@plone/volto/icons/row-before.svg';
import accessibilitySVG from '@plone/volto/icons/accessibility.svg';
import BlockSettingsSchema from '@plone/volto/components/manage/Blocks/Block/Schema';
import { configureGlobalRegions } from 'volto-global-regions';
import GlobalRegionBlockChooser from '../govrs/components/GlobalRegionBlockChooser';
import { ProcergsGlobalHeaderBlock } from '../govrs/components/Header/Header';
import HeaderBlockEdit from '../govrs/blocks/globalHeader/Edit';
import HeaderBlockSchema from '../govrs/blocks/globalHeader/schema';
import { ProcergsGlobalStateBarBlock } from '../govrs/components/Header/StateBar';
import StateBarBlockEdit from '../govrs/blocks/globalStateBar/Edit';
import StateBarBlockSchema from '../govrs/blocks/globalStateBar/schema';
import { ProcergsGlobalAccessibilityBarBlock } from '../govrs/components/Header/AccessibilityBar';
import AccessibilityBarBlockEdit from '../govrs/blocks/globalAccessibility/Edit';
import AccessibilityBarBlockSchema from '../govrs/blocks/globalAccessibility/schema';
import { ProcergsGlobalFooterBlock } from '../govrs/components/Footer/Footer';
import FooterBlockEdit from '../govrs/blocks/globalFooter/Edit';
import FooterBlockSchema from '../govrs/blocks/globalFooter/schema';
import {
  TermsOfUseEdit,
  TermsOfUseView,
} from '../govrs/blocks/globalTermsOfUse/TermsOfUse';
import { ProcergsGlobalBreadcrumbsBlock } from '../govrs/components/Breadcrumbs/Breadcrumbs';
import BreadcrumbsBlockEdit from '../govrs/blocks/globalBreadcrumbs/Edit';
import BreadcrumbsBlockSchema from '../govrs/blocks/globalBreadcrumbs/schema';
import {
  ACCESSIBILITY_BAR_BLOCK_TYPE,
  BREADCRUMBS_BLOCK_TYPE,
  createDefaultFooterRegion,
  createDefaultHeaderRegion,
  FOOTER_BLOCK_TYPE,
  HEADER_BLOCK_TYPE,
  STATE_BAR_BLOCK_TYPE,
  TERMS_OF_USE_BLOCK_TYPE,
} from './globalRegionDefaults';

export {
  ACCESSIBILITY_BAR_BLOCK_TYPE,
  BREADCRUMBS_BLOCK_TYPE,
  createDefaultFooterRegion,
  createDefaultHeaderRegion,
  FOOTER_BLOCK_TYPE,
  HEADER_BLOCK_TYPE,
  STATE_BAR_BLOCK_TYPE,
} from './globalRegionDefaults';

const configureGlobalRegionBlocks = (config) => {
  config.blocks.blocksConfig[HEADER_BLOCK_TYPE] = {
    id: HEADER_BLOCK_TYPE,
    title: 'Cabeçalho GovRS',
    icon: layoutSVG,
    group: 'common',
    view: ProcergsGlobalHeaderBlock,
    edit: HeaderBlockEdit,
    schema: BlockSettingsSchema,
    blockSchema: HeaderBlockSchema,
    restricted: true,
    mostUsed: false,
    sidebarTab: 0,
    blockHasValue: () => true,
  };

  config.blocks.blocksConfig[STATE_BAR_BLOCK_TYPE] = {
    id: STATE_BAR_BLOCK_TYPE,
    title: 'GovRS state bar',
    icon: stateBarSVG,
    group: 'common',
    view: ProcergsGlobalStateBarBlock,
    edit: StateBarBlockEdit,
    schema: BlockSettingsSchema,
    blockSchema: StateBarBlockSchema,
    restricted: true,
    mostUsed: false,
    sidebarTab: 0,
    blockHasValue: () => true,
  };

  config.blocks.blocksConfig[ACCESSIBILITY_BAR_BLOCK_TYPE] = {
    id: ACCESSIBILITY_BAR_BLOCK_TYPE,
    title: 'Barra de Acessibilidade',
    icon: accessibilitySVG,
    group: 'common',
    view: ProcergsGlobalAccessibilityBarBlock,
    edit: AccessibilityBarBlockEdit,
    schema: BlockSettingsSchema,
    blockSchema: AccessibilityBarBlockSchema,
    restricted: true,
    mostUsed: false,
    sidebarTab: 0,
    blockHasValue: () => true,
  };

  config.blocks.blocksConfig[FOOTER_BLOCK_TYPE] = {
    id: FOOTER_BLOCK_TYPE,
    title: 'Rodapé GovRS',
    icon: layoutSVG,
    group: 'common',
    view: ProcergsGlobalFooterBlock,
    edit: FooterBlockEdit,
    schema: BlockSettingsSchema,
    blockSchema: FooterBlockSchema,
    restricted: true,
    mostUsed: false,
    sidebarTab: 0,
    blockHasValue: () => true,
  };

  config.blocks.blocksConfig[BREADCRUMBS_BLOCK_TYPE] = {
    id: BREADCRUMBS_BLOCK_TYPE,
    title: 'GovRS breadcrumbs',
    icon: layoutSVG,
    group: 'common',
    view: ProcergsGlobalBreadcrumbsBlock,
    edit: BreadcrumbsBlockEdit,
    schema: BlockSettingsSchema,
    blockSchema: BreadcrumbsBlockSchema,
    restricted: true,
    mostUsed: false,
    sidebarTab: 0,
    blockHasValue: () => true,
  };

  const regionBlocksConfig = {
    ...config.blocks.blocksConfig,
    [config.settings.defaultBlockType]: {
      ...config.blocks.blocksConfig[config.settings.defaultBlockType],
      edit: GlobalRegionBlockChooser,
      isPlaceholder: true,
    },
  };

  [
    STATE_BAR_BLOCK_TYPE,
    ACCESSIBILITY_BAR_BLOCK_TYPE,
    HEADER_BLOCK_TYPE,
    BREADCRUMBS_BLOCK_TYPE,
    FOOTER_BLOCK_TYPE,
  ].forEach((type) => {
    regionBlocksConfig[type] = {
      ...regionBlocksConfig[type],
      unique: true,
    };
  });

  configureGlobalRegions(config, {
    activeRegion: 'header',
    fieldName: 'global_regions',
    fetchPath: '/?expand=actions',
    savePath: '/',
    regions: {
      header: {
        title: 'Cabeçalho global',
        blocksConfig: regionBlocksConfig,
        allowedBlocks: [
          STATE_BAR_BLOCK_TYPE,
          ACCESSIBILITY_BAR_BLOCK_TYPE,
          HEADER_BLOCK_TYPE,
          BREADCRUMBS_BLOCK_TYPE,
        ],
        maxLength: 4,
        createDefault: createDefaultHeaderRegion,
      },
      footer: {
        title: 'Rodapé global',
        blocksConfig: {
          ...regionBlocksConfig,
          [TERMS_OF_USE_BLOCK_TYPE]: {
            id: TERMS_OF_USE_BLOCK_TYPE,
            title: 'Termos de uso',
            icon: layoutSVG,
            group: 'common',
            view: TermsOfUseView,
            edit: TermsOfUseEdit,
            sidebarTab: 0,
            unique: true,
            blockHasValue: () => true,
          },
        },
        allowedBlocks: [FOOTER_BLOCK_TYPE, TERMS_OF_USE_BLOCK_TYPE],
        maxLength: 2,
        createDefault: createDefaultFooterRegion,
      },
    },
  });
  return config;
};

export default configureGlobalRegionBlocks;
