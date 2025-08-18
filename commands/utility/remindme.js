const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("remindme")
    .setDescription("Set a reminder.")
    .addStringOption((option) =>
      option
        .setName("time")
        .setDescription("Time (e.g. 10s, 5m, 2h)")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("message")
        .setDescription("Reminder message")
        .setRequired(true)
    ),
  async execute(interaction) {
    const time = interaction.options.getString("time");
    const message = interaction.options.getString("message");

    // Convert shorthand time to ms
    const match = time.match(/(\d+)(s|m|h)/);
    if (!match) {
      return interaction.reply({
        content: "❌ Invalid time format. Use `10s`, `5m`, or `2h`.",
        flags: 64,
      });
    }

    const value = parseInt(match[1]);
    const unit = match[2];
    let ms = 0;

    if (unit === "s") ms = value * 1000;
    else if (unit === "m") ms = value * 60 * 1000;
    else if (unit === "h") ms = value * 60 * 60 * 1000;

    const embed = new EmbedBuilder()
      .setColor(0xe67e22)
      .setTitle("⏰ Reminder Set")
      .setDescription(`I'll remind you in **${time}**:\n> ${message}`);

    await interaction.reply({ embeds: [embed], flags: 64 });

    setTimeout(async () => {
      try {
        await interaction.user.send(`⏰ Reminder: ${message}`);
      } catch {
        // Fallback if DMs are closed
        await interaction.followUp({
          content: `⏰ Reminder for <@${interaction.user.id}>: ${message}`,
        });
      }
    }, ms);
  },
};
