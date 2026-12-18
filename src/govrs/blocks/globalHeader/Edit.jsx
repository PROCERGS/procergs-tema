import React from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import messages from './messages';
import SidebarPortal from '@plone/volto/components/manage/Sidebar/SidebarPortal';
import { BlockDataForm } from '@plone/volto/components/manage/Form';
import HeaderBlockSchema from './schema';
import { getQuickLinkEntries, MAX_QUICK_LINKS } from './quickLinks';
import { ProcergsGlobalHeaderBlock } from '../../components/Header/Header';

const HeaderBlockEdit = (props) => {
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
  const schema = HeaderBlockSchema({ ...props, intl });
  const formData =
    data?.variation === 'quickLinks'
      ? {
          ...data,
          showAuthButton: data.showAuthButton === true,
          quickLinks: getQuickLinkEntries(data),
        }
      : data;

  return (
    <>
      <ProcergsGlobalHeaderBlock {...props} isEditMode />
      <SidebarPortal selected={selected}>
        <div
          className="procergs-global-header-form"
          data-quick-links-full={
            formData?.quickLinks?.length === MAX_QUICK_LINKS
          }
        >
          <BlockDataForm
            schema={schema}
            title={intl.formatMessage(messages.header)}
            description={intl.formatMessage(messages.description)}
            onChangeField={(id, value) => {
              onChangeBlock(block, {
                ...data,
                [id]:
                  id === 'quickLinks' ? value.slice(0, MAX_QUICK_LINKS) : value,
              });
            }}
            onChangeBlock={onChangeBlock}
            formData={formData}
            block={block}
            navRoot={navRoot}
            contentType={contentType}
            errors={blocksErrors}
          />
        </div>
      </SidebarPortal>
    </>
  );
};

HeaderBlockEdit.propTypes = {
  block: PropTypes.string,
  selected: PropTypes.bool,
  data: PropTypes.object,
  onChangeBlock: PropTypes.func,
};

export default HeaderBlockEdit;
