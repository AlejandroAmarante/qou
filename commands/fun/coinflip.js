const { SlashCommandBuilder } = require("discord.js");
const { buildEmbed, requesterFooter } = require("../../utils/embeds");
const { colors } = require("../../config");

module.exports = {
  cooldown: 3,
  data: new SlashCommandBuilder().setName("coinflip").setDescription("Flip a coin."),
  async execute(interaction) {
    const result = Math.random() < 0.5 ? "Heads" : "Tails";

    const embed = buildEmbed({
      color: colors.gold,
      title: "🪙 Coin Flip",
      description: `The coin landed on **${result}**!`,
      footer: requesterFooter(interaction),
    });

    await interaction.reply({ embeds: [embed] });
  },
};
