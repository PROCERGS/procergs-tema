import { selectedProfiles, selectProfiles } from './social';
import FooterBlockSchema from './schema';

const profiles = [
  { id: 'instagram', title: 'Instagram', href: 'https://example.org/i' },
  { id: 'youtube', title: 'YouTube', href: 'https://example.org/y' },
];

it('oferece apenas os perfis cadastrados', () => {
  const intl = { formatMessage: (message) => message.defaultMessage };
  const field = FooterBlockSchema({ intl, profiles }).properties.socialNetworks;
  expect(field.choices).toEqual([
    ['instagram', 'Instagram'],
    ['youtube', 'YouTube'],
  ]);
  expect(field.isMulti).toBe(true);
  expect(FooterBlockSchema({ intl }).properties.socialNetworks.disabled).toBe(
    true,
  );
});

it('respeita a seleção, a ordem e a remoção de perfis', () => {
  const ids = ['youtube', 'instagram', 'youtube', 'facebook'];
  expect(selectedProfiles(profiles, ids)).toEqual([profiles[1], profiles[0]]);
  expect(selectedProfiles(profiles.slice(1), ids)).toEqual([profiles[1]]);
  expect(selectedProfiles(profiles)).toEqual([]);
  expect(selectProfiles({})).toEqual([]);
  expect(
    selectProfiles({ site: { data: { social_profiles: profiles } } }),
  ).toBe(profiles);
});
