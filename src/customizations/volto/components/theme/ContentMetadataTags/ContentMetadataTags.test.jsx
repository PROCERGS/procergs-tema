import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import config from '@plone/volto/registry';
import * as urlHelpers from '@plone/volto/helpers/Url/Url';
import configureSettings from '../../../../../config/settings';
import ContentMetadataTags from './ContentMetadataTags';

let mockState;

jest.mock(
  '@plone/volto/registry',
  () => ({
    settings: {
      publicURL: 'https://site.example',
      apiPath: 'https://site.example',
      internalApiPath: 'http://backend:8080/Plone',
      contentMetadataTagsImageField: 'image',
      storeExtenders: [],
    },
  }),
  { virtual: true },
);
jest.mock(
  '../../../../../govrs/components/Consentimento/Consentimento',
  () => () => null,
);
jest.mock(
  '../../../../../govrs/components/Alerts/LogoutAlert',
  () => () => null,
);
jest.mock('../../../../../govrs/components/GoogleAnalytics', () => () => null);
jest.mock('../../../../../config/blockUrls', () => ({
  relativeBlockUrls: jest.fn(),
}));
jest.mock('../../../../../config/refreshSocialProfiles', () => ({
  refreshSocialProfiles: jest.fn(),
}));
jest.mock('../../../../../../public/favicon.ico', () => 'favicon');
jest.mock(
  '@plone/volto/helpers/Helmet/Helmet',
  () =>
    ({ children }) =>
      children,
  { virtual: true },
);
jest.mock(
  '@plone/volto/helpers/Utils/Utils',
  () => ({ hasApiExpander: jest.fn() }),
  { virtual: true },
);
jest.mock(
  '@plone/volto/actions/navroot/navroot',
  () => ({ getNavroot: jest.fn() }),
  { virtual: true },
);
jest.mock(
  'react-redux',
  () => ({
    useDispatch: () => jest.fn(),
    useSelector: (selector) => selector(mockState),
  }),
  { virtual: true },
);

beforeEach(() => {
  config.settings.storeExtenders = [];
  config.settings.apiExpanders = [];
  config.settings.appExtras = [];
  configureSettings(config);
  mockState = {
    router: { location: { pathname: '/article' } },
    navroot: {},
    site: { data: {} },
  };
});

afterEach(() => {
  jest.restoreAllMocks();
});

it('emits the configured fallback image in SSR metadata', () => {
  const html = renderToStaticMarkup(
    <ContentMetadataTags content={{ '@id': '/article', title: 'Article' }} />,
  );

  expect(html).toContain(
    'property="og:image" content="https://site.example/brasao-rs.png"',
  );
});

it('skips a branding image with an unsupported extension in SSR metadata', () => {
  mockState.site.data['plone.site_logo'] = '/site-logo.svg';

  const html = renderToStaticMarkup(
    <ContentMetadataTags content={{ '@id': '/article', title: 'Article' }} />,
  );

  expect(html).toContain(
    'property="og:image" content="https://site.example/brasao-rs.png"',
  );
  expect(html).not.toContain('site-logo.svg');
});

it('preserves an external branding URL with a different port in SSR metadata', () => {
  mockState.site.data['plone.site_logo'] = 'https://site.example:8443/logo.png';
  jest
    .spyOn(urlHelpers, 'flattenToAppURL')
    .mockImplementation((url) => url.replace(config.settings.publicURL, ''));

  const html = renderToStaticMarkup(
    <ContentMetadataTags content={{ '@id': '/article', title: 'Article' }} />,
  );

  expect(html).toContain(
    'property="og:image" content="https://site.example:8443/logo.png"',
  );
});

it('emits a public image URL for a referenced backend image in SSR metadata', () => {
  const html = renderToStaticMarkup(
    <ContentMetadataTags
      content={{
        '@id': '/article',
        title: 'Article',
        preview_image: [
          { '@id': 'http://backend:8080/Plone/photo', '@type': 'Image' },
        ],
      }}
    />,
  );

  expect(html).toContain(
    'property="og:image" content="https://site.example/photo/@@images/image"',
  );
});
