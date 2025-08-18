const {
  SlashCommandBuilder,
  EmbedBuilder
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check the bot's latency and API response time."),
  async execute(interaction) {
    // Defer reply so we can measure latency, make it ephemeral
    const sent = await interaction.deferReply({
      flags: 64, // Ephemeral
    });

    // Calculate latencies
    const apiLatency = Date.now() - sent.createdTimestamp;
    const wsPing = interaction.client.ws.ping;

    // Create embed
    const embed = new EmbedBuilder()
      .setColor(0x00ffcc)
      .setTitle("🏓 Pong!")
      .setDescription("Latency check results:")
      .addFields(
        { name: "📡 API Latency", value: `${apiLatency}ms`, inline: true },
        { name: "⚡ WebSocket Ping", value: `${wsPing}ms`, inline: true }
      )

    // Edit the deferred reply with the embed
    await interaction.editReply({ embeds: [embed] });
  },
};
