import React from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { selectProfiles, selectedProfiles } from './social';
import { useIntl } from 'react-intl';
import messages from './messages';
import SidebarPortal from '@plone/volto/components/manage/Sidebar/SidebarPortal';
import { BlockDataForm } from '@plone/volto/components/manage/Form';
import { withBlockExtensions } from '@plone/volto/helpers/Extensions';
import FooterBlockSchema from './schema';
import { ProcergsGlobalFooterBlock } from '../../components/Footer/Footer';

const moveFooterSection = (columns) => {
  for (const column of columns) {
    const section = column.sections?.find((item) => item.moveToColumn);
    if (!section) continue;

    const { moveToColumn, ...movedSection } = section;
    const target = columns.find((item) => item['@id'] === moveToColumn);
    if (!target || target === column) return columns;

    return columns.map((item) => {
      if (item === column) {
        return {
          ...item,
          sections: item.sections.filter((entry) => entry !== section),
        };
      }
      if (item === target) {
        return { ...item, sections: [...(item.sections || []), movedSection] };
      }
      return item;
    });
  }
  return columns;
};

const FooterBlockEdit = (props) => {
  const {
    block,
    blocksErrors,
    onChangeBlock,
    data,
    selected,
    navRoot,
    contentType,
  } = props;
  const intl = useIntl();
  const profiles = useSelector(selectProfiles);
  const schema = FooterBlockSchema({ ...props, intl, profiles });

  return (
    <>
      <ProcergsGlobalFooterBlock {...props} />
      <SidebarPortal selected={selected}>
        <BlockDataForm
          schema={schema}
          title={intl.formatMessage(messages.footer)}
          description={intl.formatMessage(messages.description)}
          onChangeField={(id, value) => {
            onChangeBlock(block, {
              ...data,
              [id]: id === 'columns' ? moveFooterSection(value) : value,
            });
          }}
          onChangeBlock={onChangeBlock}
          formData={{
            ...data,
            socialNetworks: selectedProfiles(profiles, data.socialNetworks).map(
              ({ id }) => id,
            ),
            logoMode: data.logoMode || 'default',
            images: (data.images ?? []).filter(
              (item) => !item.src || item.image,
            ),
          }}
          block={block}
          navRoot={navRoot}
          contentType={contentType}
          errors={blocksErrors}
        />
      </SidebarPortal>
    </>
  );
};

FooterBlockEdit.propTypes = {
  block: PropTypes.string,
  selected: PropTypes.bool,
  data: PropTypes.object,
  onChangeBlock: PropTypes.func,
};

export default withBlockExtensions(FooterBlockEdit);
