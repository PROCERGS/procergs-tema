import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LegacyGovrsHeader } from './Header';

let mockState;

jest.mock(
  'react-redux',
  () => ({
    useDispatch: () => jest.fn(),
    useSelector: (selector) => selector(mockState),
    shallowEqual: jest.fn(),
  }),
  { virtual: true },
);
jest.mock(
  'react-router-dom',
  () => ({
    useHistory: () => ({ push: jest.fn() }),
    useLocation: () => ({ pathname: '/' }),
  }),
  { virtual: true },
);
jest.mock(
  'react-intl',
  () => ({
    useIntl: () => ({ formatMessage: (message) => message.defaultMessage }),
  }),
  { virtual: true },
);
jest.mock(
  '@procergs/react-govrs-ds',
  () => ({
    Header: ({ logo }) => logo || null,
    MenuHamburger: () => null,
  }),
  { virtual: true },
);
jest.mock('@plone/volto/registry', () => ({ settings: { navDepth: 2 } }), {
  virtual: true,
});
jest.mock(
  '@plone/volto/actions/navigation/navigation',
  () => ({ getNavigation: jest.fn() }),
  { virtual: true },
);
jest.mock(
  '@plone/volto/helpers/Utils/Utils',
  () => ({ hasApiExpander: jest.fn() }),
  { virtual: true },
);
jest.mock('@plone/volto/helpers/Url/Url', () => ({
  ...jest.requireActual('../../../testing/mocks/ploneVoltoUrl'),
  getBaseUrl: (url) => url,
  getView: () => 'view',
}));
jest.mock('../GlobalBlocksRegion', () => () => null);
jest.mock(
  './QuickLinksHeader',
  () =>
    ({ logo, showLogo }) =>
      showLogo ? logo : null,
);
jest.mock('./SecretariatHeader', () => ({
  __esModule: true,
  default: ({ logo, showLogo }) => (showLogo ? logo : null),
  getSecretariatMenuItems: (items) => items,
}));

beforeEach(() => {
  mockState = {
    userSession: {},
    navigation: { items: [] },
    content: {},
    navroot: {},
    site: { data: {} },
  };
});

it.each(['default', 'default2', 'secretariat', 'quickLinks'])(
  'uses the default image in the %s header',
  (variation) => {
    const html = renderToStaticMarkup(
      <LegacyGovrsHeader pathname="/" variation={variation} />,
    );
    expect(html).toContain('src="/brasao-rs.png"');
  },
);

it('preserves the configured logo and the option to hide it', () => {
  mockState.site.data['plone.site_logo'] = '/site-logo.png';
  const header = (showLogo) =>
    renderToStaticMarkup(
      <LegacyGovrsHeader pathname="/" showLogo={showLogo} />,
    );

  expect(header(true)).toContain('src="/site-logo.png"');
  expect(header(true)).not.toContain('src="/brasao-rs.png"');
  expect(header(false)).not.toContain('<img');
});
