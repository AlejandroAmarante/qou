const cooldowns = new Map();

/**
 * Checks and registers a per-user cooldown for a command. Commands opt in
 * by exporting a `cooldown` (seconds) alongside `data`/`execute` — no
 * cooldown is applied if the property is omitted, so this is fully
 * backward-compatible with existing commands.
 *
 * @returns {number} 0 if the command may run now, otherwise the number of
 *   seconds remaining before it can run again.
 */
function checkCooldown(userId, commandName, cooldownSeconds) {
  if (!cooldownSeconds) return 0;

  const key = `${commandName}:${userId}`;
  const now = Date.now();
  const expiresAt = cooldowns.get(key);

  if (expiresAt && now < expiresAt) {
    return Math.ceil((expiresAt - now) / 1000);
  }

  cooldowns.set(key, now + cooldownSeconds * 1000);
  return 0;
}

module.exports = { checkCooldown };
