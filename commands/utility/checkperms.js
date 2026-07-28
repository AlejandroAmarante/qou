const { SlashCommandBuilder, PermissionsBitField, MessageFlags } = require("discord.js");
const { buildEmbed } = require("../../utils/embeds");
const { colors } = require("../../config");
const { errorReply } = require("../../utils/replies");

const permissionCategories = {
  "General Permissions": [
    "Administrator",
    "ViewAuditLog",
    "ManageGuild",
    "ManageRoles",
    "ManageChannels",
    "KickMembers",
    "BanMembers",
    "ModerateMembers",
    "ViewChannel",
    "ReadMessageHistory",
  ],
  "Text Permissions": [
    "SendMessages",
    "SendTTSMessages",
    "ManageMessages",
    "EmbedLinks",
    "AttachFiles",
    "MentionEveryone",
    "UseExternalEmojis",
    "AddReactions",
    "UseApplicationCommands",
  ],
  "Voice Permissions": [
    "Connect",
    "Speak",
    "Stream",
    "UseVAD",
    "PrioritySpeaker",
    "MuteMembers",
    "DeafenMembers",
    "MoveMembers",
  ],
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName("checkperms")
    .setDescription("Check a member's permissions in this server.")
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("The member to check")
        .setRequired(true)
    ),

  async execute(interaction) {
    const target = interaction.options.getMember("user");

    if (!target) {
      return errorReply(interaction, "Could not find that member.");
    }

    const perms = target.permissions;

    const fields = Object.entries(permissionCategories).map(([category, permsArray]) => {
      const value = permsArray
        .map(
          (p) =>
            `${perms.has(PermissionsBitField.Flags[p]) ? "✅" : "❌"} ${p
              .replace(/([A-Z])/g, " $1")
              .trim()}`
        )
        .join("\n");
      return { name: category, value, inline: true };
    });

    const embed = buildEmbed({
      color: colors.brand,
      title: `Permissions for ${target.user.tag}`,
      thumbnail: target.user.displayAvatarURL({ size: 1024 }),
      fields,
    });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
