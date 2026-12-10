import React from 'react';
import { FEATURE_META, FEATURE_KEYS, getFeatureStatus } from '../utils/features.js';
import { findLocationById } from '../utils/planhelper.js';

export default function CompareView({
  locations,
  compareIds,
  requiredFeatures,
  onToggleCompare,
  onAddPlanStop,
  onOpenDetails,
  onNavigate
}) {
  // Step 1: Find all selected location objects using a for loop
  let chosen = [];
  for (let i = 0; i < compareIds.length; i++) {
    let loc = findLocationById(locations, compareIds[i]);
    if (loc !== null) {
      chosen.push(loc);
    }
  }

  // Step 2: Build active feature preference badges
  let prefBadges = [];
  for (let i = 0; i < requiredFeatures.length; i++) {
    let key = requiredFeatures[i];
    prefBadges.push(
      <span key={key} className="badge text-bg-primary me-1">
        {FEATURE_META[key].label}
      </span>
    );
  }

  // Step 3: Build table header, category, zone, and action cells
  let headerCells = [];
  let categoryCells = [];
  let zoneCells = [];
  let actionCells = [];

  for (let i = 0; i < chosen.length; i++) {
    let loc = chosen[i];

    headerCells.push(
      <th scope="col" key={loc.id}>
        <div className="fw-bold">{loc.name}</div>
        <div className="small text-muted fw-normal">{loc.id}</div>
      </th>
    );

    categoryCells.push(<td key={loc.id}>{loc.category}</td>);
    zoneCells.push(<td key={loc.id}>{loc.zone}</td>);

    actionCells.push(
      <td key={loc.id}>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => onOpenDetails(loc.id)}
          >
            Details
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onAddPlanStop(loc.id)}
          >
            + Plan
          </button>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => onToggleCompare(loc.id)}
          >
            Remove
          </button>
        </div>
      </td>
    );
  }

  // Step 4: Build the 4 aligned feature rows (nested for loop)
  let featureRows = [];
  for (let i = 0; i < FEATURE_KEYS.length; i++) {
    let key = FEATURE_KEYS[i];
    let rowCells = [];

    for (let j = 0; j < chosen.length; j++) {
      let loc = chosen[j];
      let status = getFeatureStatus(loc[key]);

      rowCells.push(
        <td key={loc.id}>
          <span className={'status-pill ' + status.badgeClass}>
            <i className={'bi ' + status.icon + ' me-1'} aria-hidden="true"></i>
            {status.text}
          </span>
        </td>
      );
    }

    featureRows.push(
      <tr key={key}>
        <th scope="row">
          <i className={'bi ' + FEATURE_META[key].icon + ' me-1'} aria-hidden="true"></i>
          {FEATURE_META[key].label}
        </th>
        {rowCells}
      </tr>
    );
  }

  return (
    <section aria-labelledby="compare-heading">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 id="compare-heading" className="h2 mb-1">Compare Locations ({chosen.length}/3)</h1>
          <p className="text-muted small mb-0">
            Side-by-side recorded features. Missing data is shown explicitly as <em>Information unavailable</em>.
          </p>
        </div>
        <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => onNavigate('directory')}>
          Browse Directory
        </button>
      </div>

      <div className="mb-3 small">
        <strong>Your active feature preferences: </strong>
        {prefBadges.length > 0 ? (
          prefBadges
        ) : (
          <span className="badge text-bg-secondary">All features unrestricted</span>
        )}
      </div>

      {chosen.length === 0 ? (
        <div className="p-5 text-center border rounded-3">
          <p className="mb-3">No locations selected for comparison yet. You can compare up to 3 locations.</p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('directory')}>
            Explore Locations
          </button>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <thead>
              <tr>
                <th scope="col" style={{ width: '22%' }}>Field</th>
                {headerCells}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Category</th>
                {categoryCells}
              </tr>
              <tr>
                <th scope="row">Campus Zone</th>
                {zoneCells}
              </tr>
              {featureRows}
              <tr>
                <th scope="row">Actions</th>
                {actionCells}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
