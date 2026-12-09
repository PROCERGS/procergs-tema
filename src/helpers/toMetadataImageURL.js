import config from '@plone/volto/registry';

export default function toMetadataImageURL(url) {
  const { publicURL, apiPath, internalApiPath } = config.settings;
  const publicBase = new URL(`${publicURL.replace(/\/+$/, '')}/`);
  const isRelative = !/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url);
  const imageURL = new URL(url, publicBase.origin);
  const publicPrefix = publicBase.pathname.replace(/\/+$/, '');
  const toPublicURL = (path) =>
    new URL(`.${path}${imageURL.search}${imageURL.hash}`, publicBase).href;

  for (const apiPathValue of [internalApiPath, apiPath]) {
    if (!apiPathValue) continue;
    const apiURL = new URL(apiPathValue, publicBase);
    const apiPrefix = apiURL.pathname.replace(/\/+$/, '');
    if (
      imageURL.origin === apiURL.origin &&
      (!apiPrefix ||
        imageURL.pathname === apiPrefix ||
        imageURL.pathname.startsWith(`${apiPrefix}/`))
    ) {
      if (
        !isRelative &&
        !apiPrefix &&
        publicPrefix &&
        imageURL.origin === publicBase.origin &&
        (imageURL.pathname === publicPrefix ||
          imageURL.pathname.startsWith(`${publicPrefix}/`))
      ) {
        return imageURL.href;
      }
      const path = imageURL.pathname.slice(apiPrefix.length) || '/';
      return toPublicURL(path);
    }
  }

  return isRelative ? toPublicURL(imageURL.pathname) : imageURL.href;
}
