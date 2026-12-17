import React from 'react';
import PropTypes from 'prop-types';
import config from '@plone/volto/registry';
import SidebarPortal from '@plone/volto/components/manage/Sidebar/SidebarPortal';
import { BlockDataForm } from '@plone/volto/components/manage/Form';
import { flattenToAppURL, isInternalURL } from '@plone/volto/helpers/Url/Url';
import DetachedTextBlockEditor from '@plone/volto-slate/blocks/Text/DetachedTextBlockEditor';
import {
  serializeNodes,
  serializeNodesToText,
} from '@plone/volto-slate/editor/render';
import { FooterTermsOfUse } from '@procergs/react-govrs-ds';
import procergsLogo from '@procergs/react-govrs-ds/components/Footer/assets/procergs.svg';
import { resolveImageUrl } from '../../helpers/resolveImageUrl';
import getTermsValue from './value';

const title = 'Termos de uso';
const getSchema = (hasImage) => ({
  title,
  fieldsets: [
    {
      id: 'default',
      title,
      fields: [
        'image',
        hasImage ? 'imageAlt' : 'showDefaultImage',
        'backgroundLightness',
      ],
    },
  ],
  properties: {
    backgroundLightness: {
      title: 'Claridade do fundo',
      widget: 'procergs_background_lightness',
      default: 0,
    },
    image: { title: 'Imagem', widget: 'image' },
    imageAlt: { title: 'Texto alternativo da imagem' },
    showDefaultImage: {
      title: 'Exibir a marca padrão da Procergs',
      type: 'boolean',
    },
  },
  required: [],
});

const showDefaultImage = (data) =>
  data.showDefaultImage ?? data.image === undefined;

const getImage = (data) => {
  const { image, image_field, image_scales, imageAlt } = data;
  if (!image) {
    return showDefaultImage(data)
      ? { src: procergsLogo, alt: 'Procergs' }
      : undefined;
  }

  const scaledUrl =
    image_field && image_scales
      ? resolveImageUrl({ '@id': image, image_field, image_scales })
      : undefined;
  const src =
    scaledUrl ||
    (isInternalURL(image) ? `${flattenToAppURL(image)}/@@images/image` : image);
  return { src, alt: imageAlt?.trim() || '' };
};

const getValue = (data) =>
  getTermsValue(data, config.settings.procergsFooter?.license);

const TermsBar = ({ data, children }) => {
  const lightness = Number(data.backgroundLightness);
  const bar = (
    <FooterTermsOfUse image={getImage(data)}>{children}</FooterTermsOfUse>
  );
  if (!Number.isFinite(lightness) || lightness === 0) return bar;

  return (
    <div
      className="procergs-terms-background"
      style={{
        '--procergs-terms-tone': lightness < 0 ? 'black' : 'white',
        '--procergs-terms-strength': `${Math.min(50, Math.abs(lightness))}%`,
      }}
    >
      {bar}
    </div>
  );
};

TermsBar.propTypes = {
  data: PropTypes.object.isRequired,
  children: PropTypes.node,
};

export const TermsOfUseView = ({ data = {}, metadata }) => {
  const value = getValue(data);

  return (
    <TermsBar data={data}>
      {serializeNodesToText(value).trim()
        ? serializeNodes(value, undefined, { metadata })
        : null}
    </TermsBar>
  );
};

TermsOfUseView.propTypes = {
  data: PropTypes.object,
  metadata: PropTypes.object,
};

export const TermsOfUseEdit = (props) => {
  const {
    block,
    data,
    selected,
    onChangeBlock,
    navRoot,
    contentType,
    blocksErrors,
  } = props;

  return (
    <>
      <TermsBar data={data}>
        <DetachedTextBlockEditor
          {...props}
          data={{ ...data, value: getValue(data) }}
        />
      </TermsBar>
      <SidebarPortal selected={selected}>
        <BlockDataForm
          title={title}
          schema={getSchema(Boolean(data.image))}
          block={block}
          formData={{ ...data, showDefaultImage: showDefaultImage(data) }}
          onChangeField={(id, value, itemInfo = {}) => {
            const nextData = { ...data, [id]: value };
            if (id === 'image') {
              nextData.image_field = itemInfo.image_field;
              nextData.image_scales = itemInfo.image_scales;
            }
            onChangeBlock(block, nextData);
          }}
          onChangeBlock={onChangeBlock}
          navRoot={navRoot}
          contentType={contentType}
          errors={blocksErrors}
        />
      </SidebarPortal>
    </>
  );
};

TermsOfUseEdit.propTypes = {
  block: PropTypes.string,
  data: PropTypes.object,
  selected: PropTypes.bool,
  onChangeBlock: PropTypes.func,
  navRoot: PropTypes.string,
  contentType: PropTypes.string,
  blocksErrors: PropTypes.object,
};
