const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member from the server")
    .addUserOption((option) =>
      option
        .setName("target")
        .setDescription("The member to kick")
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .setDMPermission(false),

  async execute(interaction) {
    const target = interaction.options.getUser("target");
    const member = await interaction.guild.members.fetch(target.id);

    if (!member.kickable) {
      return interaction.reply({
        content: "❌ I can't kick this user.",
        flags: 64,
      });
    }

    await member.kick();
    await interaction.reply({ content: `✅ Kicked ${target.tag}`, flags: 64 });
  },
};
