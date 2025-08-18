const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("roles")
    .setDescription("List all roles in the server."),
  async execute(interaction) {
    const roles = interaction.guild.roles.cache
      .filter((r) => r.name !== "@everyone")
      .map((r) => r.name)
      .join(", ");

    const embed = new EmbedBuilder()
      .setColor(0x9b59b6)
      .setTitle("🎭 Server Roles")
      .setDescription(roles.length > 0 ? roles : "No roles found.");

    await interaction.reply({ embeds: [embed], flags: 64 });
  },
};
