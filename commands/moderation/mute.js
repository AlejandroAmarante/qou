const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("mute")
    .setDescription("Timeout (mute) a user for a specified time in minutes")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) =>
      option
        .setName("target")
        .setDescription("The member to mute")
        .setRequired(true)
    )
    .addIntegerOption((option) =>
      option
        .setName("minutes")
        .setDescription("How many minutes to mute the user")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for the mute")
        .setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getMember("target");
    const minutes = interaction.options.getInteger("minutes");
    const reason =
      interaction.options.getString("reason") || "No reason provided";

    // Basic validation
    if (!target) {
      return interaction.reply({
        content: "❌ Could not find that user.",
        flags: 64, // Ephemeral
      });
    }

    if (target.id === interaction.user.id) {
      return interaction.reply({
        content: "❌ You cannot mute yourself.",
        flags: 64, // Ephemeral
      });
    }

    if (target.id === interaction.guild.ownerId) {
      return interaction.reply({
        content: "❌ You cannot mute the server owner.",
        flags: 64, // Ephemeral
      });
    }

    // Check role position
    if (
      target.roles.highest.position >= interaction.member.roles.highest.position
    ) {
      return interaction.reply({
        content: "❌ That member has a higher or equal role to you.",
        flags: 64, // Ephemeral
      });
    }

    // Check bot permissions
    if (
      !interaction.guild.members.me.permissions.has(
        PermissionFlagsBits.ModerateMembers
      )
    ) {
      return interaction.reply({
        content: "❌ I do not have permission to mute members.",
        flags: 64, // Ephemeral
      });
    }

    const ms = minutes * 60 * 1000;

    try {
      await target.timeout(ms, reason);

      // Reply with withResponse to avoid fetchReply deprecation
      await interaction.reply({
        content: `✅ ${target.user.tag} has been muted for **${minutes}** minutes.\n📝 Reason: ${reason}`,
        flags: 64, // Ephemeral
        withResponse: true,
      });
    } catch (err) {
      console.error(err);
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply({
          content: "❌ Failed to mute the user.",
          flags: 64, // Ephemeral
        });
      } else {
        await interaction.reply({
          content: "❌ Failed to mute the user.",
          flags: 64, // Ephemeral
        });
      }
    }
  },
};
