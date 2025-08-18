const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("purge")
    .setDescription("Delete recent messages from this channel.")
    .addIntegerOption((option) =>
      option
        .setName("amount")
        .setDescription("Number of messages to delete (max 100)")
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction) {
    const amount = interaction.options.getInteger("amount");

    if (amount < 1 || amount > 100) {
      return interaction.reply({
        content: "❌ Please specify a number between 1 and 100.",
        flags: 64, // Ephemeral
      });
    }

    if (
      !interaction.guild.members.me.permissions.has(
        PermissionFlagsBits.ManageMessages
      )
    ) {
      return interaction.reply({
        content: "❌ I do not have permission to manage messages.",
        flags: 64, // Ephemeral
      });
    }

    try {
      const messages = await interaction.channel.messages.fetch({
        limit: amount,
      });
      const deletable = messages.filter(
        (msg) => Date.now() - msg.createdTimestamp < 14 * 24 * 60 * 60 * 1000
      );

      if (deletable.size === 0) {
        return interaction.reply({
          content:
            "❌ No messages can be deleted (messages may be older than 14 days).",
          flags: 64, // Ephemeral
        });
      }

      const deleted = await interaction.channel.bulkDelete(deletable, true);

      await interaction.reply({
        content: `✅ Deleted ${deleted.size} message(s). ${
          messages.size - deleted.size > 0
            ? `Skipped ${
                messages.size - deleted.size
              } message(s) older than 14 days.`
            : ""
        }`,
        flags: 64, // Ephemeral
        withResponse: true,
      });
    } catch (err) {
      console.error(err);
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply({
          content: "❌ Failed to delete messages.",
          flags: 64, // Ephemeral
        });
      } else {
        await interaction.reply({
          content: "❌ Failed to delete messages.",
          flags: 64, // Ephemeral
        });
      }
    }
  },
};
