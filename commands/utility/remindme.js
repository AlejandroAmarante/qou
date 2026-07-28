const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { buildEmbed } = require("../../utils/embeds");
const { colors, limits } = require("../../config");
const { parseDuration } = require("../../utils/time");
const { errorReply } = require("../../utils/replies");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("remindme")
    .setDescription("Set a reminder.")
    .addStringOption((option) =>
      option
        .setName("time")
        .setDescription("Time (e.g. 10s, 5m, 2h, 1d)")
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

    const ms = parseDuration(time);

    if (ms === null) {
      return errorReply(interaction, "Invalid time format. Use `10s`, `5m`, `2h`, or `1d`.");
    }

    if (ms > limits.maxReminderMs) {
      return errorReply(interaction, "That reminder is too far out — max is about 24 days.");
    }

    const embed = buildEmbed({
      color: colors.warning,
      title: "⏰ Reminder Set",
      description: `I'll remind you in **${time}**:\n> ${message}`,
    });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });

    // Note: reminders live only in memory and are lost on restart. For a
    // bot with a lot of reminders in flight, moving this to the same
    // JSON-backed store used for warnings (see utils/database.js) and
    // rescheduling on startup would be the next step.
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
