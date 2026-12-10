// Tutorial 7-9 style helper functions: variables, functions, if/else, for loops, arrays, objects

// Find a location object in the array by its ID
export function findLocationById(locations, id) {
  for (let i = 0; i < locations.length; i++) {
    if (locations[i].id === id) {
      return locations[i];
    }
  }
  return null;
}

// Calculate total on-site minutes across all stops
export function calculateTotalMinutes(stops) {
  let total = 0;
  for (let i = 0; i < stops.length; i++) {
    let mins = Number(stops[i].durationMinutes);
    if (mins > 0) {
      total = total + mins;
    }
  }
  return total;
}

// Calculate nominal finish time (with +day offset if past midnight)
export function calculateFinishTime(startTime, totalMinutes) {
  if (!startTime || startTime.indexOf(':') === -1) {
    return '—';
  }

  // Step 1: Split "HH:mm" into hours and minutes
  let parts = startTime.split(':');
  let startHour = Number(parts[0]);
  let startMin = Number(parts[1]);

  if (isNaN(startHour) || isNaN(startMin)) {
    return '—';
  }

  // Step 2: Convert to total minutes and add visit duration
  let totalTime = startHour * 60 + startMin + totalMinutes;

  // Step 3: Check if it crosses into the next day (1440 mins = 24 hours)
  let dayOffset = Math.floor(totalTime / 1440);
  let remaining = totalTime % 1440;
  let endHour = Math.floor(remaining / 60);
  let endMin = remaining % 60;

  // Step 4: Format with leading zeros (e.g., 09:05)
  let hh = endHour < 10 ? '0' + endHour : '' + endHour;
  let mm = endMin < 10 ? '0' + endMin : '' + endMin;

  if (dayOffset > 0) {
    return hh + ':' + mm + ' (+' + dayOffset + ' day)';
  } else {
    return hh + ':' + mm;
  }
}

// Check if a raw duration text is a whole number between 15 and 120
export function validateDurationValue(rawText) {
  let text = String(rawText).trim();
  let num = Number(text);
  let isWholeNumber = text !== '' && text.indexOf('.') === -1 && Number.isInteger(num);

  if (!isWholeNumber) {
    return 'Enter a whole number from 15 to 120 minutes.';
  } else if (num < 15 || num > 120) {
    return 'Duration must be between 15 and 120 minutes.';
  } else {
    return '';
  }
}

// Validate plan title, date, start time, and all stop durations
export function validateVisitPlan(plan, durationInputs) {
  let errors = {};

  // Step 1: Check plan title (5 to 60 characters)
  let title = plan.title.trim();
  if (title.length < 5 || title.length > 60) {
    errors.title = 'Plan title must be between 5 and 60 characters.';
  }

  // Step 2: Check visit date (YYYY-MM-DD)
  if (!plan.visitDate || plan.visitDate.length !== 10) {
    errors.visitDate = 'Please select a valid visit date (YYYY-MM-DD).';
  }

  // Step 3: Check start time (HH:mm)
  if (!plan.startTime || plan.startTime.length !== 5) {
    errors.startTime = 'Please select a valid 24-hour start time (HH:mm).';
  }

  // Step 4: Loop through all stops and validate each duration
  for (let i = 0; i < plan.stops.length; i++) {
    let stop = plan.stops[i];
    let raw = durationInputs[stop.locationId];
    if (raw === undefined) {
      raw = String(stop.durationMinutes);
    }

    let durError = validateDurationValue(raw);
    if (durError !== '') {
      errors['dur_' + stop.locationId] = durError;
    }
  }

  return errors;
}
