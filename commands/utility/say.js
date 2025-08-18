const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("say")
    .setDescription("Make the bot say something.")
    .addStringOption((option) =>
      option
        .setName("message")
        .setDescription("The message for the bot to say")
        .setRequired(true)
    )
    .addChannelOption((option) =>
      option
        .setName("channel")
        .setDescription("The channel to send the message in")
        .addChannelTypes(ChannelType.GuildText) // Only text channels
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages), // optional permission check for invoker

  async execute(interaction) {
    const message = interaction.options.getString("message");
    const channel =
      interaction.options.getChannel("channel") || interaction.channel;

    // Check if bot can send messages in the target channel
    if (
      !channel
        .permissionsFor(interaction.guild.members.me)
        .has(PermissionFlagsBits.SendMessages)
    ) {
      return interaction.reply({
        content:
          "❌ I do not have permission to send messages in that channel.",
        flags: 64, // Ephemeral
      });
    }

    try {
      await channel.send(message);

      await interaction.reply({
        content: `✅ Message sent in ${channel.toString()}`,
        flags: 64, // Ephemeral
      });
    } catch (err) {
      console.error(err);
      await interaction.reply({
        content: "❌ Failed to send the message.",
        flags: 64, // Ephemeral
      });
    }
  },
};
