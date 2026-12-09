import config from '@plone/volto/registry';
import toMetadataImageURL from './toMetadataImageURL';

jest.mock(
  '@plone/volto/registry',
  () => ({
    settings: {
      apiPath: 'http://localhost:3000/api',
      internalApiPath: 'http://backend:8080/Plone',
      publicURL: 'http://localhost:3000',
    },
  }),
  { virtual: true },
);

beforeEach(() => {
  config.settings.apiPath = 'http://localhost:3000/api';
  config.settings.internalApiPath = 'http://backend:8080/Plone';
  config.settings.publicURL = 'http://localhost:3000';
});

describe('toMetadataImageURL', () => {
  it('maps configured backend URLs to the public frontend', () => {
    expect(
      toMetadataImageURL(
        'http://backend:8080/Plone/news/@@images/image?size=large#image',
      ),
    ).toBe('http://localhost:3000/news/@@images/image?size=large#image');
    expect(toMetadataImageURL('http://localhost:3000/api/news/image.png')).toBe(
      'http://localhost:3000/news/image.png',
    );
    expect(toMetadataImageURL('/procergs-logo.svg')).toBe(
      'http://localhost:3000/procergs-logo.svg',
    );
  });

  it('preserves external origins, including different ports and protocol-relative URLs', () => {
    expect(toMetadataImageURL('https://cdn.example.com/site-image.jpg')).toBe(
      'https://cdn.example.com/site-image.jpg',
    );
    expect(toMetadataImageURL('//cdn.example.com/site-image.jpg')).toBe(
      'http://cdn.example.com/site-image.jpg',
    );
    expect(toMetadataImageURL('http://localhost:8443/site-image.jpg')).toBe(
      'http://localhost:8443/site-image.jpg',
    );
    expect(toMetadataImageURL('http://localhost:30001/site-image.jpg')).toBe(
      'http://localhost:30001/site-image.jpg',
    );
  });

  it('does not strip partial API path matches', () => {
    expect(toMetadataImageURL('http://localhost:3000/api-news/image.png')).toBe(
      'http://localhost:3000/api-news/image.png',
    );
    expect(toMetadataImageURL('http://backend:8080/PloneExtra/image.png')).toBe(
      'http://backend:8080/PloneExtra/image.png',
    );
  });

  it('preserves the public path prefix without duplicating it', () => {
    config.settings.publicURL = 'https://site.example/subsite';
    config.settings.apiPath = 'https://site.example';
    expect(toMetadataImageURL('/logo.png')).toBe(
      'https://site.example/subsite/logo.png',
    );
    expect(toMetadataImageURL('https://site.example/subsite/logo.png')).toBe(
      'https://site.example/subsite/logo.png',
    );
  });
});
