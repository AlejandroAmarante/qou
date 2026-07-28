const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { buildEmbed, requesterFooter } = require("../../utils/embeds");
const { colors } = require("../../config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("poll")
    .setDescription("Create a yes/no poll.")
    .addStringOption((option) =>
      option
        .setName("question")
        .setDescription("The poll question")
        .setRequired(true)
    ),
  async execute(interaction) {
    const question = interaction.options.getString("question");

    const embed = buildEmbed({
      color: colors.info,
      title: "📊 New Poll",
      description: question,
      footer: requesterFooter(interaction),
    });

    const message = await interaction.reply({ embeds: [embed], fetchReply: true });

    try {
      await message.react("✅");
      await message.react("❌");
    } catch (err) {
      // Poll message already sent — a plain followUp is used here rather
      // than the shared errorReply helper, which is meant for replacing a
      // command's primary (not-yet-sent) response.
      console.error("Failed to add poll reactions:", err);
      await interaction.followUp({
        content: "❌ I couldn't add reactions to the poll — check my permissions.",
        flags: MessageFlags.Ephemeral,
      });
    }
  },
};
