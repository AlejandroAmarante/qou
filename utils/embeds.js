const { EmbedBuilder } = require("discord.js");
const { colors } = require("../config");

/**
 * Builds a standard embed from a plain options object, so commands don't
 * each repeat the same chain of EmbedBuilder calls.
 */
function buildEmbed({
  color = colors.primary,
  title,
  description,
  fields,
  thumbnail,
  footer,
  timestamp = true,
} = {}) {
  const embed = new EmbedBuilder().setColor(color);

  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);
  if (fields && fields.length > 0) embed.addFields(fields);
  if (thumbnail) embed.setThumbnail(thumbnail);
  if (footer) embed.setFooter(footer);
  if (timestamp) embed.setTimestamp();

  return embed;
}

/** Standard "Requested by <user>" embed footer, used by several commands. */
function requesterFooter(interaction) {
  return {
    text: `Requested by ${interaction.user.tag}`,
    iconURL: interaction.user.displayAvatarURL(),
  };
}

module.exports = { buildEmbed, requesterFooter };
