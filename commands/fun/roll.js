const { SlashCommandBuilder } = require("discord.js");
const { buildEmbed, requesterFooter } = require("../../utils/embeds");
const { colors } = require("../../config");
const { errorReply } = require("../../utils/replies");

module.exports = {
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName("roll")
    .setDescription("Roll dice (e.g. 2d6).")
    .addStringOption((option) =>
      option
        .setName("dice")
        .setDescription("Format: XdY (e.g. 2d6)")
        .setRequired(false)
    ),
  async execute(interaction) {
    const dice = interaction.options.getString("dice") || "1d6";
    const match = /^(\d*)d(\d+)$/.exec(dice.trim());

    if (!match) {
      return errorReply(interaction, "Invalid dice format. Use XdY (e.g. 2d6).");
    }

    let rolls = parseInt(match[1], 10) || 1;
    const sides = parseInt(match[2], 10);

    if (sides < 1) {
      return errorReply(interaction, "Dice must have at least 1 side.");
    }
    if (sides > 1000) {
      return errorReply(interaction, "Too many sides! Max is 1000.");
    }
    if (rolls > 20) rolls = 20; // prevent spam

    const results = Array.from({ length: rolls }, () => Math.floor(Math.random() * sides) + 1);

    const embed = buildEmbed({
      color: colors.success,
      title: "🎲 Dice Roll",
      fields: [
        { name: "Rolls", value: dice, inline: true },
        { name: "Results", value: results.join(", "), inline: true },
        { name: "Total", value: `${results.reduce((a, b) => a + b, 0)}`, inline: true },
      ],
      footer: requesterFooter(interaction),
    });

    await interaction.reply({ embeds: [embed] });
  },
};
