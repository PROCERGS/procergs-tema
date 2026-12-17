import React from 'react';
import { Segment } from 'semantic-ui-react';
import TextWidget from '@plone/volto/components/manage/Widgets/TextWidget';

const SocialProfilesStart = (props) => (
  <>
    <Segment className="primary">
      <h2 style={{ fontSize: '16px' }}>Perfis públicos</h2>
    </Segment>
    <TextWidget {...props} />
  </>
);

export default SocialProfilesStart;
