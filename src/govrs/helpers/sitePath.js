import config from '@plone/volto/registry';

// Match the site root on a path boundary: two Plone sites can share a host.
export function sitePath(value) {
  if (typeof value !== 'string' || !/^(?:https?:)?\/\//i.test(value.trim())) {
    return value;
  }
  const { publicURL, apiPath, internalApiPath } = config.settings;
  const origin =
    typeof window !== 'undefined' ? window.location.origin : undefined;
  const baseURL =
    origin ||
    [publicURL, apiPath, internalApiPath].find((base) =>
      /^https?:\/\//i.test(base),
    );
  try {
    const url = new URL(value, baseURL);
    const bases = [internalApiPath, apiPath, publicURL || origin]
      .filter(Boolean)
      .map((base) => new URL(base, baseURL))
      .filter((base) => base.origin === url.origin)
      .map((base) => base.pathname.replace(/\/$/, ''))
      .sort((a, b) => b.length - a.length);
    const base = bases.find(
      (path) => url.pathname === path || url.pathname.startsWith(path + '/'),
    );
    if (base === undefined || url.username || url.password) return value;
    const path =
      url.pathname.slice(base.length).replace(/^\/\+\+api\+\+(?=\/|$)/, '') ||
      '/';
    if (path.startsWith('//')) return value;
    return path + url.search + url.hash;
  } catch {
    return value;
  }
}

export const relativeTitleOverrides = (overrides) =>
  Object.fromEntries(
    Object.entries(overrides).map(([key, title]) => [sitePath(key), title]),
  );
