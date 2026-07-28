const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { buildEmbed } = require("../../utils/embeds");
const { colors } = require("../../config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription("Show information about this server."),
  async execute(interaction) {
    const { guild } = interaction;

    const embed = buildEmbed({
      color: colors.teal,
      title: "🏰 Server Info",
      thumbnail: guild.iconURL({ size: 1024 }),
      fields: [
        { name: "📛 Name", value: guild.name, inline: true },
        { name: "🆔 ID", value: guild.id, inline: true },
        { name: "👑 Owner", value: `<@${guild.ownerId}>`, inline: true },
        { name: "👥 Members", value: `${guild.memberCount}`, inline: true },
        {
          name: "📅 Created",
          value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`,
          inline: true,
        },
        { name: "🌍 Region", value: guild.preferredLocale, inline: true },
        { name: "💬 Channels", value: `${guild.channels.cache.size}`, inline: true },
        { name: "🎭 Roles", value: `${guild.roles.cache.size}`, inline: true },
      ],
    });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
