/**
 * Shared, bot-wide constants. Centralizing these means a color or limit
 * only ever needs to change in one place instead of hunting through
 * every command file.
 */
module.exports = {
  colors: {
    primary: 0x00ffcc, // ping, stats, help
    brand: 0x5865f2, // userinfo, checkperms (Discord blurple)
    info: 0x3498db, // poll
    success: 0x33cc33, // roll
    warning: 0xe67e22, // remindme
    danger: 0xe74c3c, // generic error embeds (reserved for future use)
    fun: 0x9933ff, // 8ball
    moderation: 0x9b59b6, // roles, warnings
    teal: 0x1abc9c, // serverinfo
    gold: 0xffff00, // coinflip
  },

  limits: {
    // Discord's own timeout (mute) cap is 28 days.
    maxTimeoutMinutes: 28 * 24 * 60,
    // setTimeout() uses a 32-bit signed int internally; anything larger
    // overflows and fires immediately instead of erroring.
    maxReminderMs: 2147483647,
    purgeMax: 100,
  },

  presenceIntervalMs: 30 * 1000,
};
