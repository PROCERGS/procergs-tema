import React, { useMemo } from 'react';
import {
  GlobalBlocksRegion as AddonGlobalBlocksRegion,
  GlobalRegionsContext,
  useGlobalRegions,
} from 'volto-global-regions';
import { isEmptyGlobalRegion } from 'volto-global-regions/helpers';
import { normalizeFooterRegion } from '../../config/globalRegionDefaults';

export default function GlobalBlocksRegion({ name, viewProps, ...props }) {
  const globalRegions = useGlobalRegions();
  const regionName = name || globalRegions.activeRegionName;
  const { definitions, editingRegion, regions } = globalRegions;
  const footer = regions.footer;
  const resolvedRegions = useMemo(() => {
    if (regionName !== 'footer') return regions;

    const upgradedFooter = normalizeFooterRegion(footer);
    return upgradedFooter === footer
      ? regions
      : { ...regions, footer: upgradedFooter };
  }, [footer, regionName, regions]);
  const editingDefinitions = useMemo(() => {
    const region = regions[regionName];
    if (
      editingRegion !== regionName ||
      region === null ||
      region === undefined ||
      !isEmptyGlobalRegion(region)
    ) {
      return definitions;
    }

    // The addon reinitializes empty regions through createDefault on edit.
    return {
      ...definitions,
      [regionName]: {
        ...definitions[regionName],
        createDefault: () => region,
      },
    };
  }, [definitions, editingRegion, regionName, regions]);
  const value = useMemo(() => {
    const context = { ...globalRegions, definitions: editingDefinitions };
    if (regionName !== 'footer') return context;

    return {
      ...context,
      regions: resolvedRegions,
      // Record the separation even when the editor removes the terms block.
      saveRegion: (name, region, options) =>
        globalRegions.saveRegion(
          name,
          normalizeFooterRegion({ ...region, termsOfUseSeparated: true }),
          options,
        ),
    };
  }, [globalRegions, editingDefinitions, regionName, resolvedRegions]);

  return (
    <GlobalRegionsContext.Provider value={value}>
      <AddonGlobalBlocksRegion
        name={name}
        viewProps={{
          ...(regionName === 'footer' && {
            blocksConfig: definitions.footer?.blocksConfig,
          }),
          ...viewProps,
        }}
        {...props}
      />
    </GlobalRegionsContext.Provider>
  );
}
