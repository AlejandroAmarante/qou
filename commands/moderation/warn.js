const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { errorReply } = require("../../utils/replies");
const { addWarning } = require("../../utils/database");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("The user to warn")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for the warning")
        .setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser("user");
    const reason = interaction.options.getString("reason") || "No reason provided";

    if (target.id === interaction.user.id) {
      return errorReply(interaction, "You cannot warn yourself.");
    }
    if (target.id === interaction.client.user.id) {
      return errorReply(interaction, "You cannot warn the bot.");
    }

    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (!member) {
      return errorReply(interaction, "That user is not in this server.");
    }
    if (!member.moderatable) {
      return errorReply(interaction, "I cannot warn that user due to role hierarchy.");
    }

    const history = addWarning(interaction.guild.id, target.id, {
      reason,
      moderatorId: interaction.user.id,
    });

    // Intentionally not ephemeral — a warning is meant to be visible in
    // the channel for accountability, unlike other moderation actions.
    await interaction.reply({
      content: `⚠️ <@${target.id}> has been warned (warning #${history.length}). Reason: **${reason}**`,
    });

    try {
      await target.send(`⚠️ You have been warned in **${interaction.guild.name}**. Reason: ${reason}`);
    } catch {
      // User has DMs disabled or blocked the bot
    }
  },
};
