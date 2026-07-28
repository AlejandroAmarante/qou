const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { buildEmbed } = require("../../utils/embeds");
const { colors } = require("../../config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("roles")
    .setDescription("List all roles in the server."),
  async execute(interaction) {
    const roles = interaction.guild.roles.cache
      .filter((r) => r.name !== "@everyone")
      .map((r) => r.name)
      .join(", ");

    // Embed descriptions cap out at 4096 characters — servers with a
    // very large number of roles could otherwise hit that limit and fail.
    let description = roles.length > 0 ? roles : "No roles found.";
    if (description.length > 4096) {
      description = description.slice(0, 4093) + "...";
    }

    const embed = buildEmbed({
      color: colors.moderation,
      title: "🎭 Server Roles",
      description,
    });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
