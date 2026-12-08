import resolveLinkDestination from '../../../helpers/resolveLinkDestination';

export const MAX_QUICK_LINKS = 4;

export const getQuickLinkEntries = (data) => {
  if (Array.isArray(data?.quickLinks)) {
    return data.quickLinks.slice(0, MAX_QUICK_LINKS);
  }

  // Preserve links saved when the editor used separate numbered fields.
  return [1, 2, 3, 4].flatMap((slot) => {
    const title = data?.[`quickLink${slot}Title`];
    const destination = data?.[`quickLink${slot}Destination`];
    return title || destination?.length
      ? [{ '@id': `quick-link-${slot}`, title, destination }]
      : [];
  });
};

export const getQuickLinks = (data) =>
  getQuickLinkEntries(data).flatMap((entry, index) => {
    const title = typeof entry?.title === 'string' ? entry.title.trim() : '';
    const href = resolveLinkDestination(entry?.destination);

    return title && href
      ? [{ id: entry['@id'] || `quick-link-${index + 1}`, title, href }]
      : [];
  });
