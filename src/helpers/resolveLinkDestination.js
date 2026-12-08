import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';

export default function resolveLinkDestination(destination) {
  const value = destination?.[0]?.['@id'];
  const url = typeof value === 'string' ? value.trim() : '';
  if (!url || !/^(?:\/(?!\/|\\)|https?:\/\/)/i.test(url)) return undefined;
  return flattenToAppURL(url) || '/';
}
