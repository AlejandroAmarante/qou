const path = require("node:path");
const { Client, Collection, GatewayIntentBits } = require("discord.js");
require("dotenv").config();

const { loadModules } = require("./utils/fileLoader");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.commands = new Collection();

// Load commands
const commandsPath = path.join(__dirname, "commands");
for (const { module: command, relativeFolder } of loadModules(commandsPath)) {
  if (!("data" in command) || !("execute" in command)) {
    console.warn(`[WARNING] A command in ${commandsPath} is missing "data" or "execute".`);
    continue;
  }
  command.folder = relativeFolder || "Uncategorized";
  client.commands.set(command.data.name, command);
}

// Load events — each file exports { name, once, execute }, so adding a new
// event handler never requires touching this file.
const eventsPath = path.join(__dirname, "events");
for (const { module: event } of loadModules(eventsPath)) {
  const handler = (...args) => event.execute(...args);
  if (event.once) {
    client.once(event.name, handler);
  } else {
    client.on(event.name, handler);
  }
}

client.login(process.env.TOKEN);
