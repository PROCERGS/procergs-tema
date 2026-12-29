import configureContactForm from './contactForm';

jest.mock(
  '@plone/volto/components/theme/ContactForm/ContactForm',
  () => () => null,
  { virtual: true },
);
jest.mock('react-router-dom', () => ({ Redirect: () => null }), {
  virtual: true,
});

describe('contact form non-content route', () => {
  let config;

  beforeEach(() => {
    config = {
      settings: {
        nonContentRoutes: ['/contact-form', '/edit'],
        nonContentRoutesPublic: ['/contact-form'],
      },
      addonRoutes: [],
    };
    configureContactForm(config);
  });

  it.each(['/fale-conosco', '/fale-conosco/'])(
    'treats %s as a public non-content route at the site root',
    (pathname) => {
      const route = config.settings.nonContentRoutes.find((item) =>
        (item.test ? item : new RegExp(`${item}$`)).test(pathname),
      );

      expect(route).toBeDefined();
      expect(pathname.replace(route, '')).toBe('');
      expect(config.settings.nonContentRoutesPublic).toContain(route);
    },
  );

  it('preserves existing non-content and public routes', () => {
    expect(config.settings.nonContentRoutes).toEqual(
      expect.arrayContaining(['/contact-form', '/edit']),
    );
    expect(config.settings.nonContentRoutesPublic).toContain('/contact-form');
    expect(config.settings.nonContentRoutesPublic).not.toContain('/edit');
  });
});
