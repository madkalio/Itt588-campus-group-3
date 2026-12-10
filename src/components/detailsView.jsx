import React from 'react';
import { FEATURE_META, FEATURE_KEYS, getFeatureStatus } from '../utils/features.js';

export default function DetailsView({
  location,
  locationId,
  compareIds,
  onToggleCompare,
  planStops,
  onAddPlanStop,
  onNavigate
}) {
  // Step 1: Handle missing or unknown location ID
  if (!location) {
    return (
      <section className="p-4 border rounded-3 text-center" aria-labelledby="missing-heading">
        <h1 id="missing-heading" className="h3 mb-2">Location Not Found</h1>
        <p className="text-muted mb-3">
          No demonstration location matches ID <code>{locationId || 'unknown'}</code>.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('directory')}>
          Back to Location Directory
        </button>
      </section>
    );
  }

  // Step 2: Check if this location is already in Compare (for loop + if)
  let inCompare = false;
  for (let i = 0; i < compareIds.length; i++) {
    if (compareIds[i] === location.id) {
      inCompare = true;
      break;
    }
  }

  // Step 3: Check if this location is already in Visit Plan (for loop + if)
  let inPlan = false;
  for (let i = 0; i < planStops.length; i++) {
    if (planStops[i].locationId === location.id) {
      inPlan = true;
      break;
    }
  }

  // Step 4: Build the static campus zone schematic boxes (array + for loop)
  let zones = ['North', 'Central', 'South'];
  let zoneBoxes = [];
  for (let i = 0; i < zones.length; i++) {
    let z = zones[i];
    let isCurrent = location.zone === z;
    let boxClass = isCurrent
      ? 'p-2 rounded border text-center small fw-semibold bg-primary text-white border-primary'
      : 'p-2 rounded border text-center small fw-semibold bg-body-tertiary';

    zoneBoxes.push(
      <div key={z} className={boxClass}>
        {z} Zone {isCurrent ? '— Selected Location' : ''}
      </div>
    );
  }

  // Step 5: Build the 4 recorded access feature rows (for loop)
  let featureItems = [];
  for (let i = 0; i < FEATURE_KEYS.length; i++) {
    let key = FEATURE_KEYS[i];
    let status = getFeatureStatus(location[key]);

    featureItems.push(
      <li key={key} className="list-group-item d-flex justify-content-between align-items-center">
        <span>
          <i className={'bi ' + FEATURE_META[key].icon + ' me-2'} aria-hidden="true"></i>
          {FEATURE_META[key].label}
        </span>
        <span className={'status-pill ' + status.badgeClass}>
          <i className={'bi ' + status.icon + ' me-1'} aria-hidden="true"></i>
          {status.text}
        </span>
      </li>
    );
  }

  // Step 6: Button click functions
  function handleBackClick() {
    onNavigate('directory');
  }

  function handleCompareClick() {
    onToggleCompare(location.id);
  }

  function handlePlanClick() {
    onAddPlanStop(location.id);
  }

  return (
    <section aria-labelledby="details-heading">
      <button
        type="button"
        className="btn btn-outline-secondary btn-sm mb-3"
        onClick={handleBackClick}
      >
        <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>
        Back to Directory
      </button>

      <div className="card p-4">
        <div className="row g-4">
          <div className="col-md-5">
            {location.imagePath ? (
              <img
                src={location.imagePath}
                alt={'Demonstration view of ' + location.name}
                className="img-fluid rounded border w-100"
              />
            ) : (
              <div
                className="border rounded p-4 text-center bg-body-tertiary d-flex flex-column justify-content-center"
                style={{ minHeight: '200px' }}
                role="img"
                aria-label={'Labelled placeholder image for ' + location.name}
              >
                <i className="bi bi-building fs-1 text-muted mb-2" aria-hidden="true"></i>
                <strong>{location.name}</strong>
                <span className="small text-muted">Demo Placeholder ({location.category})</span>
              </div>
            )}

            <div className="mt-3 p-3 border rounded">
              <h2 className="h6 fw-bold mb-2">Campus Zone Schematic</h2>
              <div className="d-flex flex-column gap-1 mb-2" aria-hidden="true">
                {zoneBoxes}
              </div>
              <p className="small mb-0">
                <strong>Schematic text equivalent:</strong> The fictional campus runs from North to Central to South.{' '}
                <strong>{location.name}</strong> is in the <strong>{location.zone} Zone</strong> ({location.zoneDescription}).
              </p>
            </div>
          </div>

          <div className="col-md-7">
            <div className="d-flex gap-2 mb-2">
              <span className="badge text-bg-light border text-dark">{location.category}</span>
              <span className="badge text-bg-info-subtle text-dark border">Zone: {location.zone}</span>
              <span className="badge text-bg-secondary">ID: {location.id}</span>
            </div>

            <h1 id="details-heading" className="h2 mb-2">{location.name}</h1>
            <p className="mb-3">{location.description}</p>

            <h2 className="h5 mb-2">Recorded Access Features</h2>
            <ul className="list-group mb-4">
              {featureItems}
            </ul>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className={inCompare ? 'btn btn-secondary' : 'btn btn-outline-secondary'}
                onClick={handleCompareClick}
              >
                {inCompare ? 'Remove from Compare' : '+ Add to Compare'}
              </button>
              <button
                type="button"
                className={inPlan ? 'btn btn-success' : 'btn btn-primary'}
                onClick={handlePlanClick}
              >
                {inPlan ? 'In Visit Plan' : '+ Add to Visit Plan'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
