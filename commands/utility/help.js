const {
  SlashCommandBuilder,
  EmbedBuilder,
  PermissionsBitField,
} = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("List all available commands."),
  async execute(interaction) {
    const commands = interaction.client.commands;

    // Group commands by folder
    const folders = {};
    for (const [, command] of commands) {
      // Skip commands the user can't run
      if (command.data.defaultMemberPermissions) {
        const requiredPerms = new PermissionsBitField(
          command.data.defaultMemberPermissions
        );
        if (!interaction.member.permissions.has(requiredPerms)) continue;
      }

      const folder = command.folder || "Uncategorized";
      if (!folders[folder]) folders[folder] = [];
      folders[folder].push(command);
    }

    // Sort folder names alphabetically
    const sortedFolders = Object.keys(folders).sort();

    // Build embed
    const embed = new EmbedBuilder()
      .setColor(0x00ffcc)
      .setTitle("📖 Help Menu")
      .setDescription(
        "Here’s a list of all commands you can use, organized by folder:"
      )

    // Add commands grouped by folder
    for (const folder of sortedFolders) {
      const cmds = folders[folder].sort((a, b) =>
        a.data.name.localeCompare(b.data.name)
      );
      const value = cmds
        .map(
          (cmd) =>
            `\`/${cmd.data.name}\` — ${
              cmd.data.description || "No description provided."
            }`
        )
        .join("\n");

      embed.addFields({ name: folder, value, inline: false });
    }

    await interaction.reply({ embeds: [embed], flags: 64 });
  },
};
