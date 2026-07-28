const fs = require("node:fs");
const path = require("node:path");

/**
 * Recursively walks a directory and requires every .js file found.
 * Used by both index.js (commands + events) and deploy-commands.js
 * (commands only) so the traversal logic only needs to exist once.
 *
 * @param {string} dir - Directory to walk.
 * @param {string} [baseDir] - Root used to compute relativeFolder (internal, for recursion).
 * @returns {{ filePath: string, relativeFolder: string|null, module: any }[]}
 */
function loadModules(dir, baseDir = dir) {
  // Resolved defensively so `require(fullPath)` always gets an absolute
  // path — a relative path here would be resolved by Node relative to
  // this file's own directory (utils/), not the caller's.
  const resolvedDir = path.resolve(dir);
  const resolvedBase = path.resolve(baseDir);

  const results = [];
  const entries = fs.readdirSync(resolvedDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(resolvedDir, entry.name);

    if (entry.isDirectory()) {
      results.push(...loadModules(fullPath, resolvedBase));
      continue;
    }

    if (!entry.name.endsWith(".js")) continue;

    const relativeFolder = path
      .relative(resolvedBase, resolvedDir)
      .split(path.sep)
      .filter(Boolean)
      .join("/");

    results.push({
      filePath: fullPath,
      relativeFolder: relativeFolder || null,
      module: require(fullPath),
    });
  }

  return results;
}

module.exports = { loadModules };
