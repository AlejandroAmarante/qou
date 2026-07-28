const { SlashCommandBuilder, MessageFlags, version } = require("discord.js");
const os = require("node:os");
const { buildEmbed } = require("../../utils/embeds");
const { colors } = require("../../config");

module.exports = {
  data: new SlashCommandBuilder().setName("stats").setDescription("Show bot statistics."),
  async execute(interaction) {
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);

    const cpu = os.cpus()[0];
    const guildCount = interaction.client.guilds.cache.size;
    const userCount = interaction.client.users.cache.size;
    const wsPing = interaction.client.ws.ping;

    const embed = buildEmbed({
      color: colors.primary,
      title: "📊 Bot Stats",
      fields: [
        { name: "🕗 Uptime", value: `${hours}h ${minutes}m ${seconds}s`, inline: true },
        { name: "⚡ Discord.js", value: `v${version}`, inline: true },
        { name: "📦 Node.js", value: process.version, inline: true },
        { name: "🖥️ System", value: `${os.type()} (${os.arch()})`, inline: true },
        { name: "👥 Users Cached", value: `${userCount}`, inline: true },
        { name: "🏰 Servers", value: `${guildCount}`, inline: true },
        {
          name: "🧮 CPU",
          value: cpu ? `${cpu.model} (${os.cpus().length} cores)` : "Unavailable",
          inline: false,
        },
        {
          name: "💾 Memory",
          value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`,
          inline: true,
        },
      ],
    });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
