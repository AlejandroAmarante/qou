const fs = require("node:fs");
const path = require("node:path");
const { Client, Collection, GatewayIntentBits } = require("discord.js");
require("dotenv").config();

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.commands = new Collection();

const commandsPath = path.join(__dirname, "commands");

// Recursively load all command files
function loadCommands(dir, parentFolder = "") {
  const files = fs.readdirSync(dir, { withFileTypes: true });

  for (const file of files) {
    if (file.isDirectory()) {
      // Recursively call, pass the folder name
      const folderName = parentFolder
        ? `${parentFolder}/${file.name}`
        : file.name;
      loadCommands(path.join(dir, file.name), folderName);
    } else if (file.name.endsWith(".js")) {
      const command = require(path.join(dir, file.name));
      if ("data" in command && "execute" in command) {
        // Attach folder info to the command
        command.folder = parentFolder || "Uncategorized";
        client.commands.set(command.data.name, command);
      } else {
        console.warn(
          `[WARNING] The command at ${file.name} is missing "data" or "execute".`
        );
      }
    }
  }
}

loadCommands(commandsPath);


// Event handling
client.on("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);

  // Array of status messages
  const activities = [
    { name: "with commands | /help", type: 0 }, // Playing
    { name: `${client.guilds.cache.size} servers`, type: 3 }, // Watching
    { name: `${client.users.cache.size} users`, type: 3 }, // Watching
    { name: "Spotify", type: 2 }, // Listening
    { name: "Coding Contest", type: 5 }, // Competing
  ];

  let i = 0;
  setInterval(() => {
    client.user.setPresence({
      activities: [activities[i]],
      status: "online", // online | idle | dnd | invisible
    });
    i = (i + 1) % activities.length;
  }, 30 * 1000); // Change status every 30 seconds
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
    await interaction.reply({
      content: "❌ There was an error executing this command.",
      flags: 64,
    });
  }
});

client.login(process.env.TOKEN);
