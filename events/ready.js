const { presenceIntervalMs } = require("../config");

/**
 * Builds the presence rotation fresh each time it's called, so the
 * guild/user counts stay accurate. The original version built this array
 * once at startup, so "X servers" / "X users" never updated as the bot
 * joined new servers.
 */
function buildActivities(client) {
  return [
    { name: "with commands | /help", type: 0 }, // Playing
    { name: `${client.guilds.cache.size} servers`, type: 3 }, // Watching
    { name: `${client.users.cache.size} users`, type: 3 }, // Watching
    { name: "Spotify", type: 2 }, // Listening
    { name: "Coding Contest", type: 5 }, // Competing
  ];
}

module.exports = {
  name: "ready",
  once: true,
  execute(client) {
    console.log(`✅ Logged in as ${client.user.tag}`);

    let i = 0;
    setInterval(() => {
      const activities = buildActivities(client);
      client.user.setPresence({
        activities: [activities[i % activities.length]],
        status: "online",
      });
      i++;
    }, presenceIntervalMs);
  },
};
