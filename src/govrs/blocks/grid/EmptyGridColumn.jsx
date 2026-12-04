import PropTypes from 'prop-types';
import cx from 'classnames';
import { useIntl } from 'react-intl';
import { Button } from 'semantic-ui-react';
import NewBlockAddButton from '@plone/volto/components/manage/Blocks/Container/NewBlockAddButton';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import { buildStyleObjectFromData } from '@plone/volto/helpers/Blocks/Blocks';
import { isInteractiveElement } from '@plone/volto/helpers/Utils/Utils';
import clearSVG from '@plone/volto/icons/clear.svg';
import messages from './messages';

const EmptyGridColumn = ({ blockProps, draginfo }) => {
  const intl = useIntl();
  const {
    block,
    blocksConfig,
    data,
    index,
    onChangeBlock,
    onDeleteBlock,
    onSelectBlock,
    properties,
    selected,
  } = blockProps;
  const blockStyle = buildStyleObjectFromData(
    data,
    '',
    properties.blocks ? properties : {},
  );

  return (
    <div
      ref={draginfo.innerRef}
      {...draginfo.draggableProps}
      {...draginfo.dragHandleProps}
      style={{ ...blockStyle, ...draginfo.draggableProps.style }}
      className={cx('block-editor-empty contained', { selected })}
    >
      <div
        className="cell-wrapper"
        role="presentation"
        onClick={(event) => {
          event.block = block;
          onSelectBlock(block);
        }}
      >
        <Button
          type="button"
          basic
          icon
          className="remove-block-button"
          onClick={() => onDeleteBlock(block, true)}
          aria-label={intl.formatMessage(messages.removeColumn, { index })}
        >
          <Icon
            name={clearSVG}
            className="circled"
            size="24px"
            color="#e40166"
          />
        </Button>
        <div
          className={cx('gridBlock-empty-placeholder', { selected })}
          role="presentation"
          onClick={(event) => {
            onSelectBlock(block);
            if (isInteractiveElement(event.target)) event.stopPropagation();
          }}
        >
          <p>{intl.formatMessage(messages.addBlock)}</p>
          <NewBlockAddButton
            block={block}
            index={index}
            blocksConfig={blocksConfig}
            onMutateBlock={(id, value) =>
              onChangeBlock(id, { ...data, ...value })
            }
          />
        </div>
      </div>
    </div>
  );
};

EmptyGridColumn.propTypes = {
  blockProps: PropTypes.object.isRequired,
  draginfo: PropTypes.object.isRequired,
};

export default EmptyGridColumn;
