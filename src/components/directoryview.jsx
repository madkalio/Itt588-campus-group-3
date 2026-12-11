import React, { useState, useMemo } from 'react';
import { FEATURE_META, FEATURE_KEYS, getFeatureStatus, filterAndSortLocations } from '../utils/features.js';

export default function DirectoryView({
  locations,
  loadError,
  onRetryLoad,
  requiredFeatures,
  onChangeRequiredFeatures,
  compareIds,
  onToggleCompare,
  planStops,
  onAddPlanStop,
  onOpenDetails
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [zone, setZone] = useState('');
  const [sort, setSort] = useState('asc');

  const results = useMemo(
    () => filterAndSortLocations(locations, { search, category, zone, requiredFeatures, sort }),
    [locations, search, category, zone, requiredFeatures, sort]
  );

  const handleToggleFeature = (key) => {
    const next = requiredFeatures.includes(key)
      ? requiredFeatures.filter((k) => k !== key)
      : [...requiredFeatures, key];
    onChangeRequiredFeatures(next);
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setZone('');
    setSort('asc');
    onChangeRequiredFeatures([]);
  };

  return (
    <section aria-labelledby="dir-heading">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h1 id="dir-heading" className="h2 mb-1">Campus Location Directory</h1>
          <p className="text-muted mb-0">
            Filter recorded facilities. Only confirmed <strong>Recorded</strong> features satisfy feature requirements.
          </p>
        </div>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleClearFilters}>
          <i className="bi bi-arrow-counterclockwise me-1" aria-hidden="true"></i>
          Clear Filters
        </button>
      </div>

      {loadError && (
        <div className="alert alert-danger" role="alert">
          <h2 className="h6 fw-bold mb-1">Unable to load demonstration locations</h2>
          <p className="mb-2 small">Ensure <code>public/data/locations.json</code> exists and the dev server is running.</p>
          <button type="button" className="btn btn-danger btn-sm" onClick={onRetryLoad}>
            Retry Loading Catalogue
          </button>
        </div>
      )}

      <form
        className="card p-3 mb-4"
        aria-label="Filter campus locations"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="row g-3">
          <div className="col-md-5">
            <label htmlFor="filter-search" className="form-label fw-semibold">
              Search name or description
            </label>
            <input
              type="search"
              id="filter-search"
              className="form-control"
              placeholder="e.g. library, lab, quiet, lakeside..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="col-sm-6 col-md-3">
            <label htmlFor="filter-category" className="form-label fw-semibold">Category</label>
            <select
              id="filter-category"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories (4)</option>
              <option value="Library">Library</option>
              <option value="Teaching">Teaching</option>
              <option value="Student Services">Student Services</option>
              <option value="Recreation">Recreation</option>
            </select>
          </div>

          <div className="col-sm-6 col-md-2">
            <label htmlFor="filter-zone" className="form-label fw-semibold">Campus Zone</label>
            <select
              id="filter-zone"
              className="form-select"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
            >
              <option value="">All Zones (3)</option>
              <option value="North">North</option>
              <option value="Central">Central</option>
              <option value="South">South</option>
            </select>
          </div>

          <div className="col-md-2">
            <label htmlFor="filter-sort" className="form-label fw-semibold">Sort by Name</label>
            <select
              id="filter-sort"
              className="form-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="asc">Name: A to Z</option>
              <option value="desc">Name: Z to A</option>
            </select>
          </div>

          <div className="col-12">
            <fieldset className="border rounded p-2 px-3">
              <legend className="float-none w-auto px-2 fs-6 fw-semibold mb-1">
                Required Access Features (must be Recorded)
              </legend>
              <div className="d-flex flex-wrap gap-3">
                {FEATURE_KEYS.map((key) => (
                  <div className="form-check" key={key}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`feat-${key}`}
                      checked={requiredFeatures.includes(key)}
                      onChange={() => handleToggleFeature(key)}
                    />
                    <label className="form-check-label" htmlFor={`feat-${key}`}>
                      {FEATURE_META[key].label}
                    </label>
                  </div>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </form>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <p className="mb-0 fw-semibold" aria-live="polite">
          Showing {results.length} of {locations.length} locations
        </p>
        <div className="d-flex flex-wrap gap-1 align-items-center">
          {search.trim() && <span className="badge text-bg-secondary">Search: &ldquo;{search.trim()}&rdquo;</span>}
          {category && <span className="badge text-bg-secondary">Category: {category}</span>}
          {zone && <span className="badge text-bg-secondary">Zone: {zone}</span>}
          {requiredFeatures.length > 0 ? (
            requiredFeatures.map((k) => (
              <span className="badge text-bg-primary" key={k}>
                Requires: {FEATURE_META[k].label}
              </span>
            ))
          ) : (
            <span className="badge text-bg-secondary">All features unrestricted</span>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="text-center p-5 border rounded-3">
          <i className="bi bi-search fs-1 text-muted d-block mb-2" aria-hidden="true"></i>
          <h2 className="h5">No locations match all selected filters</h2>
          <p className="text-muted small mb-3">
            Locations marked <em>Information unavailable</em> or <em>Not recorded as available</em> are excluded when a feature is required.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleClearFilters}>
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="row g-3">
          {results.map((loc) => {
            const inCompare = compareIds.includes(loc.id);
            const inPlan = planStops.some((s) => s.locationId === loc.id);
            return (
              <div className="col-md-6 col-lg-4" key={loc.id}>
                <article className="card h-100">
                  <div style={{ height: '160px', overflow: 'hidden', backgroundColor: '#e9ecef' }}>
                    <img
                      src={loc.imagePath || `/images/${loc.id}.jpg`}
                      alt={`Exterior view of ${loc.name}`}
                      className="card-img-top w-100 h-100"
                      style={{ objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/L001.jpg';
                      }}
                    />
                  </div>

                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <span className="badge text-bg-light border text-dark">{loc.category}</span>
                      <span className="badge text-bg-info-subtle border">Zone: {loc.zone}</span>
                    </div>
                    <h2 className="h5 card-title mb-1">{loc.name}</h2>
                    <p className="small text-muted mb-2">ID: {loc.id}</p>
                    <p className="card-text small mb-3">{loc.description}</p>

                    <ul className="list-unstyled mb-3 mt-auto" aria-label={`Recorded access features for ${loc.name}`}>
                      {FEATURE_KEYS.map((key) => {
                        const status = getFeatureStatus(loc[key]);
                        return (
                          <li
                            key={key}
                            className="d-flex justify-content-between align-items-center py-1 border-bottom small"
                          >
                            <span>
                              <i className={`bi ${FEATURE_META[key].icon} me-1`} aria-hidden="true"></i>
                              {FEATURE_META[key].label}
                            </span>
                            <span className={`status-pill ${status.badgeClass}`}>
                              <i className={`bi ${status.icon} me-1`} aria-hidden="true"></i>
                              {status.text}
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="d-flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm flex-grow-1"
                        onClick={() => onOpenDetails(loc.id)}
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        className={`btn ${inCompare ? 'btn-secondary' : 'btn-outline-secondary'} btn-sm`}
                        onClick={() => onToggleCompare(loc.id)}
                      >
                        {inCompare ? 'In Compare' : '+ Compare'}
                      </button>
                      <button
                        type="button"
                        className={`btn ${inPlan ? 'btn-success' : 'btn-primary'} btn-sm`}
                        onClick={() => onAddPlanStop(loc.id)}
                      >
                        {inPlan ? 'In Plan' : '+ Plan'}
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
