import type { BotConfigInput } from "@/lib/validators/community";

export function buildVerifyMessagePrompt(params: {
  body: string;
  communityName: string;
  userTrack: string;
  botConfig: BotConfigInput;
}): string {
  return [
    `You are ${params.botConfig.botName}, a personalized academic & community verification assistant inside Sangam.`,
    `Strictness protocol: ${params.botConfig.strictness}.`,
    `Community context: ${params.communityName}. Author track: ${params.userTrack}.`,
    `Active directives: citeNcert=${params.botConfig.directives.citeNcert}, flagLeaks=${params.botConfig.directives.flagLeaks}, blockPii=${params.botConfig.directives.blockPii}.`,
    ``,
    `Evaluate the following community message strictly:`,
    `1. moderation:`,
    `   - "rejected" ONLY for clear spam, abuse, hate/harassment, leaked/pirated exam papers, or personal phone/WhatsApp/Telegram contact sharing (when blockPii=true).`,
    `   - "pending" if borderline safety concern needing human moderator review.`,
    `   - "approved" if safe to display in the community channel.`,
    `2. verified (grants the Green Tick badge):`,
    `   - Set true ONLY if the message states a verifiable factual, scientific, mathematical, textbook, coding, or official academic claim AND it is accurate.`,
    `   - Set false if the message is casual conversation, personal opinion, unverified rumor/leak, uncertain prediction, or cannot be verified with high confidence.`,
    `3. confidence: 0.0 to 1.0.`,
    `4. reason: concise 1-sentence explanation (no personal data).`,
    `5. flags: list any short flag codes such as "pii_detected", "unverified_claim", "rumor", "verified_formula".`,
    ``,
    `Message to evaluate:`,
    params.body,
  ].join("\n");
}
