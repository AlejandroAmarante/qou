const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require("discord.js");
const { buildEmbed } = require("../../utils/embeds");
const { colors } = require("../../config");
const { getWarnings, clearWarnings } = require("../../utils/database");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("View or clear a member's warning history.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("The user to check")
        .setRequired(true)
    )
    .addBooleanOption((option) =>
      option
        .setName("clear")
        .setDescription("Clear this user's warnings")
        .setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser("user");
    const shouldClear = interaction.options.getBoolean("clear") || false;

    if (shouldClear) {
      clearWarnings(interaction.guild.id, target.id);
      return interaction.reply({
        content: `🧹 Cleared all warnings for ${target.tag}.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    const history = getWarnings(interaction.guild.id, target.id);

    if (history.length === 0) {
      return interaction.reply({
        content: `${target.tag} has no warnings.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    const fields = history.map((warning, index) => ({
      name: `#${index + 1} — <t:${Math.floor(warning.timestamp / 1000)}:R>`,
      value: `Reason: ${warning.reason}\nModerator: <@${warning.moderatorId}>`,
      inline: false,
    }));

    const embed = buildEmbed({
      color: colors.moderation,
      title: `⚠️ Warnings for ${target.tag}`,
      fields,
    });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
