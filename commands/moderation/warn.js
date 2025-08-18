const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers) // Mod perms
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("The user to warn")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for the warning")
        .setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser("user");
    const reason =
      interaction.options.getString("reason") || "No reason provided";

    // Prevent warning yourself or the bot
    if (target.id === interaction.user.id) {
      return interaction.reply({
        content: "🚫 You cannot warn yourself.",
        flags: 64, // ephemeral
      });
    }
    if (target.id === interaction.client.user.id) {
      return interaction.reply({
        content: "🚫 You cannot warn the bot.",
        flags: 64,
      });
    }

    // Get guild member to check if they can be moderated
    const member = await interaction.guild.members
      .fetch(target.id)
      .catch(() => null);
    if (!member) {
      return interaction.reply({
        content: "🚫 That user is not in this server.",
        flags: 64,
      });
    }
    if (!member.moderatable) {
      return interaction.reply({
        content: "🚫 I cannot warn that user due to role hierarchy.",
        flags: 64,
      });
    }

    // Send confirmation in channel
    await interaction.reply({
      content: `⚠️ <@${target.id}> has been warned. Reason: **${reason}**`,
    });

    // Optional: Send DM to user
    try {
      await target.send(
        `⚠️ You have been warned in **${interaction.guild.name}**. Reason: ${reason}`
      );
    } catch {
      // User has DMs disabled or blocked the bot
    }

    // TODO: Save warning to a database or file
  },
};
