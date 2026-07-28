const { SlashCommandBuilder, PermissionsBitField, MessageFlags } = require("discord.js");
const { buildEmbed } = require("../../utils/embeds");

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
        const requiredPerms = new PermissionsBitField(command.data.defaultMemberPermissions);
        if (!interaction.member.permissions.has(requiredPerms)) continue;
      }

      const folder = command.folder || "Uncategorized";
      folders[folder] ??= [];
      folders[folder].push(command);
    }

    const sortedFolders = Object.keys(folders).sort();

    const fields = sortedFolders.map((folder) => {
      const cmds = folders[folder].sort((a, b) => a.data.name.localeCompare(b.data.name));
      const value = cmds
        .map((cmd) => `\`/${cmd.data.name}\` — ${cmd.data.description || "No description provided."}`)
        .join("\n");

      return { name: folder, value, inline: false };
    });

    const embed = buildEmbed({
      title: "📖 Help Menu",
      description: "Here's a list of all commands you can use, organized by folder:",
      fields,
    });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
