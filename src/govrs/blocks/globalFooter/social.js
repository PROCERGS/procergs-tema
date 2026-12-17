const emptyProfiles = [];

export const selectProfiles = (state) =>
  state.site?.data?.social_profiles || emptyProfiles;

export const selectedProfiles = (profiles, ids = []) =>
  [...new Set(ids || [])]
    .map((id) => profiles.find((profile) => profile.id === id))
    .filter(Boolean);
