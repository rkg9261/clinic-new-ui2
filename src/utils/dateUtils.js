/**
 * Normalizes any UTC string (ISO or MySQL format) into a valid UTC Date object
 */
function addMinutes(isoString, minutes) {
  const date = new Date(isoString);
  date.setMinutes(date.getMinutes() + minutes);
  return date.toISOString();
}

export const timeAdder = (originalTime) => {
  //const originalTime = '2026-12-17T10:51:48.000Z';
  const updatedTime = addMinutes(originalTime, 330);

  return updatedTime;
};
const parseUtcDate = (utcInput) => {
  if (!utcInput) return null;

  // Handle Unix timestamps (numbers)
  if (typeof utcInput === 'number') {
    return new Date(utcInput);
  }

  let normalized = String(utcInput).trim();

  // Handle MySQL/SQL format "YYYY-MM-DD HH:MM:SS"
  if (normalized.includes(' ') && !normalized.includes('T')) {
    normalized = normalized.replace(' ', 'T');
  }

  // Append 'Z' if no timezone offset is present
  if (!normalized.endsWith('Z') && !/[+-]\d{2}:?\d{2}$/.test(normalized)) {
    normalized += 'Z';
  }

  const date = new Date(normalized);
  return isNaN(date.getTime()) ? null : date;
};

/**
 * Formats UTC to IST Date & Time (e.g., "17 Dec 2026, 07:15 pm")
 */
export const formatToIST = (utcInput) => {
  const date = parseUtcDate(utcInput);
  if (!date) return 'N/A';

  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

/**
 * Formats UTC to IST Date only (e.g., "17 Dec 2026")
 */
export const formatToISTDate = (utcInput) => {
  const date = parseUtcDate(utcInput);
  if (!date) return 'N/A';

  return date.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Formats UTC to YYYY-MM-DD in IST for <input type="date" />
 */
export const formatToISTInputDate = (utcInput) => {
  const date = parseUtcDate(utcInput);
  if (!date) return '';

  return date.toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata',
  });
};

/**
 * Converts MySQL UTC DATETIME ("2026-12-17 13:50:00") to IST Date & Time
 */
export const mysqlUtcToIst = (mysqlDateTime) => {
  if (!mysqlDateTime) return '';

  // Convert "2026-12-17 13:50:00" -> "2026-12-17T13:50:00Z"
  ///
  const utcIsoString = mysqlDateTime.trim().replace(' ', 'T') + 'Z';
  console.log('utcIsoString', utcIsoString);
  const date = new Date(utcIsoString);
  console.log('date', date);

  if (isNaN(date.getTime())) return 'Invalid Date';

  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
};

// Usage:
// mysqlUtcToIst("2026-12-17 13:50:00")
// Output: "17 Dec 2026, 07:20:00 pm"
