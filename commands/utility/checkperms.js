const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionsBitField,
} = require("discord.js");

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
      return interaction.reply({
        content: "❌ Could not find that member.",
        ephemeral: true,
      });
    }

    const perms = target.permissions;

    const fields = Object.entries(permissionCategories).map(
      ([category, permsArray]) => {
        const value = permsArray
          .map(
            (p) =>
              `${
                perms.has(PermissionsBitField.Flags[p]) ? "✅" : "❌"
              } ${p.replace(/([A-Z])/g, " $1")}`
          )
          .join("\n");
        return { name: category, value, inline: true };
      }
    );

    const embed = new EmbedBuilder()
      .setTitle(`Permissions for ${target.user.tag}`)
      .setThumbnail(target.user.displayAvatarURL({ dynamic: true, size: 1024 }))
      .setColor("#5865F2")
      .addFields(fields)

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
