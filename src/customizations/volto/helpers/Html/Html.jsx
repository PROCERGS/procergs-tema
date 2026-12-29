import React from 'react';
import config from '@plone/volto/registry';
// Volto resolves this alias to the helper before theme customizations.
/* eslint-disable import/no-unresolved */
import VoltoHtml from '@plone/volto-original/helpers/Html/Html';
export * from '@plone/volto-original/helpers/Html/Html';
/* eslint-enable import/no-unresolved */

const isIcon = (node) =>
  node.type === 'link' && node.props.rel?.split(/\s+/).includes('icon');

const isTouchIcon = (node) =>
  node.type === 'link' &&
  ['apple-touch-icon', 'apple-touch-icon-precomposed'].includes(node.props.rel);

export default class Html extends VoltoHtml {
  render() {
    const html = super.render();
    const children = React.Children.map(html.props.children, (child) => {
      if (child.type !== 'head') return child;

      const elements = React.Children.toArray(child.props.children).filter(
        (node) =>
          !isTouchIcon(node) &&
          (!isIcon(node) ||
            node.props['data-react-helmet'] ||
            !['/favicon.ico', '/icon.svg'].includes(node.props.href)),
      );
      const version =
        this.props.store.getState().site?.data?.['procergs.favicon_version'];
      const siteIcon = version
        ? `/++api++/@@site-touch-icon.png?v=${encodeURIComponent(version)}`
        : null;
      elements.push(
        <link
          key="procergs-touch-icon"
          rel="apple-touch-icon"
          sizes="180x180"
          href={siteIcon || '/apple-touch-icon.png'}
        />,
      );
      if (!elements.some(isIcon)) {
        elements.push(
          <link
            key="procergs-favicon"
            rel="icon"
            href={siteIcon || config.settings.procergsFavicon}
          />,
        );
        if (!siteIcon) {
          for (const size of [32, 128, 512]) {
            elements.push(
              <link
                key={`favicon-${size}`}
                rel="icon"
                type="image/png"
                sizes={`${size}x${size}`}
                href={`/favicon-${size}.png`}
              />,
            );
          }
        }
      }
      return React.cloneElement(child, {}, elements);
    });
    return React.cloneElement(html, {}, children);
  }
}
