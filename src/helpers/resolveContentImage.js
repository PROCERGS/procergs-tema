const SUPPORTED_METADATA_IMAGE_EXTENSIONS = new Set([
  'avif',
  'gif',
  'jpeg',
  'jpg',
  'png',
  'webp',
]);

const hasSupportedImageExtension = (url) => {
  const path = url.split(/[?#]/, 1)[0].replace(/\/+$/, '');
  const filename = path.slice(path.lastIndexOf('/') + 1);
  const extension = filename.match(/\.([^.]+)$/)?.[1];

  return (
    !extension ||
    SUPPORTED_METADATA_IMAGE_EXTENSIONS.has(extension.toLowerCase())
  );
};

const resolveImage = (value) => {
  if (Array.isArray(value)) {
    for (const item of value) {
      const image = resolveImage(item);
      if (image) return image;
    }
    return null;
  }

  if (typeof value === 'string') {
    return value ? { url: value } : null;
  }

  const large = value?.scales?.large;
  const selected = large?.download ? large : value;
  const url = selected?.download || value?.url;
  if (url) {
    return {
      url,
      height: selected?.height,
      width: selected?.width,
    };
  }

  const image = value?.image_scales?.[value.image_field]?.[0];
  const scale = image?.scales?.large?.download ? image.scales.large : image;
  if (scale?.download) {
    const basePath = image.base_path || value['@id'];
    const download = scale.download;
    const imageUrl =
      basePath && !/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(download)
        ? `${basePath.replace(/\/+$/, '')}/${download}`
        : download;
    return { url: imageUrl, height: scale.height, width: scale.width };
  }

  if (value?.['@type'] === 'Image' && value['@id']) {
    return { url: `${value['@id'].replace(/\/+$/, '')}/@@images/image` };
  }

  if (value?.['@id'] && !value['@type'] && !value.image_field) {
    return { url: value['@id'] };
  }
  return null;
};

export default function resolveContentImage({
  content = {},
  imageField = 'image',
  brandingImage,
  fallbackImage,
} = {}) {
  const candidates = [
    content.opengraph_image,
    content[imageField],
    content.image,
    content.preview_image,
    brandingImage,
    fallbackImage,
  ];

  for (const candidate of candidates) {
    const image = resolveImage(candidate);
    if (image && hasSupportedImageExtension(image.url)) return image;
  }

  return null;
}
