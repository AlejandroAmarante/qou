const UNIT_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

/**
 * Parses a shorthand duration string like "10s", "5m", "2h", "1d" into
 * milliseconds. Returns null for anything that doesn't fully match
 * (the original regex wasn't anchored, so "10s5m" would silently pass).
 */
function parseDuration(input) {
  const match = /^(\d+)(s|m|h|d)$/.exec(String(input).trim());
  if (!match) return null;

  const value = parseInt(match[1], 10);
  if (value <= 0) return null;

  return value * UNIT_MS[match[2]];
}

module.exports = { parseDuration, UNIT_MS };
