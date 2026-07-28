const { MessageFlags } = require("discord.js");

/**
 * Sends an ephemeral reply, safely handling both fresh and
 * already-deferred/replied interactions. Several commands used to
 * hand-roll this same deferred/replied check individually.
 */
async function ephemeralReply(interaction, content) {
  const payload = typeof content === "string" ? { content } : { ...content };

  if (interaction.deferred || interaction.replied) {
    // The ephemeral flag is set at the initial defer/reply and can't be
    // changed afterward, so it's dropped here rather than resent.
    delete payload.flags;
    return interaction.editReply(payload);
  }

  payload.flags = MessageFlags.Ephemeral;
  return interaction.reply(payload);
}

/** Standardized ❌ error reply. */
async function errorReply(interaction, message) {
  return ephemeralReply(interaction, `❌ ${message}`);
}

module.exports = { ephemeralReply, errorReply };
