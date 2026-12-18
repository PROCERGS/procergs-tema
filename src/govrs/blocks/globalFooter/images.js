import { flattenToAppURL, isInternalURL } from '@plone/volto/helpers/Url/Url';

const imageUrl = (url) =>
  isInternalURL(url) ? `${flattenToAppURL(url)}/@@images/image` : url;

export const footerImages = (data = {}) => {
  let logo;
  if (data.logoMode === 'none') logo = null;
  if (data.logoMode === 'custom') {
    logo = data.logo
      ? { src: imageUrl(data.logo), alt: data.logoAlt || '' }
      : null;
  }
  const images = (data.images ?? [])
    .filter((item) => item.image)
    .map(({ image, title }) => ({
      src: imageUrl(image),
      alt: title || '',
    }));
  return { logo, images };
};
