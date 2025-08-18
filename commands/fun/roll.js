const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

module.exports = {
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
    let dice = interaction.options.getString("dice") || "1d6";
    const match = dice.match(/(\d*)d(\d+)/);

    if (!match) {
      return interaction.reply({
        content: "❌ Invalid dice format. Use XdY (e.g. 2d6).",
        flags: 64, // Ephemeral
      });
    }

    let rolls = parseInt(match[1]) || 1;
    const sides = parseInt(match[2]);

    if (rolls > 20) rolls = 20; // prevent spam
    if (sides > 1000)
      return interaction.reply({
        content: "❌ Too many sides! Max is 1000.",
        flags: 64, // Ephemeral
      });

    const results = [];
    for (let i = 0; i < rolls; i++) {
      results.push(Math.floor(Math.random() * sides) + 1);
    }

    const embed = new EmbedBuilder()
      .setColor(0x33cc33)
      .setTitle("🎲 Dice Roll")
      .addFields(
        { name: "Rolls", value: dice, inline: true },
        { name: "Results", value: results.join(", "), inline: true },
        {
          name: "Total",
          value: `${results.reduce((a, b) => a + b, 0)}`,
          inline: true,
        }
      )
      .setFooter({
        text: `Requested by ${interaction.user.tag}`,
        iconURL: interaction.user.displayAvatarURL(),
      })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
