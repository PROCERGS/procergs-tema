import React from 'react';
import cx from 'classnames';
import TeaserEdit from '@plone/volto/components/manage/Blocks/Teaser/Edit';

const TeaserBlockEdit = (props) => (
  <TeaserEdit
    {...props}
    className={cx(
      props.className,
      props.isContainer &&
        props.data.styles?.align &&
        `has--align--${props.data.styles.align}`,
    )}
    onChangeBlock={(block, nextData) => {
      // Volto's source refresh omits variation-specific fields.
      const keepButton =
        props.data.variation === 'withButton' &&
        nextData.variation === undefined;
      props.onChangeBlock(
        block,
        keepButton
          ? {
              variation: props.data.variation,
              buttonLabel: props.data.buttonLabel,
              openLinkInNewTab: props.data.openLinkInNewTab,
              ...nextData,
            }
          : nextData,
      );
    }}
  />
);

export default TeaserBlockEdit;
