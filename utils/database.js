const fs = require("node:fs");
const path = require("node:path");

const DB_PATH = path.join(__dirname, "..", "data", "warnings.json");

/**
 * Minimal JSON-file storage for moderation warnings. The original /warn
 * command had a "TODO: save to a database" that was never implemented,
 * so warnings vanished immediately. This is intentionally simple —
 * no new dependencies — and structured so it's easy to swap for a real
 * database (SQLite, Postgres, etc.) later without touching the commands
 * that call it.
 *
 * Shape: { [guildId]: { [userId]: [{ reason, moderatorId, timestamp }] } }
 */

function readAll() {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") return {};
    console.error("Failed to read warnings database:", err);
    return {};
  }
}

function writeAll(data) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function addWarning(guildId, userId, { reason, moderatorId, timestamp = Date.now() }) {
  const data = readAll();
  data[guildId] ??= {};
  data[guildId][userId] ??= [];
  data[guildId][userId].push({ reason, moderatorId, timestamp });
  writeAll(data);
  return data[guildId][userId];
}

function getWarnings(guildId, userId) {
  const data = readAll();
  return data[guildId]?.[userId] ?? [];
}

function clearWarnings(guildId, userId) {
  const data = readAll();
  if (data[guildId]) delete data[guildId][userId];
  writeAll(data);
}

module.exports = { addWarning, getWarnings, clearWarnings };
