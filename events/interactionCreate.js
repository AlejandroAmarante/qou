const { errorReply } = require("../utils/replies");
const { checkCooldown } = require("../utils/cooldowns");

module.exports = {
  name: "interactionCreate",
  once: false,
  async execute(interaction) {
    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands.get(interaction.commandName);
    if (!command) return;

    const remaining = checkCooldown(
      interaction.user.id,
      command.data.name,
      command.cooldown
    );
    if (remaining > 0) {
      return errorReply(
        interaction,
        `Please wait **${remaining}s** before using \`/${command.data.name}\` again.`
      );
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(`Error executing /${command.data.name}:`, error);
      await errorReply(interaction, "There was an error executing this command.");
    }
  },
};
