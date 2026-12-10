import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/navbar.jsx';
import HomeView from './components/homeview.jsx';
import DirectoryView from './components/directoryview.jsx';
import DetailsView from './components/detailsview.jsx';
import CompareView from './components/compareview.jsx';
import PlanView from './components/planview.jsx';
import AboutView from './components/aboutview.jsx';
import { loadPersistedState, savePersistedState, DEFAULT_STATE } from './utils/storage.js';
import { findLocationById } from './utils/planhelper.js';

const VIEW_TITLES = {
  home: 'Home',
  directory: 'Location Directory',
  details: 'Location Details',
  compare: 'Compare Locations',
  plan: 'My Visit Plan',
  about: 'About & Help'
};

export default function App() {
  // Step 1: Load saved state from localStorage on first render
  const [{ state: initialState, error: initialStorageError }] = useState(function () {
    return loadPersistedState();
  });

  const [appState, setAppState] = useState(initialState);
  const [storageWarning, setStorageWarning] = useState(initialStorageError);
  const [activeView, setActiveView] = useState('home');
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [locations, setLocations] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [showPlanShortcut, setShowPlanShortcut] = useState(false);
  const [lastRemoved, setLastRemoved] = useState(null);
  const mainRef = useRef(null);

  // Step 2: Show a status message banner (and optional "Open Visit Plan" button)
  function announce(msg, withPlanLink) {
    setAnnouncement(msg);
    setShowPlanShortcut(Boolean(withPlanLink));
  }

  // Step 3: Load locations.json and clean out any unknown saved IDs
  const fetchLocations = useCallback(function () {
    setLoadError(false);

    fetch('/data/locations.json')
      .then(function (res) {
        if (!res.ok) {
          throw new Error('Catalogue fetch failed');
        }
        return res.json();
      })
      .then(function (data) {
        let list = Array.isArray(data) ? data : [];
        setLocations(list);

        setAppState(function (prev) {
          // Keep only valid compare IDs
          let cleanCompare = [];
          for (let i = 0; i < prev.compareIds.length; i++) {
            let id = prev.compareIds[i];
            if (findLocationById(list, id) !== null) {
              cleanCompare.push(id);
            }
          }

          // Keep only valid plan stops and ensure each has a duration (default 30)
          let cleanStops = [];
          for (let i = 0; i < prev.plan.stops.length; i++) {
            let stop = prev.plan.stops[i];
            if (findLocationById(list, stop.locationId) !== null) {
              let mins = Number.isInteger(stop.durationMinutes) ? stop.durationMinutes : 30;
              cleanStops.push({
                locationId: stop.locationId,
                durationMinutes: mins
              });
            }
          }

          return {
            ...prev,
            compareIds: cleanCompare,
            plan: {
              ...prev.plan,
              stops: cleanStops
            }
          };
        });
      })
      .catch(function () {
        setLocations([]);
        setLoadError(true);
      });
  }, []);

  // Step 4: Run side effects (fetch data, update theme, page title, and localStorage)
  useEffect(function () {
    fetchLocations();
  }, [fetchLocations]);

  useEffect(function () {
    document.documentElement.setAttribute('data-theme', appState.theme);
  }, [appState.theme]);

  useEffect(function () {
    let pageTitle = VIEW_TITLES[activeView] || 'Home';
    document.title = 'Campus Access Guide | ' + pageTitle;
  }, [activeView]);

  useEffect(function () {
    let savedOk = savePersistedState(appState);
    if (!savedOk) {
      setStorageWarning('Browser storage is blocked or full. Changes will not survive a reload.');
    }
  }, [appState]);

  // Step 5: Navigation and Theme functions
  function handleNavigate(viewId) {
    setActiveView(viewId);
    if (mainRef.current) {
      mainRef.current.focus();
    }
  }

  function handleOpenDetails(locationId) {
    setSelectedLocationId(locationId);
    handleNavigate('details');
  }

  function handleToggleTheme() {
    let nextTheme = 'light';
    if (appState.theme === 'light') {
      nextTheme = 'high-contrast';
    }

    setAppState(function (prev) {
      return { ...prev, theme: nextTheme };
    });
    announce('Switched to ' + nextTheme + ' theme.', false);
  }

  function handleChangeRequiredFeatures(nextFeatures) {
    setAppState(function (prev) {
      return { ...prev, requiredFeatures: nextFeatures };
    });
  }

  // Step 6: Add or remove a location from Compare (max 3)
  function handleToggleCompare(locationId) {
    let loc = findLocationById(locations, locationId);
    let name = loc ? loc.name : locationId;

    setAppState(function (prev) {
      // Check if locationId is already in compareIds
      let exists = false;
      for (let i = 0; i < prev.compareIds.length; i++) {
        if (prev.compareIds[i] === locationId) {
          exists = true;
          break;
        }
      }

      if (exists) {
        let updated = [];
        for (let i = 0; i < prev.compareIds.length; i++) {
          if (prev.compareIds[i] !== locationId) {
            updated.push(prev.compareIds[i]);
          }
        }
        announce('Removed ' + name + ' from comparison.', false);
        return { ...prev, compareIds: updated };
      }

      if (prev.compareIds.length >= 3) {
        announce('Compare list is full (maximum 3 locations). Remove one first.', false);
        return prev;
      }

      let nextCompare = prev.compareIds.slice();
      nextCompare.push(locationId);
      announce('Added ' + name + ' to comparison (' + nextCompare.length + ' of 3).', false);
      return { ...prev, compareIds: nextCompare };
    });
  }

  // Step 7: Visit Plan functions (add, update field, reorder, duration, remove, undo)
  function handleAddPlanStop(locationId) {
    let loc = findLocationById(locations, locationId);
    let name = loc ? loc.name : locationId;
    setLastRemoved(null);

    setAppState(function (prev) {
      // Check if stop already exists
      for (let i = 0; i < prev.plan.stops.length; i++) {
        if (prev.plan.stops[i].locationId === locationId) {
          announce(name + ' is already in your Visit Plan.', true);
          return prev;
        }
      }

      if (prev.plan.stops.length >= 5) {
        announce('Visit Plan is full (maximum 5 stops).', true);
        return prev;
      }

      let nextStops = prev.plan.stops.slice();
      nextStops.push({ locationId: locationId, durationMinutes: 30 });
      announce('Added ' + name + ' to Visit Plan (' + nextStops.length + ' of 5 stops).', true);

      return {
        ...prev,
        plan: { ...prev.plan, stops: nextStops }
      };
    });
  }

  function handleUpdatePlanField(field, value) {
    setLastRemoved(null);
    setAppState(function (prev) {
      let nextPlan = { ...prev.plan };
      nextPlan[field] = value;
      return { ...prev, plan: nextPlan };
    });
  }

  function handleMoveStop(index, delta) {
    setLastRemoved(null);
    setAppState(function (prev) {
      let stops = prev.plan.stops.slice();
      let target = index + delta;

      if (target < 0 || target >= stops.length) {
        return prev;
      }

      // Swap the two stops using a temporary variable
      let temp = stops[index];
      stops[index] = stops[target];
      stops[target] = temp;

      return {
        ...prev,
        plan: { ...prev.plan, stops: stops }
      };
    });
  }

  function handleUpdateDuration(locationId, minutes) {
    setLastRemoved(null);
    setAppState(function (prev) {
      let nextStops = [];
      for (let i = 0; i < prev.plan.stops.length; i++) {
        let stop = prev.plan.stops[i];
        if (stop.locationId === locationId) {
          nextStops.push({ locationId: stop.locationId, durationMinutes: minutes });
        } else {
          nextStops.push(stop);
        }
      }

      return {
        ...prev,
        plan: { ...prev.plan, stops: nextStops }
      };
    });
  }

  function handleRemoveStop(locationId) {
    let foundIndex = -1;
    for (let i = 0; i < appState.plan.stops.length; i++) {
      if (appState.plan.stops[i].locationId === locationId) {
        foundIndex = i;
        break;
      }
    }

    if (foundIndex === -1) {
      return;
    }

    let removedStop = appState.plan.stops[foundIndex];
    let loc = findLocationById(locations, locationId);
    let name = loc ? loc.name : locationId;

    setLastRemoved({
      stop: removedStop,
      index: foundIndex,
      name: name
    });

    setAppState(function (prev) {
      let nextStops = [];
      for (let i = 0; i < prev.plan.stops.length; i++) {
        if (prev.plan.stops[i].locationId !== locationId) {
          nextStops.push(prev.plan.stops[i]);
        }
      }

      return {
        ...prev,
        plan: { ...prev.plan, stops: nextStops }
      };
    });

    announce('Removed ' + name + ' from Visit Plan.', false);
  }

  function handleUndoRemove() {
    if (!lastRemoved) {
      return;
    }

    setAppState(function (prev) {
      let stops = prev.plan.stops.slice();
      stops.splice(lastRemoved.index, 0, lastRemoved.stop);

      return {
        ...prev,
        plan: { ...prev.plan, stops: stops }
      };
    });

    announce('Restored ' + lastRemoved.name + ' to Visit Plan.', false);
    setLastRemoved(null);
  }

  // Step 8: Reset all saved demo data back to defaults
  function handleResetDemo() {
    setAppState(structuredClone(DEFAULT_STATE));
    setLastRemoved(null);
    setStorageWarning(null);
    announce('Demo state has been reset to defaults.', false);
  }

  let selectedLocation = findLocationById(locations, selectedLocationId);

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

      <main id="main-content" ref={mainRef} className="container my-4" tabIndex="-1">
        {storageWarning && (
          <div className="alert alert-warning d-flex justify-content-between align-items-center no-print" role="alert">
            <span>{storageWarning}</span>
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={handleResetDemo}>
              Reset Saved Data
            </button>
          </div>
        )}

        {announcement && (
          <div
            className="alert alert-secondary d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 no-print"
            role="status"
            aria-live="polite"
          >
            <span>{announcement}</span>
            <div className="d-flex gap-2">
              {showPlanShortcut && activeView !== 'plan' && (
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => handleNavigate('plan')}
                >
                  Open Visit Plan
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setAnnouncement('')}
              >
                Dismiss
              </button>
            </div>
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

        {activeView === 'details' && (
          <DetailsView
            location={selectedLocation}
            locationId={selectedLocationId}
            compareIds={appState.compareIds}
            onToggleCompare={handleToggleCompare}
            planStops={appState.plan.stops}
            onAddPlanStop={handleAddPlanStop}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'compare' && (
          <CompareView
            locations={locations}
            compareIds={appState.compareIds}
            requiredFeatures={appState.requiredFeatures}
            onToggleCompare={handleToggleCompare}
            onAddPlanStop={handleAddPlanStop}
            onOpenDetails={handleOpenDetails}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'plan' && (
          <PlanView
            locations={locations}
            plan={appState.plan}
            lastRemoved={lastRemoved}
            onUpdatePlanField={handleUpdatePlanField}
            onMoveStop={handleMoveStop}
            onUpdateDuration={handleUpdateDuration}
            onRemoveStop={handleRemoveStop}
            onUndoRemove={handleUndoRemove}
            onNavigate={handleNavigate}
          />
        )}

        {activeView === 'about' && (
          <AboutView onResetDemo={handleResetDemo} />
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
