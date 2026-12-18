import { refreshSocialProfiles } from './refreshSocialProfiles';
import Consentimento from '../govrs/components/Consentimento/Consentimento';
import LogoutAlert from '../govrs/components/Alerts/LogoutAlert';
import GoogleAnalytics from '../govrs/components/GoogleAnalytics';
import { relativeBlockUrls } from './blockUrls';
import favicon from '../../public/favicon.ico';

const configureSettings = (config) => {
  config.settings.procergsFavicon = favicon;
  config.settings.contentMetadataTagsFallbackImage = '/brasao-rs.png';
  config.settings.storeExtenders.push((stack) => [
    relativeBlockUrls,
    refreshSocialProfiles,
    ...stack,
  ]);
  config.settings.navDepth = 2;
  config.settings.appExtras = [
    ...(config.settings.appExtras || []),
    { match: '', component: LogoutAlert },
    { match: '', component: GoogleAnalytics },
  ];

  const apiExpanders = (config.settings.apiExpanders || []).map((expander) => ({
    ...expander,
    ...(Array.isArray(expander.GET_CONTENT)
      ? {
          GET_CONTENT: expander.GET_CONTENT.filter(
            (component) => component !== 'actions',
          ),
        }
      : {}),
  }));

  config.settings.apiExpanders = [
    ...apiExpanders,
    {
      match: '',
      GET_CONTENT: ['inherit'],
      querystring: {
        'expand.inherit.behaviors':
          'procergs.sitebase.header,voltolighttheme.header',
      },
    },
  ];

  config.settings.procergsFooter = {
    navigationLabel: 'Rodapé principal',
    asidePosition: 'after',
    socialLinks: {},
    license: '/termos',
    children: null,
  };

  config.settings.procergsConsentimento = {
    privacyPolicyUrl: '/politica-de-privacidade',
    siglaSistema: 'PLONE',
    siglaSite: 'www',
    versao: 1,
  };

  config.settings.appExtras = [
    ...(config.settings.appExtras || []),
    { match: '', component: Consentimento },
  ];

  config.settings.procergsSection = {
    maxLength: 50,
    allowedBlocks: [
      'slate',
      'image',
      'teaser',
      'listing',
      'banner',
      'carousel',
      'maps',
      'accordion',
      'slateTable',
      'gridBlock',
      'procergsSection',
      'procergsButton',
    ],
  };

  return config;
};

export default configureSettings;
