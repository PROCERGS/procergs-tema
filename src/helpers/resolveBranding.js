import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';

const inheritedLogoBehaviors = [
  'procergs.sitebase.header',
  'voltolighttheme.header',
];

function resolveUrl(value, flatten = true) {
  const url = typeof value === 'object' ? value?.['@id'] || value?.url : value;

  return url ? (flatten ? flattenToAppURL(url) : url) : null;
}

function normalizePath(path) {
  return path?.replace(/\/+$/, '') || '/';
}

function resolveInheritedLogo(content, flattenLogo) {
  const inherit = content?.['@components']?.inherit;

  for (const behavior of inheritedLogoBehaviors) {
    const logo = resolveUrl(inherit?.[behavior]?.data?.logo, flattenLogo);

    if (logo) {
      return logo;
    }
  }

  return null;
}

export default function resolveBranding({
  content,
  navroot,
  site,
  flattenLogo = true,
}) {
  const navRootPath = normalizePath(resolveUrl(navroot?.['@id']));
  const isSubsite = Boolean(navRootPath && navRootPath !== '/');

  return {
    logoSrc:
      resolveInheritedLogo(content, flattenLogo) ||
      resolveUrl(site?.['plone.site_logo'], flattenLogo),
    siteTitle:
      (isSubsite && navroot?.title) ||
      site?.['plone.site_title'] ||
      'Site Modelo Matriz3',
    homeHref: navRootPath,
    logoHref: navRootPath,
    navRootPath,
  };
}
