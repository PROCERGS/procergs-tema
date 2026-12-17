import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Footer as GovrsFooter } from '@procergs/react-govrs-ds';
import GlobalBlocksRegion from '../GlobalBlocksRegion';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import config from '@plone/volto/registry';
import { getNavigation } from '@plone/volto/actions/navigation/navigation';
import { hasApiExpander } from '@plone/volto/helpers/Utils/Utils';
import { mapVoltoNavigationToFooterSections } from '../../../helpers/mapVoltoNavigationToMenuItems';
import resolveBranding from '../../../helpers/resolveBranding';
import resolveLinkDestination from '../../../helpers/resolveLinkDestination';
import { createDefaultFooterRegion } from '../../../config/globalRegionDefaults';

import Icon from '@plone/volto/components/theme/Icon/Icon';
import socialIcons from '../../blocks/globalFooter/socialIcons';
import {
  selectProfiles,
  selectedProfiles,
} from '../../blocks/globalFooter/social';
import { footerImages } from '../../blocks/globalFooter/images';

const mapFooterColumns = (columns = []) =>
  columns
    .map((column) => ({
      sections: (column.sections || [])
        .filter((section) => section.title?.trim())
        .map((section) => ({
          title: section.title.trim(),
          href: resolveLinkDestination(section.destination),
          items: (section.items || [])
            .map((item) => ({
              title: item.title?.trim(),
              href: resolveLinkDestination(item.destination),
            }))
            .filter((item) => item.title && item.href),
        })),
    }))
    .filter((column) => column.sections.length);

export const LegacyGovrsFooter = ({
  allowOverlay = true,
  overlayForeground,
  columns,
  blockData,
}) => {
  const footerRef = useRef(null);
  const dispatch = useDispatch();
  const navigationItems = useSelector(
    (state) => state.navigation.items,
    shallowEqual,
  );
  const navroot = useSelector(
    (state) => state.navroot?.data?.navroot,
    shallowEqual,
  );
  const footerSettings = config.settings.procergsFooter || {};
  const { navRootPath } = resolveBranding({ navroot });
  const usesNavigation = columns === undefined;

  useEffect(() => {
    if (usesNavigation && !hasApiExpander('navigation', navRootPath)) {
      dispatch(getNavigation(navRootPath, 2));
    }
  }, [dispatch, navRootPath, usesNavigation]);

  useEffect(() => {
    const footerElement = footerRef.current;
    const footerWrapper =
      footerElement?.closest('.global-blocks-region-footer') || footerElement;
    const updateFooterHeight = () => {
      const height = footerWrapper?.getBoundingClientRect().height;
      if (height) {
        document.documentElement.style.setProperty(
          '--procergs-overlay-footer-height',
          `${height}px`,
        );
      }
    };
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateFooterHeight)
        : null;

    updateFooterHeight();
    if (footerWrapper) observer?.observe(footerWrapper);
    window.addEventListener('resize', updateFooterHeight);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateFooterHeight);
      document.documentElement.style.removeProperty(
        '--procergs-overlay-footer-height',
      );
    };
  }, []);

  const profiles = useSelector(selectProfiles);
  const socialLinks = selectedProfiles(profiles, blockData?.socialNetworks)
    .filter(({ id }) => socialIcons[id])
    .map((profile) => ({
      ...profile,
      icon: <Icon name={socialIcons[profile.id]} size="28px" ariaHidden />,
    }));

  const items = usesNavigation
    ? mapVoltoNavigationToFooterSections(navigationItems)
    : columns.flatMap((column) => column.sections);
  const {
    navigationLabel = 'Rodapé principal',
    asidePosition = 'after',
    children,
  } = footerSettings;

  return (
    <div
      ref={footerRef}
      className={
        allowOverlay
          ? 'procergs-footer-wrapper allows-group-overlay'
          : 'procergs-footer-wrapper'
      }
      style={
        overlayForeground
          ? { '--procergs-overlay-footer-foreground': overlayForeground }
          : undefined
      }
    >
      <GovrsFooter
        items={items}
        columns={columns}
        {...footerImages(blockData)}
        navigationLabel={navigationLabel}
        asidePosition={asidePosition}
        socialLinks={socialLinks}
        showTermsOfUse={false}
      >
        {children}
      </GovrsFooter>
    </div>
  );
};

LegacyGovrsFooter.propTypes = {
  allowOverlay: PropTypes.bool,
  overlayForeground: PropTypes.string,
  columns: PropTypes.arrayOf(PropTypes.object),
  blockData: PropTypes.object,
};

export const ProcergsGlobalFooterBlock = ({ data, metadata }) => {
  const regionProps = metadata?.globalRegionProps || {};

  return (
    <LegacyGovrsFooter
      blockData={data}
      allowOverlay={data?.allowOverlay !== false}
      columns={data?.customLinks ? mapFooterColumns(data.columns) : undefined}
      overlayForeground={regionProps.overlayForeground}
    />
  );
};

ProcergsGlobalFooterBlock.propTypes = {
  data: PropTypes.shape({
    allowOverlay: PropTypes.bool,
    customLinks: PropTypes.bool,
    columns: PropTypes.arrayOf(PropTypes.object),
  }),
  metadata: PropTypes.shape({
    globalRegionProps: PropTypes.shape({
      overlayForeground: PropTypes.string,
    }),
  }),
};

const Footer = ({ pathname, overlayForeground }) => (
  <GlobalBlocksRegion
    name="footer"
    pathname={pathname}
    fallback={createDefaultFooterRegion()}
    viewProps={{
      location: { pathname },
      metadata: {
        globalRegionProps: {
          overlayForeground,
        },
      },
    }}
    editProps={{
      pathname,
      saveLabel: 'Salvar rodapé',
      cancelLabel: 'Cancelar',
      metadata: {
        globalRegionProps: {
          overlayForeground,
        },
      },
    }}
  />
);

Footer.propTypes = {
  pathname: PropTypes.string.isRequired,
  overlayForeground: PropTypes.string,
};

export default Footer;
