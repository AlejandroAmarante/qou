require("dotenv").config();

const clientId = process.env.CLIENT_ID;
const permissions = process.env.PERMISSIONS;

if (!clientId || !permissions) {
  console.error("❌ Missing CLIENT_ID or PERMISSIONS in .env");
  process.exit(1);
}

const inviteURL = `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=${permissions}&scope=bot%20applications.commands`;

console.log(`✉️  Invite URL:\n${inviteURL}`);
