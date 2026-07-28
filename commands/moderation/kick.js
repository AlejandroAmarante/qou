const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { errorReply, ephemeralReply } = require("../../utils/replies");
const { canModerate } = require("../../utils/moderation");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member from the server")
    .addUserOption((option) =>
      option
        .setName("target")
        .setDescription("The member to kick")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for the kick")
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .setDMPermission(false),

  async execute(interaction) {
    // getMember() resolves via cache/API and returns null rather than
    // throwing if the user isn't in the guild — the original getUser() +
    // unguarded fetch() would throw an unhandled rejection in that case.
    const target = interaction.options.getMember("target");
    const reason = interaction.options.getString("reason") || "No reason provided";

    const check = canModerate(interaction, target);
    if (!check.allowed) {
      return errorReply(interaction, check.reason);
    }

    if (!target.kickable) {
      return errorReply(interaction, "I can't kick this user.");
    }

    try {
      await target.kick(reason);
      await ephemeralReply(interaction, {
        content: `✅ Kicked ${target.user.tag} | Reason: ${reason}`,
      });
    } catch (err) {
      console.error("Failed to kick member:", err);
      await errorReply(interaction, "Failed to kick the user.");
    }
  },
};
