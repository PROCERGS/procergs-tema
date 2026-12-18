import resolveLinkDestination from '../../../helpers/resolveLinkDestination';

export default function getTermsValue(data = {}, legacyLicense) {
  if (Array.isArray(data.value)) {
    return data.value.length
      ? data.value
      : [{ type: 'p', children: [{ text: '' }] }];
  }

  const {
    text = 'Texto destinado à exibição das informações relacionadas à',
    linkLabel = 'licença de uso',
    destination = legacyLicense ? [{ '@id': legacyLicense }] : [],
  } = data;
  const url = resolveLinkDestination(destination);
  const label = { type: 'strong', children: [{ text: linkLabel || '' }] };

  return [
    {
      type: 'p',
      children: [
        { text: text ? `${text} ` : '' },
        url && linkLabel
          ? {
              type: 'link',
              data:
                data.destination === undefined
                  ? { url, target: '_blank' }
                  : { url },
              children: [label],
            }
          : label,
        { text: '.' },
      ],
    },
  ];
}
