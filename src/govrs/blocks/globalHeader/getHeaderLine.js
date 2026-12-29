import toHexColor from '../../helpers/toHexColor';

export default function getHeaderLine(data, pathname) {
  if (!data?.showBottomLine) return null;

  // getBaseUrl also maps /search and /sitemap to the root. Use the actual route.
  const path = pathname?.replace(/\/+$/, '');
  const isHome = !path || path === '/edit';
  if (data.bottomLineScope === 'home' && !isHome) return null;
  if (data.bottomLineScope === 'internal' && isHome) return null;

  const thickness = data.bottomLineThickness;
  const width = thickness === 'thin' ? 2 : thickness === 'thick' ? 6 : 4;
  const color =
    data.bottomLineColorMode === 'custom'
      ? toHexColor(data.bottomLineColor, '#1a7235')
      : 'var(--govrs-color-brand-primary, #1a7235)';
  return `${width}px solid ${color}`;
}
