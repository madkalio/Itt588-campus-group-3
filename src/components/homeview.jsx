import React from 'react';

export default function HomeView({ totalLocations, onNavigate }) {
  return (
    <section aria-labelledby="home-heading">
      <div className="p-4 p-md-5 mb-4 rounded-3 border hero-card">
        <div className="col-lg-9">
          <span className="badge text-bg-primary mb-2">ITT588 Front-End Technologies Prototype</span>
          <h1 id="home-heading" className="display-5 fw-bold">
            Discover Campus Access Features &amp; Plan Your Visit
          </h1>
          <p className="lead mt-3">
            Compare recorded facility access features across our fictional campus without guesswork.
            We explicitly separate confirmed records from missing data so you can prepare a clear visit plan.
          </p>
          <div className="d-flex flex-wrap gap-3 align-items-center mt-4">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate('directory')}
            >
              <i className="bi bi-search me-2" aria-hidden="true"></i>
              Explore Locations ({totalLocations})
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-lg"
              onClick={() => onNavigate('about')}
            >
              How Feature Labels Work
            </button>
          </div>
        </div>
      </div>

      <h2 className="h4 mb-3">How We Record Facility Information</h2>
      <div className="row g-3">
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h3 className="h6 card-title text-success fw-bold">
                <i className="bi bi-check-circle-fill me-1" aria-hidden="true"></i> Recorded
              </h3>
              <p className="card-text small mb-0">
                The demonstration catalogue explicitly records this feature as present at the location.
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h3 className="h6 card-title text-danger fw-bold">
                <i className="bi bi-x-circle-fill me-1" aria-hidden="true"></i> Not recorded as available
              </h3>
              <p className="card-text small mb-0">
                The catalogue records this feature as absent. It will not match required feature filters.
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h3 className="h6 card-title text-warning-emphasis fw-bold">
                <i className="bi bi-question-circle-fill me-1" aria-hidden="true"></i> Information unavailable
              </h3>
              <p className="card-text small mb-0">
                No verified record exists in the dataset. Never assumed to be available or unavailable.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}