import React from 'react';
import config from '@plone/volto/registry';
// Volto resolves this alias to the helper before theme customizations.
/* eslint-disable import/no-unresolved */
import VoltoHtml from '@plone/volto-original/helpers/Html/Html';
export * from '@plone/volto-original/helpers/Html/Html';
/* eslint-enable import/no-unresolved */

const isIcon = (node) =>
  node.type === 'link' && node.props.rel?.split(/\s+/).includes('icon');

export default class Html extends VoltoHtml {
  render() {
    const html = super.render();
    const children = React.Children.map(html.props.children, (child) => {
      if (child.type !== 'head') return child;

      // Keep favicon links explicitly supplied by a site through Helmet.
      const elements = React.Children.toArray(child.props.children).filter(
        (node) =>
          !isIcon(node) ||
          node.props['data-react-helmet'] ||
          !['/favicon.ico', '/icon.svg'].includes(node.props.href),
      );
      if (!elements.some(isIcon)) {
        elements.push(
          <link
            key="procergs-favicon"
            rel="icon"
            href={config.settings.procergsFavicon}
          />,
        );
      }
      return React.cloneElement(child, {}, elements);
    });
    return React.cloneElement(html, {}, children);
  }
}
