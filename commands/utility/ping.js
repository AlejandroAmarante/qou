const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { buildEmbed } = require("../../utils/embeds");
const { colors } = require("../../config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check the bot's latency and API response time."),
  async execute(interaction) {
    // Timed locally rather than relying on the shape of deferReply()'s
    // return value (which varies across discord.js versions/options) —
    // this measures the round-trip time for the defer call itself.
    const start = Date.now();
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const apiLatency = Date.now() - start;

    const wsPing = interaction.client.ws.ping;

    const embed = buildEmbed({
      color: colors.primary,
      title: "🏓 Pong!",
      description: "Latency check results:",
      fields: [
        { name: "📡 API Latency", value: `${apiLatency}ms`, inline: true },
        { name: "⚡ WebSocket Ping", value: `${wsPing}ms`, inline: true },
      ],
    });

    await interaction.editReply({ embeds: [embed] });
  },
};
