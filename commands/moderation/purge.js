const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { errorReply, ephemeralReply } = require("../../utils/replies");
const { limits } = require("../../config");

module.exports = {
  cooldown: 10,
  data: new SlashCommandBuilder()
    .setName("purge")
    .setDescription("Delete recent messages from this channel.")
    .addIntegerOption((option) =>
      option
        .setName("amount")
        .setDescription(`Number of messages to delete (max ${limits.purgeMax})`)
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction) {
    const amount = interaction.options.getInteger("amount");

    if (amount < 1 || amount > limits.purgeMax) {
      return errorReply(interaction, `Please specify a number between 1 and ${limits.purgeMax}.`);
    }

    if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return errorReply(interaction, "I do not have permission to manage messages.");
    }

    try {
      const messages = await interaction.channel.messages.fetch({ limit: amount });
      const deletable = messages.filter(
        (msg) => Date.now() - msg.createdTimestamp < 14 * 24 * 60 * 60 * 1000
      );

      if (deletable.size === 0) {
        return errorReply(interaction, "No messages can be deleted (messages may be older than 14 days).");
      }

      const deleted = await interaction.channel.bulkDelete(deletable, true);
      const skipped = messages.size - deleted.size;

      await ephemeralReply(interaction, {
        content: `✅ Deleted ${deleted.size} message(s).${
          skipped > 0 ? ` Skipped ${skipped} message(s) older than 14 days.` : ""
        }`,
      });
    } catch (err) {
      console.error("Failed to purge messages:", err);
      await errorReply(interaction, "Failed to delete messages.");
    }
  },
};
