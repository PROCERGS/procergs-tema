import { UPDATE_CONTROLPANEL } from '@plone/volto/constants/ActionTypes';
import { getSite } from '@plone/volto/actions/site/site';

export const refreshSocialProfiles =
  ({ dispatch }) =>
  (next) =>
  (action) => {
    const result = next(action);
    if (
      action.type === UPDATE_CONTROLPANEL &&
      action.request?.path?.endsWith('/@controlpanels/socialmedia')
    ) {
      return result.then((response) => {
        dispatch(getSite()).catch(() => {});
        return response;
      });
    }
    return result;
  };
