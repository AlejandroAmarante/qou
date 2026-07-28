const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");
const { errorReply, ephemeralReply } = require("../../utils/replies");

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
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction) {
    const message = interaction.options.getString("message");
    const channel = interaction.options.getChannel("channel") || interaction.channel;

    if (!channel.permissionsFor(interaction.guild.members.me).has(PermissionFlagsBits.SendMessages)) {
      return errorReply(interaction, "I do not have permission to send messages in that channel.");
    }

    try {
      await channel.send(message);
      await ephemeralReply(interaction, { content: `✅ Message sent in ${channel.toString()}` });
    } catch (err) {
      console.error("Failed to send message via /say:", err);
      await errorReply(interaction, "Failed to send the message.");
    }
  },
};
