// Money is added and compared in integer cents: DECIMAL(10,2) values come back from
// the driver as strings, and float sums like 0.1 + 0.2 would drift.

const toCents = (value) => Math.round(Number(value || 0) * 100);

// For DECIMAL columns: a string with exactly two decimals.
const centsToStorage = (cents) => (cents / 100).toFixed(2);

// For API responses: a plain number.
const centsToNumber = (cents) => Number((cents / 100).toFixed(2));

const toAmount = (value) => centsToNumber(toCents(value));

module.exports = { toCents, centsToStorage, centsToNumber, toAmount };
