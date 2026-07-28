/**
 * Shared safety checks for moderation commands that act on a GuildMember
 * (mute, kick — ban is handled separately since its target may have
 * already left the server). Originally only mute.js had these checks;
 * kick.js had none, meaning a lower-ranked mod could kick someone above
 * them or even the server owner.
 *
 * @returns {{ allowed: true } | { allowed: false, reason: string }}
 */
function canModerate(interaction, targetMember) {
  if (!targetMember) {
    return { allowed: false, reason: "Could not find that member." };
  }

  if (targetMember.id === interaction.user.id) {
    return { allowed: false, reason: "You cannot target yourself." };
  }

  if (targetMember.id === interaction.client.user.id) {
    return { allowed: false, reason: "You cannot target the bot." };
  }

  if (targetMember.id === interaction.guild.ownerId) {
    return { allowed: false, reason: "You cannot target the server owner." };
  }

  // The owner's "highest role" may just be @everyone, so exempt them from
  // the role-comparison check below rather than blocking them entirely.
  const isOwner = interaction.guild.ownerId === interaction.user.id;
  if (!isOwner) {
    const authorPosition = interaction.member.roles.highest.position;
    const targetPosition = targetMember.roles.highest.position;

    if (targetPosition >= authorPosition) {
      return {
        allowed: false,
        reason: "That member has a higher or equal role to you.",
      };
    }
  }

  return { allowed: true };
}

module.exports = { canModerate };
