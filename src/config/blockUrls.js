import { relativeTitleOverrides, sitePath } from '../govrs/helpers/sitePath';

const referenceFields = new Set([
  '@id',
  'base_path',
  'download',
  'url',
  'href',
  'preview_image',
  'image',
  'link',
  'external_link',
  'icon',
  'backgroundImage',
  'videoFile',
  'videoPoster',
  'videoUrl',
  'secretariatImage',
  'destination',
]);

function normalizeBlockValue(value, reference = false) {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeBlockValue(item, reference));
  }
  if (!value || typeof value !== 'object') {
    return reference ? sitePath(value) : value;
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => {
      if (key === 'fileTitleOverrides' && child) {
        return [key, relativeTitleOverrides(child)];
      }
      const isReference =
        referenceFields.has(key) ||
        (key === 'value' && value['@type'] === 'URL') ||
        (key === 'v' && value.i === 'path');
      return [key, normalizeBlockValue(child, isReference)];
    }),
  );
}

function normalizeRequest(request, regionField) {
  const data = request.data;
  if (!['post', 'patch', 'put'].includes(request.op) || !data) return request;
  const behaviors = data['@static_behaviors'] || [];
  if (!data.blocks && !data[regionField] && !behaviors.length) return request;
  const nextData = { ...data };
  if (data.blocks) nextData.blocks = normalizeBlockValue(data.blocks);
  for (const behavior of behaviors) {
    const fields = data[behavior];
    if (fields?.blocks) {
      nextData[behavior] = {
        ...fields,
        blocks: normalizeBlockValue(fields.blocks),
      };
    }
    const key = behavior + '.blocks';
    if (data[key]) nextData[key] = normalizeBlockValue(data[key]);
  }
  if (data[regionField]) {
    nextData[regionField] = Object.fromEntries(
      Object.entries(data[regionField]).map(([name, region]) => [
        name,
        region?.blocks
          ? { ...region, blocks: normalizeBlockValue(region.blocks) }
          : region,
      ]),
    );
  }
  return { ...request, data: nextData };
}

export const relativeBlockUrls = () => (next) => (action) => {
  if (!action?.request) return next(action);
  const normalize = (request) =>
    normalizeRequest(
      request,
      action.regionName ? action.fieldName : 'global_regions',
    );
  const request = Array.isArray(action.request)
    ? action.request.map(normalize)
    : normalize(action.request);
  return next({ ...action, request });
};
