import React from 'react';
import { FEATURE_META, FEATURE_KEYS } from '../utils/features.js';

const TEAM_MEMBERS = [
  { name: 'AHMAD HAIKAL BIN ASZMAN', studentId: '2026128095', role: 'Section 1: App Shell, Navigation & Theme' },
  { name: 'AIZUDDIN BIN ALAUDDIN', studentId: '2026122379', role: 'Section 2: Seed Dataset & Location Directory' },
  { name: '	MOHAMMAD MUZAMMIL BIN IBRAHIM', studentId: '2026132639', role: 'Section 3: Location Details & Compare View' },
  { name: 'ZAHRIF AIZIM BIN ZAHRUL NIZAM', studentId: '2026130519', role: 'Section 4: My Visit Plan, Print & About/Help' }
];

export default function AboutView(props) {
  let featureLegendItems = [];
  for (let i = 0; i < FEATURE_KEYS.length; i++) {
    let key = FEATURE_KEYS[i];
    featureLegendItems.push(
      <li key={key} className="list-group-item d-flex align-items-start gap-2">
        <i className={'bi ' + FEATURE_META[key].icon + ' fs-5 text-primary mt-1'} aria-hidden="true"></i>
        <div>
          <strong>{FEATURE_META[key].label}:</strong>{' '}
          <span className="text-muted">
            Uses <code>true</code> (<strong>Recorded</strong>), <code>false</code> (<strong>Not recorded as available</strong>), or <code>&quot;unknown&quot;</code> (<strong>Information unavailable</strong>).
          </span>
        </div>
      </li>
    );
  }

  let memberRows = [];
  for (let i = 0; i < TEAM_MEMBERS.length; i++) {
    let member = TEAM_MEMBERS[i];
    memberRows.push(
      <tr key={i}>
        <td>{member.name}</td>
        <td><code>{member.studentId}</code></td>
        <td>{member.role}</td>
      </tr>
    );
  }

  return (
    <section aria-labelledby="about-heading">
      <div className="mb-4">
        <h1 id="about-heading" className="h2 mb-1">About Campus Access Guide &amp; Help</h1>
        <p className="text-muted mb-0">
          ITT588 Front-End Technologies &mdash; Fictional Campus Accessibility Directory &amp; Visit Planner
        </p>
      </div>

      <div className="alert alert-warning" role="note">
        <strong>Demonstration Data Notice:</strong> All 20 locations, descriptions, and facility records in this prototype belong to a fictional campus dataset created for coursework demonstration. Do not rely on this prototype for real-world physical navigation or safety decisions.
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h5 mb-3">
                <i className="bi bi-funnel me-2 text-primary" aria-hidden="true"></i>
                How Search &amp; Feature Matching Work
              </h2>
              <ul className="mb-0 ps-3">
                <li className="mb-2">
                  <strong>Combined AND Filtering:</strong> Search text (name and description, case-insensitive), Category, Zone, and checked access features are combined using <code>AND</code> logic.
                </li>
                <li className="mb-2">
                  <strong>Strict Feature Matching:</strong> Checking a required feature matches only locations where that feature is <code>true</code> (<strong>Recorded</strong>). Both <code>false</code> (<strong>Not recorded as available</strong>) and <code>&quot;unknown&quot;</code> (<strong>Information unavailable</strong>) are excluded when that feature is required.
                </li>
                <li>
                  <strong>No Overall Accessibility Rating:</strong> Locations are never labelled &ldquo;Accessible&rdquo; or &ldquo;Inaccessible&rdquo; so students can judge individual features for their own needs.
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h5 mb-3">
                <i className="bi bi-hdd me-2 text-primary" aria-hidden="true"></i>
                Browser Storage &amp; Prototype Limits
              </h2>
              <ul className="mb-0 ps-3">
                <li className="mb-2">
                  <strong>Local Persistence:</strong> Your theme preference, required feature filters, comparison list (up to 3), and visit plan (up to 5 stops) are saved in browser <code>localStorage</code>.
                </li>
                <li className="mb-2">
                  <strong>Device-Specific Storage:</strong> Saved data stays only in this browser on this device and does not sync across devices or accounts.
                </li>
                <li>
                  <strong>Scope Boundaries:</strong> Live facility status, GPS routing, travel/waiting times between stops, and backend databases are outside the scope of this prototype.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <h2 className="h5 mb-3">Recorded Feature Labels</h2>
          <ul className="list-group list-group-flush">
            {featureLegendItems}
          </ul>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <h2 className="h5 mb-3">Group 2 Members &amp; Contributions</h2>
          <div className="table-responsive">
            <table className="table table-bordered align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">Member Name</th>
                  <th scope="col">Student ID</th>
                  <th scope="col">Assigned Role &amp; Contribution</th>
                </tr>
              </thead>
              <tbody>
                {memberRows}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <h2 className="h5 mb-3">Technology Stack, Versions &amp; Credits</h2>
          <ul className="mb-0 ps-3">
            <li className="mb-1"><strong>UI Framework &amp; Build Tool:</strong> React 19 with Vite (JavaScript ES Modules)</li>
            <li className="mb-1"><strong>Styling &amp; Icons:</strong> Bootstrap 5.3.3 and Bootstrap Icons 1.11.3</li>
            <li className="mb-1"><strong>Data &amp; Persistence:</strong> Local static JSON (<code>/data/locations.json</code>) and Web Storage API (<code>localStorage</code>)</li>
            <li><strong>Reference Standards:</strong> W3C WCAG 2.2 Quick Reference and Ben Shneiderman&apos;s Eight Golden Rules of Interface Design</li>
          </ul>
        </div>
      </div>

    </section>
  );
}
