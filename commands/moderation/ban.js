const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { errorReply, ephemeralReply } = require("../../utils/replies");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member from the server")
    .addUserOption((option) =>
      option
        .setName("target")
        .setDescription("The member to ban")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for the ban")
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setDMPermission(false),

  async execute(interaction) {
    // getUser() (not getMember()) since bans should also work on users who
    // have already left the server — that's the main case /ban exists for.
    const target = interaction.options.getUser("target");
    const reason = interaction.options.getString("reason") || "No reason provided";

    if (target.id === interaction.user.id) {
      return errorReply(interaction, "You cannot ban yourself.");
    }
    if (target.id === interaction.client.user.id) {
      return errorReply(interaction, "You cannot ban the bot.");
    }
    if (target.id === interaction.guild.ownerId) {
      return errorReply(interaction, "You cannot ban the server owner.");
    }

    const member = await interaction.guild.members.fetch(target.id).catch(() => null);

    // If the target is still in the server, enforce role hierarchy and
    // the bot's own permission to ban them. If they've already left,
    // there's nothing to compare against, so this is skipped.
    if (member) {
      const isOwner = interaction.guild.ownerId === interaction.user.id;
      if (!isOwner && member.roles.highest.position >= interaction.member.roles.highest.position) {
        return errorReply(interaction, "That member has a higher or equal role to you.");
      }
      if (!member.bannable) {
        return errorReply(interaction, "I can't ban this user.");
      }
    }

    try {
      await interaction.guild.bans.create(target.id, { reason });
      await ephemeralReply(interaction, {
        content: `✅ Banned ${target.tag} | Reason: ${reason}`,
      });
    } catch (err) {
      console.error("Failed to ban user:", err);
      await errorReply(interaction, "Failed to ban the user.");
    }
  },
};
