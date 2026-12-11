import resolveContentImage from './resolveContentImage';
import { DEFAULT_API_PATH } from '../testing/mocks/ploneVoltoUrl';

const image = (name) => ({
  download: `/${name}.jpg`,
  height: 1000,
  width: 800,
  scales: {
    large: {
      download: `/${name}-large.jpg`,
      height: 500,
      width: 400,
    },
  },
});

describe('resolveContentImage', () => {
  it('prefers the explicit Open Graph image', () => {
    expect(
      resolveContentImage({
        content: {
          opengraph_image: image('opengraph'),
          image: image('image'),
          preview_image: image('preview'),
        },
      }),
    ).toEqual({
      url: '/opengraph-large.jpg',
      height: 500,
      width: 400,
    });
  });

  it('skips image candidates with unsupported extensions', () => {
    expect(
      resolveContentImage({
        content: {
          opengraph_image: { download: '/opengraph.svg' },
          image: { download: '/image.pdf' },
          preview_image: image('preview'),
        },
        brandingImage: '/site-logo.svg',
        fallbackImage: '/fallback.png',
      }),
    ).toEqual({
      url: '/preview-large.jpg',
      height: 500,
      width: 400,
    });
  });

  it('prefers image over preview_image', () => {
    expect(
      resolveContentImage({
        content: {
          image: image('image'),
          preview_image: image('preview'),
        },
      }).url,
    ).toBe('/image-large.jpg');
  });

  it('falls back to preview_image, branding, and the fixed image', () => {
    expect(
      resolveContentImage({
        content: { preview_image: image('preview') },
        brandingImage: '/site-logo.png',
        fallbackImage: '/procergs-logo.png',
      }).url,
    ).toBe('/preview-large.jpg');

    expect(
      resolveContentImage({
        brandingImage: '/site-logo.png',
        fallbackImage: '/procergs-logo.png',
      }).url,
    ).toBe('/site-logo.png');

    expect(
      resolveContentImage({
        fallbackImage: '/procergs-logo.png',
      }).url,
    ).toBe('/procergs-logo.png');
  });

  it('skips an unsupported branding extension before using the fallback', () => {
    expect(
      resolveContentImage({
        brandingImage: '/site-logo.svg',
        fallbackImage: '/procergs-logo.png',
      }).url,
    ).toBe('/procergs-logo.png');
  });

  it('resolves image content references and skips unusable array entries', () => {
    expect(
      resolveContentImage({
        content: {
          preview_image: [
            {},
            { '@id': `${DEFAULT_API_PATH}/photo`, '@type': 'Image' },
          ],
        },
        fallbackImage: '/fallback.png',
      }),
    ).toEqual({ url: `${DEFAULT_API_PATH}/photo/@@images/image` });
  });

  it('resolves image scales from a referenced catalog item', () => {
    expect(
      resolveContentImage({
        content: {
          preview_image: [
            {
              '@id': `${DEFAULT_API_PATH}/article`,
              image_field: 'preview_image_link',
              image_scales: {
                preview_image_link: [
                  {
                    base_path: `${DEFAULT_API_PATH}/photo`,
                    download: '@@images/image.png',
                    width: 1200,
                    height: 630,
                    scales: {},
                  },
                ],
              },
            },
          ],
        },
      }),
    ).toEqual({
      url: `${DEFAULT_API_PATH}/photo/@@images/image.png`,
      width: 1200,
      height: 630,
    });
  });

  it('uses external image references from the object browser', () => {
    expect(
      resolveContentImage({
        content: {
          preview_image: [{ '@id': 'https://cdn.example.com/image.jpg' }],
        },
      }),
    ).toEqual({ url: 'https://cdn.example.com/image.jpg' });
  });

  it('uses the large scale of an external catalog image without changing its origin', () => {
    expect(
      resolveContentImage({
        content: {
          preview_image: {
            '@id': 'https://images.example.com:8443/article',
            image_field: 'image',
            image_scales: {
              image: [
                {
                  width: 1600,
                  height: 900,
                  scales: {
                    large: {
                      download: '@@images/image-large.png',
                      width: 800,
                      height: 450,
                    },
                  },
                },
              ],
            },
          },
        },
      }),
    ).toEqual({
      url: 'https://images.example.com:8443/article/@@images/image-large.png',
      width: 800,
      height: 450,
    });
  });
});
