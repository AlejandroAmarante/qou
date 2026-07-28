const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { errorReply, ephemeralReply } = require("../../utils/replies");
const { canModerate } = require("../../utils/moderation");
const { limits } = require("../../config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("mute")
    .setDescription("Timeout (mute) a user for a specified time in minutes")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) =>
      option
        .setName("target")
        .setDescription("The member to mute")
        .setRequired(true)
    )
    .addIntegerOption((option) =>
      option
        .setName("minutes")
        .setDescription("How many minutes to mute the user")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for the mute")
        .setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getMember("target");
    const minutes = interaction.options.getInteger("minutes");
    const reason = interaction.options.getString("reason") || "No reason provided";

    const check = canModerate(interaction, target);
    if (!check.allowed) {
      return errorReply(interaction, check.reason);
    }

    if (minutes < 1 || minutes > limits.maxTimeoutMinutes) {
      return errorReply(
        interaction,
        `Minutes must be between 1 and ${limits.maxTimeoutMinutes} (Discord's 28-day timeout cap).`
      );
    }

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return errorReply(interaction, "I do not have permission to mute members.");
    }

    try {
      await target.timeout(minutes * 60 * 1000, reason);

      await ephemeralReply(interaction, {
        content: `✅ ${target.user.tag} has been muted for **${minutes}** minutes.\n📝 Reason: ${reason}`,
      });
    } catch (err) {
      console.error("Failed to mute member:", err);
      await errorReply(interaction, "Failed to mute the user.");
    }
  },
};
