# Discord Bot

## Project structure

```
.
├── index.js                Bot entry point — loads commands & events, logs in
├── deploy-commands.js       Registers slash commands with Discord
├── generate-invite.js       Prints an OAuth2 invite URL
├── config.js                Shared constants (embed colors, limits)
├── commands/
│   ├── utility/
│   ├── fun/
│   └── moderation/
├── events/                  One file per Discord.js client event
├── utils/
│   ├── fileLoader.js        Recursively requires .js files in a directory
│   ├── embeds.js            buildEmbed() / requesterFooter() helpers
│   ├── replies.js           ephemeralReply() / errorReply() helpers
│   ├── moderation.js        canModerate() shared safety checks (mute/kick)
│   ├── cooldowns.js         Per-user, per-command cooldown tracking
│   ├── time.js               parseDuration() for "10s" / "5m" / "2h" / "1d"
│   └── database.js          Lightweight JSON-file warning storage
└── data/
    └── warnings.json        Auto-created; stores moderation warnings per server
```

## Adding a new command

1. Create a file under `commands/<category>/` (or a new category folder — it's
   picked up automatically), exporting `data` (a `SlashCommandBuilder`) and
   `execute(interaction)`.
2. Optionally export `cooldown: <seconds>` to rate-limit the command per user.
3. Run `npm run deploy` to register it with Discord, then `npm start` (or
   `npm run dev` to auto-restart on changes).

Nothing else needs to change — commands are discovered and loaded automatically
by both `index.js` and `deploy-commands.js` via `utils/fileLoader.js`.

## Adding a new event

Create a file under `events/` exporting `{ name, once, execute(...) }`. It's
loaded automatically the same way commands are.

## Setup

1. Copy `.env.example` to `.env` and fill in `TOKEN`, `CLIENT_ID`, and
   optionally `GUILD_ID` (recommended during development — guild-scoped
   commands update instantly, global ones can take up to an hour).
2. `npm install`
3. `npm run deploy`
4. `npm start`

## Notes on what changed in this revamp

- **`utils/fileLoader.js`** replaces two separate copies of the same
  recursive directory-walking code that used to live in `index.js` and
  `deploy-commands.js`.
- **`utils/replies.js`** replaces several copies of "check
  `deferred`/`replied`, then `editReply` or `reply`" that were duplicated
  across `purge.js` and `mute.js`, and adds that same safety to `kick.js`,
  `ban.js`, and `say.js`, which previously had none.
- **`utils/moderation.js`** gives `kick` and `mute` the same self/bot/owner/
  role-hierarchy checks that only `mute.js` used to have. `ban.js` gets its
  own version of these checks since it needs to support banning users who've
  already left the server.
- **`config.js`** centralizes embed colors and numeric limits (purge max,
  timeout cap, reminder cap) that were previously hardcoded per file.
- **`/warn`** now actually persists warnings (`utils/database.js`) instead of
  leaving a `// TODO: save to a database` that did nothing, and a new
  **`/warnings`** command lets moderators view or clear a member's history.
- **`utils/cooldowns.js`** adds an opt-in per-command cooldown, used on the
  fun commands and `/purge` to reduce accidental spam.
- A handful of latent bugs were fixed along the way: an unanchored regex in
  `remindme.js`/`roll.js`, a `setTimeout` overflow for very long reminders,
  a stale guild/user count in the bot's presence rotation, an unhandled
  rejection in `kick.js` when the target had already left, and an
  inconsistent `ephemeral: true` vs. `flags: 64` in `checkperms.js`.
