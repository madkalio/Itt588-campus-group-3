export const FEATURE_META = {
  stepFree: { label: 'Step-free entry', icon: 'bi-door-open' },
  lift: { label: 'Lift access', icon: 'bi-arrow-down-up' },
  accessibleToilet: { label: 'Accessible toilet', icon: 'bi-person-wheelchair' },
  quietArea: { label: 'Quiet area', icon: 'bi-volume-mute' }
};

export const FEATURE_KEYS = Object.keys(FEATURE_META);

export function getFeatureStatus(value) {
  if (value === true) {
    return {
      text: 'Recorded',
      icon: 'bi-check-circle-fill',
      badgeClass: 'status-recorded'
    };
  }
  if (value === false) {
    return {
      text: 'Not recorded as available',
      icon: 'bi-x-circle-fill',
      badgeClass: 'status-not-recorded'
    };
  }
  return {
    text: 'Information unavailable',
    icon: 'bi-question-circle-fill',
    badgeClass: 'status-unknown'
  };
}

export function filterAndSortLocations(locations, { search, category, zone, requiredFeatures, sort }) {
  const query = (search || '').trim().toLowerCase();

  const filtered = locations.filter((loc) => {
    if (query) {
      const inName = loc.name.toLowerCase().includes(query);
      const inDesc = loc.description.toLowerCase().includes(query);
      if (!inName && !inDesc) return false;
    }
    if (category && loc.category !== category) return false;
    if (zone && loc.zone !== zone) return false;

    for (const key of requiredFeatures) {
      if (loc[key] !== true) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    const cmp = a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    if (cmp !== 0) return sort === 'desc' ? -cmp : cmp;
    return a.id.localeCompare(b.id);
  });

  return filtered;
}