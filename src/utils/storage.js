export const STORAGE_KEY = 'itt588.access.v1';

export const DEFAULT_STATE = {
  schemaVersion: 1,
  theme: 'light',
  requiredFeatures: [],
  compareIds: [],
  plan: {
    title: '',
    visitDate: '',
    startTime: '',
    stops: []
  }
};

export function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: structuredClone(DEFAULT_STATE), error: null };

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== 1) {
      return {
        state: structuredClone(DEFAULT_STATE),
        error: 'Saved browser data had an outdated or invalid format and was safely reset.'
      };
    }

    return {
      state: {
        schemaVersion: 1,
        theme: parsed.theme === 'high-contrast' ? 'high-contrast' : 'light',
        requiredFeatures: Array.isArray(parsed.requiredFeatures) ? parsed.requiredFeatures : [],
        compareIds: Array.isArray(parsed.compareIds) ? parsed.compareIds.slice(0, 3) : [],
        plan: {
          title: typeof parsed.plan?.title === 'string' ? parsed.plan.title : '',
          visitDate: typeof parsed.plan?.visitDate === 'string' ? parsed.plan.visitDate : '',
          startTime: typeof parsed.plan?.startTime === 'string' ? parsed.plan.startTime : '',
          stops: Array.isArray(parsed.plan?.stops) ? parsed.plan.stops.slice(0, 5) : []
        }
      },
      error: null
    };
  } catch {
    return {
      state: structuredClone(DEFAULT_STATE),
      error: 'Saved browser data could not be read. You can reset the demo state cleanly.'
    };
  }
}

export function savePersistedState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}