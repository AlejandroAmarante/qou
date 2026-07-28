const path = require("node:path");
const { REST, Routes } = require("discord.js");
require("dotenv").config();

const { loadModules } = require("./utils/fileLoader");

const commandsPath = path.join(__dirname, "commands");
const commands = [];

for (const { module: command } of loadModules(commandsPath)) {
  if ("data" in command && "execute" in command) {
    commands.push(command.data.toJSON());
  } else {
    console.warn(`[WARNING] A command in ${commandsPath} is missing "data" or "execute".`);
  }
}

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log(`🚀 Started refreshing ${commands.length} application (/) commands.`);

    const route = process.env.GUILD_ID
      ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
      : Routes.applicationCommands(process.env.CLIENT_ID);

    await rest.put(route, { body: commands });

    console.log(
      `✅ Successfully reloaded ${commands.length} ${
        process.env.GUILD_ID ? "guild" : "global"
      } commands.`
    );
  } catch (error) {
    console.error("❌ Failed to deploy commands:", error);
  }
})();
