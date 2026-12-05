import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/navbar.jsx';
import HomeView from './components/homeview.jsx';
import DirectoryView from './components/directoryview.jsx';
import { loadPersistedState, savePersistedState, DEFAULT_STATE } from './utils/storage.js';

const VIEW_TITLES = {
  home: 'Home',
  directory: 'Location Directory',
  details: 'Location Details',
  compare: 'Compare Locations',
  plan: 'My Visit Plan',
  about: 'About & Help'
};

export default function App() {
  const [{ state: initialState, error: initialStorageError }] = useState(() => loadPersistedState());
  const [appState, setAppState] = useState(initialState);
  const [storageWarning, setStorageWarning] = useState(initialStorageError);
  const [activeView, setActiveView] = useState('home');
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [locations, setLocations] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const mainRef = useRef(null);

  const announce = (msg) => {
    setAnnouncement('');
    setTimeout(() => setAnnouncement(msg), 50);
  };

  const fetchLocations = useCallback(() => {
    setLoadError(false);
    fetch('/data/locations.json')
      .then((res) => {
        if (!res.ok) throw new Error('Catalogue fetch failed');
        return res.json();
      })
      .then((data) => setLocations(Array.isArray(data) ? data : []))
      .catch(() => {
        setLocations([]);
        setLoadError(true);
      });
  }, []);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', appState.theme);
  }, [appState.theme]);

  useEffect(() => {
    document.title = `Campus Access Guide | ${VIEW_TITLES[activeView] || 'Home'}`;
  }, [activeView]);

  useEffect(() => {
    const ok = savePersistedState(appState);
    if (!ok) {
      setStorageWarning('Browser storage is blocked or full. Changes will not survive a reload.');
    }
  }, [appState]);

  const handleNavigate = (viewId) => {
    setActiveView(viewId);
    mainRef.current?.focus();
  };

  const handleOpenDetails = (locationId) => {
    setSelectedLocationId(locationId);
    handleNavigate('details');
  };

  const handleToggleTheme = () => {
    const nextTheme = appState.theme === 'light' ? 'high-contrast' : 'light';
    setAppState((prev) => ({ ...prev, theme: nextTheme }));
    announce(`Switched to ${nextTheme} theme.`);
  };

  const handleChangeRequiredFeatures = (nextFeatures) => {
    setAppState((prev) => ({ ...prev, requiredFeatures: nextFeatures }));
  };

  const handleToggleCompare = (locationId) => {
    const loc = locations.find((l) => l.id === locationId);
    const name = loc ? loc.name : locationId;

    setAppState((prev) => {
      const exists = prev.compareIds.includes(locationId);
      if (exists) {
        announce(`Removed ${name} from comparison.`);
        return { ...prev, compareIds: prev.compareIds.filter((id) => id !== locationId) };
      }
      if (prev.compareIds.length >= 3) {
        announce('Compare list is full (maximum 3 locations). Remove one first.');
        return prev;
      }
      announce(`Added ${name} to comparison (${prev.compareIds.length + 1} of 3).`);
      return { ...prev, compareIds: [...prev.compareIds, locationId] };
    });
  };

  const handleAddPlanStop = (locationId) => {
    const loc = locations.find((l) => l.id === locationId);
    const name = loc ? loc.name : locationId;

    setAppState((prev) => {
      if (prev.plan.stops.some((s) => s.locationId === locationId)) {
        announce(`${name} is already in your Visit Plan.`);
        return prev;
      }
      if (prev.plan.stops.length >= 5) {
        announce('Visit Plan is full (maximum 5 stops).');
        return prev;
      }
      const nextStops = [...prev.plan.stops, { locationId, note: '' }];
      announce(`Added ${name} to Visit Plan (${nextStops.length} of 5 stops).`);
      return { ...prev, plan: { ...prev.plan, stops: nextStops } };
    });
  };

  const handleResetDemo = () => {
    setAppState(structuredClone(DEFAULT_STATE));
    setStorageWarning(null);
    announce('Demo state has been reset to defaults.');
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="demo-banner py-1 px-3 text-center small" role="region" aria-label="Demonstration data notice">
        <i className="bi bi-info-circle-fill me-1" aria-hidden="true"></i>
        <strong>Demonstration Data Only:</strong> All buildings, zones, and facility records belong to a fictional campus prototype.
      </div>

      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        theme={appState.theme}
        onToggleTheme={handleToggleTheme}
        compareCount={appState.compareIds.length}
        planCount={appState.plan.stops.length}
      />

      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <main id="main-content" ref={mainRef} className="container my-4" tabIndex="-1">
        {storageWarning && (
          <div className="alert alert-warning d-flex justify-content-between align-items-center" role="alert">
            <span>{storageWarning}</span>
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={handleResetDemo}>
              Reset Saved Data
            </button>
          </div>
        )}

        {activeView === 'home' && (
          <HomeView totalLocations={locations.length} onNavigate={handleNavigate} />
        )}

        {activeView === 'directory' && (
          <DirectoryView
            locations={locations}
            loadError={loadError}
            onRetryLoad={fetchLocations}
            requiredFeatures={appState.requiredFeatures}
            onChangeRequiredFeatures={handleChangeRequiredFeatures}
            compareIds={appState.compareIds}
            onToggleCompare={handleToggleCompare}
            planStops={appState.plan.stops}
            onAddPlanStop={handleAddPlanStop}
            onOpenDetails={handleOpenDetails}
          />
        )}

        {activeView !== 'home' && activeView !== 'directory' && (
          <div className="p-4 border rounded-3">
            <h1 className="h3">{VIEW_TITLES[activeView]}</h1>
            <p className="text-muted mb-0">
              {selectedLocationId ? `Selected ID: ${selectedLocationId} — ` : ''}Ready for Section 3.
            </p>
          </div>
        )}
      </main>

      <footer className="border-top py-3 mt-5 text-muted small">
        <div className="container d-flex flex-wrap justify-content-between gap-2">
          <span>Campus Access Guide &bull; Fictional Demonstration Prototype (ITT588)</span>
          <span>Data is saved locally in this browser only.</span>
        </div>
      </footer>
    </>
  );
}