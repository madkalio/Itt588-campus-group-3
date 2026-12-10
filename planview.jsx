import React, { useState } from 'react';
import { FEATURE_META, FEATURE_KEYS, getFeatureStatus } from '../utils/features.js';
import {
  findLocationById,
  calculateTotalMinutes,
  calculateFinishTime,
  validateDurationValue,
  validateVisitPlan
} from '../utils/planhelper.js';

export default function PlanView({
  locations,
  plan,
  lastRemoved,
  onUpdatePlanField,
  onMoveStop,
  onUpdateDuration,
  onRemoveStop,
  onUndoRemove,
  onNavigate
}) {
  const [errors, setErrors] = useState({});
  const [durationInputs, setDurationInputs] = useState({});
  const [printMessage, setPrintMessage] = useState('');

  // Step 1: Match each saved stop ID with its full location object (for loop)
  let resolvedStops = [];
  for (let i = 0; i < plan.stops.length; i++) {
    let stop = plan.stops[i];
    let loc = findLocationById(locations, stop.locationId);
    if (loc !== null) {
      resolvedStops.push({
        locationId: stop.locationId,
        durationMinutes: stop.durationMinutes,
        loc: loc
      });
    }
  }

  // Step 2: Calculate live totals using our helper functions
  let totalMinutes = calculateTotalMinutes(resolvedStops);
  let nominalFinish = calculateFinishTime(plan.startTime, totalMinutes);

  // Step 3: Handle typing a new stop duration
  function handleDurationChange(locationId, raw) {
    let nextInputs = { ...durationInputs };
    nextInputs[locationId] = raw;
    setDurationInputs(nextInputs);

    let errMsg = validateDurationValue(raw);
    let nextErrors = { ...errors };

    if (errMsg === '') {
      onUpdateDuration(locationId, Number(raw.trim()));
      delete nextErrors['dur_' + locationId];
    } else {
      nextErrors['dur_' + locationId] = errMsg;
    }

    setErrors(nextErrors);
  }

  // Step 4: Validate and trigger browser print
  function handlePrint() {
    setPrintMessage('');

    if (resolvedStops.length === 0) {
      setPrintMessage('Your visit plan is empty. Add at least one stop from the Directory before printing.');
      return;
    }

    let validationErrors = validateVisitPlan(plan, durationInputs);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setPrintMessage('Please fix the highlighted plan fields before printing.');
      return;
    }

    window.print();
  }

  // Step 5: Build the ordered list of stops using a for loop
  let stopItems = [];
  for (let i = 0; i < resolvedStops.length; i++) {
    let stop = resolvedStops[i];
    let durVal = durationInputs[stop.locationId];
    if (durVal === undefined) {
      durVal = String(stop.durationMinutes);
    }
    let durErr = errors['dur_' + stop.locationId];

    // Build feature badges for this stop (nested for loop)
    let featureBadges = [];
    for (let j = 0; j < FEATURE_KEYS.length; j++) {
      let key = FEATURE_KEYS[j];
      let status = getFeatureStatus(stop.loc[key]);
      featureBadges.push(
        <span key={key} className={'status-pill ' + status.badgeClass}>
          {FEATURE_META[key].label}: {status.text}
        </span>
      );
    }

    stopItems.push(
      <li key={stop.locationId} className="list-group-item p-3">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
          <div>
            <strong className="fs-5">{stop.loc.name}</strong>
            <div className="small text-muted">
              {stop.loc.category} &bull; {stop.loc.zone} Zone &bull; ID: {stop.loc.id}
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2 no-print">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              disabled={i === 0}
              onClick={() => onMoveStop(i, -1)}
              aria-label={'Move ' + stop.loc.name + ' up'}
            >
              Up
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              disabled={i === resolvedStops.length - 1}
              onClick={() => onMoveStop(i, 1)}
              aria-label={'Move ' + stop.loc.name + ' down'}
            >
              Down
            </button>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={() => onRemoveStop(stop.locationId)}
            >
              Remove
            </button>
          </div>
        </div>

        <div className="mt-2 d-flex flex-wrap align-items-center gap-2">
          <label htmlFor={'dur-' + stop.locationId} className="form-label mb-0 small fw-semibold">
            Duration (15–120 mins):
          </label>
          <input
            id={'dur-' + stop.locationId}
            type="text"
            inputMode="numeric"
            className={'form-control form-control-sm no-print ' + (durErr ? 'is-invalid' : '')}
            style={{ width: '90px' }}
            value={durVal}
            onChange={(e) => handleDurationChange(stop.locationId, e.target.value)}
          />
          <span className="print-only fw-semibold">{stop.durationMinutes} minutes</span>
          {durErr && <span className="text-danger small no-print">{durErr}</span>}
        </div>

        <div className="d-flex flex-wrap gap-2 mt-2">
          {featureBadges}
        </div>
      </li>
    );
  }

  return (
    <section aria-labelledby="plan-heading">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 no-print">
        <div>
          <h1 id="plan-heading" className="h2 mb-1">My Visit Plan ({resolvedStops.length}/5 stops)</h1>
          <p className="text-muted small mb-0">
            Enter your visit details, order up to 5 stops, and print your plan.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handlePrint}>
          <i className="bi bi-printer me-1" aria-hidden="true"></i>
          Print Plan
        </button>
      </div>

      {printMessage && (
        <div className="alert alert-warning no-print" role="alert">
          {printMessage}
        </div>
      )}

      {lastRemoved && (
        <div className="alert alert-info d-flex justify-content-between align-items-center no-print" role="status">
          <span>Removed <strong>{lastRemoved.name}</strong> from your plan.</span>
          <button type="button" className="btn btn-sm btn-primary" onClick={onUndoRemove}>
            Undo Removal
          </button>
        </div>
      )}

      {/* Plan Details Form (hidden on print) */}
      <form className="card p-3 mb-4 no-print" onSubmit={(e) => e.preventDefault()} noValidate>
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="plan-title" className="form-label fw-semibold">
              Plan Title <span className="text-muted fw-normal small">(5 to 60 characters)</span>
            </label>
            <input
              id="plan-title"
              type="text"
              className={'form-control ' + (errors.title ? 'is-invalid' : '')}
              value={plan.title}
              onChange={(e) => onUpdatePlanField('title', e.target.value)}
              aria-describedby="plan-title-err"
            />
            {errors.title && <div id="plan-title-err" className="invalid-feedback">{errors.title}</div>}
          </div>

          <div className="col-sm-6 col-md-3">
            <label htmlFor="plan-date" className="form-label fw-semibold">Visit Date</label>
            <input
              id="plan-date"
              type="date"
              className={'form-control ' + (errors.visitDate ? 'is-invalid' : '')}
              value={plan.visitDate}
              onChange={(e) => onUpdatePlanField('visitDate', e.target.value)}
              aria-describedby="plan-date-err"
            />
            {errors.visitDate && <div id="plan-date-err" className="invalid-feedback">{errors.visitDate}</div>}
          </div>

          <div className="col-sm-6 col-md-3">
            <label htmlFor="plan-time" className="form-label fw-semibold">Start Time (24h)</label>
            <input
              id="plan-time"
              type="time"
              className={'form-control ' + (errors.startTime ? 'is-invalid' : '')}
              value={plan.startTime}
              onChange={(e) => onUpdatePlanField('startTime', e.target.value)}
              aria-describedby="plan-time-err"
            />
            {errors.startTime && <div id="plan-time-err" className="invalid-feedback">{errors.startTime}</div>}
          </div>
        </div>
      </form>

      {/* Print-Only Header */}
      <div className="print-only mb-3 pb-2 border-bottom">
        <h1 className="h3 mb-1">{plan.title.trim() || 'Campus Visit Plan'}</h1>
        <p className="mb-1">
          <strong>Date:</strong> {plan.visitDate || '—'} &nbsp;|&nbsp; <strong>Start Time:</strong> {plan.startTime || '—'}
        </p>
        <p className="small mb-0">
          <strong>Demonstration Data Only:</strong> Fictional campus records. Travel and waiting times are excluded.
        </p>
      </div>

      {/* Live Summary */}
      <div className="card p-3 mb-4 bg-body-tertiary">
        <div className="d-flex flex-wrap gap-4">
          <div><strong>Stops:</strong> {resolvedStops.length}</div>
          <div><strong>Total On-Site Duration:</strong> {totalMinutes} minutes</div>
          <div><strong>Nominal Finish:</strong> {nominalFinish}</div>
        </div>
        <p className="small text-muted mb-0 mt-1">
          Note: Nominal finish excludes travel and waiting time between stops.
        </p>
      </div>

      {/* Ordered Stops List */}
      {resolvedStops.length === 0 ? (
        <div className="p-5 text-center border rounded-3 no-print">
          <p className="mb-3">Your visit plan has no stops yet. Add up to 5 locations from the directory.</p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('directory')}>
            Explore Locations
          </button>
        </div>
      ) : (
        <ol className="list-group list-group-numbered">
          {stopItems}
        </ol>
      )}
    </section>
  );
}
