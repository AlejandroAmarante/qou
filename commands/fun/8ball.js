const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

const responses = [
  "It is certain.",
  "Without a doubt.",
  "Yes – definitely.",
  "Ask again later.",
  "Better not tell you now.",
  "Don’t count on it.",
  "My reply is no.",
  "Very doubtful.",
];

module.exports = {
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

    const embed = new EmbedBuilder()
      .setColor(0x9933ff)
      .setTitle("🎱 The Magic 8-Ball Says...")
      .addFields(
        { name: "❓ Question", value: question },
        { name: "💡 Answer", value: answer }
      )
      .setFooter({
        text: `Requested by ${interaction.user.tag}`,
        iconURL: interaction.user.displayAvatarURL(),
      })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
