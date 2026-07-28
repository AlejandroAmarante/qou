const { SlashCommandBuilder } = require("discord.js");
const { buildEmbed, requesterFooter } = require("../../utils/embeds");
const { colors } = require("../../config");

const responses = [
  "It is certain.",
  "Without a doubt.",
  "Yes – definitely.",
  "Ask again later.",
  "Better not tell you now.",
  "Don't count on it.",
  "My reply is no.",
  "Very doubtful.",
];

module.exports = {
  cooldown: 3,
  data: new SlashCommandBuilder()
    .setName("8ball")
    .setDescription("Ask the magic 8-ball a question.")
    .addStringOption((option) =>
      option
        .setName("question")
        .setDescription("The question you want to ask")
        .setRequired(true)
    ),
  async execute(interaction) {
    const question = interaction.options.getString("question");
    const answer = responses[Math.floor(Math.random() * responses.length)];

    const embed = buildEmbed({
      color: colors.fun,
      title: "🎱 The Magic 8-Ball Says...",
      fields: [
        { name: "❓ Question", value: question },
        { name: "💡 Answer", value: answer },
      ],
      footer: requesterFooter(interaction),
    });

    await interaction.reply({ embeds: [embed] });
  },
};
