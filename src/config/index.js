import '../theme/_main.scss';
import configureSettings from './settings';
import configureTextBlock from './blocks/text';
import configureMapsBlock from './blocks/maps';
import configureAccordionBlock from './blocks/accordion';
import configureCarouselBlock from './blocks/carousel';
import configureListingBlock from './blocks/listing';
import configureBannerBlock from './blocks/banner';
import configureSlateTableBlock from './blocks/slateTable';
import configureButtonBlock from './blocks/button';
import configureDivisorBlock from './blocks/divisor';
import configureSectionBlock from './blocks/section';
import configureTitleBlock from './blocks/title';
import configureTeaserBlock from './blocks/teaser';
import configureGlobalRegionBlocks from './globalRegions';
import configureColorPalette from './colorPalette';
import configureContactForm from './contactForm';
import configureSearch from './search';
import ColorInputWidget from '../govrs/widgets/ColorInputWidget';
import ColorContrastWidget, {
  BackgroundLightnessWidget,
} from '../govrs/widgets/ColorContrastWidget';
import SocialProfilesStart from '../govrs/widgets/SocialProfilesStart';
import ButtonIconWidget from '../govrs/widgets/ButtonIconWidget';

const applyConfig = (config) => {
  config.widgets.id = {
    ...config.widgets.id,
    procergs_social_bluesky: SocialProfilesStart,
  };
  config.widgets.widget = {
    ...(config.widgets.widget || {}),
    color_input: ColorInputWidget,
    color_contrast: ColorContrastWidget,
    procergs_background_lightness: BackgroundLightnessWidget,
    button_icon: ButtonIconWidget,
  };

  configureSettings(config);
  configureContactForm(config);
  configureSearch(config);
  configureTextBlock(config);
  configureMapsBlock(config);
  configureAccordionBlock(config);
  configureCarouselBlock(config);
  configureListingBlock(config);
  configureBannerBlock(config);
  configureSlateTableBlock(config);
  configureButtonBlock(config);
  configureDivisorBlock(config);
  configureTeaserBlock(config);
  configureSectionBlock(config);
  configureGlobalRegionBlocks(config);
  configureColorPalette(config);

  config.blocks.requiredBlocks = [];

  configureTitleBlock(config);
  return config;
};

export default applyConfig;
