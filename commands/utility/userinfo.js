const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const { buildEmbed, requesterFooter } = require("../../utils/embeds");
const { colors } = require("../../config");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("View information about a user.")
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("The user to get info about")
        .setRequired(true)
    ),

  async execute(interaction) {
    const user = interaction.options.getUser("user");
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    const embed = buildEmbed({
      color: colors.brand,
      title: `${user.username}'s Information`,
      thumbnail: user.displayAvatarURL({ size: 1024 }),
      fields: [
        { name: "Username", value: user.username, inline: true },
        {
          name: "Tag",
          value: user.discriminator === "0" ? "@" + user.username : `${user.tag}`,
          inline: true,
        },
        { name: "User ID", value: user.id, inline: false },
        {
          name: "Account Created",
          value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`,
          inline: false,
        },
        {
          name: "Joined Server",
          value: member ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>` : "Not found",
          inline: false,
        },
      ],
      footer: requesterFooter(interaction),
    });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
